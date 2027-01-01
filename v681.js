/* build 681 - surah cards below 400px: flex row, background, meta block, no clipped numbers */
(function(){
  var css = [
   'html body #toTop{position:fixed!important;right:calc(12px + 44px + env(safe-area-inset-right,0px))!important;top:auto!important;left:auto!important;z-index:60!important}',
   'html body #view-quran .qrail{background:rgba(244,240,232,.10)!important;border:1px solid rgba(244,240,232,.28)!important;border-radius:12px!important;padding:3px 4px!important;box-sizing:border-box!important;display:flex!important;flex-wrap:nowrap!important;align-items:center!important;overflow-x:auto!important;overflow-y:hidden!important;height:35px!important;max-height:35px!important}',
   'html body:not(.mfx-night) #view-quran .qrail{background:rgba(20,40,72,.05)!important;border-color:rgba(20,40,72,.18)!important}',
   'html body #view-quran .qrail > *{flex:0 0 auto!important;border-radius:8px!important}',
   'html body #view-quran .searchbox.qsearch{border:1.5px solid rgba(244,240,232,.28)!important;border-radius:14px!important;padding:0 12px!important;box-sizing:border-box!important;height:46px!important;max-height:46px!important;overflow:hidden!important}',
   'html body:not(.mfx-night) #view-quran .searchbox.qsearch{border-color:rgba(20,40,72,.18)!important}',
   'html body #view-quran .searchbox.qsearch > svg{width:18px!important;height:18px!important;min-width:18px!important;flex:0 0 18px!important;fill:currentColor!important;opacity:.85}',
   'html body #view-quran #fNavRow button{border:1.5px solid rgba(244,240,232,.28)!important;border-radius:10px!important;padding:6px 10px!important}',
   'html body:not(.mfx-night) #view-quran #fNavRow button{border-color:rgba(20,40,72,.18)!important}',
   'html body #view-quran .qcard{display:flex!important;flex-direction:row!important;align-items:center!important;gap:10px!important;padding:12px 14px!important;box-sizing:border-box!important;width:100%!important;max-width:100%!important;min-width:0!important;background:rgba(244,240,232,.06)!important;border:1px solid rgba(244,240,232,.16)!important;border-radius:14px!important;margin:0 0 10px!important;overflow:hidden!important}',
   'html body:not(.mfx-night) #view-quran .qcard{background:rgba(20,40,72,.05)!important;border-color:rgba(20,40,72,.16)!important}',
   'html body #view-quran .qcard .qt{flex:1 1 auto!important;min-width:0!important;display:flex!important;flex-direction:column!important;gap:2px!important;overflow:hidden!important;text-align:right!important}',
   'html body #view-quran .qcard .qt b{display:block!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;max-width:100%!important}',
   'html body #view-quran .qcard .qt span{display:block!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;max-width:100%!important;font-size:12px!important;opacity:.8!important}',
   'html body #view-quran .qcard .qrosette{flex:0 0 auto!important;display:flex!important;align-items:center!important;justify-content:center!important;width:36px!important;height:36px!important;box-sizing:border-box!important}',
   'html body #view-quran .qcard .qplay{flex:0 0 auto!important;width:36px!important;height:36px!important;display:flex!important;align-items:center!important;justify-content:center!important}'
  ].join('\n');
  function add(){
    var s=document.getElementById('b681');
    if(!s){s=document.createElement('style');s.id='b681';document.head.appendChild(s);}
    s.textContent=css;
  }
  function fixTop(){
    var t=document.getElementById('toTop');
    if(!t)return;
    if(t.parentNode!==document.body)document.body.appendChild(t);
    var nav=document.querySelector('nav.nav');
    var mini=document.getElementById('mini');
    var navH=nav?nav.getBoundingClientRect().height:0;
    var miniH=(mini&&getComputedStyle(mini).display!=='none')?mini.getBoundingClientRect().height:0;
    var bottom=Math.round(navH+miniH+12);
    t.style.setProperty('position','fixed','important');
    t.style.setProperty('top','auto','important');
    t.style.setProperty('left','auto','important');
    t.style.setProperty('bottom','calc('+bottom+'px + env(safe-area-inset-bottom,0px))','important');
    t.style.setProperty('right','calc(12px + 44px + env(safe-area-inset-right,0px))','important');
  }
  function boot(){ add(); fixTop(); setTimeout(fixTop,800); setTimeout(fixTop,2500); }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
  setInterval(fixTop,1500);
})();
