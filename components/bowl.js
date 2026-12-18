// Surface renderer shared by the wheel and the standalone bowl.
function bowlView(target, options, onPick, onStep) {
  const {$,root,api,watchDraw,listen,cleanup}=mount(target,[
    '<div class="row"><button id="top">Top view</button><button id="angled">3D view</button>',
    '<button id="play">Play the path</button></div>',
    '<div class="sliders bowl-sliders">',
    '<label>Tilt <input id="tilt" type="range" min="15" max="90" step="1"><output id="tiltValue"></output></label>',
    '<label>Depth <input id="depth" type="range" min="40" max="260" step="1"><output id="depthValue"></output></label></div>',
    '<canvas id="bowl" width="340" height="400" role="img"></canvas>',
  ].join(''));
  root.classList.add('lab-bowl');
  const canvas=$('bowl'),ctx=canvas.getContext('2d');
  canvas.setAttribute('aria-label',options.label || 'Lesson bowl. Use Previous and Next step to select a cell.');
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  const initialTilt=clamp(options.tilt ?? 42,15,90);
  const state={tilt:initialTilt,depth:clamp(options.depth ?? 190,40,260),azimuth:options.azimuth ?? 0,
    progress:0,playing:false};
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const rad=Math.PI/180;
  const visible=[];
  let model,mesh=[],scale=1,frame=0,last=0,transition=null,gesture=null;

  function makeMesh(cells){
    return cells.flatMap(cell=>{
      const patches=[];
      const radialCount=4,angularCount=Math.max(4,Math.ceil((cell.to-cell.from)/6));
      for(let i=0;i<radialCount;i++)for(let j=0;j<angularCount;j++){
        const lo=cell.lo+(cell.hi-cell.lo)*i/radialCount,hi=cell.lo+(cell.hi-cell.lo)*(i+1)/radialCount;
        const from=cell.from+(cell.to-cell.from)*j/angularCount,to=cell.from+(cell.to-cell.from)*(j+1)/angularCount;
        patches.push({cell,r:(lo+hi)/2,t:(from+to)/2,corners:[[lo,from],[hi,from],[hi,to],[lo,to]]});
      }
      return patches;
    });
  }

  function projection() {
    const top=state.tilt===90, sine=Math.sin(state.tilt*rad),cosine=top?0:Math.cos(state.tilt*rad);
    const mid=170+30*clamp((90-state.tilt)/48,0,1);
    const project=(r,t)=>{
      const angle=(t+state.azimuth)*rad,z=-state.depth*(1-(r/model.outer)**2);
      return [170+r*Math.sin(angle),mid-(r*Math.cos(angle)*sine+(z+state.depth/2)*cosine)];
    };
    const facing=(r,t)=>2*state.depth*r/model.outer**2*Math.cos((t+state.azimuth)*rad)*cosine+sine>0;
    return {project,facing};
  }

  function routePoint(progress,project){
    const route=model.route;
    if(route.length===1)return project(...route[0].point);
    const i=Math.min(route.length-2,Math.floor(progress)),f=progress-i;
    const [[r0,a0],[r1,a1]]=[route[i].point,route[i+1].point];
    // Interpolate on the bowl in polar coordinates. The final descent keeps its angle.
    const turn=r1===0?0:((a1-a0+540)%360)-180;
    return project(r0+(r1-r0)*f,a0+turn*f);
  }

  function render() {
    const width=canvas.clientWidth;
    if(!model||!width)return;
    const ratio=devicePixelRatio || 1, height=state.tilt===90?340:400;
    scale=width/340;
    const pixelWidth=Math.round(width*ratio),pixelHeight=Math.round(width*height/340*ratio);
    if(canvas.width!==pixelWidth||canvas.height!==pixelHeight){
      canvas.style.aspectRatio='340 / '+height;
      canvas.width=pixelWidth;canvas.height=pixelHeight;
    }
    ctx.setTransform(pixelWidth/340,0,0,pixelHeight/height,0,0);
    ctx.clearRect(0,0,340,height);
    const {project,facing}=projection(),ink=col('ink'),panel=col('pn');
    const wall=[];
    visible.length=0;
    const colors=new Map(model.cells.map(cell=>[cell.id,cell.color
      ?model.selected===cell.id?col(cell.color):'color-mix(in srgb, '+col(cell.color)+' '+(cell.half?15:32)+'%, '+col('bg')+')'
      :model.selected===cell.id?ink:panel]));
    function paintPatch({cell,polygon}){
      ctx.beginPath();ctx.moveTo(...polygon[0]);
      for(const point of polygon.slice(1))ctx.lineTo(...point);
      ctx.closePath();
      ctx.fillStyle=ctx.strokeStyle=colors.get(cell.id);
      ctx.lineWidth=.65;ctx.fill();ctx.stroke();
    }
    for(const patch of mesh){
      const projected={cell:patch.cell,polygon:patch.corners.map(([r,t])=>project(r,t))};
      (facing(patch.r,patch.t)?visible:wall).push(projected);
    }
    visible.forEach(paintPatch);
    function border(points,color){
      ctx.strokeStyle=color;ctx.lineWidth=1;ctx.beginPath();
      let active=false;
      for(const [r,t] of points){
        if(!facing(r,t)){active=false;continue;}
        const p=project(r,t);if(active)ctx.lineTo(...p);else ctx.moveTo(...p);
        active=true;
      }
      ctx.stroke();
    }
    const text=(label,x,y,color,size=13)=>{
      ctx.fillStyle=color;ctx.font='500 '+size+'px system-ui, sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,x,y);
    };
    for(const cell of model.cells){
      const {lo,hi,from,to}=cell,color=cell.color?col(cell.color):col('tk');
      const divisions=Math.ceil((to-from)/3);
      const arc=r=>Array.from({length:divisions+1},(_,i)=>[r,from+(to-from)*i/divisions]);
      if(lo)border(arc(lo),color);
      border(arc(hi),color);
      if(to-from<360)for(const angle of [from,to])border(Array.from({length:17},(_,i)=>[lo+(hi-lo)*i/16,angle]),color);
      const [x,y]=project(...cell.point);
      const selected=model.selected===cell.id;
      const labelColor=selected?(cell.color?cell.onColor:panel):ink;
      if(cell.small&&model.showPath)continue;
      text(cell.small?(cell.number ?? cell.title):cell.title,x,y+(cell.subtitle&&!cell.small?-2:4),labelColor);
      if(cell.subtitle&&!cell.small)text(cell.subtitle,x,y+14,labelColor,11);
    }
    if(model.showPath&&model.route.length){
      const count=(model.route.length-1)*20;
      const points=Array.from({length:count+1},(_,i)=>routePoint(i/20,project));
      line(ctx,points,ink,1.35);
      if(count){
        const [x,y]=routePoint(.5,project),[ax,ay]=routePoint(.49,project),[bx,by]=routePoint(.51,project);
        const angle=Math.atan2(by-ay,bx-ax),head=6;
        ctx.fillStyle=ink;ctx.beginPath();ctx.moveTo(x,y);
        ctx.lineTo(x-head*Math.cos(angle-.47),y-head*Math.sin(angle-.47));
        ctx.lineTo(x-head*Math.cos(angle+.47),y-head*Math.sin(angle+.47));
        ctx.closePath();ctx.fill();
      }
      dot(ctx,...points[0],ink,5);
      for(const [i,stop] of model.route.entries()){
        if(stop.id==='centre'){dot(ctx,...project(...stop.point),ink,3.5);continue;}
        const [x,y]=project(...stop.point),px=stop.small?x:x+9,py=stop.small?y:y-13;
        dot(ctx,px,py,ink,7);text(String(i+1),px,py+.5,col('bg'),10);
      }
    }
    ctx.save();ctx.globalAlpha=.16;wall.forEach(paintPatch);ctx.restore();
    if(model.showPath&&model.route.length&&(state.playing||state.progress%1!==0)){
      const [x,y]=routePoint(motion.matches?Math.floor(state.progress):state.progress,project);
      ctx.strokeStyle=ink;ctx.lineWidth=1.7;ctx.beginPath();ctx.arc(x,y,11,0,2*Math.PI);ctx.stroke();
    }
  }

  function controls(){
    $('play').textContent=state.playing?'Pause':'Play the path';
    $('play').setAttribute('aria-pressed',String(state.playing));
    $('play').disabled=!model?.route.length;
    for(const key of ['tilt','depth']){
      const value=Math.round(state[key]);
      $(key).value=value;$(key+'Value').textContent=value+(key==='tilt'?'°':'');
    }
  }
  function pause(){
    state.playing=false;last=0;controls();
    if(!transition){cancelAnimationFrame(frame);frame=0;}
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(tick);}
  function tick(now){
    frame=0;
    if(transition){
      transition.start ??= now;
      const fraction=clamp((now-transition.start)/600,0,1),ease=fraction*fraction*(3-2*fraction);
      state.tilt=transition.tilt+(transition.target-transition.tilt)*ease;
      state.azimuth=transition.azimuth*(1-ease);
      if(fraction===1)transition=null;
      controls();
    }
    if(state.playing){
      const end=model.route.length-1;
      const previous=Math.floor(state.progress);
      state.progress=clamp(state.progress+(last?Math.min(now-last,100)/1100:0),0,end);
      const index=Math.floor(state.progress);
      if(index!==previous)onStep(model.route[index].id);
      if(state.progress===end)pause();
    }
    render();
    last=state.playing?now:0;
    if(transition||state.playing)schedule();
  }
  function changeView(target){
    if(motion.matches){
      transition=null;state.tilt=target;state.azimuth=0;controls();render();return;
    }
    transition={tilt:state.tilt,azimuth:((state.azimuth+180)%360+360)%360-180,target};
    schedule();
  }
  $('top').onclick=()=>changeView(90);
  $('angled').onclick=()=>changeView(initialTilt===90?42:initialTilt);
  $('play').onclick=()=>{
    if(state.playing){pause();render();return;}
    const route=model.route;
    if(!route.length)return;
    if(state.progress>=route.length-1)state.progress=0;
    state.playing=true;last=0;
    const id=route[Math.floor(state.progress)].id;
    if(model.selected!==id)onStep(id);
    controls();schedule();
  };
  for(const key of ['tilt','depth'])$(key).oninput=()=>{
    transition=null;state[key]=Number($(key).value);controls();render();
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
    gesture.moved=true;transition=null;pause();
    state.azimuth=gesture.azimuth+dx/scale*.65;
    if(event.pointerType!=='touch')state.tilt=clamp(gesture.tilt+dy/scale*.45,15,90);
    controls();render();
  });
  listen(canvas,'pointerup',event=>{
    if(gesture?.id!==event.pointerId)return;
    const [x,y]=pt(canvas,event);
    if(!gesture.moved&&Math.hypot(x-gesture.x,y-gesture.y)<6){
      const hit=visible.findLast(({polygon})=>inside(x/scale,y/scale,polygon));
      if(hit){pause();onPick(hit.cell.id);}
    }
    gesture=null;
  });
  for(const event of ['pointercancel','lostpointercapture'])listen(canvas,event,()=>{gesture=null;});
  const observer=new ResizeObserver(render);observer.observe(canvas);
  cleanup(()=>{observer.disconnect();cancelAnimationFrame(frame);});
  watchDraw(render);
  controls();
  return {...api(),state,pause,setModel(next){
    const geometry=JSON.stringify(next.cells.map(({id,lo,hi,from,to})=>[id,lo,hi,from,to]));
    if(model?.geometry!==geometry)mesh=makeMesh(next.cells);
    // The cached polygons retain their cell references, so resolve fresh labels and colors by id.
    const current=new Map(next.cells.map(cell=>[cell.id,cell]));
    mesh.forEach(patch=>{patch.cell=current.get(patch.cell.id);});
    if(!state.playing&&(next.selected!==model?.selected||next.route.map(stop=>stop.id).join()!==model?.route.map(stop=>stop.id).join())){
      const index=next.route.findIndex(({id})=>id===next.selected);
      state.progress=index>=0?index:0;
    }
    model={...next,geometry};controls();render();
  }};
}
Lab.bowl = (target, options = {}) => {
  const quadrants=options.quadrants || ['Why?','What?','How?','What if?'];
  const rings=(options.rings || ['Feel it','Say it','Use it']).map((name,ring)=>({
    name,sectors:quadrants.map((quarter,index)=>{
      const card=options.cells?.[ring]?.[index];
      return {name:quarter,short:name,text:typeof card==='string'?card:card?.text,cardTitle:card?.title};
    }),
  }));
  return Lab.wheel(target,{...options,rings,path:'spiral',split:false,view:'3d',
    centre:options.core || {title:'Core',text:''},centerLabel:options.coreLabel});
};
