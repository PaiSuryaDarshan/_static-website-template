Lab.trajectory = (target,options = {}) => {
  const state={paths:options.paths || []};
  function paint(ctx,a){
    for(const [i,path] of state.paths.entries()){
      const color=path.color || 'c'+(i%6+1),ink=/^c[1-6]$/.test(color)?col(color):color;
      const points=numericRows(path.points).map(([x,y])=>[a.X(x),a.Y(y)]).filter(pair=>pair.every(Number.isFinite));
      if(!points.length)continue;
      line(ctx,points,ink,2.5);dot(ctx,...points.at(-1),ink,5);
    }
  }
  function updateLabels(container){
    container.replaceChildren(...state.paths.flatMap(({label,color},i)=>{
      if(!label)return [];
      const item=document.createElement('span'),mark=document.createElement('i');
      const key=color || 'c'+(i%6+1);
      mark.style.backgroundColor=/^c[1-6]$/.test(key)?'var(--'+key+')':key;
      item.append(mark,label);return [item];
    }));
  }
  if(options.background){
    const field=options.background,prior=field.state.paint;
    const layer=(ctx,a,state)=>{prior?.(ctx,a,state);paint(ctx,a);};
    const {$,api}=mount(target,'<div class="legend" id="legend"></div>');
    field.state.paint=layer;
    const labels=api();
    function redraw(){field.redraw();updateLabels($('legend'));}
    redraw();
    return {state,redraw,destroy(){
      labels.destroy();
      if(field.state.paint===layer){field.state.paint=prior;field.redraw();}
    }};
  }
  const {C,api,$}=mount(target,'<div class="stage"><canvas id="trajectory" height="320"></canvas></div><div class="legend" id="legend"></div>');
  C('trajectory',view=>{
    paint(view.ctx,axes(view,options.x || [0,1],options.y || [0,1]));
    updateLabels($('legend'));
  });
  return {...api(),state};
};
