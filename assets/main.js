
document.addEventListener('DOMContentLoaded',function(){
  // mobile menu
  var mb=document.querySelector('.menu-btn'),nav=document.querySelector('nav.main');
  if(mb&&nav){mb.addEventListener('click',function(){nav.classList.toggle('open');});}
  // feed filter
  var filter=document.querySelector('.feed-filter');
  if(filter){
    filter.addEventListener('click',function(e){
      var b=e.target.closest('button'); if(!b)return;
      var type=b.getAttribute('data-type'),year=b.getAttribute('data-year');
      filter.querySelectorAll('button').forEach(function(x){x.classList.remove('active');});
      b.classList.add('active');
      document.querySelectorAll('.feed-item').forEach(function(item){
        var okType=(!type||item.getAttribute('data-type')===type);
        var okYear=(!year||item.getAttribute('data-year')===year);
        item.style.display=(okType&&okYear)?'':'none';
      });
    });
  }
  // gallery lightbox
  var lb=document.getElementById('lightbox');
  if(lb){
    var imgs=Array.prototype.slice.call(document.querySelectorAll('.gal-grid img'));
    var cur=0, cap=document.getElementById('lbcap');
    function open(i){cur=i;lb.querySelector('img').src=imgs[i].src;
      if(cap&&imgs[i].getAttribute('alt'))cap.textContent=imgs[i].getAttribute('alt');
      lb.classList.add('open');}
    imgs.forEach(function(im,idx){im.addEventListener('click',function(){open(idx);});});
    lb.querySelector('.lb-close').addEventListener('click',function(){lb.classList.remove('open');});
    lb.querySelector('.lb-next').addEventListener('click',function(){open((cur+1)%imgs.length);});
    lb.querySelector('.lb-prev').addEventListener('click',function(){open((cur-1+imgs.length)%imgs.length);});
    lb.addEventListener('click',function(e){if(e.target===lb)lb.classList.remove('open');});
  }
  // back to top
  var bt=document.querySelector('.backtop');
  if(bt){window.addEventListener('scroll',function(){bt.classList.toggle('show',window.scrollY>400);});
    bt.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});}

  // hero live animation: the original hero image, animated live.
  // Slow zoom drift + topographic slice ripple + moving light sweep + grain,
  // with pointer parallax. Vanilla canvas 2D, ~30fps, pauses offscreen/hidden.
  var hero=document.querySelector('.hero'),cv=document.getElementById('heroCanvas');
  if(hero&&cv&&cv.getContext){
    var ctx=cv.getContext('2d');
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var state={frames:0,t:0,imgLoaded:false};
    window.__heroAnim=state;
    document.documentElement.setAttribute('data-hero-anim','loading');
    var DPR=Math.min(window.devicePixelRatio||1,1.5),W=0,H=0,px=0,py=0,tx=0,ty=0;
    var grainC=document.createElement('canvas');grainC.width=grainC.height=96;
    (function(){var g=grainC.getContext('2d'),d=g.createImageData(96,96);
      for(var i=0;i<d.data.length;i+=4){var v=90+Math.random()*150;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255;}
      g.putImageData(d,0,0);})();
    var grainPat=null;
    function size(){var r=hero.getBoundingClientRect();
      W=Math.max(1,Math.round(r.width*DPR));H=Math.max(1,Math.round(r.height*DPR));
      cv.width=W;cv.height=H;}
    size();
    window.addEventListener('resize',function(){size();if(reduce&&state.imgLoaded)draw(2000);});
    hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect();
      tx=((e.clientX-r.left)/r.width-0.5)*26*DPR;ty=((e.clientY-r.top)/r.height-0.5)*16*DPR;});
    hero.addEventListener('pointerleave',function(){tx=0;ty=0;});
    function draw(t){
      if(!state.imgLoaded)return;
      px+=(tx-px)*0.06;py+=(ty-py)*0.06;
      var zoom=1.06+0.05*Math.sin(t*0.00006);
      var ir=img.width/img.height,cr=W/H,dw,dh;
      if(ir>cr){dh=H*zoom;dw=dh*ir;}else{dw=W*zoom;dh=dw/ir;}
      var ox=(W-dw)/2+px,oy=(H-dh)/2+py;
      ctx.clearRect(0,0,W,H);
      var slice=Math.max(2,Math.round(3*DPR));
      for(var y=0;y<H;y+=slice){
        var off=Math.sin(y*0.006/DPR+t*0.0011)*(7*DPR)+Math.sin(y*0.017/DPR-t*0.0007)*(3.5*DPR);
        var sy=(y-oy)/dh*img.height,sh=slice/dh*img.height;
        ctx.drawImage(img,0,sy,img.width,sh,ox+off,y,dw,slice+1);
      }
      var sweep=((t*0.02)%(W*2.2))-W*0.6;
      var g=ctx.createLinearGradient(sweep-260*DPR,0,sweep+260*DPR,H*0.4);
      g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(0.5,'rgba(255,255,255,0.10)');g.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      if(!grainPat)grainPat=ctx.createPattern(grainC,'repeat');
      ctx.save();ctx.globalAlpha=0.05;ctx.translate((t*0.03)%96,(t*0.021)%96);
      ctx.fillStyle=grainPat;ctx.fillRect(-96,-96,W+192,H+192);ctx.restore();
      state.frames++;state.t=t;
      document.documentElement.setAttribute('data-hero-frames',String(state.frames));
    }
    var running=true,last=0;
    function loop(t){if(!running||reduce)return;if(t-last>33){last=t;draw(t);}requestAnimationFrame(loop);}
    var img=new Image();
    img.onload=function(){
      state.imgLoaded=true;
      if(reduce){draw(2000);document.documentElement.setAttribute('data-hero-anim','static');}
      else{document.documentElement.setAttribute('data-hero-anim','on');requestAnimationFrame(loop);}
    };
    img.onerror=function(){document.documentElement.setAttribute('data-hero-anim','img-failed');};
    img.src=cv.getAttribute('data-src')||'assets/img/hero-home.png';
    document.addEventListener('visibilitychange',function(){
      if(document.hidden){running=false;}
      else if(!reduce){running=true;requestAnimationFrame(loop);}
    });
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(en){
        running=en[0].isIntersecting&&!document.hidden&&!reduce;
        if(running)requestAnimationFrame(loop);
      },{threshold:0.02}).observe(hero);
    }
  }
});
