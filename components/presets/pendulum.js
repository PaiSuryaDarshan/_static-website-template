Lab.pendulum = Lab.presets.pendulum = (target, options = {}) => {
  const {root, $, S, C, slider, api, cleanup, listen, redraw} = mount(target, "<div class=\"demo\"><div class=\"stage\"><div id=\"pe\"></div></div>\n<div><div class=\"sliders\" id=\"s15\"></div><div class=\"row\"><button id=\"pek\">Kick</button><button id=\"per\">Reset</button></div></div></div>");
slider('#s15',{id:'L',tex:'\\c1{L}',min:.5,max:3,step:.01,value:options.length ?? 1.5,color:'c1'});slider('#s15',{id:'b',tex:'\\c2{b}',min:0,max:1,step:.01,value:options.damping ?? .15,color:'c2'});
let th=2.2,om=0,ptr=[];const pe=Lab.sim($('pe'),{height:360,draw(o){const{ctx,W,H}=o,hw=W/2,px=hw/2,py=H/2,len=(H/2-20)*S.L/3,bx=px+len*Math.sin(th),by=py+len*Math.cos(th);
  ctx.strokeStyle=col('ink');ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(bx,by);ctx.stroke();ctx.fillStyle=col('c1');ctx.beginPath();ctx.arc(bx,by,12,0,7);ctx.fill();
  ctx.strokeStyle=col('tk');ctx.beginPath();ctx.moveTo(hw,0);ctx.lineTo(hw,H);ctx.moveTo(hw,H/2);ctx.lineTo(W,H/2);ctx.moveTo(hw*1.5,0);ctx.lineTo(hw*1.5,H);ctx.stroke();
  const Px=t=>hw*1.5+t/Math.PI*hw/2*.95,Py=w=>H/2-w/6*H/2*.95;ctx.strokeStyle=col('c2');ctx.lineWidth=1.5;ctx.beginPath();ptr.forEach(([t,w],i)=>i?ctx.lineTo(Px(t),Py(w)):ctx.moveTo(Px(t),Py(w)));ctx.stroke();
  ctx.fillStyle=col('c2');ctx.beginPath();ctx.arc(Px(th),Py(om),4,0,7);ctx.fill();ctx.fillStyle=col('ink');ctx.globalAlpha=.6;ctx.font='12px system-ui';ctx.fillText('θ',W-14,H/2-6);ctx.fillText('θ̇',hw*1.5+6,14);ctx.globalAlpha=1}});
const tick=()=>{for(let i=0;i<4;i++){const a=-9.81/S.L*Math.sin(th)-S.b*om;om+=a*.004;th+=om*.004}th=((th+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;ptr.push([th,om]);if(ptr.length>900)ptr.shift();pe.redraw()};
$('pek').onclick=()=>{om+=3;pe.redraw()};$('per').onclick=()=>{th=2.2;om=0;ptr=[];pe.redraw()};


const controls=Lab.player(root.querySelector('.row'),{step:tick,onReset:()=>$('per').click(),observe:pe.state.canvas,autoplay:true,speed:0});
cleanup(controls.destroy);
cleanup(pe.destroy);
  return api({get angle(){return th},get velocity(){return om}});
};
