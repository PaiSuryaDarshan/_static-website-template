function numericRows(data) {
  if (typeof data !== 'string') return data;
  return data.trim().split(/\r?\n/).filter(row => row.trim()).map(row =>
    row.trim().split(/[,;\s]+/).map(Number)).filter(row => row.every(Number.isFinite));
}
function fieldData(data, x, y) {
  if (typeof data === 'function') return {x:x || [0,1],y:y || [0,1],value:data};
  const grid=numericRows(data?.grid ?? data);
  if (!grid?.length || !grid[0]?.length || grid.some(row=>row.length!==grid[0].length || row.some(value=>!Number.isFinite(value)))) {
    throw new Error('Field data must be a function or a rectangular numeric grid');
  }
  x=x || data.x || [0,Math.max(1,grid[0].length-1)];
  y=y || data.y || [0,Math.max(1,grid.length-1)];
  const clamp=value=>Math.max(0,Math.min(1,value));
  const value=(u,v)=>{
    const i=clamp((u-x[0])/(x[1]-x[0]))*(grid[0].length-1);
    const j=clamp((v-y[0])/(y[1]-y[0]))*(grid.length-1);
    const a=Math.floor(i),b=Math.floor(j),c=Math.ceil(i),d=Math.ceil(j),s=i-a,t=j-b;
    return grid[b][a]*(1-s)*(1-t)+grid[b][c]*s*(1-t)+grid[d][a]*(1-s)*t+grid[d][c]*s*t;
  };
  return {value,x,y};
}

Lab.field = (target,options = {}) => {
  const {value,x,y}=fieldData(options.data,options.x,options.y);
  const {C,$,S,api}=mount(target,'<div class="stage"><canvas id="plot" height="360"></canvas></div><div class="out" id="legend"></div><div class="out" id="probe" aria-live="polite"></div>');
  const label=options.label || 'Value', unit=options.units?' '+options.units:'';
  S.paint=options.paint;
  const layers={shade:true,contours:true,arrows:!!options.arrows,probe:true,legend:true,...options.layers};
  const count=48;
  function ramp() {
    const stops=Array.isArray(options.colorScale)?options.colorScale:
      options.colorScale==='diverging'?[col('c2'),col('pn'),col('c1')]:[col('pn'),col('c3'),col('ink')];
    const strip=document.createElement('canvas');strip.width=256;strip.height=1;
    const brush=strip.getContext('2d',{willReadFrequently:true}),gradient=brush.createLinearGradient(0,0,255,0);
    stops.forEach((stop,i)=>{
      const [offset,color]=Array.isArray(stop)?stop:typeof stop==='string'?[i/Math.max(1,stops.length-1),stop]:[stop.offset,stop.color];
      gradient.addColorStop(offset,/^c[1-6]$/.test(color)?col(color):color);
    });
    brush.fillStyle=gradient;brush.fillRect(0,0,256,1);
    return brush.getImageData(0,0,256,1).data;
  }
  const view=C('plot',view=>{
    const {ctx,W,H}=view,a=axes(view,x,y),samples=[];
    const dx=(x[1]-x[0])/count,dy=(y[1]-y[0])/count;
    for(let j=0;j<=count;j++)for(let i=0;i<=count;i++)samples.push(Number(value(x[0]+i*dx,y[1]-j*dy)));
    const finite=samples.filter(Number.isFinite);
    if(!finite.length)return;
    const min=Math.min(...finite),max=Math.max(...finite);
    const rgb=ramp(),ratio=v=>{
      const t=Math.max(0,Math.min(1,(v-min)/(max-min||1)));
      return options.invert?1-t:t;
    };
    if(layers.shade)for(let j=0;j<count;j++)for(let i=0;i<count;i++){
      const v=samples[j*(count+1)+i];if(!Number.isFinite(v))continue;
      const k=Math.round(ratio(v)*255)*4;
      ctx.fillStyle='rgb('+rgb[k]+','+rgb[k+1]+','+rgb[k+2]+')';
      ctx.fillRect(i*W/count,j*H/count,Math.ceil(W/count),Math.ceil(H/count));
    }
    if(layers.contours&&max>min){
      const interval=options.contourInterval || (typeof layers.contours==='number'?layers.contours:(max-min)/12);
      const first=Math.ceil(min/interval)*interval;
      ctx.save();ctx.globalAlpha=.55;ctx.strokeStyle=col('tk');ctx.lineWidth=1;ctx.beginPath();
      for(let level=first,steps=0;level<=max&&steps<200;level+=interval,steps++){
        for(let j=0;j<count;j++)for(let i=0;i<count;i++){
          const k=j*(count+1)+i,vertices=[[i,j,samples[k]],[i+1,j,samples[k+1]],[i+1,j+1,samples[k+count+2]],[i,j+1,samples[k+count+1]]],hits=[];
          for(let l=0;l<4;l++){
            const [u,v,z]=vertices[l],[uu,vv,zz]=vertices[(l+1)%4];
            if(!Number.isFinite(z)||!Number.isFinite(zz)||(z<level)===(zz<level))continue;
            const t=(level-z)/(zz-z);hits.push([(u+(uu-u)*t)*W/count,(v+(vv-v)*t)*H/count]);
          }
          for(let h=0;h+1<hits.length;h+=2){ctx.moveTo(...hits[h]);ctx.lineTo(...hits[h+1]);}
        }
      }
      ctx.stroke();ctx.restore();
    }
    if(layers.arrows&&options.arrows)for(let i=1;i<=12;i++)for(let j=1;j<=12;j++){
      const u=x[0]+i/13*(x[1]-x[0]),v=y[0]+j/13*(y[1]-y[0]),[dx,dy]=options.arrows(u,v),n=Math.hypot(dx,dy);
      if(n>0){const scale=Math.min(15,4+n*4)/n;arrow(ctx,a.X(u),a.Y(v),a.X(u)+dx*scale,a.Y(v)-dy*scale,col('c2'));}
    }
    const low=ratio(min)*255|0,high=ratio(max)*255|0;
    const rgbAt=i=>'rgb('+[...rgb.slice(i*4,i*4+3)].join(',')+')';
    $('legend').hidden=!layers.legend;
    if(layers.legend){
      const scale=document.createElement('span');scale.className='field-scale';
      scale.style.background='linear-gradient(to right,'+rgbAt(low)+','+rgbAt(high)+')';
      $('legend').replaceChildren(document.createTextNode(label+' '+min.toFixed(1)+unit+' '),scale,document.createTextNode(' '+max.toFixed(1)+unit));
    }
    if(S.point&&layers.probe){
      dot(ctx,a.X(S.point[0]),a.Y(S.point[1]),col('c1'));
      $('probe').textContent=label+' '+value(...S.point).toFixed(1)+unit;
    }
    S.paint?.(ctx,a,S);
  });
  view.cv.setAttribute('aria-label',label);
  view.cv.onclick=event=>{
    if(!layers.probe)return;
    const [a,b]=pt(view.cv,event);
    S.point=[x[0]+a/view.W*(x[1]-x[0]),y[1]-b/view.H*(y[1]-y[0])];
    options.onProbe?.(S.point,value(...S.point));
    view.draw();
  };
  return api({canvas:view.cv,layers,x,y,value});
};
