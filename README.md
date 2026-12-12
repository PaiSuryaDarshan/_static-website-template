# _static-website-template

Reusable look-and-feel for interactive science pages. A page writes only its content and a few `Lab.*` calls. The shared code handles sliders, plots and equations, and a theme file sets the style.

- `index.html`: the demo. Every component on one page, with a template switcher (◀ ▶).
- `gallery.html`: all templates side by side as mini cards.

## Layout

```
lab.css              shared component structure (no colours or fonts of its own)
lab.js               behaviour: sliders, plots, KaTeX equations
themes.js            the source of truth for every template (one entry each)
themes/NN-name.css   generated theme files: one per template
tools/build-themes.js  regenerates themes/ from themes.js
index.html           demo + switcher
gallery.html         side-by-side picker
```

## Use in a page

```html
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pai-lab-ui@2.0.0/lab.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pai-lab-ui@2.0.0/themes/06-swiss.css">
...
<script src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/pai-lab-ui@2.0.0/lab.js"></script>
```

To change a page's look, change the theme line. Always pin the version.

## Components

| What | How |
|---|---|
| Page shell | `.hero` > `.wrap`, sections `.sec`, layouts `.grid` / `.split`, boxes `.card` |
| Equation | `<div class="eq" data-tex="x = \c1{A}\cos(\c3{\omega} t)"></div>` (a span gives inline maths) |
| Colours | `\c1{..}` to `\c6{..}` in LaTeX, and `color:'c1'` in sliders and plots: the same colour everywhere |
| Slider | `Lab.slider('#box',{id:'A',tex:'\\c1{A}',min:0,max:2,value:1,color:'c1'})` → value in `Lab.S.A` |
| Plot | `Lab.plot('#el',{x:[0,10],y:[-2,2],series:[{f:(t,S)=>S.A*Math.cos(t),color:'c1',label:'x'}]})` |
| React to sliders | `Lab.on(S => ...)` |
| After a theme swap | `Lab.redraw()` |
| Text blocks | `.callout`, `.example` (its first `<b>` is the title), `<details>`, tables, `.small` |

## Add or change a template

1. Edit or add an entry in `themes.js`: `['Name', {fh, fb, bg, ink, pn, hb, hi, c1, c2, c3, tk, cb, r, ...}]`.
2. Run `node tools/build-themes.js`.
3. Commit the regenerated `themes/` folder.

Theme variables: `fh`/`fb` are the heading/body fonts (Google Fonts); `bg`, `ink` are the page background and text; `pn` is the panel background; `hb`/`hi`/`hl` are the hero background, text and bottom line; `c1`–`c3` are the variable colours; `tk` is the slider track and grid lines; `cb`/`cl` are the callout background and edge; `r` is the corner radius; `bd`/`sh`/`pb` are the card border, shadow and panel border; `th`/`tr` are the track height and radius; `hw`/`hh`/`hr`/`hbd` are the slider handle width, height, radius and border; `bgi`/`bgs` are an optional background pattern and its size.

## Release

1. Bump `version` in `package.json`.
2. `git commit`, then `git tag vX.Y.Z`, then `git push --tags`.
3. `npm publish`.

MIT licence.
