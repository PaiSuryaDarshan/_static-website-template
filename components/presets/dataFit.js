Lab.dataFit = Lab.presets.dataFit = (target,options = {}) => {
  const {$,api,cleanup}=mount(target,'<div class="demo"><div id="chart"></div><div><textarea id="data" aria-label="Data pairs"></textarea><div class="out" id="readout"></div></div></div>');
  const data=options.data ?? '300, 0.31\n350, 0.42\n400, 0.55\n450, 0.61\n500, 0.78\n550, 0.83\n600, 0.97';
  $('data').value=Array.isArray(data)?data.map(pair=>pair.join(', ')).join('\n'):data;
  const chart=Lab.chart($('chart'),{fit:'linear',series:[]});
  const update=()=>{
    const points=numericRows($('data').value).filter(row=>row.length>=2).map(row=>row.slice(0,2));
    chart.state.series=[{points,kind:'residuals',color:'c2'},{points,kind:'points',color:'ink'}];
    chart.redraw();
    const fit=chart.state.fit;
    $('readout').textContent=fit?'y = '+fit.slope.toPrecision(4)+' x + '+fit.intercept.toPrecision(4)+' · R² = '+(fit.r2?.toFixed(4) ?? 'undefined')+' · n = '+points.length:'Need at least two distinct x values.';
  };
  $('data').oninput=update;update();
  cleanup(chart.destroy);
  return {...api({get fit(){return chart.state.fit;}}),redraw:update};
};
