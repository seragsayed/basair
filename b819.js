(function(){if(window.__mtBuild>=819)return;window.__mtBuild=819;
/* ===== build 730 ===== */
(function(){
 function q(a){return [].slice.call(document.querySelectorAll(a));}
 function isDay(){
   return document.body.className.indexOf('mfx-night')<0;
 }
 function apply(){
   var day=isDay();
   var col=day?'#142848':'#F4F0E8';
   var bg=day?'#FFFFFF':'rgba(244,240,232,.10)';
   var bd=day?'1.5px solid rgba(20,40,72,.25)':'1.5px solid rgba(244,240,232,.30)';
   q('input,textarea,select').forEach(function(e){
     var t=(e.type||'').toLowerCase();
     if(t==='range'||t==='checkbox'||t==='radio'||t==='color'||t==='file') return;
     e.style.setProperty('color',col,'important');
     e.style.setProperty('background',bg,'important');
     e.style.setProperty('border',bd,'important');
     e.style.setProperty('caret-color',col,'important');
   });
   q('nav .cfab.on .lbl').forEach(function(e){ e.style.setProperty('color',col,'important'); });
   q('.p26-tile.sel small').forEach(function(e){ e.style.setProperty('color',col,'important'); });
   var s=document.getElementById('b730');
   var css='body.mfx-night .nextprayer{background:#1D3559!important;border:1px solid rgba(224,176,36,.30)!important}'
   +'body.mfx-night .nextprayer .ptime,body.mfx-night .nextprayer .n{color:#F4F0E8!important}'
   +'html[data-mt="fajr"] .nextprayer{background:#FFFFFF!important}';
   if(!s){ s=document.createElement('style'); s.id='b730'; document.head.appendChild(s); }
   if(s.textContent!==css) s.textContent=css;
 }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply); else apply();
 window.addEventListener('pageshow',apply);
 document.addEventListener('visibilitychange',apply);
 document.addEventListener('click',function(){setTimeout(apply,700);},true);
 document.addEventListener('change',function(){setTimeout(apply,400);},true);
 setTimeout(apply,900); setTimeout(apply,2000); setTimeout(apply,3200); setTimeout(apply,5000);
})();

/* ===== build 732 ===== */
(function(){
 function q(a){return [].slice.call(document.querySelectorAll(a));}
 function isDay(){
   return document.body.className.indexOf('mfx-night')<0;
 }
 function apply(){
   var day=isDay();
   var col=day?'#142848':'#F4F0E8';
   var bg=day?'#FFFFFF':'#1D3559';
   var bd=day?'1.5px solid rgba(20,40,72,.25)':'1.5px solid rgba(244,240,232,.30)';
   q('input,textarea,select').forEach(function(e){
     var t=(e.type||'').toLowerCase();
     if(t==='range'||t==='checkbox'||t==='radio'||t==='color'||t==='file') return;
     e.style.setProperty('color',col,'important');
     e.style.setProperty('background',bg,'important');
     e.style.setProperty('border',bd,'important');
     e.style.setProperty('caret-color',col,'important');
   });
   q('nav .cfab.on .lbl').forEach(function(e){ e.style.setProperty('color',col,'important'); });
   q('.p26-tile.sel small').forEach(function(e){ e.style.setProperty('color',col,'important'); });
   var s=document.getElementById('b732');
   var css='body.mfx-night .nextprayer{background:#1D3559!important;border:1px solid rgba(224,176,36,.30)!important}'
   +'body.mfx-night .nextprayer .ptime,body.mfx-night .nextprayer .n{color:#F4F0E8!important}'
   +'html[data-mt="fajr"] .nextprayer{background:#FFFFFF!important}'
   +'.p26-j-row label[for="p26JumuMin"]{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;white-space:nowrap!important;margin:0!important}';
   if(!s){ s=document.createElement('style'); s.id='b732'; document.head.appendChild(s); }
   if(s.textContent!==css) s.textContent=css;
 }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply); else apply();
 window.addEventListener('pageshow',apply);
 document.addEventListener('visibilitychange',apply);
 document.addEventListener('click',function(){setTimeout(apply,700);},true);
 document.addEventListener('change',function(){setTimeout(apply,400);},true);
 setTimeout(apply,900); setTimeout(apply,2000); setTimeout(apply,3200); setTimeout(apply,5000);
})();

/* ===== build 733 ===== */
(function(){
 function q(a){return [].slice.call(document.querySelectorAll(a));}
 function fixChips(){
   q('.p26-chip small').forEach(function(el){
     if(el.getAttribute('data-b733')) return;
     var t=(el.textContent||'').trim();
     var m=t.match(/^(.*?)\s*(\d{1,2}:\d{2}(?:\s*[\u0635\u0645])?)$/);
     if(!m){ return; }
     el.setAttribute('data-b733','1');
     el.textContent='';
     el.appendChild(document.createTextNode(m[1]+' '));
     var sp=document.createElement('span'); sp.setAttribute('dir','ltr'); sp.style.unicodeBidi='isolate'; sp.textContent=m[2];
     el.appendChild(sp);
   });
 }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',fixChips); else fixChips();
 document.addEventListener('click',function(){setTimeout(fixChips,600);},true);
 setTimeout(fixChips,900); setTimeout(fixChips,2200); setTimeout(fixChips,4000);
})();

/* ===== build 734 ===== */
(function(){
 var css='#view-home .hm-hello h1{font-size:44px!important}'
 +'html[data-mt] #view-home .hm-hello h1{font-size:44px!important;line-height:1.45!important}'
 +'html[data-mt="fajr"] #view-home .hm-hello h1{font-size:44px!important}';
 function apply(){ var s=document.getElementById('b734'); if(!s){s=document.createElement('style');s.id='b734';document.head.appendChild(s);} if(s.textContent!==css)s.textContent=css; }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply); else apply();
 window.addEventListener('pageshow',apply);
 setTimeout(apply,900); setTimeout(apply,2500);
})();

/* ===== build 735 ===== */
(function(){
 function q(a){return [].slice.call(document.querySelectorAll(a));}
 function isDay(){ return document.body.className.indexOf('mfx-night')<0; }
 function apply(){
   var day=isDay();
   var col=day?'#142848':'#F4F0E8';
   var bg=day?'#FFFFFF':'#1D3559';
   var bd=day?'1.5px solid rgba(20,40,72,.25)':'1.5px solid rgba(244,240,232,.30)';
   q('input,textarea,select').forEach(function(e){
     var t=(e.type||'').toLowerCase();
     if(t==='range'||t==='checkbox'||t==='radio'||t==='color'||t==='file') return;
     e.style.setProperty('color',col,'important');
     e.style.setProperty('background',bg,'important');
     e.style.setProperty('border',bd,'important');
     e.style.setProperty('caret-color',col,'important');
   });
   q('nav .cfab.on .lbl').forEach(function(e){ e.style.setProperty('color',col,'important'); });
   q('.p26-tile.sel small').forEach(function(e){ e.style.setProperty('color',col,'important'); });
   q('select option').forEach(function(e){ e.style.setProperty('color',col,'important'); e.style.setProperty('background',bg,'important'); });
 }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply); else apply();
 window.addEventListener('pageshow',apply);
 document.addEventListener('visibilitychange',apply);
 document.addEventListener('click',function(){setTimeout(apply,700);},true);
 document.addEventListener('change',function(){setTimeout(apply,400);},true);
 setTimeout(apply,900); setTimeout(apply,2000); setTimeout(apply,3200); setTimeout(apply,5000);
})();

/* ===== build 736 ===== */
(function(){
 var MIN=[0,15,30,60], idx=0, endAt=0, iv=null;
 function $(i){return document.getElementById(i);}
 function pauseAll(){ [].slice.call(document.querySelectorAll('audio')).forEach(function(a){ try{ a.pause(); }catch(e){} }); }
 function paint(){ var b=$('b736timer'); if(!b) return; if(!endAt){ b.textContent='مؤقت'; b.style.background='transparent'; return; } var s=Math.max(0,Math.round((endAt-Date.now())/1000)); var mm=Math.floor(s/60), ss=s%60; b.textContent='مؤقت '+mm+':'+(ss<10?'0':'')+ss; b.style.background='rgba(224,176,36,.18)'; }
 function tick(){ if(!endAt){ if(iv){clearInterval(iv);iv=null;} paint(); return; } if(Date.now()>=endAt){ pauseAll(); endAt=0; idx=0; if(iv){clearInterval(iv);iv=null;} } paint(); }
 function cycle(){ idx=(idx+1)%MIN.length; var m=MIN[idx]; if(!m){ endAt=0; if(iv){clearInterval(iv);iv=null;} paint(); return; } endAt=Date.now()+m*60000; if(!iv) iv=setInterval(tick,1000); paint(); }
 function row(){
   var sh=document.querySelector('#rxs .rxs-sheet'); if(!sh) return;
   var stage=sh.querySelector('.r3-stage'); if(!stage) return;
   if(!$('b736row')){
     var r=document.createElement('div'); r.id='b736row';
     r.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 16px 6px;direction:rtl';
     var q=document.createElement('div'); q.style.cssText='display:flex;align-items:center;gap:6px;font-size:11.5px';
     q.innerHTML='<span style="display:inline-flex;align-items:flex-end;gap:2px;height:12px"><i style="width:3px;height:5px;background:#E0B024;border-radius:1px;display:block"></i><i style="width:3px;height:8px;background:#E0B024;border-radius:1px;display:block"></i><i style="width:3px;height:12px;background:rgba(224,176,36,.30);border-radius:1px;display:block"></i></span><span id="b736qt">الاتصال متوسط</span>';
     var t=document.createElement('button'); t.type='button'; t.id='b736timer';
     t.style.cssText='font:600 11.5px/1 inherit;padding:6px 11px;border-radius:999px;border:1px solid rgba(224,176,36,.45);background:transparent;color:inherit';
     t.textContent='مؤقت';
     t.addEventListener('click',function(ev){ ev.stopPropagation(); ev.preventDefault(); cycle(); });
     r.appendChild(q); r.appendChild(t);
     stage.parentNode.insertBefore(r, stage.nextSibling);
   }
   var net=sh.querySelector('.rxs-st-net');
   if(net && net.getAttribute('data-b736')!=='1'){ net.setAttribute('data-b736','1'); net.textContent=String(net.textContent||'').replace(/\s*·\s*24\s*ساعة/,''); }
   var lbl=[].slice.call(sh.querySelectorAll('.r3-stations *')).filter(function(e){return e.children.length===0 && /محطات البث/.test(e.textContent||'');})[0];
   if(lbl){ lbl.style.setProperty('padding-right','16px','important'); lbl.style.setProperty('white-space','nowrap','important'); var par=lbl.parentElement; if(par) par.style.setProperty('overflow','visible','important'); }
   if(document.getElementById('rxs') && document.getElementById('rxs').classList.contains('on')) document.body.style.overflow='hidden'; else document.body.style.overflow='';
 }
 function boot(){ row(); setTimeout(row,800); setTimeout(row,2000); setTimeout(row,3500); }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
 document.addEventListener('click',function(){setTimeout(row,500);},true);
 window.addEventListener('pageshow',boot);
})();

/* ===== build 737 ===== */
(function(){
 var MIN=[0,15,30,60], idx=0, endAt=0, iv=null;
 function $(i){return document.getElementById(i);}
 function pauseAll(){ [].slice.call(document.querySelectorAll('audio')).forEach(function(a){ try{ a.pause(); }catch(e){} }); }
 function paint(){ var b=$('b736timer'); if(!b) return; if(!endAt){ b.textContent='مؤقت'; b.style.background='transparent'; return; } var s=Math.max(0,Math.round((endAt-Date.now())/1000)); var mm=Math.floor(s/60), ss=s%60; b.textContent='مؤقت '+mm+':'+(ss<10?'0':'')+ss; b.style.background='rgba(224,176,36,.18)'; }
 function tick(){ if(!endAt){ if(iv){clearInterval(iv);iv=null;} paint(); return; } if(Date.now()>=endAt){ pauseAll(); endAt=0; idx=0; if(iv){clearInterval(iv);iv=null;} } paint(); }
 function cycle(){ idx=(idx+1)%MIN.length; var m=MIN[idx]; if(!m){ endAt=0; if(iv){clearInterval(iv);iv=null;} paint(); return; } endAt=Date.now()+m*60000; if(!iv) iv=setInterval(tick,1000); paint(); }
 function row(){
   var sh=document.querySelector('#rxs .rxs-sheet'); if(!sh) return;
   var vol=sh.querySelector('.r3-vol'); if(!vol) return;
   var r=$('b736row');
   if(!r){
     r=document.createElement('div'); r.id='b736row';
     r.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 16px;direction:rtl;box-sizing:border-box;width:100%;position:relative;z-index:6;border-top:1px solid rgba(244,240,232,.12)';
     var q=document.createElement('div'); q.style.cssText='display:flex;align-items:center;gap:6px;font-size:11.5px;color:inherit';
     q.innerHTML='<span style="display:inline-flex;align-items:flex-end;gap:2px;height:12px"><i style="width:3px;height:5px;background:#E0B024;border-radius:1px;display:block"></i><i style="width:3px;height:8px;background:#E0B024;border-radius:1px;display:block"></i><i style="width:3px;height:12px;background:rgba(224,176,36,.30);border-radius:1px;display:block"></i></span><span id="b736qt">الاتصال متوسط</span>';
     var t=document.createElement('button'); t.type='button'; t.id='b736timer';
     t.style.cssText='font:600 11.5px/1 inherit;padding:6px 11px;border-radius:999px;border:1px solid rgba(224,176,36,.45);background:transparent;color:inherit;white-space:nowrap';
     t.textContent='مؤقت';
     t.addEventListener('click',function(ev){ ev.stopPropagation(); ev.preventDefault(); cycle(); });
     r.appendChild(q); r.appendChild(t);
   }
   if(r.parentNode!==sh || r.nextElementSibling!==vol) sh.insertBefore(r, vol);
   paint();
   var net=sh.querySelector('.rxs-st-net');
   if(net && net.getAttribute('data-b737')!=='1'){ net.setAttribute('data-b737','1'); net.textContent=String(net.textContent||'').replace(/\s*·\s*24\s*ساعة/,''); }
   if(document.getElementById('rxs') && document.getElementById('rxs').classList.contains('on')) document.body.style.overflow='hidden'; else document.body.style.overflow='';
 }
 function boot(){ row(); setTimeout(row,800); setTimeout(row,2000); setTimeout(row,3500); }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
 document.addEventListener('click',function(){setTimeout(row,500);},true);
 window.addEventListener('pageshow',boot);
})();

