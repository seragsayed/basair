/* b717c-radio — مُستخرج من b717c.js (v904) بلا أي تغيير في الكود؛ يُحمَّل عند الطلب */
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
var vb2=document.querySelector('#rxs .rxs-volpct'); if(vb2) vb2.textContent=a.muted?'مكتوم':'يعمل';
el.setAttribute('aria-label',a.muted?'إلغاء الكتم':'كتم الصوت');
});
}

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
var vp=document.querySelector('#rxs .rxs-volpct'); if(vp&&a) vp.textContent=(vk&&vk.__mute)?(a.muted?'مكتوم':'يعمل'):(Math.round(a.volume*100)+'%');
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
var WAVE=[8,15,24,34,22]; 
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
var set=function(k,v){};
set('background','#142848'); set('padding','0'); set('margin','0 auto');
set('width','100%'); set('max-width','390px'); set('height','100%'); set('max-height','844px');
set('top','0'); set('bottom','auto'); set('border-radius','36px 36px 0 0');
set('overflow','hidden'); set('box-sizing','border-box');
set('display','flex'); set('flex-direction','column'); set('justify-content','flex-start');
}
var bd=root.querySelector('.rxs-bd'); if(bd&&bd.style) bd.style.setProperty('background','rgba(8,16,32,.62)','important');
['.rxs-grab','.rxs-head','.rxs-fm','.rxs-grille','.rxs-knobs','.rxs-status','.rxs-foot'].forEach(function(s){
var e=root.querySelector(s);
if(e&&e.style) e.style.setProperty('display','none','important');
});

var hd=document.createElement('div'); hd.className='r3-head';
hd.innerHTML='<div class="r3-logo"><svg viewBox="0 0 24 24"><path d="M6 20V11a6 6 0 0 1 12 0v9"/><path d="M9.5 20v-8.5a2.5 2.5 0 0 1 5 0V20"/></svg></div>'+
'<div class="r3-brand">بَصَائِر</div>';
sheet.appendChild(hd);

var t3=document.createElement('div'); t3.className='r3-title'; t3.textContent='محطات راديو بصائر';
sheet.appendChild(t3);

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

var st=document.createElement('div'); st.className='r3-stations';
st.innerHTML='<div class="r3-slbl">محطات البث:</div><div class="r3-cards"></div>';
sheet.appendChild(st);
var cards=st.querySelector('.r3-cards');

var vol=document.createElement('div'); vol.className='r3-vol';
vol.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L11.5 6.2v11.6L7.2 14.5H4z"/><path d="M15 9.4a4.2 4.2 0 0 1 0 5.2"/><path d="M17.6 7a7.6 7.6 0 0 1 0 10"/></svg>'+
'<input type="range" min="0" max="100" value="68" aria-label="الصوت">'+
'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L11.5 6.2v11.6L7.2 14.5H4z"/><path d="M15 9.4a4.2 4.2 0 0 1 0 5.2"/><path d="M17.6 7a7.6 7.6 0 0 1 0 10"/></svg>';
sheet.appendChild(vol);

