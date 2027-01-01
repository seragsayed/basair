/* build 680 - toTop clears nav+mini dynamically, mini player svg size/fill explicit */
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
   'html body #mini svg{width:20px!important;height:20px!important;flex:0 0 20px!important}',
   'html body #mini #miniIcon path,html body #mini #miniPause path,html body #mini #miniOpen path{fill:currentColor!important;stroke:none!important}',
   'html body #mini #miniIcon,html body #mini #miniPause{color:#F4F0E8!important}',
   'html body #mini #mpArt svg{fill:currentColor!important;color:#F4F0E8!important}'
  ].join('\n');
  function add(){
    var s=document.getElementById('b680');
    if(!s){s=document.createElement('style');s.id='b680';document.head.appendChild(s);}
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
