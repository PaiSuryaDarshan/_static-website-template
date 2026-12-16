Lab.surface3d = (target, options = {}) => {
  const {root, $, S, C, slider, api, cleanup, listen, redraw} = mount(target, "<div class=\"demo\"><div class=\"stage\"><canvas id=\"su\" height=\"420\"></canvas></div>\n<div><div class=\"sliders\" id=\"s4\"></div></div></div>");
let rot=options.rotation ? [...options.rotation] : [.8,.9];
const F=options.f || field, xr=options.x || [-2,2], yr=options.y || [-2,2];slider('#s4',{id:'zs',tex:'z\\text{ scale}',min:.1,max:.6,step:.01,value:.3,color:'c1'});
const su=C('su',o=>{const{ctx,W,H}=o,n=26,[a,b]=rot,s=Math.min(W,H)/5.2;
  const P=(x,y,z)=>{const x1=x*Math.cos(a)-y*Math.sin(a),y1=x*Math.sin(a)+y*Math.cos(a),z1=Math.min(z,6)*S.zs;return[W/2+x1*s,H/2+(y1*Math.cos(b)-z1*Math.sin(b)*2.2)*s*.6+s*.4]};
  ctx.lineWidth=1;for(let k=0;k<2;k++)for(let i=0;i<=n;i++){ctx.beginPath();for(let j=0;j<=n;j++){const u=i/n,v=j/n,[u1,v1]=k?[v,u]:[u,v],x=xr[0]+u1*(xr[1]-xr[0]),y=yr[0]+v1*(yr[1]-yr[0]),z=F(x,y),[px,py]=P(x,y,z);
    ctx.strokeStyle=col('c1');ctx.globalAlpha=z<.6?1:.3;j?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.stroke()}ctx.globalAlpha=1});
let drag=null;su.cv.addEventListener('pointerdown',e=>{drag=pt(su.cv,e);su.cv.setPointerCapture(e.pointerId)});
su.cv.addEventListener('pointermove',e=>{if(!drag)return;const p=pt(su.cv,e);rot[0]+=(p[0]-drag[0])/120;rot[1]=Math.max(.15,Math.min(1.45,rot[1]+(p[1]-drag[1])/120));drag=p;su.draw()});
su.cv.onpointerup=su.cv.onpointercancel=()=>{drag=null};
su.cv.dataset.pointer='';
  return api({rotation:rot});
};
