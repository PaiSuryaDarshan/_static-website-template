Lab.transform = (target,options = {}) => {
  const {C,$,S,api}=mount(target,'<div class="stage"><canvas id="grid" height="380"></canvas></div><div class="out" id="readout" aria-live="polite"></div>');
  S.map=options.map || [[1,0],[0,1]];
  S.point=options.point;
  const mapping=(x,y)=>{
    if(typeof S.map==='function')return S.map(x,y);
    const [a,b,c,d]=S.map.flat();return [a*x+b*y,c*x+d*y];
  };
  const jacobian=(x,y)=>{
    if(options.jacobian)return options.jacobian(x,y);
    const h=.001,a=mapping(x+h,y),b=mapping(x-h,y),c=mapping(x,y+h),d=mapping(x,y-h);
    return a.map((v,i)=>[(v-b[i])/(2*h),(c[i]-d[i])/(2*h)]);
  };
    const view=C('grid',({ctx,W,H})=>{
    const scale=Math.min(W,H)/(options.extent || 7.5);
    const project=([x,y])=>[W/2+x*scale,H/2-y*scale];
    const origin=project([0,0]);
    for(let k=-3;k<=3;k+=.5){
      const range=Array.from({length:61},(_,i)=>-3+i/10);
      line(ctx,range.map(t=>project(mapping(k,t))),col('tk'),1);
      line(ctx,range.map(t=>project(mapping(t,k))),col('tk'),1);
    }
    if(options.showEigen&&Array.isArray(S.map)){
      const [a,b,c,d]=S.map.flat(),det=a*d-b*c,mid=(a+d)/2,disc=mid**2-det;
      const circle=Array.from({length:65},(_,i)=>{const t=i*Math.PI/32;return project(mapping(Math.cos(t),Math.sin(t)));});
      line(ctx,circle,col('c3'),2.5);
      arrow(ctx,...origin,...project(mapping(1,0)),col('c2'),2);
      arrow(ctx,...origin,...project(mapping(0,1)),col('c4'),2);
      let readout='det = '+det.toFixed(3)+' (area ×'+Math.abs(det).toFixed(2)+(det<0?', flipped':'')+')';
      if(disc>=0)for(const [i,l] of [mid+Math.sqrt(disc),mid-Math.sqrt(disc)].entries()){
        let vector=Math.abs(b)>1e-9?[b,l-a]:Math.abs(c)>1e-9?[l-d,c]:Math.abs(l-a)<1e-9&&(!i||a!==d)?[1,0]:[0,1];
        const n=Math.hypot(...vector);vector=vector.map(v=>v/n);
        line(ctx,[-3,3].map(t=>project(vector.map(v=>v*t))),col('c6'),2,[6,4]);
        readout+='\nλ'+(i+1)+' = '+l.toFixed(3)+'  v = ('+vector.map(v=>v.toFixed(2)).join(', ')+')';
      }else readout+='\nComplex eigenvalues '+mid.toFixed(2)+' ± '+Math.sqrt(-disc).toFixed(2)+'i';
      $('readout').textContent=readout;
    }
    if(options.probe&&S.point){
      const [x,y]=S.point,J=jacobian(x,y),origin=mapping(x,y),h=.35;
      const corners=[[0,0],[h,0],[h,h],[0,h],[0,0]];
      const edge=corners.flatMap(([u,v],i)=>i===4?[[u,v]]:Array.from({length:10},(_,k)=>[u+(corners[i+1][0]-u)*k/10,v+(corners[i+1][1]-v)*k/10]));
      ctx.save();ctx.globalAlpha=.35;
      line(ctx,edge.map(([u,v])=>project(mapping(x+u,y+v))),col('ink'),5);ctx.restore();
      line(ctx,corners.map(([u,v])=>project([origin[0]+J[0][0]*u+J[0][1]*v,origin[1]+J[1][0]*u+J[1][1]*v])),col('c2'),2);
      const det=J[0][0]*J[1][1]-J[0][1]*J[1][0];
      $('readout').textContent=typeof options.probe==='function'?options.probe(S.point,J,origin):
        'Point ('+S.point.map(v=>v.toFixed(2)).join(', ')+') · Local transform '+JSON.stringify(J.map(row=>row.map(v=>+v.toFixed(2))))+' · det '+det.toFixed(3);
    }
  });
  view.cv.onclick=event=>{
    if(!options.probe)return;
    const [px,py]=pt(view.cv,event),scale=Math.min(view.W,view.H)/(options.extent || 7.5);
    const aim=[(px-view.W/2)/scale,(view.H/2-py)/scale],location=[...aim];
    for(let i=0;i<30;i++){
      const [x,y]=location,[u,v]=mapping(x,y),[[a,b],[c,d]]=jacobian(x,y),det=a*d-b*c;
      if(Math.abs(det)<1e-9)break;
      const dx=u-aim[0],dy=v-aim[1];
      location[0]-=(d*dx-b*dy)/det;location[1]-=(-c*dx+a*dy)/det;
    }
    if(location.every(Number.isFinite)){S.point=location;view.draw();}
  };
  return api({canvas:view.cv});
};
