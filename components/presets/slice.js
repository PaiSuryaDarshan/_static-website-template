Lab.slice = Lab.presets.slice = (target,options = {}) => {
  const {$,S,slider,api,cleanup}=mount(target,'<div class="demo"><div id="chart"></div><div class="sliders" id="controls"></div></div>');
  const x=options.x || [-2,2],range=options.y || [-2,2],f=options.f || field;
  slider('#controls',{id:'y0',label:'Slice y₀',min:range[0],max:range[1],step:.01,value:options.y0 ?? .5},()=>chart.redraw());
  const chart=Lab.chart($('chart'),{x,y:options.values || [-1,8],xlabel:'x',series:[
    {f:x=>f(x,S.y0),color:'c1',label:'g(x) = f(x, y₀)'},{f:x=>f(x,0),color:'c4',dash:true,label:'y₀ = 0 for reference'},
  ]});
  cleanup(chart.destroy);
  return {...api(),redraw:chart.redraw};
};
