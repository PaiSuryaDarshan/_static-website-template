Lab.clt = Lab.presets.clt = (target,options = {}) => {
  const {$,S,api,slider,cleanup}=mount(target,'<div class="demo"><div id="chart"></div><div><div class="sliders" id="controls"></div><div class="row"><select id="distribution" aria-label="Distribution"><option value="u">Uniform</option><option value="e">Exponential</option><option value="c">Coin flip</option></select><button id="draw">Draw 200 means</button><button id="reset">Reset</button></div><div class="out" id="readout"></div></div></div>');
  const distributions={u:[()=>Math.random(),.5,1/12],e:[()=>-Math.log(1-Math.random()),1,1],c:[()=>+(Math.random()<.5),.5,.25]};
  S.means=[];
  $('distribution').value=options.distribution || 'u';
  const distribution=()=>distributions[$('distribution').value] || distributions.u;
  const reset=()=>{S.means.length=0;update();};
  slider('#controls',{id:'n',label:'Sample size n',min:1,max:50,step:1,value:options.n ?? 5},reset);
  const normal=x=>{
    const [,mu,v]=distribution(),sd=Math.sqrt(v/S.n);
    return Math.exp(-((x-mu)**2)/(2*sd*sd))/(sd*Math.sqrt(2*Math.PI));
  };
  const histogram=Lab.histogram($('chart'),{x:[-2.6,4.6],bins:50,reference:normal,referenceLabel:'Normal curve'});
  function update(){
    const [,mu,v]=distribution();
    const span=3.6*Math.sqrt(v);
    histogram.state.x=[mu-span,mu+span];
    histogram.state.values=S.means;histogram.redraw();
    $('readout').textContent=S.means.length+' means of n = '+S.n+' · normal curve mean '+mu+', sd '+Math.sqrt(v/S.n).toFixed(3);
  }
  $('draw').onclick=()=>{
    const [sample]=distribution();
    for(let i=0;i<200;i++)S.means.push(Array.from({length:S.n},sample).reduce((a,b)=>a+b,0)/S.n);
    update();
  };
  $('reset').onclick=$('distribution').onchange=reset;
  update();cleanup(histogram.destroy);
  return {...api(),redraw:update};
};
