var LAB_PALETTES = [
  {id:'paul-tol-bright', name:'Paul Tol bright', source:'Paul Tol, SRON', colors:['#4477AA','#EE6677','#228833','#CCBB44','#66CCEE','#AA3377']},
  {id:'paul-tol-muted', name:'Paul Tol muted', source:'Paul Tol, SRON', colors:['#332288','#88CCEE','#44AA99','#117733','#DDCC77','#CC6677']},
  {id:'paul-tol-vibrant', name:'Paul Tol vibrant', source:'Paul Tol, SRON', colors:['#0077BB','#33BBEE','#009988','#EE7733','#CC3311','#EE3377']},
  {id:'ibm-colour-blind-safe', name:'IBM colour-blind safe', source:'IBM', colors:['#648FFF','#785EF0','#DC267F','#FE6100','#FFB000','#222222']},
  {id:'colorbrewer-dark2', name:'ColorBrewer Dark2', source:'ColorBrewer', colors:['#1b9e77','#d95f02','#7570b3','#e7298a','#66a61e','#e6ab02']},
  {id:'tableau-10', name:'Tableau 10', source:'Tableau', colors:['#4E79A7','#F28E2B','#E15759','#76B7B2','#59A14F','#EDC948']},
  {id:'solarized', name:'Solarized', source:'Ethan Schoonover', colors:['#268bd2','#dc322f','#859900','#b58900','#2aa198','#d33682'], shared:true},
  {id:'nord', name:'Nord', source:'Nord', colors:['#5E81AC','#BF616A','#A3BE8C','#EBCB8B','#88C0D0','#B48EAD'], shared:true},
  {id:'gruvbox', name:'Gruvbox', source:'morhetz', colors:['#076678','#9d0006','#79740e','#b57614','#427b58','#8f3f71'], dark:['#83a598','#fb4934','#b8bb26','#fabd2f','#8ec07c','#d3869b']},
  {id:'kanagawa', name:'Kanagawa', source:'rebelot', colors:['#4d699b','#c84053','#6f894e','#77713f','#597b75','#624c83'], dark:['#7e9cd8','#c34043','#76946a','#c0a36e','#6a9589','#957fb8']},
  {id:'catppuccin', name:'Catppuccin', source:'Catppuccin', colors:['#1e66f5','#d20f39','#40a02b','#df8e1d','#179299','#8839ef'], dark:['#89b4fa','#f38ba8','#a6e3a1','#f9e2af','#94e2d5','#cba6f7']},
  {id:'rose-pine', name:'Rosé Pine', source:'Rosé Pine', colors:['#286983','#b4637a','#56949f','#ea9d34','#d7827e','#907aa9'], dark:['#31748f','#eb6f92','#9ccfd8','#f6c177','#ebbcba','#c4a7e7']},
  {id:'everforest', name:'Everforest', source:'sainnhe', colors:['#3a94c5','#f85552','#8da101','#dfa000','#35a77c','#df69ba'], dark:['#7fbbb3','#e67e80','#a7c080','#dbbc7f','#83c092','#d699b6']},
  {id:'tokyo-night', name:'Tokyo Night', source:'Tokyo Night', colors:['#2e7de9','#f52a65','#587539','#8c6c3e','#007197','#9854f1'], dark:['#7aa2f7','#f7768e','#9ece6a','#e0af68','#7dcfff','#bb9af7']},
  {id:'one', name:'One', source:'Atom One Light / One Dark', colors:['#4078f2','#e45649','#50a14f','#c18401','#0184bc','#a626a4'], dark:['#61afef','#e06c75','#98c379','#e5c07b','#56b6c2','#c678dd']},
];

function labPaletteColors(palette, mode) {
  if (mode !== 'dark' || palette.shared) return palette.colors;
  if (palette.dark) return palette.dark;
  return palette.colors.map(color => {
    const channels = color.slice(1).match(/../g);
    return '#' + channels.map(hex => {
      const channel = parseInt(hex, 16);
      return Math.round(channel * .75 + 255 * .25).toString(16).padStart(2, '0');
    }).join('');
  });
}

function labPalettePreview(palette) {
  const preview = document.createElement('span');
  preview.className = 'palette-preview';
  if (palette.dark) {
    const label = document.createElement('small');
    label.textContent = 'light/dark twin';
    preview.append(label);
  }
  for (const [label, colors] of palette.dark ? [['Light', palette.colors], ['Dark', palette.dark]] : [['', palette.colors]]) {
    const row = document.createElement('span');
    row.className = 'palette-swatches';
    if (label) {
      const caption = document.createElement('span');
      caption.className = 'palette-swatch-label';
      caption.textContent = label;
      row.append(caption);
    }
    for (const color of colors) {
      const swatch = document.createElement('span');
      swatch.className = 'palette-swatch';
      swatch.style.backgroundColor = color;
      swatch.setAttribute('aria-hidden', 'true');
      row.append(swatch);
    }
    preview.append(row);
  }
  return preview;
}

if (typeof module !== 'undefined') module.exports = { LAB_PALETTES, labPaletteColors };
