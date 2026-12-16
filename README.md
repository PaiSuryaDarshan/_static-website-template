# _static-website-template

> **⚠️ Not for professional use.** These are explainer templates I made for myself, for science and maths learning pages. Do not use them for client sites, landing pages, portfolios or any professional website.
>
> **If you really care about making professional, high-quality websites, read [LEARN-WEB-DESIGN.md](LEARN-WEB-DESIGN.md) first.**

Components are optional. Most pages should use few or none.

Reusable look-and-feel for interactive science pages. A page writes only its content and a few `Lab.*` calls. The shared code handles sliders, plots and equations, and a theme file sets the style.

## Browse the templates

On macOS or Linux:

```sh
git clone https://github.com/PaiSuryaDarshan/_static-website-template.git && cd _static-website-template && python3 -m http.server 8000 & sleep 1 && open http://localhost:8000 || xdg-open http://localhost:8000
```

On Windows PowerShell:

```powershell
git clone https://github.com/PaiSuryaDarshan/_static-website-template.git; cd _static-website-template; Start-Process "http://localhost:8000"; python -m http.server 8000
```

Or just double-click index.html.

Click through, then tell Claude 'use template N'. index.html#tN links straight to one.

- `index.html` shows every component with the template browser.
- `gallery.html` shows all templates side by side as mini cards.

## Using a template

Pick a number in the [template browser](index.html) or ask Claude to suggest one. Claude leads a short conversation about the page and asks you to confirm the summary before building. The [interview guide](BRIEF.md) defines the allowed changes. Claude links the theme, adds a small override block, writes the content, and checks the result against the [design rules](DESIGN-RULES.md).

## Layout

```
lab.css              shared component structure (no colours or fonts of its own)
lab.js               behaviour: sliders, plots, KaTeX equations
themes.js            the source of truth for every template (one entry each)
themes/<category>/NN-name.css  generated theme files, one per template
themes/index.json    global template numbers, categories and stylesheet paths
tools/build-themes.js  regenerates themes/ from themes.js
index.html           demo + template browser
gallery.html         side-by-side picker
```

## Use in a page

```html
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pai-lab-ui@2.1.0/lab.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pai-lab-ui@2.1.0/themes/ai-direct-generation/06-swiss.css">
...
<script src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/pai-lab-ui@2.1.0/lab.js"></script>
```

To change a page's look, change the theme line. Always pin the version.

## Palettes

Choose **Palette** in the template browser to apply six accent colours independently of the current template. The first three colour equations, sliders and plots. Use **Template default** to restore the template's accents. Share a selection with a link such as `index.html#t6-dark-p-nord`. The gallery's **Palette** dropdown applies the same choice to every card.

For your own page, link the palette immediately after the theme stylesheet.

```html
<link rel="stylesheet" href="themes/ai-direct-generation/06-swiss.css">
<link rel="stylesheet" href="palettes/nord.css">
```

Add a palette by appending an entry with a unique slug, display name, source and six hex colours to `palettes.js`, then run `node tools/build-themes.js`. Supply a six-colour `dark` array for an official light/dark twin. The picker shows both rows, and the gallery shows both rows for the selected twin. Use `shared: true` for sets such as Solarized and Nord that use the same accents in both modes. With neither field, the generated dark variant mixes each colour 25% toward white. The Okabe–Ito palette and close variants are excluded by the owner.

## Components

Start with the one idea and the text that explains it. Zero components is often right.\
Use an equation, slider, plot or interactive only when it teaches the reader something they need on this page.\
Name the reason in the brief summary. Leave it out if the reason is missing.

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

### Interactive library

Load `lab-components.js` after `lab.js` and KaTeX. Open the [interactive component demo](components.html) to try the library.

Each call accepts an element or selector and returns `{redraw, destroy, state}`. Use `destroy()` to release its controls, observers, and animation loop. Change the template or palette by loading its stylesheet, then call `Lab.redraw()` when it loads.

| Component | Options | Example |
| --- | --- | --- |
| `Lab.board` | `overlay`, `storageKey`, `height` | `Lab.board('#sketch', {overlay: '#plot canvas'})` |
| `Lab.contour` | `f`, `grad`, `x`, `y`, `overlay`, `storageKey` | `Lab.contour('#map', {f, grad, x: [-2, 2], y: [-2, 2]})` |
| `Lab.surface3d` | `f`, `x`, `y`, `rotation` | `Lab.surface3d('#surface', {f})` |
| `Lab.slice` | `f`, `x`, `y` (slice range), `y0`, `values` (plot range) | `Lab.slice('#cut', {f, y0: 0.5})` |
| `Lab.taylor` | `f`, `df`, `ddf`, `x`, `y`, `a` | `Lab.taylor('#approx', {f, df, ddf, a: 1})` |
| `Lab.optimizers` | `f`, `grad`, `hessian`, `x`, `y`, `start`, `methods` | `Lab.optimizers('#race', {methods: ['gd', 'momentum', 'newton']})` |
| `Lab.matrix` | `matrix` (flat or nested 2 × 2 array) | `Lab.matrix('#transform', {matrix: [[1, 2], [0, 1]]})` |
| `Lab.jacobianLens` | `F`, `J`, `point` | `Lab.jacobianLens('#lens', {F, J})` |
| `Lab.clt` | `n`, `distribution` (`u`, `e`, or `c`) | `Lab.clt('#means', {n: 10, distribution: 'e'})` |
| `Lab.dataFit` | `data` (pairs or text) | `Lab.dataFit('#fit', {data: [[1, 2], [2, 5]]})` |
| `Lab.fitGame` | `noise` | `Lab.fitGame('#game', {noise: 0.5})` |
| `Lab.pendulum` | `length`, `damping` | `Lab.pendulum('#pendulum', {length: 1.5, damping: 0.15})` |
| `Lab.arrhenius` | `Ea` (kJ/mol), `T` (K) | `Lab.arrhenius('#energy', {Ea: 60, T: 300})` |
| `Lab.particles` | `count`, `T` | `Lab.particles('#gas', {count: 90, T: 1})` |
| `Lab.hints` | `hints` (trusted HTML, supports `data-tex`) | `Lab.hints('#hints', {hints: ['Set both derivatives to zero.']})` |
| `Lab.checkpoint` | `question`, `choices`, `answer` (zero-based), `explanation` | `Lab.checkpoint('#check', {question, choices, answer: 2, explanation})` |
| `Lab.reveal` | `truth`, `newTruth`, `view`, `probe`, `probeBudget`, `actions`, `sketch`, `score`, `reveal`, `x`, `y` | `Lab.reveal('#puzzle', {truth, probe, score, reveal})` |
| `Lab.reveal.predictCurve` | `f`, `x`, `y` | `Lab.reveal.predictCurve('#predict', {f, x: [0, 10], y: [0, 1]})` |
| `Lab.reveal.optimisationSandpit` | `difficulty` (0, 1, or 2) | `Lab.reveal.optimisationSandpit('#sandpit', {difficulty: 1})` |

