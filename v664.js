/* v664 â Ø§ÙÙØ²ÙØ¯: ÙØ¶Ø¹ Ø§ÙØ£Ø·ÙØ§Ù Ø³Ø·Ø± ÙØ§Ø­Ø¯ + Ø¢Ø®Ø± Ø®ÙØ³ Ø¢ÙØ§Øª/Ø§Ø³Ø£Ù Ø¹Ø±Ø¶ Ø¹ÙÙØ¯ ÙØ§Ø­Ø¯ (Ø£ØªØ±ÙØ¨ÙÙØª + CSS Ø«Ø§Ø¨Øª) */
(function(){
  "use strict";
  var CSS=
  'html body #view-more .m2-card[data-span1]{grid-column:span 1!important}'+
  'html body #view-more .m2-card[data-kids]>*:not(.m2-ic){display:none!important}'+
  'html body #view-more .m2-card[data-kids]::after{content:"ÙØ¶Ø¹ Ø§ÙØ£Ø·ÙØ§Ù\\A ÙÙØ¹Ø·ÙÙÙ";white-space:pre-line;text-align:right;font-size:14px;font-weight:700;line-height:1.5;color:#142848;flex:1}'+
  'html body.mfx-night #view-more .m2-card[data-kids]::after{color:#F4F0E8}';
  function css(){if(document.getElementById('v664css'))return;var s=document.createElement('style');s.id='v664css';s.textContent=CSS;document.head.appendChild(s);}
  function fix(){
    var v=document.getElementById('view-more');if(!v)return;
    var els=v.querySelectorAll('.m2-card,button,a');
    for(var i=0;i<els.length;i++){
      var e=els[i],t=(e.textContent||'').trim();
      if(t.indexOf('Ø¢Ø®Ø± Ø®ÙØ³ Ø¢ÙØ§Øª')>-1&&!e.hasAttribute('data-span1'))e.setAttribute('data-span1','1');
      if((t.indexOf('Ø§Ø³Ø£Ù')===0)&&getComputedStyle(e).gridColumn.indexOf('/')>-1&&!e.hasAttribute('data-span1'))e.setAttribute('data-span1','1');
      if(t.indexOf('ÙØ¶Ø¹ Ø§ÙØ£Ø·ÙØ§Ù')>-1&&t.indexOf('ÙÙÙ Ø§ÙÙØ­ØªÙÙ')>-1&&!e.hasAttribute('data-kids'))e.setAttribute('data-kids','1');
    }
  }
  function glyph(){
    var v=document.getElementById('view-more'); if(!v) return;
    var w=document.createTreeWalker(v,NodeFilter.SHOW_TEXT,null);
    var n, list=[];
    while(n=w.nextNode()){ if(n.nodeValue && n.nodeValue.indexOf('\uFDFA')>-1) list.push(n); }
    for(var i=0;i<list.length;i++){ list[i].nodeValue=list[i].nodeValue.replace(/\uFDFA/g,'ØµÙÙ Ø§ÙÙÙ Ø¹ÙÙÙ ÙØ³ÙÙ'); }
  }
  function boot(){
    css();fix();glyph();
    try{new MutationObserver(function(){css();fix();glyph();}).observe(document.body,{childList:true,subtree:true,characterData:true});}catch(e){}
    setInterval(function(){css();fix();glyph();},600);
    setTimeout(function(){fix();glyph();},1200);setTimeout(function(){fix();glyph();},3000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
