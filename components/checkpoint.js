Lab.checkpoint = (target, options = {}) => {
  const {root, $, S, C, slider, api, cleanup, listen, redraw} = mount(target, "<div class=\"q\" id=\"qq\"></div><div class=\"out\" id=\"qo\">Pick an answer.</div>");
const {question='At a stationary point the Hessian eigenvalues are 3 and -2. What is the point?',
  choices=['A minimum','A maximum','A saddle point','Not enough information'],
  answer=2, explanation='Positive and negative curvature in different directions makes a saddle.'}=options;
const title=document.createElement('p');
title.textContent=question;
$('qq').append(title);
const name='checkpoint-'+(++serial);
choices.forEach((text,index)=>{
  const label=document.createElement('label'),input=document.createElement('input');
  input.type='radio';input.name=name;input.value=index;
  label.append(input,text);$('qq').append(label);
});
$('qq').onchange=event=>{
  S.selected=+event.target.value;
  $('qo').textContent=(S.selected===answer?'Correct. ':'Not quite. ')+explanation;
};
  return api();
};
