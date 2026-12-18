Lab.bowl = (target, options = {}) => {
  const {$,root,api,watchDraw,listen,cleanup}=mount(target,[
    '<div class="row"><button id="top">Top view</button><button id="angled">3D view</button>',
    '<button id="previous">Previous</button><button id="next">Next step</button>',
    '<button id="play">Play the path</button><button id="path">Hide path</button></div>',
    '<div class="sliders bowl-sliders">',
    '<label>Tilt <input id="tilt" type="range" min="15" max="90" step="1"><output id="tiltValue"></output></label>',
    '<label>Depth <input id="depth" type="range" min="40" max="260" step="1"><output id="depthValue"></output></label></div>',
    '<canvas id="bowl" width="340" height="400" role="img"></canvas>',
    '<div class="bowl-card"><p id="step" aria-live="polite"></p><h4 id="title"></h4><div id="text"></div></div>',
  ].join(''));
  root.classList.add('lab-bowl');
  const canvas=$('bowl');
  canvas.setAttribute('aria-label',options.label || 'Lesson bowl. Use Previous and Next step to read each cell.');
  const ctx=canvas.getContext('2d');
  const quadrantNames=options.quadrants || ['Why?','What?','How?','What if?'];
  const ringNames=options.rings || ['Feel it','Say it','Use it'];
  const core=options.core || {title:'Core',text:''};
  const cells=options.cells || [];
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  const state={tilt:clamp(options.tilt ?? 42,15,90),depth:clamp(options.depth ?? 190,40,260),
    azimuth:options.azimuth ?? 0,showPath:options.showPath ?? true,step:0,progress:0,playing:false};
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const edges=[150,112,74,36],centres=[131,93,55],rad=Math.PI/180;
  const patches=[],visible=[];
  let scale=1,frame=0,last=0,transition=null,gesture=null,palette;
  const sample=document.createElement('canvas').getContext('2d',{willReadFrequently:true});

  // Keep the mesh in surface coordinates so hit testing uses the same projected patches as drawing.
  function addPatches(step,inner,outer,start,end,radialCount,angularCount) {
    for(let i=0;i<radialCount;i++)for(let j=0;j<angularCount;j++){
      const r0=inner+(outer-inner)*i/radialCount,r1=inner+(outer-inner)*(i+1)/radialCount;
      const a0=start+(end-start)*j/angularCount,a1=start+(end-start)*(j+1)/angularCount;
      patches.push({step,r:(r0+r1)/2,t:(a0+a1)/2,corners:[[r0,a0],[r1,a0],[r1,a1],[r0,a1]]});
    }
  }
  for(let ring=0;ring<3;ring++)for(let quarter=0;quarter<4;quarter++){
    addPatches(ring*4+quarter,edges[ring+1],edges[ring],quarter*90,(quarter+1)*90,4,15);
  }
  addPatches(12,0,36,0,360,4,60);

  function projection() {
    const sine=Math.sin(state.tilt*rad),cosine=state.tilt===90?0:Math.cos(state.tilt*rad);
    const project=(r,t,rim=false)=>{
      const a=(t+state.azimuth)*rad,z=rim?0:-state.depth*(1-(r/150)**2);
      return [170+r*Math.sin(a),200-(r*Math.cos(a)*sine+(z+state.depth/2)*cosine)];
    };
    const facing=(r,t)=>2*state.depth*r/22500*Math.cos((t+state.azimuth)*rad)*cosine+sine>0;
    return {project,facing};
  }

  function colors() {
    const values=['ink','pn','tk','c1','c2','c3','c4'].map(col);
    if(palette?.key===values.join())return palette;
    const rgb=color=>{
      sample.fillStyle=color;sample.fillRect(0,0,1,1);
      return Array.from(sample.getImageData(0,0,1,1).data).slice(0,3);
    };
    const luminance=channels=>channels.reduce((sum,v,i)=>{
      v/=255;return sum+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
    },0);
    const [ink,panel,border,...accents]=values,base=rgb(panel);
    const groups=accents.map(color=>{
      const channels=rgb(color);
      return {color,text:luminance(channels)>.179?'#000':'#fff',
        mixes:[.26,.36,.46].map(amount=>'rgb('+channels.map((v,i)=>Math.round(v*amount+base[i]*(1-amount))).join(',')+')')};
    });
    palette={key:values.join(),ink,panel,border,groups};
    return palette;
  }

  function pathPosition(t,project) {
    if(t>11)return project(55*(12-t),315);
    const i=Math.min(10,Math.floor(t)),f=t-i,r0=centres[Math.floor(i/4)],r1=centres[Math.floor((i+1)/4)];
    return project(r0+(r1-r0)*f,45+90*t);
  }

  function render() {
    const width=canvas.clientWidth;
    if(!width)return;
    const ratio=devicePixelRatio || 1;
    scale=width/340;
    const pixelWidth=Math.round(width*ratio),pixelHeight=Math.round(width*400/340*ratio);
    if(canvas.width!==pixelWidth||canvas.height!==pixelHeight){canvas.width=pixelWidth;canvas.height=pixelHeight;}
    ctx.setTransform(pixelWidth/340,0,0,pixelHeight/400,0,0);
    ctx.clearRect(0,0,340,400);
    const {project,facing}=projection(),{ink,panel,border,groups}=colors();
    const wall=[];
    visible.length=0;
    const patchStyle=step=>{
      if(step===12)return state.step===12?ink:panel;
      const group=groups[step%4];
      return state.step===step?group.color:group.mixes[Math.floor(step/4)];
    };
    function paintPatch({step,polygon}){
      ctx.beginPath();ctx.moveTo(...polygon[0]);
      for(const point of polygon.slice(1))ctx.lineTo(...point);
      ctx.closePath();
      ctx.fillStyle=ctx.strokeStyle=patchStyle(step);
      ctx.lineWidth=.65;ctx.fill();ctx.stroke();
    }
    for(const patch of patches){
      const projected={step:patch.step,polygon:patch.corners.map(([r,t])=>project(r,t))};
      (facing(patch.r,patch.t)?visible:wall).push(projected);
    }
    visible.forEach(paintPatch);
    // Borders stop at the facing boundary. The translucent front wall is drawn separately.
    function borderCurve(points){
      ctx.strokeStyle=border;ctx.lineWidth=.95;ctx.beginPath();
      let active=false;
      for(const [r,t] of points){
        if(!facing(r,t)){active=false;continue;}
        const p=project(r,t);if(active)ctx.lineTo(...p);else ctx.moveTo(...p);
        active=true;
      }
      ctx.stroke();
    }
    edges.forEach(r=>borderCurve(Array.from({length:121},(_,i)=>[r,i*3])));
    for(let q=0;q<4;q++)borderCurve(Array.from({length:31},(_,i)=>[36+114*i/30,q*90]));
    const text=(label,x,y,color,size=12,bold=false)=>{
      ctx.fillStyle=color;ctx.font=(bold?'600 ':'')+size+'px system-ui, sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,x,y);
    };
    for(let step=0;step<12;step++){
      const ring=Math.floor(step/4),quarter=step%4;
      const [x,y]=pathPosition(step,project);
      text(ringNames[ring],x,y-(state.showPath?15:0),state.step===step?groups[quarter].text:ink,11);
    }
    const [cx,cy]=project(0,315);
    text(options.coreLabel || 'Core',cx,cy-(state.showPath?14:0),state.step===12?panel:ink,12,true);
    if(state.showPath){
      const route=Array.from({length:241},(_,i)=>pathPosition(i/20,project));
      line(ctx,route,ink,1.35);
      const [x,y]=pathPosition(.5,project),[ax,ay]=pathPosition(.49,project),[bx,by]=pathPosition(.51,project);
      const angle=Math.atan2(by-ay,bx-ax),head=6;
      ctx.fillStyle=ink;ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x-head*Math.cos(angle-.47),y-head*Math.sin(angle-.47));
      ctx.lineTo(x-head*Math.cos(angle+.47),y-head*Math.sin(angle+.47));
      ctx.closePath();ctx.fill();
      for(let step=0;step<12;step++){
        const [sx,sy]=pathPosition(step,project);
        dot(ctx,sx,sy,ink,8);
        if(step)dot(ctx,sx,sy,panel,6.7);
        text(String(step+1),sx,sy,step?ink:panel,9,true);
      }
      dot(ctx,cx,cy,state.step===12?panel:ink,3.5);
    }
    ctx.save();ctx.globalAlpha=.16;wall.forEach(paintPatch);ctx.restore();
    if(state.showPath){
      const [mx,my]=pathPosition(motion.matches?state.step:state.progress,project);
      ctx.strokeStyle=ink;ctx.lineWidth=1.7;ctx.beginPath();ctx.arc(mx,my,11,0,2*Math.PI);ctx.stroke();
    }
    for(let q=0;q<4;q++){
      const [x,y]=project(172,45+90*q,true);
      ctx.font='600 13px system-ui, sans-serif';
      const half=ctx.measureText(quadrantNames[q]).width/2+3;
      text(quadrantNames[q],clamp(x,half,340-half),y,ink,13,true);
    }
  }

  function writeMath(element,text=''){
    element.replaceChildren();
    for(const chunk of text.split(/(\$\$[\s\S]+?\$\$|\\\([\s\S]+?\\\))/)){
      const display=chunk.startsWith('$$');
      if(!display&&!chunk.startsWith('\\(')){element.append(chunk);continue;}
      const math=document.createElement(display?'div':'span');math.textContent=chunk;
      if(window.katex)Lab.equation(math,chunk.slice(2,-2),display);
      element.append(math);
    }
  }
  function updateCard(){
    const {step}=state,ring=Math.floor(step/4),quarter=step%4;
    const card=step===12?core:{title:quadrantNames[quarter]+' '+ringNames[ring],text:cells[ring]?.[quarter]};
    const item=typeof card.text==='object'&&card.text!==null?card.text:card;
    $('step').textContent=step===12?'End of the path':'Step '+(step+1)+' of 12';
    $('title').textContent=item.title ?? card.title;
    writeMath($('text'),item.text);
    $('previous').disabled=step===0;$('next').disabled=step===12;
  }
  function syncControls(){
    $('play').textContent=state.playing?'Pause':'Play the path';
    $('play').setAttribute('aria-pressed',String(state.playing));
    $('path').textContent=state.showPath?'Hide path':'Show path';
    $('path').setAttribute('aria-pressed',String(state.showPath));
    for(const key of ['tilt','depth']){
      const value=Math.round(state[key]);
      $(key).value=value;$(key+'Value').textContent=value+(key==='tilt'?'°':'');
    }
  }
  function select(step){
    state.playing=false;
    state.step=state.progress=clamp(step,0,12);
    updateCard();syncControls();render();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(tick);}
  function tick(now){
    frame=0;
    if(transition){
      transition.start ??= now;
      const fraction=clamp((now-transition.start)/600,0,1),eased=fraction*fraction*(3-2*fraction);
      state.tilt=transition.tilt+(transition.target-transition.tilt)*eased;
      state.azimuth=transition.azimuth*(1-eased);
      if(fraction===1)transition=null;
      syncControls();
    }
    if(state.playing){
      state.progress=clamp(state.progress+(last?Math.min(now-last,100)/1100:0),0,12);
      const step=Math.floor(state.progress);
      if(step!==state.step){state.step=step;updateCard();}
      if(state.progress===12){state.playing=false;syncControls();}
    }
    render();
    last=state.playing?now:0;
    if(transition||state.playing)schedule();
  }
  function changeView(target){
    if(motion.matches){
      transition=null;state.tilt=target;state.azimuth=0;syncControls();render();return;
    }
    transition={tilt:state.tilt,azimuth:((state.azimuth+180)%360+360)%360-180,target};
    schedule();
  }
  $('top').onclick=()=>changeView(90);
  $('angled').onclick=()=>changeView(clamp(options.tilt ?? 42,15,90));
  $('previous').onclick=()=>select(state.step-1);
  $('next').onclick=()=>select(state.step+1);
  $('play').onclick=()=>{
    if(state.playing){state.playing=false;last=0;syncControls();return;}
    if(state.progress===12)select(0);
    state.playing=true;last=0;syncControls();schedule();
  };
  $('path').onclick=()=>{state.showPath=!state.showPath;syncControls();render();};
  for(const key of ['tilt','depth'])$(key).oninput=()=>{
    transition=null;state[key]=Number($(key).value);syncControls();render();
  };

  function inside(x,y,polygon){
    let hit=false;
    for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
      const [a,b]=polygon[i],[c,d]=polygon[j];
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit;
    }
    return hit;
  }
  listen(canvas,'pointerdown',event=>{
    if(gesture||event.button!==0)return;
    const [x,y]=pt(canvas,event);
    gesture={id:event.pointerId,x,y,azimuth:state.azimuth,tilt:state.tilt,moved:false};
    canvas.setPointerCapture(event.pointerId);
  });
  listen(canvas,'pointermove',event=>{
    if(gesture?.id!==event.pointerId)return;
    const [x,y]=pt(canvas,event),dx=x-gesture.x,dy=y-gesture.y;
    if(!gesture.moved&&Math.hypot(dx,dy)<6)return;
    gesture.moved=true;transition=null;state.playing=false;last=0;
    state.azimuth=gesture.azimuth+dx/scale*.65;
    if(event.pointerType!=='touch')state.tilt=clamp(gesture.tilt+dy/scale*.45,15,90);
    syncControls();render();
  });
  listen(canvas,'pointerup',event=>{
    if(gesture?.id!==event.pointerId)return;
    const [x,y]=pt(canvas,event);
    if(!gesture.moved&&Math.hypot(x-gesture.x,y-gesture.y)<6){
      const hit=visible.findLast(({polygon})=>inside(x/scale,y/scale,polygon));
      if(hit)select(hit.step);
    }
    gesture=null;
  });
  for(const event of ['pointercancel','lostpointercapture'])listen(canvas,event,()=>{gesture=null;});
  const observer=new ResizeObserver(render);observer.observe(canvas);
  cleanup(()=>{observer.disconnect();cancelAnimationFrame(frame);});
  watchDraw(render);
  updateCard();syncControls();
  return {...api(),state};
};
