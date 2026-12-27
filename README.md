# Cozy

63 games with plush toys as characters. Every one plays with no internet.

Produced by Jack Orville Rose Jr

## Play on a computer, all games, no internet

1. Choose **Code**, then **Download ZIP** (about 3 GB), and unpack it.
2. Open the starter for your computer:
   - Windows: `Play Cozy on Windows.bat` (nothing to install)
   - Mac: `Play Cozy on Mac.command` (needs Python 3; if macOS blocks it, right-click it and choose Open)
   - Linux: `play-cozy-linux.sh` (needs Python 3)
3. Your browser opens Cozy from the folder. Close the small window to stop.

Opening `index.html` directly will not work, because browsers block games opened straight from a file.

## Play in a browser or on a phone

1. In this repository open **Settings**, then **Pages**. Under **Branch** choose **main** and **/ (root)**, then **Save**.
2. The hub is then at https://jorj1989d.github.io/cozy/
3. Open a game and choose **Save for offline**. A green button is sewn onto each saved game. **Save every game** gets them all.

GitHub asks for Pages sites to stay under 1 GB, and this one is about 3 GB, so GitHub may refuse to publish it. The download above does not depend on Pages.

## In a game

- **Shift + Esc** comes back to the hub.
- **Shift + F** turns the stitched look on and off. The hub has the same switch.

The stitched look is in `games/shared/cozy.js`. It draws the lit surfaces of the 3D games as woven cloth with sewn seams. The Plush Valley games leave it off, because the look comes from them, and 2D games keep their own look.

## What is where

- `index.html`, `hub/` and `sw.js` are the hub. `hub/games.json` is its list, and `hub/files/` lists every file each game needs.
- `games/` holds the games, copied from JORJ1989F02 to JORJ1989F29. Most files used only to build them were left behind.
- `games/dead-mile-beta/` has a new cast in the Seamrippers style, made by its `tools/seam.mjs`. Dead Mile Beta in JORJ1989F18 still has the first one.
- Each game's credits and licences are in its folder.
