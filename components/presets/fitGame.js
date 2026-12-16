Lab.fitGame = Lab.presets.fitGame = (target,options = {}) => {
  const {$,S,api,slider,cleanup}=mount(target,'<div class="demo"><div id="chart"></div><div><div class="sliders" id="controls"></div><div class="row"><button id="new">New data</button></div><div class="out" id="score"></div></div></div>');
  slider('#controls',{id:'A',label:'Amplitude',min:0,max:3,step:.01,value:1},update);
  slider('#controls',{id:'w',label:'Frequency',min:.2,max:3,step:.01,value:1,color:'c2'},update);
  const model=x=>S.A*Math.sin(S.w*x);
  const chart=Lab.chart($('chart'),{x:[0,6],y:[-3.3,3.3]});
  function update(){
    const points=S.data,mean=points.reduce((sum,[,y])=>sum+y,0)/points.length;
    const score=1-points.reduce((sum,[x,y])=>sum+(y-model(x))**2,0)/points.reduce((sum,[,y])=>sum+(y-mean)**2,0);
    chart.state.series=[{points,kind:'points',color:'ink'},{f:model,color:'c1'}];
    chart.redraw();
    $('score').textContent='R² = '+score.toFixed(3)+(score>.9?' · great fit':score>.6?' · getting close':'');
  }
  $('new').onclick=()=>{
    const a=.6+Math.random()*2,w=.4+Math.random()*2.2;
    S.data=Array.from({length:40},(_,i)=>{const x=i/39*6;return [x,a*Math.sin(w*x)+(Math.random()-.5)*(options.noise??.5)];});
    update();
  };
  $('new').click();cleanup(chart.destroy);
  return {...api(),redraw:update};
};