/* ===== build 738 ===== */
(function(){
 var MIN=[0,15,30,60], idx=0, endAt=0, iv=null;
 function $(i){return document.getElementById(i);}
 function pauseAll(){ [].slice.call(document.querySelectorAll('audio')).forEach(function(a){ try{ a.pause(); }catch(e){} }); }
 function paint(){ var b=$('b736timer'); if(!b) return; if(!endAt){ b.textContent='مؤقت'; b.style.background='transparent'; return; } var s=Math.max(0,Math.round((endAt-Date.now())/1000)); var mm=Math.floor(s/60), ss=s%60; b.textContent='مؤقت '+mm+':'+(ss<10?'0':'')+ss; b.style.background='rgba(224,176,36,.18)'; }
 function tick(){ if(!endAt){ if(iv){clearInterval(iv);iv=null;} paint(); return; } if(Date.now()>=endAt){ pauseAll(); endAt=0; idx=0; if(iv){clearInterval(iv);iv=null;} } paint(); }
 function cycle(){ idx=(idx+1)%MIN.length; var m=MIN[idx]; if(!m){ endAt=0; if(iv){clearInterval(iv);iv=null;} paint(); return; } endAt=Date.now()+m*60000; if(!iv) iv=setInterval(tick,1000); paint(); }
 function stationName(){ var t=document.querySelector('#rxs .r3-card.is-on'); return t?String(t.textContent||'').replace(/مباشر/,'').trim():'بصائر'; }
 function share(){
   var name=stationName(); var url='https://basair-app.pages.dev/';
   var txt='إذاعة '+name+' — بصائر';
   try{ if(navigator.share){ navigator.share({title:'بصائر',text:txt,url:url}).catch(function(){}); return; } }catch(e){}
   try{ if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(url).then(function(){ toastShare('تم نسخ الرابط'); }).catch(function(){ toastShare(url); }); return; } }catch(e){}
   toastShare(url);
 }
 function toastShare(msg){ var d=$('b736toast'); if(!d){ d=document.createElement('div'); d.id='b736toast'; d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:96px;z-index:2147483646;background:#142848;color:#F4F0E8;font:600 12.5px/1 system-ui,sans-serif;padding:10px 16px;border-radius:999px;box-shadow:0 8px 24px -10px rgba(0,0,0,.5)'; document.body.appendChild(d); } d.textContent=msg; d.style.opacity='1'; setTimeout(function(){ try{ d.remove(); }catch(e){} },2200); }
 function row(){
   var sh=document.querySelector('#rxs .rxs-sheet'); if(!sh) return;
   var vol=sh.querySelector('.r3-vol'); if(!vol) return;
   var r=$('b736row');
   if(!r){
     r=document.createElement('div'); r.id='b736row';
     r.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 16px;direction:rtl;box-sizing:border-box;width:100%;position:relative;z-index:6;border-top:1px solid rgba(244,240,232,.12)';
     var q=document.createElement('div'); q.style.cssText='display:flex;align-items:center;gap:6px;font-size:11.5px;color:inherit';
     q.innerHTML='<span style="display:inline-flex;align-items:flex-end;gap:2px;height:12px"><i style="width:3px;height:5px;background:#E0B024;border-radius:1px;display:block"></i><i style="width:3px;height:8px;background:#E0B024;border-radius:1px;display:block"></i><i style="width:3px;height:12px;background:rgba(224,176,36,.30);border-radius:1px;display:block"></i></span><span id="b736qt">الاتصال متوسط</span>';
     var box=document.createElement('div'); box.style.cssText='display:flex;align-items:center;gap:6px';
     var t=document.createElement('button'); t.type='button'; t.id='b736timer';
     t.style.cssText='font:600 11.5px/1 inherit;padding:6px 11px;border-radius:999px;border:1px solid rgba(224,176,36,.45);background:transparent;color:inherit;white-space:nowrap';
     t.textContent='مؤقت';
     t.addEventListener('click',function(ev){ ev.stopPropagation(); ev.preventDefault(); cycle(); });
     var s=document.createElement('button'); s.type='button'; s.id='b736share';
     s.style.cssText='font:600 11.5px/1 inherit;padding:6px 11px;border-radius:999px;border:1px solid rgba(224,176,36,.45);background:transparent;color:inherit;white-space:nowrap';
     s.textContent='مشاركة';
     s.addEventListener('click',function(ev){ ev.stopPropagation(); ev.preventDefault(); share(); });
     box.appendChild(t); box.appendChild(s);
     r.appendChild(q); r.appendChild(box);
   }
   if(r.parentNode!==sh || r.nextElementSibling!==vol) sh.insertBefore(r, vol);
   paint();
   var lbl=[].slice.call(sh.querySelectorAll('.r3-stations *')).filter(function(e){return e.children.length===0 && /محطات البث/.test(e.textContent||'');})[0];
   if(lbl){ lbl.style.setProperty('text-align','right','important'); lbl.style.setProperty('padding-right','16px','important'); lbl.style.setProperty('display','block','important'); }
   var net=sh.querySelector('.rxs-st-net');
   if(net && net.getAttribute('data-b737')!=='1'){ net.setAttribute('data-b737','1'); net.textContent=String(net.textContent||'').replace(/\s*·\s*24\s*ساعة/,''); }
   if(document.getElementById('rxs') && document.getElementById('rxs').classList.contains('on')) document.body.style.overflow='hidden'; else document.body.style.overflow='';
 }
 function boot(){ row(); setTimeout(row,800); setTimeout(row,2000); setTimeout(row,3500); }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
 document.addEventListener('click',function(){setTimeout(row,500);},true);
 window.addEventListener('pageshow',boot);
})();

/* ===== build 739 ===== */
(function(){
 function $(i){return document.getElementById(i);}
 function stationName(){ var t=document.querySelector('#rxs .r3-card.is-on'); return t?String(t.textContent||'').replace(/مباشر/,'').trim():'بصائر'; }
 function toast(msg){ var d=$('b739t'); if(!d){ d=document.createElement('div'); d.id='b739t'; d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:96px;z-index:2147483646;background:#142848;color:#F4F0E8;font:600 12.5px/1 system-ui,sans-serif;padding:10px 16px;border-radius:999px'; document.body.appendChild(d); } d.textContent=msg; setTimeout(function(){ try{ d.remove(); }catch(e){} },2200); }
 function share(){
   var name=stationName(), url='https://basair-app.pages.dev/';
   try{ if(navigator.share){ navigator.share({title:'بصائر',text:'إذاعة '+name+' — بصائر',url:url}).catch(function(){}); return; } }catch(e){}
   try{ if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(url).then(function(){ toast('تم نسخ الرابط'); }).catch(function(){ toast(url); }); return; } }catch(e){}
   toast(url);
 }
 function ensure(){
   var sh=document.querySelector('#rxs .rxs-sheet'); if(!sh) return;
   var row=$('b736row'); if(!row) return;
   if(!$('b736share')){
     var s=document.createElement('button'); s.type='button'; s.id='b736share';
     s.style.cssText='font:600 11.5px/1 inherit;padding:6px 11px;border-radius:999px;border:1px solid rgba(224,176,36,.45);background:transparent;color:inherit;white-space:nowrap';
     s.textContent='مشاركة';
     s.addEventListener('click',function(ev){ ev.stopPropagation(); ev.preventDefault(); share(); });
     var t=$('b736timer');
     if(t&&t.parentNode) t.parentNode.appendChild(s); else row.appendChild(s);
   }
 }
 function boot(){ ensure(); setTimeout(ensure,700); setTimeout(ensure,1800); setTimeout(ensure,3200); }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
 document.addEventListener('click',function(){setTimeout(ensure,600);},true);
})();

/* ===== build 740 ===== */
(function(){
 function q(a){return [].slice.call(document.querySelectorAll(a));}

 function wirdText(k){
   var H=window.ADHKAR_HISN; if(!H||!H[k]||!H[k].length) return '';
   var cnt={};
   try{
     var S2=JSON.parse(localStorage.getItem('qr_v2')||'{}'); var a=S2&&S2.adhkar; var now=new Date();
     var tk=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
     if(a&&a.date===tk&&a[k]) cnt=a[k];
   }catch(e){}
   var done=0,i,it;
   for(i=0;i<H[k].length;i++){ it=H[k][i]; if((cnt[it.id]||0)>=(it.n||1)) done++; }
   if(done>=H[k].length) return 'تم ✓';
   return done+' من '+H[k].length;
 }
 function syncWird(){
   var on=localStorage.getItem('qr_wird_ind')==='1';
   var wc=document.getElementById('wirdCard');
   if(wc){
     try{
       var bgc=window.getComputedStyle(wc).backgroundColor||'';
       var pp=bgc.match(/[0-9.]+/g);
       var dark=false;
       if(pp&&pp.length>=3){ dark=((0.2126*parseFloat(pp[0])+0.7152*parseFloat(pp[1])+0.0722*parseFloat(pp[2]))/255)<0.45; }
       if(wc.classList.contains('night')!==dark) wc.classList.toggle('night',dark);
       if(wc.classList.contains('day')===dark) wc.classList.toggle('day',!dark);
     }catch(e){}
     var sw=wc.querySelector('.sw'); if(sw){ sw.classList.toggle('on',on); sw.setAttribute('aria-checked',on?'true':'false'); }
     var chip=wc.querySelector('.sx-chipst'); if(chip) chip.textContent=on?'مُفعَّل':'مُعطَّل';
   }
   var secs=document.querySelectorAll('#view-adhkar .adh-sec');
   for(var i=0;i<secs.length;i++){
     var b=secs[i], k=b.getAttribute('data-sec'), sp=b.querySelector('span'), old=b.querySelector('.adh-pct');
     if(!on||!sp||['morning','evening','sleep'].indexOf(k)<0){ if(old) old.parentNode.removeChild(old); continue; }
     var txt=wirdText(k);
     if(!txt){ if(old) old.parentNode.removeChild(old); continue; }
     if(!old){ old=document.createElement('em'); old.className='adh-pct'; sp.appendChild(old); }
     if(old.textContent!==txt) old.textContent=txt;
     var dv=(txt.indexOf('تم')===0)?'1':'0';
     if(old.getAttribute('data-done')!==dv) old.setAttribute('data-done',dv);
   }
 }
 function fix(){
  var row=document.querySelector('#rxs .r3-cards');
  if(row){
    if(row.style.getPropertyValue('display')!=='flex'){row.style.setProperty('display','flex','important');}
    if(row.style.getPropertyValue('flex-flow')!=='row nowrap'){row.style.setProperty('flex-flow','row nowrap','important');}
    if(row.style.getPropertyValue('overflow-x')!=='auto'){row.style.setProperty('overflow-x','auto','important');}
    if(row.style.getPropertyValue('overflow-y')!=='hidden'){row.style.setProperty('overflow-y','hidden','important');}
    var cc=row.querySelectorAll('.r3-card');
    for(var i2=0;i2<cc.length;i2++){var c2=cc[i2];
      if(c2.style.getPropertyValue('flex')!=='0 0 108px'){c2.style.setProperty('flex','0 0 108px','important');}
      if(c2.style.getPropertyValue('width')!=='108px'){c2.style.setProperty('width','108px','important');}}
  }
  var secs=document.querySelectorAll('#view-adhkar .adh-sec');
  var secWant='rgba(244,240,232,.40)';
  for(var i9=0;i9<secs.length;i9++){if(secs[i9].style.getPropertyValue('border-top-color')!==secWant){secs[i9].style.setProperty('border-top-color',secWant,'important');}}
  var ab=document.querySelector('#view-adhkar .v2-back');
  if(ab){if(ab.style.getPropertyValue('width')!=='34px'){ab.style.setProperty('width','34px','important');ab.style.setProperty('height','34px','important');ab.style.setProperty('min-width','34px','important');ab.style.setProperty('min-height','34px','important');}}
  var stg=document.querySelector('#view-settings');
  if(stg&&!document.getElementById('vtagBuild')){
    var vt=document.createElement('div');vt.id='vtagBuild';
    vt.textContent='النسخة '+(window.QR_BUILD||'');
    vt.style.cssText='text-align:center;font-size:11px;font-weight:600;padding:14px 0 20px;letter-spacing:.2px';
    stg.appendChild(vt);
  }
  var vt2=document.getElementById('vtagBuild');
  if(vt2){var want=(document.documentElement.getAttribute('data-mt')==='fajr')?'#5C6675':'rgba(244,240,232,.75)';
    if(vt2.style.getPropertyValue('color')!==want){vt2.style.setProperty('color',want,'important');}}
  var wcss=document.getElementById('b819wird');
  if(!wcss){ wcss=document.createElement('style'); wcss.id='b819wird'; document.head.appendChild(wcss); }
  var wtxt='#wirdCard.night .stitle{color:#F4F0E8!important}'
   +'#wirdCard.day .stitle{color:#142848!important}'
   +'#wirdCard.night .srow2 label{color:rgba(244,240,232,.85)!important}'
   +'#wirdCard.day .srow2 label{color:#33445C!important}'
   +'#wirdCard.night .noterow{background:rgb(27,47,79)!important;color:rgba(244,240,232,.78)!important;border:1px solid rgba(244,240,232,.16)!important;border-radius:12px!important}'
   +'#wirdCard.day .noterow{background:#FFFFFF!important;color:#142848!important;border:1px solid rgba(20,40,72,.14)!important;border-radius:12px!important}'
   +'#view-adhkar .adh-sec span .adh-pct{display:inline-block;margin-inline-start:6px;font-style:normal;font-size:11.5px;color:rgba(244,240,232,.80)!important;-webkit-text-fill-color:rgba(244,240,232,.80)!important}'
   +'#view-adhkar .adh-sec span .adh-pct[data-done="1"]{color:#E0B024!important;-webkit-text-fill-color:#E0B024!important}'
   +'#view-adhkar .adh-sec span .adh-pct:before{content:"\\00B7  ";color:rgba(244,240,232,.55)}'
   +'#hmQpct.q-day{color:#142848!important;-webkit-text-fill-color:#142848!important;background:rgba(255,255,255,.92)!important;border-radius:7px!important;font-size:11.5px!important;font-weight:700!important}'
   +'#hmQpct.q-night{color:#F4F0E8!important;-webkit-text-fill-color:#F4F0E8!important;background:rgba(20,40,72,.88)!important;border-radius:7px!important;font-size:11.5px!important;font-weight:700!important}'
   +'html body nav.nav button.cfab{height:44px!important;margin:0!important;transform:translateY(-14px)!important}'
   +'html body nav.nav button.cfab .cfc{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;max-height:44px!important;aspect-ratio:1/1!important;flex:0 0 44px!important;align-self:center!important;box-sizing:border-box!important;border-radius:50%!important;background:#E0B024!important;box-shadow:0 10px 22px -12px rgba(0,0,0,.55)!important;border:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;line-height:1!important}'
   +'html body nav.nav button.cfab .cfc svg{width:22px!important;height:22px!important;stroke:#142848!important;fill:none!important}'
   +'html body nav.nav button.cfab .cfc svg circle,html body nav.nav button.cfab .cfc svg path{stroke:#142848!important;fill:none!important}'
   +'#toTop{display:none!important}'
   
   
   
   
   
   ;
  if(wcss.textContent!==wtxt) wcss.textContent=wtxt;
  var sgs=document.getElementById('view-settings');
  if(sgs&&!document.getElementById('wirdCard')){
    var wc2=document.createElement('div'); wc2.className='card'; wc2.id='wirdCard';
    wc2.innerHTML='<div class="shead"><div class="stitle">مؤشر إتمام الورد</div></div>'
     +'<div class="srow2"><label>إظهار المؤشر في شاشة الأذكار<span class="sx-chipst">مُعطَّل</span></label>'
     +'<button class="sw" type="button" role="switch" aria-checked="false"><i></i></button></div>'
     +'<div class="noterow b819box">يعرض أسفل كل قسم عدد ما أُتمَّ من أذكاره اليوم، ولا يغيّر شيئًا في الأذكار نفسها.</div>';
    var rc=null, cc=sgs.querySelectorAll('.card');
    for(var w=0;w<cc.length;w++){ if((cc[w].textContent||'').indexOf('إعادة تعيين المظهر')>=0){ rc=cc[w]; break; } }
    if(rc&&rc.parentNode) rc.parentNode.insertBefore(wc2,rc); else sgs.appendChild(wc2);
    wc2.querySelector('.sw').addEventListener('click',function(){
      var on=localStorage.getItem('qr_wird_ind')==='1';
      localStorage.setItem('qr_wird_ind',on?'0':'1');
      syncWird();
    });
  }
  syncWird();

  var tt=document.getElementById('toTop'); if(tt){ tt.style.setProperty('display','none','important'); }
  var qp=document.getElementById('hmQpct');
  if(qp){
    if(qp.style.getPropertyValue('color')) qp.style.removeProperty('color');
    if(qp.style.getPropertyValue('-webkit-text-fill-color')) qp.style.removeProperty('-webkit-text-fill-color');
    qp.style.setProperty('font-size','12px','important');
    var bar=qp.closest?qp.closest('.hm-bar'):null;
    var host=bar?bar.closest('.hm-card'):null;
    var darkQ=false;
    try{
      var bgq=window.getComputedStyle(host||bar||qp).backgroundColor||'';
      var pq=bgq.match(/[0-9.]+/g);
      if(pq&&pq.length>=3){ darkQ=((0.2126*parseFloat(pq[0])+0.7152*parseFloat(pq[1])+0.0722*parseFloat(pq[2]))/255)<0.45; }
    }catch(e){}
    var wantQ=darkQ?'q-night':'q-day';
    if(!qp.classList.contains(wantQ)){ qp.classList.remove('q-day','q-night'); qp.classList.add(wantQ); }
  }
  var cf=document.querySelector('nav.nav button.cfab .cfc svg');
  if(cf){
    if(cf.style.getPropertyValue('stroke')) cf.style.removeProperty('stroke');
    if(cf.style.getPropertyValue('fill')) cf.style.removeProperty('fill');
  }
  var day=document.documentElement.getAttribute('data-mt')==='fajr';
  var onc=row?(row.querySelector('.r3-card.is-on')||row.querySelector('.r3-card.on')):null;
  if(row&&onc&&row.__last!==onc.textContent){row.__last=onc.textContent;try{onc.scrollIntoView({inline:'center',block:'nearest'});}catch(e){}}
  var chip=document.querySelector('button.p26-chip.on small');
  if(chip&&chip.style.getPropertyValue('color')!=='#142848'){chip.style.setProperty('color','#142848','important');chip.style.setProperty('-webkit-text-fill-color','#142848','important');}
  if(!window.__bordObs){
    window.__bordObs=1;
    try{
      var mo2=new MutationObserver(function(ms){
        var dayN=document.documentElement.getAttribute('data-mt')==='fajr';

        for(var m=0;m<ms.length;m++){var el=ms[m].target;if(!el||!el.style)continue;
          var c=window.getComputedStyle(el).borderTopColor;var p=(c||'').match(/[0-9.]+/g);if(!p)continue;
          var al=p[3]===undefined?1:parseFloat(p[3]);
          var bg=window.getComputedStyle(el).backgroundColor;var pb=(bg||'').match(/[0-9.]+/g)||[255,255,255];
          var mix=[0,1,2].map(function(i){return Math.round(+p[i]*al+ +pb[i]*(1-al));});
          var f=function(v){v=v/255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);};
          var L=0.2126*f(mix[0])+0.7152*f(mix[1])+0.0722*f(mix[2]);
          if(/input|textarea|select/i.test(el.tagName)){
            if(dayN&&L>0.45){el.style.setProperty('border-color','#7E8798','important');}
            else if(!dayN&&L<0.2){el.style.setProperty('border-color','rgba(244,240,232,.55)','important');}
          }
        }
      });
      mo2.observe(document.body,{attributes:true,subtree:true,attributeFilter:['style']});
    }catch(e){}
  }
  if(day){
    var lum=function(c){var p=(c||'').match(/[0-9.]+/g);if(!p)return 1;var f=function(v){v=v/255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);};return 0.2126*f(+p[0])+0.7152*f(+p[1])+0.0722*f(+p[2]);};
    var flds=document.querySelectorAll('input,textarea,select');
    for(var i8=0;i8<flds.length;i8++){var fe=flds[i8];if(!fe.style)continue;var bc=window.getComputedStyle(fe).borderTopColor;
      var al=(bc.match(/[0-9.]+/g)||[])[3];var a2=al===undefined?1:parseFloat(al);var bgc=window.getComputedStyle(fe).backgroundColor;
      var pb=(bgc.match(/[0-9.]+/g)||[255,255,255]);var mix='rgb('+[0,1,2].map(function(i3){return Math.round((+((bc.match(/[0-9.]+/g)||[0,0,0])[i3])*a2)+(+(pb[i3]||255)*(1-a2)));}).join(',')+')';
      if(lum(mix)>0.45){if(fe.style.getPropertyValue('border-color')!=='#7E8798'){fe.style.setProperty('border-color','#7E8798','important');}}}
  }
  if(!day){
    var bsvg=document.querySelectorAll('#view-badges svg,#view-badges svg *');
    for(var i6=0;i6<bsvg.length;i6++){var sv=bsvg[i6];if(!sv.style)continue;
      if(sv.style.getPropertyValue('fill')!=='#E0B024'){sv.style.setProperty('fill','#E0B024','important');}
      if(sv.style.getPropertyValue('stroke')!=='#E0B024'){sv.style.setProperty('stroke','#E0B024','important');}}
    return;
  }
  var root2=document.documentElement;
  if(root2.style.getPropertyValue('--muted2')!=='#5F6B7A'){root2.style.setProperty('--muted2','#5F6B7A');}
  var pin=document.querySelectorAll('#view-khatma input');
  for(var i7=0;i7<pin.length;i7++){if(pin[i7].style.getPropertyValue('--muted2')!=='#5F6B7A'){pin[i7].style.setProperty('--muted2','#5F6B7A');}}
  var pk=document.querySelector('#view-khatma');
  if(pk&&pk.style.getPropertyValue('--muted2')!=='#5F6B7A'){pk.style.setProperty('--muted2','#5F6B7A');}
  var m={'.p26-j-note':'#5C6675','#p26JumuSrc':'#6B6A69','#p26JumuCd':'#5A687B'};
  for(var k in m){ var e=document.querySelector(k); if(e&&e.style.getPropertyValue('color')!==m[k]) e.style.setProperty('color',m[k],'important'); }
}
function boot(){ fix(); setTimeout(fix,700); setTimeout(fix,1800); setTimeout(fix,3200); }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
 document.addEventListener('click',function(){setTimeout(fix,600);},true);
})();

