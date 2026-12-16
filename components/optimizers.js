Lab.optimizers = (target,options = {}) => {
  const {root,$,S,C,slider,api,cleanup,redraw} = mount(target,
    '<div class="demo"><div><div class="stage"><canvas id="race" height="420" aria-label="Optimizer trajectories"></canvas></div><div class="row"><button id="play">Play</button><button id="step">Step</button><button id="reset">Reset</button></div><div class="stage"><canvas id="history" height="160" aria-label="Convergence plot"></canvas></div><div class="legend" id="legend"></div></div><div><div class="sliders" id="controls"></div><div class="out" id="status"></div></div></div>');
  const x=options.x || [-2,2],y=options.y || [-2,2], f=options.f || field;
  const grad=options.grad || (options.f ? derivative(f) : gradient);
  const hessian=options.hessian || ((x,y)=>{
    const h=.001,a=grad(x+h,y),b=grad(x-h,y),c=grad(x,y+h),d=grad(x,y-h);
    return [[(a[0]-b[0])/(2*h),(c[0]-d[0])/(2*h)],[(a[1]-b[1])/(2*h),(c[1]-d[1])/(2*h)]];
  });
  slider('#controls',{id:'eta',label:'Learning rate η',min:.01,max:.25,step:.005,value:.06});
  slider('#controls',{id:'beta',label:'Momentum β',min:0,max:.95,step:.01,value:.8,color:'c2'});
  const methods=options.methods || ['gd','momentum'];
  const accents=['c1','c2','c3'];
  const labels=methods.map(method=>{
    const label=document.createElement('span'),swatch=document.createElement('i');
    label.append(swatch,method);$('legend').append(label);return swatch;
  });
  S.start=options.start || [-1.6,1.6];
  function stop(){loop.running=false;$('play').textContent='Play';}
  function reset(){
    stop();
    S.runners=methods.map(method=>({method,p:[...S.start],v:[0,0],trail:[[...S.start]]}));
    S.history=[methods.map(()=>f(...S.start))];
    redraw();
  }
  function step(){
    for(const runner of S.runners){
      const [gx,gy]=grad(...runner.p);
      let dx=-S.eta*gx,dy=-S.eta*gy;
      if(runner.method==='momentum'){
        dx+=S.beta*runner.v[0];dy+=S.beta*runner.v[1];runner.v=[dx,dy];
      } else if(runner.method==='newton'){
        const [[a,b],[c,d]]=hessian(...runner.p),det=a*d-b*c;
        if(Math.abs(det)>1e-9){dx=-(d*gx-b*gy)/det;dy=-(-c*gx+a*gy)/det;}
      }
      const next=[runner.p[0]+dx,runner.p[1]+dy];
      if(next.every(Number.isFinite)) runner.p=next;
      runner.trail.push(runner.p);
    }
    S.history.push(S.runners.map(runner=>f(...runner.p)));
    if(S.history.length>300)stop();
    redraw();
  }
  const race=C('race',view=>{
    heatmap(view,f,x,y);
    const a=axes(view,x,y);
    S.runners.forEach(({p,trail},i)=>{
      const color=col(accents[i]);
      line(view.ctx,trail.map(([x,y])=>[a.X(x),a.Y(y)]),color,3);
      dot(view.ctx,a.X(p[0]),a.Y(p[1]),color,5);
      labels[i].style.backgroundColor=color;
    });
  });
  C('history',({ctx,W,H})=>{
    const values=S.history.flat().filter(Number.isFinite),lo=Math.min(...values),hi=Math.max(...values);
    S.runners.forEach((runner,i)=>line(ctx,S.history.map((row,k)=>[k/Math.max(20,S.history.length)*W,H-8-(row[i]-lo)/(hi-lo||1)*(H-16)]).filter(pair=>pair.every(Number.isFinite)),col(accents[i])));
    ctx.fillStyle=col('ink');ctx.font='12px system-ui';ctx.fillText('f vs iteration',8,14);
    $('status').textContent='Iteration '+(S.history.length-1)+'  '+S.history.at(-1).map((v,i)=>methods[i]+' f = '+v.toFixed(4)).join('  ');
  });
  const loop=playLoop(race.cv,step,cleanup,60,false);
  race.cv.onclick=event=>{
    const [px,py]=pt(race.cv,event);
    S.start=[x[0]+px/race.W*(x[1]-x[0]),y[1]-py/race.H*(y[1]-y[0])];reset();
  };
  $('play').onclick=()=>{if(loop.running)stop();else{loop.running=true;$('play').textContent='Pause';}};
  $('step').onclick=()=>{stop();step();};
  $('reset').onclick=reset;
  reset();
  return api();
};
