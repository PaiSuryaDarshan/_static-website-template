// Generates themes/<category>/NN-name.css from themes.js. Run: node tools/build-themes.js
const fs = require('fs'), path = require('path');
const { D, T, C } = require('../themes.js');
const { LAB_PALETTES, labPaletteColors } = require('../palettes.js');
const out = path.join(__dirname, '..', 'themes');
const indexPath = path.join(out, 'index.json');
const previous = fs.existsSync(indexPath) ? JSON.parse(fs.readFileSync(indexPath, 'utf8')) : [];
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const system = ['Georgia'];
const index = [];
const width = T.length > 99 ? 3 : 2;
T.forEach(([name, {mode, layout, ...base}, category, other], i) => {
  if (!Object.hasOwn(C, category) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category)) {
    throw new Error(`Invalid category for template ${i + 1}: ${category}`);
  }
  if (!['light', 'dark'].includes(mode) || !other) {
    throw new Error('Missing light or dark palette for template ' + (i + 1));
  }
  const v = { ...D, ...base };
  const otherMode = mode === 'light' ? 'dark' : 'light';
  const fonts = [...new Set([v.fh, v.fb])].filter(f => !system.includes(f));
  const imp = fonts.length
    ? `@import url("https://fonts.googleapis.com/css2?${fonts.map(f => 'family=' + f.replace(/ /g, '+') + ':wght@400;700').join('&')}&display=swap");\n`
    : '';
  const vars = (values, scheme) => [
    'color-scheme:' + scheme,
    ...Object.entries(values).map(([key, value]) =>
      (key === 'fh' || key === 'fb') ? '--' + key + ':"' + value + '"' : '--' + key + ':' + value)
  ].join(';\n  ');
  const baseVars = vars(v, mode);
  const otherVars = vars(other, otherMode);
  const filename = `${String(i + 1).padStart(width, '0')}-${slug(name)}.css`;
  const folder = path.join(out, category);
  fs.mkdirSync(folder, { recursive: true });
  const css = [
    `/* Template ${i + 1}: ${name} */\n${imp}:root{\n  ${baseVars}\n}`,
    `@media (prefers-color-scheme: ${otherMode}){\n  :root:not([data-theme]){\n    ${otherVars.replaceAll('\n', '\n  ')}\n  }\n}`,
    `:root[data-theme=${otherMode}]{\n  ${otherVars}\n}`,
    `:root[data-theme=${mode}]{\n  ${baseVars}\n}`,
  ].join('\n') + '\n';
  fs.writeFileSync(path.join(folder, filename), css);
  index.push({ n: i + 1, name, category, categoryLabel: C[category], modes: ['light', 'dark'], ...(layout ? {layout} : {}), file: `themes/${category}/${filename}` });
});
// Remove previously indexed stylesheets when a category, slug, or number width changes.
const currentFiles = new Set(index.map(({file}) => file));
for (const {file} of previous) {
  if (/^themes\/[a-z0-9-]+\/\d{2,}-[a-z0-9-]*\.css$/.test(file) && !currentFiles.has(file)) {
    fs.rmSync(path.join(out, '..', file), {force: true});
  }
}
fs.writeFileSync(indexPath, JSON.stringify(index, null, 1));
console.log(`built ${index.length} themes`);

const paletteOut = path.join(__dirname, '..', 'palettes');
fs.mkdirSync(paletteOut, {recursive: true});
const ids = new Set();
const validPaletteColors = colors => Array.isArray(colors) && colors.length === 6 &&
  colors.every(color => /^#[0-9a-f]{6}$/i.test(color));
const paletteIndex = LAB_PALETTES.map(palette => {
  const {id, name, colors, dark, shared} = palette;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || ids.has(id) ||
      !validPaletteColors(colors) || (dark !== undefined && (!validPaletteColors(dark) || shared))) {
    throw new Error('Invalid palette: ' + name);
  }
  ids.add(id);
  const filename = id + '.css';
  const vars = mode => labPaletteColors(palette, mode)
    .map((color, i) => '--c' + (i + 1) + ':' + color).join(';');
  // Match theme selector specificity so the later palette wins in every mode.
  const css = [
    ':root,:root[data-theme=light]{' + vars('light') + '}',
    '@media (prefers-color-scheme: dark){',
    '  :root:not([data-theme]){' + vars('dark') + '}',
    '}',
    ':root[data-theme=dark]{' + vars('dark') + '}',
  ].join('\n') + '\n';
  fs.writeFileSync(path.join(paletteOut, filename), css);
  return {...palette, file: 'palettes/' + filename};
});
fs.writeFileSync(path.join(paletteOut, 'index.json'), JSON.stringify(paletteIndex, null, 1) + '\n');
console.log('built ' + paletteIndex.length + ' palettes');
