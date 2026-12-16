Lab.fitGame = (target, options = {}) => {
  const {root, $, S, C, slider, api, cleanup, listen, redraw} = mount(target, "<div class=\"demo\"><div class=\"stage\"><canvas id=\"fg\" height=\"300\"></canvas></div>\n<div><div class=\"sliders\" id=\"s14\"></div><div class=\"row\"><button id=\"fgn\">New data</button></div><div class=\"out\" id=\"fgo\"></div></div></div>");
slider('#s14',{id:'A',tex:'\\c1{A}',min:0,max:3,step:.01,value:1,color:'c1'});slider('#s14',{id:'w',tex:'\\c2{\\omega}',min:.2,max:3,step:.01,value:1,color:'c2'});
let fd=[];const newData=()=>{const A=.6+Math.random()*2,w=.4+Math.random()*2.2;fd=Array.from({length:40},(_,i)=>{const x=i/39*6;return[x,A*Math.sin(w*x)+(Math.random()-.5)*(options.noise ?? .5)]});fg.draw()};
const fg=C('fg',o=>{const a=axes(o,[0,6],[-3.3,3.3]),{ctx}=o;fd.forEach(([x,y])=>{ctx.fillStyle=col('ink');ctx.beginPath();ctx.arc(a.X(x),a.Y(y),3.5,0,7);ctx.fill()});curve(o,x=>S.A*Math.sin(S.w*x),a.X,a.Y,0,6,col('c1'),2.5);
  const my=fd.reduce((s,p)=>s+p[1],0)/fd.length,r2=1-fd.reduce((s,[x,y])=>s+(y-S.A*Math.sin(S.w*x))**2,0)/fd.reduce((s,p)=>s+(p[1]-my)**2,0);$('fgo').textContent=`R² = ${r2.toFixed(3)}${r2>.9?'   great fit':r2>.6?'   getting close':''}`});
$('fgn').onclick=newData;newData();
  return api({get data(){return fd}});
};
