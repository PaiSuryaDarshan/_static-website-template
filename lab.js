/* lab.js v2 — helpers for interactive science pages. Needs KaTeX (with auto-render optional). */
(function(){
const S={},subs=[],draws=[];
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const col=c=>/^c\d$/.test(c)?css('--'+c):c;
const $=s=>typeof s==='string'?document.querySelector(s):s;
const fire=()=>subs.forEach(f=>f(S));

/* \c1{x} -> coloured x, matching slider colour c1 */
const tex=s=>s.replace(/\\c(\d)\{/g,'\\htmlClass{lc$1}{');
function equation(el,src,display=true){
  katex.render(tex(src),$(el),{displayMode:display,trust:true,strict:false,throwOnError:false});
}
function renderAll(root=document){
  root.querySelectorAll('[data-tex]').forEach(e=>equation(e,e.dataset.tex,e.tagName!=='SPAN'));
}

/* slider({id,label,min,max,step,value,color,fmt}) appended to container */
function slider(box,o){
  const d=document.createElement('div');d.className='sl';
  const c=o.color||'c1',step=o.step??(o.max-o.min)/100;
  d.style.setProperty('--col',`var(--${c})`);
  d.innerHTML=`<label for="s-${o.id}" class="lc${c.slice(1)}"></label><input type="range" id="s-${o.id}" min="${o.min}" max="${o.max}" step="${step}" value="${o.value}"><output></output>`;
  const lab=d.querySelector('label'),inp=d.querySelector('input'),out=d.querySelector('output');
  o.tex?katex.render(tex(o.tex),lab,{trust:true,throwOnError:false}):lab.textContent=o.label||o.id;
  const fmt=o.fmt||(v=>(+v).toFixed(step<1?2:0));
  const set=()=>{const value=+inp.value;out.textContent=fmt(value);if(o.onInput)o.onInput(value);else{S[o.id]=value;fire()}};
  inp.addEventListener('input',set);
  if(!o.onInput)S[o.id]=+o.value;
  out.textContent=fmt(o.value);
  $(box).appendChild(d);return inp;
}
const on=f=>{subs.push(f);f(S);return ()=>{const i=subs.indexOf(f);if(i>=0)subs.splice(i,1)}};

/* plot(el,{x:[a,b],y:[a,b]|auto,series:[{f,color,label,dash}],xlabel,ylabel}) -> returns redraw() */
function plot(el,o){
  const box=$(el);box.classList.add('plot');
  const cv=document.createElement('canvas');box.appendChild(cv);
  const lg=document.createElement('div');lg.className='legend';box.appendChild(lg);
  const swatches=o.series.map(s=>{
    if(!s.label)return null;
    const label=document.createElement('span');
    label.innerHTML=`<i></i>${s.label}`;
    lg.appendChild(label);
    return label.firstElementChild;
  });
  const ctx=cv.getContext('2d');
  function draw(){
    const W=cv.clientWidth,H=cv.clientHeight,r=devicePixelRatio||1;
    cv.width=W*r;cv.height=H*r;ctx.setTransform(r,0,0,r,0,0);ctx.clearRect(0,0,W,H);
    const [x0,x1]=o.x,N=Math.max(200,W),pad={l:46,r:12,t:12,b:34};
    const pts=o.series.map(s=>{const a=[];for(let i=0;i<=N;i++){const x=x0+(x1-x0)*i/N;a.push([x,s.f(x,S)])}return a});
    let [y0,y1]=o.y||[Infinity,-Infinity];
    if(!o.y){pts.flat().forEach(p=>{if(isFinite(p[1])){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}});const m=(y1-y0||1)*.08;y0-=m;y1+=m}
    const X=x=>pad.l+(x-x0)/(x1-x0)*(W-pad.l-pad.r),Y=y=>H-pad.b-(y-y0)/(y1-y0)*(H-pad.t-pad.b);
    const ink=css('--ink'),line=css('--tk');
    ctx.font='12px system-ui';ctx.fillStyle=ink;ctx.globalAlpha=.75;ctx.strokeStyle=line;ctx.lineWidth=1;
    const ticks=(a,b)=>{const s=Math.pow(10,Math.floor(Math.log10((b-a)/5)));const st=[1,2,5,10].map(k=>k*s).find(k=>(b-a)/k<=7);const t=[];for(let v=Math.ceil(a/st)*st;v<=b+1e-9;v+=st)t.push(+v.toFixed(10));return t};
    ticks(x0,x1).forEach(v=>{ctx.beginPath();ctx.moveTo(X(v),pad.t);ctx.lineTo(X(v),H-pad.b);ctx.stroke();ctx.textAlign='center';ctx.fillText(v,X(v),H-pad.b+16)});
    ticks(y0,y1).forEach(v=>{ctx.beginPath();ctx.moveTo(pad.l,Y(v));ctx.lineTo(W-pad.r,Y(v));ctx.stroke();ctx.textAlign='right';ctx.fillText(v,pad.l-6,Y(v)+4)});
    if(o.xlabel){ctx.textAlign='right';ctx.fillText(o.xlabel,W-pad.r,H-4)}
    if(o.ylabel){ctx.textAlign='left';ctx.fillText(o.ylabel,pad.l+4,pad.t+12)}
    ctx.globalAlpha=1;o.series.forEach((s,k)=>{const color=col(s.color||'c1');
      ctx.strokeStyle=color;
      if(swatches[k])swatches[k].style.backgroundColor=color;
      ctx.lineWidth=s.width||2.5;ctx.setLineDash(s.dash?[6,5]:[]);ctx.beginPath();
      let pen=false;pts[k].forEach(([x,y])=>{if(!isFinite(y)){pen=false;return}pen?ctx.lineTo(X(x),Y(y)):ctx.moveTo(X(x),Y(y));pen=true});ctx.stroke()});
    ctx.setLineDash([]);
  }
  const ro=new ResizeObserver(draw);ro.observe(cv);
  draws.push(draw);const unsubscribe=on(draw);
  draw.destroy=()=>{
    ro.disconnect();unsubscribe();
    const i=draws.indexOf(draw);if(i>=0)draws.splice(i,1);
    cv.remove();lg.remove();
  };
  return draw;
}

/* call after swapping theme CSS so canvases repaint */
const redraw=()=>draws.forEach(d=>d());
new MutationObserver(redraw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',redraw);
window.Lab={S,on,slider,plot,equation,renderAll,tex,redraw};
document.addEventListener('DOMContentLoaded',()=>renderAll());
})();
