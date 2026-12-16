Lab.hints = (target, options = {}) => {
  const {root, $, S, C, slider, api, cleanup, listen, redraw} = mount(target, "<div id=\"hl\"></div><div class=\"row\"><button id=\"hn\">Show next hint</button><button id=\"hr\">Hide all</button></div>");
const H18=options.hints || [];
const labels={next:'Show next hint',all:'All hints shown',reset:'Hide all',prefix:'Hint',...options.labels};
$('hn').textContent=labels.next;$('hr').textContent=labels.reset;
$('hl').innerHTML=H18.map((h,i)=>`<div class="callout hint" data-hint="${i}"><b>${labels.prefix} ${i+1}.</b> ${h}</div>`).join('');Lab.renderAll($('hl'));let hn=0;
$('hn').onclick=()=>{if(hn<H18.length){root.querySelector('[data-hint="'+hn+'"]').classList.add('show');hn++}$('hn').textContent=hn<H18.length?labels.next:labels.all};
$('hr').onclick=()=>{hn=0;root.querySelectorAll('.hint').forEach(h=>h.classList.remove('show'));$('hn').textContent=labels.next};
  return api({get shown(){return hn}});
};
