const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const col = name => css('--' + name);
const pt = (canvas,event) => {
  const bounds = canvas.getBoundingClientRect();
  return [event.clientX-bounds.left,event.clientY-bounds.top];
};
const store = {
  get(key) { try { return key ? JSON.parse(localStorage.getItem(key)) : null; } catch { return null; } },
  set(key,value) { try { if (key) localStorage.setItem(key,JSON.stringify(value)); } catch {} },
};
const instances = new Set();
const refresh = () => instances.forEach(draw => draw());
const originalRedraw = Lab.redraw;
Lab.redraw = () => { originalRedraw(); refresh(); };
new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',refresh);
document.addEventListener('load',event => {
  if (event.target.matches?.('link[rel=stylesheet]')) refresh();
},true);
let serial = 0;

function mount(target,html) {
  const host = typeof target === 'string' ? document.querySelector(target) : target;
  if (!host) throw new Error('Component target not found');
  const root = document.createElement('div');
  root.className = 'lab-component';
  root.innerHTML = html;
  host.append(root);
  const elements = new Map([...root.querySelectorAll('[id]')].map(element => {
    const id = element.id;
    element.removeAttribute('id');
    return [id,element];
  }));
  const $ = id => elements.get(id);
  const S = {}, draws = [], cleanups = [];
  const controller = new AbortController();
  const listen = (element,type,handler) => element.addEventListener(type,handler,{signal:controller.signal});
  const redraw = () => draws.forEach(draw => draw());

  function C(id,paint,{square = false,heightSource} = {}) {
    const cv = $(id), ctx = cv.getContext('2d');
    const height = +cv.getAttribute('height') || 320;
    const view = {cv,ctx,W:0,H:0,draw() {
      view.W = cv.clientWidth;
      if (!view.W) return;
      view.H = heightSource ? heightSource.clientHeight : square ? view.W : height;
      const scale = devicePixelRatio || 1;
      cv.style.height = view.H + 'px';
      const width = Math.round(view.W*scale), pixels = Math.round(view.H*scale);
      if (cv.width !== width || cv.height !== pixels) {
        cv.width = width;
        cv.height = pixels;
      }
      ctx.setTransform(scale,0,0,scale,0,0);
      ctx.clearRect(0,0,view.W,view.H);
      paint(view);
    }};
    const observer = new ResizeObserver(view.draw);
    observer.observe(cv);
    if(heightSource)observer.observe(heightSource);
    cleanups.push(() => observer.disconnect());
    draws.push(view.draw);
    return view;
  }

  function slider(selector,options,changed = redraw) {
    const id = options.id;
    const key = 'component-' + (++serial) + '-' + id;
    const input = Lab.slider($(selector.slice(1)),{...options,id:key,label:options.label || id,onInput(value) {
      S[id] = value;
      changed();
    }});
    S[id] = +input.value;
    return input;
  }

  function api(extra) {
    const state = extra ? Object.defineProperties(S,Object.getOwnPropertyDescriptors(extra)) : S;
    instances.add(redraw);
    redraw();
    return {state,redraw,destroy() {
      instances.delete(redraw);
      controller.abort();
      cleanups.forEach(clean => clean());
      root.remove();
    }};
  }
  return {root,$,S,C,slider,api,cleanup:fn => cleanups.push(fn),listen,redraw};
}

function playLoop(element,tick,cleanup,delay = 0,start = true) {
  let running = start && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = false, frame = 0, last = 0;
  function update(time) {
    frame = 0;
    if (!running || !visible) return;
    if (time-last >= delay) { last = time; tick(); }
    schedule();
  }
  function schedule() {
    if (running && visible && !frame) frame = requestAnimationFrame(update);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) { cancelAnimationFrame(frame); frame = 0; }
    schedule();
  });
  observer.observe(element);
  cleanup(() => { observer.disconnect(); cancelAnimationFrame(frame); });
  return {get running() { return running; },set running(value) { running = value; schedule(); }};
}

