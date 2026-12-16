Lab.surface3d = (target,options = {}) => {
  const {$,api,slider,cleanup}=mount(target,'<div class="demo"><div id="view"></div><div class="sliders" id="controls"></div></div>');
  const surface=Lab.surface($('view'),{...options,data:options.f || field,x:options.x || [-2,2],y:options.y || [-2,2]});
  slider('#controls',{id:'zs',label:'Vertical scale',min:.1,max:.6,step:.01,value:.3},()=>{surface.state.scale=+scale.value;});
  const scale=$('controls').querySelector('input');
  cleanup(surface.destroy);
  return {...api({rotation:surface.state.rotation}),redraw:surface.redraw};
};
