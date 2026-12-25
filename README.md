# kgingras.github.io

My career as a pop-up atlas. Scroll to turn the pages. Live at <https://kgingras.github.io>.

**To add a page, read [js/pages/README.md](js/pages/README.md).** It is one file per page.

## Run it

```
node tools/serve.mjs
```

Then open <http://localhost:4173>. There is nothing to install or build.

## Where things are

| | |
|---|---|
| `js/pages/` | the story, one file per page, in the order set by `index.js` |
| `js/pages/me.js` | name, email and links |
| `js/art/` | the cutouts, drawn in code; see them all at `/art.html` |
| `js/ink.js`, `js/paper.js` | the paint, the ink and the scissors |
| `js/popup.js` | how the paper folds |
| `js/book.js` | the book, the camera, the light and the weather |
| `js/main.js` | scrolling, cards, index tabs and sound |
| `read.html` | the plain version, written from the same pages |
| `Images/` | pictures; some of them are used by the [blog](https://github.com/kgingras/blog), so leave them here |

## Credits

[three.js](https://threejs.org) (MIT, in `vendor/`). Libre Caslon Text and Libre Franklin by Impallari Type and contributors, both under the
SIL Open Font License (in `fonts/`).
