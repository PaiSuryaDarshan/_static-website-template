Lab.checkpoint = (target, options = {}) => {
  const {root, $, S, C, slider, api, cleanup, listen, redraw} = mount(target, "<div class=\"q\" id=\"qq\"></div><div class=\"out\" id=\"qo\">Pick an answer.</div>");
const {question='',choices=[],answer,explanation=''}=options;
const labels={prompt:'Pick an answer.',correct:'Correct.',incorrect:'Not quite.',...options.labels};
$('qo').textContent=labels.prompt;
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
  $('qo').textContent=(S.selected===answer?labels.correct:labels.incorrect)+' '+explanation;
};
  return api();
};