function playback(root,loop) {
  const button = document.createElement('button');
  const label = () => { button.textContent = loop.running ? 'Pause' : 'Play'; };
  button.type = 'button';
  button.onclick = () => { loop.running = !loop.running; label(); };
  label();
  root.querySelector('.row').prepend(button);
}

function line(ctx,points,color,width = 2,dash = []) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.stroke();
  ctx.setLineDash([]);
}
function dot(ctx,x,y,color,radius = 4) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x,y,radius,0,2*Math.PI);
  ctx.fill();
}
function heatmap(view,f,x,y,{samples = 160,bands = 14,power = .45} = {}) {
  const {ctx,W,H} = view, tile = document.createElement('canvas');
  tile.width = tile.height = samples;
  const buffer = tile.getContext('2d',{willReadFrequently:true});
  const rgb = name => {
    buffer.fillStyle = col(name);
    buffer.fillRect(0,0,1,1);
    return [...buffer.getImageData(0,0,1,1).data].slice(0,3);
  };
  const low = rgb('c3'), high = rgb('pn'), image = buffer.createImageData(samples,samples);
  const values = [];
  let min = Infinity, max = -Infinity;
  for (let j=0;j<samples;j++) for (let i=0;i<samples;i++) {
    const z = f(x[0]+(x[1]-x[0])*(i+.5)/samples,y[1]-(y[1]-y[0])*(j+.5)/samples);
    values.push(z); min = Math.min(min,z); max = Math.max(max,z);
  }
  values.forEach((z,k) => {
    const t = Math.pow((z-min)/(max-min||1),power), q = Math.round(t*bands)/bands;
    const edge = Math.abs(t*bands-Math.round(t*bands))<.07 ? .85 : 1;
    for (let c=0;c<3;c++) image.data[k*4+c] = (low[c]+(high[c]-low[c])*q)*edge;
    image.data[k*4+3] = 255;
  });
  buffer.putImageData(image,0,0);
  ctx.drawImage(tile,0,0,W,H);
}
const field = (x,y,c=.25) => (x*x-1)**2+.5*y*y+c*x*y+.3*x;
const gradient = (x,y,c=.25) => [4*x*(x*x-1)+c*y+.3,y+c*x];
const derivative = f => (x,y) => {
  const h = .001;
  return [(f(x+h,y)-f(x-h,y))/(2*h),(f(x,y+h)-f(x,y-h))/(2*h)];
};
function axes(o,xr,yr){const{ctx,W,H}=o,X=x=>(x-xr[0])/(xr[1]-xr[0])*W,Y=y=>H-(y-yr[0])/(yr[1]-yr[0])*H;
  ctx.strokeStyle=col('tk');ctx.lineWidth=1;ctx.beginPath();if(xr[0]<0&&xr[1]>0){ctx.moveTo(X(0),0);ctx.lineTo(X(0),H)}if(yr[0]<0&&yr[1]>0){ctx.moveTo(0,Y(0));ctx.lineTo(W,Y(0))}ctx.stroke();return{X,Y,iX:p=>xr[0]+p/W*(xr[1]-xr[0]),iY:p=>yr[0]+(H-p)/H*(yr[1]-yr[0])}}
function curve(o,f,X,Y,x0,x1,c,w=2.5,dash){const{ctx}=o;ctx.strokeStyle=c;ctx.lineWidth=w;ctx.setLineDash(dash?[6,5]:[]);ctx.beginPath();let pen=false;for(let i=0;i<=300;i++){const x=x0+(x1-x0)*i/300,y=f(x);if(!isFinite(y)){pen=false;continue}pen?ctx.lineTo(X(x),Y(y)):ctx.moveTo(X(x),Y(y));pen=true}ctx.stroke();ctx.setLineDash([])}
function arrow(ctx,x0,y0,x1,y1,c,w=1.5){ctx.strokeStyle=ctx.fillStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();const a=Math.atan2(y1-y0,x1-x0),h=5+w*2;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x1-h*Math.cos(a-.45),y1-h*Math.sin(a-.45));ctx.lineTo(x1-h*Math.cos(a+.45),y1-h*Math.sin(a+.45));ctx.fill()}
