Lab.jacobianLens = Lab.presets.jacobianLens = (target,options = {}) => {
  const {$,S,api,slider,cleanup}=mount(target,'<div class="demo"><div id="grid"></div><div class="sliders" id="controls"></div></div>');
  slider('#controls',{id:'k',label:'Deformation k',min:0,max:.9,step:.01,value:.45},()=>grid.redraw());
  const grid=Lab.transform($('grid'),{map:options.F || ((x,y)=>[x+S.k*Math.sin(y),y+S.k*Math.sin(x)]),
    jacobian:options.J,point:options.point || [.6,-.4],probe:true});
  cleanup(grid.destroy);
  return {...api({get point(){return grid.state.point;}}),redraw:grid.redraw};
};
