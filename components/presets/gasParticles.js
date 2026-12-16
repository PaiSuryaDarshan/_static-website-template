Lab.particles = Lab.gasParticles = Lab.presets.gasParticles = (target, options = {}) => {
  const {root, $, S, C, slider, api, cleanup, listen, redraw} = mount(target, "<div class=\"demo\"><div><div class=\"stage\"><div id=\"ga\"></div></div><div class=\"stage\" style=\"margin-top:10px\"><div id=\"gh\"></div></div></div>\n<div><div class=\"sliders\" id=\"s17\"></div><div class=\"row\"><button id=\"gar\">All same speed</button></div></div></div>");
slider('#s17',{id:'Tg',tex:'\\c1{T}',min:.3,max:3,step:.01,value:options.T ?? 1,color:'c1'},()=>{const sc=Math.sqrt(S.Tg/lastT);ps.forEach(p=>{p.vx*=sc;p.vy*=sc});lastT=S.Tg;ga.redraw();updateHistogram();});
const N=options.count ?? 90,R=4;let ps=[];const init=()=>{ps=Array.from({length:N},()=>{const a=Math.random()*7;return{x:Math.random(),y:Math.random(),vx:Math.cos(a),vy:Math.sin(a)}})};init();
let lastT=1;const ga=Lab.sim($('ga'),{height:300,draw(o){const{ctx,W,H}=o;ps.forEach(p=>{const v=Math.hypot(p.vx,p.vy);ctx.fillStyle=v>1.6*Math.sqrt(S.Tg)?col('c2'):col('c1');ctx.beginPath();ctx.arc(p.x*W,p.y*H,R,0,7);ctx.fill()})}});
const gh=Lab.histogram($('gh'),{height:150,bins:30,x:[0,4],xlabel:'Speed',referenceLabel:'Maxwell-Boltzmann',reference(v){
  const s2=ps.reduce((sum,p)=>sum+p.vx*p.vx+p.vy*p.vy,0)/N/2;
  return v/s2*Math.exp(-v*v/(2*s2));
}});
const updateHistogram=()=>{
  gh.state.values=ps.map(p=>Math.hypot(p.vx,p.vy));
  gh.state.x=[0,4*Math.sqrt(S.Tg)];
  gh.redraw();
};
cleanup(gh.destroy);
const gstep=()=>{const sc=Math.sqrt(S.Tg/lastT);if(sc!==1){ps.forEach(p=>{p.vx*=sc;p.vy*=sc});lastT=S.Tg}const W=ga.state.width||600,H=ga.state.height||300,dt=.0025;
  ps.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt*W/H;if(p.x<0||p.x>1){p.vx*=-1;p.x=Math.max(0,Math.min(1,p.x))}if(p.y<0||p.y>1){p.vy*=-1;p.y=Math.max(0,Math.min(1,p.y))}});
  for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const a=ps[i],b=ps[j],dx=(a.x-b.x)*W,dy=(a.y-b.y)*H,d2=dx*dx+dy*dy;if(d2<(2*R)**2&&d2>0){const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,rv=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(rv<0){a.vx-=rv*nx;a.vy-=rv*ny;b.vx+=rv*nx;b.vy+=rv*ny}}}
  ga.redraw();updateHistogram()};
$('gar').onclick=()=>{init();lastT=1;const sc=Math.sqrt(S.Tg);ps.forEach(p=>{p.vx*=sc;p.vy*=sc});lastT=S.Tg;ga.redraw();updateHistogram()};


const controls=Lab.player(root.querySelector('.row'),{step:gstep,onReset:()=>$('gar').click(),observe:ga.state.canvas,autoplay:true,speed:0});
cleanup(controls.destroy);
cleanup(ga.destroy);
  updateHistogram();
  return api({get particles(){return ps}});
};
