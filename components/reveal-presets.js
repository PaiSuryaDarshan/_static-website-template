Lab.reveal.predictCurve = (target,{f=x=>x*Math.exp(-x/2),x=[0,10],y=[-.2,1]} = {}) =>
  Lab.reveal(target,{
    x,y,truth:{f},sketch:true,fog:false,
    view(ctx,a){line(ctx,[[a.X(0),0],[a.X(0),a.H]],col('tk'),1);line(ctx,[[0,a.Y(0)],[a.W,a.Y(0)]],col('tk'),1);},
    reveal(ctx,truth,a){curve({ctx},truth.f,a.X,a.Y,x[0],x[1],col('c1'),3);},
    score({sketch},truth){
      const error=sketch.reduce((sum,[x,y])=>sum+Math.abs(y-truth.f(x)),0)/sketch.length;
      const guess=sketch.reduce((peak,point)=>point[1]>peak[1]?point:peak);
      let peak=[x[0],truth.f(x[0])];
      for(let i=1;i<=1000;i++){
        const at=x[0]+(x[1]-x[0])*i/1000,value=truth.f(at);
        if(value>peak[1])peak=[at,value];
      }
      return {title:'Score '+Math.max(0,Math.round(100*(1-error/.4)))+'/100',
        text:'Mean error '+error.toFixed(3)+'. Your peak at x = '+guess[0].toFixed(1)+
          '; the true peak is at x = '+peak[0].toFixed(1)+' (height '+peak[1].toFixed(3)+').'};
    },
  });

