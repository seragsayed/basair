/* v668 — تمركز سهم زر «فوق» + دفاع ضد أي عنصر فاضي في «المزيد» */
(function(){
  "use strict";
  var CSS=
  'html body #toTop,html body .to-top,html body [class*="totop"]{display:grid!important;place-items:center!important;padding:0!important;line-height:1!important;align-items:center!important;justify-content:center!important}'+
  'html body #toTop svg,html body #toTop i,html body #toTop span,html body [class*="totop"] svg{width:22px!important;height:22px!important;margin:0!important;padding:0!important;display:block!important;position:static!important;transform:none!important}'+
  'html body{padding-bottom:env(safe-area-inset-bottom,0px)!important}'+'html body #mini,html body .mini,html body [class*="mini"],html body nav,html body #toTop{padding-bottom:calc(env(safe-area-inset-bottom,0px))!important}'+'html body #toTop{bottom:calc(16px + env(safe-area-inset-bottom,0px))!important}';
  'html body #view-more > div:empty,html body #view-more > *:empty{display:none!important;height:0!important;margin:0!important;padding:0!important;background:transparent!important;box-shadow:none!important}';
  function css(){var s=document.getElementById('v668css');if(s)return;s=document.createElement('style');s.id='v668css';s.textContent=CSS;document.head.appendChild(s);}
  function boot(){css();setTimeout(css,1200);setTimeout(css,4000);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
