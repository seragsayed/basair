/* build 689 - toTop: strip app inline styles; borders 1.5px longhand */
(function(){
  var css=[
   'html body .qcard{background:#142848!important;border:1px solid rgba(224,176,36,.28)!important}',
   'html body .qcard .qt b{color:#F4F0E8!important}',
   'html body .qcard .qt span{color:rgba(244,240,232,.72)!important}',
   'html body .qcard .qplay{background:transparent!important;border:0!important}',
   'html body .qcard .qplay svg{fill:#E0B024!important;stroke:none!important}',
   'html body .qseg,html body .qseg button:not(.on),html body .searchbox,html body .qrail,html body .qrail button,html body .b687nav{border-style:solid!important;border-width:1.5px!important;border-color:rgba(20,40,72,.30)!important}',
   'html body.mfx-night .qseg,html body.mfx-night .qseg button:not(.on),html body.mfx-night .searchbox,html body.mfx-night .qrail,html body.mfx-night .qrail button,html body.mfx-night .b687nav{border-color:rgba(244,240,232,.30)!important}',
   'html body .qrail{background:rgba(244,240,232,.10)!important;border-radius:14px!important;padding:6px!important;overflow-y:auto!important;overflow-x:hidden!important;scrollbar-width:thin!important;box-sizing:border-box!important}',
   'html body:not(.mfx-night) .qrail{background:rgba(20,40,72,.05)!important}',
   'html body #toTop{background:#F4F0E8!important;border:1.5px solid #E0B024!important;color:#142848!important;border-radius:14px!important;position:fixed!important;top:auto!important;left:auto!important;right:calc(72px + env(safe-area-inset-right,0px))!important;bottom:calc(93px + env(safe-area-inset-bottom,0px))!important;z-index:60!important}',
   'html body #toTop svg{stroke:#142848!important;fill:none!important}'
  ].join('\n');
  function fixTop(){
    var t=document.getElementById('toTop');
    if(!t)return;
    if(t.parentNode!==document.body)document.body.appendChild(t);
    ['background','background-color','border','border-color','border-width','border-style','color','top','left'].forEach(function(k){try{t.style.removeProperty(k);}catch(e){}});
    t.style.setProperty('background','#F4F0E8','important');
    t.style.setProperty('border','1.5px solid #E0B024','important');
    t.style.setProperty('color','#142848','important');
    t.style.setProperty('position','fixed','important');
    t.style.setProperty('top','auto','important');
    t.style.setProperty('left','auto','important');
    t.style.setProperty('right','calc(72px + env(safe-area-inset-right,0px))','important');
    t.style.setProperty('bottom','calc(93px + env(safe-area-inset-bottom,0px))','important');
    var sv=t.querySelector('svg');
    if(sv){sv.style.setProperty('stroke','#142848','important');sv.style.setProperty('fill','none','important');}
  }
  function apply(){
    var s=document.getElementById('b689');
    if(!s){s=document.createElement('style');s.id='b689';document.head.appendChild(s);}
    s.textContent=css;
    fixTop();
    setTimeout(fixTop,700);setTimeout(fixTop,2000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
  window.addEventListener('pageshow',apply);
  document.addEventListener('click',function(){setTimeout(fixTop,700);},true);
})();
