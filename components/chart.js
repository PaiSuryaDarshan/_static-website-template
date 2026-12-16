function linearFit(points) {
  const count=points.length;
  if(count<2)return null;
  const [mx,my]=points.reduce(([x,y],[u,v])=>[x+u/count,y+v/count],[0,0]);
  const variance=points.reduce((sum,[x])=>sum+(x-mx)**2,0);
  if(!variance)return null;
  const slope=points.reduce((sum,[x,y])=>sum+(x-mx)*(y-my),0)/variance;
  const intercept=my-slope*mx,f=x=>slope*x+intercept;
  const total=points.reduce((sum,[,y])=>sum+(y-my)**2,0);
  const r2=total?1-points.reduce((sum,[x,y])=>sum+(y-f(x))**2,0)/total:null;
  return {f,slope,intercept,r2};
}
function paddedRange(values,fallback=[0,1]){
  if(!values.length)return fallback;
  const lo=Math.min(...values),hi=Math.max(...values),pad=(hi-lo)*.07 || 1;
  return [lo-pad,hi+pad];
}
Lab.chart = (target,options = {}) => {
  const {C,$,S,api}=mount(target,'<div class="stage"><canvas id="chart" height="300"></canvas></div><div class="legend" id="legend"></div><div class="out" id="fit"></div>');
  $('chart').setAttribute('height', Number(options.height ?? 300));
  S.series=options.series || [];
  S.x=options.x;
  const view=C('chart',({ctx,W,H})=>{
    const raw=S.series.map(series=>numericRows(series.points)||[]);
    const all=raw.flat().filter(p=>p.length>=2&&p.slice(0,2).every(Number.isFinite));
    const x=S.x || paddedRange(all.map(p=>p[0]));
    const samples=S.series.map((s,i)=>s.f?Array.from({length:241},(_,j)=>{
      const u=x[0]+j/240*(x[1]-x[0]);return [u,s.f(u)];
    }):raw[i]);
    const fit=options.fit==='linear'?linearFit(all):null;
    S.fit=fit;
    const y=options.y || paddedRange(samples.flat().map(p=>p[1]).filter(Number.isFinite));
    const left=42,right=W-12,top=12,bottom=H-35;
    const X=v=>left+(v-x[0])/(x[1]-x[0])*(right-left);
    const Y=v=>bottom-(v-y[0])/(y[1]-y[0])*(bottom-top);
    ctx.font='12px system-ui';ctx.fillStyle=col('ink');
    for(let i=0;i<=4;i++){
      const u=x[0]+i/4*(x[1]-x[0]),v=y[0]+i/4*(y[1]-y[0]);
      line(ctx,[[X(u),top],[X(u),bottom]],col('tk'),1);
      line(ctx,[[left,Y(v)],[right,Y(v)]],col('tk'),1);
      ctx.textAlign='center';ctx.fillText(+u.toPrecision(3),X(u),bottom+14);
      ctx.textAlign='right';ctx.fillText(+v.toPrecision(3),left-5,Y(v)+4);
    }
    ctx.textAlign='right';ctx.fillText(options.xlabel || '',right,H-3);
    ctx.textAlign='left';ctx.fillText(options.ylabel || '',left,10);
    const legend=[];
    ctx.save();ctx.beginPath();ctx.rect(left,top,right-left,bottom-top);ctx.clip();
    for(const [i,s] of S.series.entries()){
      const color=s.color || 'c'+(i%6+1),ink=/^(?:c[1-6]|ink|tk|pn)$/.test(color)?col(color):color;
      const points=samples[i];
      if(s.label)legend.push([s.label,ink]);
      if(s.kind==='line'||!s.kind){
        ctx.strokeStyle=ink;ctx.lineWidth=2.5;ctx.setLineDash(s.dash?[6,5]:[]);ctx.beginPath();
        let active=false;
        for(const [u,v] of points){
          if(!Number.isFinite(v)||!Number.isFinite(u)){active=false;continue;}
          if(active)ctx.lineTo(X(u),Y(v));else ctx.moveTo(X(u),Y(v));
          active=true;
        }
        ctx.stroke();ctx.setLineDash([]);
      }else for(const [u,v] of points){
        if(!Number.isFinite(u)||!Number.isFinite(v))continue;
        if(s.kind==='points')dot(ctx,X(u),Y(v),ink,3.5);
        if(s.kind==='bars'){
          const zero=Y(Math.max(y[0],Math.min(0,y[1]))),w=s.width?(X(x[0]+s.width)-left):Math.max(2,(right-left)/Math.max(points.length,1)*.8);
          ctx.fillStyle=ink;ctx.fillRect(X(u)-w/2,Math.min(Y(v),zero),w,Math.abs(zero-Y(v)));
        }
        if(s.kind==='residuals')line(ctx,[[X(u),Y(v)],[X(u),Y(fit ? fit.f(u) : 0)]],ink,1.5);
      }
    }
    if(fit){
      line(ctx,x.map(v=>[X(v),Y(fit.f(v))]),col('c1'),2.5);legend.push(['Linear fit',col('c1')]);
      $('fit').textContent='Slope '+fit.slope.toPrecision(4)+' · Intercept '+fit.intercept.toPrecision(4)+' · R² '+(fit.r2?.toFixed(4) ?? 'undefined');
    } else $('fit').textContent=options.fit?'Need at least two distinct x values.':'';
    ctx.restore();
    $('legend').replaceChildren(...legend.map(([label,color])=>{
      const span=document.createElement('span'),swatch=document.createElement('i');
      swatch.style.backgroundColor=color;span.append(swatch,label);return span;
    }));
  });
  return api({canvas:view.cv});
};
