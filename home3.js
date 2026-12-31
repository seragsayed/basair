(function(){

function rxBuild(){
  var card=document.querySelector('#view-radio .card.player');
  if(!card||document.getElementById('rxScreen')) return;
  var screen=document.createElement('div'); screen.id='rxScreen';
  var dial=document.createElement('div'); dial.id='rxDial';
  var tk='';
  for(var i=0;i<=28;i++){ tk+='<i class="tk'+(i%4===0?' b':'')+'" style="left:'+(i/28*100).toFixed(2)+'%"></i>'; }
  dial.innerHTML=tk+'<i class="nd" id="rxNeedle" style="left:50%"></i>';
  screen.appendChild(dial);
  var nm=document.createElement('div'); nm.id='rxName'; nm.textContent='إذاعة القرآن الكريم من القاهرة'; screen.appendChild(nm);
  var sb=document.createElement('div'); sb.id='rxSub'; sb.textContent='بث إنترنت · 24 ساعة'; screen.appendChild(sb);
  var gr=document.createElement('div'); gr.id='rxGrille';
  card.insertBefore(screen, card.firstChild);
  var play=document.getElementById('playBtn');
  if(play){ play.setAttribute('aria-label','تشغيل'); if(!play.querySelector('svg')){ play.innerHTML='<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'; } }
  var row=document.createElement('div'); row.className='rxrow';
  var kSt=document.createElement('button'); kSt.type='button'; kSt.className='rxknob'; kSt.id='rxStation'; kSt.innerHTML='<span>المحطة</span>';
  var kVol=document.createElement('button'); kVol.type='button'; kVol.className='rxknob'; kVol.id='rxVolume'; kVol.innerHTML='<span>الصوت</span>';
  row.appendChild(kSt);
  if(play&&play.parentNode){ play.parentNode.insertBefore(row, play); row.appendChild(play); }
  row.appendChild(kVol);
  if(screen.nextSibling) card.insertBefore(gr, screen.nextSibling); else card.appendChild(gr);
  kSt.addEventListener('click',function(){ var n=document.getElementById('surahNext')||document.getElementById('nextStation'); if(n) n.click(); });
  var au=document.querySelector('audio');
  kVol.addEventListener('click',function(){ var a=document.querySelector('audio'); if(!a) return; a.volume=(a.volume>=0.99)?0.5:Math.min(1,a.volume+0.25); });
  var nd=document.getElementById('rxNeedle');
  setInterval(function(){ var a=document.querySelector('audio'); if(!a||!nd) return; var p=a.duration?a.currentTime/a.duration:0; nd.style.left=(6+p*88).toFixed(1)+'%'; },800);
}

var KEY='mt_theme';
function $(id){return document.getElementById(id);}
function mtApply(t){
  document.documentElement.setAttribute('data-mt',t);
  var l=$('mtCss');
  if(l){
    var cur=l.getAttribute('href')||'';
    var v=(cur.match(/\?v=(\d+)/)||[,'2'])[1];
    var w='./bundle-'+t+'.css?v='+v;
    /* نفس الملف المحمّل؟ بلاش نلمسه — تغيير الرقم بيعيد تنزيله كله */
    var same=cur.replace(/\?.*$/,'')===w.replace(/\?.*$/,'');
    if(!same) l.setAttribute('href',w);
  }
  try{localStorage.setItem(KEY,t);}catch(e){}
  var b=$('mtSwitchBox');
  if(b){[].forEach.call(b.querySelectorAll('button[data-mt]'),function(x){x.classList.toggle('on',x.getAttribute('data-mt')===t);});}
}
window.__mt=mtApply;
function mtBuild(){
  /* قرار سراج: الإعدادات مكانها «الإعدادات» مش «المزيد» */
  var v=$('view-settings')||$('view-more'); if(!v||$('mtSwitchBox')) return;
  var d=document.createElement('div'); d.className='mt-switch'; d.id='mtSwitchBox';
  d.innerHTML='<div class="mt-lbl">الشكل</div><button type="button" data-mt="teal">كحلي + ذهبي</button><button type="button" data-mt="fajr">الفجر</button>';
  if(v.id==='view-settings'){ var f=v.querySelector('footer'); if(f) v.insertBefore(d,f); else v.appendChild(d); }
  else v.insertBefore(d,v.firstChild);
  [].forEach.call(d.querySelectorAll('button[data-mt]'),function(x){x.addEventListener('click',function(){mtApply(x.getAttribute('data-mt'));});});
  mtApply(document.documentElement.getAttribute('data-mt')||'teal');
}
var HTML='<div class="v3">'
+'<div class="hm-head"><div class="hm-brand"><div class="hm-b">بصائر</div><div class="hm-sub">القرآن والأذكار والمواقيت</div></div>'
+'<div class="hm-loc">&#9678; <span id="hmPlace">بني سويف</span></div></div>'
+'<div class="hm-hello"><h1>السلام عليكم</h1><div class="hm-tag">زادك اليومي: قرآن وأذكار ومواقيت</div>'
+'<div class="hm-orn"><i></i><s></s><i></i></div></div>'
+'<div class="hm-hero"><div class="hm-date" id="hmDate">—</div>'
+'<div class="hm-main"><div class="hm-ring"><svg viewBox="0 0 100 100" aria-hidden="true">'
+'<circle cx="50" cy="50" r="43" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="5"/>'
+'<circle id="hmArc" cx="50" cy="50" r="43" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-dasharray="270" stroke-dashoffset="270" transform="rotate(-90 50 50)"/>'
+'</svg><div class="hm-rt"><b id="hmCount">—</b><span>المتبقي على الأذان</span></div><div class="hm-dots" id="hmDots"></div></div>'
+'<div class="hm-next"><span class="hm-lb">الصلاة القادمة</span><div class="hm-nm" id="homeNextName">—</div><div class="hm-tm" id="homeNextTime">—</div></div></div>'
+'<div class="hm-prow" id="hmPrayers"></div>'
+'<div class="hm-meth" id="hmMeth">طريقة حساب المواقيت: —</div>'
+'<button class="hm-btn" data-view="prayer">عرض جميع المواقيت &#8249;</button></div>'
+'<div class="hm-cards">'
+'<div class="hm-card"><div class="hm-ch"><div class="hm-ci"><div class="hm-ct">إنجاز اليوم</div><div class="hm-cs" id="hmStreak" data-latin="1">—</div></div></div>'
+'<div class="hm-bar"><i id="hmBar"></i></div><div class="hm-cf"><span id="hmPct" data-latin="1">—</span></div></div>'
+'<div class="hm-card"><div class="hm-ch"><div class="hm-ci"><div class="hm-ct" id="hmAdh">أذكار</div><div class="hm-cs">عداد وصوت</div></div><button class="hm-play" data-view="adhkar" aria-label="الأذكار">&#9654;</button></div></div>'
+'<div class="hm-card"><div class="hm-ch"><div class="hm-ci"><div class="hm-ct">متابعة القرآن</div><div class="hm-cs" id="hmQsub">—</div></div></div>'
+'<div class="hm-bar"><i id="hmQbar"></i></div><div class="hm-cf"><span id="hmQpct">—</span><span class="hm-more" data-view="quran">متابعة &#8250;</span></div></div>'
+'<div class="hm-card"><div class="hm-ch"><div class="hm-ci"><div class="hm-ct">الأقسام</div><div class="hm-cs" id="hmSecs">كل الأقسام في مكان واحد</div></div><span class="hm-more" data-view="more">الكل &#8250;</span></div></div>'
+'</div>'
+'<span id="homeAfter" class="hm-hide">—</span>'
+'<div class="hm-hide"><div id="homePrayers"></div><div id="contCard"></div><div id="contRows"></div><div id="homeRecent"></div><div id="homeFavs"></div><div id="homeNowName"></div><div id="homeNowState"></div><button id="homePlayBtn" type="button"></button></div>'
+'</div>';
var host=document.getElementById('view-home');
if(host) host.innerHTML=HTML;
function timings(){
  /* مصدر واحد: مواقيت النهاردة للمدينة والطريقة المختارة نفسها.
     قبل كده كان بياخد أول مفتاح qr_prayer_ في الكاش مهما كان يومه أو مدينته،
     فالصف كان ممكن يعرض مواقيت يوم تاني. */
  var city='benisuef', method='5';
  try{
    var st=JSON.parse(localStorage.getItem('qr_v2')||'null');
    if(st&&st.settings){ if(st.settings.city) city=String(st.settings.city); if(st.settings.method!=null) method=String(st.settings.method); }
  }catch(e){}
  var d=new Date(), k=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
  var T=window.QRTimes&&window.QRTimes.today;
  if(T&&T.timings&&T.day===k&&(!T.city||T.city===city)) return T.timings;
  try{
    var v=JSON.parse(localStorage.getItem('qr_prayer_'+k+'_'+city+'_'+method)||'null');
    if(v&&v.timings) return v.timings;
  }catch(e){}
  return null;
}
var AR='0123456789';
function ar(x){return String(x).replace(/[0-9]/g,function(d){return AR[+d];});}
/* أوقات الصلاة بأرقام لاتينية: ٥ و٠ بيتشابهوا في الخط العربي والتوقيت بيتقرأ غلط */
function t12(v){var s=String(v||''); if(/[\u0635\u0645]\s*$/.test(s)) return s; var m=s.match(/(\d{1,2}):(\d{2})/); if(!m) return s; if(window.QR12&&QR12.hm) return QR12.hm(+m[1],+m[2]); var H=+m[1],M=m[2]; return (H<10?'0':'')+H+':'+M;}
function t24(v){var s=String(v||''); if(/[\u0635\u0645]\s*$/.test(s)) return s; var m=s.match(/(\d{1,2}):(\d{2})/); if(!m) return s; if(window.QR12&&QR12.hm) return QR12.hm(+m[1],+m[2]); var H=+m[1]; return (H<10?'0':'')+H+':'+m[2];}
function tStrip(v){var m=String(v||'').match(/(\d{1,2}):(\d{2})/); if(!m) return String(v||''); if(window.QR12&&QR12.hm) return QR12.hm(+m[1],+m[2]).replace(/\s([\u0635\u0645])$/,'$1'); return t24(v);}
function t12b(v){var m=String(v||'').match(/(\d{1,2}):(\d{2})/); if(!m) return String(v||''); var H=+m[1],M=m[2]; var h=H%12; if(h===0)h=12; return h+':'+M;}
function toMin(v){var m=String(v||'').match(/(\d{1,2}):(\d{2})/);return m?(Number(m[1])*60+Number(m[2])):null;}
var NAMES=['الفجر','الشروق','الظهر','العصر','المغرب','العشاء'];
var ICONS=[
 '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',
 '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 18h16"/><path d="M8 18a4 4 0 0 1 8 0"/><path d="M12 6v3M5.6 9.6l2 2M18.4 9.6l-2 2"/></svg>',
 '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/></svg>',
 '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M6 6l1.3 1.3M16.7 16.7 18 18M18 6l-1.3 1.3M7.3 16.7 6 18"/></svg>',
 '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 16h16"/><path d="M8 16a4 4 0 0 1 8 0"/><path d="M12 9V5"/><path d="M9.5 6.5 12 4l2.5 2.5"/></svg>',
 '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/><path d="M17 4.5 18 6l1.5.4-1 1.2.2 1.5-1.4-.6-1.3.7.1-1.5-1-1.2L17 6z"/></svg>'
];
var IDS=['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'];
/* كل وقت في عموده: لو النص أطول من الخانة (أوقات زي 11:59 ص على موبايل ضيق)
   بنصغّر خط القيمة دي لوحدها لحد ما تدخل جوّاها — مش بنغيّر خط التطبيق ولا ألوانه،
   وبكده مفيش وقت بيدخل على اللي جنبه. */
function fitRow(pr){
  if(!pr) return;
  for(var i=0;i<pr.children.length;i++){
    var c=pr.children[i], v=c.querySelector('.v');
    if(!v) continue;
    v.style.fontSize='';
    var fs=parseFloat(getComputedStyle(v).fontSize)||13, guard=0;
    while(v.scrollWidth>c.clientWidth-1 && fs>8.5 && guard++<14){ fs-=0.5; v.style.fontSize=fs+'px'; }
  }
}
function paint(){
  var t=timings(); if(!t) return;
  var now=new Date(), nowMin=now.getHours()*60+now.getMinutes(), nowSec=now.getSeconds();
  var mins=IDS.map(function(k){return toMin(t[k]);});
  /* الصلاة القادمة والعدّاد من الصلوات الخمس بس: الشروق ليه وقت في الصف لكنه مش أذان */
  var PIDX=[0,2,3,4,5], next=-1;
  for(var pi=0;pi<PIDX.length;pi++){ var ix=PIDX[pi]; if(mins[ix]!==null&&mins[ix]>nowMin){ next=ix; break; } }
  if(next<0) next=0;
  var pr=$('hmPrayers');
  var sig='';
  try{
    var s0=JSON.parse(localStorage.getItem('qr_v2')||'null'), s0s=(s0&&s0.settings)||{};
    sig=(s0s.city||'')+'|'+(s0s.method||'')+'|'+t.Fajr+'|'+t.Maghrib;
  }catch(e){}
  if(pr && pr.getAttribute('data-sig')!==sig){
    var h='';
    for(var j=0;j<NAMES.length;j++){
      if(mins[j]===null) continue;
      h+='<div class="hm-pc'+(j===next?' on':'')+'" data-k="'+IDS[j]+'"><div class="ic">'+ICONS[j]+'</div><div class="n">'+NAMES[j]+'</div><div class="v">'+tStrip(t[IDS[j]])+'</div></div>';
    }
    pr.innerHTML=h; pr.setAttribute('data-sig',sig); fitRow(pr);
  } else if(pr){
    var nextKey=IDS[next];
    [].forEach.call(pr.children,function(c){ c.classList.toggle('on', c.getAttribute('data-k')===nextKey); });
  }
  var target=next, secsLeft=0, prev=next-1; if(prev<0) prev=mins.length-1;
  if(mins[target]!==null){ secsLeft=(mins[target]-nowMin)*60-nowSec; if(secsLeft<0) secsLeft+=86400; }
  var hh=Math.floor(secsLeft/3600), mm=Math.floor(secsLeft%3600/60), ss=secsLeft%60;
  var p=function(n){return (n<10?'0':'')+n;};
  var c=$('hmCount'); if(c) c.textContent=p(hh)+':'+p(mm)+':'+p(ss);
  var arc=$('hmArc');
  if(arc){ var tot=6*3600, frac=Math.min(1,Math.max(0,secsLeft/tot)); arc.setAttribute('stroke-dashoffset', String((270*(1-frac)).toFixed(1))); }
  var nn=$('homeNextName'), nt=$('homeNextTime');
  if(nn && next>=0 && mins[next]!==null) nn.textContent=NAMES[next];
  if(nt && next>=0 && mins[next]!==null) nt.textContent=t12(t[IDS[next]]);
  var dots=$('hmDots');
  if(dots && dots.getAttribute('data-built')!=='1'){
    var dh='';
    for(var d=0;d<mins.length;d++){
      if(mins[d]===null) continue;
      var ang=(mins[d]/1440)*360-90, rad=ang*Math.PI/180;
      var x=50+43*Math.cos(rad), y=50+43*Math.sin(rad);
      var cls=d<next?'done':(d===next?'next':'');
      dh+='<i class="hm-dot '+cls+'" style="left:'+x.toFixed(1)+'%;top:'+y.toFixed(1)+'%"></i>';
    }
    dots.innerHTML=dh; dots.setAttribute('data-built','1');
  }
  var dt=$('hmDate');
  if(dt){
    var wd=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
    var g=new Date();
    var hj=document.getElementById('hijri');
    var GM=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
    var s=wd[g.getDay()]+' '+ar(g.getDate())+' '+GM[g.getMonth()];
    if(hj&&hj.textContent&&hj.textContent!=='—') s+=' · '+hj.textContent;
    dt.textContent=s;
  }
  var me=$('hmMeth');
  if(me){ var sel=document.getElementById('methodSel'); if(sel&&sel.options[sel.selectedIndex]){ var tx='طريقة حساب المواقيت: '+sel.options[sel.selectedIndex].text; if(me.textContent!==tx) me.textContent=tx; } }
  var pl=$('hmPlace'); if(pl){ var pp=document.getElementById('prayerPlace'); if(pp&&pp.textContent&&pp.textContent!=='—'&&pl.textContent!==pp.textContent) pl.textContent=pp.textContent; }
  var ad=$('hmAdh'); if(ad){ var hr=now.getHours(); var tt=(hr>=4&&hr<15)?'أذكار الصباح':'أذكار المساء'; if(ad.textContent!==tt) ad.textContent=tt; }
  var st=null; try{ st=JSON.parse(localStorage.getItem('qr_v2')||'null'); }catch(e){}
  var page=st&&st.quran&&Number(st.quran.page)||0;
  var qs=$('hmQsub'), qb=$('hmQbar'), qp=$('hmQpct');
  if(qs&&page){ var qq='صفحة '+ar(page)+' من المصحف'; if(qs.textContent!==qq) qs.textContent=qq; }
  if(qb&&page){ qb.style.width=Math.max(1,Math.round(page/604*100))+'%'; }
  if(qp&&page){ qp.textContent=ar(Math.max(1,Math.round(page/604*100)))+'%'; }
  var w=st&&st.wird||{}, days=w.days||{};
  var k2=function(d){var z=new Date(d); return z.getFullYear()+'-'+('0'+(z.getMonth()+1)).slice(-2)+'-'+('0'+z.getDate()).slice(-2);};
  var streak=0, cur=new Date();
  for(var s2=0;s2<400;s2++){ var kk=k2(cur); if(days[kk]&&Number(days[kk])>0){streak++; cur.setDate(cur.getDate()-1);} else break; }
  var todayN=Number(days[k2(new Date())]||0);
  var tgt=Number(w.target)||20;
  var pct=Math.min(100,Math.round(todayN/tgt*100));
  var hs=$('hmStreak'); if(hs){ var ss='سلسلة الورد: '+streak+' يوم'; if(hs.textContent!==ss) hs.textContent=ss; }
  var hb=$('hmBar'); if(hb) hb.style.width=pct+'%';
  var hp=$('hmPct'); if(hp) hp.textContent=pct+'% من هدف اليوم';
}
function syncHead(){
  var v=document.querySelector('.view.active');
  var isHome = !!(v && v.id==='view-home');
  document.documentElement.classList.toggle('mt-home', isHome);
}
function all(){ mtBuild(); paint(); syncHead(); rxBuild(); }
all(); setTimeout(all,800); setTimeout(all,2500); (function(){var wasOn=false;setInterval(function(){var rv=document.getElementById('view-radio');var on=!!(rv&&(rv.classList.contains('active')||rv.classList.contains('on')));paint();syncHead();if(on&&(!wasOn||!document.getElementById('rxScreen'))){rxBuild();if(window.__tagRx419)try{__tagRx419();}catch(e){}}wasOn=on;},1000);})();
window.addEventListener('resize',function(){ var p=$('hmPrayers'); if(p){ if(p.getAttribute('data-sig')) p.setAttribute('data-sig',''); paint(); } });
})();
/* build 406: أوقات الصلاة والعدّاد بأرقام لاتينية (٥ في El Messiri بتتشابه مع ٠) */
(function(){
  function lat(t){return String(t).replace(/[\u0660-\u0669]/g,function(d){return String(d.charCodeAt(0)-0x0660);});}
  function fix(){
    var v=document.querySelectorAll('#hmPrayers .hm-pc .v'),i;
    for(i=0;i<v.length;i++){ if(/[\u0660-\u0669]/.test(v[i].textContent)) v[i].textContent=lat(v[i].textContent); }
    var c=document.getElementById('hmCount'); if(c&&/[\u0660-\u0669]/.test(c.textContent)) c.textContent=lat(c.textContent);
    var n=document.getElementById('homeNextTime'); if(n&&/[\u0660-\u0669]/.test(n.textContent)) n.textContent=lat(n.textContent);
    var tm=document.getElementById('hm-tm'); if(tm&&/[\u0660-\u0669]/.test(tm.textContent)) tm.textContent=lat(tm.textContent);
  }
  setTimeout(fix,900);
})();


