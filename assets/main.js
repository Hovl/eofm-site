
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
});
