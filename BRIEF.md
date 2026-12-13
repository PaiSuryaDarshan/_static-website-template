# Page brief: questions asked before using a template

Answer these questions before building a page from a template. Skip preferences you don't care about and the defaults apply. The answers guide the content and layout and become a small `:root` override block placed after the theme stylesheet.

## Questions

1. **Template.** Pick a number from the [template browser](index.html). Default is to ask which template to use.
2. **Audience.** Choose me studying, friend learning, public website, or client or professional. Default is me studying. **For client or professional work, warn that `ai-direct-generation` requires substantial adaptation before use.**
3. **The one idea.** Write one sentence the reader must leave knowing. This answer is required.
4. **Colours.** Keep the template colours, draw colours from the subject (name it), or supply brand hex values. Default is to keep the template colours.
5. **Signature element.** Name the one interactive or figure the page is built around. Default is the main equation and a slider-controlled plot.
6. **Tone.** Choose calm academic, playful, technical-dense, or editorial. Default is calm academic.
7. **Theme mode.** Choose light, dark, or both. Default is the template's own mode.
8. **Avoid.** List anything to leave out. This is optional, with no exclusions by default.

## How answers map to code

- **Q1** selects the stylesheet at `themes/<category>/NN-name.css`. Find the exact path in the [theme index](themes/index.json).
- **Q4, Q6 and Q7** set the visual overrides. Place the `<style>` block immediately after the theme link and keep it to 20 lines or fewer. Include only the variables that change. Tone can change `--fh` and `--fb` for type and `--r` for corner radius.

  ```html
  <style>:root{--c1:..;--c2:..;--c3:..;--hb:..;--fh:"..";}</style>
  ```

- **Q2, Q3 and Q5** shape the page. State Q3 in the hero title or first line. Give Q5 the most space. Use the audience's knowledge to set the depth and vocabulary.

Before shipping, check the page against [DESIGN-RULES.md](DESIGN-RULES.md) and fix every violation.

## Filled example

1. **Template.** [26 · Datasheet](index.html#t26).
2. **Audience.** Public website.
3. **The one idea.** Compare how much dry biochar remains at different pyrolysis temperatures for the same feedstock.
4. **Colours.** From biochar pyrolysis. Use char black `#1b1b1b`, ember `#e4572e`, and soil `#8a6a44`.
5. **Signature element.** A plot of measured dry-mass yield (%) against pyrolysis temperature (°C), with a slider that highlights a measured point and shows its yield.
6. **Tone.** Technical-dense.
7. **Theme mode.** Light.
8. **Avoid.** Predicted yields where no measurements are available.

Use char black for the hero and the main series, ember for the selected temperature, and soil for the secondary accent. Datasheet already supplies the light mode, compact spacing and technical typography.

```html
<link rel="stylesheet" href="themes/ai-direct-generation/26-datasheet.css">
<style>
  :root {
    --hb: #1b1b1b;
    --c1: #1b1b1b;
    --c2: #e4572e;
    --c3: #8a6a44;
  }
</style>
```
