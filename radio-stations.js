/* بصائر — راديو فكرة ٣ «محطات راديو بصائر» — إعادة بناء على موك IMG_6512. */
(function(){
  var REAL={'إذاعة القرآن الكريم — لبنان 93.3':'93.3'};
  var BC='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="14" r="1.8"/><path d="M8.6 10.6a5 5 0 0 0 0 6.8M15.4 10.6a5 5 0 0 1 0 6.8M5.8 7.8a9 9 0 0 0 0 12.4M18.2 7.8a9 9 0 0 1 0 12.4"/><path d="M12 12V4"/></svg>';
  var ICONS={
    'قاهرة':'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.4" r="1.8"/><path d="M8.9 10.3a4.4 4.4 0 0 0 0 6.2M15.1 10.3a4.4 4.4 0 0 1 0 6.2"/><path d="M12 11.6V4.2"/></svg>',
    'شارقة':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 20V11a7.5 7.5 0 0 1 15 0v9"/><path d="M8.5 20v-8.5a3.5 3.5 0 0 1 7 0V20"/></svg>',
    'لبنان':'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="9.2" width="17.6" height="10.6" rx="2"/><path d="M6.6 13.6h4.2"/><circle cx="16.4" cy="13.6" r="1.6"/><path d="M8.2 9.2L16 4.8"/></svg>',
    'مكة':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20v-6.6a7 7 0 0 1 14 0V20"/><path d="M2.6 20V11M21.4 20V11"/><path d="M12 4.6v2.2"/></svg>',
    'صنعاء':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V12.4h14V20"/><path d="M8.2 12.4V8.6a3.8 3.8 0 0 1 7.6 0v3.8"/><path d="M12 20v-4"/></svg>',
    'تلاوات':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.2 14.4v-2.2a7.8 7.8 0 0 1 15.6 0v2.2"/><rect x="2.8" y="13.4" width="4.4" height="6.8" rx="2.2"/><rect x="16.8" y="13.4" width="4.4" height="6.8" rx="2.2"/></svg>'
  };
  var DEF='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15v-3M8 18v-7M12 20V8M16 17v-5M20 14v-2"/></svg>';
  /* قوس مدبّب متساوي الأضلاع: ٣١٥ عرض · ٩٠ جنب مستقيم · قوسين نصف قطر ٣١٥ · القمة ٢٧٣ فوق خط بداية القوس */
  /* قوس الموك: خطين مفتوحين من تحت — خارجي باهت (197) + داخلي ذهبي (187.3) — قمة مدبّبة عند (195,178) */
  var ARCH='<svg class="r3-arch" viewBox="0 0 390 392" preserveAspectRatio="none" aria-hidden="true">'+
    '<defs>'+
    '<linearGradient id="r3fill" gradientUnits="userSpaceOnUse" x1="0" y1="21.5" x2="0" y2="330">'+
    '<stop offset="0" stop-color="#E0B024" stop-opacity="0.16"/>'+
    '<stop offset="1" stop-color="#E0B024" stop-opacity="0"/></linearGradient>'+
    '<linearGradient id="r3fadeIn" gradientUnits="userSpaceOnUse" x1="0" y1="162" x2="0" y2="392">'+
    '<stop offset="0" stop-color="#E9C46A" stop-opacity="1"/>'+
    '<stop offset="1" stop-color="#E9C46A" stop-opacity="0"/></linearGradient>'+
    '<linearGradient id="r3fadeOut" gradientUnits="userSpaceOnUse" x1="0" y1="162" x2="0" y2="392">'+
    '<stop offset="0" stop-color="#B08A3E" stop-opacity="1"/>'+
    '<stop offset="1" stop-color="#B08A3E" stop-opacity="0"/></linearGradient>'+
    '</defs>'+
    '<path d="M51.7 392 L51.7 162 C51.7 54 144.1 49.3 195 21.5 C245.9 49.3 338.3 54 338.3 162 L338.3 392 Z" '+
    'fill="url(#r3fill)" stroke="none"/>'+
    '<path d="M51.7 392 L51.7 162 C51.7 54 144.1 49.3 195 21.5 M338.3 392 L338.3 162 C338.3 54 245.9 49.3 195 21.5" '+
    'fill="none" stroke="url(#r3fadeIn)" stroke-width="2.5" stroke-linejoin="miter" stroke-linecap="butt"/>'+
    '<path d="M41.7 392 L41.7 162 C41.7 46 136 40 195 10.3 M348.3 392 L348.3 162 C348.3 46 254 40 195 10.3" '+
    'fill="none" stroke="url(#r3fadeOut)" stroke-width="1.5" stroke-linejoin="miter" stroke-linecap="butt"/>'+
    '</svg>';
  var WAVE=[8,15,24,34,22];            /* أطوال شرايط الموج من برّه لجوه */
  function stationIcon(n){ for(var k in ICONS){ if(n.indexOf(k)>-1) return ICONS[k]; } return DEF; }
  var root=null, els={};

  function rows(){
    return [].slice.call(document.querySelectorAll('#stationList .srow')).map(function(r){
      var nm=r.querySelector('.nm'), tg=r.querySelector('.tag');
      return {name:nm?(nm.textContent||'').trim():'', tag:tg?(tg.textContent||'').trim():'', row:r};
    }).filter(function(o){ return o.name; });
  }
  var ORDER=['قاهرة','شارقة','لبنان','مكة','صنعاء','تلاوات'];
  function ord(n){ for(var i=0;i<ORDER.length;i++){ if(n.indexOf(ORDER[i])>-1) return i; } return 99; }
  function liveRows(){
    return rows().filter(function(o){ return /بث مباشر|تلاوات متواصلة/.test(o.tag+o.name); })
                 .sort(function(a,b){ return ord(a.name)-ord(b.name); });
  }
  function shortName(n){ return n.replace('إذاعة القرآن الكريم من ','').replace('إذاعة القرآن الكريم — ','').trim(); }
  function curName(){ var e=document.getElementById('stationName'); return e?(e.textContent||'').trim():''; }
  function audioEl(){ return document.getElementById('audio'); }
  function playing(){ var a=audioEl(); return !!a && !a.paused; }

  function build(){
    root=document.getElementById('rxs'); if(!root) return;
    var sheet=root.querySelector('.rxs-sheet')||root;
    root.classList.add('r3');
    var playEl=root.querySelector('.rxs-play');
    if(playEl && playEl.parentNode) playEl.parentNode.removeChild(playEl);
    ['.r3-head','.r3-title','.r3-stage','.r3-stations','.r3-vol','.r3-tabs'].forEach(function(s){
      var e=root.querySelector(s); if(e&&e.parentNode) e.parentNode.removeChild(e);
    });

    if(sheet.style){
      var set=function(k,v){ try{ sheet.style.setProperty(k,v,'important'); }catch(e){} };
      set('background','#142848'); set('padding','0'); set('margin','0 auto');
      set('width','100%'); set('max-width','390px'); set('height','844px'); set('max-height','844px');
      set('top','0'); set('bottom','auto'); set('border-radius','36px 36px 0 0');
      set('overflow','hidden'); set('box-sizing','border-box');
      set('display','flex'); set('flex-direction','column'); set('justify-content','flex-start');
    }
    var bd=root.querySelector('.rxs-bd'); if(bd&&bd.style) bd.style.setProperty('background','rgba(8,16,32,.62)','important');
    ['.rxs-grab','.rxs-head','.rxs-fm','.rxs-grille','.rxs-knobs','.rxs-status','.rxs-foot'].forEach(function(s){
      var e=root.querySelector(s);
      if(e&&e.style) e.style.setProperty('display','none','important');
    });

    /* الهيدر */
    var hd=document.createElement('div'); hd.className='r3-head';
    hd.innerHTML='<div class="r3-logo"><svg viewBox="0 0 24 24"><path d="M6 20V11a6 6 0 0 1 12 0v9"/><path d="M9.5 20v-8.5a2.5 2.5 0 0 1 5 0V20"/></svg></div>'+
      '<div class="r3-brand">بَصَائِر</div>';
    sheet.appendChild(hd);

    /* العنوان */
    var t3=document.createElement('div'); t3.className='r3-title'; t3.textContent='محطات راديو بصائر';
    sheet.appendChild(t3);

    /* القوس */
    var stage=document.createElement('div'); stage.className='r3-stage';
    stage.innerHTML=ARCH+'<div class="r3-bc">'+BC+'</div>'+
      '<div class="r3-freq">بصائر <b>FM</b></div>'+
      '<div class="r3-tuner"><div class="r3-ticks"></div><div class="r3-needle"></div></div>'+
      '<div class="r3-now"><div class="r3-cur">المحطة الحالية:</div><div class="r3-nm">—</div></div>'+
      '<div class="r3-player"><div class="r3-wave"></div><div class="r3-slot"></div><div class="r3-wave"></div></div>';
    var tk=stage.querySelector('.r3-ticks');
    for(var i=0;i<22;i++){ tk.appendChild(document.createElement('i')); }
    var waves=stage.querySelectorAll('.r3-wave');
    for(var w=0;w<2;w++){
      for(var j=0;j<WAVE.length;j++){
        var h=WAVE[w===0?j:WAVE.length-1-j];
        var bar=document.createElement('i'); bar.style.height=h+'px'; bar.style.animationDelay=(j*0.09)+'s';
        waves[w].appendChild(bar);
      }
    }
    if(playEl){ stage.querySelector('.r3-slot').appendChild(playEl);
      playEl.style.setProperty('display','flex','important');
      playEl.style.setProperty('visibility','visible','important');
      playEl.style.setProperty('opacity','1','important');
      playEl.style.setProperty('position','static','important');
    }
    sheet.appendChild(stage);

    /* المحطات */
    var st=document.createElement('div'); st.className='r3-stations';
    st.innerHTML='<div class="r3-slbl">محطات البث:</div><div class="r3-cards"></div>';
    sheet.appendChild(st);
    var cards=st.querySelector('.r3-cards');

    /* الصوت */
    var vol=document.createElement('div'); vol.className='r3-vol';
    vol.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L11.5 6.2v11.6L7.2 14.5H4z"/><path d="M15 9.4a4.2 4.2 0 0 1 0 5.2"/><path d="M17.6 7a7.6 7.6 0 0 1 0 10"/></svg>'+
      '<input type="range" min="0" max="100" value="68" aria-label="الصوت">'+
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L11.5 6.2v11.6L7.2 14.5H4z"/><path d="M15 9.4a4.2 4.2 0 0 1 0 5.2"/><path d="M17.6 7a7.6 7.6 0 0 1 0 10"/></svg>';
    sheet.appendChild(vol);

    /* الشريط السفلي */
    var tabs=document.createElement('div'); tabs.className='r3-tabs';
    tabs.innerHTML='<button data-t="lib"><svg viewBox="0 0 24 24"><path d="M5.6 8h12.8l1.1 11.4a1 1 0 0 1-1 1.1H5.5a1 1 0 0 1-1-1.1L5.6 8z"/><path d="M9.2 8V6.2a2.8 2.8 0 0 1 5.6 0V8"/></svg><span>المفصلة</span></button>'+
      '<button data-t="live" class="on"><svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="1.7"/><path d="M8.6 9.6a5 5 0 0 0 0 6.8M15.4 9.6a5 5 0 0 1 0 6.8"/><path d="M12 11.3V4"/></svg><span>البث المباشر</span></button>'+
      '<button data-t="fav"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9z"/></svg><span>الأرشيف</span></button>';
    sheet.appendChild(tabs);
    tabs.querySelector('[data-t=fav]').onclick=function(){ go('favorites'); };
    tabs.querySelector('[data-t=lib]').onclick=function(){ go('tilawa'); };
    tabs.querySelector('[data-t=live]').onclick=function(){ if(sheet) sheet.scrollTop=0; };

    var rangeEl=vol.querySelector('input');
    function fillTrack(){ rangeEl.style.setProperty('--p', (+rangeEl.value)+'%'); }
    rangeEl.oninput=function(){ fillTrack(); var a=audioEl(); var v=(+rangeEl.value)/100;
      try{ if(a) a.volume=v; localStorage.setItem('mt_radio_vol',String(v)); }catch(e){}
      var pc=document.querySelector('#rxs .rxs-pct'); if(pc) pc.textContent=Math.round(v*100)+'%'; };

    fillTrack();
    els={stage:stage,cards:cards,tabs:tabs,fillTrack:fillTrack,freq:stage.querySelector('.r3-freq'),
         nm:stage.querySelector('.r3-nm'),tuner:stage.querySelector('.r3-tuner'),
         needle:stage.querySelector('.r3-needle'),player:stage.querySelector('.r3-player'),
         range:rangeEl,play:playEl};
    paintCards(); sync();
  }

  function go(v){ try{ if(window.__rxSheet) window.__rxSheet.close(); }catch(e){} try{ window.QR.showView(v); }catch(e){} }

  function paintCards(){
    if(!els.cards) return;
    var cur=curName(); els.cards.innerHTML='';
    liveRows().forEach(function(o){
      var b=document.createElement('button'); b.className='r3-card';
      if(o.name===cur) b.classList.add('is-on');
      b.innerHTML='<b class="r3-badge">مباشر</b><div class="r3-ico">'+stationIcon(o.name)+'</div><span>'+shortName(o.name)+'</span>';
      b.onclick=function(){ try{ o.row.click(); }catch(e){} setTimeout(sync,300); setTimeout(sync,900); };
      els.cards.appendChild(b);
    });
  }

  function sync(){
    if(!root||!els.freq) return;
    var cur=curName(), real=REAL[cur]||null;
    els.freq.innerHTML = real ? ('بصائر <b>FM '+real+'</b>') : 'بصائر <b>FM</b>';
    els.nm.textContent = cur || '—';
    els.needle.style.display='block';
    els.needle.style.left = real ? Math.max(3,Math.min(97,((parseFloat(real)-88)/20)*100))+'%' : '50%';
    els.player.classList.toggle('on', playing());
    var a=audioEl();
    if(els.range && a && !els.range.__drag){ els.range.value=String(Math.round((a.volume==null?1:a.volume)*100)); if(els.fillTrack) els.fillTrack(); }
    var cs=els.cards.children;
    for(var i=0;i<cs.length;i++){ var t=cs[i].querySelector('span'); cs[i].classList.toggle('is-on', !!t && t.textContent===shortName(cur)); }
  }
  window.__radio3={build:build,sync:sync};
  setInterval(function(){ if(root&&document.getElementById('rxs')) sync(); },1500);
})();

