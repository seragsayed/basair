/* بصائر — الوضع الليلي من الأصل v5:
   الصفحة كحلي #142848، الأسطح الأفتح #1B2F4F، الحبر كريمي، واللي على ذهبي كحلي.
   المحرّك بيشتغل على requestAnimationFrame عشان ميتعلقش على setTimeout. */
(function(){
  'use strict';
  var PAGE='#142848', SURFACE='#1B2F4F', CREAM='#F4F0E8', INK='#142848';
  function pc(s){ var m=/rgba?\(([^)]+)\)/.exec(s||''); if(!m) return null; var p=m[1].split(',').map(parseFloat); return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}; }
  function lum(c){ if(!c) return 0; function f(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);} return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b); }
  function isLightNeutral(c){ if(!c||c.a<0.5) return false; var mn=Math.min(c.r,c.g,c.b), mx=Math.max(c.r,c.g,c.b); return mn>170 && (mx-mn)<70; }
  function isGold(c){ if(!c||c.a<0.5) return false; return c.r>185 && c.g>135 && c.b<130 && (c.r-c.b)>80; }
  function isNavyish(c){ if(!c||c.a<0.5) return false; return c.b>c.r && c.b>60 && lum(c)<0.12; }
  var GOLDIMG=/(#E0B024|#F7D178|#D9A63C|#E9C46A|#F2CE7A|224,\s*176,\s*36|240,\s*194,\s*75|233,\s*196,\s*106)/i;
  function effBg(el){ var e=el; while(e){ var cs=getComputedStyle(e); var c=pc(cs.backgroundColor); if(c && c.a>=0.5) return {c:c,gold:GOLDIMG.test(cs.backgroundImage||'')}; if(cs.backgroundImage && GOLDIMG.test(cs.backgroundImage)) return {c:{r:224,g:176,b:36,a:1},gold:true}; e=e.parentElement; } return {c:{r:20,g:40,b:72,a:1},gold:false}; }
  function mark(el,prop,val){ if(!el.__nf) el.__nf={}; if(el.__nf[prop]===undefined) el.__nf[prop]=el.style.getPropertyValue(prop); el.style.setProperty(prop,val,'important'); }
  function unmark(el){ if(!el.__nf) return; for(var k in el.__nf){ if(el.__nf[k]) el.style.setProperty(k,el.__nf[k]); else el.style.removeProperty(k); } el.__nf=null; }
  function area(el){ var r=el.getBoundingClientRect(); return r.width*r.height; }
  function isNight(){
    /* 589: القرار من إعداد المستخدم فقط — ممنوع نقرأ لون الخلفية.
       قبل كده كانت الدالة بتشوف الخلفية اللي المحرك نفسه غمّقها، فتقول «ليلي»
       للأبد حتى لو المستخدم قافل الوضع الليلي. */
    var de=document.documentElement;
    /* 604: ثيم «الفجر» ليه ألوانه الخاصة — محرك الليل مبيشتغلش فيه خالص */
    if(de.getAttribute('data-mt')==='fajr') return false;
    if(document.body && document.body.classList.contains('mfx-night')) return true;
    if(de.getAttribute('data-dark')==='on') return true;
    try{
      var v=localStorage.getItem('qrvf_night');
      if(v==='0' || v==='false' || v==='off') return false;
      if(v==='1' || v==='true' || v==='on') return true;
    }catch(e){}
    return false;
  }
  function surfaces(){
    var els=document.querySelectorAll('body *');
    for(var i=0;i<els.length;i++){
      var el=els[i];
      try{
        if(el.tagName==='SVG'||el.closest('svg')) continue;
        var cs=getComputedStyle(el);
        if(cs.display==='none'||cs.visibility==='hidden'||cs.opacity==='0') continue;
        var bg=pc(cs.backgroundColor), bi=cs.backgroundImage||'none';
        var goldEl = isGold(bg) || GOLDIMG.test(bi);
        if(isLightNeutral(bg)) mark(el,'background-color',SURFACE);
        else if(isNavyish(bg) && lum(bg)<0.012) mark(el,'background-color',SURFACE);
        else if(bi!=='none' && /gradient/i.test(bi) && !goldEl && area(el)>4000){
          mark(el,'background-image','none'); mark(el,'background-color',SURFACE);
        }
      }catch(e){}
    }
    try{ mark(document.body,'background-color',PAGE); }catch(e){}
  }
  function inks(){
    var els=document.querySelectorAll('body *');
    for(var i=0;i<els.length;i++){
      var el=els[i];
      try{
        if(el.tagName==='SVG'||el.closest('svg')) continue;
        var cs=getComputedStyle(el);
        if(cs.display==='none'||cs.visibility==='hidden') continue;
        var hasText=false;
        for(var n=0;n<el.childNodes.length;n++){ if(el.childNodes[n].nodeType===3 && el.childNodes[n].textContent.trim()){ hasText=true; break; } }
        if(!hasText && !el.children.length && (el.textContent||'').trim()) hasText=true;
        if(el.closest && el.closest('.r3-card.is-on')) continue;   /* 626: ليبل المحطة المختارة — الـCSS مسؤول عنه */
        if(hasText){ var eb=effBg(el); var darkBg=!!(eb.c && eb.c.a>=0.5 && lum(eb.c)<0.09); var want=(!darkBg && (eb.gold||isGold(eb.c)))?INK:CREAM; if(el.__nf && el.__nf.color===want && el.style.getPropertyValue('color')) continue; mark(el,'color',want); }
        if(el.tagName==='path'||el.tagName==='circle'||el.tagName==='rect'){
          var st=pc(cs.stroke);
          if(cs.stroke && cs.stroke!=='none' && st && lum(st)<0.3) mark(el,'stroke',CREAM);
        }
      }catch(e){}
    }
  }
  function run(){
    if(!document.body) return;
    if(!isNight()){ var all=document.querySelectorAll('body *'); for(var i=0;i<all.length;i++){ if(all[i].__nf) unmark(all[i]); } return; }
    surfaces(); inks();
  }
  var lastRun=0, lastSig='';
  function tick(){
    try{
      requestAnimationFrame(tick);
      var now=Date.now();
      if(now-lastRun<450) return;
      if(!document.body) return;
      var sig=document.querySelectorAll('body *').length+'|'+document.body.className;
      if(sig!==lastSig || now-lastRun>1500){ lastSig=sig; lastRun=now; run(); }
    }catch(e){}
  }
  window.__nightFix={run:run,schedule:function(){ try{run();}catch(e){} }};
  try{ requestAnimationFrame(tick); }catch(e){}
  document.addEventListener('click',function(){ setTimeout(function(){try{run();}catch(e){}},140); },true);
  window.addEventListener('scroll',function(){ try{run();}catch(e){} },true);
  setTimeout(function(){try{run();}catch(e){}},400);
})();

/* 632: أيقونة مصحف واضحة في شاشة التعريف بدل الشكل اللي كان بيطلع شرطتين */
(function(){
  var n = 0, iv = setInterval(function(){
    n++;
    var ico = document.querySelector(".onbov .onbico");
    if(ico && !ico.getAttribute("data-b633")){
      ico.setAttribute("data-b633", "1");
      ico.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" width="44" height="44">' +
        '<path d="M6.5 2h12A2.5 2.5 0 0 1 21 4.5v15A2.5 2.5 0 0 1 18.5 22h-12A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' +
        '<path fill="#142848" d="M9.6 2h4.8v7.4l-2.4-1.7-2.4 1.7V2z"/>' +
        '<path fill="#142848" d="M7.2 17.4h9.6v1.5H7.2z"/>' +
        '</svg>'
    }
    if(n > 200 || (ico && ico.getAttribute("data-b633") && !document.querySelector(".onbov"))) clearInterval(iv);
  }, 200);
})();
