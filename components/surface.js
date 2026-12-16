Lab.surface = (target,options = {}) => {
  const {x,y,value}=fieldData(options.data,options.x,options.y);
  const {C,$,api}=mount(target,'<div class="stage"><canvas id="surface" height="380"></canvas></div><div class="out" id="label"></div>');
  const rotation=[...(options.rotation || [.8,.9])];
  let drag, verticalScale=options.scale ?? .3;
  const view=C('surface',({ctx,W,H})=>{
    const samples=Array.from({length:27},(_,i)=>Array.from({length:27},(_,j)=>value(x[0]+i/26*(x[1]-x[0]),y[0]+j/26*(y[1]-y[0]))));
    const finite=samples.flat().filter(Number.isFinite),lo=Math.min(...finite),hi=Math.max(...finite);
  $('label').textContent=[options.label,options.units].filter(Boolean).join(' · ');
    const [a,b]=rotation,scale=Math.min(W,H)/5.2;
    const project=(i,j)=>{
      const u=-2+4*i/26,v=-2+4*j/26,z=samples[i][j];
      return [W/2+(u*Math.cos(a)-v*Math.sin(a))*scale,H/2+((u*Math.sin(a)+v*Math.cos(a))*Math.cos(b)-(z-lo)/(hi-lo||1)*6*verticalScale*Math.sin(b)*2.2)*scale*.6+scale*.4];
    };
    for(let i=0;i<=26;i++){
      line(ctx,Array.from({length:27},(_,j)=>project(i,j)).filter(p=>p.every(Number.isFinite)),col('c1'),1);
      line(ctx,Array.from({length:27},(_,j)=>project(j,i)).filter(p=>p.every(Number.isFinite)),col('c2'),1);
    }
  });
  view.cv.dataset.pointer='';
  view.cv.onpointerdown=event=>{drag=pt(view.cv,event);view.cv.setPointerCapture(event.pointerId);};
  view.cv.onpointermove=event=>{
    if(!drag)return;
    const [x,y]=pt(view.cv,event);
    rotation[0]+=(x-drag[0])/120;rotation[1]=Math.max(.15,Math.min(1.45,rotation[1]+(y-drag[1])/120));
    drag=[x,y];view.draw();
  };
  view.cv.onpointerup=view.cv.onpointercancel=()=>{drag=null;};
  return api({rotation,set scale(value){verticalScale=value;view.draw();},get scale(){return verticalScale;}});
};
