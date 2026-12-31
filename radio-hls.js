/* راديو بصائر — HLS رسمي لمحطة القاهرة مع fallback لـradiojar.
   hls.js كسول. على iOS التشغيل أصلي. أي كتابة داخلية على src متعديش الـoverride. */
(function(){
  var HLS_URL='https://service.webvideocore.net/CL1olYogIrDWvwqiIKK7eCxOS4PStqG9DuEjAr2ZjZQtvS3d4y9r0cvRhvS17SGN/a_7a4vuubc6mo8.m3u8';
  var CDN='https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';
  var LIVE=/(radiojar|itworkscdn|osina|streamerr|mp3quran)/i;
  var loading=false, hls=null, original=null, usingHls=false, internal=false, starting=false;

  function audio(){ return document.getElementById('audio'); }
  /* موفّر البيانات: لو مفعّل، الراديو يستخدم البث الصوتي (radiojar ~71kbps) بدل HLS (~356kbps) */
  function saverOn(){
    try{ var c=JSON.parse(localStorage.getItem('qr21_set')||'{}'); return !!c.saver; }catch(e){ return false; }
  }
  function isCairo(){
    try{ var s=JSON.parse(localStorage.getItem('qr_v2')||'{}'); return !s.station || s.station==='cairo'; }
    catch(e){ return true; }
  }
  function loadHls(cb){
    if(window.Hls){ cb(); return; }
    if(loading){ setTimeout(function(){ loadHls(cb); },250); return; }
    loading=true;
    var s=document.createElement('script'); s.src=CDN; s.async=true;
    s.onload=function(){ loading=false; cb(); };
    s.onerror=function(){ loading=false; cb(new Error('hls-load-failed')); };
    document.head.appendChild(s);
  }
  function stopHls(){
    if(hls){ internal=true; try{ hls.destroy(); }catch(e){} internal=false; hls=null; }
    usingHls=false;
  }
  function fallback(a){
    if(!original) return;
    var mp3=original;
    stopHls();
    try{ internal=true; a.src=mp3; internal=false; a.load(); a.play().catch(function(){}); }catch(e){ internal=false; }
  }
  /* تنضيف كامل: مفيش حالة بتورث من التشغيل اللي قبله */
  function clearState(a){
    try{ if(hls){ internal=true; hls.destroy(); internal=false; } }catch(e){ internal=false; }
    hls=null; usingHls=false;
    try{ internal=true; a.pause(); a.removeAttribute('src'); a.load(); internal=false; }catch(e){ internal=false; }
  }
  function startHls(a, mp3){
    original=mp3;
    starting=true;
    clearState(a);
    setTimeout(function(){ starting=false; },2500);
    var native=a.canPlayType('application/vnd.apple.mpegurl');
    if(native && !window.MediaSource){
      usingHls=true;
      try{ internal=true; a.src=HLS_URL; internal=false; a.load(); a.play().catch(function(){}); }catch(e){ internal=false; }
      return;
    }
    loadHls(function(err){
      if(err || !window.Hls || !window.Hls.isSupported()){ fallback(a); return; }
      stopHls();
      var h=new window.Hls({liveSyncDurationCount:3,maxBufferLength:30,lowLatencyMode:false,enableWorker:true});
      hls=h; usingHls=true;
      h.on(window.Hls.Events.ERROR,function(ev,data){
        if(data && data.fatal){ usingHls=false; fallback(a); }
      });
      h.loadSource(HLS_URL);
      internal=true; h.attachMedia(a); internal=false;
      h.on(window.Hls.Events.MANIFEST_PARSED,function(){ a.play().catch(function(){}); });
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
          if(internal){ d.set.call(a,v); return; }
          if(v && LIVE.test(v) && isCairo() && !saverOn()){ startHls(a,v); return; }
          d.set.call(a,v);
        }
      });
    }catch(e){}
    /* أي إيقاف بينضّف كل حاجة، فالتشغيل اللي بعده يبدأ من الأول */
    var pause0=a.pause.bind(a);
    a.pause=function(){ if(!internal){ clearState(a); } return pause0(); };
    a.addEventListener('stalled',function(){ retry(a); });
    a.addEventListener('error',function(){
      if(!usingHls || starting) return;                 /* خطأ قديم من محاولة سابقة */
      if(!(a.error && a.error.code===4)) return;         /* بس SRC_NOT_SUPPORTED */
      if(hls) return;                                    /* hls لسه شغال */
      fallback(a);
    });
    var lastRetry=0;
    function retry(el){
      var now=Date.now(); if(now-lastRetry<4000) return; lastRetry=now;
      try{
        if(usingHls && hls){ hls.startLoad(); el.play().catch(function(){}); return; }
        if(el.src){ var s=el.src; internal=true; el.src=s; internal=false; el.load(); el.play().catch(function(){}); }
      }catch(e){ internal=false; }
    }
    /* watchdog: 6 ثواني ولسه واقف → fallback */
    setInterval(function(){
      if(!usingHls) return;
      if(a.paused && a.currentTime===0){ fallback(a); }
    },6000);
    window.__radioHls={stop:function(){ clearState(a); try{ pause0(); }catch(e){} },usingHls:function(){ return usingHls; },url:function(){ return HLS_URL; },fallback:function(){ fallback(a); }};
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
