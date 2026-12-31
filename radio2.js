/* بصائر — راديو 2 (سكين car). مستقل: مش بيعمل حاجة غير لما يتنادى صراحة. */
(function(){
  var SKIN_KEY='mt_radio_skin', FAV_KEY='mt_radio_fav', SLEEP_KEY='mt_radio_sleep';
  var KNOWN={'إذاعة القرآن الكريم من القاهرة':'93.6','إذاعة القرآن الكريم — لبنان 93.3':'93.3'};
  var sleepLeft=0, sleepTimer=null, root=null, els={};

  function stations(){
    var out=[];
    document.querySelectorAll('#stationList .srow').forEach(function(r){
      var nm=r.querySelector('.nm');
      if(nm) out.push({name:nm.textContent.trim(), row:r});
    });
    return out;
  }
  function freqFor(name, i, n){
    if(KNOWN[name]) return KNOWN[name];
    if(n<2) return '93.6';
    return (88+(i/(n-1))*20).toFixed(1);
  }
  function audio(){ return document.getElementById('audio'); }
  function isPlaying(){ var a=audio(); return a && !a.paused; }
  function currentName(){
    var s=document.getElementById('stationName');
    return s ? (s.textContent||'').trim() : '';
  }
  function nowPlaying(){
    var r=document.getElementById('readerTitle');
    if(r){ var t=(r.textContent||'').trim(); if(t && t!=='—') return t; }
    return '';
  }
  function online(){ return navigator.onLine !== false; }
  function linkLabel(){
    if(!online()) return 'بحاول أرجع';
    var a=audio();
    if(a && a.readyState>0 && a.readyState<3) return 'الاتصال متوسط';
    return 'الاتصال قوي';
  }
  function build(){
    if(document.getElementById('rxs2')) { root=document.getElementById('rxs2'); return; }
    root=document.createElement('div'); root.id='rxs2';
    root.innerHTML =
      '<div class="r2-head"><button class="r2-back" aria-label="رجوع">&#8250;</button><div class="r2-title">الإذاعة</div></div>'+
      '<div class="r2-tuner"><div class="r2-scale"></div><div class="r2-nums"><span>88</span><span>93</span><span>98</span><span>103</span><span>108</span></div><div class="r2-needle"></div></div>'+
      '<div class="r2-nmrow"><div class="r2-nm">—</div><div class="r2-rng">88 – 108</div></div>'+
      '<div class="r2-freq">93.6</div><div class="r2-fm">FM</div><div class="r2-now"></div>'+
      '<div class="r2-chips"><span class="r2-chip on r2-state">متوقف</span><span class="r2-chip r2-link">الاتصال قوي</span><span class="r2-chip r2-net">بث إنترنت · 24 ساعة</span><button class="r2-timer">مؤقت</button></div>'+
      '<div class="r2-stations"></div>'+
      '<div class="r2-playwrap"><button class="r2-play" aria-label="تشغيل"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button></div>'+
      '<div class="r2-actions">'+
        '<button class="fav" data-a="fav"><span>♥</span><span>المفضلة</span></button>'+
        '<button data-a="list"><span>☰</span><span>القائمة</span></button>'+
        '<button data-a="shuffle"><span>⤢</span><span>عشوائي</span></button>'+
        '<button data-a="share"><span>⤴</span><span>مشاركة</span></button>'+
        '<button data-a="later"><span>⏱</span><span>استمع لاحقًا</span></button>'+
      '</div>';
    document.body.appendChild(root);
    var scale=root.querySelector('.r2-scale');
    for(var i=0;i<40;i++){ var d=document.createElement('i'); d.className='r2-tick'+(i%8===0?' maj':''); scale.appendChild(d); }
    els={ nm:root.querySelector('.r2-nm'), freq:root.querySelector('.r2-freq'), needle:root.querySelector('.r2-needle'),
          sts:root.querySelector('.r2-stations'), state:root.querySelector('.r2-state'), link:root.querySelector('.r2-link'),
          net:root.querySelector('.r2-net'), now:root.querySelector('.r2-now'), play:root.querySelector('.r2-play'),
          timer:root.querySelector('.r2-timer'), fav:root.querySelector('[data-a=fav]') };
    root.querySelector('.r2-back').onclick=function(){ close(); };
    els.play.onclick=function(){ toggle(); };
    els.timer.onclick=function(){ cycleSleep(); };
    root.querySelector('[data-a=list]').onclick=function(){ close(); try{ window.showViewSafe('radio'); }catch(e){} };
    root.querySelector('[data-a=share]').onclick=function(){ try{ navigator.share&&navigator.share({title:'بصائر',text:'إذاعة القرآن'}); }catch(e){} };
    root.querySelector('[data-a=later]').onclick=function(){ try{ window.showViewSafe('radio'); }catch(e){} };
    root.querySelector('[data-a=shuffle]').onclick=function(){ var s=stations(); if(!s.length) return; pick(Math.floor(Math.random()*s.length)); };
    els.fav.onclick=function(){ var n=currentName(); if(!n) return; localStorage.setItem(FAV_KEY,n); paintFav(); };
    bindTuner();
  }
  function paintStations(){
    var s=stations(), cur=currentName();
    els.sts.innerHTML='';
    s.forEach(function(o,i){
      var b=document.createElement('button'); b.className='r2-st'+(o.name===cur?' on':''); b.textContent=o.name;
      b.onclick=function(){ pick(i); };
      els.sts.appendChild(b);
    });
  }
  function pick(i){
    var s=stations(); if(!s[i]) return;
    s[i].row.click();
    setTimeout(sync, 700);
  }
  function paintFav(){
    var n=currentName(), f=localStorage.getItem(FAV_KEY);
    els.fav.classList.toggle('on', !!f && f===n);
  }
  function toggle(){
    var a=audio(); if(!a) return;
    if(a.paused){ a.play().catch(function(){}); } else { a.pause(); }
    setTimeout(sync, 400);
  }
  function sync(){
    if(!root) return;
    var s=stations(), cur=currentName(), idx=0;
    for(var i=0;i<s.length;i++) if(s[i].name===cur) idx=i;
    var f=freqFor(cur, idx, s.length);
    els.nm.textContent=cur||'—';
    els.freq.textContent=f;
    els.needle.style.left=(((parseFloat(f)-88)/20)*100)+'%';
    els.state.textContent=isPlaying()?'يعمل الآن':'متوقف';
    els.state.classList.toggle('on', isPlaying());
    els.link.textContent=linkLabel();
    var np=nowPlaying();
    els.now.textContent = np ? ('بيُث الآن: '+np) : '';
    els.net.textContent = sleepLeft>0 ? ('النوم · '+fmt(sleepLeft)) : 'بث إنترنت · 24 ساعة';
    paintFav();
  }
  function fmt(s){ var m=Math.floor(s/60), x=s%60; return m+':'+(x<10?'0':'')+x; }
  function cycleSleep(){
    var opts=[15,30,60,0], cur=+(localStorage.getItem(SLEEP_KEY)||0);
    var next=opts[(opts.indexOf(cur)+1)%opts.length];
    localStorage.setItem(SLEEP_KEY, String(next));
    startSleep(next);
  }
  function startSleep(min){
    if(sleepTimer) clearInterval(sleepTimer);
    sleepLeft=min*60;
    if(!sleepLeft){ els.timer.textContent='مؤقت'; sync(); return; }
    els.timer.textContent='إلغاء';
    sleepTimer=setInterval(function(){
      sleepLeft--; if(sleepLeft<=0){ clearInterval(sleepTimer); sleepTimer=null; var a=audio(); if(a) a.pause(); sleepLeft=0; els.timer.textContent='مؤقت'; }
      sync();
    },1000);
    sync();
  }
  function bindTuner(){
    var bar=root.querySelector('.r2-tuner');
    function seek(clientX){
      var r=bar.getBoundingClientRect();
      var p=Math.max(0,Math.min(1,(clientX-r.left)/r.width));
      var s=stations(); if(!s.length) return;
      var i=Math.round(p*(s.length-1));
      pick(i);
    }
    var down=false;
    bar.addEventListener('pointerdown', function(e){ down=true; bar.setPointerCapture(e.pointerId); seek(e.clientX); });
    bar.addEventListener('pointermove', function(e){ if(down) seek(e.clientX); });
    bar.addEventListener('pointerup', function(){ down=false; });
    bar.addEventListener('pointercancel', function(){ down=false; });
  }
  function open(){ build(); root.classList.add('on'); paintStations(); sync(); }
  function close(){ if(root) root.classList.remove('on'); }
  window.__radio2={open:open, close:close, sync:sync, build:build};
  window.addEventListener('online', function(){ if(root) sync(); });
  window.addEventListener('offline', function(){ if(root) sync(); });
  setInterval(function(){ if(root && root.classList.contains('on')) sync(); }, 2000);
})();