Lab.reveal.optimisationSandpit = (target,{difficulty = 0} = {}) => {
  const names=['One bowl','Two hills','Saddles'];
  const bound=3, range=[-bound,bound], rnd=(a,b)=>a+Math.random()*(b-a);
  const clamp=value=>Math.max(-bound,Math.min(bound,value));
  let level=Number.isInteger(difficulty)&&difficulty>=0&&difficulty<=2?difficulty:0, eta=.25;
  function newTruth(){
    const terms=[];
    for(let i=0;i<[1,3,4][level];i++)terms.push({k:'g',a:-rnd(.8,1.6),x:rnd(-2.3,2.3),y:rnd(-2.3,2.3),s:rnd(.45,.9)});
    if(level>0)for(let i=0;i<level+1;i++)terms.push({k:'g',a:rnd(.6,1.2),x:rnd(-2.3,2.3),y:rnd(-2.3,2.3),s:rnd(.4,.8)});
    if(level===2)terms.push({k:'s',a:rnd(.15,.3)*(Math.random()<.5?-1:1),x:rnd(-1,1),y:rnd(-1,1)});
    terms.push({k:'b',a:.04});
    const f=(x,y)=>terms.reduce((sum,t)=>{
      if(t.k==='b')return sum+t.a*(x*x+y*y);
      const dx=x-t.x,dy=y-t.y;
      return sum+(t.k==='s'?t.a*(dx*dx-dy*dy)*Math.exp(-(dx*dx+dy*dy)/4):t.a*Math.exp(-(dx*dx+dy*dy)/(2*t.s*t.s)));
    },0);
    let best=[0,0,Infinity];
    for(let i=0;i<=160;i++)for(let j=0;j<=160;j++){
      const x=-bound+2*bound*i/160,y=-bound+2*bound*j/160,z=f(x,y);
      if(z<best[2])best=[x,y,z];
    }
    return {f,grad:derivative(f),best};
  }
  function local(truth,x,y){
    const f=truth.f,h=.001;
    const a=(f(x+h,y)-2*f(x,y)+f(x-h,y))/(h*h),d=(f(x,y+h)-2*f(x,y)+f(x,y-h))/(h*h),
      b=(f(x+h,y+h)-f(x+h,y-h)-f(x-h,y+h)+f(x-h,y-h))/(4*h*h);
    const m=(a+d)/2,r=Math.hypot((a-d)/2,b),l1=m+r,l2=m-r;
    const angle=Math.abs(b)<1e-12?(a>=d?0:Math.PI/2):Math.atan2(l1-a,b);
    const [gx,gy]=truth.grad(x,y);
    return {a,b,d,l1,l2,angle,gx,gy,g:Math.hypot(gx,gy)};
  }
  const hasProbe=state=>state.probes.length>0;
  const advance=kind=>(state,addProbe)=>{
    const [x,y]=state.probes.at(-1).point,{a,b,d,gx,gy}=local(state.truth,x,y),det=a*d-b*b;
    let dx=-eta*gx,dy=-eta*gy;
    if(kind==='newton'){
      dx=Math.abs(det)<1e-9?-gx:-(d*gx-b*gy)/det;
      dy=Math.abs(det)<1e-9?-gy:-(-b*gx+a*gy)/det;
    }
    addProbe([clamp(x+dx),clamp(y+dy)],kind);
  };
  return Lab.reveal(target,{
    x:range,y:range,square:true,newTruth,requireProbe:true,hint:'Tap anywhere to drop in.',
    controls({root,settings,sliders,newPuzzle}){
      const legend=document.createElement('div');
      legend.className='legend';
      for(const [color,label] of [['c1','Downhill arrow'],['c2','Gradient steps'],['c3','Newton steps'],['c4','Hessian lens'],['gold','True lowest point']]){
        const item=document.createElement('span'),swatch=document.createElement('i');
        swatch.style.backgroundColor='var(--'+color+(color==='gold'?', #e6ad27':'')+')';
        item.append(swatch,label);legend.append(item);
      }
      root.querySelector('.stage').after(legend);
      const buttons=names.map((name,index)=>{
        const button=document.createElement('button');
        button.type='button';button.textContent=name;
        button.onclick=()=>{level=index;update();newPuzzle();};
        settings.append(button);return button;
      });
      const update=()=>buttons.forEach((button,index)=>button.setAttribute('aria-pressed',String(level===index)));
      update();
      Lab.slider(sliders,{id:'sandpit-eta-'+(++serial),label:'Gradient step η',min:.02,max:1.2,step:.01,value:eta,onInput:value=>{eta=value;}});
    },
    actions:[
      {label:'Newton step',key:'w',enabled:hasProbe,run:advance('newton')},
      {label:'Gradient step',key:'g',enabled:hasProbe,run:advance('gradient')},
    ],
    view(ctx,a){
      for(let k=-bound;k<=bound;k++){
        line(ctx,[[a.X(k),0],[a.X(k),a.H]],col('tk'),1);
        line(ctx,[[0,a.Y(k)],[a.W,a.Y(k)]],col('tk'),1);
      }
    },
    probe([x,y],truth,state){
      const {l1,l2,angle,gx,gy,g}=local(truth,x,y);
      const shape=l1>0&&l2>0?(l1/l2>6?'narrow valley':'bowl'):l1<0&&l2<0?'hilltop':'saddle';
      return {
        text:'Position ('+x.toFixed(3)+', '+y.toFixed(3)+')\nHeight '+truth.f(x,y).toFixed(3)+
          '\nSlope '+g.toFixed(4)+'\nCurvatures '+l1.toFixed(3)+', '+l2.toFixed(3)+
          '\nGround shape '+shape+'\nSteps '+state.probes.length,
        draw(ctx,a){
          const px=a.X(x),py=a.Y(y);
          [[l1,angle],[l2,angle+Math.PI/2]].forEach(([l,rotation])=>{
            const length=Math.min(70,22/Math.sqrt(Math.abs(l)+.05)),dx=Math.cos(rotation)*length,dy=Math.sin(rotation)*length;
            line(ctx,[[px-dx,py+dy],[px+dx,py-dy]],col('c4'),2.5,l<0?[5,5]:[]);
          });
          if(l1>0&&l2>0){
            ctx.save();ctx.globalAlpha=.5;ctx.strokeStyle=col('c4');ctx.lineWidth=2.5;
            ctx.beginPath();ctx.ellipse(px,py,Math.min(70,22/Math.sqrt(l1+.05)),Math.min(70,22/Math.sqrt(l2+.05)),-angle,0,2*Math.PI);
            ctx.stroke();ctx.restore();
          }
          if(g>1e-6){
            const length=Math.min(90,20+g*60);
            arrow(ctx,px,py,px-gx/g*length,py+gy/g*length,col('c1'),3);
          }
        },
      };
    },
    draw(ctx,a,state){
      const points=state.probes;
      points.forEach(({point,kind},i)=>{
        const [x,y]=point,xy=[a.X(x),a.Y(y)];
        if(i){
          const [px,py]=points[i-1].point;
          line(ctx,[[a.X(px),a.Y(py)],xy],col(kind==='newton'?'c3':'c2'),2.5);
        }
        dot(ctx,...xy,col('ink'),i===points.length-1?5:2.5);
      });
      if(state.revealed){
        const [x,y]=state.truth.best;
        ctx.fillStyle=css('--gold') || '#e6ad27';ctx.strokeStyle=col('ink');ctx.lineWidth=2;ctx.beginPath();
        for(let k=0;k<10;k++){
          const radius=k%2?5:12,angle=-Math.PI/2+k*Math.PI/5;
          ctx.lineTo(a.X(x)+radius*Math.cos(angle),a.Y(y)+radius*Math.sin(angle));
        }
        ctx.closePath();ctx.fill();ctx.stroke();
      }
    },
    reveal(ctx,truth,a){heatmap({ctx,...a},truth.f,range,range,{samples:120,bands:12,power:.7});},
    score(state,truth){
      const [x,y]=state.probes.at(-1).point,[bx,by,bz]=truth.best;
      const distance=Math.hypot(x-bx,y-by),gap=truth.f(x,y)-bz,{l1,l2,g}=local(truth,x,y);
      let title='Still on the way down.',text='The slope was not flat yet. More steps (or a bigger η) would have kept you going.';
      if(distance<.15){title='You found the true bottom.';text='This is the lowest point on the whole map.';}
      else if(g<.02&&l1>0&&l2>0){title='Stuck in a local minimum.';text='The slope was flat and the lens showed a bowl. The real bottom was elsewhere.';}
      else if(g<.05&&l1*l2<0){title='Parked on a saddle.';text='The slope was nearly zero, but one lens axis was dashed. There was still a way down.';}
      const steps=kind=>state.probes.filter(probe=>probe.kind===kind).length;
      return {title,text,rows:{steps:steps('gradient')+' gradient, '+steps('newton')+' Newton','distance to ★':distance.toFixed(3),'height gap':gap.toFixed(4)}};
    },
  });
};