/* ===== build 741 ===== */
(function(){
 function q(a){return [].slice.call(document.querySelectorAll(a));}
 function fix(){
   var sh=document.querySelector('#rxs .rxs-sheet'); if(!sh) return;
   var lbl=q('#rxs .r3-stations *').filter(function(e){return e.children.length===0 && /محطات البث/.test(e.textContent||'');})[0];
   if(lbl){
     lbl.style.setProperty('position','relative','important');
     lbl.style.setProperty('z-index','20','important');
     lbl.style.setProperty('text-align','right','important');
     lbl.style.setProperty('padding-right','16px','important');
     lbl.style.setProperty('display','block','important');
     lbl.style.setProperty('margin','0 0 12px 0','important');
     lbl.style.setProperty('background','transparent','important');
   }
 }
 function boot(){ fix(); setTimeout(fix,700); setTimeout(fix,1800); setTimeout(fix,3200); }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
 document.addEventListener('click',function(){setTimeout(fix,600);},true);
})();

/* ===== build 742 ===== */
(function(){
 function q(a,r){return [].slice.call((r||document).querySelectorAll(a));}
 function toast(m){ var d=document.getElementById('b742t'); if(!d){ d=document.createElement('div'); d.id='b742t'; d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:96px;z-index:2147483646;background:#142848;color:#F4F0E8;font:600 12.5px/1 system-ui,sans-serif;padding:10px 16px;border-radius:999px'; document.body.appendChild(d); } d.textContent=m; setTimeout(function(){ try{ d.remove(); }catch(e){} },2000); }
 function textOf(card){ var p=card.querySelector('p'); return p?String(p.textContent||'').trim():''; }
 function copy(t){ try{ if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(t).then(function(){toast('تم النسخ');}).catch(function(){toast('تعذّر النسخ');}); return; } }catch(e){} toast('تعذّر النسخ'); }
 function share(t){ try{ if(navigator.share){ navigator.share({title:'بصائر',text:t}).catch(function(){}); return; } }catch(e){} copy(t); }
 function bar(){
   var cards=q('#view-adhkar .dhikr'); if(!cards.length) return;
   var host=cards[0].parentElement; if(!host) return;
   var total=cards.length, done=cards.filter(function(c){ var b=c.querySelector('.tap'); return b && /تم/.test(b.textContent||''); }).length;
   var el=document.getElementById('b742bar');
   if(!el){
     el=document.createElement('div'); el.id='b742bar';
     el.style.cssText='display:flex;align-items:center;gap:8px;padding:6px 4px 10px;font-size:11.5px;color:inherit;direction:rtl';
     el.innerHTML='<span id="b742txt"></span><span style="flex:1;height:6px;border-radius:99px;background:rgba(244,240,232,.16);overflow:hidden"><i id="b742fill" style="display:block;height:100%;background:#E0B024;width:0"></i></span>';
   }
   if(el.parentNode!==host || el.nextElementSibling!==cards[0]) host.insertBefore(el, cards[0]);
   var pct=total?Math.round(100*done/total):0;
   var tx=document.getElementById('b742txt'); if(tx) tx.textContent='تم '+done+' من '+total;
   var fl=document.getElementById('b742fill'); if(fl) fl.style.width=pct+'%';
 }
 function controls(){
   q('#view-adhkar .dhikr').forEach(function(c){
     if(c.querySelector('.b742row')) return;
     var row=document.createElement('div'); row.className='b742row';
     row.style.cssText='display:flex;gap:6px;margin-top:8px;direction:rtl';
     var a=document.createElement('button'); a.type='button'; a.textContent='نسخ';
     a.style.cssText='font:600 11px/1 inherit;padding:6px 12px;border-radius:999px;border:1px solid rgba(224,176,36,.45);background:transparent;color:inherit';
     a.addEventListener('click',function(ev){ ev.stopPropagation(); copy(textOf(c)); });
     var b=document.createElement('button'); b.type='button'; b.textContent='مشاركة';
     b.style.cssText=a.style.cssText;
     b.addEventListener('click',function(ev){ ev.stopPropagation(); share(textOf(c)); });
     row.appendChild(a); row.appendChild(b);
     c.appendChild(row);
   });
 }
 function apply(){ controls(); bar(); }
 function boot(){ apply(); setTimeout(apply,800); setTimeout(apply,2000); setTimeout(apply,3500); }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
 document.addEventListener('click',function(){ setTimeout(apply,700); },true);
 window.addEventListener('pageshow',boot);
})();

/* ===== build 743 ===== */
(function(){
 function apply(){
   var s=document.getElementById('b743');
   var css='#b742txt{display:none!important}#b742bar{padding:2px 4px 12px!important}';
   if(!s){ s=document.createElement('style'); s.id='b743'; document.head.appendChild(s); }
   if(s.textContent!==css) s.textContent=css;
   var bar=document.getElementById('b742bar'); if(bar) bar.style.setProperty('gap','0','important');
 }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply); else apply();
 document.addEventListener('click',function(){setTimeout(apply,700);},true);
 setTimeout(apply,1200); setTimeout(apply,3000);
})();

/* ===== build 744 ===== */
(function(){
 var KEY='qr_adh_star_v1', filterMode='all';
 function q(a,r){return [].slice.call((r||document).querySelectorAll(a));}
 function load(){ try{ return JSON.parse(localStorage.getItem(KEY)||'{}'); }catch(e){ return {}; } }
 function save(o){ try{ localStorage.setItem(KEY,JSON.stringify(o)); }catch(e){} }
 function idOf(c){ return c.getAttribute('data-dh')||''; }
 function applyFilter(){
   var st=load();
   q('#view-adhkar .dhikr').forEach(function(c){
     var on=!!st[idOf(c)];
     c.style.display=(filterMode==='star'&&!on)?'none':'';
   });
   var b=document.getElementById('b744star'); if(b) b.style.background=(filterMode==='star')?'rgba(224,176,36,.22)':'transparent';
   var a=document.getElementById('b744all'); if(a) a.style.background=(filterMode==='all')?'rgba(224,176,36,.22)':'transparent';
 }
 function chip(txt,id,fn){ var b=document.createElement('button'); b.type='button'; b.id=id; b.textContent=txt; b.style.cssText='font:600 11px/1 inherit;padding:6px 12px;border-radius:999px;border:1px solid rgba(224,176,36,.45);background:transparent;color:inherit;white-space:nowrap'; b.addEventListener('click',function(ev){ ev.stopPropagation(); fn(); }); return b; }
 function stars(){
   var st=load();
   q('#view-adhkar .dhikr').forEach(function(c){
     var row=c.querySelector('.b742row'); if(!row||row.querySelector('.b744star')) return;
     var id=idOf(c); if(!id) return;
     var s=document.createElement('button'); s.type='button'; s.className='b744star';
     s.style.cssText='font:600 12px/1 inherit;padding:6px 12px;border-radius:999px;border:1px solid rgba(224,176,36,.45);background:transparent;color:inherit';
     s.textContent=st[id]?'★':'☆';
     s.addEventListener('click',function(ev){ ev.stopPropagation(); var o=load(); if(o[id]) delete o[id]; else o[id]=1; save(o); s.textContent=o[id]?'★':'☆'; applyFilter(); stats(); });
     row.appendChild(s);
   });
 }
 function stats(){
   var cards=q('#view-adhkar .dhikr'); if(!cards.length) return;
   var st=load();
   var done=cards.filter(function(c){var b=c.querySelector('.tap');return b&&/تم/.test(b.textContent||'');}).length;
   var starred=cards.filter(function(c){return !!st[idOf(c)];}).length;
   var el=document.getElementById('b744stats');
   if(!el){ el=document.createElement('div'); el.id='b744stats'; el.style.cssText='font-size:11.5px;padding:4px 4px 8px;opacity:.9'; }
   el.textContent='أُنجز '+done+' من '+cards.length+' · مختارة: '+starred;
   var host=cards[0].parentElement; if(host&&el.parentNode!==host) host.insertBefore(el, host.firstChild);
 }
 function tools(){
   var cards=q('#view-adhkar .dhikr'); if(!cards.length) return;
   var host=cards[0].parentElement; if(!host) return;
   if(!document.getElementById('b744tools')){
     var r=document.createElement('div'); r.id='b744tools';
     r.style.cssText='display:flex;gap:6px;padding:2px 4px 8px;direction:rtl;flex-wrap:wrap';
     r.appendChild(chip('الكل','b744all',function(){ filterMode='all'; applyFilter(); }));
     r.appendChild(chip('المختارة','b744star',function(){ filterMode='star'; applyFilter(); }));
     r.appendChild(chip('ترتيب: غير المنجز أولاً','b744sort',function(){
       var done=[],undone=[];
       q('#view-adhkar .dhikr').forEach(function(c){ var b=c.querySelector('.tap'); (b&&/تم/.test(b.textContent||'')?done:undone).push(c); });
       undone.concat(done).forEach(function(c){ host.appendChild(c); });
       applyFilter();
     }));
     host.insertBefore(r, host.firstChild);
   }
 }
 function apply(){ tools(); stars(); stats(); applyFilter(); }
 function boot(){ apply(); setTimeout(apply,800); setTimeout(apply,2000); setTimeout(apply,3500); }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
 document.addEventListener('click',function(){ setTimeout(apply,700); },true);
 window.addEventListener('pageshow',boot);
})();

