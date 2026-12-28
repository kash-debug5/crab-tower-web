# Crab Tower for the web

## ▶ [Play it now: crab-tower-web.github.io](https://crab-tower-web.github.io/)

Type that address into the browser of any phone, tablet or computer and the game starts. It is free, and there is nothing to
download and no account to make.

**For adults only.** A small red crab climbs a very tall tower while the soup below him rises. He swears, he tells filthy jokes,
and he never stops talking.

![Crab Tower on a computer and on a phone](docs/screens.png)

## Browsers

The game is made for Chrome, Edge, Opera, Brave, Firefox and Safari from 2021 or later, on computers, phones and tablets, and for
Samsung Internet and the many other Android browsers that are built like Chrome.

Double taps, two fingers, the trackpad and the keys for zooming cannot enlarge the page while you play. If a browser zooms all the
same, the game puts itself right. In a very small window, or after somebody enlarged the page in the menu of the browser,
everything is drawn smaller and stays in view. On a very large screen, buttons and letters are drawn larger.

## Play with friends

Up to four crabs race to the lamp, everybody on their own device.

1. One of you taps **Friends**, then **New game**, and gets a code of six digits. Every game has its own.
2. The others tap **Friends**, then **Enter a code**. Or send them a link: the button beside the code
   makes one that leads straight into the game.
3. Whoever opened the game taps **Start**.

Whoever loses the connection gets back in by themselves, and so does whoever reloads the page. A friend who stands still is a
trampoline.

The devices need the internet to find each other. From then on they talk directly to each other, and a few company, school and
mobile networks do not allow that. The game says so when it happens. Being on the same Wi-Fi nearly always works, and switching
one of you to another network often does.

## Keys

| Key | What it does |
|---|---|
| Left and right arrow, or A and D | Walk |
| Space, up arrow or W | Jump. Hold it to go higher |
| Down arrow or S | Drop down through a ledge |
| P or Escape | Pause |
| M | Sound on and off |
| F | Full screen |
| Space or Return | Start, and play again |

On keyboards with another layout, the keys in the same places work. On phones and tablets there are buttons on the screen, held
upright. Game controllers work as well.

## Good to know

- **Adults only.** Before the first joke the game asks for the player's age and for a sum. A wrong answer locks it for a minute.
  The check comes back whenever the page is opened again, unless the player switches it off for their own device.
- Progress is kept in the browser, separately on every device. Clearing the browser's data clears it too.
- No ads, no tracking and no cookies. The game contacts other servers only to connect friends: the free server of
  [PeerJS](https://peerjs.com) and one of Cloudflare. The privacy page in the settings says what they see.

## Where the website comes from

GitHub Pages serves the `main` branch of this repository for free. Whatever is pushed there is online about a minute later.

## Run your own copy

Only for people who want to change the game: download this folder and double-click `index.html`. To open your copy on a phone too,
start a small web server in the folder:

```bash
python3 -m http.server 8440
```

Then open `http://localhost:8440` on the computer. On a phone in the same Wi-Fi, open `http://` followed by the address of the
computer and `:8440`, for example `http://192.168.1.20:8440`.

Any other web host for plain files will do as well: upload the folder as it is. Over `https` the game can also be put on the home
screen, and it then starts without internet. Read the rules of your host first, because not every host allows games for adults.

The server of PeerJS is free and comes without a promise. If you would rather have your own, `npx peer --port 9000` starts one.
Write its address at the top of `js/meet.js`.

## What is where

| Folder or file | What it holds |
|---|---|
| `js` | The game. `jokes.js` holds everything he says, `meet.js` connects friends, `race.js` runs the races, `privacy.js` holds the privacy page. |
| `web` | What belongs to the browser: the page that cannot be zoomed (`steady.js`), loading screen, age check, voice, key guide, full screen, installing. |
| `voice` | His recordings, one for every line. |
| `index.html`, `style.css`, `font.css`, `logo.png`, `icons`, `manifest.webmanifest` | The page and its looks. |
| `sw.js` | Keeps the game in the browser. Made by `tools/build.mjs`. |
| `tools` | `build.mjs` prepares a new version, `playtest.mjs` tests it, `record-voice` makes new recordings. |

## Change it

Everything he says is in `js/jokes.js`, one line to a row. New lines appear at once, without a voice until you
[record them](tools/record-voice/README.md).

He always finishes a line. A remark on something that has just happened waits for its turn, and `FRESH` in `js/talk.js` says how many
seconds it may wait. Only dying, a pause and the sound switch stop him, and after a pause he goes on where he stopped.

After every change, run this before you put the game online:

```bash
node tools/build.mjs
```

It gives the files new version marks, so every browser gets the new version at the next visit. Two friends can only race each
other with the same version. The game tells them to reload if theirs differ.

To test the towers, races, the age check, zooming and the whole game on 45 kinds of phones, tablets and computers, run this. It needs Node 22
or later and Google Chrome, and takes about ten minutes:

```bash
node tools/playtest.mjs
```

The same tests run in Brave, Edge and Opera if you say where to find them:

```bash
CHROME="/Applications/Brave Browser.app/Contents/MacOS/Brave Browser" node tools/playtest.mjs
```
