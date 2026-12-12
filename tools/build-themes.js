// Generates themes/NN-name.css from themes.js. Run: node tools/build-themes.js
const fs = require('fs'), path = require('path');
const { D, T } = require('../themes.js');
const out = path.join(__dirname, '..', 'themes');
fs.mkdirSync(out, { recursive: true });
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const system = ['Georgia'];
const index = [];
T.forEach(([name, o], i) => {
  const v = { ...D, r: '12px', ...o };
  const fonts = [...new Set([v.fh, v.fb])].filter(f => !system.includes(f));
  const imp = fonts.length
    ? `@import url("https://fonts.googleapis.com/css2?${fonts.map(f => 'family=' + f.replace(/ /g, '+') + ':wght@400;700').join('&')}&display=swap");\n`
    : '';
  const vars = Object.entries(v).map(([k, x]) =>
    (k === 'fh' || k === 'fb') ? `--${k}:"${x}"` : `--${k}:${x}`).join(';\n  ');
  const file = `${String(i + 1).padStart(2, '0')}-${slug(name)}.css`;
  fs.writeFileSync(path.join(out, file), `/* Template ${i + 1}: ${name} */\n${imp}:root{\n  ${vars}\n}\n`);
  index.push({ n: i + 1, name, file });
});
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(index, null, 1));
console.log(`built ${index.length} themes`);
