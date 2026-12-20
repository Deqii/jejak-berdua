(function(){
  var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  function fit(){
    var availW=document.documentElement.clientWidth-32;
    $$('.view:not([hidden]) .desk .hold').forEach(function(h){
      var w=+h.dataset.w,ht=+h.dataset.h,s=Math.max(.2,Math.min(1,availW/w));
      h.style.width=w*s+'px';h.style.height=ht*s+'px';h.querySelector('iframe').style.transform='scale('+s+')';
    });
    var ph=$$('.view:not([hidden]) .phone .hold');
    if(ph.length){
      var bar=document.querySelector('.bar'),head=document.querySelector('.head');
      var availH=window.innerHeight-bar.offsetHeight-head.offsetHeight-110;
      var per=Math.min(ph.length,Math.max(1,Math.floor(availW/430)));
      var sw=Math.min(1,availW/(per*(390+20)+(per-1)*32));
      var s=Math.max(.2,Math.min(sw,Math.max(availH/(844+20),.65)));
      ph.forEach(function(h){h.style.width=390*s+'px';h.style.height=844*s+'px';h.querySelector('iframe').style.transform='scale('+s+')'});
    }
    $$('.thumb').forEach(function(t){t.querySelector('iframe').style.transform='scale('+t.clientWidth/1440+')'});
  }
  var seg=$$('.seg button');
  function show(v,noHash){
    if(!seg.length)return;
    if(!document.getElementById('v-'+v))v='desktop';
    $$('.view').forEach(function(x){x.hidden=x.id!=='v-'+v});
    seg.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.v===v?'true':'false')});
    if(!noHash)history.replaceState(null,'','#'+v);
    fit();
  }
  seg.forEach(function(b){b.onclick=function(){show(b.dataset.v)}});
  window.addEventListener('resize',fit);
  window.addEventListener('hashchange',function(){show(location.hash.slice(1),true)});
  var first=location.hash.slice(1)||(window.innerWidth<700&&document.getElementById('v-mobile')?'mobile':'desktop');
  show(first,true);fit();
})();
