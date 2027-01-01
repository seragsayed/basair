/* v664 — المزيد: وضع الأطفال سطر واحد + آخر خمس آيات/اسأل عرض عمود واحد (أتريبيوت + CSS ثابت) */
(function(){
  "use strict";
  var CSS=
  'html body #view-more .m2-card[data-span1],html body #view-more .m2-grid > .m2-card[data-span1]:not(#zz){grid-column:span 1!important;justify-self:stretch!important}'+
  'html body #view-more .m2-card[data-kids]>*:not(.m2-ic){display:none!important}'+
  'html body #view-more .m2-card[data-kids]::after{content:"وضع الأطفال\\A مُعطَّل";white-space:pre-line;text-align:right;font-size:14px;font-weight:700;line-height:1.5;color:#142848;flex:1}'+
  'html body.mfx-night #view-more .m2-card[data-kids]::after{color:#F4F0E8}';
  function css(){if(document.getElementById('v664css'))return;var s=document.createElement('style');s.id='v664css';s.textContent=CSS;document.head.appendChild(s);}
  function fix(){
    var v=document.getElementById('view-more');if(!v)return;
    var els=v.querySelectorAll('.m2-card,button,a');
    for(var i=0;i<els.length;i++){
      var e=els[i],t=(e.textContent||'').trim();
      if(t.indexOf('آخر خمس آيات')>-1&&!e.hasAttribute('data-span1'))e.setAttribute('data-span1','1');
      if((t.indexOf('اسأل')===0)&&getComputedStyle(e).gridColumn.indexOf('/')>-1&&!e.hasAttribute('data-span1'))e.setAttribute('data-span1','1');
      if(t.indexOf('وضع الأطفال')>-1&&t.indexOf('قفل المحتوى')>-1&&!e.hasAttribute('data-kids'))e.setAttribute('data-kids','1');
    }
  }
  function killBar(){
    var bars=document.querySelectorAll('#view-more .m2-bar');
    for(var i=0;i<bars.length;i++){try{bars[i].remove();}catch(e){bars[i].parentNode&&bars[i].parentNode.removeChild(bars[i]);}}
  }
  function glyph(){
    var v=document.getElementById('view-more'); if(!v) return;
    var w=document.createTreeWalker(v,NodeFilter.SHOW_TEXT,null);
    var n, list=[];
    while(n=w.nextNode()){ if(n.nodeValue && n.nodeValue.indexOf('\uFDFA')>-1) list.push(n); }
    for(var i=0;i<list.length;i++){ list[i].nodeValue=list[i].nodeValue.replace(/\uFDFA/g,'صلى الله عليه وسلم'); }
  }
  function boot(){
    css();fix();glyph();killBar();
    try{new MutationObserver(function(){css();fix();glyph();killBar();}).observe(document.body,{childList:true,subtree:true,characterData:true});}catch(e){}
    setInterval(function(){css();fix();glyph();killBar();},600);
    setTimeout(function(){fix();glyph();},1200);setTimeout(function(){fix();glyph();},3000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