Add a component in `components/`, then run `node tools/build-components.js` and commit the generated `lab-components.js` bundle.

#### Make your own reveal

The domain callbacks receive canvas coordinates and drawing helpers. `probe(point, truth, state)` returns `{draw(ctx, coordinates, state), text}`. Action descriptors take `{label, run(state, addProbe, redraw)}` and may provide `key` and `enabled(state)`. `score(state, truth)` returns `{title, text, rows}`, where `rows` is a label-to-value object. With focus in the puzzle, press **R** for Reveal or **N** for New puzzle.

This puzzle hides the mean of a uniform distribution. Each tap draws one random sample. Enter a guess before pressing Reveal.

```html
<label>Guess the mean <input id="mean-guess" type="number" value="5" step="0.1"></label>
<div id="mean-game"></div>
<script>
Lab.reveal('#mean-game', {
  x: [0, 10], y: [0, 1], probeBudget: 8,
  newTruth: () => ({mean: 2 + 6 * Math.random()}),
  probe(point, {mean}) {
    const sample = mean + 4 * Math.random() - 2;
    return {text: 'Sample ' + sample.toFixed(2)};
  },
  score(state, {mean}) {
    const guess = document.querySelector('#mean-guess').valueAsNumber;
    return {title: 'True mean ' + mean.toFixed(2),
      rows: {Error: Number.isFinite(guess) ? Math.abs(guess - mean).toFixed(2) : 'Enter a guess'}};
  },
  reveal(ctx, {mean}, {X, H}) {
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--c1');
    ctx.fillRect(X(mean) - 1, 0, 2, H);
  },
});
</script>
```

## Add or change a template

1. Edit an entry in `LAB_T` in `themes.js`, or append `['Name', {mode, fh, fb, bg, ink, ...}, 'category-slug', { ...otherMode }]`. The third element is a slug from `LAB_CATS`, and the fourth overrides colours for the opposite mode.
2. Keep existing entries in order. Template numbers are global and assigned by array position. Filenames use two digits, or three when there are more than 99 templates.
3. Run `node tools/build-themes.js` and commit the regenerated `themes/` folder.

For an editorial template, set `layout` in the base object. The generator records it in `themes/index.json`. The browser sets the matching `data-layout` on `<html>`. When building a page by hand, set that attribute yourself and link `lab.css` and the selected theme. The theme supplies colour and type, and `lab.css` supplies the structure.

Use `.side` for a margin note, `<figure class="fig">` with a `<figcaption>` for captioned figures, and `.num` on textbook sections, figures and equations to enable counters. Add a `data-caption` attribute when an equation needs a caption. Margin notes move into the reading flow on small screens.

Theme variables: `fh`/`fb` are the heading/body fonts (Google Fonts); `bg`, `ink` are the page background and text; `pn` is the panel background; `hb`/`hi`/`hl` are the hero background, text and bottom line; `c1`–`c3` are the variable colours; `tk` is the slider track and grid lines; `cb`/`cl` are the callout background and edge; `r` is the corner radius; `bd`/`sh`/`pb` are the card border, shadow and panel border; `th`/`tr` are the track height and radius; `hw`/`hh`/`hr`/`hbd` are the slider handle width, height, radius and border; `bgi`/`bgs` are an optional background pattern and its size.

## Categories

- ai-direct-generation — AI direct generation (not recommended for professional purposes), templates 1–29.

- editorial-layouts — Editorial layouts (structure-led, still personal use only), templates 30–33.
  - [30 · Margin notes](index.html#t30), `tufte` — a reading column with side notes.
  - [31 · Textbook](index.html#t31), `textbook` — numbered references and margin definitions.
  - [32 · Lab notebook](index.html#t32), `notebook` — dated entries with inline apparatus.
  - [33 · Broadsheet](index.html#t33), `columns` — a masthead and columns interrupted by a full-width figure.

## Release

1. Bump `version` in `package.json`.
2. `git commit`, then `git tag vX.Y.Z`, then `git push --tags`.
3. `npm publish`.

MIT licence.