/* ===== build 745 ===== */
(function(){
 function q(a,r){return [].slice.call((r||document).querySelectorAll(a));}
 function dedupe(){
   q('#view-adhkar .dhikr').forEach(function(c){
     var cnt=c.querySelector('.cnt');
     var tap=c.querySelector('.tap');
     if(!cnt) return;
     var ct=(cnt.textContent||'').trim(), tt=tap?(tap.textContent||'').trim():'';
     if(/^تم/.test(ct) && /^تم/.test(tt)){ cnt.style.setProperty('display','none','important'); }
     else { cnt.style.removeProperty('display'); }
   });
 }
 function boot(){ dedupe(); setTimeout(dedupe,700); setTimeout(dedupe,1800); setTimeout(dedupe,3200); }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
 document.addEventListener('click',function(){setTimeout(dedupe,600);},true);
 window.addEventListener('pageshow',boot);
})();

/* ===== build 746 ===== */
(function(){
 var KEY='qr_adh_star_v1';
 function load(){ try{ return JSON.parse(localStorage.getItem(KEY)||'{}'); }catch(e){ return {}; } }
 function save(o){ try{ localStorage.setItem(KEY,JSON.stringify(o)); }catch(e){} }
 function css(){ var s=document.getElementById('b746'); var t='.b744star svg{fill:none;stroke:currentColor;stroke-width:1.8}.b744star[data-on="1"] svg{fill:#E0B024;stroke:#E0B024}'; if(!s){ s=document.createElement('style'); s.id='b746'; document.head.appendChild(s);} if(s.textContent!==t) s.textContent=t; }
 function paint(){
   var st=load();
   [].slice.call(document.querySelectorAll('#view-adhkar .dhikr')).forEach(function(c){
     var b=c.querySelector('.b744star'); if(!b) return;
     var id=c.getAttribute('data-dh')||'';
     var on=!!st[id];
     if(b.getAttribute('data-on')!==(on?'1':'0')){
       b.setAttribute('data-on',on?'1':'0');
       b.setAttribute('aria-pressed',on?'true':'false');
       b.setAttribute('aria-label',on?'إزالة من المختارة':'إضافة إلى المختارة');
       if(!b.__b746){
         b.__b746=1;
         b.addEventListener('click',function(ev){
           ev.stopPropagation();
           var cid=c.getAttribute('data-dh')||''; if(!cid) return;
           var o=load(); if(o[cid]) delete o[cid]; else o[cid]=1; save(o);
           b.setAttribute('data-on',o[cid]?'1':'0');
           var stt=document.getElementById('b744stats');
           if(stt){ var cs=[].slice.call(document.querySelectorAll('#view-adhkar .dhikr')); var done=cs.filter(function(x){var t=x.querySelector('.tap');return t&&/تم/.test(t.textContent||'');}).length; var starred=cs.filter(function(x){return !!load()[x.getAttribute('data-dh')];}).length; stt.textContent='أُنجز '+done+' من '+cs.length+' · مختارة: '+starred; }
         },true);
       }
     }
   });
 }
 function boot(){ css(); paint(); setTimeout(paint,800); setTimeout(paint,2000); setTimeout(paint,3500); }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
 document.addEventListener('click',function(){setTimeout(paint,700);},true);
})();

/* ===== build 747 ===== */
(function(){
 var KEY='qr_adh_rem_v1';
 function css(){ var s=document.getElementById('b747'); var t='html body .b744star[data-on="1"] svg{fill:#E0B024!important;stroke:#E0B024!important}html body .b744star svg{fill:none!important;stroke:currentColor!important}'; if(!s){ s=document.createElement('style'); s.id='b747'; document.head.appendChild(s);} if(s.textContent!==t) s.textContent=t; }
 function perm(){ try{ return Notification.permission; }catch(e){ return 'unsupported'; } }
 function ensureBtn(){
   var tools=document.getElementById('b744tools'); if(!tools) return;
   if(document.getElementById('b747rem')) return;
   var b=document.createElement('button'); b.type='button'; b.id='b747rem';
   b.style.cssText='font:600 11px/1 inherit;padding:6px 12px;border-radius:999px;border:1px solid rgba(224,176,36,.45);background:transparent;color:inherit;white-space:nowrap';
   var p=perm();
   b.textContent = p==='granted' ? 'تذكير: مقفول' : (p==='denied' ? 'الإشعارات مقفولة' : 'تذكير');
   b.addEventListener('click',function(ev){
     ev.stopPropagation(); ev.preventDefault();
     var pp=perm();
     if(pp==='denied'||pp==='unsupported'){ try{ alert('الإشعارات مقفولة من إعدادات المتصفح — افتح إعدادات الموقع وفعّل الإشعارات'); }catch(e){} return; }
     if(pp==='default'){ try{ Notification.requestPermission().then(function(){ setTimeout(ensureBtn,300); }); }catch(e){} return; }
     var cur=null; try{ cur=JSON.parse(localStorage.getItem(KEY)||'null'); }catch(e){}
     if(cur){ localStorage.removeItem(KEY); b.textContent='تذكير'; return; }
     var h=8; try{ var inp=prompt('الساعة (0-23) لتذكير الأذكار؟','8'); if(inp===null) return; h=Number(inp); if(!(h>=0&&h<=23)) h=8; }catch(e){}
     var next=new Date(); next.setHours(h,0,0,0); if(next.getTime()<=Date.now()) next.setDate(next.getDate()+1);
     localStorage.setItem(KEY,JSON.stringify({h:h,at:next.getTime()}));
     b.textContent='تذكير '+h+':00';
     check();
   });
   tools.appendChild(b);
 }
 function check(){
   var d=null; try{ d=JSON.parse(localStorage.getItem(KEY)||'null'); }catch(e){}
   if(!d||!d.at) return;
   if(Date.now()<d.at) return;
   try{ if(perm()==='granted'){ new Notification('بصائر — أذكار', {body:'وقت أذكار الصباح/المساء', icon:'/favicon-32.png'}); } }catch(e){}
   var nx=new Date(d.at); nx.setDate(nx.getDate()+1); d.at=nx.getTime(); localStorage.setItem(KEY,JSON.stringify(d));
 }
 function boot(){ css(); ensureBtn(); setTimeout(ensureBtn,900); setTimeout(ensureBtn,2200); setTimeout(check,1500); }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
 document.addEventListener('click',function(){setTimeout(function(){css();ensureBtn();},700);},true);
})();

/* ===== build 748 ===== */
(function(){
 function paint(){
   [].slice.call(document.querySelectorAll('#view-adhkar .dhikr')).forEach(function(c){
     var b=c.querySelector('.b744star'); if(!b) return;
     var sv=b.querySelector('svg'); if(!sv) return;
     var on=b.getAttribute('data-on')==='1';
     try{ sv.style.setProperty('fill',on?'#E0B024':'none','important'); sv.style.setProperty('stroke',on?'#E0B024':'currentColor','important'); }catch(e){}
   });
 }
 function boot(){ paint(); setTimeout(paint,800); setTimeout(paint,2000); setTimeout(paint,3500); }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
 document.addEventListener('click',function(){setTimeout(paint,650);},true);
})();

/* ===== build 749 ===== */
(function(){
 function paint(){
   [].slice.call(document.querySelectorAll('#view-adhkar .dhikr')).forEach(function(c){
     var b=c.querySelector('.b744star'); if(!b) return;
     var on=b.getAttribute('data-on')==='1';
     b.style.setProperty('background',on?'rgba(224,176,36,.25)':'transparent','important');
     b.style.setProperty('border-color',on?'#E0B024':'rgba(224,176,36,.45)','important');
     b.title=on?'في المختارة':'أضف إلى المختارة';
   });
 }
 function boot(){ paint(); setTimeout(paint,800); setTimeout(paint,2000); setTimeout(paint,3500); }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
 document.addEventListener('click',function(){setTimeout(paint,650);},true);
})();

/* ===== build 750 ===== */
(function(){
 function paint(){
   [].slice.call(document.querySelectorAll('#view-adhkar .dhikr')).forEach(function(c){
     var b=c.querySelector('.b744star'); if(!b) return;
     var on=b.getAttribute('data-on')==='1';
     var want=on?'مختارة ✓':'مختارة';
     if((b.textContent||'').trim()!==want){ b.textContent=want; }
     b.setAttribute('aria-label',on?'إزالة من المختارة':'إضافة إلى المختارة');
   });
 }
 function boot(){ paint(); setTimeout(paint,800); setTimeout(paint,2000); setTimeout(paint,3500); }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
 document.addEventListener('click',function(){setTimeout(paint,650);},true);
})();

