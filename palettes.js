var LAB_PALETTES = [
  {id:'paul-tol-bright', name:'Paul Tol bright', source:'Paul Tol, SRON', colors:['#4477AA','#EE6677','#228833','#CCBB44','#66CCEE','#AA3377']},
  {id:'paul-tol-muted', name:'Paul Tol muted', source:'Paul Tol, SRON', colors:['#332288','#88CCEE','#44AA99','#117733','#DDCC77','#CC6677']},
  {id:'paul-tol-vibrant', name:'Paul Tol vibrant', source:'Paul Tol, SRON', colors:['#0077BB','#33BBEE','#009988','#EE7733','#CC3311','#EE3377']},
  {id:'ibm-colour-blind-safe', name:'IBM colour-blind safe', source:'IBM', colors:['#648FFF','#785EF0','#DC267F','#FE6100','#FFB000','#222222']},
  {id:'colorbrewer-dark2', name:'ColorBrewer Dark2', source:'ColorBrewer', colors:['#1b9e77','#d95f02','#7570b3','#e7298a','#66a61e','#e6ab02']},
  {id:'tableau-10', name:'Tableau 10', source:'Tableau', colors:['#4E79A7','#F28E2B','#E15759','#76B7B2','#59A14F','#EDC948']},
  {id:'solarized', name:'Solarized', source:'Ethan Schoonover', colors:['#268bd2','#dc322f','#859900','#b58900','#2aa198','#d33682']},
  {id:'nord', name:'Nord', source:'Nord', colors:['#5E81AC','#BF616A','#A3BE8C','#EBCB8B','#88C0D0','#B48EAD']},
  {id:'gruvbox', name:'Gruvbox', source:'morhetz', colors:['#458588','#cc241d','#98971a','#d79921','#689d6a','#b16286']},
  {id:'kanagawa', name:'Kanagawa', source:'rebelot', colors:['#7e9cd8','#c34043','#76946a','#c0a36e','#6a9589','#957fb8']},
];

function labPaletteColors(palette, mode) {
  if (mode !== 'dark') return palette.colors;
  return palette.colors.map(color => {
    const channels = color.slice(1).match(/../g);
    return '#' + channels.map(hex => {
      const channel = parseInt(hex, 16);
      return Math.round(channel * .75 + 255 * .25).toString(16).padStart(2, '0');
    }).join('');
  });
}

if (typeof module !== 'undefined') module.exports = { LAB_PALETTES, labPaletteColors };
