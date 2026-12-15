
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

  // newsletter signup: small email-format gate in front of the Buttondown
  // widget. A malformed address gets a visible error and no submit; a
  // well-formed address passes through to the widget, which is loaded here
  // and left untouched (it carries Buttondown's own confirmation, already-
  // subscribed and challenge UI). No fetch on the form endpoint.
  var EMAIL_RE=/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
  document.querySelectorAll('[data-news-form]').forEach(function(form){
    var input=form.querySelector('input[type="email"]');
    var err=form.querySelector('.formerror');
    var wrap=form.parentNode.querySelector('[data-bd-wrap]');
    if(!input||!err)return;
    function show(msg){err.textContent=msg;err.hidden=false;input.setAttribute('aria-invalid','true');input.focus();}
    function clear(){err.hidden=true;err.textContent='Enter a valid email address, like name@example.com.';input.removeAttribute('aria-invalid');}
    input.addEventListener('input',clear);
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var v=(input.value||'').replace(/^\s+|\s+$/g,'');
      if(!v){show('Enter your email address.');return;}
      if(!EMAIL_RE.test(v)){show('Enter a valid email address, like name@example.com.');return;}
      clear();
      if(!wrap)return;
      var hint=wrap.querySelector('[data-handoff]');
      var copied=false;
      try{
        if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(v);copied=true;}
      }catch(err2){copied=false;}
      if(hint){hint.textContent=copied?'Finish below: paste your address and press Subscribe.':'Finish below: enter your address and press Subscribe.';}
      var frame=wrap.querySelector('iframe');
      if(frame&&!frame.src&&frame.getAttribute('data-src')){frame.src=frame.getAttribute('data-src');}
      form.hidden=true;
      wrap.hidden=false;
    });
  });

  // hero animation: "echo study" over the original hero image.
  // The image stays visible and breathes slowly; generative topographic echo
  // contours emanate across it (elevation-line wobble, paper-white with an
  // ink-engraved companion stroke), a survey scan reads the terrain once per
  // cycle, and an IBM Plex Mono specimen readout with crop marks frames the
  // composition in the site's meta language. Vanilla canvas 2D at
  // requestAnimationFrame rate, pauses offscreen/hidden, and draws the static
  // image only under prefers-reduced-motion.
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
      for(var i=0;i<d.data.length;i+=4){var v=150+Math.random()*105;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255;}
      g.putImageData(d,0,0);})();
    var grainPat=null;
    var fontsReady=false;
    if(document.fonts&&document.fonts.load){
      document.fonts.load('11px "IBM Plex Mono"').then(function(){fontsReady=true;},function(){fontsReady=true;});
    }else{fontsReady=true;}
    function size(){var r=hero.getBoundingClientRect();
      W=Math.max(1,Math.round(r.width*DPR));H=Math.max(1,Math.round(r.height*DPR));
      cv.width=W;cv.height=H;}
    size();
    window.addEventListener('resize',function(){size();if(reduce&&state.imgLoaded)draw(2000);});
    hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect();
      tx=((e.clientX-r.left)/r.width-0.5)*22*DPR;ty=((e.clientY-r.top)/r.height-0.5)*13*DPR;});
    hero.addEventListener('pointerleave',function(){tx=0;ty=0;});
    // one echo contour: wobbling closed loop, wider than tall (terrain lines)
    function ringPath(c,cx,cy,r,phase){
      var N=64;
      c.beginPath();
      for(var i=0;i<=N;i++){
        var ang=i/N*Math.PI*2;
        var w=1+0.13*Math.sin(3*ang+phase)+0.075*Math.sin(5*ang-phase*1.31)+0.045*Math.sin(9*ang+phase*0.63);
        var x=cx+Math.cos(ang)*r*w*1.35,y=cy+Math.sin(ang)*r*w*0.85;
        if(i===0)c.moveTo(x,y);else c.lineTo(x,y);
      }
      c.closePath();
    }
    function cropMark(x,y,dx,dy,len){
      ctx.beginPath();
      ctx.moveTo(x,y+dy*len);ctx.lineTo(x,y);ctx.lineTo(x+dx*len,y);
      ctx.stroke();
    }
    function draw(t){
      if(!state.imgLoaded)return;
      px+=(tx-px)*0.05;py+=(ty-py)*0.05;
      // base: the original hero image, breathing slowly, always visible
      var zoom=1.03+0.015*Math.sin(t*0.00005);
      var ir=img.width/img.height,cr=W/H,dw,dh;
      if(ir>cr){dh=H*zoom;dw=dh*ir;}else{dw=W*zoom;dh=dw/ir;}
      ctx.clearRect(0,0,W,H);
      ctx.drawImage(img,(W-dw)/2+px,(H-dh)/2+py,dw,dh);
      if(!reduce){
        // echo contours emanating from a slow-drifting focal point
        var fx=W*(0.60+0.10*Math.sin(t*0.0000693))+px*2.2,
            fy=H*(0.54+0.10*Math.cos(t*0.0000431))+py*2.2;
        var RINGS=5,LIFE=9500,maxR=Math.max(W,H)*0.62;
        for(var k=0;k<RINGS;k++){
          var g=((t+k*LIFE/RINGS)%LIFE)/LIFE;
          var e=1-Math.pow(1-g,2.2);
          var r=maxR*(0.055+0.945*e);
          var a=Math.sin(Math.PI*g);
          if(a<=0.012)continue;
          var phase=t*0.00057+k*1.7;
          ringPath(ctx,fx,fy,r,phase);
          ctx.lineWidth=Math.max(1,1.3*DPR);
          ctx.strokeStyle='rgba(250,250,250,'+(a*0.5).toFixed(3)+')';
          ctx.stroke();
          ctx.save();ctx.translate(1.5*DPR,1.5*DPR);
          ctx.strokeStyle='rgba(28,28,33,'+(a*0.28).toFixed(3)+')';
          ctx.stroke();ctx.restore();
        }
        // survey scan: soft band with a bright seam reading the terrain
        var sPer=8200,sg=(t%sPer)/sPer;
        if(sg<0.55){
          var sy=sg/0.55*(H+240*DPR)-120*DPR,bandH=120*DPR;
          var lg=ctx.createLinearGradient(0,sy-bandH,0,sy+bandH*0.35);
          lg.addColorStop(0,'rgba(250,250,250,0)');
          lg.addColorStop(0.72,'rgba(250,250,250,0.09)');
          lg.addColorStop(0.78,'rgba(250,250,250,0.26)');
          lg.addColorStop(0.80,'rgba(250,250,250,0.09)');
          lg.addColorStop(1,'rgba(250,250,250,0)');
          ctx.fillStyle=lg;ctx.fillRect(0,sy-bandH,W,bandH*1.35);
        }
        // crop marks + specimen readout (IBM Plex Mono, site meta language)
        var m=Math.round(18*DPR),L=Math.round(15*DPR);
        ctx.lineWidth=Math.max(1,1*DPR);
        ctx.strokeStyle='rgba(40,40,42,0.35)';
        cropMark(m,m,1,1,L);cropMark(W-m,m,-1,1,L);
        cropMark(m,H-m,1,-1,L);cropMark(W-m,H-m,-1,-1,L);
        ctx.strokeStyle='rgba(250,250,250,0.6)';
        ctx.save();ctx.translate(-1,-1);
        cropMark(m,m,1,1,L);cropMark(W-m,m,-1,1,L);
        cropMark(m,H-m,1,-1,L);cropMark(W-m,H-m,-1,-1,L);
        ctx.restore();
        if(fontsReady&&W/DPR>720){
          var idx=('0'+((Math.floor(t/2400)%99)+1)).slice(-2);
          ctx.textAlign='right';ctx.textBaseline='top';
          ctx.font=(Math.round(11*DPR))+'px "IBM Plex Mono", ui-monospace, monospace';
          var lines=['ECHOES OF FUTURE MATTER','SPECULATIVE FUTURES OF MAKING','ECHO '+idx+' / MATTER SCAN'];
          for(var li=0;li<lines.length;li++){
            var ly=m+4*DPR+li*16*DPR;
            ctx.fillStyle='rgba(40,40,42,0.4)';ctx.fillText(lines[li],W-m+1,ly+1);
            ctx.fillStyle='rgba(250,250,250,0.72)';ctx.fillText(lines[li],W-m,ly);
          }
          ctx.textAlign='left';
        }
        // grain
        if(!grainPat)grainPat=ctx.createPattern(grainC,'repeat');
        ctx.save();ctx.globalAlpha=0.045;ctx.translate((t*0.028)%96,(t*0.019)%96);
        ctx.fillStyle=grainPat;ctx.fillRect(-96,-96,W+192,H+192);ctx.restore();
      }
      state.frames++;state.t=t;
      document.documentElement.setAttribute('data-hero-frames',String(state.frames));
    }
    var running=true;
    function loop(t){if(!running||reduce)return;draw(t);requestAnimationFrame(loop);}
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

