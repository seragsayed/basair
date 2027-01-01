/* build 684 - strip 677-683 compensation, navy surah cards (both modes), gold triangle, toTop cream */
(function(){
  var kill=['b677','b678','b679','b680','b681','b682','b683'];
  function strip(){
    for(var i=0;i<kill.length;i++){
      var e=document.getElementById(kill[i]);
      if(e&&e.parentNode)e.parentNode.removeChild(e);
    }
  }
  var css=[
   'html body .qcard{background:#142848!important;border:1px solid rgba(224,176,36,.28)!important}',
   'html body .qcard .qt b{color:#F4F0E8!important}',
   'html body .qcard .qt span{color:rgba(244,240,232,.72)!important}',
   'html body .qcard .qplay{background:transparent!important;border:0!important;width:36px!important;height:36px!important}',
   'html body .qcard .qplay svg{fill:#E0B024!important;stroke:none!important}',
   'html body #toTop,html body[data-theme="navy"] #toTop{background:#F4F0E8!important;border:1.5px solid #E0B024!important;color:#142848!important;border-radius:14px!important}',
   'html body #toTop svg,html body[data-theme="navy"] #toTop svg{stroke:#142848!important;fill:none!important}'
  ].join('\n');
  function add(){
    strip();
    var s=document.getElementById('b684');
    if(!s){s=document.createElement('style');s.id='b684';document.head.appendChild(s);}
    s.textContent=css;
    var t=document.getElementById('toTop');
    if(t){
      if(t.parentNode!==document.body)document.body.appendChild(t);
      t.style.setProperty('position','fixed','important');
      t.style.setProperty('top','auto','important');
      t.style.setProperty('left','auto','important');
      t.style.setProperty('bottom','calc(24px + env(safe-area-inset-bottom,0px))','important');
      t.style.setProperty('right','calc(12px + 44px + env(safe-area-inset-right,0px))','important');
    }
  }
  function boot(){add(); setTimeout(add,600); setTimeout(add,1800); setTimeout(add,3500); setTimeout(add,6000);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
  var n=0; var iv=setInterval(function(){strip();n++;if(n>60)clearInterval(iv);},300);
})();
