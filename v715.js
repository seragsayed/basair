/* build 714 - quran (cards/toTop/borders/rail) + radio live sheet + fajr contrast */
(function(){
  var css=[
   /* ---- quran ---- */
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
   'html body.mfx-night .qseg{border:1.5px solid rgba(244,240,232,.30)!important}',
   'html body.mfx-night .qseg button:not(.on){border:1.5px solid rgba(244,240,232,.30)!important}',
   'html body.mfx-night .searchbox{border:1.5px solid rgba(244,240,232,.30)!important}',
   'html body.mfx-night .qrail{border:1.5px solid rgba(244,240,232,.30)!important}',
   'html body.mfx-night .qrail button{border:1.5px solid rgba(244,240,232,.30)!important}',
   'html body .qrail{background:rgba(244,240,232,.10)!important;border-radius:14px!important;padding:6px!important;overflow-y:auto!important;overflow-x:hidden!important;scrollbar-width:thin!important;box-sizing:border-box!important}',
   'html body:not(.mfx-night) .qrail{background:rgba(20,40,72,.05)!important}',
   'html body #toTop{background:#F4F0E8!important;border:1.5px solid #E0B024!important;color:#142848!important;border-radius:14px!important;position:fixed!important;top:auto!important;left:auto!important;right:calc(12px + env(safe-area-inset-right,0px))!important;bottom:calc(93px + env(safe-area-inset-bottom,0px))!important;z-index:60!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:0!important;line-height:0!important}',
   'html body #toTop svg{stroke:#142848!important;fill:none!important;display:block!important;width:18px!important;height:18px!important;margin:0!important;flex:0 0 auto!important}',
   'html body .seg button:not(.on){border:1.5px solid rgba(20,40,72,.30)!important;background:#F4F0E8!important;color:#142848!important}',
   'html body.mfx-night .seg button:not(.on){border:1.5px solid rgba(244,240,232,.45)!important;background:transparent!important;color:#F4F0E8!important}',
   /* ---- radio live sheet ---- */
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
   'html body #rxs .b714back{width:38px!important;height:38px!important;border-radius:12px!important;border:1.5px solid rgba(224,176,36,.55)!important;background:transparent!important;color:#F4F0E8!important;display:flex!important;align-items:center!important;justify-content:center!important;font-size:18px!important;line-height:1!important;flex:0 0 auto!important;margin-inline-start:auto!important}',
   'html body #rxs input[type=range]{-webkit-appearance:none!important;appearance:none!important;height:6px!important;background:transparent!important}',
   'html body #rxs input[type=range]::-webkit-slider-runnable-track{height:6px!important;border-radius:3px!important;background:rgba(244,240,232,.28)!important}',
   'html body #rxs input[type=range]::-webkit-slider-thumb{-webkit-appearance:none!important;width:22px!important;height:22px!important;border-radius:50%!important;background:#F4F0E8!important;border:2px solid #E0B024!important;margin-top:-8px!important;box-shadow:0 1px 4px rgba(0,0,0,.35)!important}',
   'html body #rxs input[type=range]::-moz-range-track{height:6px!important;border-radius:3px!important;background:rgba(244,240,232,.28)!important}',
   'html body #rxs input[type=range]::-moz-range-thumb{width:22px!important;height:22px!important;border-radius:50%!important;background:#F4F0E8!important;border:2px solid #E0B024!important}',
   'html body #rxs .r3-vol svg,html body #rxs .r3-vol i{color:#F4F0E8!important;fill:#F4F0E8!important;stroke:#F4F0E8!important;opacity:1!important}',
   'html body #rxs .b714mute{width:34px!important;height:34px!important;border-radius:10px!important;border:1.5px solid rgba(224,176,36,.55)!important;background:transparent!important;color:#F4F0E8!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;font-size:15px!important;line-height:1!important;flex:0 0 auto!important;margin-inline-start:8px!important}',
   'html body .adhksrc,html body .adh-src,html body .adhk-src{color:rgba(20,40,72,.62)!important}',
   'html body.mfx-night .adhksrc,html body.mfx-night .adh-src,html body.mfx-night .adhk-src{color:rgba(244,240,232,.72)!important}',
   'html body #view-adhkar .adh-sec .adh-sec-go{color:rgba(20,40,72,.72)!important}',
   'html body.mfx-night #view-adhkar .adh-sec .adh-sec-go{color:rgba(244,240,232,.72)!important}',
   'html body input,html body textarea,html body select{color:#142848!important;background:#F4F0E8!important;border:1.5px solid rgba(20,40,72,.30)!important;caret-color:#142848!important}',
   'html body input::placeholder,html body textarea::placeholder{color:rgba(20,40,72,.75)!important;opacity:1!important}',
   'html[data-theme="navy"] body input,html[data-theme="navy"] body textarea,html[data-theme="navy"] body select,html body.mfx-night input,html body.mfx-night textarea,html body.mfx-night select{color:#F4F0E8!important;background:rgba(244,240,232,.08)!important;border-color:rgba(244,240,232,.30)!important;caret-color:#F4F0E8!important}',
   'html[data-theme="navy"] body input::placeholder,html body.mfx-night input::placeholder{color:rgba(244,240,232,.75)!important;opacity:1!important}',
   'html body #view-settings select,html body select{pointer-events:auto!important;min-height:32px!important;position:relative!important;z-index:2!important}',
   'html body #view-settings .srow,html body #view-settings .srow2{pointer-events:auto!important}',
   'html body #view-adhkar .adh-more-grid{display:grid!important;grid-template-columns:1fr 1fr!important;gap:10px!important;margin:12px 0 0!important}',
   'html body #view-adhkar .adh-more-card{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:4px!important;padding:12px!important;border-radius:14px!important;border:1.5px solid rgba(224,176,36,.45)!important;background:rgba(244,240,232,.06)!important;color:#F4F0E8!important;text-align:right!important;font-size:14px!important}',
   'html body:not(.mfx-night) #view-adhkar .adh-more-card{background:rgba(20,40,72,.04)!important;color:#142848!important;border-color:rgba(20,40,72,.25)!important}',
   'html body #view-adhkar .adh-more-card b{font-weight:700!important}',
   'html body #view-adhkar .adh-more-card span{font-size:11px!important;opacity:.72!important}',
   'html[data-mt="fajr"] #stationMode::before{color:#142848!important}',
   'html[data-mt="fajr"] input::placeholder,html[data-mt="fajr"] textarea::placeholder{color:rgba(20,40,72,.75)!important;opacity:1!important}',
   'html[data-mt="fajr"] .hm-rt > span,html[data-mt="fajr"] nav.nav > button.cfab.on > span.lbl{color:#142848!important}',
   /* ---- fajr contrast ---- */
   'html[data-mt="fajr"] .hm-rt > span{color:#142848!important}',
   'html[data-mt="fajr"] #view-settings .srow2 > label{color:#142848!important}',
   'html[data-mt="fajr"] nav.nav > button.cfab.on > span.lbl{color:#142848!important}',
   'html[data-mt="fajr"] i.adh-sec-go{color:rgba(20,40,72,.72)!important}',
   'html[data-mt="fajr"] #rxVolume > span,html[data-mt="fajr"] #rxStation > span{color:#142848!important}'
  ].join('\n');
  function enforceTop(){
    var t=document.getElementById('toTop');
    if(!t)return;
    if(t.parentNode!==document.body)document.body.appendChild(t);
    t.style.setProperty('position','fixed','important');
    t.style.setProperty('top','auto','important');
    t.style.setProperty('left','auto','important');
    t.style.setProperty('right','calc(12px + env(safe-area-inset-right,0px))','important');
    t.style.setProperty('bottom','calc(93px + env(safe-area-inset-bottom,0px))','important');
    t.style.setProperty('background','#F4F0E8','important');
    t.style.setProperty('border','1.5px solid #E0B024','important');
    t.style.setProperty('color','#142848','important');
    var sv=t.querySelector('svg');
    if(sv){sv.style.setProperty('stroke','#142848','important');sv.style.setProperty('fill','none','important');}
  }
  function guard(node,fn,opts){
    if(!node||!window.MutationObserver)return;
    var mo=new MutationObserver(function(){try{mo.disconnect();}catch(e){} try{fn();}catch(e){} try{mo.observe(node,opts);}catch(e){}});
    try{mo.observe(node,opts);}catch(e){}
  }
  function watchTop(){
    var t=document.getElementById('toTop');
    if(!t||t.__b715w)return;
    t.__b715w=1;
    guard(t,enforceTop,{attributes:true,attributeFilter:['style','class']});
  }
  function backBtn(){
    var sh=document.querySelector('#rxs .rxs-sheet'); if(!sh)return;
    var head=sh.querySelector('.r3-head'); if(!head)return;
    if(head.querySelector('.b714back'))return;
    var b=document.createElement('button');
    b.type='button';b.className='b714back';b.setAttribute('aria-label','رجوع');b.textContent='✕';
    b.addEventListener('click',function(ev){ev.stopPropagation();var rx=document.getElementById('rxs');if(rx){rx.classList.remove('on');rx.classList.remove('r3');}});
    head.appendChild(b);
  }
  function paintArch(){
    var sh=document.querySelector('#rxs .rxs-sheet'); if(!sh)return;
    var svg=sh.querySelector('.r3-stage > svg'); if(!svg)return;
    svg.style.setProperty('fill','#142848','important');
    svg.style.setProperty('stroke','#E0B024','important');
    var kids=svg.querySelectorAll('path,rect,polygon,circle,ellipse,line,polyline');
    for(var i=0;i<kids.length;i++){
      var e=kids[i],f=e.getAttribute('fill');
      if(f&&f!=='none')e.style.setProperty('fill','#142848','important');
      e.style.setProperty('stroke','#E0B024','important');
    }
  }
  function markNav(){
    var q=document.querySelectorAll('button');
    for(var k=0;k<q.length;k++){var tx=(q[k].textContent||'').trim();if(tx==='جزء'||tx==='حزب'||tx==='ربع')q[k].classList.add('b714nav');}
  }
  function alignRail(){
    var rail=document.querySelector('#view-quran .qrail'),cards=document.querySelector('#view-quran .qcards');
    if(!rail||!cards)return;
    var r=rail.getBoundingClientRect(),c=cards.getBoundingClientRect(),d=Math.round(r.top-c.top);
    if(Math.abs(d)>1)rail.style.setProperty('margin-top',d>0?('-'+d+'px'):(''+(-d)+'px'),'important');
  }

  function muteBtn(){
    var vol=document.querySelector('#rxs .r3-vol'); if(!vol)return;
    if(vol.querySelector('.b714mute'))return;
    var aud=document.querySelector('audio');
    var b=document.createElement('button');
    b.type='button';b.className='b714mute';b.setAttribute('aria-label','كتم');
    b.textContent=(aud&&aud.muted)?'\u{1F507}':'\u{1F50A}';
    b.addEventListener('click',function(ev){
      ev.stopPropagation();
      var a=document.querySelector('audio'); if(!a)return;
      a.muted=!a.muted;
      b.textContent=a.muted?'\u{1F507}':'\u{1F50A}';
    });
    vol.appendChild(b);
  }

  function fixInputs(){
    var night=document.body.className.indexOf('mfx-night')>-1||document.documentElement.getAttribute('data-theme')==='navy';
    var ins=document.querySelectorAll('input,textarea,select');
    for(var i=0;i<ins.length;i++){
      var e=ins[i],t=(e.type||'').toLowerCase();
      if(t==='range'||t==='checkbox'||t==='radio'||t==='color'||t==='file')continue;
      if(night){
        e.style.setProperty('color','#F4F0E8','important');
        e.style.setProperty('background','rgba(244,240,232,.08)','important');
        e.style.setProperty('border','1.5px solid rgba(244,240,232,.30)','important');
        e.style.setProperty('caret-color','#F4F0E8','important');
      }else{
        e.style.setProperty('color','#142848','important');
        e.style.setProperty('background','#F4F0E8','important');
        e.style.setProperty('border','1.5px solid rgba(20,40,72,.30)','important');
        e.style.setProperty('caret-color','#142848','important');
      }
    }
  }

  function fixSelects(){
    var ids=['citySel','methodSel','asrSel','minBefore'];
    for(var i=0;i<ids.length;i++){
      var s=document.getElementById(ids[i]);
      if(!s||s.__b714)continue;
      s.__b714=1;
      (function(sel){
        var row=sel.closest('.srow,.srow2,label,div');
        if(row){
          row.style.setProperty('cursor','pointer');
          row.addEventListener('click',function(ev){
            if(ev.target===sel)return;
            ev.preventDefault();
            try{sel.focus({preventScroll:false});}catch(e){sel.focus();}
            try{sel.showPicker?sel.showPicker():sel.click();}catch(e){try{sel.click();}catch(e2){}}
          },false);
        }
      })(s);
    }
  }

  function dedupeTitle(){
    var v=document.getElementById('view-adhkar'); if(!v)return;
    var back=v.querySelector('.p26-back span');
    if(!back)return;
    var txt=(back.textContent||'').trim();
    var others=[].slice.call(v.querySelectorAll('b,h1,h2,.v2-phead b,.stitle')).filter(function(e){return (e.textContent||'').trim()===txt;});
    if(others.length)back.style.setProperty('display','none','important');
  }
  function moreCards(){
    var v=document.getElementById('view-adhkar'); if(!v)return;
    if(v.querySelector('.adh-more-grid'))return;
    var host=v.querySelector('#adhSecs')||v.querySelector('.adh-secs');
    if(!host)return;
    var data=[['حج وعمرة','أذكار المناسك'],['طعام ونوم','آداب اليوم'],['سفر','دعاء الطريق'],['ختم القرآن','بعد الختم']];
    var grid=document.createElement('div'); grid.className='adh-more-grid';
    data.forEach(function(d){
      var b=document.createElement('button');
      b.type='button'; b.className='adh-more-card';
      var t=document.createElement('b'); t.textContent=d[0];
      var sp=document.createElement('span'); sp.textContent=d[1];
      b.appendChild(t); b.appendChild(sp);
      b.addEventListener('click',function(){
        var sec=document.querySelector('.adh-sec[data-sec="more"]');
        if(sec)sec.click();
      });
      grid.appendChild(b);
    });
    host.parentNode.insertBefore(grid, host.nextSibling);
  }
  function rxVol(){
    ['rxVolume','rxStation'].forEach(function(id){
      var box=document.getElementById(id); if(!box)return;
      var sp=box.querySelector('span'); if(!sp)return;
      var night=document.body.className.indexOf('mfx-night')>-1;
      if(sp.getAttribute('style')!==null)sp.removeAttribute('style');
      sp.style.setProperty('color', night?'#F4F0E8':'#142848');
      if(!sp.__b715w){sp.__b715w=1;guard(sp,function(){var n=document.body.className.indexOf('mfx-night')>-1;if(sp.getAttribute('style')!==null)sp.removeAttribute('style');sp.style.setProperty('color',n?'#F4F0E8':'#142848');},{attributes:true,attributeFilter:['style']});}
    });
  }

  function fajrFix(){
    var isFajr=document.documentElement.getAttribute('data-mt')==='fajr';
    if(!isFajr)return;
    var els=[].slice.call(document.querySelectorAll('.hm-rt > span, nav.nav > button.cfab.on > span.lbl, .hm-rt b, #stationMode'));
    for(var i=0;i<els.length;i++){
      els[i].style.setProperty('color','#142848','important');
      els[i].style.setProperty('-webkit-text-fill-color','#142848','important');
    }
  }
  function apply(){
    var s=document.getElementById('b714');
    if(!s){s=document.createElement('style');s.id='b714';document.head.appendChild(s);}
    s.textContent=css;
    enforceTop();watchTop();markNav();backBtn();paintArch();alignRail();muteBtn();fixInputs();fixSelects();dedupeTitle();moreCards();rxVol();fajrFix();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
  window.addEventListener('pageshow',apply);
  document.addEventListener('click',function(){setTimeout(apply,700);},true);
  window.addEventListener('scroll',function(){enforceTop();},{passive:true});
  guard(document.body,apply,{childList:true,subtree:false});
  document.addEventListener('visibilitychange',apply);
  setTimeout(apply,900); setTimeout(apply,2400);
})();

