/* بصائر — الوضع الليلي من الأصل: كل سطح فاتح بيتحوّل كحلي، وكل حبر غامق بيتحوّل كريمي */
(function(){
  'use strict';
  function pc(s){ var m=/rgba?\(([^)]+)\)/.exec(s||''); if(!m) return null; var p=m[1].split(',').map(parseFloat); return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}; }
  function lum(c){ function f(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);} return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b); }
  function isLightNeutral(c){ if(!c||c.a<0.5) return false; var mn=Math.min(c.r,c.g,c.b), mx=Math.max(c.r,c.g,c.b); return mn>185 && (mx-mn)<50; }
  function isGold(c){ if(!c||c.a<0.5) return false; return c.r>190 && c.g>140 && c.b<110 && (c.r-c.b)>90; }
  function effBg(el){ var e=el; while(e){ var c=pc(getComputedStyle(e).backgroundColor); if(c && c.a>=0.5) return c; e=e.parentElement; } return {r:15,g:29,b:54,a:1}; }
  function mark(el,prop,val){ if(el.__nf===undefined) el.__nf={}; if(!el.__nf[prop]){ el.__nf[prop]=el.style.getPropertyValue(prop); } el.style.setProperty(prop,val,'important'); }
  function unmark(el){ if(!el.__nf) return; for(var k in el.__nf){ if(el.__nf[k]) el.style.setProperty(k,el.__nf[k]); else el.style.removeProperty(k); } el.__nf=null; }
  function run(){
    var night=document.body.classList.contains('mfx-night');
    var els=document.querySelectorAll('body *');
    for(var i=0;i<els.length;i++){
      var el=els[i];
      if(el.tagName==='SVG'||el.closest('svg')) continue;
      var cs=getComputedStyle(el);
      if(!night){ if(el.__nf) unmark(el); continue; }
      if(cs.display==='none'||cs.visibility==='hidden') continue;
      var bg=pc(cs.backgroundColor);
      if(isLightNeutral(bg)){ mark(el,'background-color','#1B2F4F'); }
      var hasText=false;
      for(var n=0;n<el.childNodes.length;n++){ if(el.childNodes[n].nodeType===3 && el.childNodes[n].textContent.trim()){ hasText=true; break; } }
      if(hasText){
        var eb=effBg(el);
        if(isGold(eb)) mark(el,'color','#142848');
        else if(lum(eb)<0.35) mark(el,'color','#F4F0E8');
        else mark(el,'color','#142848');
      }
      var st=cs.stroke, fl=cs.fill;
      if(el.tagName==='path'||el.tagName==='circle'||el.tagName==='rect'){
        if(cs.stroke && cs.stroke!=='none' && lum(pc(cs.stroke)||{r:0,g:0,b:0})<0.3) mark(el,'stroke','#F4F0E8');
      }
    }
    var b=document.body;
    mark(b,'background-color','#0F1D36');
  }
  var t=null;
  function schedule(){ if(t) clearTimeout(t); t=setTimeout(function(){ try{ run(); }catch(e){} }, 350); }
  window.__nightFix={run:run,schedule:schedule};
  var mo=new MutationObserver(function(muts){ for(var i=0;i<muts.length;i++){ if(muts[i].type==='childList'){ schedule(); return; } } });
  document.addEventListener('DOMContentLoaded',function(){ schedule(); try{ mo.observe(document.body,{childList:true,subtree:true}); }catch(e){} });
  var btn=document.getElementById('vfNightBtn');
  if(btn) btn.addEventListener('click',function(){ setTimeout(schedule,60); });
  setInterval(function(){ var n=document.body.classList.contains('mfx-night'); if(n!==window.__nfState){ window.__nfState=n; schedule(); } }, 600);
  setTimeout(schedule,900);
})();
