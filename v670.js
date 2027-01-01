/* v670 — أذكار: كارت التقدم مضغوط · أيقونات «أذكار أخرى» ذهبي · شيل العنوان المكرر */
(function(){
  "use strict";
  var CSS=
  'html body #view-adhkar .card.p26-hide{padding:10px 14px!important;min-height:0!important;height:auto!important}'+
  'html body #view-adhkar .card.p26-hide .shead{margin:0!important;padding:0!important;min-height:0!important;height:auto!important;align-items:center!important}'+
  'html body #view-adhkar .card.p26-hide .stitle{font-size:13.5px!important;line-height:1.25!important}'+
  'html body #view-adhkar .card.p26-hide .chip{font-size:11px!important;padding:4px 10px!important;line-height:1.2!important}'+
  'html body #view-adhkar .card.p26-hide > div[style]{margin-top:8px!important}'+
  'html body #p26Wrap svg,html body #p26Wrap svg *{stroke:#E0B024!important;color:#E0B024!important}'+
  'html body #p26Wrap svg[fill]:not([fill="none"]){fill:#E0B024!important}'+
  'html body #view-adhkar.adh-open .v2-phead > span{display:none!important}';
  function css(){var s=document.getElementById('v670css');if(s)return;s=document.createElement('style');s.id='v670css';s.textContent=CSS;document.head.appendChild(s);}
  function boot(){css();setTimeout(css,1200);setTimeout(css,3500);setTimeout(css,7000);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
