Lab.reveal = (target,options = {}) => {
  const {root,$,C,api,listen} = mount(target,
    '<div class="demo"><div class="stage"><canvas id="field" height="320" aria-label="Puzzle field"></canvas></div><div><div class="row" id="settings"></div><div class="sliders" id="sliders"></div><div class="row" id="actions"><button id="undo">Undo</button><button id="new">New puzzle</button><button id="reveal">Reveal</button></div><div class="out" id="status" aria-live="polite"></div><div id="result" aria-live="polite"></div></div></div>');
  const labels={undo:'Undo',newPuzzle:'New puzzle',reveal:'Reveal',result:'Result',
    ready:'Sketch ready. Press Reveal.',sketch:'Drag to sketch your prediction.',
    probe:'Tap to probe.',remaining:'Probes remaining',emptySketch:'Sketch something first.',...options.labels};
  $('undo').textContent=labels.undo;
  $('new').textContent=labels.newPuzzle;
  $('reveal').textContent=labels.reveal;
  root.tabIndex = 0;
  const state = {
    truth:options.truth ?? options.newTruth?.(),
    probes:[], revealed:false, sketch:[],
  };
  const budget = options.probeBudget ?? Infinity;
  const x=options.x || [0,1],y=options.y || [0,1];
  const screen = () => ({
    X:value=>(value-x[0])/(x[1]-x[0])*canvas.W,
    Y:value=>canvas.H-(value-y[0])/(y[1]-y[0])*canvas.H,
    iX:pixel=>x[0]+pixel/canvas.W*(x[1]-x[0]),
    iY:pixel=>y[0]+(canvas.H-pixel)/canvas.H*(y[1]-y[0]),
    W:canvas.W,H:canvas.H,
  });
  const canvas = C('field', view => {
    const {ctx,W,H}=view, coordinates=screen();
    if (!state.revealed || options.fog === false) {
      if(options.fog !== false) {
        ctx.fillStyle=css('--fog') || 'color-mix(in srgb, '+col('ink')+' 85%, '+col('bg')+')';
        ctx.fillRect(0,0,W,H);
      }
      options.view?.(ctx,coordinates,state);
    }
    pen?.paint();
    if(state.revealed)options.reveal?.(ctx,state.truth,coordinates,state);
    const probe=state.probes.at(-1)?.result;
    if(!state.revealed)probe?.draw?.(ctx,coordinates,state);
    options.draw?.(ctx,coordinates,state);
  },{square:options.square});
  canvas.cv.setAttribute('aria-label',options.label || 'Puzzle field');
  const status = () => {
    const latest=state.probes.at(-1)?.result;
    $('status').textContent = latest?.text || (state.sketch.length>1?labels.ready:options.hint || (options.sketch?labels.sketch:labels.probe));
    if(Number.isFinite(budget))$('status').textContent+='\n'+labels.remaining+': '+Math.max(0,budget-state.probes.length);
  };
  let pen = null;
  if(options.sketch){
    pen=sketchPen(canvas,{single:true,color:'c2',change(){
      state.sketch=(pen.state.strokes[0]?.points || []).map(([u,v])=>[x[0]+u*(x[1]-x[0]),y[1]-v*(y[1]-y[0])]);
      update();
    }});
  }
  function update() {
    $('undo').disabled=state.revealed || (!state.probes.length && !pen?.state.strokes.length);
    $('reveal').disabled=state.revealed || (options.requireProbe && !state.probes.length);
    for(const [action,button] of actions)button.disabled=state.revealed || (action.enabled && !action.enabled(state));
    status();
    canvas.draw();
  }
  const addProbe = (point,kind='tap') => {
    if(state.revealed || state.probes.length>=budget || !options.probe)return;
    state.probes.push({point,kind,result:options.probe(point,state.truth,state)});
    update();
  };
  listen(canvas.cv,'pointerdown',()=>root.focus({preventScroll:true}));
  listen(canvas.cv,'click',event=>{
    if(options.sketch || !options.probe)return;
    const [u,v]=pt(canvas.cv,event), coords=screen();
    root.focus({preventScroll:true});
    addProbe([coords.iX(u),coords.iY(v)]);
  });
  function newPuzzle() {
    if(options.newTruth)state.truth=options.newTruth();
    state.probes=[];
    state.sketch=[];
    state.revealed=false;
    if(pen){pen.state.enabled=true;pen.clear();}
    $('result').replaceChildren();
    update();
  }
  function reveal() {
    if($('reveal').disabled)return;
    if(options.sketch && state.sketch.length<2){$('status').textContent=labels.emptySketch;return;}
    state.revealed=true;
    if(pen)pen.state.enabled=false;
    const report=options.score?.(state,state.truth);
    if(report){
      const title=document.createElement('h3'),text=document.createElement('p'),rows=document.createElement('div');
      title.textContent=report.title || labels.result;text.textContent=report.text || '';rows.className='read';
      for(const [label,value] of (Array.isArray(report.rows) ? report.rows : Object.entries(report.rows || {}))){
        const key=document.createElement('b'),cell=document.createElement('span');
        key.textContent=label;cell.textContent=value;rows.append(key,cell);
      }
      $('result').replaceChildren(title,text,rows);
    }
    update();
  }
  $('reveal').onclick=reveal;
  $('new').onclick=newPuzzle;
  $('undo').onclick=()=>{
    if(pen?.state.strokes.length)pen.undo();
    else state.probes.pop();
    update();
  };
  const actions=(options.actions || []).map(action=>{
    const button=document.createElement('button');
    button.type='button';button.textContent=action.label;$('actions').prepend(button);
    button.onclick=()=>action.run(state,addProbe,update);
    return [action,button];
  }).reverse();
  listen(root,'keydown',event=>{
    if(event.target.matches('input,textarea,select')||event.altKey||event.ctrlKey||event.metaKey)return;
    const key=event.key.toLowerCase();
    if(key==='r')reveal();
    if(key==='n')newPuzzle();
    for(const [action,button] of actions)if(action.key===key&&!button.disabled)button.click();
  });
  options.controls?.({root,settings:$('settings'),sliders:$('sliders'),newPuzzle,state});
  update();
  const result=api();
  return {...result,state};
};