/* ===== build 415: أرقام لاتينية بدون intervals — وسم مرة واحدة + مراقب محدود ===== */
(function(){
  function lat(s){return String(s||'').replace(/[\u0660-\u0669]/g,function(c){return String(c.charCodeAt(0)-0x0660);});}
  var IDS=['hmPrayers','hmCount','homeNextTime','homeNextName','hmStreak','hmPct','pxPostProg'];
  function mark(){
    for(var i=0;i<IDS.length;i++){ var e=document.getElementById(IDS[i]); if(e && !e.hasAttribute('data-latin')) e.setAttribute('data-latin','1'); }
    var cs=document.querySelectorAll('#hmPrayers .hm-pc .v, #hmPrayers .hm-pc b, #hmPrayers .hm-pc span, #pxPostList .cnt, #view-adhkar .cnt');
    for(var j=0;j<cs.length;j++) if(!cs[j].hasAttribute('data-latin')) cs[j].setAttribute('data-latin','1');
  }
  /* تحويل مرة واحدة بعد الرسم — بدون أي interval */
  function once(){
    mark();
    var nodes=document.querySelectorAll('#hmPrayers .hm-pc .v, #hmCount, #homeNextTime, #hmStreak, #hmPct, #pxPostProg, #pxPostList .cnt, #view-adhkar .cnt, #plist .pitem .t, #nextTime');
    for(var i=0;i<nodes.length;i++){
      var t=nodes[i].textContent;
      if(/[\u0660-\u0669]/.test(t)) nodes[i].textContent=lat(t);
    }
  }
  /* مراقب محدود على الحاويات فقط + حارس إعادة دخول */
  var busy=false;
  function watch(id){
    var el=document.getElementById(id);
    if(!el || el.__w415) return;
    el.__w415=1;
    var mo=new MutationObserver(function(){
      if(busy) return;
      busy=true;
      try{ once(); } finally { busy=false; }
    });
    mo.observe(el,{childList:true,subtree:true,characterData:true});
  }
  function boot(){
    once();
    ['hmPrayers','pxPostProg','pxPostList','hmStreak'].forEach(watch);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,400);});
  else setTimeout(boot,400);
  document.addEventListener('click',function(){ setTimeout(once,120); setTimeout(once,700); },true);
  setInterval(function(){ if(!document.hidden) once(); },1500);
  window.__fix415=1;
})();

/* build 419: وسم أرقام الراديو لاتينية مرة واحدة بعد البناء */
(function(){window.__tagRx419=function(){var r=document.getElementById('rxScreen');if(!r)return;var ns=r.querySelectorAll('*');for(var i=0;i<ns.length;i++){if(ns[i].children.length===0&&!ns[i].hasAttribute('data-latin'))ns[i].setAttribute('data-latin','1');}};window.__rx419=1;})();

/* build 423: بانر التثبيت يختفي بعد ٦ ثواني وميظهرش تاني في نفس الجلسة */
(function(){
  function hide(){
    var b=document.getElementById('iosInstall');
    if(!b) return;
    b.classList.add('ios-hide');
    b.style.pointerEvents='none';
    b.style.display='none';
    try{ sessionStorage.setItem('ios_inst_hidden','1'); }catch(e){}
  }
  function boot(){
    var b=document.getElementById('iosInstall');
    if(!b) return;
    try{ if(sessionStorage.getItem('ios_inst_hidden')==='1'){ hide(); return; } }catch(e){}
    b.style.pointerEvents='none';
    setTimeout(hide,6000);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
  window.__ios423=1;
})();
