Lab.particles = (target, options = {}) => {
  const {root, $, S, C, slider, api, cleanup, listen, redraw} = mount(target, "<div class=\"demo\"><div><div class=\"stage\"><canvas id=\"ga\" height=\"300\"></canvas></div><div class=\"stage\" style=\"margin-top:10px\"><canvas id=\"gh\" height=\"150\"></canvas></div></div>\n<div><div class=\"sliders\" id=\"s17\"></div><div class=\"row\"><button id=\"gar\">All same speed</button></div></div></div>");
slider('#s17',{id:'Tg',tex:'\\c1{T}',min:.3,max:3,step:.01,value:options.T ?? 1,color:'c1'});
const N=options.count ?? 90,R=4;let ps=[];const init=()=>{ps=Array.from({length:N},()=>{const a=Math.random()*7;return{x:Math.random(),y:Math.random(),vx:Math.cos(a),vy:Math.sin(a)}})};init();
let lastT=1;const ga=C('ga',o=>{const{ctx,W,H}=o;ps.forEach(p=>{const v=Math.hypot(p.vx,p.vy);ctx.fillStyle=v>1.6*Math.sqrt(S.Tg)?col('c2'):col('c1');ctx.beginPath();ctx.arc(p.x*W,p.y*H,R,0,7);ctx.fill()})});
const gh=C('gh',o=>{const{ctx,W,H}=o,B=30,vmax=4*Math.sqrt(S.Tg),bins=Array(B).fill(0);ps.forEach(p=>{const i=Math.floor(Math.hypot(p.vx,p.vy)/vmax*B);if(i<B)bins[i]++});
  const s2=ps.reduce((s,p)=>s+p.vx*p.vx+p.vy*p.vy,0)/N/2,pk=1/Math.sqrt(s2)*Math.exp(-.5),bw=vmax/B,top=Math.max(pk,...bins.map(b=>b/N/bw))*1.1;
  ctx.fillStyle=col('c1');ctx.globalAlpha=.5;bins.forEach((b,i)=>{const h=b/N/bw/top*(H-10);ctx.fillRect(i/B*W,H-h,W/B-1,h)});ctx.globalAlpha=1;
  curve(o,v=>v/s2*Math.exp(-v*v/(2*s2)),v=>v/vmax*W,y=>H-y/top*(H-10),0,vmax,col('c2'),2.5)});
const gstep=()=>{const sc=Math.sqrt(S.Tg/lastT);if(sc!==1){ps.forEach(p=>{p.vx*=sc;p.vy*=sc});lastT=S.Tg}const W=ga.W||600,H=ga.H,dt=.0025;
  ps.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt*W/H;if(p.x<0||p.x>1){p.vx*=-1;p.x=Math.max(0,Math.min(1,p.x))}if(p.y<0||p.y>1){p.vy*=-1;p.y=Math.max(0,Math.min(1,p.y))}});
  for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const a=ps[i],b=ps[j],dx=(a.x-b.x)*W,dy=(a.y-b.y)*H,d2=dx*dx+dy*dy;if(d2<(2*R)**2&&d2>0){const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,rv=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(rv<0){a.vx-=rv*nx;a.vy-=rv*ny;b.vx+=rv*nx;b.vy+=rv*ny}}}
  ga.draw();gh.draw()};
$('gar').onclick=()=>{init();lastT=1;const sc=Math.sqrt(S.Tg);ps.forEach(p=>{p.vx*=sc;p.vy*=sc});lastT=S.Tg;ga.draw();gh.draw()};


playback(root,playLoop(ga.cv,gstep,cleanup));
  return api({get particles(){return ps}});
};
