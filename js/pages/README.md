# Adding a page

1. Copy `_template.js` and rename it, for example `promotion.js`.
2. Open `index.js`. Import your file and put it in the `PAGES` list where it belongs.
3. Run `node tools/serve.mjs` from the project folder and open <http://localhost:4173/#your-page-id>.
4. Edit, save, refresh. A note appears on the screen if something is misspelled or missing.

That is all. The index tabs, the scroll length, the paper thickness and the Quick read page follow the list.

Nothing needs building. Commit and push, and GitHub Pages serves it.

## The paper

Everything is placed in book units.

| | |
|---|---|
| `x` | -5 is the left edge, 0 is the fold, 5 is the right edge |
| `z` | -2.7 is the back, 2.7 is the front |
| `height` | how tall the piece is; a tree is about 2.5, a car 0.6 |

The title is printed along the front edge, so keep pieces behind `z: 1.5`. `title: 'Ann Arbor|2016'` puts one half on each page, and
`tab` is the short name on the index tab at the side.

## Pieces

| `type` | what it does |
|---|---|
| `stand` (default) | hinged to one page, stands up when the book opens |
| `fold` | glued across both pages, folds down the middle; needs `z` and `height`, no `x` |
| `flat` | stuck down like a scrap |

| option | |
|---|---|
| `art` | a name from the paper drawer (`/art.html`), or a path such as `'media/pages/bridge.png'` |
| `options` | text, colour and so on for that cutout; `seed` gives a different tree |
| `turn` | degrees to swing it left or right; 5 to 15 looks natural |
| `lift` | raise it on a paper strip (clouds, planes); `strut: false` hides the strip |
| `fact` | the card that opens when it is tapped |
| `name` | lets `setup` find it with `get('name')` |
| `lean` | how upright it stands, 85 by default |
| `angle` | for `fold`: 60 is a sharp V, 85 is nearly flat across |
| `stick` | small cutouts glued on top: `[{ art, height, x, y, name, fact }]` |

Your own pictures work too. A PNG with a transparent background gets the white cut edge by itself.

## Cards

Give a fact a `label` to make a button for it. Leave the label out and it becomes something to find.
Add `plain: 'Another title'` if the Quick read page needs a more straightforward heading.
Use `kind: 'mine'` for your work and `kind: 'company'` for company news, so the two are never confused.

`media` takes one of `{ image, alt }`, `{ video, alt }` or `{ youtube: 'id' }`. Put files in `/media`.

## Printing on the page

`prints` are painted in order: `{ patch }` fills a shape (add `pattern: 'lines'`, `'stripes'` or `'brick'`, or `waves: 5` for water), `{ road }` follows
points, `{ dash }` draws a dashed trail, `{ text, at: [x, z] }` writes. An upright phone shows only `x` from about -2.5 to 2.5;
`phoneAt: [x, z]` moves a line of text into view there.

Pages look best with the season's own `ground` colour from `js/seasons.js`. Colours are muted a little as they are painted, so that
everything sits together; the red car is the one bright thing on each page.

## Movement

`setup` runs once and may return `update`, which runs every frame.

```js
setup({ get, route, drive, calm }) {
  const balloon = get('balloon');
  balloon.tap = () => { /* the reader tapped it */ };
  balloon.drag = ({ x, z, phase }) => { balloon.x = x; };
  return { update({ t, time, dt }) { if (!calm) balloon.rise = Math.sin(time) * 0.1; } };
}
```

- `t` runs 0 to 1 as the reader scrolls through the page. `time` is seconds.
- You can change `x`, `z`, `turn`, `roll`, `rise`, `hop`, `lift` and `raise` (0 folds a piece away, 1 stands it up).
- `route(points, loop)` makes a path and `drive(car, path, 0..1)` moves a vehicle along it.
- `thread(a, b)` strings a thread between two places, for example `() => piece.point(0, 1)`.
- `glass(piece, { map: clip('media/film.mp4') })` plays a clip in a cutout with a window: `screen` or `tablet`.
  `image('media/picture.jpg')` shows a still instead. Wide pictures (16:9) fit `screen`.
- `calm` is true for readers who asked their computer for less movement. Leave things still for them.

## New drawings

Cutouts live in `js/art`. Each one is a size and a `draw` function that uses flat washes and fine engraved lines from `js/ink.js`.
Copy one that is close to what you want.
