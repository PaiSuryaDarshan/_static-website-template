Lab.slice = (target, options = {}) => {
  const {root, $, S, C, slider, api, cleanup, listen, redraw} = mount(target, "<div class=\"demo\"><div id=\"slp\"></div>\n<div><div class=\"sliders\" id=\"s5\"></div></div></div>");
const x=options.x || [-2,2], range=options.y || [-2,2], f=options.f || field;
slider('#s5',{id:'y0',label:'Slice y₀',min:range[0],max:range[1],step:.01,value:options.y0 ?? .5},()=>plot());
const plot=Lab.plot($('slp'),{x,y:options.values || [-1,8],xlabel:'x',series:[
  {f:x=>f(x,S.y0),color:'c1',label:'g(x) = f(x, y₀)'},
  {f:x=>f(x,0),color:'c4',dash:true,label:'y₀ = 0 for reference'}
]});
cleanup(plot.destroy);
  return {...api(),redraw:plot};
};
