Lab.taylor = Lab.presets.taylor = (target,options = {}) => {
  const {$,S,slider,api,cleanup}=mount(target,'<div class="demo"><div id="chart"></div><div class="sliders" id="controls"></div></div>');
  const f=options.f || (x=>Math.sin(x)+.3*x),df=options.df || (x=>(f(x+.001)-f(x-.001))/.002),
    ddf=options.ddf || (x=>(f(x+.001)-2*f(x)+f(x-.001))/.000001),x=options.x || [-7,7];
  slider('#controls',{id:'a',label:'Expansion point a',min:x[0]+1,max:x[1]-1,step:.01,value:options.a ?? 1},()=>chart.redraw());
  const first=x=>f(S.a)+df(S.a)*(x-S.a);
  const chart=Lab.chart($('chart'),{x,y:options.y || [-4,4],xlabel:'x',series:[
    {f,color:'c3',label:'f(x)'},{f:first,color:'c1',label:'1st order'},
    {f:x=>first(x)+.5*ddf(S.a)*(x-S.a)**2,color:'c2',dash:true,label:'2nd order'},
  ]});
  cleanup(chart.destroy);
  return {...api(),redraw:chart.redraw};
};
