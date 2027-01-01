/* build 690 - toTop: strip app inline style, all layout/colors from CSS; borders 1.5px explicit */
(function(){
  var css=[
   'html body .qcard{background:#142848!important;border:1px solid rgba(224,176,36,.28)!important}',
   'html body .qcard .qt b{color:#F4F0E8!important}',
   'html body .qcard .qt span{color:rgba(244,240,232,.72)!important}',
   'html body .qcard .qplay{background:transparent!important;border:0!important}',
   'html body .qcard .qplay svg{fill:#E0B024!important;stroke:none!important}',
   'html body .qseg{border:1.5px solid rgba(20,40,72,.30)!important}',
   'html body .qseg button:not(.on){border:1.5px solid rgba(20,40,72,.30)!important}',
   'html body .searchbox{border:1.5px solid rgba(20,40,72,.30)!important}',
   'html body .qrail{border:1.5px solid rgba(20,40,72,.30)!important}',
   'html body .qrail button{border:1.5px solid rgba(20,40,72,.30)!important}',
   'html body .b687nav{border:1.5px solid rgba(20,40,72,.30)!important}',
   'html body #view-quran .f-navrow button{border:1.5px solid rgba(20,40,72,.30)!important}',
   'html body.mfx-night .qseg{border:1.5px solid rgba(244,240,232,.30)!important}',
   'html body.mfx-night .qseg button:not(.on){border:1.5px solid rgba(244,240,232,.30)!important}',
   'html body.mfx-night .searchbox{border:1.5px solid rgba(244,240,232,.30)!important}',
   'html body.mfx-night .qrail{border:1.5px solid rgba(244,240,232,.30)!important}',
   'html body.mfx-night .qrail button{border:1.5px solid rgba(244,240,232,.30)!important}',
   'html body.mfx-night .b687nav{border:1.5px solid rgba(244,240,232,.30)!important}',
   'html body.mfx-night #view-quran .f-navrow button{border:1.5px solid rgba(244,240,232,.30)!important}',
   'html body .qrail{background:rgba(244,240,232,.10)!important;border-radius:14px!important;padding:6px!important;overflow-y:auto!important;overflow-x:hidden!important;scrollbar-width:thin!important;box-sizing:border-box!important}',
   'html body:not(.mfx-night) .qrail{background:rgba(20,40,72,.05)!important}',
   'html body #toTop{background:#F4F0E8!important;border:1.5px solid #E0B024!important;color:#142848!important;border-radius:14px!important;position:fixed!important;top:auto!important;left:auto!important;right:calc(72px + env(safe-area-inset-right,0px))!important;bottom:calc(93px + env(safe-area-inset-bottom,0px))!important;z-index:60!important}',
   'html body #toTop svg{stroke:#142848!important;fill:none!important}'
  ].join('\n');
  function stripTop(){
    var t=document.getElementById('toTop');
    if(!t)return;
    if(t.parentNode!==document.body)document.body.appendChild(t);
    if(t.getAttribute('style')!==null)t.removeAttribute('style');
    var sv=t.querySelector('svg');
    if(sv&&sv.getAttribute('style')!==null)sv.removeAttribute('style');
  }
  function markNav(){
    var q=document.querySelectorAll('#view-quran button');
    for(var k=0;k<q.length;k++){
      var tx=(q[k].textContent||'').trim();
      if(tx==='جزء'||tx==='حزب'||tx==='ربع')q[k].classList.add('b687nav');
    }
    var all=[].slice.call(document.querySelectorAll('#view-quran *'));
    for(var i=0;i<all.length;i++){
      if((all[i].textContent||'').trim()==='انتقال سريع'){
        var box=all[i].parentElement; if(!box)continue;
        var btns=box.querySelectorAll('button');
        for(var j=0;j<btns.length;j++)btns[j].classList.add('b687nav');
      }
    }
  }
  function apply(){
    var s=document.getElementById('b690');
    if(!s){s=document.createElement('style');s.id='b690';document.head.appendChild(s);}
    s.textContent=css;
    stripTop(); markNav();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
  window.addEventListener('pageshow',apply);
  document.addEventListener('click',function(){setTimeout(function(){stripTop();markNav();},600);},true);
  window.addEventListener('scroll',stripTop,{passive:true});
})();