/* ===== build 751 ===== */
(function(){
 var LKEY='qr_ll_v1';
 function $(i){return document.getElementById(i);}
 function q(a,r){return [].slice.call((r||document).querySelectorAll(a));}
 function ll(){ try{ return JSON.parse(localStorage.getItem(LKEY)||'[]'); }catch(e){ return []; } }
 function saveLL(a){ try{ localStorage.setItem(LKEY,JSON.stringify(a)); }catch(e){} }
 function toast(m){ var d=$('b751t'); if(!d){ d=document.createElement('div'); d.id='b751t'; d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:96px;z-index:2147483646;background:#142848;color:#F4F0E8;font:600 12.5px/1 system-ui,sans-serif;padding:10px 16px;border-radius:999px'; document.body.appendChild(d);} d.textContent=m; setTimeout(function(){ try{ d.remove(); }catch(e){} },1800); }
 function curName(){ var c=document.querySelector('#rxs .r3-card.is-on'); return c?String(c.textContent||'').replace(/مباشر/,'').trim():''; }
 function groups(){
   var grid=document.querySelector('#rxs .r3-stations'); if(!grid) return;
   if(grid.getAttribute('data-b751')==='1') return;
   grid.setAttribute('data-b751','1');
   var cards=q('#rxs .r3-card');
   var map={'القاهرة':'مصر','الشارقة':'الخليج','مكة':'الخليج','صنعاء':'الخليج','لبنان':'لبنان','تلاوات':'تلاوات'};
   var last='';
   cards.forEach(function(c){
     var t=String(c.textContent||'');
     var g=''; for(var k in map){ if(t.indexOf(k)>-1){ g=map[k]; break; } }
     if(g && g!==last){
       last=g;
       var h=document.createElement('div'); h.className='b751grp';
       h.textContent=g;
       h.style.cssText='grid-column:1/-1;font:600 11px/1 inherit;opacity:.75;padding:10px 2px 4px;direction:rtl;text-align:right';
       c.parentNode.insertBefore(h, c);
     }
   });
 }
 function addBtn(){
   var row=$('b736row'); if(!row||$('b751add')) return;
   var b=document.createElement('button'); b.type='button'; b.id='b751add';
   b.style.cssText='font:600 11.5px/1 inherit;padding:6px 11px;border-radius:999px;border:1px solid rgba(224,176,36,.45);background:transparent;color:inherit;white-space:nowrap';
   b.textContent='استمع لاحقاً';
   b.addEventListener('click',function(ev){
     ev.stopPropagation(); ev.preventDefault();
     var n=curName(); if(!n){ toast('اختر محطة أولاً'); return; }
     var a=ll();
     if(a.indexOf(n)>-1){ a=a.filter(function(x){return x!==n;}); toast('أُزيلت من قائمة الانتظار'); }
     else { a.push(n); toast('أُضيفت إلى الاستماع لاحقًا'); }
     saveLL(a); render();
   });
   row.appendChild(b);
 }
 function render(){
   var v=$('view-queue'); if(!v) return;
   var a=ll();
   var host=$('b751q');
   if(!host){ host=document.createElement('div'); host.id='b751q'; host.style.cssText='padding:8px 16px;direction:rtl'; v.appendChild(host); }
   host.innerHTML='';
   var h=document.createElement('div'); h.textContent='استمع لاحقاً ('+a.length+')'; h.style.cssText='font:600 13px/1.6 inherit;padding:6px 0'; host.appendChild(h);
   if(!a.length){ var e=document.createElement('div'); e.textContent='قائمة الانتظار فارغة'; e.style.cssText='font-size:12px;opacity:.75;padding:4px 0'; host.appendChild(e); }
   a.forEach(function(n){
     var r=document.createElement('div'); r.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid rgba(244,240,232,.12)';
     var s=document.createElement('button'); s.type='button'; s.textContent=n; s.style.cssText='flex:1;text-align:right;background:transparent;border:0;color:inherit;font:600 12.5px/1.4 inherit';
     s.addEventListener('click',function(){
       try{ if(window.QR&&QR.showView) QR.showView('radio'); }catch(e){}
       setTimeout(function(){ q('#rxs .r3-card').forEach(function(c){ if(String(c.textContent||'').indexOf(n.split(' ')[0])>-1) c.click(); }); },700);
     });
     var d=document.createElement('button'); d.type='button'; d.textContent='حذف'; d.style.cssText='font:600 11px/1 inherit;padding:5px 10px;border-radius:999px;border:1px solid rgba(224,176,36,.45);background:transparent;color:inherit';
     d.addEventListener('click',function(){ var arr=ll().filter(function(x){return x!==n;}); saveLL(arr); render(); });
     r.appendChild(s); r.appendChild(d); host.appendChild(r);
   });
   if(a.length){
     var c=document.createElement('button'); c.type='button'; c.textContent='تفريغ الطابور';
     c.style.cssText='margin-top:10px;font:600 11px/1 inherit;padding:6px 12px;border-radius:999px;border:1px solid rgba(224,176,36,.45);background:transparent;color:inherit';
     c.addEventListener('click',function(){ saveLL([]); render(); });
     host.appendChild(c);
   }
 }
 function boot(){ groups(); addBtn(); render(); setTimeout(function(){groups();addBtn();render();},900); setTimeout(function(){groups();addBtn();render();},2200); }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
 document.addEventListener('click',function(){setTimeout(function(){groups();addBtn();},600);},true);
 window.addEventListener('pageshow',boot);
})();




/* ===== build 773 ===== */
(function(){
 var LKEY='qr_ll_v1';
 function $(i){return document.getElementById(i);}
 function q(a,r){return [].slice.call((r||document).querySelectorAll(a));}
 function ll(){ try{ return JSON.parse(localStorage.getItem(LKEY)||'[]'); }catch(e){ return []; } }
 function save(a){ try{ localStorage.setItem(LKEY,JSON.stringify(a)); }catch(e){} }
 function toast(m){ var d=$('b773t'); if(!d){ d=document.createElement('div'); d.id='b773t'; d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:96px;z-index:2147483646;background:#142848;color:#F4F0E8;font:600 12.5px/1 system-ui,sans-serif;padding:10px 16px;border-radius:999px;direction:rtl'; document.body.appendChild(d);} d.textContent=m; clearTimeout(d._t); d._t=setTimeout(function(){ try{ d.remove(); }catch(e){} },1800); }
 function curName(){ var c=document.querySelector('#rxs .r3-card.is-on'); return c?String(c.textContent||'').replace(/مباشر/g,'').trim():''; }
 function sync(){
   var b=$('b773add'); if(!b) return;
   var n=curName(), a=ll();
   b.textContent = (n && a.indexOf(n)>-1) ? 'في قائمة الانتظار ✓' : 'استمع لاحقاً';
 }
 function ensure(){
   var st=document.querySelector('#rxs .r3-stations'); if(!st) return;
   var b=$('b773add');
   if(!b){
     b=document.createElement('button'); b.type='button'; b.id='b773add';
     b.style.cssText='font:600 11px/1 inherit;padding:5px 10px;border-radius:999px;border:1px solid rgba(224,176,36,.5);background:transparent;color:inherit;white-space:nowrap;cursor:pointer';
     b.textContent='استمع لاحقاً';
     b.addEventListener('click',function(ev){
       ev.stopPropagation(); ev.preventDefault();
       var n=curName(); if(!n){ toast('اختر محطة أولاً'); return; }
       var a=ll();
       if(a.indexOf(n)>-1){ a=a.filter(function(x){return x!==n;}); toast('أُزيلت من قائمة الانتظار'); }
       else { a.push(n); toast('أُضيفت إلى قائمة الانتظار'); }
       save(a); sync(); render();
     });
   }
   var row=$('b773row');
   if(!row){
     row=document.createElement('div'); row.id='b773row';
     row.style.cssText='display:flex;justify-content:flex-start;align-items:center;padding:2px 2px 4px;direction:rtl';
     var cb=st.querySelector('.r3-cards');
     if(cb) st.insertBefore(row,cb); else st.appendChild(row);
   }
   if(b.parentNode!==row) row.appendChild(b);
   sync();
 }
 function render(){
   var v=$('view-queue'); if(!v) return;
   var a=ll(), host=$('b773q');
   if(!host){ host=document.createElement('div'); host.id='b773q'; host.style.cssText='padding:8px 16px;direction:rtl'; v.insertBefore(host, v.firstChild); }
   host.innerHTML='';
   var h=document.createElement('div'); h.textContent='استمع لاحقاً ('+a.length+')'; h.style.cssText='font:600 13px/1.6 inherit;padding:6px 0'; host.appendChild(h);
   if(!a.length){ var e=document.createElement('div'); e.textContent='قائمة الانتظار فارغة'; e.style.cssText='font-size:12px;opacity:.75;padding:4px 0'; host.appendChild(e); }
   a.forEach(function(n){
     var r=document.createElement('div'); r.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid rgba(224,176,36,.22)';
     var s=document.createElement('button'); s.type='button'; s.textContent=n; s.style.cssText='flex:1;text-align:right;background:transparent;border:0;color:inherit;font:600 12.5px/1.4 inherit;cursor:pointer';
     s.addEventListener('click',function(){
       try{ if(window.QR&&QR.showView) QR.showView('radio'); }catch(e){}
       setTimeout(function(){ q('#rxs .r3-card').forEach(function(c){ if(String(c.textContent||'').indexOf(n.split(' ')[0])>-1) c.click(); }); },700);
     });
     var d=document.createElement('button'); d.type='button'; d.textContent='حذف'; d.style.cssText='font:600 11px/1 inherit;padding:5px 10px;border-radius:999px;border:1px solid rgba(224,176,36,.5);background:transparent;color:inherit;cursor:pointer';
     d.addEventListener('click',function(){ save(ll().filter(function(x){return x!==n;})); render(); sync(); });
     r.appendChild(s); r.appendChild(d); host.appendChild(r);
   });
   if(a.length){
     var c=document.createElement('button'); c.type='button'; c.textContent='تفريغ الطابور';
     c.style.cssText='margin-top:10px;font:600 11px/1 inherit;padding:6px 12px;border-radius:999px;border:1px solid rgba(224,176,36,.5);background:transparent;color:inherit;cursor:pointer';
     c.addEventListener('click',function(){ save([]); render(); sync(); });
     host.appendChild(c);
   }
 }
 function tick(){ ensure(); render(); }
 function boot(){
   tick();
   [300,900,1800,3000].forEach(function(t){ setTimeout(tick,t); });
   var rxs=$('rxs');
   if(rxs && window.MutationObserver){ try{ var mo=new MutationObserver(function(){ if(mo._t) return; mo._t=setTimeout(function(){ mo._t=null; tick(); },200); }); mo.observe(rxs,{childList:true,subtree:true}); }catch(e){} }
   var vq=$('view-queue');
   if(vq && window.MutationObserver){ try{ var mo2=new MutationObserver(function(){ if(mo2._t) return; mo2._t=setTimeout(function(){ mo2._t=null; render(); },200); }); mo2.observe(vq,{childList:true}); }catch(e){} }
 }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
 document.addEventListener('click',function(){ setTimeout(tick,500); },true);
 window.addEventListener('pageshow',boot);
})();










/* ===== build 809: المحطات حسب البلد ===== */
(function(){
 var NEWST=[
  {id:'sa-quran',name:'إذاعة القرآن الكريم — السعودية (بث بديل)',country:'السعودية',cc:'SA',tag:'بث مباشر',type:'live',urls:['https://stream.radiojar.com/0tpy1h0kxtzuv']},
  {id:'qa-quran',name:'إذاعة القرآن الكريم — قطر',country:'قطر',cc:'QA',tag:'بث مباشر',type:'live',urls:['https://live.kwikmotion.com/qmcquranradiolive/quranradio/playlist.m3u8']},
  {id:'qa-quran-2',name:'إذاعة القرآن الكريم — قطر (القناة الثانية)',country:'قطر',cc:'QA',tag:'بث مباشر',type:'live',urls:['https://live.kwikmotion.com/qmcquranradio2live/quranradio2/playlist.m3u8']},
  {id:'jo-quran',name:'إذاعة القرآن الكريم — الأردن',country:'الأردن',cc:'JO',tag:'بث مباشر',type:'live',urls:['https://jrtv-live.ercdn.net/jrradio/quranradio.m3u8']},
  {id:'tn-zitouna',name:'إذاعة الزيتونة للقرآن الكريم',country:'تونس',cc:'TN',tag:'بث مباشر',type:'live',urls:['https://radio.radiotunisienne.tn/radiozaitouna']},
  {id:'dz-quran',name:'إذاعة القرآن الكريم — الجزائر',country:'الجزائر',cc:'DZ',tag:'بث مباشر',type:'live',urls:['https://webradio1.tda.dz:8001/Coran_64K.mp3']}
 ];
 var CC={cairo:'EG',sharjah:'AE',lebanon:'LB',kuwait:'KW',saudia:'SA',dubai:'AE',abudhabi:'AE',jordan:'JO',hayat:'JO',sanaa:'YE',tarateel:''};
 var COUNTRIES=[['','كل الدول'],['EG','مصر'],['SA','السعودية'],['AE','الإمارات'],['KW','الكويت'],['QA','قطر'],['BH','البحرين'],['OM','عُمان'],['YE','اليمن'],['JO','الأردن'],['LB','لبنان'],['SY','سوريا'],['IQ','العراق'],['PS','فلسطين'],['LY','ليبيا'],['TN','تونس'],['DZ','الجزائر'],['MA','المغرب'],['SD','السودان'],['MR','موريتانيا'],['SO','الصومال'],['DJ','جيبوتي'],['KM','جزر القمر']];
 var ST=null, PICK='';
 function $(i){return document.getElementById(i);}
 function el(t,c,x){var e=document.createElement(t); if(c)e.className=c; if(x)e.style.cssText=x; return e;}
 function ccOf(s){ var c=CC[s.id]; if(typeof c==='string') return c; return s.cc||''; }
 function cname(cc){ for(var i=0;i<COUNTRIES.length;i++){ if(COUNTRIES[i][0]===cc) return COUNTRIES[i][1]; } return cc; }
 function merge(arr){
   var list=arr.filter(function(s){ return s.type==='live'; });
   var seen={};
   list.forEach(function(s){ (s.urls||[]).forEach(function(u){ seen[u]=1; }); });
   NEWST.forEach(function(s){
     var dup=false;
     (s.urls||[]).forEach(function(u){ if(seen[u]) dup=true; });
     if(!dup){ list.push(s); (s.urls||[]).forEach(function(u){ seen[u]=1; }); }
   });
   return list;
 }
 function parseStations(){
   return new Promise(function(res){
     fetch('./stations-array.js?x='+Date.now(),{cache:'no-store'}).then(function(r){ return r.text(); }).then(function(t){
       try{
         var i=t.indexOf('var STATIONS = ['); var j=t.indexOf('];',i);
         var arr=(new Function('return '+t.slice(i+15,j+1)))();
         ST=merge(arr); res(ST);
       }catch(e){ res(null); }
     }).catch(function(){ res(null); });
   });
 }
 function play(s){
   try{
     var a=(window.QRA&&QRA.audio)||window.audio; if(!a) return false;
     var u=(s.urls&&s.urls[0])||''; if(!u) return false;
     a.src=u; a.load();
     var p=a.play(); if(p&&p.catch) p.catch(function(){});
     return true;
   }catch(e){ return false; }
 }
 function row(s){
   var b=el('button',null,'display:flex;align-items:center;gap:10px;width:100%;text-align:right;background:transparent;border:0;border-bottom:1px solid rgba(224,176,36,.18);padding:12px 2px;color:#F4F0E8;font:600 13px/1.4 inherit;cursor:pointer');
   b.setAttribute('data-st',s.id);
   var nm=el('span',null,'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'); var lbl=s.name; if(s.country && lbl.indexOf(s.country)<0) lbl=lbl+' — '+s.country; nm.textContent=lbl;
   var tg=el('span',null,'font:600 10px/1 inherit;opacity:.7;white-space:nowrap'); tg.textContent=s.tag||'';
   b.appendChild(nm); b.appendChild(tg);
   b.addEventListener('click',function(ev){ ev.stopPropagation(); if(play(s)){ b.style.background='rgba(224,176,36,.14)'; setTimeout(function(){ b.style.background='transparent'; },900); } });
   return b;
 }
 function hdr(t){ var h=el('div',null,'font:600 11px/1.4 inherit;color:#E0B024;opacity:.9;margin:16px 0 4px'); h.textContent=t; return h; }
 function build(list){
   var host=$('b773allb'); if(!host) return;
   host.innerHTML='';
   if(!list||!list.length){ var e=el('div',null,'padding:20px 0;opacity:.8'); e.textContent='تعذّر تحميل قائمة المحطات'; host.appendChild(e); return; }
   if(!PICK){ list.forEach(function(s){ host.appendChild(row(s)); }); return; }
   var items=list.filter(function(s){ return ccOf(s)===PICK; });
   if(items.length){ host.appendChild(hdr(cname(PICK))); items.forEach(function(s){ host.appendChild(row(s)); }); return; }
   host.appendChild(hdr(cname(PICK)));
   var n=el('div',null,'padding:14px 2px;color:#F4F0E8;opacity:.85;font:500 12.5px/1.7 inherit');
   n.textContent='لا توجد محطة قرآن متحققة في '+cname(PICK)+' حتى الآن. هذه تلاوات متواصلة تعمل في كل الدول.';
   host.appendChild(n);
   var fb=list.filter(function(s){ return s.id==='tarateel'; });
   if(!fb.length) fb=[{id:'tarateel',name:'تلاوات متواصلة',tag:'بث متواصل',urls:['https://qurango.net/radio/tarateel']}];
   fb.forEach(function(s){ host.appendChild(row(s)); });
 }
 var CENTERS={EG:[26.8,30.8],SA:[23.9,45.1],AE:[24.5,54.4],KW:[29.3,47.5],QA:[25.3,51.2],BH:[26.1,50.6],OM:[21.5,55.9],YE:[15.6,48.5],JO:[31.3,36.9],LB:[33.9,35.9],SY:[34.8,39],IQ:[33.2,43.7],PS:[31.9,35.2],LY:[26.3,17.2],TN:[33.9,9.5],DZ:[28.0,1.7],MA:[31.8,-7.1],SD:[15.5,30.2],MR:[21,-10.9],SO:[5.2,46.2],DJ:[11.8,42.6],KM:[-11.9,43.9]};
 function nearest(lat,lon){
   var best='',bd=1e9;
   for(var k in CENTERS){ var c=CENTERS[k]; var dy=(lat-c[0])*111; var dx=(lon-c[1])*111*Math.cos(lat*Math.PI/180); var d=Math.sqrt(dx*dx+dy*dy); if(d<bd){bd=d;best=k;} }
   return bd<=1200?best:'';
 }
 function setCC(cc){
   PICK=cc; try{ localStorage.setItem('mt_radio_cc',PICK); }catch(e){}
   var wrap=$('b809c');
   if(wrap){ var bs=wrap.querySelectorAll('button'); var sel=null; for(var i=0;i<bs.length;i++){ var on=bs[i].getAttribute('data-cc')===PICK; bs[i].style.background=on?'#E0B024':'transparent'; bs[i].style.color=on?'#142848':'#F4F0E8'; if(on) sel=bs[i]; }
     if(sel){ try{ sel.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'}); }catch(e){ try{ sel.scrollIntoView(false); }catch(e2){} } } }
   build(stations());
 }
 function picker(){
   var o=$('b773all'); if(!o||$('b809c')) return;
   var wrap=el('div',null,'display:flex;gap:8px;overflow-x:auto;padding:10px 16px 6px;direction:rtl;-webkit-overflow-scrolling:touch');
   wrap.id='b809c';
   COUNTRIES.forEach(function(c){
     var b=el('button',null,'font:600 12px/1 inherit;padding:8px 12px;border-radius:999px;border:1px solid rgba(224,176,36,.45);background:transparent;color:#F4F0E8;white-space:nowrap;cursor:pointer');
     b.setAttribute('data-cc',c[0]); b.textContent=c[1];
     if(c[0]===PICK) b.style.background='#E0B024', b.style.color='#142848';
     b.addEventListener('click',function(ev){
       ev.stopPropagation();
       setCC(c[0]);
     });
     wrap.appendChild(b);
   });
   var gb=el('button',null,'font:700 12px/1 inherit;padding:9px 14px;border-radius:999px;border:1.5px dashed #E0B024;background:transparent;color:#E0B024;white-space:nowrap;cursor:pointer;margin-left:6px');
   gb.id='b809geo'; gb.textContent='⌖ حدّد موقعي';
   gb.addEventListener('click',function(ev){
     ev.stopPropagation();
     if(!navigator.geolocation){ return; }
     gb.textContent='جارٍ التحديد…';
     navigator.geolocation.getCurrentPosition(function(pos){
       var c=nearest(pos.coords.latitude,pos.coords.longitude);
       gb.textContent='⌖ حدّد موقعي';
       if(c){ setCC(c); }
     },function(){ gb.textContent='⌖ حدّد موقعي'; },{timeout:8000,maximumAge:600000});
   });
   wrap.insertBefore(gb,wrap.firstChild);
   var body=$('b773allb');
   if(body&&body.parentNode) body.parentNode.insertBefore(wrap,body); else o.appendChild(wrap);
 }
 function stations(){ return ST; }
 function openAll(){
   var o=$('b773all');
   if(!o){
     o=el('div',null,'position:fixed;inset:0;z-index:2147483640;background:#0F1F35;overflow-y:auto;direction:rtl;display:none');
     o.id='b773all';
     var hd=el('div',null,'position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;padding:14px 16px;background:#0F1F35;border-bottom:1px solid rgba(224,176,36,.25)');
     var tt=el('div',null,'font:700 15px/1.2 inherit;color:#F4F0E8'); tt.textContent='محطات القرآن حسب البلد';
     var x=el('button',null,'width:34px;height:34px;border-radius:999px;border:1px solid rgba(224,176,36,.5);background:transparent;color:#F4F0E8;font:700 15px/1 inherit;cursor:pointer'); x.id='b773allx'; x.textContent='إغلاق';x.style.width='auto';x.style.padding='0 10px';x.style.font='700 12px/34px inherit';
     x.addEventListener('click',function(ev){ ev.stopPropagation(); o.style.display='none'; });
     hd.appendChild(tt); hd.appendChild(x);
     var body=el('div',null,'padding:8px 16px 40px'); body.id='b773allb';
     o.appendChild(hd); o.appendChild(body);
     document.body.appendChild(o);
   }
   o.style.display='block';
   picker();
   var list=stations();
   if(list){ build(list); } else { parseStations().then(function(l){ build(l); }); }
 }
 function addAllBtn(){
   if($('b809entry')) return;
   var v=$('view-radio'); if(!v) return;
   var anchor=v.querySelector('.card.player')||v.children[1]||null;
   var b=el('button',null,'display:flex;align-items:center;justify-content:space-between;width:100%;gap:10px;margin:8px 0;padding:14px 16px;border-radius:14px;border:1px solid rgba(224,176,36,.45);background:transparent;color:inherit;font:700 14px/1.3 inherit;cursor:pointer;direction:rtl');
   b.id='b809entry';
   var t=el('span'); t.textContent='محطات القرآن حسب البلد';
   var a2=el('span',null,'opacity:.7;font:600 12px/1 inherit'); a2.textContent='اختر بلدك ›';
   b.appendChild(t); b.appendChild(a2);
   b.addEventListener('click',function(ev){ ev.stopPropagation(); ev.preventDefault(); openAll(); });
   if(anchor&&anchor.parentNode) anchor.parentNode.insertBefore(b,anchor); else v.appendChild(b);
 }
 function tick(){ addAllBtn(); }
 function boot(){
   try{ PICK=localStorage.getItem('mt_radio_cc')||''; }catch(e){}
   tick();
   [300,900,1800,3000].forEach(function(t){ setTimeout(tick,t); });
   var rxs=$('rxs');
   if(rxs && window.MutationObserver){ try{ var mo=new MutationObserver(function(){ if(mo._t) return; mo._t=setTimeout(function(){ mo._t=null; tick(); },220); }); mo.observe(rxs,{childList:true,subtree:true}); }catch(e){} }
 }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
 document.addEventListener('click',function(){ setTimeout(tick,500); },true);
 window.addEventListener('pageshow',boot);
})();









/* ===== build 777: فهرس ١١٤ سورة (drawer) ===== */
(function(){
  function $(i){ return document.getElementById(i); }
  function night(){ return document.body.classList.contains('mfx-night'); }
  function close(){
    var d=$('b777dr'), s=$('b777sc');
    if(d) d.style.transform='translateX(100%)';
    if(s) s.style.opacity='0';
    setTimeout(function(){ if(d&&d.parentNode) d.parentNode.removeChild(d); if(s&&s.parentNode) s.parentNode.removeChild(s); },240);
  }
  function open(){
    if($('b777dr')) return;
    var n=night();
    var sc=document.createElement('div'); sc.id='b777sc';
    sc.style.cssText='position:fixed;inset:0;z-index:2147483646;background:rgba(4,10,20,.5);opacity:0;transition:opacity .22s ease';
    var d=document.createElement('aside'); d.id='b777dr'; d.setAttribute('role','dialog');
    d.style.cssText='position:fixed;top:0;bottom:0;right:0;width:min(82vw,310px);z-index:2147483647;display:flex;flex-direction:column;transform:translateX(100%);transition:transform .22s ease;background:'+(n?'#12243C':'#FFFFFF')+';color:'+(n?'#F4F0E8':'#142848')+';border-left:1px solid rgba(224,176,36,'+(n?'.4':'.5')+');box-shadow:-14px 0 34px rgba(0,0,0,.4);font-family:inherit';
    var hd=document.createElement('div');
    hd.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 14px 10px;border-bottom:1px solid rgba(224,176,36,.28)';
    var tt=document.createElement('div'); tt.textContent='الفهرس'; tt.style.cssText='font:800 15px/1.2 inherit';
    var x=document.createElement('button'); x.type='button'; x.textContent='✕'; x.setAttribute('aria-label','إغلاق');
    x.style.cssText='font:700 14px/1 inherit;width:30px;height:30px;border-radius:50%;border:1px solid rgba(224,176,36,.45);background:transparent;color:inherit;cursor:pointer';
    x.addEventListener('click',close);
    hd.appendChild(tt); hd.appendChild(x);
    var list=document.createElement('div');
    list.style.cssText='flex:1;overflow-y:auto;overscroll-behavior:contain;padding:6px 0 18px';
    var gold = n ? '#E0B024' : '#8A6A12';
    var frag=document.createDocumentFragment();
    for(var i=1;i<=114;i++){
      var m=null; try{ m=(window.QR&&QR.surahMeta)?QR.surahMeta(i):null; }catch(e){}
      var b=document.createElement('button'); b.type='button';
      b.style.cssText='display:grid;grid-template-columns:30px 1fr;align-items:center;gap:10px;width:100%;padding:9px 14px;background:transparent;border:0;color:inherit;text-align:right;cursor:pointer;font-family:inherit';
      var num=document.createElement('span'); num.textContent=String(i);
      num.style.cssText='font:700 12px/1 inherit;color:'+gold+';text-align:center';
      var nm=document.createElement('span');
      var nn=document.createElement('span'); nn.textContent=(m&&m.name)?m.name:'';
      nn.style.cssText="font-family:'Amiri Quran','Cairo',serif;font-size:18px;line-height:1.5;display:block";
      var ns=document.createElement('span');
      ns.textContent=((m&&m.placeAr)?m.placeAr:'')+((m&&m.numberOfAyahs)?' · '+m.numberOfAyahs+' آية':'');
      ns.style.cssText='display:block;font:500 10px/1.5 inherit;opacity:.72';
      nm.appendChild(nn); nm.appendChild(ns);
      b.appendChild(num); b.appendChild(nm);
      (function(idx){ b.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); close(); setTimeout(function(){ try{ if(window.QR&&QR.openSurah) QR.openSurah(idx); }catch(e){} },140); }); })(i);
      frag.appendChild(b);
    }
    list.appendChild(frag);
    d.appendChild(hd); d.appendChild(list);
    document.body.appendChild(sc); document.body.appendChild(d);
    sc.addEventListener('click',close);
    requestAnimationFrame(function(){ d.style.transform='translateX(0)'; sc.style.opacity='1'; });
  }
  function addBtn(){
    if($('b777btn')) return;
    var q=$('view-quran'); if(!q) return;
    var h=q.querySelector('.viewhead'); if(!h) return;
    var b=document.createElement('button'); b.id='b777btn'; b.type='button'; b.textContent='فهرس السور';
    b.setAttribute('aria-label','فهرس السور');
    b.style.cssText='position:absolute;top:10px;inset-inline-start:14px;font:700 11px/1 inherit;padding:7px 12px;border-radius:999px;border:1px solid rgba(224,176,36,.75);background:#142848;color:#E0B024;cursor:pointer;z-index:3;box-shadow:0 2px 8px rgba(0,0,0,.28)';
    b.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); open(); });
    h.appendChild(b);
    var gl=h.querySelector('.vhglyph'); if(gl){ gl.style.left='14px'; gl.style.right='auto'; }
    var vt=h.querySelector('.vhtxt'); if(vt){ vt.style.paddingTop='42px'; }
  }
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') close(); });
  addBtn();
  [400,1200,2600].forEach(function(t){ setTimeout(addBtn,t); });
  window.addEventListener('pageshow',addBtn);
})();
/* ===== build 779: خط المصحف عثماني/أميري ===== */
(function(){
  var VFK='vf_prefs_v1';
  function pref(){ try{ return JSON.parse(localStorage.getItem(VFK)||'{}')||{}; }catch(e){ return {}; } }
  function sync(){
    var f=pref().font||'uthmani';
    if(f==='amiri') document.documentElement.setAttribute('data-vf-font','amiri');
    else document.documentElement.removeAttribute('data-vf-font');
  }
  if(!document.getElementById('b779css')){
    var st=document.createElement('style'); st.id='b779css';
    st.textContent="@font-face{font-family:'AmiriQ';src:url('https://cdn.jsdelivr.net/npm/@fontsource/amiri@5/files/amiri-arabic-400-normal.woff2') format('woff2');font-display:swap;font-weight:400;font-style:normal}"+
      "html[data-vf-font='amiri'] .vf-tp{font-family:'AmiriQ','Cairo',serif}"+
      "html[data-vf-font='amiri'] .vf-tp-sura,html[data-vf-font='amiri'] .vf-tp-bsm{font-family:'AmiriQ','Cairo',serif}"+
      "html[data-vf-font='amiri'] .vf-tp-aya{font-family:inherit}";
    document.head.appendChild(st);
  }
  sync();
  document.addEventListener('click',function(e){
    var b=(e.target&&e.target.closest)?e.target.closest('#vfFontRow button'):null;
    if(!b) return;
    setTimeout(sync,0);
  },true);
  window.addEventListener('pageshow',sync);
})();
/* ===== build 781: خط المصحف النصي من الـpref ===== */
(function(){
  var VFK='vf_prefs_v1';
  function pref(){ try{ return JSON.parse(localStorage.getItem(VFK)||'{}')||{}; }catch(e){ return {}; } }
  try{
    if(window.FontFace && !window.__b781ff){
      var ff=new FontFace('AmiriQ',"url(https://cdn.jsdelivr.net/npm/@fontsource/amiri@5/files/amiri-arabic-400-normal.woff2)",{style:'normal',weight:'400',display:'swap'});
      ff.load().then(function(l){ try{ document.fonts.add(l); }catch(e){} window.__b781ff=1; }).catch(function(){});
    }
  }catch(e){}
  function applyFont(){
    var f=(pref().font||'uthmani');
    var fam=(f==='amiri')?"'AmiriQ','Cairo',serif":"'QuranHafs','Cairo',serif";
    var els=document.querySelectorAll('.vf-tp');
    for(var i=0;i<els.length;i++){ els[i].style.setProperty('font-family',fam,'important'); }
  }
  applyFont();
  document.addEventListener('click',function(e){
    var b=(e.target&&e.target.closest)?e.target.closest('#vfFontRow button'):null;
    if(!b) return;
    setTimeout(applyFont,0); setTimeout(applyFont,300);
  },true);
  if(window.MutationObserver){ try{ new MutationObserver(function(){ applyFont(); }).observe(document.body,{childList:true,subtree:true}); }catch(e){} }
  setInterval(applyFont,1500);
  window.addEventListener('pageshow',applyFont);
})();
/* ===== build 783: مؤقت النوم ===== */
(function(){
  var T={mode:null,until:0,onEnd:null}, iv=null;
  function $(i){ return document.getElementById(i); }
  function aud(){ return document.getElementById('audio')||(window.QRA&&QRA.audio)||null; }
  function clear(){
    T.mode=null; T.until=0;
    if(iv){ clearInterval(iv); iv=null; }
    if(T.onEnd){ try{ aud().removeEventListener('ended',T.onEnd); }catch(e){} T.onEnd=null; }
    paint();
  }
  function stop(){
    var a=aud(); if(a){ try{ a.pause(); }catch(e){} }
    clear();
  }
  function startMin(m){
    clear(); T.mode='min'; T.until=Date.now()+m*60000;
    iv=setInterval(function(){
      if(Date.now()>=T.until){ stop(); return; }
      paint();
    },15000);
    paint();
  }
  function startSurah(){
    clear(); var a=aud(); if(!a) return;
    T.mode='surah';
    T.onEnd=function(){ stop(); };
    a.addEventListener('ended',T.onEnd);
    paint();
  }
  function leftTxt(){
    if(T.mode!=='min') return '';
    var m=Math.max(0,Math.ceil((T.until-Date.now())/60000));
    return ' · '+m+' دقائق';
  }
  function paint(){
    var row=$('b783t'); if(!row) return;
    var st=$('b783st');
    if(st) st.textContent = T.mode==='surah' ? 'سيتوقف بعد السورة' : (T.mode==='min' ? ('سيتوقف بعد '+leftTxt().replace(' · ','')) : 'المؤقت غير مفعّل');
    var bs=row.querySelectorAll('button[data-m]');
    for(var i=0;i<bs.length;i++){
      var m=bs[i].getAttribute('data-m');
      bs[i].classList.toggle('on', (m==='surah'&&T.mode==='surah') || (m!=='surah'&&m!=='off'&&T.mode==='min'&&false));
    }
  }
  function build(){
    var card=$('axNowCard'); if(!card) return;
    if($('b783t')) return;
    var row=document.createElement('div'); row.id='b783t';
    row.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px 2px 2px';
    var lb=document.createElement('span'); lb.textContent='مؤقت النوم';
    lb.style.cssText='font:700 11px/1.6 inherit;opacity:.85;margin-inline-end:2px';
    row.appendChild(lb);
    var mk=function(m,label){
      var b=document.createElement('button'); b.type='button'; b.setAttribute('data-m',m); b.textContent=label;
      b.style.cssText='font:600 11px/1 inherit;padding:7px 11px;border-radius:999px;border:1px solid rgba(224,176,36,.55);background:transparent;color:inherit;cursor:pointer';
      b.addEventListener('click',function(e){
        e.preventDefault(); e.stopPropagation();
        if(m==='off') clear();
        else if(m==='surah') startSurah();
        else startMin(Number(m));
      });
      row.appendChild(b);
    };
    mk('surah','بعد السورة');
    mk('5','٥ دقائق'); mk('10','١٠ دقائق'); mk('15','١٥ دقيقة'); mk('30','٣٠ دقيقة');
    mk('off','إلغاء');
    var st=document.createElement('span'); st.id='b783st';
    st.style.cssText='font:600 10px/1.6 inherit;opacity:.7;margin-inline-start:4px';
    st.textContent='المؤقت غير مفعّل';
    row.appendChild(st);
    card.appendChild(row);
    paint();
  }
  build();
  setInterval(build,1500);
  if(window.MutationObserver){ try{ new MutationObserver(function(){ build(); }).observe(document.body,{childList:true,subtree:true}); }catch(e){} }
  window.addEventListener('pageshow',build);
})();
/* ===== build 785: زخرفة إسلامية 8% ===== */
(function(){
  var SVG='<svg xmlns="http://www.w3.org/2000/svg" width="76" height="76" viewBox="0 0 76 76"><g fill="none" stroke="#C9A227" stroke-width="1.4"><path d="M38 6 46 22 62 22 50 34 54 50 38 42 22 50 26 34 14 22 30 22Z"/><circle cx="38" cy="38" r="20"/></g></svg>';
  function build(){
    var v=document.getElementById('view-home'); if(!v) return;
    if(document.getElementById('b785orn')) return;
    v.style.position='relative';
    var d=document.createElement('div'); d.id='b785orn'; d.setAttribute('aria-hidden','true');
    d.style.cssText='display:block;position:absolute;top:0;left:0;right:0;height:200px;pointer-events:none;z-index:0;opacity:.08;background-repeat:repeat;background-size:76px 76px;background-image:url("data:image/svg+xml;utf8,'+encodeURIComponent(SVG)+'")';
    v.insertBefore(d, v.firstChild); d.style.setProperty('display','block','important');
    var k=v.children;
    for(var i=0;i<k.length;i++){ if(k[i].id!=='b785orn'){ k[i].style.position='relative'; k[i].style.zIndex='1'; } }
  }
  build(); setInterval(build,2000); window.addEventListener('pageshow',build);
})();
/* ===== build 791: تباين كروت المواقيت ===== */
(function(){
  function apply(){
    var day = (document.documentElement.getAttribute('data-mt')==='fajr');
    var cards = document.querySelectorAll('#view-home .hm-pc');var rw=document.querySelector('#view-home .hm-prow');if(rw){rw.style.setProperty('grid-template-columns','repeat(3,minmax(0,1fr))','important');rw.style.setProperty('grid-auto-flow','row','important');rw.style.setProperty('overflow','visible','important');}
    for(var i=0;i<cards.length;i++){
      var c=cards[i];
      var isOn=c.classList.contains('on');
      var el=c,bgm=null;while(el&&el!==document.documentElement){var ss=getComputedStyle(el).backgroundColor;var mq=ss.match(/[0-9.]+/g);if(mq&&(mq.length<4||parseFloat(mq[3])>0.1)){bgm=mq;break;}el=el.parentElement;}var light=true;if(bgm){light=(0.2126*(+bgm[0])+0.7152*(+bgm[1])+0.0722*(+bgm[2]))/255>0.45;}var ink='#142848';
      c.style.setProperty('color',ink,'important');c.style.setProperty('-webkit-text-fill-color',ink,'important');
      var kids=c.querySelectorAll('.n,.v,.ic,span,b,small');
      for(var j=0;j<kids.length;j++){ kids[j].style.setProperty('color',ink,'important');kids[j].style.setProperty('-webkit-text-fill-color',ink,'important'); }
      var svgs=c.querySelectorAll('svg');
      for(var k=0;k<svgs.length;k++){ svgs[k].style.setProperty('stroke',ink,'important'); svgs[k].style.setProperty('fill','none','important'); }
      var paths=c.querySelectorAll('path');
      for(var p=0;p<paths.length;p++){ paths[p].style.setProperty('stroke',ink,'important'); }
    }
  }
  apply();
  setInterval(apply,400);
  if(window.MutationObserver){ try{ new MutationObserver(apply).observe(document.body,{childList:true,subtree:true}); }catch(e){} }
  window.addEventListener('pageshow',apply);
})();
})();
/* ===== build 794: حارس تباين كروت المواقيت (CSS) ===== */
(function(){var s=document.createElement('style');s.id='b794guard';s.textContent='html body #view-home .hm-prow .hm-pc .n,html body #view-home .hm-prow .hm-pc .v,html body #view-home .hm-prow .hm-pc.on .n,html body #view-home .hm-prow .hm-pc.on .v{color:#142848!important;-webkit-text-fill-color:#142848!important}'+'html[data-mt="teal"] body #view-home .hm-prow .hm-pc .n,html[data-mt="teal"] body #view-home .hm-prow .hm-pc .v{color:#142848!important;-webkit-text-fill-color:#142848!important}'+'html[data-mt="teal"] body #view-home .hm-prow .hm-pc.on .n,html[data-mt="teal"] body #view-home .hm-prow .hm-pc.on .v{color:#142848!important;-webkit-text-fill-color:#142848!important}';(document.head||document.documentElement).appendChild(s);})();
/* ===== build 795: حدود دائرة رقم الآية في التلاوة ===== */
(function(){var s=document.createElement('style');s.id='b795tl';s.textContent='html[data-mt="fajr"] .tlNum{color:#6B520F!important;border-color:#6B520F!important;font-weight:700!important;font-size:12px!important}';(document.head||document.documentElement).appendChild(s);})();

