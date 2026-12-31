/* بصائر — توحيد أرقام المواقيت بين شريط الرئيسية وشاشة المواقيت v1
   بيقرا الأرقام من الشريط (اللي اتصلّح) وبيحطها على الشيبس بنفس ترتيب الاسم. */
(function(){
  'use strict';
  var MAP={'الفجر':'Fajr','الشروق':'Sunrise','الظهر':'Dhuhr','العصر':'Asr','المغرب':'Maghrib','العشاء':'Isha'};
  function to12(t){
    var m=/^(\d{1,2}):(\d{2})$/.exec((t||'').trim()); if(!m) return null;
    var h=parseInt(m[1],10), mi=m[2];
    var sfx=h>=12?'م':'ص';
    var hh=h%12; if(hh===0) hh=12;
    return hh+':'+mi+' '+sfx;
  }
  function stripTimes(){
    var s=document.getElementById('hmPrayers'); if(!s) return null;
    var out={};
    [].slice.call(s.children).forEach(function(c){
      var k=c.getAttribute('data-k'); if(!k) return;
      var m=(c.textContent||'').match(/\d{1,2}:\d{2}/); if(m) out[k]=m[0];
    });
    return Object.keys(out).length?out:null;
  }
  function sync(){
    var src=stripTimes(); if(!src) return;
    var host=document.getElementById('view-prayer'); if(!host) return;
    [].slice.call(host.querySelectorAll('*')).forEach(function(el){
      if(el.children.length) return;
      var k=MAP[(el.textContent||'').trim()]; if(!k||!src[k]) return;
      var p=el.parentElement; if(!p) return;
      var tEl=[].slice.call(p.querySelectorAll('*')).filter(function(x){
        return !x.children.length && x!==el && /^\d{1,2}:\d{2}/.test((x.textContent||'').trim());
      })[0];
      if(!tEl) return;
      var v=to12(src[k]); if(!v) return;
      if((tEl.textContent||'').trim()!==v) tEl.textContent=v;
    });
  }
  window.__prayerFix={sync:sync};
  setInterval(sync,700);
  setTimeout(sync,900);
})();
