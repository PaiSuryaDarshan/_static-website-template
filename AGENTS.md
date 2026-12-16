Scope: explainer pages for learning only. Components (equations, sliders, plots) are optional; use one only when the reader is learning that exact thing. If in doubt, leave it out. Never use this repo for professional, marketing or client pages.

Reviewing a page: remove any component whose justification is missing.

Every task in this repo ends with: run `node tools/build-themes.js` if themes.js changed, then `git add -A`, commit with a short clear message describing the change, and `git push` to the current branch. Never leave work uncommitted or unpushed. Do not edit files in themes/ by hand; edit themes.js and regenerate.

When building or changing any page or template: follow BRIEF.md for the inputs and check the result against DESIGN-RULES.md before committing. New templates must pass DESIGN-RULES.md.

Never add the Okabe–Ito palette or a close variant to this repo (owner's request).
