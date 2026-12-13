# _static-website-template

> **⚠️ Not for professional use.** These are explainer templates I made for myself, for science and maths learning pages. Do not use them for client sites, landing pages, portfolios or any professional website.
>
> **If you really care about making professional, high-quality websites, read [LEARN-WEB-DESIGN.md](LEARN-WEB-DESIGN.md) first.**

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
