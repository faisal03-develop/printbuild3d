(function(){
  var figs=document.querySelectorAll('.printviz');
  figs.forEach(function(fig){
    var svg=fig.querySelector('svg'),NS='http://www.w3.org/2000/svg';
    var g=svg.querySelector('.beads'),noz=svg.querySelector('.nozzle'),layerOut=fig.querySelector('.layer-n');
    var W0=70,W1=690,BASE=262,H=8.2,N=24;
    var shades=['#d9ccb4','#cfc1a6','#d4c7ad','#c8b99c'];
    // wall openings (door + window) and curved roofline
    function spans(i){
      var y=i/(N-1), s=[[W0,W1]];
      var t=(N-1-i)*H, R=96, r=34, a=W0, b=W1;
      if(t<R) b=W1-(R-Math.sqrt(R*R-(R-t)*(R-t)));
      if(t<r) a=W0+(r-Math.sqrt(r*r-(r-t)*(r-t)));
      s=[[a,b]];
      function cut(x0,x1){var r=[];s.forEach(function(p){if(x1<=p[0]||x0>=p[1])r.push(p);else{if(x0>p[0])r.push([p[0],x0]);if(x1<p[1])r.push([x1,p[1]]);}});s=r;}
      if(i<17)cut(318,392);                         // door
      if(i>=6&&i<15){cut(480,600);cut(150,236);}    // windows
      return s.filter(function(p){return p[1]-p[0]>8;});
    }
    var segs=[];
    for(var i=0;i<N;i++){
      var y=BASE-i*H, sp=spans(i), dir=i%2===0?1:-1;
      if(dir<0)sp=sp.slice().reverse();
      sp.forEach(function(p){
        var x0=dir>0?p[0]:p[1],x1=dir>0?p[1]:p[0],d='M'+x0+' '+y,st=8*dir;
        for(var x=x0+st;dir>0?x<x1:x>x1;x+=st){d+=' Q'+(x-st/2)+' '+(y+((x/st)%2?1.4:-1.4))+' '+x+' '+y;}
        d+=' L'+x1+' '+y;
        var path=document.createElementNS(NS,'path');
        path.setAttribute('d',d);path.setAttribute('class','bead');path.setAttribute('stroke',shades[i%4]);
        g.appendChild(path);
        var L=path.getTotalLength();path.style.strokeDasharray=L;path.style.strokeDashoffset=L;
        segs.push({p:path,L:L,layer:i});
      });
    }
    if(segs.length){var p0=segs[0].p.getPointAtLength(0);noz.setAttribute('transform','translate('+p0.x+' '+p0.y+')');}
    var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    function finish(){segs.forEach(function(s){s.p.style.strokeDashoffset=0});noz.style.opacity=0;if(layerOut)layerOut.textContent=N;}
    if(reduce){finish();return;}
    var SPEED=0.9,idx=0,done=0,last=null,running=false,hold=0;
    function reset(){segs.forEach(function(s){s.p.style.strokeDashoffset=s.L});idx=0;done=0;noz.style.opacity=1;g.style.opacity=1;}
    function frame(t){
      if(!running){last=null;return;}
      if(last===null)last=t;var dt=Math.min(40,t-last);last=t;
      if(idx>=segs.length){
        hold+=dt;noz.style.opacity=0;
        if(hold>2600){g.style.transition='opacity .8s';g.style.opacity=0;}
        if(hold>3600){g.style.transition='';hold=0;reset();}
        requestAnimationFrame(frame);return;
      }
      var s=segs[idx];done+=dt*SPEED;
      if(done>=s.L){s.p.style.strokeDashoffset=0;idx++;done=0;}
      else{s.p.style.strokeDashoffset=s.L-done;var pt=s.p.getPointAtLength(done);noz.setAttribute('transform','translate('+pt.x+' '+pt.y+')');}
      if(layerOut)layerOut.textContent=Math.min(N,s.layer+1);
      requestAnimationFrame(frame);
    }
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){es.forEach(function(e){var was=running;running=e.isIntersecting;if(running&&!was)requestAnimationFrame(frame);});},{threshold:.2}).observe(fig);
    }else{running=true;requestAnimationFrame(frame);}
  });
})();
