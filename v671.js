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
  'html body:not(.mfx-night) .qseg button.on{background:#E0B024!important;border-color:#E0B024!important;color:#142848!important}';
  function css(){var s=document.getElementById('v671css');if(s)return;s=document.createElement('style');s.id='v671css';s.textContent=CSS;document.head.appendChild(s);}
  function boot(){css();setTimeout(css,1200);setTimeout(css,3500);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
