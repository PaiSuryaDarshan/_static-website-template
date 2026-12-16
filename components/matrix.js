Lab.matrix = (target, options = {}) => {
  const {root, $, S, C, slider, api, cleanup, listen, redraw} = mount(target, "<div class=\"demo\"><div class=\"stage\"><canvas id=\"mt\" height=\"380\"></canvas></div>\n<div>\n<div class=\"mx\" id=\"mxi\"><input value=\"1.2\" aria-label=\"a\"><input value=\"0.6\" aria-label=\"b\"><input value=\"0.2\" aria-label=\"c\"><input value=\"0.9\" aria-label=\"d\"></div>\n<div class=\"out\" id=\"mto\" style=\"margin-top:10px\"></div></div></div>");
const inputs=[...$('mxi').querySelectorAll('input')];
(options.matrix?.flat() || []).forEach((value,i)=>{if(inputs[i]) inputs[i].value=value});
const mt=C('mt',o=>{const{ctx,W,H}=o,[a,b,c,d]=inputs.map(i=>+i.value||0),s=Math.min(W,H)/7,cx=W/2,cy=H/2,T=(x,y)=>[cx+(a*x+b*y)*s,cy-(c*x+d*y)*s];
  ctx.lineWidth=1;ctx.strokeStyle=col('tk');for(let k=-3;k<=3;k++){ctx.beginPath();ctx.moveTo(cx+k*s,0);ctx.lineTo(cx+k*s,H);ctx.moveTo(0,cy+k*s);ctx.lineTo(W,cy+k*s);ctx.stroke()}
  ctx.strokeStyle=col('c1');ctx.globalAlpha=.6;for(let k=-3;k<=3;k++){ctx.beginPath();ctx.moveTo(...T(k,-3));ctx.lineTo(...T(k,3));ctx.moveTo(...T(-3,k));ctx.lineTo(...T(3,k));ctx.stroke()}ctx.globalAlpha=1;
  ctx.strokeStyle=col('c3');ctx.lineWidth=2.5;ctx.beginPath();for(let i=0;i<=64;i++){const t=i/32*Math.PI,[x,y]=T(Math.cos(t),Math.sin(t));i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
  arrow(ctx,cx,cy,...T(1,0),col('c2'),2.5);arrow(ctx,cx,cy,...T(0,1),col('c4'),2.5);
  const tr=a+d,det=a*d-b*c,disc=tr*tr/4-det;let txt=`det = ${det.toFixed(3)}  (area ×${Math.abs(det).toFixed(2)}${det<0?', flipped':''})\n`;
  if(disc>=0){[tr/2+Math.sqrt(disc),tr/2-Math.sqrt(disc)].forEach((l,k)=>{let v=Math.abs(b)>1e-9?[b,l-a]:Math.abs(c)>1e-9?[l-d,c]:(Math.abs(l-a)<1e-9?[1,0]:[0,1]);const n=Math.hypot(...v);v=[v[0]/n,v[1]/n];
    ctx.strokeStyle=col('c6');ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.beginPath();ctx.moveTo(cx-v[0]*3*s,cy+v[1]*3*s);ctx.lineTo(cx+v[0]*3*s,cy-v[1]*3*s);ctx.stroke();ctx.setLineDash([]);txt+=`λ${k+1} = ${l.toFixed(3)}  v = (${v[0].toFixed(2)}, ${v[1].toFixed(2)})\n`})}
  else txt+=`complex eigenvalues ${(tr/2).toFixed(2)} ± ${Math.sqrt(-disc).toFixed(2)}i: a rotation, no fixed direction`;
  $('mto').textContent=txt});
$('mxi').addEventListener('input',()=>mt.draw());$('mto').style.whiteSpace='pre-line';
  return api({get matrix(){return inputs.map(input=>+input.value || 0)}});
};
