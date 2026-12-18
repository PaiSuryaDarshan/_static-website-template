Lab.wheel = (target, config = {}) => {
  if (!config.rings) return Lab.wheel.fourmat(target, config);
  const {root,$,api,listen,watchDraw,cleanup}=mount(target,
    '<div class="row"><button id="split">Split L/R</button><button id="path">Path</button><button id="view" type="button">2D / 3D</button><button id="previous" type="button">Previous</button><button id="next" type="button">Next step</button></div><p id="description" class="wheel-meta"></p><div class="row" id="scenes" role="group" aria-label="Scene"></div><p class="wheel-scene" id="scene"></p><div class="wheel-key" id="legend"></div><div id="bowl-view" hidden></div><svg id="wheel" viewBox="0 0 340 340" role="group" aria-label="Lesson wheel"></svg><div class="wheel-card" aria-live="polite"><p class="wheel-meta" id="step"></p><h3 id="title"></h3><p id="text"></p><div id="example" hidden><div class="row" id="tracks" role="group" aria-label="Examples"></div><p class="wheel-meta" id="context"></p><div id="exampleText"></div></div></div>');
  root.classList.add('lab-wheel');
  const {rings,tracks=[],steps,centre,path=null,name='Wheel'}=config;
  const state={split:config.split ?? true,showPath:config.showPath ?? !!path,track:config.track ?? 0,
    view:config.view==='3d'?'3d':'2d',selected:null,open:null,order:[]};
  const svg=$('wheel');
  let bowl;
  cleanup(()=>bowl?.destroy());
  const namespace='http://www.w3.org/2000/svg', markerId='wheel-arrow-'+(++serial);
  const center=170, inner=34, outer=165;
  const rgb=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  const point=(radius,angle)=>{
    const radians=angle*Math.PI/180;
    return [center+radius*Math.sin(radians),center-radius*Math.cos(radians)];
  };
  const xy=point=>point.map(value=>value.toFixed(2)).join(',');
  const item=(tag,attributes={},text)=>{
    const el=document.createElementNS(namespace,tag);
    for(const [key,value] of Object.entries(attributes))el.setAttribute(key,value);
    if(text!==undefined)el.textContent=text;
    return el;
  };
  function arc(lo,hi,from,to){
    const edge=(r,a,b,sweep)=>{
      const mid=(a+b)/2;
      return [mid,b].map(angle=>'A'+r+' '+r+' 0 0 '+sweep+' '+xy(point(r,angle))).join('');
    };
    return 'M'+xy(point(lo,from))+'L'+xy(point(hi,from))+edge(hi,from,to,1)+
      'L'+xy(point(lo,to))+edge(lo,to,from,0)+'Z';
  }
  const splits=(ring,sector)=>sector.halves?.length===2&&(state.split===true||(state.split==='outer'&&ring===0));
  const groups=rings.flatMap((ring,ri)=>ring.sectors.map((sector,si)=>({ring,ri,sector,si,id:ri+'-'+si})));
  const byId=new Map(groups.map(group=>[group.id,group]));
  const lookup=id=>{
    const [ri,si,hi]=id.split('-').map(Number);
    const group=byId.get(ri+'-'+si);
    return {group,hi,entry:Number.isInteger(hi)?group.sector.halves[hi]:group.sector};
  };
  function pathOrder(){
    let ordered=[...groups];
    const dive=(a,b)=>a.si-b.si||a.ri-b.ri;
    if(path==='dive')ordered.sort(dive);
    if(path==='warm')ordered=[...ordered.filter(group=>group.ri===0),...ordered.filter(group=>group.ri>0).sort(dive)];
    const ids=ordered.flatMap(({ri,sector,id})=>splits(ri,sector)?[id+'-0',id+'-1']:[id]);
    if(steps?.length){
      const names=ids.map(id=>lookup(id));
      const ranks=names.map(({entry,group})=>{
        const index=steps.indexOf(entry.name);
        if(index>=0)return index;
        const halfRanks=group.sector.halves?.map(half=>steps.indexOf(half.name)).filter(rank=>rank>=0);
        return halfRanks?.length?Math.min(...halfRanks):Infinity;
      });
      return ids.map((id,i)=>({id,rank:ranks[i]})).sort((a,b)=>a.rank-b.rank).map(({id})=>id);
    }
    return ids;
  }
  function contrast(color) {
    rgb.fillStyle=color;
    rgb.fillRect(0,0,1,1);
    const channels=rgb.getImageData(0,0,1,1).data;
    const linear=byte=>{const c=byte/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;};
    const luminance=.2126*linear(channels[0])+.7152*linear(channels[1])+.0722*linear(channels[2]);
    return luminance>.179?'#000':'#fff';
  }
  function draw(focusId) {
    if (!focusId && svg.contains(document.activeElement)) focusId=document.activeElement.dataset.id;
    state.order=pathOrder();
    const numbers=new Map(state.order.map((id,i)=>[id,i+1]));
    const locations=new Map(),polar=new Map(),bowlCells=[];
    const palette=Array.from({length:4},(_,i)=>contrast(col('c'+(i+1))));
    const nodes=[];
    const defs=item('defs'),marker=item('marker',{id:markerId,viewBox:'0 0 10 10',refX:5,refY:5,markerWidth:7,markerHeight:7,orient:'auto'});
    marker.append(item('path',{d:'M0,0L10,5L0,10Z',fill:'var(--ink)'}));defs.append(marker);nodes.push(defs);
    const weights=Array.from({length:rings.length},(_,i)=>1+.045*(rings.length-1-i));
    const sum=weights.reduce((a,b)=>a+b,0);
    const edges=[outer];
    weights.forEach(weight=>edges.push(edges.at(-1)-weight/sum*(outer-inner)));
    function cell(group, id, from, to, label, title, subtitle, half) {
      const {ri,si}=group,lo=edges[ri+1],hi=edges[ri],middle=point((lo+hi)/2,(from+to)/2);
      const g=item('g',{class:'wheel-cell'+(half?' wheel-half':''),'data-id':id,role:'button',tabindex:'0','aria-label':label,'aria-pressed':String(state.selected===id)});
      const color=si%4;
      g.style.setProperty('--wheel-accent','var(--c'+(color+1)+')');
      g.style.setProperty('--wheel-on-accent',palette[color]);
      g.append(item('path',{d:arc(lo,hi,from,to)}));
      const small=half&&ri>0;
      const number=numbers.get(id);
      bowlCells.push({id,lo,hi,from,to,title,subtitle,half,small,number,
        point:[(lo+hi)/2,(from+to)/2],color:'c'+(color+1),onColor:palette[color]});
      if(!small||!state.showPath){
        g.append(item('text',{x:middle[0],y:middle[1]+(subtitle&&!small?-2:4)},small?(number ?? title):title));
        if(subtitle&&!small)g.append(item('text',{class:'wheel-small',x:middle[0],y:middle[1]+14},subtitle));
      }
      nodes.push(g);
    }
    for(const group of groups){
      const {ring,ri,sector,si,id}=group,span=360/ring.sectors.length,from=si*span,mid=from+span/2,to=from+span;
      const r=(edges[ri]+edges[ri+1])/2;
      locations.set(id,point(r,mid));
      polar.set(id,[r,mid]);
      if(splits(ri,sector))sector.halves.forEach((half,hi)=>{
        const angle=from+span*(hi+.5)/2,key=id+'-'+hi;
        locations.set(key,point(r,angle));polar.set(key,[r,angle]);
      });
      if(splits(ri,sector)&&state.open===id){
        sector.halves.forEach((entry,hi)=>cell(group,id+'-'+hi,hi?mid:from,hi?to:mid,
          (entry.mode==='L'?'Left':'Right')+' half, '+entry.name,entry.mode,entry.name,true));
      }else cell(group,id,from,to,sector.name+' '+(sector.short || ''),sector.name,sector.short,false);
    }
    const centerLabel=config.centerLabel || (centre?'Core':name);
    const core=item('g',{class:'wheel-centre','data-id':'centre',role:'button',tabindex:'0','aria-label':'Centre','aria-pressed':String(state.selected==='centre')});
    core.append(item('circle',{cx:center,cy:center,r:inner-2}),item('text',{x:center,y:center+4},centerLabel));
    nodes.push(core);
    bowlCells.push({id:'centre',lo:0,hi:inner-2,from:0,to:360,title:centerLabel,point:[0,0]});
    if(state.showPath&&path){
      const route=state.order.map(id=>locations.get(id));
      if(centre&&path!=='clockwise')route.push([center,center]);
      const overlay=item('g',{class:'wheel-route','aria-hidden':'true'});
      for(let i=1;i<route.length;i++){
        const a=route[i-1],b=route[i],mid=a.map((v,j)=>(v+b[j])/2);
        const attrs={d:'M'+xy(a)+'L'+xy(mid)+'L'+xy(b),'data-segment':i};
        // A midpoint vertex places the single arrow halfway along the first segment.
        if(i===1)attrs['marker-mid']='url(#'+markerId+')';
        overlay.append(item('path',attrs));
      }
      if(route.length)overlay.append(item('circle',{class:'wheel-start',cx:route[0][0],cy:route[0][1],r:5}));
      state.order.forEach((id,i)=>{
        const [x,y]=locations.get(id),small=id.split('-').length===3&&lookup(id).group.ri>0;
        const px=small?x:x+9,py=small?y:y-13;
        overlay.append(item('circle',{cx:px,cy:py,r:7}),item('text',{x:px,y:py+3.5},i+1));
      });
      nodes.push(overlay);
    }
    svg.replaceChildren(...nodes);
    if(state.view==='3d'){
      bowl ??= bowlView($('bowl-view'),config,choose,id=>choose(id,true));
      const route=state.order.map(id=>({id,point:polar.get(id),small:id.split('-').length===3&&lookup(id).group.ri>0}));
      if(centre&&path!=='clockwise')route.push({id:'centre',point:[0,0]});
      bowl.setModel({outer,cells:bowlCells,route:path?route:[],showPath:state.showPath,selected:state.selected});
    }
    const index=state.order.indexOf(state.selected);
    $('previous').disabled=!state.selected||(index===0);
    $('next').disabled=state.selected==='centre';
    if(focusId&&state.view==='2d')svg.querySelector('[data-id="'+focusId+'"]')?.focus({preventScroll:true});
  }
  const putMath=(element,text='')=>{
    element.replaceChildren();
    const chunks=text.split(/(\$\$[\s\S]+?\$\$|\\\([\s\S]+?\\\))/);
    for(const chunk of chunks){
      if(!chunk.startsWith('$$')&&!chunk.startsWith('\\(')){element.append(chunk);continue;}
      const math=document.createElement(chunk.startsWith('$$')?'div':'span');
      math.textContent=chunk;
      if(window.katex)Lab.equation(math,chunk.slice(2,-2),chunk.startsWith('$$'));
      element.append(math);
    }
  };
  function sync(){
    const track=tracks[state.track];
    $('scene').hidden=!track?.scene;
    $('scene').textContent=track?.scene?'Scene: '+track.scene:'';
    for(const id of ['tracks','scenes'])Array.from($(id).children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===state.track)));
    $('example').hidden=true;
    let meta='Start here',title='Tap the wheel',text=config.intro || 'Follow the numbered path from the dot.';
    if(state.selected==='centre'){
      meta='The core';title=centre?.title || name;text=typeof centre?.text==='function'?centre.text(track):centre?.text || config.intro || '';
    }else if(state.selected){
      const {group,hi,entry}=lookup(state.selected);
      const {ring,ri,sector}=group;
      const level=rings.length>1?' · '+ring.name:'';
      const number=state.order.indexOf(state.selected)+1;
      meta=number?'Step '+number+' of '+state.order.length:'Open quarter'+level+'. Now tap L or R.';
      if(number)meta+=(Number.isInteger(hi)?' · '+sector.name+' · '+(entry.mode==='L'?'Left':'Right')+' half':'')+level;
      title=entry.cardTitle ?? (Number.isInteger(hi)?entry.name:[entry.name,entry.short].filter(Boolean).join(rings.length>1?' · ':' '));
      text=entry.text ?? ring.text ?? '';
      if(entry.examples?.length){
        $('example').hidden=false;
        $('context').textContent=track?.context || '';
        putMath($('exampleText'),entry.examples[state.track] ?? entry.examples[0]);
      }
    }
    $('step').textContent=meta;$('title').textContent=title;putMath($('text'),text);
  }
  function choose(id,playing=false){
    if(!playing)bowl?.pause();
    const quarter=id!=='centre'&&id.split('-').length===2;
    state.selected=id;
    if(quarter)state.open=id;
    else {
      state.track=0;
      if(id!=='centre')state.open=id.split('-').slice(0,2).join('-');
    }
    const focus=quarter&&splits(lookup(id).group.ri,lookup(id).group.sector)?id+'-0':id;
    draw(focus);sync();
  }
  for(const [i,track] of tracks.entries())for(const [id,label] of [['scenes',track.sceneButton],['tracks',track.button]]){
    if(!label)continue;
    const b=document.createElement('button');b.type='button';b.textContent=label;
    b.onclick=()=>{state.track=i;sync();};$(id).append(b);
  }
  rings[0].sectors.forEach((sector,i)=>{
    const legend=document.createElement('span'),swatch=document.createElement('i');
    swatch.style.background='var(--c'+(i%4+1)+')';
    legend.append(swatch,sector.name+' = palette colour '+(i%4+1));$('legend').append(legend);
  });
  function toggles(){
    $('split').textContent='Split L/R: '+(state.split===true?'all rings':state.split==='outer'?'outer ring only':'off');
    $('path').textContent='Path: '+(state.showPath?'shown':'hidden');
    $('path').setAttribute('aria-pressed',String(state.showPath));
    $('view').setAttribute('aria-pressed',String(state.view==='3d'));
    $('view').setAttribute('aria-label','2D / 3D. Current view '+state.view.toUpperCase());
    svg.toggleAttribute('hidden',state.view==='3d');
    if(state.view==='3d')svg.setAttribute('aria-hidden','true');
    else svg.removeAttribute('aria-hidden');
    $('bowl-view').hidden=state.view!=='3d';
  }
  $('split').onclick=()=>{bowl?.pause();state.split=state.split===true?'outer':state.split==='outer'?false:true;state.open=state.selected=null;toggles();draw();sync();};
  $('path').onclick=()=>{state.showPath=!state.showPath;toggles();draw();};
  $('view').onclick=()=>{
    bowl?.pause();
    state.view=state.view==='2d'?'3d':'2d';
    toggles();draw();
  };
  function stepBy(direction){
    const route=[...state.order,'centre'];
    const current=route.indexOf(state.selected);
    if(current<0&&state.selected&&state.selected!=='centre'){
      const first=route.indexOf(state.selected+'-0');
      if(first>=0){choose(route[Math.max(0,first+(direction<0?-1:0))]);return;}
    }
    const next=Math.max(0,Math.min(route.length-1,current+direction));
    if(route[next]!==state.selected)choose(route[next]);
  }
  $('previous').onclick=()=>stepBy(-1);
  $('next').onclick=()=>stepBy(1);
  $('path').hidden=!path;
  $('description').textContent=config.description || '';
  listen(svg,'click',event=>{const g=event.target.closest('[data-id]');if(g)choose(g.dataset.id);});
  listen(svg,'keydown',event=>{
    const g=event.target.closest('[data-id]');
    if(g&&(event.key==='Enter'||event.key===' ')){event.preventDefault();choose(g.dataset.id);}
  });
  toggles();sync();
  watchDraw(draw);
  return {...api(),state};
};
