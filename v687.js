/* build 687 - explicit borders (qseg / searchbox / qrail / quick-jump buttons) + toTop right 72px */
(function(){
  var css=[
   'html body .qcard{background:#142848!important;border:1px solid rgba(224,176,36,.28)!important}',
   'html body .qcard .qt b{color:#F4F0E8!important}',
   'html body .qcard .qt span{color:rgba(244,240,232,.72)!important}',
   'html body .qcard .qplay{background:transparent!important;border:0!important}',
   'html body .qcard .qplay svg{fill:#E0B024!important;stroke:none!important}',
   'html body .qseg,html body .qseg button:not(.on),html body .searchbox,html body .qrail,html body .qrail button,html body .b687nav{border:1.5px solid rgba(20,40,72,.30)!important}',
   'html body.mfx-night .qseg,html body.mfx-night .qseg button:not(.on),html body.mfx-night .searchbox,html body.mfx-night .qrail,html body.mfx-night .qrail button,html body.mfx-night .b687nav{border:1.5px solid rgba(244,240,232,.30)!important}',
   'html body .qrail{background:rgba(244,240,232,.10)!important;border-radius:14px!important;padding:6px!important;overflow-y:auto!important;overflow-x:hidden!important;scrollbar-width:thin!important;box-sizing:border-box!important}',
   'html body:not(.mfx-night) .qrail{background:rgba(20,40,72,.05)!important}',
   'html body .qrail button{background:rgba(244,240,232,.06)!important}',
   'html body:not(.mfx-night) .qrail button{background:rgba(20,40,72,.04)!important}',
   'html body #toTop{background:#F4F0E8!important;border:1.5px solid #E0B024!important;color:#142848!important;border-radius:14px!important;position:fixed!important;top:auto!important;left:auto!important;right:calc(72px + env(safe-area-inset-right,0px))!important;bottom:calc(93px + env(safe-area-inset-bottom,0px))!important;z-index:60!important}',
   'html body #toTop svg{stroke:#142848!important;fill:none!important}'
  ].join('\n');
  function markNav(){
    var all=[].slice.call(document.querySelectorAll('#view-quran *'));
    for(var i=0;i<all.length;i++){
      var t=(all[i].textContent||'').trim();
      if(t.indexOf('انتقال سريع')===0||t==='انتقال سريع'){
        var box=all[i].parentElement;
        if(!box)continue;
        var btns=box.querySelectorAll('button');
        for(var j=0;j<btns.length;j++)btns[j].classList.add('b687nav');
      }
    }
    var q=document.querySelectorAll('#view-quran button');
    for(var k=0;k<q.length;k++){
      var tx=(q[k].textContent||'').trim();
      if(tx==='جزء'||tx==='حزب'||tx==='ربع')q[k].classList.add('b687nav');
    }
  }
  function apply(){
    var s=document.getElementById('b687');
    if(!s){s=document.createElement('style');s.id='b687';document.head.appendChild(s);}
    s.textContent=css;
    var t=document.getElementById('toTop');
    if(t){
      if(t.parentNode!==document.body)document.body.appendChild(t);
      t.style.setProperty('top','auto','important');
      t.style.setProperty('left','auto','important');
      t.style.setProperty('right','calc(72px + env(safe-area-inset-right,0px))','important');
      t.style.setProperty('bottom','calc(93px + env(safe-area-inset-bottom,0px))','important');
    }
    markNav();
    setTimeout(markNav,1200);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
  window.addEventListener('pageshow',apply);
  document.addEventListener('click',function(){setTimeout(markNav,600);},true);
})();
