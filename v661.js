/* v661 â Ø§ÙÙØ²ÙØ¯: Ø´ÙÙ Ø§ÙÙØ§Ø±Øª Ø§ÙÙØ§Ø¶Ù ÙÙ Ø§ÙÙDOM Â· Ø§ÙØ±Ø¦ÙØ³ÙØ©: Ø§ÙØ³ÙØ§Ù Ù§Ù Ù  + Ø®Ø· Ø°ÙØ¨Ù + Ø£ÙÙØ§Øª ÙØ±ÙÙÙ Â· ÙØ³Ø¨Ø© Ù¡Ù£Ùª ÙØ³Ø· Ø§ÙØ´Ø±ÙØ· */
(function(){
  "use strict";
  var CSS=
  'html body #view-home .hm-hello,html body #view-home .v3 .hm-hello{font-weight:700!important}'+
  'html body #view-home .hm-hello:not(#zz)::after{content:"";display:block;height:2px;width:58px;margin:10px auto 2px;background:#E0B024;opacity:.6;border-radius:2px}'+
  'html body.mfx-night #hmPrayers .hm-pc:not(.on) .v,html body.mfx-night #hmPrayers .hm-pc:not(.on) .n{color:#F4F0E8!important}'+
  'html body #view-home .hm-bar{height:16px!important;border-radius:8px!important;position:relative!important;overflow:hidden!important;background:rgba(244,240,232,.14)!important}'+
  'html body:not(.mfx-night) #view-home .hm-bar{background:rgba(20,40,72,.10)!important}'+
  'html body #view-home .hm-bar #hmQpct{position:absolute!important;top:0!important;left:0!important;right:0!important;bottom:0!important;display:flex!important;align-items:center!important;justify-content:center!important;height:16px!important;line-height:16px!important;margin:0!important;padding:0!important;font-size:10px!important;font-weight:700!important;z-index:5!important;pointer-events:none!important}';
  function css(){if(document.getElementById('v661css'))return;var s=document.createElement('style');s.id='v661css';s.textContent=CSS;document.head.appendChild(s);}
  function killBar(){var bars=document.querySelectorAll('#view-more .m2-bar');for(var i=0;i<bars.length;i++){try{bars[i].remove();}catch(e){bars[i].parentNode&&bars[i].parentNode.removeChild(bars[i]);}}}
  function pct(){
    var bar=document.querySelector('#view-home .hm-bar'),p=document.getElementById('hmQpct');
    if(!bar||!p)return;
    if(p.parentElement!==bar)bar.appendChild(p);
    var want=document.body.classList.contains('mfx-night')?'#F4F0E8':'#142848';
    p.style.setProperty('color',want,'important');
  }
  function boot(){
    css();killBar();pct();
    try{new MutationObserver(function(){css();killBar();pct();}).observe(document.body,{childList:true,subtree:true,characterData:true});}catch(e){}
    setInterval(function(){killBar();pct();},1200);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
