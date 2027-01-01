# jasontoff.com

Jason as a large head on a hill, in black and white dots. Open `index.html` in a browser. There is nothing to build or install, and any static host can serve the folder as it is.

- `js/hill.js`, `js/eyes.js`, `js/mouth.js`, `js/hair.js`: the four places. Each lists its drawing, then its `spots` (what can be poked, and what it says).
- `js/kit.js`: drawing helpers, the curls, the moon and the Thoughts.
- `js/hill.js` also has the sneeze balls (`launch`, `roll`) and the open mouth (`wideOpen`).
- `js/engine.js`: turns each frame into dots, and handles the camera, pointer, keyboard and moving between places.
- `js/sound.js`: every sound, made in the browser.
- `index.html`: the links along the bottom. The signpost (which also has PALS) in `js/hair.js` has its own copy of them.

The font is Jersey 10 (SIL Open Font License, in `fonts/`). All the art and music is original.

To change which head is used, set `style: 'engraved'` near the end of `js/hill.js` to `'ink'` or `'caricature'`, and the `look = STYLES.engraved` line near the top to match.
