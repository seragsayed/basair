/* build 698 - radio live sheet: cream labels, navy+gold mihrab, vertical fill, back button */
(function(){
  var css=[
   'html body #rxs .r3-card,html body #rxs .r3-card span,html body #rxs .r3-card .r3-ico{color:#F4F0E8!important}',
   'html body #rxs .r3-card .r3-ico svg{fill:#F4F0E8!important;stroke:#F4F0E8!important}',
   'html body #rxs .r3-card.is-on span{color:#F4F0E8!important}',
   'html body #rxs .r3-card .r3-badge{background:#C2352E!important;color:#F4F0E8!important}',
   'html body #rxs .r3-stage > svg{fill:#142848!important;stroke:#E0B024!important}',
   'html body #rxs .r3-stage > svg path,html body #rxs .r3-stage > svg rect,html body #rxs .r3-stage > svg polygon{fill:#142848!important;stroke:#E0B024!important}',
   'html body #rxs .rxs-sheet{display:flex!important;flex-direction:column!important}',
   'html body #rxs .r3-stage{flex:1 1 auto!important;display:flex!important;align-items:center!important;justify-content:center!important;min-height:0!important}',
   'html body #rxs .r3-stations{margin-top:auto!important}',
   'html body #rxs .r3-head{display:flex!important;align-items:center!important;gap:10px!important}',
   'html body #rxs .b698back{width:38px!important;height:38px!important;border-radius:12px!important;border:1.5px solid rgba(224,176,36,.55)!important;background:transparent!important;color:#F4F0E8!important;display:flex!important;align-items:center!important;justify-content:center!important;font-size:18px!important;line-height:1!important;flex:0 0 auto!important;margin-inline-start:auto!important}'
  ].join('\n');
  function back(){
    var sh=document.querySelector('#rxs .rxs-sheet');
    var head=sh?sh.querySelector('.r3-head'):null;
    if(!head)return;
    if(head.querySelector('.b698back'))return;
    var b=document.createElement('button');
    b.type='button';b.className='b698back';b.setAttribute('aria-label','رجوع');b.textContent='✕';
    b.addEventListener('click',function(ev){
      ev.stopPropagation();
      var rx=document.getElementById('rxs');
      if(rx){rx.classList.remove('on');rx.classList.remove('r3');}
    });
    head.appendChild(b);
  }

  function paintArch(){
    var sh=document.querySelector('#rxs .rxs-sheet'); if(!sh)return;
    var svg=sh.querySelector('.r3-stage > svg'); if(!svg)return;
    svg.style.setProperty('fill','#142848','important');
    svg.style.setProperty('stroke','#E0B024','important');
    var kids=svg.querySelectorAll('path,rect,polygon,circle,ellipse,line,polyline');
    for(var i=0;i<kids.length;i++){
      var e=kids[i];
      var f=e.getAttribute('fill');
      if(f&&f!=='none')e.style.setProperty('fill','#142848','important');
      e.style.setProperty('stroke','#E0B024','important');
    }
  }
  function apply(){
    var s=document.getElementById('b698');
    if(!s){s=document.createElement('style');s.id='b698';document.head.appendChild(s);}
    s.textContent=css;
    back(); paintArch();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
  window.addEventListener('pageshow',apply);
  document.addEventListener('click',function(){setTimeout(apply,700);},true);
  var _n=0;var _iv=setInterval(function(){apply();_n++;if(_n>24)clearInterval(_iv);},600);
})();