/* ==== تشغيل السكين على اللايف: تحميل الـCSS + بناء الشاشة عند فتح الشيت ==== */
(function(){
  if(!document.getElementById('rstationCss')){
    var l=document.createElement('link'); l.id='rstationCss'; l.rel='stylesheet';
    l.href='./radio-stations.css?v=3'; document.head.appendChild(l);
  }
  function hook(){
    if(!window.__rxSheet || window.__rxSheet.__stationSkin) return;
    var o=window.__rxSheet.open;
    window.__rxSheet.open=function(){
      var r=o.apply(this,arguments);
      setTimeout(function(){ try{ window.__radio3.build(); }catch(e){} },180);
      return r;
    };
    window.__rxSheet.__stationSkin=1;
  }
  hook();
  function fitSheet(){
    var sh=document.querySelector('#rxs .rxs-sheet'); if(!sh) return;
    sh.style.setProperty('top','44px','important');
    sh.style.setProperty('height','calc(100% - 44px)','important');
    sh.style.setProperty('max-height','calc(100% - 44px)','important');
    sh.style.setProperty('margin','0 auto','important');
    sh.style.setProperty('border-radius','28px 28px 0 0','important');
  }
  setInterval(function(){
    hook();
    fitSheet();
    var r=document.getElementById('rxs');
    var open=!!(r && getComputedStyle(r).display!=='none');
    if(document.body.classList.contains('r3-open')!==open) document.body.classList.toggle('r3-open',open);
    if(open && !r.querySelector('.r3-stage')){
      try{ window.__radio3.build(); }catch(e){}
    }
  },300);
})();
