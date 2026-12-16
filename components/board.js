function sketchPen(view, {key, color = 'c1', enabled = true, single = false, change = () => {}} = {}) {
  let current = null, pointer = null;
  const saved = store.get(key);
  const state = {strokes:Array.isArray(saved)?saved:[],tool:'pen',color,enabled};
  const {cv,ctx} = view;
  cv.dataset.pointer = '';
  const save = () => { store.set(key,state.strokes); change(); view.draw(); };
  const position = event => {
    const [x,y] = pt(cv,event);
    return [x/view.W,y/view.H];
  };
  cv.onpointerdown = event => {
    if (!state.enabled || pointer !== null || event.button !== 0) return;
    pointer = event.pointerId;
    cv.setPointerCapture(pointer);
    if (single) state.strokes.length = 0;
    current = {tool:state.tool,color:state.color,points:[position(event)]};
    state.strokes.push(current);
    view.draw();
  };
  cv.onpointermove = event => {
    if (!current || event.pointerId !== pointer) return;
    const next = position(event);
    if (!single || next[0] > current.points.at(-1)[0]) current.points.push(next);
    view.draw();
  };
  cv.onpointerup = cv.onpointercancel = cv.onlostpointercapture = event => {
    if (event.pointerId !== pointer) return;
    pointer = null;
    current = null;
    save();
  };
  return {
    state,
    paint() {
      ctx.save();
      for (const {tool,color,points} of state.strokes) {
        ctx.globalCompositeOperation = tool==='er' ? 'destination-out' : 'source-over';
        ctx.globalAlpha = tool==='hi' ? .3 : 1;
        ctx.lineCap = ctx.lineJoin = 'round';
        const width = tool==='hi' ? 16 : tool==='er' ? 22 : 2.5;
        const screen = points.map(([x,y]) => [x*view.W,y*view.H]);
        if (screen.length === 1) dot(ctx,...screen[0],col(color),width/2);
        else line(ctx,screen,col(color),width);
      }
      ctx.restore();
    },
    undo() { state.strokes.pop(); save(); },
    clear() { state.strokes.length = 0; save(); },
  };
}

Lab.board = (target,options = {}) => {
  const {root,$,C,api,cleanup} = mount(target,
    '<div class="row" id="tools"><button data-tool="pen">Pen</button><button data-tool="hi">Highlighter</button><button data-tool="er">Eraser</button><button data-color="c1" aria-label="Colour 1">●</button><button data-color="c2" aria-label="Colour 2">●</button><button data-color="c3" aria-label="Colour 3">●</button><button id="undo">Undo</button><button id="clear">Clear</button></div><div class="stage"><canvas id="board" height="320" aria-label="Whiteboard"></canvas></div>');
  const overlay = typeof options.overlay==='string' ? document.querySelector(options.overlay) : options.overlay;
  if (options.overlay && !overlay) {
    root.remove();
    throw new Error('Board overlay canvas not found');
  }
  const labels={pen:'Pen',hi:'Highlighter',er:'Eraser',undo:'Undo',clear:'Clear',overlay:'Draw on this plot',canvas:'Whiteboard',...options.labels};
  const canvas = $('board');
  canvas.setAttribute('aria-label',labels.canvas);
  $('undo').textContent=labels.undo;
  $('clear').textContent=labels.clear;
  if (overlay) {
    const originalParent = overlay.parentElement;
    const wrapper = document.createElement('div');
    wrapper.style.position = 'relative';
    originalParent.insertBefore(wrapper,overlay);
    wrapper.append(overlay,canvas);
    canvas.className = 'board-overlay';
    cleanup(() => { wrapper.before(overlay); wrapper.remove(); });
  }
  if (options.height) canvas.setAttribute('height',options.height);
  const view = C('board',()=>pen.paint(),{heightSource:overlay});
  const pen = sketchPen(view,{...options,key:options.storageKey});
  const tools = [...$('tools').querySelectorAll('[data-tool]')];
  tools.forEach(button=>{button.textContent=labels[button.dataset.tool];});
  const update = () => {
    tools.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.tool===pen.state.tool)));
    canvas.setAttribute('aria-disabled',String(!pen.state.enabled));
  };
  tools.forEach(button=>button.onclick=()=>{pen.state.tool=button.dataset.tool;update();});
  root.querySelectorAll('[data-color]').forEach(button=>{
    button.style.color='var(--'+button.dataset.color+')';
    button.onclick=()=>{
      pen.state.color=button.dataset.color;
      if(pen.state.tool==='er')pen.state.tool='pen';
      update();
    };
  });
  $('undo').onclick=pen.undo;
  $('clear').onclick=pen.clear;
  if (overlay) {
    const toggle=document.createElement('button');
    toggle.type='button';
    toggle.textContent=labels.overlay;
    toggle.setAttribute('aria-pressed',String(pen.state.enabled));
    toggle.onclick=()=>{
      pen.state.enabled=!pen.state.enabled;
      toggle.setAttribute('aria-pressed',String(pen.state.enabled));
      update();
    };
    $('tools').prepend(toggle);
  }
  update();
  return api({pen:pen.state,undo:pen.undo,clear:pen.clear});
};
