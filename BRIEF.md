# Page brief: how Claude interviews before using a template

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
- **Signature element.** What interactive or figure could only belong to this subject?
- **Tone and mode.** How should the page read, and should it be light or dark?
- **Constraints.** What should the page avoid, when is it due, and where will it live?

### How Claude runs the interview

- Open broadly with “What's this for?” Follow the answer with one or two questions per message. Keep the checklist out of the conversation.
- Dig into vague answers. “For a client” could lead to questions about the industry, who at the client will read the page, or whether they have a logo or brand hex values.
- Ask for concrete artefacts when useful. A logo image, brand colours, a real dataset or an existing page the user likes can resolve several decisions at once.
- Infer what the answer supports and confirm it. “Pharma buyers, so I'll keep it clinical and light. Does that fit?”
- Stop asking once the brief is covered. Use defaults for preferences the user says don't matter. Keep the chosen template's palette, type, shape and mode unless the conversation calls for a change.
- Finish with a four-to-six-line summary, including the proposed template if one hasn't been chosen. Wait for the user to confirm before building. For professional work, flag any template in `ai-direct-generation` as requiring substantial adaptation, and ask before making changes outside Layer 2.

### Example interview · Pharma client page

**Claude:** What's this for?

**User:** A page about paracetamol synthesis for a pharma client. Their procurement team will read it on the supplier portal on Friday.

**Claude:** What's the one thing buyers need to take away? Do you have an approved figure or brand guide I can work from?

**User:** They need to know which quality record goes with each stage. I'll send the approved process diagram and the brand palette. Use the stage-to-record diagram as the centrepiece. Buyers know quality terminology, but leave out reaction conditions. A clinical, light page feels right.

**Claude:** Here's the brief for confirmation.

> Supplier portal page for pharma buyers, due Friday.\
> Show which quality record goes with each stage of paracetamol synthesis.\
> Lead with the approved stage-to-record diagram and omit reaction conditions.\
> Use the supplied palette, light mode and clinical tone.\
> Choose a light template suitable for client work. Confirm the template and scope before building.

**User:** Yes. Send me the template number with the diagram preview.

### Example interview · Personal stat-mech study page

**Claude:** What's this for?

**User:** I'm revising statistical mechanics and keep getting stuck on the two-level system. I want a page I can open from my local notes.

**Claude:** What's the part you want to be able to explain after using it? Would a temperature slider with the two state populations side by side help?

**User:** Yes. I want to explain why the populations approach equality at high temperature when the states have equal degeneracy. Assume I know Boltzmann factors. Use 6, keep its colours, and leave out the partition-function derivation. No deadline.

**Claude:** Here's the brief for confirmation.

> Local study page on the two-level system, using template 6.\
> Assume familiarity with Boltzmann factors and explain the high-temperature limit for equal degeneracies.\
> Make the temperature slider and paired populations the centrepiece.\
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
| Content | Choose the title, the one idea, the centrepiece from existing components, and the order of sections. |

New components, layout rewrites, new effects or animations, and edits to `lab.css`, `lab.js` or the theme file require explicit approval. Put only changed values in one override block immediately after the theme link. Keep it to about ten variables or fewer.

| Interview topic | Layer 2 levers |
| --- | --- |
| Context | Template and content. The purpose guides the title and section order. |
| Audience | Template and content. Adjust vocabulary and depth to what readers know. |
| The one idea | Content. State the idea in the title or opening line. |
| Identity | Colours and type. Use approved brand or subject colours and an appropriate typeface. |
| Signature element | Content. Give the chosen existing figure or interactive the most space. |
| Tone and mode | Template, colours, type and shape. Choose a template in the right mode and adjust only approved variables. |
| Constraints | Template and content. Respect exclusions and use the deadline and publishing location to limit scope. Ask before making changes beyond the rubric. |

## Output contract

Deliver one theme link, one `<style>:root{...}</style>` override block placed after it, the page content, and the `Lab.*` calls that power the interactive elements. Check the result against [DESIGN-RULES.md](DESIGN-RULES.md) and resolve violations before shipping. Ask first if a fix would exceed the rubric.

## Filled example · Biochar pyrolysis yield vs temperature

### Brief summary

> Public website using [template 26 · Datasheet](index.html#t26).\
> Show how much dry biochar remains at different pyrolysis temperatures for the same feedstock.\
> Lead with a measured-yield plot and a temperature slider that selects a measured point.\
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
