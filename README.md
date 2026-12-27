# Crab Tower for the web

A small red crab climbs a very tall tower while the soup below him rises, and he never stops talking. This is the browser
version of the iPhone and iPad game. It runs on phones, tablets and computers.

![Crab Tower on a computer and on a phone](docs/screens.png)

## Play it

Download this folder and double-click `index.html`. That is all it takes on a computer.

To play on your phone too, start a small web server in this folder:

```bash
python3 -m http.server 8440
```

Then open `http://localhost:8440` on the computer. On a phone in the same Wi-Fi, open `http://` followed by the address of the
computer and `:8440`, for example `http://192.168.1.20:8440`.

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
upright like the app. Game controllers work as well.

## What is different from the app

- Races against friends and the world leaderboard need the app. Your ghost, the daily tower, outfits, goals, achievements and
  your own best scores are all here.
- Progress is kept in the browser, separately on every device. Clearing the browser's data clears it too.
- The jokes are clean. Adult jokes stay off until a grown-up turns them on in the settings, as in the app.
- No ads, no tracking, no cookies, and nothing is loaded from other websites.

## Put it online

Any web host for plain files will do. There is nothing to build: upload the folder as it is. Over `https` the game can also be
installed from the browser, and it then starts without internet.

## What is where

| Folder or file | What it holds |
|---|---|
| `index.html`, `sw.js`, `style.css`, `font.css`, `logo.png`, `js`, `voice` | The game. Made by `tools/sync.mjs`, so change it in the app project. |
| `web` | What only the web version has: loading screen, voice, key guide, full screen, installing. |
| `icons`, `manifest.webmanifest` | The icon, and what a browser needs to install the game. |
| `tools/sync.mjs` | Brings this folder up to date with the app project. |

## Update it

The game itself is made in the app project. When something changes there, run this here:

```bash
node tools/sync.mjs ../CrabTower/CrabTower/Game
```

It copies the game, builds the page around it and gives the files new version marks, so every browser gets the new version at
the next visit.
