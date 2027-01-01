/* v671 — المصحف: حقل البحث (نص كريمي + حد ذهبي) + تباين تبويبات qseg في الليلي */
(function(){
  "use strict";
  var CSS=
  'html body #view-quran input[placeholder*="بحث"]{color:#F4F0E8!important;border:1.5px solid rgba(224,176,36,.45)!important;max-height:46px!important;border-radius:10px!important;background:rgba(244,240,232,.06)!important}'+
  'html body #view-quran input[placeholder*="بحث"]::placeholder{color:rgba(244,240,232,.62)!important;opacity:1!important}'+
  'html body:not(.mfx-night) #view-quran input[placeholder*="بحث"]{color:#142848!important;border-color:rgba(20,40,72,.22)!important;background:rgba(20,40,72,.04)!important}'+
  'html body:not(.mfx-night) #view-quran input[placeholder*="بحث"]::placeholder{color:rgba(20,40,72,.55)!important}'+
  'html body.mfx-night .qseg button:not(.on){color:#F4F0E8!important;border-color:rgba(244,240,232,.30)!important}'+
  'html body.mfx-night .qseg button.on{background:#E0B024!important;border-color:#E0B024!important;color:#142848!important}'+
  'html body #toTop svg{fill:none!important;stroke:currentColor!important;stroke-width:2!important;stroke-linecap:round!important;stroke-linejoin:round!important}';
  'html body #view-home .hm-bar{height:16px!important;border-radius:8px!important;position:relative!important;overflow:hidden!important;background:rgba(244,240,232,.14)!important}'+'html body:not(.mfx-night) #view-home .hm-bar{background:rgba(20,40,72,.10)!important}'+'html body #view-home .hm-bar #hmQpct{position:absolute!important;top:0!important;left:0!important;right:0!important;bottom:0!important;display:flex!important;align-items:center!important;justify-content:center!important;height:16px!important;line-height:16px!important;margin:0!important;padding:0!important;font-size:10px!important;font-weight:700!important;z-index:5!important;pointer-events:none!important}';
  'html body:not(.mfx-night) .qseg button.on{background:#E0B024!important;border-color:#E0B024!important;color:#142848!important}';
  function css(){var s=document.getElementById('v671css');if(s)return;s=document.createElement('style');s.id='v671css';s.textContent=CSS;document.head.appendChild(s);}
  function pct(){
    var bar=document.querySelector('#view-home .hm-bar'),p=document.getElementById('hmQpct');
    if(!bar||!p)return;
    if(p.parentElement!==bar)bar.appendChild(p);
    p.style.setProperty('color',document.body.classList.contains('mfx-night')?'#F4F0E8':'#142848','important');
  }
  function boot(){css();pct();setTimeout(function(){css();pct();},1200);setTimeout(function(){css();pct();},3500);setInterval(pct,900);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
