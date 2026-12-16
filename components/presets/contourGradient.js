Lab.presets.contourGradient = (target,options = {}) => {
  const {root,$,S,slider,api,cleanup}=mount(target,'<div class="demo"><div id="field"></div><div><div class="sliders" id="controls"></div><div id="board"></div><div class="out" id="readout">Tap the map.</div></div></div>');
  const f=options.f || ((x,y)=>field(x,y,S.c)),grad=options.grad || (options.f?derivative(f):(x,y)=>gradient(x,y,S.c));
  if(!options.f)slider('#controls',{id:'c',label:'Coupling c',min:-.6,max:.6,step:.01,value:.25,color:'c4'},()=>{
    options.onCoupling?.(S.c);plot.redraw();
  });else $('controls').remove();
  const plot=Lab.field($('field'),{data:f,x:options.x || [-2,2],y:options.y || [-2,2],label:'f',
    arrows(x,y){return grad(x,y).map(v=>-v);},
    onProbe(point,value){
      $('readout').textContent='('+point.map(v=>v.toFixed(2)).join(', ')+')  f = '+value.toFixed(3)+'  |∇f| = '+Math.hypot(...grad(...point)).toFixed(3);
    }});
  cleanup(plot.destroy);
  if(options.overlay)cleanup(Lab.board($('board'),{overlay:plot.state.canvas,enabled:false,color:'c2',storageKey:options.storageKey}).destroy);
  const result=api({canvas:plot.state.canvas,get point(){return plot.state.point;}});
  return {...result,redraw:plot.redraw};
};
Lab.contour = Lab.contourGradient = Lab.presets.contourGradient;
