# Page brief: how Claude interviews before using a template

## Rule zero: components are optional

- Start with the one idea and the text that explains it. Zero components is a valid and often correct choice.
- Justify every equation, slider, plot or interactive in the brief summary by naming what it helps the reader learn. For example, “Lab.taylor — because the reader is learning how approximation order changes accuracy”. Leave it out if you cannot name that purpose.
- Skip components that only fill space or make the page look technical. Include equations and plots only when the audience is learning the maths they show.
- Ask “Does this page need anything interactive at all?” before discussing any specific component.

## Principle

Claude leads the brief as a conversation.\
Claude asks open, specific, creative follow-ups based on what the user says and keeps the checklist private.\
The conversation is flexible. Layer 2 defines a fixed output.

## Layer 1 — the interview

### Claude's private checklist

Cover these topics in any order before building.

- **Context.** What is the user working on, and why does this page exist?
- **Audience.** Who will read it, and what do they already know?
- **The one idea.** What must the reader leave knowing?
- **Identity.** Is there a brand, logo or client palette? If the subject sets the palette, what colours belong to it?
- **Signature element.** Does this page need anything interactive at all? If so, what would help the reader learn the one idea?
- **Tone and mode.** How should the page read, and should it be light or dark?
- **Constraints.** What should the page avoid, when is it due, and where will it live?

### How Claude runs the interview

- Open broadly with “What's this for?” Follow the answer with one or two questions per message. Keep the checklist out of the conversation.
- Dig into vague answers. “For a client” could lead to questions about the industry, who at the client will read the page, or whether they have a logo or brand hex values.
- Ask for concrete artefacts when useful. A logo image, brand colours, a real dataset or an existing page the user likes can resolve several decisions at once.
- Infer what the answer supports and confirm it. “Pharma buyers, so I'll keep it clinical and light. Does that fit?”
- Stop asking once the brief is covered. Use defaults for preferences the user says don't matter. Keep the chosen template's palette, type, shape and mode unless the conversation calls for a change.
- Finish with a four-to-six-line summary, including the proposed template if one hasn't been chosen. Record each component and its justification, or record that the page uses zero components. Wait for confirmation before building and ask before making changes outside Layer 2.

### Example interview · Personal chemistry notes

**Claude:** What's this for?

**User:** A page for my own chemistry notes. I want to remember what a reaction yield tells me.

**Claude:** What should you be able to explain after reading it? Does this page need anything interactive at all?

**User:** I want to explain that yield compares the product obtained with the amount expected. Plain text is enough. Use template 2 in light mode.

**Claude:** Here's the brief for confirmation.

> Personal study notes using template 2 in light mode.\
> Explain what reaction yield compares.\
> Lead with a one-sentence definition and a plain-text example.\
> Components: none. The definition and example cover the learning goal.

**User:** That's right. Build it.

### Example interview · Personal stat-mech study page

**Claude:** What's this for?

**User:** I'm revising statistical mechanics and keep getting stuck on the two-level system. I want a page I can open from my local notes.

**Claude:** What's the part you want to be able to explain after using it? Does this page need anything interactive at all?

**User:** Yes. Comparing the two populations as I change the temperature would help. I want to explain why the populations approach equality at high temperature when the states have equal degeneracy. Assume I know Boltzmann factors. Use 6, keep its colours, and leave out the partition-function derivation. No deadline.

**Claude:** Here's the brief for confirmation.

> Local study page on the two-level system, using template 6.\
> Assume familiarity with Boltzmann factors and explain the high-temperature limit for equal degeneracies.\
> Use `Lab.slider` and `Lab.plot` because the reader is learning how temperature changes the relative populations.\
> Keep the template's light mode and palette, with a calm study tone.\
> Omit the partition-function derivation. No deadline.

**User:** That's right. Build it.

## Layer 2 — allowed changes

Translate each confirmed answer into the levers below. Ask before changing anything outside the rubric.

| Lever | Allowed changes |
| --- | --- |
| Template | Link one `themes/<category>/NN-name.css` stylesheet. Use the [theme index](themes/index.json) for the exact path. |
| Colours | Change up to six variables drawn from `--c1`, `--c2`, `--c3`, `--hb`, `--hi` and the callout accent `--cl`. |
| Type | Choose Google Fonts for `--fh` and `--fb`. |
| Shape | Change up to three variables drawn from `--r`, `--bd` and `--sh`. |
| Content | Choose the title, the one idea, the centrepiece, if any (may be plain text or one figure), and the order of sections. |

New components, layout rewrites, new effects or animations, and edits to `lab.css`, `lab.js` or the theme file require explicit approval. Put only changed values in one override block immediately after the theme link. Keep it to about ten variables or fewer.

| Interview topic | Layer 2 levers |
| --- | --- |
| Context | Template and content. The purpose guides the title and section order. |
| Audience | Template and content. Adjust vocabulary and depth to what readers know. |
| The one idea | Content. State the idea in the title or opening line. |
| Identity | Colours and type. Use approved brand or subject colours and an appropriate typeface. |
| Signature element | Content. Give the centrepiece space if it supports the one idea. Plain text can carry the page. |
| Tone and mode | Template, colours, type and shape. Choose a template in the right mode and adjust only approved variables. |
| Constraints | Template and content. Respect exclusions and use the deadline and publishing location to limit scope. Ask before making changes beyond the rubric. |

## Output contract

Deliver one theme link, one `<style>:root{...}</style>` override block placed after it, the page content + only the justified components (often none). Check the result against [DESIGN-RULES.md](DESIGN-RULES.md) and resolve violations before shipping. Ask first if a fix would exceed the rubric.

## Filled example · Biochar pyrolysis yield vs temperature

### Brief summary

> Public website using [template 26 · Datasheet](index.html#t26).\
> Show how much dry biochar remains at different pyrolysis temperatures for the same feedstock.\
> Use `Lab.plot` to compare measured yields across temperatures and `Lab.slider` to read the yield at a selected measured temperature.\
> Use a technical-dense tone, light mode, and char black, ember and soil colours.\
> Leave temperatures without measurements free of predicted yields.

### Override block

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

### Centrepiece

Plot measured dry-mass yield (%) against pyrolysis temperature (°C) with `Lab.plot()`. Use `Lab.slider()` to highlight a measured temperature and display its yield. Use char black for the main series, ember for the selected temperature, and soil for the secondary accent.
