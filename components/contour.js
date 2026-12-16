Lab.contour = (target,options = {}) => {
  const {root,C,$,slider,S,api,cleanup} = mount(target,
    '<div class="demo"><div class="stage"><canvas id="map" height="420" aria-label="Contour map"></canvas></div><div><div class="sliders" id="controls"></div><div id="overlay"></div><div class="out" id="readout">Tap the map.</div></div></div>');
  const x=options.x || [-2,2], y=options.y || [-2,2];
  const f=options.f || ((x,y)=>field(x,y,S.c));
  const grad=options.grad || (options.f ? derivative(f) : (x,y)=>gradient(x,y,S.c));
  if (!options.f) slider('#controls',{id:'c',label:'Coupling c',min:-.6,max:.6,step:.01,value:.25,color:'c4'},()=>{options.onCoupling?.(S.c);map.draw();});
  if (options.f) $('controls').remove();
  const map=C('map',view=>{
    const {ctx,W,H}=view;
    heatmap(view,f,x,y);
    const a=axes(view,x,y);
    for (let i=0;i<14;i++) for (let j=0;j<14;j++) {
      const gx0=x[0]+(x[1]-x[0])*(i+.5)/14, gy0=y[0]+(y[1]-y[0])*(j+.5)/14;
      const [gx,gy]=grad(gx0,gy0), magnitude=Math.hypot(gx,gy);
      if(magnitude<.001)continue;
      const length=Math.min(14,4+magnitude*3), px=a.X(gx0),py=a.Y(gy0);
      arrow(ctx,px,py,px-gx/magnitude*length,py+gy/magnitude*length,col('ink'),1.2);
    }
    if(S.point){
      const [gx,gy]=grad(...S.point), px=a.X(S.point[0]), py=a.Y(S.point[1]);
      arrow(ctx,px,py,px-gx*18,py+gy*18,col('c2'),3);
      dot(ctx,px,py,col('ink'));
      $('readout').textContent='('+S.point.map(v=>v.toFixed(2)).join(', ')+')  f = '+f(...S.point).toFixed(3)+'  |∇f| = '+Math.hypot(gx,gy).toFixed(3);
    }
  });
  map.cv.onclick=event=>{
    const [px,py]=pt(map.cv,event);
    S.point=[x[0]+px/map.W*(x[1]-x[0]),y[1]-py/map.H*(y[1]-y[0])];
    map.draw();
  };
  if(options.overlay){
    const board=Lab.board($('overlay'),{overlay:map.cv,enabled:false,color:'c2',storageKey:options.storageKey});
    cleanup(board.destroy);
  }
  return api({canvas:map.cv});
};
