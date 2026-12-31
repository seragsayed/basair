/* بصائر — توحيد أرقام المواقيت v2: الترتيب من ترتيب الشيب نفسه، مش من الاسم. */
(function(){
  'use strict';
  var ORDER=['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'];
  var NAME={'الفجر':'Fajr','الشروق':'Sunrise','الظهر':'Dhuhr','العصر':'Asr','المغرب':'Maghrib','العشاء':'Isha'};
  function to12(t){
    var m=/^(\d{1,2}):(\d{2})$/.exec((t||'').trim()); if(!m) return null;
    var h=parseInt(m[1],10), mi=m[2], sfx=(h>=12?'م':'ص'), hh=h%12; if(hh===0) hh=12;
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
  function timeEl(c){
    var t=c.querySelector('.t');
    if(t && /\d{1,2}:\d{2}/.test(t.textContent||'')) return t;
    return [].slice.call(c.querySelectorAll('*')).filter(function(x){
      return !x.children.length && /^\d{1,2}:\d{2}/.test((x.textContent||'').trim());
    })[0]||null;
  }
  function chips(){
    var h=document.getElementById('view-prayer'); if(!h) return [];
    var list=h.querySelector('.plist'); if(!list) return [];
    return [].slice.call(list.children).filter(function(c){ return !!timeEl(c); });
  }
  function ensureSunrise(src){
    var cs=chips(); if(!cs.length || !src.Sunrise) return;
    var has=false;
    cs.forEach(function(c){ var lab=((c.querySelector('.n')||c).textContent||'').replace(/\s+/g,''); if(lab==='الشروق') has=true; });
    if(has || cs.length!==5) return;
    var tmpl=cs[0].cloneNode(true);
    tmpl.classList.remove('now');
    var n=tmpl.querySelector('.n'), t=tmpl.querySelector('.t');
    if(!n||!t) return;
    n.textContent='الشروق';
    var v=to12(src.Sunrise); if(!v) return;
    t.textContent=v;
    cs[0].parentNode.insertBefore(tmpl, cs[0].nextSibling);
  }
  function sync(){
    var src=stripTimes(); if(!src) return;
    ensureSunrise(src);
    var cs=chips(); if(!cs.length) return;
    var keys;
    if(cs.length===ORDER.length){ keys=ORDER; }
    else{
      keys=cs.map(function(c){
        var lab=((c.querySelector('.n')||c).textContent||'').replace(/\s+/g,'');
        return NAME[lab]||null;
      });
    }
    cs.forEach(function(c,i){
      var k=keys[i]; if(!k||!src[k]) return;
      var el=timeEl(c); if(!el) return;
      var v=to12(src[k]); if(!v) return;
      if((el.textContent||'').trim()!==v) el.textContent=v;
    });
  }
  window.__prayerFix={sync:sync};
  setInterval(sync,700);
  setTimeout(sync,900);
})();
