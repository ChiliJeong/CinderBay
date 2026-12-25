# Cinder Bay

An open-world harbor-city game that runs in the browser. `index.html` is the whole game in one file: open it in a browser to play.

## Folders

- `src/` — the game's source: numbered `.js` files (stitched in name order), `style.css`, and `shell.html`, the page template.
- `test/bot.js` — a test player that drives the game through its jobs. It is not part of the game.

## Building

`index.html` is generated from `src/`. After changing anything in `src/`, rebuild it:

- Any system with Node.js: `node build.mjs`
- Windows PowerShell: `./build.ps1`

With Node.js the page is written without the source's comments and indents, which makes it about a tenth smaller to download; everything keeps its line, after a `//@@ file` marker, so an error can still be traced. `node build.mjs --full` keeps them. Without Node.js, `build.ps1` writes the full page, which plays the same.

Both produce the same file.

## Dev server (Windows)

`./serve.ps1` serves the game at http://localhost:8123/ and rebuilds it from `src/` on every reload. It also serves `test/bot.js` at `/bot.js`.