/* ===== build 802: صلاة الجمعة يوم الجمعة ===== */
(function(){function fix(){if(new Date().getDay()!==5)return;var big=document.querySelector('#view-home .hm-next .hm-nm');if(big&&big.textContent.trim()==='الظهر')big.textContent='صلاة الجمعة';var c=document.querySelector('#view-home .hm-prow .hm-pc.on .n');if(c&&c.textContent.trim()==='الظهر')c.textContent='الجمعة';var ch=document.querySelector('#view-home .pchip.now .pn');if(ch&&ch.textContent.trim()==='الظهر')ch.textContent='الجمعة';}fix();setInterval(fix,800);window.addEventListener('pageshow',fix);if(window.MutationObserver){try{new MutationObserver(fix).observe(document.body,{childList:true,subtree:true});}catch(e){}}})();

/* ===== build 804: سطر المصدر في الأذكار ===== */
(function(){var s=document.createElement('style');s.id='b804src';s.textContent='html body .adhksrc{font-size:13px!important;font-weight:500!important}'+'html[data-mt="fajr"] body .adhksrc,html[data-mt="fajr"] body #view-adhkar .adhksrc{color:#2A3240!important;-webkit-text-fill-color:#2A3240!important}'+'html[data-mt="teal"] body .adhksrc,html[data-mt="teal"] body #view-adhkar .adhksrc{color:#C3CBD6!important;-webkit-text-fill-color:#C3CBD6!important}';(document.head||document.documentElement).appendChild(s);})();

