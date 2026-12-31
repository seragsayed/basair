/* بصائر — الوضع الليلي من الأصل v2:
   كل سطح فاتح (لون أو تدرّج) بيتحوّل كحلي، الحبر كريمي، واللي على ذهبي يفضل كحلي. */
(function(){
  'use strict';
  var NAVY='#1B2F4F', PAGE='#0F1D36', CREAM='#F4F0E8', INK='#142848';
  function pc(s){ var m=/rgba?\(([^)]+)\)/.exec(s||''); if(!m) return null; var p=m[1].split(',').map(parseFloat); return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}; }
  function lum(c){ if(!c) return 0; function f(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);} return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b); }
  function isLightNeutral(c){ if(!c||c.a<0.5) return false; var mn=Math.min(c.r,c.g,c.b), mx=Math.max(c.r,c.g,c.b); return mn>180 && (mx-mn)<60; }
  function isGold(c){ if(!c||c.a<0.5) return false; return c.r>185 && c.g>135 && c.b<130 && (c.r-c.b)>80; }
  var GOLDIMG=/(#E0B024|#F7D178|#D9A63C|#E9C46A|#F2CE7A|224,\s*176,\s*36|240,\s*194,\s*75|233,\s*196,\s*106)/i;
  function effBg(el){ var e=el; while(e){ var cs=getComputedStyle(e); var c=pc(cs.backgroundColor); if(c && c.a>=0.5) return {c:c,gold:GOLDIMG.test(cs.backgroundImage||'')}; if(cs.backgroundImage && GOLDIMG.test(cs.backgroundImage)) return {c:{r:224,g:176,b:36,a:1},gold:true}; e=e.parentElement; } return {c:{r:15,g:29,b:54,a:1},gold:false}; }
  function mark(el,prop,val){ if(!el.__nf) el.__nf={}; if(el.__nf[prop]===undefined) el.__nf[prop]=el.style.getPropertyValue(prop); el.style.setProperty(prop,val,'important'); }
  function unmark(el){ if(!el.__nf) return; for(var k in el.__nf){ if(el.__nf[k]) el.style.setProperty(k,el.__nf[k]); else el.style.removeProperty(k); } el.__nf=null; }
  function area(el){ var r=el.getBoundingClientRect(); return r.width*r.height; }
  function surfaces(){
    var els=document.querySelectorAll('body *');
    for(var i=0;i<els.length;i++){
      var el=els[i];
      try{
        if(el.tagName==='SVG'||el.closest('svg')) continue;
        var cs=getComputedStyle(el);
        if(cs.display==='none'||cs.visibility==='hidden') continue;
        var bg=pc(cs.backgroundColor), bi=cs.backgroundImage||'none';
        var goldEl = isGold(bg) || GOLDIMG.test(bi);
        if(isLightNeutral(bg)) mark(el,'background-color',NAVY);
        else if(bi!=='none' && /gradient/i.test(bi) && !goldEl && area(el)>4000){
          mark(el,'background-image','none'); mark(el,'background-color',NAVY);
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
        if(hasText){ var eb=effBg(el); mark(el,'color',(eb.gold||isGold(eb.c))?INK:CREAM); }
        else if(!el.children.length && (el.textContent||'').trim()){ var eb2=effBg(el); mark(el,'color',(eb2.gold||isGold(eb2.c))?INK:CREAM); }
        if(el.tagName==='path'||el.tagName==='circle'||el.tagName==='rect'){
          var st=pc(cs.stroke);
          if(cs.stroke && cs.stroke!=='none' && st && lum(st)<0.3) mark(el,'stroke',CREAM);
        }
      }catch(e){}
    }
  }
  function run(){
    var night=document.body.classList.contains('mfx-night');
    if(!night){ var all=document.querySelectorAll('body *'); for(var i=0;i<all.length;i++){ if(all[i].__nf) unmark(all[i]); } return; }
    surfaces();
    inks();
  }
  var t=null;
  function schedule(){ if(t) clearTimeout(t); t=setTimeout(function(){ try{ run(); }catch(e){} }, 300); }
  window.__nightFix={run:run,schedule:schedule};
  try{
    var mo=new MutationObserver(function(m){ for(var i=0;i<m.length;i++){ if(m[i].type==='childList'||m[i].type==='attributes'){ schedule(); return; } } });
    mo.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','data-theme']});
  }catch(e){}
  document.addEventListener('click',function(){ setTimeout(schedule,120); },true);
  window.addEventListener('scroll',function(){ schedule(); },true);
  var btn=document.getElementById('vfNightBtn');
  if(btn) btn.addEventListener('click',function(){ setTimeout(schedule,80); });
  setInterval(function(){ var n=document.body.classList.contains('mfx-night'); if(n!==window.__nfState){ window.__nfState=n; schedule(); } }, 500);
  setTimeout(schedule,600); setTimeout(schedule,1800);
})();
