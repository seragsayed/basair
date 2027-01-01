/* build 677 - toTop fixed, qrail frame, search box border, f-navrow borders */
(function(){
  var css = [
   'html body #toTop{position:fixed!important;right:calc(12px + 44px + env(safe-area-inset-right,0px))!important;bottom:calc(var(--nav-h,0px) + var(--mini-h,0px) + 24px + env(safe-area-inset-bottom,0px))!important;z-index:60!important}',
   'html body #view-quran .qrail{background:rgba(244,240,232,.10)!important;border:1px solid rgba(244,240,232,.28)!important;border-radius:12px!important;padding:4px 2px!important;box-sizing:border-box!important}',
   'html body:not(.mfx-night) #view-quran .qrail{background:rgba(20,40,72,.05)!important;border-color:rgba(20,40,72,.18)!important}',
   'html body #view-quran .qrail > *{border-radius:8px!important}',
   'html body #view-quran .searchbox.qsearch{border:1.5px solid rgba(244,240,232,.28)!important;border-radius:14px!important;padding:0 12px!important;box-sizing:border-box!important;height:46px!important;max-height:46px!important;overflow:hidden!important}',
   'html body:not(.mfx-night) #view-quran .searchbox.qsearch{border-color:rgba(20,40,72,.18)!important}',
   'html body #view-quran .searchbox.qsearch > svg{width:18px!important;height:18px!important;min-width:18px!important;flex:0 0 18px!important}',
   'html body #view-quran #fNavRow button{border:1.5px solid rgba(244,240,232,.28)!important;border-radius:10px!important;padding:6px 10px!important}',
   'html body:not(.mfx-night) #view-quran #fNavRow button{border-color:rgba(20,40,72,.18)!important}'
  ].join('\n');
  function add(){
    var s=document.getElementById('b677');
    if(!s){s=document.createElement('style');s.id='b677';document.head.appendChild(s);}
    s.textContent=css;
    var t=document.getElementById('toTop');
    if(t){t.style.position='fixed';}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
  setTimeout(add,1200); setTimeout(add,3000);
})();
