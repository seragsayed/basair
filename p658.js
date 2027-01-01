/* v658 â ÙØ³Ø¨Ø© Ø§ÙØªÙØ¯Ù Ù¡Ù£Ùª Ø¬ÙÙ Ø´Ø±ÙØ· Ø§ÙØªÙØ¯Ù */
(function(){
  "use strict";
  var CSS='html body #view-home .hm-bar{height:15px!important;border-radius:8px!important;position:relative!important;overflow:hidden!important}'+
  'html body #view-home .hm-bar #hmQpct{position:absolute!important;top:0!important;bottom:0!important;left:0!important;right:auto!important;height:15px!important;line-height:15px!important;padding:0 7px!important;margin:0!important;font-size:10px!important;font-weight:700!important;z-index:4!important;pointer-events:none!important;display:block!important}'+
  'html body #view-home .hm-cf{gap:8px!important}';
  function inject(){ if(document.getElementById('p658css'))return; var s=document.createElement('style'); s.id='p658css'; s.textContent=CSS; document.head.appendChild(s); }
  function col(){ return document.body.classList.contains('mfx-night')?'#F4F0E8':'#142848'; }
  function move(){
    var bar=document.querySelector('#view-home .hm-bar');
    var pct=document.getElementById('hmQpct');
    if(!bar||!pct)return;
    if(pct.parentElement!==bar)bar.appendChild(pct);
    var want=col();
    if(pct.style.getPropertyValue('color')!==want)pct.style.setProperty('color',want,'important');
    pct.style.setProperty('font-size','10px','important');
    pct.style.setProperty('position','absolute','important');
  }
  function boot(){
    inject();move();
    try{new MutationObserver(move).observe(document.body,{childList:true,subtree:true,characterData:true});}catch(e){}
    setInterval(move,900);
    setTimeout(move,1500);setTimeout(move,4000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
