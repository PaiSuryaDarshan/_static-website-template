Lab.jacobianLens = (target, options = {}) => {
  const {root, $, S, C, slider, api, cleanup, listen, redraw} = mount(target, "<div class=\"demo\"><div class=\"stage\"><canvas id=\"ja\" height=\"380\"></canvas></div>\n<div><div class=\"sliders\" id=\"s11\"></div>\n<div class=\"out\" id=\"jao\">Tap the grid.</div></div></div>");
slider('#s11',{id:'k',tex:'\\c1{k}',min:0,max:.9,step:.01,value:.45,color:'c1'});let jp=options.point || [.6,-.4];
const Fm=options.F || ((x,y)=>[x+S.k*Math.sin(y),y+S.k*Math.sin(x)]);
const jacobian=options.J || ((x,y)=>{
  if(!options.F)return [[1,S.k*Math.cos(y)],[S.k*Math.cos(x),1]];
  const h=.001, a=Fm(x+h,y), b=Fm(x-h,y), c=Fm(x,y+h), d=Fm(x,y-h);
  return a.map((v,i)=>[(v-b[i])/(2*h),(c[i]-d[i])/(2*h)]);
});
const ja=C('ja',o=>{const{ctx,W,H}=o,s=Math.min(W,H)/7.5,cx=W/2,cy=H/2,P=([x,y])=>[cx+x*s,cy-y*s];
  ctx.lineWidth=1;ctx.strokeStyle=col('tk');for(let k=-3;k<=3;k+=.5){ctx.beginPath();for(let t=-3;t<=3.01;t+=.1){const p=P(Fm(k,t));t>-3?ctx.lineTo(...p):ctx.moveTo(...p)}ctx.stroke();ctx.beginPath();for(let t=-3;t<=3.01;t+=.1){const p=P(Fm(t,k));t>-3?ctx.lineTo(...p):ctx.moveTo(...p)}ctx.stroke()}
  const h=.35,[x,y]=jp,sq=[[0,0],[h,0],[h,h],[0,h]],J=jacobian(x,y),c0=Fm(x,y);
  ctx.fillStyle=col('ink');ctx.globalAlpha=.18;ctx.beginPath();for(let t=0;t<=40;t++){const u=t/40*4,e=u<1?[u,0]:u<2?[1,u-1]:u<3?[3-u,1]:[0,4-u];ctx.lineTo(...P(Fm(x+e[0]*h,y+e[1]*h)))}ctx.fill();ctx.globalAlpha=1;
  ctx.strokeStyle=col('c2');ctx.lineWidth=2.5;ctx.beginPath();sq.forEach(([u,v],i)=>{const p=P([c0[0]+J[0][0]*u+J[0][1]*v,c0[1]+J[1][0]*u+J[1][1]*v]);i?ctx.lineTo(...p):ctx.moveTo(...p)});ctx.closePath();ctx.stroke();
  const det=J[0][0]*J[1][1]-J[0][1]*J[1][0];$('jao').textContent=`at (${x.toFixed(2)}, ${y.toFixed(2)})  J = ${JSON.stringify(J.map(row=>row.map(v=>+v.toFixed(2))))}  det J = ${det.toFixed(3)} (local area ×${det.toFixed(2)})`});
ja.cv.addEventListener('click',e=>{const[px,py]=pt(ja.cv,e),s=Math.min(ja.W,ja.H)/7.5;let t=[(px-ja.W/2)/s,-(py-ja.H/2)/s];
  for(let i=0;i<30;i++){const f=Fm(...t),J=jacobian(...t),dt=J[0][0]*J[1][1]-J[0][1]*J[1][0];if(Math.abs(dt)<1e-9)break;const r=[f[0]-(px-ja.W/2)/s,f[1]+(py-ja.H/2)/s];t=[t[0]-(J[1][1]*r[0]-J[0][1]*r[1])/dt,t[1]-(-J[1][0]*r[0]+J[0][0]*r[1])/dt]}jp=t;ja.draw()});
  return api({get point(){return jp}});
};
