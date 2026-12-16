Lab.sim = (target,options = {}) => {
  const {C,api,cleanup}=mount(target,'<div class="stage"><canvas id="simulation" height="'+Number(options.height ?? 320)+'"></canvas></div>');
  let model=options.init?.() ?? {};
  const view=C('simulation',view=>options.draw?.(view,model));
  const advance=()=>{
    const next=options.step?.(model,view);
    if(next!==undefined)model=next;
    view.draw();
  };
  const loop=playLoop(view.cv,advance,cleanup,options.speed ?? 0,options.autoplay ?? (typeof options.step === 'function'));
  return api({canvas:view.cv,get model(){return model;},get width(){return view.W;},get height(){return view.H;},
    get playing(){return loop.running;},set playing(value){loop.running=value;},step:advance,
    reset(){model=options.init?.() ?? {};view.draw();}});
};
