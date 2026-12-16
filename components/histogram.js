Lab.histogram = (target,options = {}) => {
  let chart;
  const state={x:options.x,values:numericRows(options.values || []).flat().filter(Number.isFinite),bins:Math.max(1,Math.floor(options.bins ?? 20))};
  function redraw(){
    const values=state.values;
    const [min,max]=state.x || (values.length?[Math.min(...values),Math.max(...values)]:[0,1]);
    const x=min===max?[min-.5,max+.5]:[min,max],width=(x[1]-x[0])/state.bins;
    const bins=Array.from({length:state.bins},(_,i)=>[x[0]+(i+.5)*width,0]);
    for(const value of values)if(value>=x[0]&&value<=x[1])bins[Math.min(state.bins-1,Math.floor((value-x[0])/width))][1]++;
    const series=[{points:bins.map(([x,count])=>[x,options.reference?count/(values.length||1)/width:count]),kind:'bars',width:width*.94,color:'c1',label:options.label}];
    if(options.reference)series.push({f:options.reference,color:'c2',label:options.referenceLabel});
    if(chart){chart.state.x=x;chart.state.series=series;chart.redraw();}
    else chart=Lab.chart(target,{...options,series,x,y:options.y});
  }
  redraw();
  return {state,redraw,destroy:()=>chart.destroy()};
};
