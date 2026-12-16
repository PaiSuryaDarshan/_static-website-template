const field = (x,y,c=.25) => (x*x-1)**2+.5*y*y+c*x*y+.3*x;
const gradient = (x,y,c=.25) => [4*x*(x*x-1)+c*y+.3,y+c*x];
const derivative = f => (x,y) => {
  const h = .001;
  return [(f(x+h,y)-f(x-h,y))/(2*h),(f(x,y+h)-f(x,y-h))/(2*h)];
};
function axes(o,xr,yr){const{ctx,W,H}=o,X=x=>(x-xr[0])/(xr[1]-xr[0])*W,Y=y=>H-(y-yr[0])/(yr[1]-yr[0])*H;
  ctx.strokeStyle=col('tk');ctx.lineWidth=1;ctx.beginPath();if(xr[0]<0&&xr[1]>0){ctx.moveTo(X(0),0);ctx.lineTo(X(0),H)}if(yr[0]<0&&yr[1]>0){ctx.moveTo(0,Y(0));ctx.lineTo(W,Y(0))}ctx.stroke();return{X,Y,iX:p=>xr[0]+p/W*(xr[1]-xr[0]),iY:p=>yr[0]+(H-p)/H*(yr[1]-yr[0])}}
function curve(o,f,X,Y,x0,x1,c,w=2.5,dash){const{ctx}=o;ctx.strokeStyle=c;ctx.lineWidth=w;ctx.setLineDash(dash?[6,5]:[]);ctx.beginPath();let pen=false;for(let i=0;i<=300;i++){const x=x0+(x1-x0)*i/300,y=f(x);if(!isFinite(y)){pen=false;continue}pen?ctx.lineTo(X(x),Y(y)):ctx.moveTo(X(x),Y(y));pen=true}ctx.stroke();ctx.setLineDash([])}
function arrow(ctx,x0,y0,x1,y1,c,w=1.5){ctx.strokeStyle=ctx.fillStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();const a=Math.atan2(y1-y0,x1-x0),h=5+w*2;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x1-h*Math.cos(a-.45),y1-h*Math.sin(a-.45));ctx.lineTo(x1-h*Math.cos(a+.45),y1-h*Math.sin(a+.45));ctx.fill()}
