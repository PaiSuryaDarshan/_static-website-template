# Design rules: avoid the AI-generated look

## 1. Colour

- **Don't** use indigo-to-purple gradients, gradient text, blurred glow blobs, or decorative dot or grid backgrounds. A grid can appear when the subject itself is a grid.
- **Do** derive colours from the subject and assign them specific jobs, such as marking a measured series or a selected value. Ask “Would this palette fit a fintech app equally well?” If yes, revisit the palette.

## 2. Containers

- **Don't** nest cards, give everything the same oversized corner radius, or put icons in tinted rounded squares.
- **Do** keep to one level of containers. Try spacing, type and dividers first. Delete a container and keep it deleted if nothing is lost.

## 3. Composition

- **Don't** default to a pill badge, centred headline, grey subtitle and two-button hero. Skip the stock dashboard sequence of three or four stat cards, a big chart and a card grid.
- **Do** start with what the reader does first. If the task is to compare two measurements, put the comparison and its controls where the reader can use them immediately.

## 4. Hierarchy

- **Don't** repeat a centred heading, subtitle and three-column grid in every section, or give primary and secondary actions the same emphasis.
- **Do** give the most important element the most space. Distinguish the primary action with weight or placement, and use asymmetry where it helps the reader follow the content.

## 5. Decoration

- **Don't** use glassmorphism, glows, hover scaling, or fade-up-on-scroll effects. Reserve pulsing dots for a real state that changes.
- **Do** make every visual effect communicate hierarchy, state, understanding or brand. For example, highlight a selected series so readers can connect its control to the data.

## 6. Content

- **Don't** use “unlock your potential”, “elevate your workflow”, “built for modern teams”, “seamless”, or “supercharge”. Leave out round fake statistics, invented testimonials and invented names.
- **Do** use real data, units and the precision the source supports, including messy values. Show real empty and error states that explain what happened and what the reader can do next.

## 7. Specificity

- **Don't** ship a page that passes unchanged when you swap its logo and subject name for another subject's.
- **Do** give each page one element only its subject could have, such as a figure using its measured variables. Keep defaults only when you can say why they fit.

## Pre-ship checklist

1. Does the palette come from this subject?
2. Does every remaining container serve a purpose, with no cards inside cards?
3. Does the page support the reader's first task right away?
4. Does the most important element get the most space?
5. Is the primary action clearly distinct from secondary actions?
6. Does every visual effect communicate hierarchy, state, understanding or brand?
7. Are claims, names and measurements real, with units where needed?
8. Do empty and error states explain what happened and what to do next?
9. Is the copy free of the banned phrases?
10. Would a logo-and-name swap expose at least one element specific to this subject?
