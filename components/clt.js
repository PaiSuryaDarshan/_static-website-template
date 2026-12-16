Lab.clt = (target, options = {}) => {
  const {root, $, S, C, slider, api, cleanup, listen, redraw} = mount(target, "<div class=\"demo\"><div class=\"stage\"><canvas id=\"cl\" height=\"320\"></canvas></div>\n<div><div class=\"sliders\" id=\"s12\"></div>\n<div class=\"row\"><select id=\"cld\" aria-label=\"Distribution\"><option value=\"u\">Uniform</option><option value=\"e\">Exponential</option><option value=\"c\">Coin flip</option></select><button id=\"cla\">Draw 200 means</button><button id=\"clr\">Reset</button></div><div class=\"out\" id=\"clo\">0 means drawn</div></div></div>");
slider('#s12',{id:'n',tex:'\\c1{n}',min:1,max:50,step:1,value:options.n ?? 5,color:'c1'},()=>{means=[];cl.draw()});let means=[];
$('cld').value=options.distribution || 'u';
const smp={u:()=>Math.random(),e:()=>-Math.log(1-Math.random()),c:()=>Math.random()<.5?0:1},mom={u:[.5,1/12],e:[1,1],c:[.5,.25]};
const cl=C('cl',o=>{const{ctx,W,H}=o,d=$('cld').value,[mu,v]=mom[d],sd=Math.sqrt(v/S.n),x0=mu-4*Math.sqrt(v/1)*.9,x1=mu+4*Math.sqrt(v/1)*.9,B=50,bins=Array(B).fill(0);
  means.forEach(m=>{const i=Math.floor((m-x0)/(x1-x0)*B);if(i>=0&&i<B)bins[i]++});const bw=(x1-x0)/B,pk=1/(sd*Math.sqrt(2*Math.PI)),top=Math.max(pk,...bins.map(b=>b/(means.length||1)/bw))*1.1;
  ctx.fillStyle=col('c1');ctx.globalAlpha=.55;bins.forEach((b,i)=>{const h=b/(means.length||1)/bw/top*(H-20);ctx.fillRect(i/B*W,H-h,W/B-1,h)});ctx.globalAlpha=1;
  curve(o,x=>Math.exp(-((x-mu)**2)/(2*sd*sd))*pk,x=>(x-x0)/(x1-x0)*W,y=>H-y/top*(H-20),x0,x1,col('c2'),2.5);$('clo').textContent=`${means.length} means of n = ${S.n}   normal curve: mean ${mu}, sd ${sd.toFixed(3)}`});
$('cla').onclick=()=>{const d=$('cld').value;for(let k=0;k<200;k++){let s=0;for(let i=0;i<S.n;i++)s+=smp[d]();means.push(s/S.n)}cl.draw()};
$('clr').onclick=$('cld').onchange=()=>{means=[];cl.draw()};
  return api({get means(){return means}});
};
