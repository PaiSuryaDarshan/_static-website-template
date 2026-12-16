Lab.arrhenius = Lab.presets.arrhenius = (target, options = {}) => {
  const {root, $, S, C, slider, api, cleanup, listen, redraw} = mount(target, "<div class=\"demo\"><div class=\"stage\"><div id=\"ar\"></div></div>\n<div><div class=\"sliders\" id=\"s16\"></div><div class=\"out\" id=\"aro\"></div></div></div>");
slider('#s16',{id:'Ea',tex:'\\c1{E_a}\\ \\text{kJ/mol}',min:20,max:120,step:1,value:options.Ea ?? 60,color:'c1'},()=>ar.redraw());slider('#s16',{id:'T',tex:'\\c2{T}\\ \\text{K}',min:250,max:800,step:1,value:options.T ?? 300,color:'c2'},()=>ar.redraw());
const ar=Lab.sim($('ar'),{height:320,draw(o){const{ctx,W,H}=o,top=140,X=s=>s/10*W*.62,Y=e=>H-20-(e+20)/top*(H-40),E=s=>-10+(S.Ea+10)*Math.exp(-((s-5)**2)/2)-10*(s>5?(1-Math.exp(-((s-5)**2)/2)):0);
  curve(o,E,X,Y,0,10,col('ink'),2.5);ctx.strokeStyle=col('c1');ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(0,Y(S.Ea));ctx.lineTo(W*.62,Y(S.Ea));ctx.stroke();ctx.setLineDash([]);
  const RT=8.314e-3*S.T,x0=W*.66;for(let i=0;i<=120;i++){const e=-20+i/120*top,lp=-(e+20)/RT/Math.LN10,w=Math.max(0,1+lp/40)*(W-x0-10);ctx.fillStyle=e>S.Ea?col('c2'):col('tk');ctx.fillRect(x0,Y(e),w,(H-40)/120+1)}
  ctx.fillStyle=col('ink');ctx.globalAlpha=.65;ctx.font='12px system-ui';ctx.fillText('reaction coordinate',8,H-4);ctx.fillText('log share',x0,14);ctx.globalAlpha=1;
  const k=1e13*Math.exp(-S.Ea/RT);$('aro').textContent=`k = ${k.toExponential(2)} s⁻¹ (A = 10¹³ s⁻¹)\nfraction above Eₐ ≈ e^(−Eₐ/RT) = ${Math.exp(-S.Ea/RT).toExponential(2)}\n+10 K multiplies k by ${(Math.exp(S.Ea/RT-S.Ea/(8.314e-3*(S.T+10)))).toFixed(2)}`}});
$('aro').style.whiteSpace='pre-line';
  cleanup(ar.destroy);
  return {...api(),redraw:ar.redraw};
};
