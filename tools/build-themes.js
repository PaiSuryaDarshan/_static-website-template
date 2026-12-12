// Generates themes/<category>/NN-name.css from themes.js. Run: node tools/build-themes.js
const fs = require('fs'), path = require('path');
const { D, T, C } = require('../themes.js');
const out = path.join(__dirname, '..', 'themes');
const indexPath = path.join(out, 'index.json');
const previous = fs.existsSync(indexPath) ? JSON.parse(fs.readFileSync(indexPath, 'utf8')) : [];
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const system = ['Georgia'];
const index = [];
const width = T.length > 99 ? 3 : 2;
T.forEach(([name, o, category], i) => {
  if (!Object.hasOwn(C, category) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category)) {
    throw new Error(`Invalid category for template ${i + 1}: ${category}`);
  }
  const v = { ...D, r: '12px', ...o };
  const fonts = [...new Set([v.fh, v.fb])].filter(f => !system.includes(f));
  const imp = fonts.length
    ? `@import url("https://fonts.googleapis.com/css2?${fonts.map(f => 'family=' + f.replace(/ /g, '+') + ':wght@400;700').join('&')}&display=swap");\n`
    : '';
  const vars = Object.entries(v).map(([k, x]) =>
    (k === 'fh' || k === 'fb') ? `--${k}:"${x}"` : `--${k}:${x}`).join(';\n  ');
  const filename = `${String(i + 1).padStart(width, '0')}-${slug(name)}.css`;
  const folder = path.join(out, category);
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, filename), `/* Template ${i + 1}: ${name} */\n${imp}:root{\n  ${vars}\n}\n`);
  index.push({ n: i + 1, name, category, categoryLabel: C[category], file: `themes/${category}/${filename}` });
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