/* ===== build 818: مكان صف الشكل + مساحة تحت آخر كارت ===== */
(function(){
  if(window.__mtBuild>=819) return;
  function place(){
    var v=document.getElementById("view-settings");
    if(!v) return;
    var box=document.getElementById("mtSwitchBox");
    if(!box) return;
    var d=document.getElementById("shSecD-look")||document.getElementById("shSec-look");
    var simple=document.getElementById("shSimpleCard");
    if(simple && simple.parentNode===v){ if(box.nextSibling!==simple || box.parentNode!==v) v.insertBefore(box,simple); return; }
    if(d && d.parentNode===v && d.nextSibling!==box){ d.parentNode.insertBefore(box,d.nextSibling); }
  }
  if(!document.getElementById("b818css")){
    var st=document.createElement("style"); st.id="b818css";
    st.textContent="#view-settings{padding-bottom:calc(104px + env(safe-area-inset-bottom,0px))!important}";
    document.head.appendChild(st);
  }
  place();
  setInterval(place,700);
  document.addEventListener("click",function(){ setTimeout(place,250); },true);
  window.addEventListener("pageshow",place);
  window.addEventListener("load",place);
})();

/* ===== build 819: تاريخ النشر من version.json + حشو صناديق الوصف ===== */
(function(){
  if(window.__mtBuild>=820) return;
  var GM=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  function fmt(iso){
    var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso||''));
    if(!m) return '';
    var mo=parseInt(m[2],10); if(mo<1||mo>12) return '';
    return String(parseInt(m[3],10))+' '+GM[mo-1]+' '+m[1];
  }
  if(!document.getElementById('b819css')){
    var st=document.createElement('style'); st.id='b819css';
    st.textContent='.b819box{padding:9px 15px!important;border-radius:10px}';
    document.head.appendChild(st);
  }
  function padBoxes(){
    var rows=document.querySelectorAll('#view-settings .noterow');
    for(var i=0;i<rows.length;i++){
      var e=rows[i];
      if(e.classList.contains('b819box')) continue;
      var cs=getComputedStyle(e);
      var bg=cs.backgroundColor||'';
      var bw=parseFloat(cs.borderTopWidth||'0');
      var boxed=(bg && bg!=='rgba(0, 0, 0, 0)' && bg!=='transparent') || bw>0;
      if(boxed) e.classList.add('b819box');
    }
  }
  function fixDate(){
    var card=document.getElementById('wnCard');
    if(!card) return;
    var rows=card.querySelectorAll('.srow2');
    for(var i=0;i<rows.length;i++){
      var lab=rows[i].querySelector('label');
      if(!lab) continue;
      if(lab.textContent.replace(/\s+/g,' ').trim()!=='تاريخ النشر') continue;
      var val=rows[i].querySelector('b');
      if(!val) continue;
      if(window.__mtAtTxt){ val.textContent=window.__mtAtTxt; }
      else if(window.__mtAtDone){ if(rows[i].parentNode) rows[i].parentNode.removeChild(rows[i]); }
    }
  }
  function loadAt(){
    try{
      fetch('./version.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json();}).then(function(v){
        window.__mtAtDone=1;
        window.__mtAtTxt=fmt(v&&v.at);
        fixDate(); padBoxes();
      }).catch(function(){ window.__mtAtDone=1; fixDate(); });
    }catch(e){}
  }
  function tick(){ padBoxes(); fixDate(); }
  tick(); loadAt();
  setInterval(tick,900);
  document.addEventListener('click',function(){ setTimeout(tick,300); },true);
  window.addEventListener('pageshow',function(){ loadAt(); tick(); });
})();

/* build 829: hide scrollbar */
(function(){var e=document.createElement('style');e.id='b829css';e.textContent='html,body{overflow-x:hidden}html{scrollbar-width:none;-ms-overflow-style:none}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none;width:0;height:0}';var hd=document.head||document.documentElement;hd.appendChild(e);})();


