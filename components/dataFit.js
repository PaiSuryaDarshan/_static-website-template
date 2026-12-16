Lab.dataFit = (target, options = {}) => {
  const {root, $, S, C, slider, api, cleanup, listen, redraw} = mount(target, "<div class=\"demo\"><div class=\"stage\"><canvas id=\"da\" height=\"320\"></canvas></div>\n<div><textarea id=\"dat\" aria-label=\"Data\">300, 0.31\n350, 0.42\n400, 0.55\n450, 0.61\n500, 0.78\n550, 0.83\n600, 0.97</textarea><div class=\"out\" id=\"dao\"></div></div></div>");
if(options.data !== undefined)$('dat').value=Array.isArray(options.data)?options.data.map(pair=>pair.join(', ')).join('\n'):options.data;
const da=C('da',o=>{const pts=$('dat').value.split(/\n/).map(l=>l.split(/[,\s\t]+/).filter(Boolean).map(Number)).filter(p=>p.length>=2&&p.every(isFinite));
  if(pts.length<2){$('dao').textContent='Need at least two x, y lines.';return}const n=pts.length,mx=pts.reduce((s,p)=>s+p[0],0)/n,my=pts.reduce((s,p)=>s+p[1],0)/n;
  const sxy=pts.reduce((s,p)=>s+(p[0]-mx)*(p[1]-my),0),sxx=pts.reduce((s,p)=>s+(p[0]-mx)**2,0),m=sxy/sxx,b=my-m*mx,ssr=pts.reduce((s,p)=>s+(p[1]-(m*p[0]+b))**2,0),sst=pts.reduce((s,p)=>s+(p[1]-my)**2,0);
  if(!sxx){$('dao').textContent='Use at least two distinct x values.';return}
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),xr=[Math.min(...xs),Math.max(...xs)],yr=[Math.min(...ys),Math.max(...ys)],px=(xr[1]-xr[0])*.08||1,py=(yr[1]-yr[0])*.12||1;
  const{ctx,W,H}=o,X=x=>(x-xr[0]+px)/(xr[1]-xr[0]+2*px)*W,Y=y=>H-(y-yr[0]+py)/(yr[1]-yr[0]+2*py)*H;
  curve(o,x=>m*x+b,X,Y,xr[0]-px,xr[1]+px,col('c1'),2.5);pts.forEach(([x,y])=>{ctx.strokeStyle=col('c2');ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(X(x),Y(y));ctx.lineTo(X(x),Y(m*x+b));ctx.stroke();ctx.fillStyle=col('ink');ctx.beginPath();ctx.arc(X(x),Y(y),4,0,7);ctx.fill()});
  $('dao').textContent=`y = ${m.toPrecision(4)} x + ${b.toPrecision(4)}   R² = ${(sst ? (1-ssr/sst).toFixed(4) : 'undefined for constant y')}   n = ${n}`});
$('dat').addEventListener('input',()=>da.draw());
  return api();
};
