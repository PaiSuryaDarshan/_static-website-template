Lab.hints = (target, options = {}) => {
  const {root, $, S, C, slider, api, cleanup, listen, redraw} = mount(target, "<div id=\"hl\"></div><div class=\"row\"><button id=\"hn\">Show next hint</button><button id=\"hr\">Hide all</button></div>");
const H18=options.hints||['Where is the slope zero? Set both partial derivatives to zero.','<span data-tex="f_x=2x-2=0,\\quad f_y=6y=0"></span>','So the stationary point is <span data-tex="(1,0)"></span>. Is it a minimum? Look at the Hessian.','<span data-tex="H=\\begin{pmatrix}2&0\\\\0&6\\end{pmatrix}"></span>: both eigenvalues positive, so a minimum, with <span data-tex="f(1,0)=-1"></span>.'];
$('hl').innerHTML=H18.map((h,i)=>`<div class="callout hint" data-hint="${i}"><b>Hint ${i+1}.</b> ${h}</div>`).join('');Lab.renderAll($('hl'));let hn=0;
$('hn').onclick=()=>{if(hn<H18.length){root.querySelector('[data-hint="'+hn+'"]').classList.add('show');hn++}$('hn').textContent=hn<H18.length?'Show next hint':'All hints shown'};
$('hr').onclick=()=>{hn=0;root.querySelectorAll('.hint').forEach(h=>h.classList.remove('show'));$('hn').textContent='Show next hint'};
  return api({get shown(){return hn}});
};
