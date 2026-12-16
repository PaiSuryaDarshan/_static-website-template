Lab.presets.matrixTransformer = (target,options = {}) => {
  const {$,api,cleanup}=mount(target,'<div class="demo"><div id="grid"></div><div class="mx" id="matrix"></div></div>');
  const values=(options.matrix || [1.2,.6,.2,.9]).flat();
  const grid=Lab.transform($('grid'),{map:values,showEigen:true});
  values.forEach((value,i)=>{
    const input=document.createElement('input');input.value=value;
    input.setAttribute('aria-label',['a','b','c','d'][i]);
    input.oninput=()=>{values[i]=+input.value || 0;grid.redraw();};
    $('matrix').append(input);
  });
  cleanup(grid.destroy);
  return {...api({matrix:values}),redraw:grid.redraw};
};
Lab.matrix = Lab.matrixTransformer = Lab.presets.matrixTransformer;
