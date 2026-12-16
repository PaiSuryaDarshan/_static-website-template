Lab.player = (target,options = {}) => {
  const {root,$,api,cleanup}=mount(target,'<div class="row"><button id="play">Play</button><button id="step">Step</button><button id="reset">Reset</button></div>');
  const delay=options.speed ?? 60;
  const loop=playLoop(options.observe || root,()=>options.step?.(),cleanup,delay,options.autoplay ?? false);
  function setPlaying(value){
    loop.running=value;$('play').textContent=value?'Pause':'Play';
    $('play').setAttribute('aria-pressed',String(value));
  }
  $('play').onclick=()=>setPlaying(!loop.running);
  $('step').onclick=()=>{setPlaying(false);options.step?.();};
  $('reset').onclick=()=>{setPlaying(false);options.onReset?.();};
  setPlaying(loop.running);
  return api({get playing(){return loop.running;},set playing(value){setPlaying(value);}});
};
