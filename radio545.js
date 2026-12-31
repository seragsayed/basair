/* بصائر — راديو 545: مشغل واحد، فتح الشيت من «الاستماع»، اسم متغيّر، وإغلاق بيحافظ على الصوت */
(function(){
  var $ = function(s){ return document.querySelector(s); };
  function others(e){
    var all = document.querySelectorAll('audio,video');
    for (var i=0;i<all.length;i++){
      var m = all[i];
      if (m === e || m.paused) continue;
      try { m.pause(); } catch(_) {}
    }
  }
  document.addEventListener('play', function(ev){
    var m = ev.target;
    if (m && (m.tagName === 'AUDIO' || m.tagName === 'VIDEO')) others(m);
  }, true);

  function hookNav(){
    var btns = document.querySelectorAll('nav.nav button');
    for (var i=0;i<btns.length;i++){
      var b = btns[i];
      if (b.__rx545) continue;
      if ((b.innerText||'').trim() !== 'الاستماع') continue;
      b.__rx545 = 1;
      b.addEventListener('click', function(e){
        if (window.__rxSheet && window.__rxSheet.open){
          e.preventDefault(); e.stopPropagation();
          window.__rxSheet.open();
        }
      }, true);
    }
  }

  function nameNow(){
    var r = document.getElementById('readerTitle');
    if (r){ var t=(r.innerText||'').trim(); if (t && t!=='—') return t; }
    var s = document.getElementById('stationName');
    if (s){ var t2=(s.innerText||'').trim(); if (t2) return t2; }
    var h = document.getElementById('homeNowName');
    if (h){ var t3=(h.innerText||'').trim(); if (t3 && t3!=='متوقف') return t3; }
    return '';
  }
  function syncName(){
    var n = document.getElementById('rxsName');
    if (!n) return;
    var t = nameNow();
    if (t && n.textContent.trim() !== t) n.textContent = t;
  }
  var n=0;
  var iv = setInterval(function(){ hookNav(); syncName(); if (++n > 1200) clearInterval(iv); }, 1500);
  if (document.readyState !== 'loading') { hookNav(); syncName(); }
  document.addEventListener('DOMContentLoaded', function(){ hookNav(); syncName(); });
})();
