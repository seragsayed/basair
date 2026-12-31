/* راديو بصائر — شاشة منبثقة من تحت بشكل المرجع، وقرصين بيتلفّوا بالصبع (الصوت/المحطة). */
(function(){
  var NAVY='#142848', GOLD='#E0B024', CREAM='#F4F0E8', HAIR='rgba(14,33,51,.14)';
  var CSS=[
  '#rxs{position:fixed;inset:0;z-index:99990;display:none;direction:rtl}',
  '#rxs.on{display:block}',
  '#rxs .rxs-bd{position:absolute;inset:0;background:rgba(20,40,72,.55);opacity:0;transition:opacity .25s}',
  '#rxs.on .rxs-bd{opacity:1}',
  '#rxs .rxs-sheet{position:absolute;left:0;right:0;bottom:0;margin:0 auto;max-width:470px;background:'+CREAM+';',
  '  border-radius:24px 24px 0 0;padding:12px 14px calc(12px + env(safe-area-inset-bottom));',
  '  box-shadow:0 -20px 44px -22px rgba(20,40,72,.65);transform:translateY(103%);',
  '  transition:transform .3s cubic-bezier(.22,.8,.24,1);font-family:"El Messiri","Segoe UI",Tahoma,sans-serif;color:'+NAVY+'}',
  '#rxs.on .rxs-sheet{transform:translateY(0)}',
  '#rxs .rxs-grab{width:44px;height:4px;border-radius:3px;background:rgba(14,33,51,.18);margin:2px auto 8px}',
  '#rxs .rxs-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}',
  '#rxs .rxs-title{font-size:15px;font-weight:700}',
  '#rxs .rxs-chip{display:inline-flex;align-items:center;gap:6px;background:rgba(14,33,51,.07);',
  '  border-radius:999px;padding:5px 10px;font-size:11px;color:#142848;max-width:46%}',
  '#rxs .rxs-chip i{width:6px;height:6px;border-radius:50%;background:#E0B024;flex:none}',
  '#rxs .rxs-chip.ok i{background:#1f8a5b}#rxs .rxs-chip.warn i{background:#b4762a}#rxs .rxs-chip.bad i{background:#a8322a}',
  '#rxs .rxs-x{width:30px;height:30px;border-radius:50%;border:1px solid '+HAIR+';background:#F4F0E8;color:'+NAVY+';',
  '  font-size:13px;line-height:1;display:flex;align-items:center;justify-content:center;padding:0}',
  '#rxs .rxs-fm{background:'+NAVY+';border-radius:16px;padding:10px 12px 12px;position:relative;overflow:hidden}',
  '#rxs .rxs-dial{direction:ltr;position:relative}',
  '#rxs .rxs-scale{display:flex;justify-content:space-between;font-size:9.5px;color:rgba(244,238,223,.62);padding:0 2px}',
  '#rxs .rxs-ticks{position:relative;height:16px;margin:3px 0 6px}',
  '#rxs .rxs-ticks i{position:absolute;top:0;width:1px;height:8px;background:rgba(244,238,223,.42)}',
  '#rxs .rxs-ticks i.b{height:13px;background:rgba(244,238,223,.7)}',
  '#rxs .rxs-needle{position:absolute;top:22px;width:2px;height:26px;background:'+GOLD+';border-radius:2px;',
  '  box-shadow:0 0 8px rgba(224,176,36,.9);transform:translateX(-50%);transition:left .2s}',
  '#rxs .rxs-fmrow{display:flex;align-items:center;gap:10px;margin-top:6px}',
  '#rxs .rxs-freq{font-size:15px;font-weight:700;color:'+GOLD+';font-variant-numeric:tabular-nums;flex:none}',
  '#rxs .rxs-nm{font-size:14px;font-weight:600;color:#F4EEDF;line-height:1.3}',
  '#rxs .rxs-sub{font-size:10.5px;color:rgba(244,238,223,.6);margin-top:2px}',
  '#rxs .rxs-grille{height:38px;margin:12px 2px 4px;border-radius:6px;',
  '  background-image:radial-gradient(rgba(27,51,87,.42) 1.1px,transparent 1.2px);background-size:9px 9px;background-position:2px 2px}',
  '#rxs .rxs-knobs{direction:rtl;display:flex;align-items:center;justify-content:space-between;gap:6px;margin:4px 6px 0}',
  '#rxs .rxs-knob{width:64px;height:64px;border-radius:50%;border:0;padding:0;position:relative;flex:none;',
  '  display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 38% 32%,#1B3357,'+NAVY+' 72%);',
  '  box-shadow:0 8px 16px -10px rgba(14,33,51,.9),inset 0 1px 2px rgba(255,255,255,.18);touch-action:none;',
  '  cursor:grab}',
  '#rxs .rxs-knob i{position:absolute;left:50%;top:4px;width:2px;height:9px;border-radius:2px;background:'+GOLD+';',
  '  transform-origin:50% 28px;transform:translate(-50%,0) rotate(0deg);box-shadow:0 0 6px rgba(224,176,36,.8)}',
  '#rxs .rxs-kw{display:flex;flex-direction:column;align-items:center;gap:7px;flex:none}',
  '#rxs .rxs-kw>span{font-size:11px;color:'+NAVY+';white-space:nowrap}',
  '#rxs .rxs-knob svg{width:24px;height:24px;fill:none;stroke:'+GOLD+';stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
  '#rxs .rxs-play{width:74px;height:74px;border-radius:50%;border:0;padding:0;flex:none;background:'+GOLD+';',
  '  display:flex;align-items:center;justify-content:center;box-shadow:0 12px 22px -12px rgba(224,176,36,.95)}',
  '#rxs .rxs-play svg{width:26px;height:26px;fill:'+NAVY+';display:block}',
  '#rxs .rxs-foot{direction:ltr;display:flex;align-items:center;justify-content:space-between;margin:30px 4px 0;font-size:11px;color:'+NAVY+'}',
  '#rxs .rxs-star{width:30px;height:30px;border-radius:50%;border:1px solid '+HAIR+';background:#F4F0E8;color:'+NAVY+';font-size:14px;line-height:1;padding:0}',
  '#rxs .rxs-star.on{background:'+GOLD+';border-color:'+GOLD+';color:'+NAVY+'}',
  '#rxs .rxs-pct{font-variant-numeric:tabular-nums;font-weight:700;color:'+NAVY+'}',
  '#rxs .rxs-mid{color:rgba(20,40,72,.72)}',
  '#rxs .rxs-mid{flex:1;text-align:center}'
  ].join('');

  function injectCSS(){
    if(document.getElementById('rxsCss')) return;
    var s=document.createElement('style'); s.id='rxsCss'; s.textContent=CSS;
    document.head.appendChild(s);
  }
  var au=null, rows=[], isOpen=false, tick=null, prevView=null;
  var VOL_KEY='mt_radio_vol';
  function volOK(){ var a=audio(); if(!a) return false; var x=a.volume; try{ a.volume=0.5; var ok=Math.abs(a.volume-0.5)<0.02; a.volume=x; return ok; }catch(e){ return false; } }
  function applySavedVol(){ var a=audio(); if(!a||!volOK()) return; var v=parseFloat(localStorage.getItem(VOL_KEY)); if(isFinite(v)) a.volume=Math.max(0,Math.min(1,v)); }
  function audio(){ if(!au) au=document.getElementById('audio'); return au; }
  function stationRows(){
    rows=[].slice.call(document.querySelectorAll('#stationList .srow'));
    return rows;
  }
  function curIdx(){
    var nm=(document.getElementById('stationName')||{}).textContent||'';
    for(var i=0;i<rows.length;i++){ var n=rows[i].querySelector('.nm'); if(n && n.textContent.trim()===nm.trim()) return i; }
    return 0;
  }
  var KNOWN={'إذاعة القرآن الكريم من القاهرة':'93.6','إذاعة القرآن الكريم — لبنان 93.3':'93.3'};
  function freqFor(i,n){
    var nm=rows[i]?rows[i].querySelector('.nm').textContent.trim():'';
    if(KNOWN[nm]) return KNOWN[nm];
    if(n<2) return '93.6';
    return (88+(i/(n-1))*20).toFixed(1);
  }

  function build(){
    if(document.getElementById('rxs')) return;
    var d=document.createElement('div'); d.id='rxs'; d.setAttribute('aria-hidden','true');
    d.innerHTML=
      '<div class="rxs-bd" data-x="1"></div>'+
      '<div class="rxs-sheet" role="dialog" aria-label="إذاعة القرآن">'+
        '<div class="rxs-grab"></div>'+
        '<div class="rxs-head">'+
          '<button class="rxs-x" id="rxsClose" aria-label="إغلاق" data-x="1">&#10005;</button>'+
          '<span class="rxs-title">إذاعة القرآن</span>'+
          '<span class="rxs-chip" id="rxsChip"><i></i><b id="rxsChipT">متوقف</b></span>'+
        '</div>'+
        '<div class="rxs-fm">'+
          '<div class="rxs-dial">'+
            '<div class="rxs-scale" data-latin="1"><span>88</span><span>92</span><span>96</span><span>100</span><span>104</span><span>108</span></div>'+
            '<div class="rxs-ticks" id="rxsTicks"></div>'+
            '<div class="rxs-needle" id="rxsNeedle" style="left:28%"></div>'+
          '</div>'+
          '<div class="rxs-fmrow"><b class="rxs-freq" id="rxsFreq" data-latin="1">93.6</b>'+
            '<div><div class="rxs-nm" id="rxsName">إذاعة القرآن الكريم من القاهرة</div>'+
            '<div class="rxs-sub" id="rxsSub">بث إنترنت مباشر</div></div></div>'+
        '</div>'+
        '<div class="rxs-grille"></div>'+
        '<div class="rxs-knobs">'+
          '<div class="rxs-kw"><button class="rxs-knob" id="rxsSt" aria-label="المحطة"><i></i>'+
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 10.5v3M12 13.5a4.5 4.5 0 0 1 4.5 4.5v2h-9v-2A4.5 4.5 0 0 1 12 13.5zM4 21h16M8.5 8.5a5 5 0 0 1 7 0"/></svg>'+
          '</button><span>المحطة</span></div>'+
          '<button class="rxs-play" id="rxsPlay" aria-label="تشغيل"><svg viewBox="0 0 24 24" aria-hidden="true"><path id="rxsPlayPath" d="M8 5.4v13.2l11.2-6.6z"/></svg></button>'+
          '<div class="rxs-kw"><button class="rxs-knob" id="rxsVol" aria-label="الصوت"><i></i>'+
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3L11.5 6v12L7 14.5H4zM15 9a4.5 4.5 0 0 1 0 6M17.6 6.4a8 8 0 0 1 0 11.2"/></svg>'+
          '</button><span>الصوت</span></div>'+
        '</div>'+
        '<div class="rxs-foot">'+
          '<button class="rxs-star" id="rxsStar" aria-label="مفضلة">&#9733;</button>'+
          '<span class="rxs-mid" id="rxsMid">بث إنترنت · 24 ساعة</span>'+
          '<b class="rxs-pct" id="rxsPct" data-latin="1">100%</b>'+
        '</div>'+
      '</div>';
    document.body.appendChild(d);
    var tk='';
    for(var i=0;i<=40;i++){ tk+='<i class="'+(i%5===0?'b':'')+'" style="left:'+(i/40*100).toFixed(2)+'%"></i>'; }
    d.querySelector('#rxsTicks').innerHTML=tk;
    d.addEventListener('click',function(e){ if(e.target.getAttribute('data-x')) close(); });
    d.querySelector('#rxsClose').addEventListener('click',close);
    d.querySelector('#rxsPlay').addEventListener('click',function(){
      var b=document.getElementById('playBtn'); if(b) b.click();
      setTimeout(sync,120);
    });
    d.querySelector('#rxsStar').addEventListener('click',function(){
      var i=curIdx(), r=rows[i]; if(!r) return;
      var st=r.querySelector('.star'); if(st) st.click();
      setTimeout(sync,150);
    });
    wireKnob(d.querySelector('#rxsVol'), setVolume);
    wireKnob(d.querySelector('#rxsSt'), setStation);
    if(!volOK()) muteMode(d.querySelector('#rxsVol'));
    var vkw=d.querySelector('#rxsVol');
    if(vkw&&vkw.parentNode&&!vkw.parentNode.querySelector('.rxs-volpct')){
      var vb=document.createElement('b'); vb.className='rxs-volpct';
      vb.style.cssText='display:block;font-size:11.5px;font-weight:800;color:#E0B024;line-height:1';
      vkw.parentNode.appendChild(vb);
    }
    ['playing','pause','waiting','error','loadedmetadata'].forEach(function(ev){
      var a=audio(); if(a) a.addEventListener(ev,function(){ if(isOpen) sync(); });
    });
  }

  /* لو الجهاز مش بيسمح بتغيير الصوت برمجيًا (iOS) القرص يبقى كتم/إلغاء كتم بدل ما يبقى ميت */
  function muteMode(el){
    if(!el) return; el.__mute=1;
    var sv=el.querySelector('svg');
    if(sv) sv.innerHTML='<path d="M4 9.5h3L11.5 6v12L7 14.5H4z"/><path d="M15.5 9.5l4 5M19.5 9.5l-4 5"/>';
    el.setAttribute('aria-label','كتم الصوت');
    var lb=el.parentNode?el.parentNode.querySelector('span'):null;
    if(lb) lb.textContent='كتم';
    el.addEventListener('pointerup',function(){
      var a=audio(); if(!a) return;
      a.muted=!a.muted;
      var k=el.querySelector('i'); if(k) k.style.transform='translate(-50%,0) rotate('+(-135+(a.muted?0:270))+'deg)';
      var p=document.getElementById('rxsPct'); if(p) p.textContent=a.muted?'مكتوم':'صوت';
      var vb2=document.querySelector('#rxs .rxs-volpct'); if(vb2) vb2.textContent=a.muted?'مكتوم':'شغال';
      el.setAttribute('aria-label',a.muted?'إلغاء الكتم':'كتم الصوت');
    });
  }
  /* إيقاف تلقائي: خروج التطبيق من قدام أو أي حاجة بتاخد المايك */
  var resumeHidden=false, resumeMic=false, micHeld=0;
  function pauseIt(why){
    var a=audio(); if(!a||a.paused) return;
    a.pause();
    if(why==='hidden') resumeHidden=true; else resumeMic=true;
    if(isOpen) sync();
  }
  function resumeIt(){
    var a=audio(); if(!a||document.hidden) return;
    if(resumeHidden){ resumeHidden=false; var p=a.play(); if(p&&p.catch) p.catch(function(){}); }
    else if(resumeMic&&micHeld<=0){ resumeMic=false; var q=a.play(); if(q&&q.catch) q.catch(function(){}); }
  }
  function wireGuards(){
    try{ if(navigator.audioSession) navigator.audioSession.type='playback'; }catch(e){}
    document.addEventListener('visibilitychange',function(){
      if(document.hidden){ pauseIt('hidden'); } else { resumeIt(); if(isOpen) sync(); }
    });
    window.addEventListener('pagehide',function(){ pauseIt('hidden'); });
    var md=navigator.mediaDevices;
    if(md&&typeof md.getUserMedia==='function'&&!md.__mtMic){
      md.__mtMic=1;
      var orig=md.getUserMedia.bind(md);
      md.getUserMedia=function(c){
        var wants=!c||c.audio!==false;
        return orig(c).then(function(st){
          if(wants){
            micHeld++; pauseIt('mic');
            st.getAudioTracks().forEach(function(t){ t.addEventListener('ended',function(){ micHeld=Math.max(0,micHeld-1); resumeIt(); }); });
          }
          return st;
        });
      };
    }
    var a=audio();
    if(a){ a.addEventListener('play',function(){ resumeHidden=false; resumeMic=false; }); }
  }
  function wireKnob(el, setter){
    var drag=false;
    function val(e){
      var r=el.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
      var a=Math.atan2(e.clientX-cx, -(e.clientY-cy))*180/Math.PI;
      if(a<-135) a=-135; if(a>135) a=135;
      return (a+135)/270;
    }
    el.addEventListener('pointerdown',function(e){ drag=true; try{el.setPointerCapture(e.pointerId);}catch(_){} setter(val(e)); e.preventDefault(); });
    el.addEventListener('pointermove',function(e){ if(drag){ setter(val(e)); e.preventDefault(); } });
    el.addEventListener('pointerup',function(){ drag=false; });
    el.addEventListener('pointercancel',function(){ drag=false; });
  }

  function setVolume(v){
    var a=audio(); if(!a) return;
    v=Math.max(0,Math.min(1,v));
    a.volume=v;
    try{ localStorage.setItem(VOL_KEY, String(v)); }catch(_){}
    var deg=-135+v*270;
    var k=document.querySelector('#rxsVol i'); if(k) k.style.transform='translate(-50%,0) rotate('+deg+'deg)';
    var p=document.querySelector('#rxsPct'); if(p) p.textContent=Math.round(v*100)+'%';
    var vpb=document.querySelector('#rxs .rxs-volpct'); if(vpb) vpb.textContent=Math.round(v*100)+'%';
  }
  function setStation(v){
    stationRows(); var n=rows.length; if(!n) return;
    var i=Math.round(Math.max(0,Math.min(1,v))*(n-1));
    var k=document.querySelector('#rxsSt i'); if(k) k.style.transform='translate(-50%,0) rotate('+(-135+(i/(n>1?n-1:1))*270)+'deg)';
    if(i===curIdx()){ sync(); return; }
    rows[i].click();
    setTimeout(sync,220);
  }

  function sync(){
    stationRows();
    var n=rows.length, i=curIdx();
    var nm=(document.getElementById('stationName')||{}).textContent||'';
    var a=audio();
    var eN=document.getElementById('rxsName'); if(eN&&nm) eN.textContent=nm.trim();
    var tagEl=rows[i]?rows[i].querySelector('.tag'):null;
    var eS=document.getElementById('rxsSub'); if(eS) eS.textContent=tagEl?tagEl.textContent.trim():'بث إنترنت مباشر';
    var realF=KNOWN[(nm||'').trim()]||null;
    var eF=document.getElementById('rxsFreq'); if(eF) eF.textContent=realF?realF:'بث';
    var bigEl=document.querySelector('#rxs .rxs-bigfreq'); if(bigEl) bigEl.textContent=realF?realF:'بث';
    var fuEl=document.querySelector('#rxs .rxs-fmunit'); if(fuEl) fuEl.textContent=realF?'FM':'';
    var rgEl=document.querySelector('#rxs .rxs-range'); if(rgEl) rgEl.textContent=realF?'من 88 إلى 108':'';
    /* المؤشر على التردد الحقيقي المعروض (88–108)، مش على ترتيب المحطة في القايمة */
    var nd=document.getElementById('rxsNeedle');
    if(nd){
      var fTxt=realF?realF.replace(/[^\d.]/g,''):'';
      var fNum=parseFloat(fTxt);
      nd.style.display=realF?'':'none';
      var pct=isFinite(fNum)?((fNum-88)/20)*100:(n>1?(i/(n-1))*100:28);
      pct=Math.max(2,Math.min(98,pct));
      nd.style.left=pct.toFixed(1)+'%';
    }
    var kk=document.querySelector('#rxsSt i'); if(kk) kk.style.transform='translate(-50%,0) rotate('+(-135+(n>1?i/(n-1):0)*270)+'deg)';
    var chip=document.getElementById('rxsChip'), ct=document.getElementById('rxsChipT');
    if(chip&&ct){
      var cls='', txt='متوقف';
      var pb=document.getElementById('playBtn');
      if(pb&&pb.classList.contains('loading')){cls='warn';txt='يتصل…';}
      else if(a&&!a.paused){cls='ok';txt='شغّال';}
      else if(document.getElementById('retryBtn')&&document.getElementById('retryBtn').classList.contains('show')){cls='bad';txt='تعذّر التشغيل';}
      chip.className='rxs-chip '+cls; ct.textContent=txt;
    }
    var pp=document.getElementById('rxsPlayPath');
    if(pp) pp.setAttribute('d', (a&&!a.paused)?'M7 5h3.2v14H7zM13.8 5H17v14h-3.2z':'M8 5.4v13.2l11.2-6.6z');
    var st=document.getElementById('rxsStar');
    if(st&&rows[i]) st.classList.toggle('on', !!rows[i].querySelector('.star.on'));
    var vk=document.querySelector('#rxsVol');
    if(vk&&!vk.__mute){ var v=vk?vk.querySelector('i'):null; if(v&&a) v.style.transform='translate(-50%,0) rotate('+(-135+a.volume*270)+'deg)'; }
    var pc=document.getElementById('rxsPct'); if(pc&&a) pc.textContent=(vk&&vk.__mute)?(a.muted?'مكتوم':'صوت'):Math.round(a.volume*100)+'%';
    var vp=document.querySelector('#rxs .rxs-volpct'); if(vp&&a) vp.textContent=(vk&&vk.__mute)?(a.muted?'مكتوم':'شغال'):(Math.round(a.volume*100)+'%');
  }

  function open(){
    build(); injectCSS(); stationRows();
    if(!rows.length){
      var keep=prevView;
      try{ window.QR.showView('radio'); }catch(e){}
      stationRows();
      if(keep){ try{ window.QR.showView(keep.replace('view-','')); }catch(e){} }
    }
    var d=document.getElementById('rxs'); if(!d) return;
    d.classList.add('on'); d.setAttribute('aria-hidden','false'); isOpen=true;
    applySavedVol();
    sync();
    document.documentElement.style.overflow='hidden';
    if(tick) clearInterval(tick); tick=setInterval(function(){ if(isOpen) sync(); },900);
  }
  function close(){
    var d=document.getElementById('rxs'); if(!d) return;
    d.classList.remove('on'); d.setAttribute('aria-hidden','true'); isOpen=false;
    document.documentElement.style.overflow='';
    if(prevView && prevView!=='view-radio'){ try{ window.QR.showView(prevView.replace('view-','')); }catch(e){} }
    prevView=null;
    if(tick){ clearInterval(tick); tick=null; }
  }

  function boot(){
    injectCSS(); build(); stationRows(); wireGuards();
    document.addEventListener('click',function(e){
      var t=e.target&&e.target.closest?e.target.closest('[data-view="radio"]'):null;
      if(!t) return;
      e.preventDefault(); e.stopPropagation();
      var a=document.querySelector('.view.active');
      prevView=a?a.id:null;
      open();
    },true);
    var mo=document.getElementById('miniOpen');
    if(mo) mo.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); var a=document.querySelector('.view.active'); prevView=a?a.id:null; open(); },true);
    window.__rxSheet={open:open,close:close};
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
