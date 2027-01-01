/* build 678 - rail no wrap, toTop reparented to body so position:fixed is viewport-based */
(function(){
  var css = [
   'html body #toTop{position:fixed!important;right:calc(12px + 44px + env(safe-area-inset-right,0px))!important;bottom:calc(24px + env(safe-area-inset-bottom,0px))!important;z-index:60!important;top:auto!important;left:auto!important}',
   'html body #view-quran .qrail{background:rgba(244,240,232,.10)!important;border:1px solid rgba(244,240,232,.28)!important;border-radius:12px!important;padding:3px 4px!important;box-sizing:border-box!important;display:flex!important;flex-wrap:nowrap!important;align-items:center!important;overflow-x:auto!important;overflow-y:hidden!important;height:35px!important;max-height:35px!important}',
   'html body:not(.mfx-night) #view-quran .qrail{background:rgba(20,40,72,.05)!important;border-color:rgba(20,40,72,.18)!important}',
   'html body #view-quran .qrail > *{flex:0 0 auto!important;border-radius:8px!important}',
   'html body #view-quran .searchbox.qsearch{border:1.5px solid rgba(244,240,232,.28)!important;border-radius:14px!important;padding:0 12px!important;box-sizing:border-box!important;height:46px!important;max-height:46px!important;overflow:hidden!important}',
   'html body:not(.mfx-night) #view-quran .searchbox.qsearch{border-color:rgba(20,40,72,.18)!important}',
   'html body #view-quran .searchbox.qsearch > svg{width:18px!important;height:18px!important;min-width:18px!important;flex:0 0 18px!important}',
   'html body #view-quran #fNavRow button{border:1.5px solid rgba(244,240,232,.28)!important;border-radius:10px!important;padding:6px 10px!important}',
   'html body:not(.mfx-night) #view-quran #fNavRow button{border-color:rgba(20,40,72,.18)!important}'
  ].join('\n');
  function add(){
    var s=document.getElementById('b678');
    if(!s){s=document.createElement('style');s.id='b678';document.head.appendChild(s);}
    s.textContent=css;
    var t=document.getElementById('toTop');
    if(t && t.parentNode!==document.body){ document.body.appendChild(t); }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
  setTimeout(add,1200); setTimeout(add,3000); setTimeout(add,6000);
})();
