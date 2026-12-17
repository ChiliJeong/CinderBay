# Notes for Claude

## Shipping changes

The owner wants every change to go live without waiting for them:

- After pushing a change, open a pull request into `main` and merge it yourself; no need to ask first.
- Merge only when GitHub reports the pull request as cleanly mergeable. If it has a conflict or a failing check, tell the owner instead of forcing it.
- `main` is published by GitHub Pages at https://chilijeong.github.io/CinderBay/. After merging, wait for the Pages deployment to finish and give the owner that link.
- The live game is the built `index.html`, so run `node build.mjs` after editing `src/` and commit `index.html` along with the source.
