/* build 686 - single design file: navy surah cards, toTop cream+fixed, qrail frame. No timers, no strip. */
(function(){
  var css=[
   'html body .qcard{background:#142848!important;border:1px solid rgba(224,176,36,.28)!important}',
   'html body .qcard .qt b{color:#F4F0E8!important}',
   'html body .qcard .qt span{color:rgba(244,240,232,.72)!important}',
   'html body .qcard .qplay{background:transparent!important;border:0!important}',
   'html body .qcard .qplay svg{fill:#E0B024!important;stroke:none!important}',
   'html body .qrail{background:rgba(244,240,232,.10)!important;border:1px solid rgba(244,240,232,.28)!important;border-radius:14px!important;padding:6px!important;overflow-y:auto!important;overflow-x:hidden!important;scrollbar-width:thin!important;box-sizing:border-box!important}',
   'html body:not(.mfx-night) .qrail{background:rgba(20,40,72,.05)!important;border-color:rgba(20,40,72,.18)!important}',
   'html body .qrail button{background:rgba(244,240,232,.06)!important;border:1px solid rgba(244,240,232,.14)!important}',
   'html body:not(.mfx-night) .qrail button{background:rgba(20,40,72,.04)!important;border-color:rgba(20,40,72,.12)!important}',
   'html body #toTop{background:#F4F0E8!important;border:1.5px solid #E0B024!important;color:#142848!important;border-radius:14px!important;position:fixed!important;top:auto!important;left:auto!important;right:calc(12px + 44px + env(safe-area-inset-right,0px))!important;bottom:calc(93px + env(safe-area-inset-bottom,0px))!important;z-index:60!important}',
   'html body #toTop svg{stroke:#142848!important;fill:none!important}'
  ].join('\n');
  function apply(){
    var s=document.getElementById('b686');
    if(!s){s=document.createElement('style');s.id='b686';document.head.appendChild(s);}
    s.textContent=css;
    var t=document.getElementById('toTop');
    if(t){
      if(t.parentNode!==document.body)document.body.appendChild(t);
      t.style.setProperty('top','auto','important');
      t.style.setProperty('left','auto','important');
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
  window.addEventListener('pageshow',apply);
})();