/* build 830: pickers instead of select */
(function(){
  var IDS=['citySel','methodSel','asrSel','minBefore'];
  var TITLES={citySel:'المدينة',methodSel:'طريقة حساب المواقيت',asrSel:'مذهب حساب العصر',minBefore:'وقت التنبيه'};
  function addCss(){
    if(document.getElementById('b830css'))return;
    var st=document.createElement('style'); st.id='b830css';
    st.textContent=
      '.pkRow{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-height:40px;padding:8px 12px;border:1px solid #D8D2C4;border-radius:10px;background:#FFFFFF;color:#142848;font-family:inherit;font-size:15px;line-height:1.4;text-align:right;cursor:pointer}'
      +'.pkRow .pkVal{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
      +'.pkRow svg{flex:0 0 auto;stroke:#142848;fill:none}'
      +'html[data-mt="teal"] .pkRow{background:#1B2B45;border-color:#3A4A66;color:#F4F0E8}'
      +'html[data-mt="teal"] .pkRow svg{stroke:#F4F0E8}'
      +'.pkOv{position:fixed;inset:0;z-index:9998;background:rgba(11,21,38,.55);display:flex;align-items:flex-end;justify-content:center;direction:rtl}'
      +'.pkSh{width:100%;max-width:440px;max-height:72vh;overflow:auto;background:#FFFFFF;color:#142848;border-radius:18px 18px 0 0;padding:14px 14px calc(20px + env(safe-area-inset-bottom,0px));box-shadow:0 -10px 34px rgba(0,0,0,.28);font-family:inherit}'
      +'html[data-mt="teal"] .pkSh{background:#16233B;color:#F4F0E8}'
      +'.pkHd{display:flex;align-items:center;justify-content:space-between;font-weight:700;font-size:16px;margin-bottom:10px}'
      +'.pkX{background:transparent;border:0;color:#8A6A00;font-family:inherit;font-size:15px;font-weight:700;padding:6px 4px;cursor:pointer}'
      +'html[data-mt="teal"] .pkX{color:#E0B024}'
      +'.pkIt{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;background:transparent;border:0;border-bottom:1px solid rgba(20,40,72,.12);padding:13px 4px;font-family:inherit;font-size:15px;text-align:right;color:inherit;cursor:pointer}'
      +'html[data-mt="teal"] .pkIt{border-bottom-color:rgba(244,240,232,.16)}'
      +'.pkIt.on{color:#8A6A00;font-weight:700}'
      +'html[data-mt="teal"] .pkIt.on{color:#E0B024}'
      +'.pkTick{font-size:13px}';
    (document.head||document.documentElement).appendChild(st);
  }
  function label(row,sel){
    var o=sel.options[sel.selectedIndex];
    var v=row.querySelector('.pkVal');
    v.textContent=o?o.textContent.trim():'—';
  }
  function openSheet(sel,row){
    var ov=document.createElement('div'); ov.className='pkOv';
    var sh=document.createElement('div'); sh.className='pkSh';
    var hd=document.createElement('div'); hd.className='pkHd';
    var tt=document.createElement('span'); tt.textContent=TITLES[sel.id]||'اختر';
    var x=document.createElement('button'); x.type='button'; x.className='pkX'; x.textContent='إلغاء';
    hd.appendChild(tt); hd.appendChild(x); sh.appendChild(hd);
    function close(){ if(ov.parentNode)ov.parentNode.removeChild(ov); document.removeEventListener('keydown',esc); }
    function esc(e){ if(e.key==='Escape')close(); }
    for(var i=0;i<sel.options.length;i++){
      (function(op){
        var b=document.createElement('button'); b.type='button'; b.className='pkIt'+(op.selected?' on':'');
        var t=document.createElement('span'); t.textContent=op.textContent.trim();
        var k=document.createElement('span'); k.className='pkTick'; k.textContent=op.selected?'✓':'';
        b.appendChild(t); b.appendChild(k);
        b.addEventListener('click',function(){
          if(sel.value!==op.value){ sel.value=op.value; sel.dispatchEvent(new Event('change',{bubbles:true})); }
          label(row,sel); close();
        });
        sh.appendChild(b);
      })(sel.options[i]);
    }
    ov.appendChild(sh);
    x.addEventListener('click',close);
    ov.addEventListener('click',function(e){ if(e.target===ov)close(); });
    document.addEventListener('keydown',esc);
    document.body.appendChild(ov);
  }
  function make(sel){
    if(!sel)return;
    if(sel.__pkRow&&sel.__pkRow.isConnected){ label(sel.__pkRow,sel); return; }
    var row=document.createElement('button');
    row.type='button'; row.className='pkRow';
    row.innerHTML='<span class="pkVal">—</span><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    sel.style.display='none'; sel.setAttribute('aria-hidden','true'); sel.tabIndex=-1;
    if(!sel.parentNode)return;
    sel.parentNode.insertBefore(row, sel.nextSibling);
    sel.__pkRow=row;
    label(row,sel);
    row.addEventListener('click',function(){ openSheet(sel,row); });
    sel.addEventListener('change',function(){ label(row,sel); });
    try{ new MutationObserver(function(){ label(row,sel); }).observe(sel,{childList:true,subtree:true}); }catch(e){}
    var n=0, iv=setInterval(function(){ label(row,sel); if(++n>40)clearInterval(iv); },500);
  }
  function build(){
    addCss();
    for(var i=0;i<IDS.length;i++) make(document.getElementById(IDS[i]));
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',build);
  build();
  window.addEventListener('pageshow',build);
  setInterval(build,1500);
})();

/* build 836: strip inline colors inside radio sheet */
(function(){function strip(){var root=document.getElementById('rxs');if(!root)return;var fx={'.r3-nm':'#F4F0E8','.r3-cur':'#E0B024','.r3-now':'#F4F0E8'};var vf=['#view-home .hm-pc','#view-home .hm-pc .n','#view-home .hm-pc .v','#view-home .hm-pc .ic','#view-home .hm-lb','#view-home .hm-btn'];[].forEach.call(document.querySelectorAll('#view-home .hm-pc .n,#view-home .hm-pc .v,#view-home .hm-pc .ic'),function(e){e.style.setProperty('color','#142848','important');e.style.setProperty('-webkit-text-fill-color','#142848','important');});[].forEach.call(document.querySelectorAll('#view-home .hm-pc,#view-home .hm-lb,#view-home .hm-btn'),function(e){e.style.setProperty('color','#142848','important');e.style.setProperty('-webkit-text-fill-color','#142848','important');});var sh=root.querySelector('.rxs-sheet');if(sh)sh.style.setProperty('background','#142848','important');var sl=root.querySelector('.r3-slbl');if(sl)sl.style.setProperty('color','#F4F0E8','important');[].forEach.call(root.querySelectorAll('.r3-card'),function(c){var on=c.classList.contains('is-on');c.style.setProperty('color','#142848','important');[].forEach.call(c.querySelectorAll('span,b,div'),function(k){if(k.className&&String(k.className).indexOf('r3-badge')>=0)return;k.style.setProperty('color','#142848','important');});var sv=c.querySelector('svg');if(sv)sv.style.setProperty('stroke','#142848','important');});var bd=root.querySelector('.r3-badge');if(bd){bd.style.setProperty('background','#C2352E','important');bd.style.setProperty('color','#F4F0E8','important');bd.style.setProperty('display','inline-block','important');}var cr=root.querySelector('.r3-cards');if(cr){cr.style.setProperty('display','flex','important');cr.style.setProperty('flex-flow','row nowrap','important');cr.style.setProperty('grid-template-columns','none','important');cr.style.setProperty('overflow-x','auto','important');cr.style.setProperty('overflow-y','hidden','important');cr.style.setProperty('gap','10px','important');cr.style.setProperty('padding-inline','12px','important');}for(var kk in fx){var ee=root.querySelector(kk);if(ee){if(ee.style.getPropertyValue('color')!==fx[kk])ee.style.setProperty('color',fx[kk],'important');if(ee.style.getPropertyValue('-webkit-text-fill-color')!==fx[kk])ee.style.setProperty('-webkit-text-fill-color',fx[kk],'important');}}var els=root.querySelectorAll('.r3-card,.r3-card *,.b751grp,.r3-freq,.r3-title,.r3-bc,.r3-nm');for(var i=0;i<els.length;i++){var e=els[i];if(e.style){if(document.documentElement.getAttribute('data-mt')==='fajr'&&e.closest&&e.closest('.r3-card.is-on')&&!e.closest('.r3-badge')){e.style.setProperty('color','#142848','important');e.style.setProperty('-webkit-text-fill-color','#142848','important');}else{e.style.removeProperty('color');e.style.removeProperty('-webkit-text-fill-color');}}if(e.tagName==='svg'||e.tagName==='SVG'){e.style.removeProperty('stroke');e.style.removeProperty('fill');}var ch=e.children;for(var j=0;j<ch.length;j++){if(ch[j].style){ch[j].style.removeProperty('color');ch[j].style.removeProperty('stroke');ch[j].style.removeProperty('fill');}}}}strip();setInterval(strip,250);window.addEventListener('pageshow',strip);})();

/* build 844: radio stations row starts at the first card */
(function(){function start(){var c=document.querySelector('#rxs .r3-cards');if(!c)return;var max=c.scrollWidth-c.clientWidth;if(max>0&&c.scrollLeft!==max)c.scrollLeft=max;}var r=document.getElementById('rxs');if(!r)return;var was=r.classList.contains('on');try{new MutationObserver(function(){var on=r.classList.contains('on');if(on&&!was){setTimeout(start,350);setTimeout(start,900);}was=on;}).observe(r,{attributes:true,attributeFilter:['class']});}catch(e){}if(r.classList.contains('on')){setTimeout(start,350);}})();

(function(){
 if(window.__mtBuild>=889)return; window.__mtBuild=889;
 function st(){ if(document.getElementById('b863fix'))return; var s=document.createElement('style'); s.id='b863fix';
  s.textContent='html[data-mt="fajr"] #view-khatma input::placeholder{color:#5F6B7A!important;-webkit-text-fill-color:#5F6B7A!important;opacity:1!important;}'+'html #rxs.r3 .r3-cards.r3-cards{display:flex!important;flex-flow:row nowrap!important;overflow:auto hidden!important;grid-template-columns:none!important;grid-auto-rows:auto!important;align-items:stretch!important;gap:10px!important;flex:0 0 auto!important;height:auto!important;justify-content:flex-start!important;}'+'html #rxs.r3 .r3-cards.r3-cards .r3-card{flex:0 0 108px!important;width:108px!important;min-width:0!important;box-sizing:border-box!important;}'+'html[data-mt="fajr"] #rxs.r3 .r3-cards.r3-cards .r3-card,html[data-mt="fajr"] #rxs.r3 .r3-cards.r3-cards .r3-card span,html[data-mt="fajr"] #rxs.r3 .r3-cards.r3-cards .r3-card b{color:#142848!important;}'+'html[data-mt="fajr"] #rxs.r3 .r3-cards.r3-cards .r3-card .r3-badge,html[data-mt="fajr"] #rxs.r3 .r3-cards.r3-cards .r3-card .r3-badge span{color:#F4F0E8!important;}';
  document.head.appendChild(s); }
 function fix(){
  var day=document.documentElement.getAttribute('data-mt')==='fajr';
  if(!day)return;
  var row=document.querySelector('#rxs .r3-cards'); var onc=row?(row.querySelector('.r3-card.is-on')||row.querySelector('.r3-card.on')):null;if(row&&onc&&row.__last!==onc.textContent){row.__last=onc.textContent;try{onc.scrollIntoView({inline:'center',block:'nearest'});}catch(e){}}
  var m={'.p26-j-note':'#5C6675','#p26JumuSrc':'#6B6A69','#p26JumuCd':'#5A687B'};
  for(var k in m){ var e=document.querySelector(k); if(e&&e.style.getPropertyValue('color')!==m[k]) e.style.setProperty('color',m[k],'important'); }
 }
 function boot(){ st(); fix(); setInterval(function(){st();fix();},200); try{new MutationObserver(fix).observe(document.body,{attributes:true,subtree:true,attributeFilter:['style']});}catch(e){} }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

;(function(){function tick(){try{var t=document.getElementById('toTop');if(t){t.style.setProperty('display','none','important');}var q=document.getElementById('hmQpct');if(q){q.style.setProperty('font-size','12px','important');}}catch(e){}}tick();setInterval(tick,150);if(window.MutationObserver){new MutationObserver(tick).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});}})();

;(function(){try{var C={benisuef:5,cairo:5,giza:5,alex:5,mansoura:5,tanta:5,minya:5,assiut:5,sohag:5,luxor:5,aswan:5,kuwait:9,riyadh:4,jeddah:4,makkah:4,madinah:4,dubai:16,doha:10};var AR={5:'مصر',9:'الكويت',4:'السعودية',16:'الإمارات',10:'قطر',3:'رابطة العالم الإسلامي'};function S0(){try{return JSON.parse(localStorage.getItem('qr_v2')||'{}')||{};}catch(e){return {};}}function go(){var s=S0();if(!s.settings)return;var c=s.settings.city;if(!c||c==='geo')return;var want=(C[c]!=null)?C[c]:3;if(String(s.settings.method)!==String(want)){s.settings.method=want;try{localStorage.setItem('qr_v2',JSON.stringify(s));}catch(e){}try{for(var i=localStorage.length-1;i>=0;i--){var k=localStorage.key(i);if(k&&k.indexOf('qr_prayer_')===0)localStorage.removeItem(k);}}catch(e){}if(!sessionStorage.getItem('qr_mfix')){try{sessionStorage.setItem('qr_mfix','1');}catch(e){}setTimeout(function(){try{location.reload();}catch(e){}},300);}}}function lbl(){try{var s=S0();var c=s.settings&&s.settings.city;if(!c||c==='geo')return;var want=(C[c]!=null)?C[c]:3;var m=document.getElementById('hmMeth');if(!m)return;var nm=(window.METHODS||[]).filter(function(x){return String(x.id)===String(want);})[0];if(!nm)return;var _c=AR[want]||''; var tx='طريقة حساب المواقيت: '+nm.name+(_c&&nm.name.indexOf(_c)<0?' — '+_c:'');if(m.textContent!==tx)m.textContent=tx;}catch(e){}}go();lbl();setInterval(lbl,400);setTimeout(go,1500);}catch(e){}})();

/* build 896: placeholder + field colours scoped to the real theme */
(function(){
 if(window.__b896)return; window.__b896=1;
 function paint(){
  var s=document.getElementById('b896');
  var c='body.mfx-night input::placeholder,body.mfx-night textarea::placeholder{color:rgba(244,240,232,.78)!important;-webkit-text-fill-color:rgba(244,240,232,.78)!important;opacity:1!important}'
   +'body:not(.mfx-night) input::placeholder,body:not(.mfx-night) textarea::placeholder{color:rgba(20,40,72,.70)!important;-webkit-text-fill-color:rgba(20,40,72,.70)!important;opacity:1!important}';
  if(!s){ s=document.createElement('style'); s.id='b896'; document.head.appendChild(s); }
  if(s.textContent!==c) s.textContent=c;
 }
 paint(); setInterval(paint,300); window.addEventListener('pageshow',paint);
})();

/* build 897: story audio served from GitHub Pages so Range/206 works */
(function(){
 if(window.__b897)return; window.__b897=1;
 var BASE='https://seragsayed.github.io/basair/';
 function map(u){
  try{
   if(typeof u!=='string') return u;
   var i=u.indexOf('audio/stories/');
   if(i===0) return BASE+u;
   if(i===2&&u.charAt(0)==='.'&&u.charAt(1)==='/') return BASE+u.slice(2);
  }catch(e){}
  return u;
 }
 window.__audMap897=map;
 try{
  var P=HTMLMediaElement.prototype, d=Object.getOwnPropertyDescriptor(P,'src');
  if(d&&d.set&&!d.set.__b897){
   var raw=d.set;
   var wrapped=function(v){ return raw.call(this,map(v)); };
   wrapped.__b897=1;
   Object.defineProperty(P,'src',{configurable:true,enumerable:d.enumerable,get:d.get,set:wrapped});
  }
 }catch(e){}
 try{
  var sa=Element.prototype.setAttribute;
  if(sa&&!sa.__b897){
   var f=function(n,v){
    try{ if(String(n).toLowerCase()==='src'&&this&&this.tagName&&/^(AUDIO|VIDEO|SOURCE)$/.test(this.tagName)) v=map(v); }catch(e){}
    return sa.call(this,n,v);
   };
   f.__b897=1;
   Element.prototype.setAttribute=f;
  }
 }catch(e){}
 function fix(){
  var els=document.querySelectorAll('audio[src*="audio/stories/"],source[src*="audio/stories/"]');
  for(var i=0;i<els.length;i++){
   var el=els[i], v=el.getAttribute('src');
   var nv=map(v);
   if(nv&&nv!==v){ el.setAttribute('src',nv); try{ if(el.tagName==='AUDIO'&&el.load) el.load(); }catch(e){} }
  }
 }
 fix(); setInterval(fix,800);
 document.addEventListener('click',function(){ setTimeout(fix,700); },true);
})();

/* build 898: radio sheet — duplicate listen-later, active card, live badge, Lebanon label, footer icons */
(function(){
 if(window.__b898)return; window.__b898=1;
 var ICONS={
  heart:'<path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9z"></path>',
  live:'<circle cx="12" cy="12" r="1.7"></circle><path d="M8.6 8.6a4.8 4.8 0 0 0 0 6.8M15.4 8.6a4.8 4.8 0 0 1 0 6.8"></path>',
  box:'<path d="M3.6 7.4h16.8v3.1H3.6z"></path><path d="M5.6 10.5v8.6h12.8v-8.6"></path><path d="M10 14.2h4"></path>'
 };
 function css(){
  var s=document.getElementById('b898');
  var c='#rxs .r3-card{position:relative!important}'
  +'html body #rxs.r3.r3 .r3-cards .r3-card.is-on{background:linear-gradient(rgba(224,176,36,.09),rgba(224,176,36,.03)),#23344E!important;border:2px solid #E9C46A!important;color:#F4F0E8!important;box-shadow:0 0 12px rgba(233,196,106,.22)!important}'
  +'html body #rxs.r3.r3 .r3-cards .r3-card.is-on span{color:#F4F0E8!important}'
  +'html body #rxs.r3.r3 .r3-cards .r3-card.is-on .r3-ico,html body #rxs.r3.r3 .r3-cards .r3-card.is-on .r3-ico svg{color:#E9C46A!important;stroke:#E9C46A!important}'
  +'html body #rxs.r3.r3 .r3-cards .r3-card.is-on .r3-badge{position:absolute!important;top:6px!important;left:50%!important;right:auto!important;transform:translateX(-50%)!important;width:auto!important;min-width:0!important;max-width:calc(100% - 14px)!important;height:auto!important;padding:1px 6px!important;border-radius:6px!important;font-size:10px!important;line-height:1.5!important;display:inline-block!important;box-sizing:border-box!important;white-space:nowrap!important;background:#C2352E!important;color:#F4F0E8!important}'
  +'#rxs .r3-tabs svg{fill:none!important;stroke:currentColor!important}';

  if(!s){ s=document.createElement('style'); s.id='b898'; document.head.appendChild(s); }
  if(s.textContent!==c) s.textContent=c;
 }
 function fix(){
  var r=document.getElementById('rxs'); if(!r) return;
  var st=r.querySelector('.r3-stations');
  if(st){
   [].slice.call(st.querySelectorAll('button')).forEach(function(b){
    if((b.textContent||'').trim()==='استمع لاحقاً'){ b.style.setProperty('display','none','important'); }
   });
  }
  var cards=[].slice.call(r.querySelectorAll('.r3-card'));
  cards.forEach(function(c){
   var sp=[].slice.call(c.querySelectorAll('span')).filter(function(e){return /لبنان/.test(e.textContent||'');})[0];
   if(sp){ var t=(sp.textContent||'').replace(/\s+/g,' ').trim(); if(t!=='لبنان'){ sp.textContent='لبنان'; } }
  });
  var tabs=r.querySelector('.r3-tabs');
  if(tabs){
   var bts=[].slice.call(tabs.children);
   var map={'المفضلة':'heart','البث المباشر':'live','الأرشيف':'box'};
   bts.forEach(function(b){
    var key=null;
    for(var k in map){ if((b.textContent||'').indexOf(k)>=0) key=k; }
    if(!key) return;
    var svg=b.querySelector('svg'); if(!svg) return;
    if(svg.getAttribute('data-i898')===map[key]) return;
    svg.setAttribute('data-i898',map[key]);
    svg.innerHTML=ICONS[map[key]];
   });
  }
 }
 function boot(){ css(); fix(); setInterval(function(){css();fix();},400); window.addEventListener('pageshow',function(){css();fix();}); }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();

/* ===== build 916: إطار واحد لكل الحقول ===== */
(function(){
  function night(){ return document.body.className.indexOf('mfx-night')>-1 || document.documentElement.getAttribute('data-theme')==='navy'; }
  function set(el,p,v){ try{ if(el.style.getPropertyValue(p)!==v) el.style.setProperty(p,v,'important'); }catch(e){} }
  function radiusOf(el){
    var p=el.parentElement, guard=0;
    while(p && p!==document.body && guard++<4){
      var r=parseFloat(getComputedStyle(p).borderTopLeftRadius)||0;
      if(r>0) return Math.min(Math.round(r),16);
      p=p.parentElement;
    }
    return 12;
  }
  function fix(){
    var n=night(), col=n?'rgba(244,240,232,.30)':'rgba(20,40,72,.30)';
    var els=document.querySelectorAll('input,textarea,select');
    for(var i=0;i<els.length;i++){
      var e=els[i], t=(e.type||'').toLowerCase();
      if(t==='range'||t==='checkbox'||t==='radio'||t==='color'||t==='file'||t==='hidden') continue;
      var sb=(e.closest?e.closest('.searchbox'):null);
      var par=e.parentElement, pcs=par?getComputedStyle(par):null;
      var pw=pcs?(parseFloat(pcs.borderTopWidth)||0):0;
      if(sb||pw>0){
        var host=sb||par, hr=host?(parseFloat(getComputedStyle(host).borderTopLeftRadius)||13):13;
        set(e,'border','0');
        set(e,'box-shadow','none');
        set(e,'border-radius',hr+'px');
        if(sb) set(e,'background','transparent');
        if(par && par.children && par.children.length<=3){
          set(par,'border-color',col);
          set(par,'border-width','1.5px');
        }
        continue;
      }
      set(e,'border','1.5px solid '+col);
      set(e,'border-radius',radiusOf(e)+'px');
      set(e,'box-shadow','none');
    }
  }
  function boot(){ fix(); [300,900,1800,3000,5000].forEach(function(t){ setTimeout(fix,t); }); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
  document.addEventListener('click',function(){ setTimeout(fix,400); },true);
  document.addEventListener('change',function(){ setTimeout(fix,400); },true);
  try{ new MutationObserver(function(){ fix(); }).observe(document.body,{attributes:true,attributeFilter:['class','data-theme'],subtree:false}); }catch(e){}
  window.addEventListener('pageshow',fix);
  setInterval(fix,1500);
})();
