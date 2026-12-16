Lab.presets.optimiserRace = (target,options = {}) => {
  const {$,S,api,slider,cleanup}=mount(target,'<div class="demo"><div><div id="map"></div><div id="player"></div><div id="chart"></div></div><div><div class="sliders" id="controls"></div><div class="out" id="status"></div></div></div>');
  const f=options.f || field,grad=options.grad || (options.f?derivative(f):gradient),methods=options.methods || ['gd','momentum'];
  const hessian=options.hessian || ((x,y)=>{
    const h=.001,a=grad(x+h,y),b=grad(x-h,y),c=grad(x,y+h),d=grad(x,y-h);
    return [[(a[0]-b[0])/(2*h),(c[0]-d[0])/(2*h)],[(a[1]-b[1])/(2*h),(c[1]-d[1])/(2*h)]];
  });
  slider('#controls',{id:'eta',label:'Learning rate',min:.01,max:.25,step:.005,value:.06});
  slider('#controls',{id:'beta',label:'Momentum',min:0,max:.95,step:.01,value:.8});
  S.start=options.start || [-1.6,1.6];
  const map=Lab.field($('map'),{data:f,x:options.x || [-2,2],y:options.y || [-2,2],label:'f',onProbe(point){S.start=point;reset();}});
  const trails=Lab.trajectory($('map'),{background:map}),chart=Lab.chart($('chart'),{xlabel:'Iteration',ylabel:'f'});
  function update(){
    trails.state.paths=S.runners.map(({trail},i)=>({points:trail,color:'c'+(i+1),label:methods[i]}));
    chart.state.series=methods.map((label,i)=>({label,points:S.history.map((row,k)=>[k,row[i]]),color:'c'+(i+1)}));
    trails.redraw();chart.redraw();
    $('status').textContent='Iteration '+(S.history.length-1)+' · '+S.history.at(-1).map((value,i)=>methods[i]+' f = '+value.toFixed(4)).join(' · ');
  }
  function reset(){
    player.state.playing=false;
    S.runners=methods.map(method=>({method,p:[...S.start],v:[0,0],trail:[[...S.start]]}));
    S.history=[methods.map(()=>f(...S.start))];update();
  }
  function step(){
    for(const r of S.runners){
      const [gx,gy]=grad(...r.p);let dx=-S.eta*gx,dy=-S.eta*gy;
      if(r.method==='momentum'){dx+=S.beta*r.v[0];dy+=S.beta*r.v[1];r.v=[dx,dy];}
      if(r.method==='newton'){const [[a,b],[c,d]]=hessian(...r.p),det=a*d-b*c;if(Math.abs(det)>1e-9){dx=-(d*gx-b*gy)/det;dy=-(-c*gx+a*gy)/det;}}
      const next=[r.p[0]+dx,r.p[1]+dy];if(next.every(Number.isFinite))r.p=next;r.trail.push(r.p);
    }
    S.history.push(S.runners.map(r=>f(...r.p)));if(S.history.length>300)player.state.playing=false;update();
  }
  const player=Lab.player($('player'),{step,onReset:reset,observe:map.state.canvas});
  [player,chart,trails,map].forEach(piece=>cleanup(piece.destroy));
  reset();
  return {...api(),redraw:update};
};
Lab.optimizers = Lab.optimiserRace = Lab.presets.optimiserRace;
