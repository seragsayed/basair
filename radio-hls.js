/* راديو بصائر — بث HLS رسمي لمحطة القاهرة، مع fallback لـradiojar.
   hls.js بيتحمّل بشكل كسول أول ما تُختار المحطة. على iOS بيشتغل التشغيل الأصلي. */
(function(){
  var HLS_URL='https://service.webvideocore.net/CL1olYogIrDWvwqiIKK7eCxOS4PStqG9DuEjAr2ZjZQtvS3d4y9r0cvRhvS17SGN/a_7a4vuubc6mo8.m3u8';
  var CDN='https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';
  var LIVE=/(radiojar|itworkscdn|osina|streamerr|mp3quran)/i;
  var loading=false, hls=null, original=null, usingHls=false;

  function audio(){ return document.getElementById('audio'); }
  function isCairo(){
    try{
      var s=JSON.parse(localStorage.getItem('qr_v2')||'{}');
      return !s.station || s.station==='cairo';
    }catch(e){ return true; }
  }
  function loadHls(cb){
    if(window.Hls){ cb(); return; }
    if(loading){ setTimeout(function(){ loadHls(cb); },250); return; }
    loading=true;
    var s=document.createElement('script');
    s.src=CDN; s.async=true;
    s.onload=function(){ loading=false; cb(); };
    s.onerror=function(){ loading=false; cb(new Error('hls-load-failed')); };
    document.head.appendChild(s);
  }
  function stopHls(){
    if(hls){ try{ hls.destroy(); }catch(e){} hls=null; }
    usingHls=false;
  }
  function fallback(a){
    stopHls();
    if(!original) return;
    try{ a.src=original; a.load(); a.play().catch(function(){}); }catch(e){}
  }
  function startHls(a, mp3){
    original=mp3;
    var native = a.canPlayType('application/vnd.apple.mpegurl');
    if(native && !window.MediaSource){          /* iOS: HLS أصلي */
      usingHls=true;
      a.src=HLS_URL; a.load(); a.play().catch(function(){});
      return;
    }
    loadHls(function(err){
      if(err || !window.Hls || !window.Hls.isSupported()){ fallback(a); return; }
      stopHls();
      hls=new window.Hls({liveSyncDurationCount:3,maxBufferLength:30,lowLatencyMode:false,enableWorker:true});
      hls.on(window.Hls.Events.ERROR,function(ev,data){
        if(data && data.fatal){ fallback(a); }
      });
      hls.loadSource(HLS_URL);
      hls.attachMedia(a);
      hls.on(window.Hls.Events.MANIFEST_PARSED,function(){ a.play().catch(function(){}); });
      usingHls=true;
    });
  }

  function boot(){
    var a=audio(); if(!a) return;
    var d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'src');
    try{
      Object.defineProperty(a,'src',{
        configurable:true,
        get:function(){ return d.get.call(a); },
        set:function(v){
          if(v && LIVE.test(v) && isCairo()){
            startHls(a,v);
            return;
          }
          if(!LIVE.test(String(v||''))) stopHls();
          d.set.call(a,v);
        }
      });
    }catch(e){}
    /* إعادة اتصال تلقائية لو البث وقف من غير ما المستخدم يلمس حاجة */
    a.addEventListener('stalled',function(){ retry(a); });
    a.addEventListener('error',function(){ if(usingHls) retry(a); });
    var lastRetry=0;
    function retry(el){
      var now=Date.now(); if(now-lastRetry<4000) return; lastRetry=now;
      try{
        if(usingHls && hls){ hls.startLoad(); el.play().catch(function(){}); return; }
        if(el.src){ var s=el.src; el.src=s; el.load(); el.play().catch(function(){}); }
      }catch(e){}
    }
    window.__radioHls={usingHls:function(){ return usingHls; },url:function(){ return HLS_URL; }};
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
