"""Records every line the crab can say that has no recording yet. See README.md for the one-time setup.

A joke with a script in acting.txt is acted like a scene: setup and punchline each in their own mood, with a gasp, a sigh or a
chuckle in between, and a pause for effect. Any other line takes the mood of its moment in the game. A speech recogniser
listens back to every take, and a line is acted again until each word is clear. Laughs are judged by their rhythm instead.
Finished recordings are named after the text they hold (64-bit FNV-1a), the way web/browser.js looks them up.

    .venv/bin/python record.py            record what is missing, then remove recordings whose line is gone
    .venv/bin/python record.py boiled     the same, but record every line of this moment again
"""
import difflib
import json
import os
import re
import subprocess
import sys
import tempfile

os.environ.update(HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1', TOKENIZERS_PARALLELISM='false', TQDM_DISABLE='1')
import mlx.core as mx
import numpy as np
import scipy.io.wavfile as wavfile
import scipy.signal as signal

HERE = os.path.dirname(os.path.abspath(__file__))
MODELS = os.environ.get('CRAB_MODELS', os.path.join(HERE, 'models'))
OUT = os.path.join(HERE, '../../voice')
RATE = 24000

# moment: how a line can start, how it can end, pitch, loudness in dB, and which take wins:
# 1 the more excited of two, 2 the most excited of four, -1 the calmest.
# A "!" marks a mood that comes before the one without it.
MOODS = {
    'joke': (['[sarcastic] ', '', '[happy] '], ['', ' [chuckle]', '', '', ' [laugh]', ''], 1.14, 0, 0),
    'wink': (['[sarcastic] ', '', '[happy] ', '[whispering] '], ['', '', ' [chuckle]', ''], 1.13, 0, 0),
    'confess': (['[whispering] ', '[clear throat] ', '', '[sigh] '], ['', '', ' [chuckle]', ''], 1.10, -2, 0),
    'riddle': (['', '[sarcastic] ', '[happy] '], [''], 1.14, 0, 0),
    'answer': (['[happy] ', '[surprised] ', '[happy] ', '[sarcastic] '], ['', ' [chuckle]', '', ' [laugh]'], 1.16, 1, 1),
    'answer!': (['[sarcastic] ', '[laugh] ', '[happy] '], [' [chuckle]', '', ' [laugh]'], 1.14, 1, 1),
    'banter': (['[sarcastic] ', '', '[happy] ', ''], ['', '', ' [chuckle]', '', '', ' [sigh]'], 1.14, 0, 0),
    'start': (['[happy] ', ''], [''], 1.16, 0, 1),
    'daily': (['[happy] ', '[dramatic] '], [''], 1.16, 1, 1),
    'dayup': (['[happy] ', '[sigh] '], [''], 1.15, 1, 1),
    'feat': (['[surprised] ', '[laugh] ', '[happy] '], [''], 1.18, 1, 1),
    'hot': (['[fear] ', '[gasp] '], [''], 1.18, 1, 1),
    'gull': (['[angry] ', '[gasp] '], [''], 1.17, 1, 1),
    'urchin': (['[groan] ', '[angry] '], [''], 1.17, 1, 1),
    'cog': (['[groan] ', '[angry] '], [''], 1.17, 1, 1),
    'pan': (['[surprised] ', '[groan] '], [''], 1.17, 1, 1),
    'soup': (['[gasp] ', '[fear] '], [''], 1.20, 2, 1),
    'chef': (['[dramatic] ', '[fear] '], [''], 1.12, 1, 0),
    'order': (['[happy] ', '[sarcastic] '], [''], 1.14, 1, 1),
    'stomp': (['[happy] ', '[laugh] '], [''], 1.16, 1, 1),
    'spring': (['[surprised] ', '[happy] '], [''], 1.20, 1, 1),
    'close': (['[sigh] ', '[gasp] '], [''], 1.14, 0, 0),
    'rave': (['[happy] '], [''], 1.20, 2, 1),
    'floor': (['[happy] ', '[sigh] '], [''], 1.14, 0, 0),
    'low': (['[fear] ', '[crying] '], [''], 1.16, 0, 1),
    'idle': (['[sigh] ', '[sarcastic] '], [''], 1.08, -1, -1),
    'shell': (['[surprised] ', '[happy] '], [''], 1.16, 0, 1),
    'gold': (['[surprised] ', '[happy] '], [''], 1.16, 1, 1),
    'power': (['[happy] '], [''], 1.16, 0, 1),
    'boiled': (['[crying] ', '[gasp] ', '[fear] ', '[groan] ', '[sigh] '], [''], 1.18, 1, 2),
    'boiled!': (['[angry] ', '[groan] ', '[angry] ', '[gasp] '], [''], 1.16, 2, 2),
    'die': (['[groan] ', '[sigh] ', '[crying] '], [''], 1.12, 0, 2),
    'die!': (['[groan] ', '[angry] ', '[sigh] '], [''], 1.12, 1, 2),
    'win': (['[happy] ', '[laugh] ', '[surprised] '], [''], 1.17, 1, 1),
    'buy': (['[happy] ', '[sarcastic] '], [''], 1.14, 0, 0),
    'join': (['[whispering] ', '[happy] ', ''], [''], 1.14, 0, 1),
    'welcome': (['[happy] ', '[surprised] '], [''], 1.17, 1, 1),
    'grown': (['[chuckle] '], [''], 1.10, 0, 0),
    'crowd': (['[sigh] ', '[sarcastic] ', '[groan] '], [''], 1.12, 0, 0),
    'alone': (['[sigh] ', '[sarcastic] '], [''], 1.12, 0, 0),
    'joined': (['[happy] ', '[sarcastic] '], [''], 1.15, 0, 0),
    'ready': (['[happy] ', '[sarcastic] '], [''], 1.17, 1, 1),
    'taunt': (['[sarcastic] ', '[happy] ', ''], ['', ' [chuckle]', '', ''], 1.15, 1, 0),
    'pass': (['[happy] ', '[laugh] '], [''], 1.19, 1, 1),
    'passed': (['[angry] ', '[gasp] '], [''], 1.18, 1, 1),
    'hop': (['[happy] ', '[surprised] '], [''], 1.20, 1, 1),
    'step': (['[angry] ', '[groan] '], [''], 1.17, 1, 1),
    'sunk': (['[happy] ', '[laugh] ', '[sarcastic] '], [''], 1.16, 1, 1),
    'back': (['[angry] ', '[clear throat] '], [''], 1.15, 1, 0),
    'first': (['[happy] ', '[laugh] ', '[surprised] '], [''], 1.19, 2, 1),
    'last': (['[angry] ', '[crying] ', '[groan] '], [''], 1.15, 1, 1),
    'roast': (['[sarcastic] ', '[sigh] ', '', '[laugh] '], ['', '', ' [chuckle]', '', ' [laugh]'], 1.14, 0, 1),
    'roast!': (['[sarcastic] ', '[angry] ', '[sigh] '], ['', ' [chuckle]', ''], 1.13, 1, 1),
    'fall': (['[gasp] ', '[sarcastic] ', '[groan] '], [''], 1.16, 1, 1),
    'stuck': (['[sigh] ', '[sarcastic] ', ''], [''], 1.10, 0, -1),
    'stuck!': (['[angry] ', '[sigh] '], [''], 1.13, 1, 1),
    'clumsy': (['[angry] ', '[groan] '], [''], 1.17, 1, 1),
    'flop': (['[sigh] ', '[sarcastic] ', ''], ['', ' [chuckle]', ''], 1.12, 0, 0),
    'quick': (['[surprised] ', '[sarcastic] '], [''], 1.15, 1, 1),
    'again': (['[sigh] ', '[groan] ', '[sarcastic] '], [''], 1.12, 0, 0),
    'retry': (['[sarcastic] ', '[happy] ', '[sigh] '], [''], 1.14, 0, 0),
    'meet': (['[whispering] ', '[surprised] ', '[happy] '], [''], 1.15, 0, 1),
    'lead': (['[laugh] ', '[happy] '], [''], 1.19, 1, 1),
    'trail': (['[gasp] ', '[sarcastic] ', '[groan] '], [''], 1.16, 1, 1),
    'flag': (['[happy] ', '[laugh] '], [''], 1.18, 1, 1),
    'lag': (['[sigh] ', '[sarcastic] ', '[groan] '], [''], 1.12, 0, 0),
    'poof': (['[surprised] ', '[sigh] '], [''], 1.14, 0, 0),
    'slay': (['[happy] ', '[laugh] ', '[surprised] '], [''], 1.19, 2, 1),
    'settings': (['[clear throat] '], [''], 1.14, 0, 0),
}
# What he says when the written word would trip him up.
SPOKEN = {'2014': 'twenty fourteen', '2016': 'twenty sixteen', '2019': 'twenty nineteen', '1969': 'nineteen sixty nine', 'shiiiiit': 'shit', 'craaab': 'crab'}
# How a mood in acting.txt sounds: pitch, loudness in dB, and which take wins, the liveliest (1) or the calmest (-1).
TONE = {
    'happy': (1.17, 1, 1), 'sarcastic': (1.12, 0, 1), 'whispering': (1.10, -1.5, -1), 'dramatic': (1.06, .5, 1), 'surprised': (1.19, 1.5, 1),
    'angry': (1.14, 2, 1), 'fear': (1.20, .5, 1), 'crying': (1.13, 0, 1), 'narration': (1.09, 0, -1), 'gasp': (1.18, 1, 1),
    'groan': (1.09, .5, 1), 'sigh': (1.09, -.5, -1), 'laugh': (1.17, 1, 1), 'chuckle': (1.14, .5, 1), 'sniff': (1.12, 0, 1),
    'shush': (1.10, -1, -1), 'clear throat': (1.12, 0, 1), 'cough': (1.12, 0, 1),
}
BEAT = {'joke': .42, 'taunt': .25, 'wink': .50, 'confess': .40, 'banter': .30, 'answer': .30}  # seconds of silence before the punchline


def file_name(text):
    h = 0xcbf29ce484222325
    for byte in text.encode():
        h = ((h ^ byte) * 0x100000001b3) & 0xffffffffffffffff
    return '%016x.m4a' % h


# ---------- acting and listening ----------
def load_actor():
    import huggingface_hub
    # One part of the voice asks for its model by its web name; point it at the copy on this Mac.
    huggingface_hub.hf_hub_download = lambda repo_id, filename, **_: os.path.join(MODELS, repo_id.split('/')[-1], filename)
    from mlx_audio.tts.utils import load_model
    actor = load_model(os.path.join(MODELS, 'chatterbox-turbo-4bit'))
    actor.prepare_conditionals(os.path.join(HERE, 'reference.wav'))
    return actor


def act(actor, text, seed, temperature):
    mx.random.seed(seed)
    parts = [np.array(r.audio).reshape(-1) for r in actor.generate(text=text, temperature=temperature, verbose=False)]
    mx.clear_cache()
    return np.concatenate(parts).astype(np.float32)


def hear(ears, take):
    heard = ears.generate(mx.array(signal.resample_poly(take, 2, 3).astype(np.float32)), language='en', verbose=False)
    return (heard.text if hasattr(heard, 'text') else heard['text']).strip()


NUMBERS = dict(zip('0 1 2 3 4 5 6 7 8 9 10 11 15 50'.split(), 'zero one two three four five six seven eight nine ten eleven fifteen fifty'.split()))


def letters(text):
    text = re.sub(r'\[[^\]]*\]|\([^)]*\)', ' ', text.lower()).replace('%', ' percent').replace('okay', 'ok').replace('-', ' ').replace("'", '')
    return ''.join(NUMBERS.get(w, w) for w in re.findall(r'[a-z0-9]+', text))


def clear(wanted, heard):
    return difflib.SequenceMatcher(None, letters(wanted), letters(heard), autojunk=False).ratio()


def loudness(sound, n=240):
    return np.sqrt(np.convolve(sound * sound, np.ones(n) / n, 'same') + 1e-12)


def excitement(take):
    """How high, how lively and how loud he sounds."""
    n, tones, level = 1200, [], loudness(take, 1200)
    for i in range(0, len(take) - n, 480):
        if level[i + n // 2] < level.max() * .12:
            continue
        c = np.fft.irfft(np.abs(np.fft.rfft(take[i:i + n] * np.hanning(n), 4096)) ** 2)
        k = RATE // 420 + int(np.argmax(c[RATE // 420:RATE // 65]))
        if c[k] > .35 * c[0]:
            tones.append(RATE / k)
    tones = np.array(tones or [1.])
    return np.median(tones) / 150 + np.std(12 * np.log2(tones / np.median(tones))) / 8 + 4 * np.sqrt(np.mean(take * take))


# ---------- finishing: trim, pause before the punchline, crab pitch, even loudness ----------
def trim(take):
    level = loudness(take)
    on = np.where(level > level.max() * .025)[0]
    return take[max(0, on[0] - 700):min(len(take), on[-1] + 2600)]


def polish(take, pitch, gain):
    take = signal.resample_poly(take, 100, round(100 * pitch))
    take = signal.sosfilt(signal.butter(2, 95, 'high', fs=RATE, output='sos'), take)
    level = loudness(take)
    take = take * 10 ** ((-17 + gain) / 20) / np.sqrt(np.mean(take[level > level.max() * .1] ** 2))
    return np.tanh(take * 1.05) / 1.05


def fade(take):
    end = min(len(take), 900)
    take[-end:] *= np.linspace(1, 0, end)
    return np.clip(take, -.97, .97)


def finish(take, pitch, gain, beat):
    take = trim(take)
    level = loudness(take)
    quiet, gaps, i = level < level.max() * .03, [], 0
    while beat and i < len(take):
        j = i
        while j < len(take) and quiet[j]:
            j += 1
        if j - i > 2000 and len(take) * .25 < i < len(take) * .93:
            gaps.append((i, j))
        i = max(j, i + 1)
    if gaps:
        i, j = gaps[-1]
        extra = int(beat * RATE) - (j - i)
        if extra > 0:
            take = np.concatenate([take[:(i + j) // 2], np.zeros(extra, np.float32), take[(i + j) // 2:]])
    return fade(polish(take, pitch, gain))


# ---------- scenes: setup and punchline, each in its own mood ----------
def plain(script):
    return re.sub(r'\[[^\]]*\] ?', '', script).strip()


def load_scenes():
    with open(os.path.join(HERE, 'acting.txt'), encoding='utf-8') as file:
        rows = [[part.strip() for part in row.split('|')] for row in file if row.strip() and row[0] != '#']
    return {' '.join(map(plain, parts)): parts for parts in rows}


def aloud(text):
    for written, spoken in SPOKEN.items():
        text = text.replace(written, spoken)
    return text


def record_scene(actor, ears, parts, i):
    sounds, good = [], True
    for n, part in enumerate(parts):
        words, best = plain(part), None
        pitch, gain, side = TONE[re.match(r'\[([^\]]*)\]', part)[1]]
        for take in range(7):
            script = part if take < 5 else words            # if the words keep getting lost, he says them without the sound
            sound = polish(trim(act(actor, aloud(script), take * 101 + i * 7 + n, .8 + .05 * take if take < 4 else .65)), pitch, gain)
            heard = hear(ears, sound)
            score = max(clear(words, heard), clear(aloud(words), heard))
            if score >= .9:
                score = 1 + (excitement(sound) / 4 if side > 0 else 1 / (1 + excitement(sound)))
            if len(sound) / RATE > len(words) * .105 + 2.4:
                score -= 2  # rambling on after the line
            if best is None or score > best[0]:
                best = (score, sound)
            if take and best[0] >= .9:
                break
        if sounds:
            sounds.append(np.zeros(int(RATE * .26), np.float32))
        sounds.append(best[1])
        good = good and best[0] >= .9
    return fade(np.concatenate(sounds)), good


HA = re.compile(r"\b(?:ha|he|hee|heh|bwa|ah)+h?\b[ ,.!]*", re.I)


def laughter(sound):
    """How much this sounds like laughing, from 0 to 1: a steady run of bursts, three to eight a second."""
    level = loudness(sound, 720)[::RATE // 100]
    peaks, _ = signal.find_peaks(level / level.max(), height=.22, prominence=.14, distance=9)
    beat = [gap for gap in np.diff(peaks) / 100 if .1 <= gap <= .36]
    return min(len(beat), 5) / 5 * max(0, 1 - np.std(beat) / .09) if len(beat) > 2 else 0


def record_laugh(actor, ears, text):
    words, best = HA.sub('', text), None
    for n in range(12):
        script = [f'{text} [laugh]', f'[chuckle] {text}', text.replace('! ', '! [laugh] ', 1) if words else f'{text} {text} [laugh]'][n % 3]
        sound = finish(act(actor, script, n * 101 + len(text), .8), 1.15, 1, 0)
        heard = hear(ears, sound)
        understood = clear(words, HA.sub('', heard)) >= .85 if words else re.search('(ha|he){3}', letters(heard)) is not None
        score = laughter(sound) + understood - (len(sound) / RATE > 4.2)
        if best is None or score > best[0]:
            best = (score, sound)
        if best[0] >= 1.7:
            break
    return best[1], best[0] >= 1.4


def record(actor, ears, line, scenes):
    if line['key'] in ('laugh', 'smirk'):
        return record_laugh(actor, ears, line['text'])
    if line['text'] in scenes:
        return record_scene(actor, ears, scenes[line['text']], line['i'])
    pre, post, pitch, gain, excited = MOODS.get(line['key'] + '!') or MOODS[line['key']]
    i, text = line['i'], line['text']
    said = aloud(text)
    first = {1: 2, 2: 4}.get(excited, 1)
    takes = [(pre[(i + n) % len(pre)] + said + post[i % len(post)], n, .8 + .06 * n) for n in range(first)]
    takes += [(pre[(i + 1) % len(pre)] + said, 11, .8), (said, 12, .8), (said, 13, .6), (said, 14, .6)]
    best = None
    for n, (script, seed, heat) in enumerate(takes, 1):
        sound = finish(act(actor, script, seed * 101 + i, heat), pitch, gain, BEAT.get(line['key'], 0))
        heard = hear(ears, sound)
        score = max(clear(text, heard), clear(said, heard))
        if score >= .9:
            score = 1 + (excitement(sound) / 4 if excited > 0 else 1 / (1 + excitement(sound)) if excited < 0 else 0)
        if len(sound) / RATE > len(text) * .105 + 3.2:
            score -= 2  # rambling on after the line
        if best is None or score > best[0]:
            best = (score, sound)
        if n >= first and best[0] >= .9:
            break
    return best[1], best[0] >= .9


def record_all(todo):
    from mlx_audio.stt.utils import load_model
    actor, ears, scenes = load_actor(), load_model(os.path.join(MODELS, 'whisper-base.en-mlx')), load_scenes()
    with tempfile.TemporaryDirectory() as folder:
        wav, new = os.path.join(folder, 'take.wav'), os.path.join(folder, 'take.m4a')
        for n, line in enumerate(todo, 1):
            sound, good = record(actor, ears, line, scenes)
            wavfile.write(wav, RATE, (sound * 32767).astype(np.int16))
            subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '40000', '-q', '127', wav, new], check=True)
            os.replace(new, os.path.join(OUT, file_name(line['text'])))
            print(f'{n}/{len(todo)}', line['text'], '' if good else '   <- listen to this one', flush=True)


def missing(again=()):
    lines = json.loads(subprocess.run(['node', os.path.join(HERE, 'lines.mjs')], check=True, capture_output=True, text=True).stdout)
    return lines, [q for q in lines if q['key'] in again or not os.path.exists(os.path.join(OUT, file_name(q['text'])))]


def main():
    lines, todo = missing(set(sys.argv[1:]))
    os.makedirs(OUT, exist_ok=True)
    print(len(lines), 'lines,', len(todo), 'to record')
    if todo:
        record_all(todo)
    wanted = {file_name(q['text']) for q in lines}
    for old in sorted(f for f in os.listdir(OUT) if re.fullmatch(r'[0-9a-f]{16}\.m4a', f) and f not in wanted):
        os.remove(os.path.join(OUT, old))
        print('removed', old, '(its line is gone)')


if __name__ == '__main__':
    main()
