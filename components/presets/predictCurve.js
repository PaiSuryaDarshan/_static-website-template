Lab.reveal.predictCurve = Lab.presets.predictCurve = (target,{f=x=>x*Math.exp(-x/2),x=[0,10],y=[-.2,1]} = {}) =>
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