var tabs=document.createElement('div'); tabs.className='r3-tabs';
tabs.innerHTML='<button data-t="lib"><svg viewBox="0 0 24 24"><path d="M5.6 8h12.8l1.1 11.4a1 1 0 0 1-1 1.1H5.5a1 1 0 0 1-1-1.1L5.6 8z"/><path d="M9.2 8V6.2a2.8 2.8 0 0 1 5.6 0V8"/></svg><span>المفضلة</span></button>'+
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
(function(){
if(!document.getElementById('rstationCss')){
var l=document.createElement('link'); l.id='rstationCss'; l.rel='stylesheet';
l.href='./radio-stations.css?v=4'; document.head.appendChild(l);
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
(function(){
var HLS_URL='https://service.webvideocore.net/CL1olYogIrDWvwqiIKK7eCxOS4PStqG9DuEjAr2ZjZQtvS3d4y9r0cvRhvS17SGN/a_7a4vuubc6mo8.m3u8';
var CDN='https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';
var LIVE=/(radiojar|itworkscdn|osina|streamerr|mp3quran)/i;
var loading=false, hls=null, original=null, usingHls=false, internal=false, starting=false;
function audio(){ return document.getElementById('audio'); }

function saverOn(){
try{ var c=JSON.parse(localStorage.getItem('qr21_set')||'{}'); return !!c.saver; }catch(e){ return false; }
}
function isCairo(){
try{ var s=JSON.parse(localStorage.getItem('qr_v2')||'{}'); return !s.station || s.station==='cairo'; }
catch(e){ return true; }
}
function loadHls(cb){
if(window.Hls){ cb(); return; }
if(loading){ setTimeout(function(){ loadHls(cb); },250); return; }
loading=true;
var s=document.createElement('script'); s.src=CDN; s.async=true;
s.onload=function(){ loading=false; cb(); };
s.onerror=function(){ loading=false; cb(new Error('hls-load-failed')); };
document.head.appendChild(s);
}
function stopHls(){
if(hls){ internal=true; try{ hls.destroy(); }catch(e){} internal=false; hls=null; }
usingHls=false;
}
function fallback(a){
if(!original) return;
var mp3=original;
stopHls();
try{ internal=true; a.src=mp3; internal=false; a.load(); a.play().catch(function(){}); }catch(e){ internal=false; }
}

function clearState(a){
try{ if(hls){ internal=true; hls.destroy(); internal=false; } }catch(e){ internal=false; }
hls=null; usingHls=false;
try{ internal=true; a.pause(); a.removeAttribute('src'); a.load(); internal=false; }catch(e){ internal=false; }
}
function startHls(a, mp3){
original=mp3;
starting=true;
clearState(a);
setTimeout(function(){ starting=false; },2500);
var native=a.canPlayType('application/vnd.apple.mpegurl');
if(native && !window.MediaSource){
usingHls=true;
try{ internal=true; a.src=HLS_URL; internal=false; a.load(); a.play().catch(function(){}); }catch(e){ internal=false; }
return;
}
loadHls(function(err){
if(err || !window.Hls || !window.Hls.isSupported()){ fallback(a); return; }
stopHls();
var h=new window.Hls({liveSyncDurationCount:3,maxBufferLength:30,lowLatencyMode:false,enableWorker:true});
hls=h; usingHls=true;
h.on(window.Hls.Events.ERROR,function(ev,data){
if(data && data.fatal){ usingHls=false; fallback(a); }
});
h.loadSource(HLS_URL);
internal=true; h.attachMedia(a); internal=false;
h.on(window.Hls.Events.MANIFEST_PARSED,function(){ a.play().catch(function(){}); });
});
}
function boot(){
var a=audio(); if(!a) return;
var d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'src');
try{
Object.defineProperty(a,'src',{
configurable:true,
get:function(){ return d.get.call(a); },
set:function(v){
if(internal){ d.set.call(a,v); return; }
if(v && LIVE.test(v) && isCairo() && !saverOn()){ startHls(a,v); return; }
d.set.call(a,v);
}
});
}catch(e){}

var pause0=a.pause.bind(a);
a.pause=function(){ if(!internal){ clearState(a); } return pause0(); };
a.addEventListener('stalled',function(){ retry(a); });
a.addEventListener('error',function(){
if(!usingHls || starting) return; 
if(!(a.error && a.error.code===4)) return; 
if(hls) return; 
fallback(a);
});
var lastRetry=0;
function retry(el){
var now=Date.now(); if(now-lastRetry<4000) return; lastRetry=now;
try{
if(usingHls && hls){ hls.startLoad(); el.play().catch(function(){}); return; }
if(el.src){ var s=el.src; internal=true; el.src=s; internal=false; el.load(); el.play().catch(function(){}); }
}catch(e){ internal=false; }
}

setInterval(function(){
if(!usingHls) return;
if(a.paused && a.currentTime===0){ fallback(a); }
},6000);
window.__radioHls={stop:function(){ clearState(a); try{ pause0(); }catch(e){} },usingHls:function(){ return usingHls; },url:function(){ return HLS_URL; },fallback:function(){ fallback(a); }};
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
(function(){
function build(){
var s=document.getElementById('rxs'); if(!s) return;
var fm=s.querySelector('.rxs-fm'); if(!fm) return;
if(!fm.querySelector('.rxs-bigfreq')){
var big=document.createElement('div'); big.className='rxs-bigfreq'; big.textContent='93.6';
var u=document.createElement('div'); u.className='rxs-fmunit'; u.textContent='FM';
var rg=document.createElement('div'); rg.className='rxs-range'; rg.textContent='88 – 108';
var dv=document.createElement('div'); dv.className='rxs-div';
fm.appendChild(big); fm.appendChild(u); fm.appendChild(rg); fm.appendChild(dv);
}
var knobs=s.querySelector('.rxs-knobs');
if(knobs && !s.querySelector('.rxs-status')){
var st=document.createElement('div'); st.className='rxs-status';
var b=document.createElement('b'); b.className='rxs-st-state'; b.textContent='متوقف';
var sp=document.createElement('span'); sp.className='rxs-st-net'; sp.textContent='الاتصال متوسط · بث إنترنت · 24 ساعة';
st.appendChild(b); st.appendChild(sp);
knobs.parentNode.insertBefore(st, knobs.nextSibling);
}
}
function sync(){
var s=document.getElementById('rxs'); if(!s) return;
var au=document.getElementById('audio');
var st=s.querySelector('.rxs-st-state');
if(st && au) st.textContent = au.paused ? 'متوقف' : 'يعمل الآن';
var ti=s.querySelector('.rxs-title'); if(ti && ti.textContent.trim()!=='الإذاعة') ti.textContent='الإذاعة';
var sb=document.getElementById('rxsSub'); if(sb && sb.textContent.indexOf('FM')<0) sb.textContent='FM · بث مباشر';
var chip=document.getElementById('rxsChip'); if(chip && au) chip.textContent = au.paused ? 'متوقف' : 'يعمل الآن';
if(!s.__hid){
s.querySelectorAll('*').forEach(function(e){
var t=(e.textContent||'').trim();
if(/^d{1,3}%$/.test(t) && e.children.length===0){ var row=e.parentElement; if(row && row!==s) row.style.display='none'; s.__hid=1; }
});
s.querySelectorAll('[class*=star],[class*=batt]').forEach(function(e){ e.style.display='none'; });
}
}
var n=0;
var iv=setInterval(function(){ build(); sync(); if(++n>2400) clearInterval(iv); }, 1000);
document.addEventListener('DOMContentLoaded', build);
})();
