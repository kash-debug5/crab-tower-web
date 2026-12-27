# The crab's voice

Every line the crab says is a short recording in `voice`. This folder makes them. You only need it if you change or add lines in
`js/jokes.js`. Until a line has its recording, it just appears on the screen.

The voice is computer-made and does not copy a real person. It runs on your Mac (Apple silicon), with no account and no cost:

| Part | What it does | Licence |
|---|---|---|
| Chatterbox Turbo by Resemble AI | acts out the lines, with sighs, laughs and gasps | MIT |
| Kokoro-82M | made `reference.wav`, the voice the crab is based on | Apache 2.0 |
| Whisper base.en by OpenAI | listens back and checks every word | MIT |
| mlx-audio | runs them on the Mac's graphics chip | MIT |

## Set up once (about 1.2 GB)

```bash
cd tools/record-voice
uv venv --python 3.12 .venv && uv pip install --python .venv/bin/python mlx-audio scipy
.venv/bin/python setup.py
```

## Write

Everything he says is in `js/jokes.js`, sorted by the moment it belongs to. `joke`, `wink` (double meanings), `confess` and
`banter` are his small talk. A `riddle` is written as `question|answer`, and he waits three seconds in between. `laugh` follows a
joke, `smirk` follows a double meaning, and `crowd` follows the jokes that fall flat.

He may swear as much as he likes. To stay within the law and the rules of web hosts, leave these out: anything sexual about
minors, anything against groups of people, real people and brands, and sex that is described instead of hinted at.

To have a joke acted out, give it a row in `acting.txt`: `[whispering] the setup | [gasp] the punchline`. Without one it is read
in the mood of its moment.

## Record

```bash
.venv/bin/python record.py
```

It records only the lines that have no recording yet, about six seconds of work each, then removes recordings whose line
is gone. To change how a line is acted, edit the moods at the top of `record.py` and delete its recording first.
Run `node tools/build.mjs` afterwards.
