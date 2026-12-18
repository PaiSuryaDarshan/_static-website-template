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

### Primitives

Load `lab-components.js` after `lab.js`. The [component catalogue](components.html) shows the primitives and presets. Build pages from primitives. Presets are examples, not the menu.

Each call accepts an element or selector and returns `{redraw, destroy, state}`. Use `destroy()` to release its controls, observers and animation. Call `Lab.redraw()` after changing a stylesheet programmatically.

| Primitive | Options | Example |
| --- | --- | --- |
| `Lab.field` | Function, grid or CSV data, `units`, `label`, `layers`, `arrows`, `colorScale`, `invert`, `contourInterval` | `Lab.field('#map', {data: grid, label: 'Depth', units: 'm'})` |
| `Lab.surface` | Function, grid or CSV data, `x`, `y`, `units`, `label`, `rotation`, `scale` | `Lab.surface('#view', {data: grid, units: 'm'})` |
| `Lab.chart` | `series` with `f` or `points`, `kind`, `color`, `label`, `dash` and `x`, `y`, `xlabel`, `ylabel`, `fit` | `Lab.chart('#chart', {series: [{points, kind: 'points'}], fit: 'linear'})` |
| `Lab.histogram` | `values`, `bins`, `reference`, `xlabel`, `x`, `y` | `Lab.histogram('#counts', {values, bins: 12, xlabel: 'Length'})` |
| `Lab.trajectory` | `background` (an existing field), `paths`, `x`, `y` | `Lab.trajectory('#route', {background: field, paths})` |
| `Lab.player` | `step`, `onReset`, `speed` (ms between steps), `autoplay` | `Lab.player('#controls', {step, onReset, speed: 100})` |
| `Lab.transform` | `map` as a function or matrix, `showEigen`, `probe`, `point` | `Lab.transform('#grid', {map: [[1, 2], [0, 1]], showEigen: true})` |
| `Lab.sim` | `init`, `step`, `draw`, `height`, `autoplay` | `Lab.sim('#simulation', {init, step, draw})` |
| `Lab.board` | `overlay`, `storageKey`, `height` | `Lab.board('#sketch', {overlay: '#plot canvas'})` |
| `Lab.reveal` | `truth`, `newTruth`, `view`, `probe`, `probeBudget`, `actions`, `sketch`, `score`, `reveal`, `x`, `y` | `Lab.reveal('#puzzle', {truth, probe, score, reveal})` |
| `Lab.hints` | `hints` (trusted HTML, supports `data-tex`) | `Lab.hints('#hints', {hints: ['Read the first row.']})` |
| `Lab.checkpoint` | `question`, `choices`, `answer` (zero-based), `explanation` | `Lab.checkpoint('#check', {question, choices, answer: 2, explanation})` |

Fields and surfaces accept a function, a numeric CSV grid, or `{grid, x, y}`. The first row is at the lower y bound. Charts accept coordinate pairs or CSV in `points`, and support line, points, bars and residuals. The [oil pit example](examples/oil-pit.html) uses a depth grid and an optional vector layer. Append `?template=6&mode=dark&palette=nord` to preview another combination.

### Presets

Use `Lab.presets` for the named presets below. The existing v3.0.0 names remain callable.

| Preset | Primitives |
| --- | --- |
| `contourGradient` | Field and optional Board |
| `optimiserRace` | Field, Trajectory, Chart, Player |
| `taylor`, `slice`, `dataFit`, `fitGame` | Chart |
| `matrixTransformer`, `jacobianLens` | Transform |
| `clt` | Histogram |
| `pendulum` | Sim and Player |
| `arrhenius` | Sim |
| `gasParticles` | Sim, Histogram and Player |
| `Lab.reveal.predictCurve`, `Lab.reveal.optimisationSandpit` | Reveal |

Add general tools in `components/` and subject examples in `components/presets/`. Run `node tools/build-components.js` to regenerate the bundle.

### Wheels

Use a wheel when the learner needs to follow or compare a sequence of ideas. It is a planning and teaching tool. Rule zero applies.

`Lab.wheel('#lesson')` opens the default 4MAT lesson. The other presets share one set of three rings with different paths.

| Call | Path |
| --- | --- |
| `Lab.wheel.fourmat('#lesson', {lesson})` | Clockwise in the fixed eight-step order |
| `Lab.wheel.deepSpiral('#lesson', {levels, lesson, centre})` | Ring by ring |
| `Lab.wheel.deepDive('#lesson', {levels, lesson, centre})` | Quadrant by quadrant |
| `Lab.wheel.warmUpDeepDive('#lesson', {levels, lesson, centre})` | Full outer ring, then quadrants through the inner rings |

Create a wheel with `Lab.wheel(selector, {rings, split, path, steps, centre, tracks})`. List rings from outermost to innermost. Each ring accepts `{name, short, text, sectors}` with one band or four quadrants. Each sector accepts `{name, short, text, halves, examples}`. Each half accepts `{mode, name, text, examples}`. Use `split: true`, `'outer'`, or `false`. Set `path` to `'clockwise'`, `'spiral'`, `'dive'`, `'warm'`, or `null`. Supply `steps` as an array of names to override the route. Use `centre: {title, text}` for a central question.

To change the lesson, pass `{lesson: {quarters, tracks}}` to a preset. Each track can provide `button`, `context`, `sceneButton`, `scene`, and `question`. List a cell's examples in track order. With KaTeX loaded, use `\\(...\\)` for inline formulas and `$$...$$` for display formulas.

### Bowl

Use `Lab.bowl.deepSpiralBowl('#lesson')` when the learner needs to see how a sequence of ideas leads to a central question. The demo follows how the Gini coefficient describes the concentration of atomic reactivity.

Use `Lab.bowl(selector, options)` for other subjects. Pass `quadrants` in clockwise order, `rings` from outer to inner, and `cells[ring][quadrant]` as a text string or a `{title, text}` object. Set `core: {title, text}` for the final card. Use `tilt` (15–90°), `depth` (40–260), `azimuth` and `showPath` to set the initial view.

Use Previous and Next step to read the cells in sequence. Top view and 3D view change the projection. Drag sideways to turn it or use Tilt to change the viewing angle. The bowl takes its four colours from the active palette and supports the same KaTeX notation as the wheels.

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
