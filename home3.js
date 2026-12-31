
(function(){
var HTML=`<div class="v3">
<div class="sky" id="v3Sky"></div>
<div class="hello"><h1 id="v3Hello">السلام عليكم</h1></div>
<div class="rule"></div>
<div class="hero">
<div class="hrow">
<div class="hl"><div class="k">الصلاة القادمة</div><div class="n" id="homeNextName">—</div><div class="t" id="homeNextTime">—</div></div>
<div class="hr"><div class="l" id="v3Date">—</div><div class="b" id="v3Count">—</div><div class="s" id="v3Meth">—</div></div>
</div>
<div class="prow" id="homePrayers"></div>
</div>
<div class="v3-rows">
<div class="v3-card" id="contCard" style="display:none">
<div class="v3-ch"><div class="v3-ci"><div class="v3-ct">متابعة القرآن</div><div class="v3-cs" id="v3ContSub">—</div></div><button class="v3-cb" data-view="quran" aria-label="المصحف">&#9654;</button></div>
<div class="v3-prog"><div class="v3-pbar"><i id="v3Bar"></i></div><div class="v3-pf"><span id="v3Pct">—</span><span class="v3-more" data-view="quran">متابعة &#8250;</span></div></div>
<div id="contRows" class="v3-hide"></div>
</div>
<div class="v3-card"><div class="v3-ch"><div class="v3-ci"><div class="v3-ct" id="v3AdhTitle">أذكار</div><div class="v3-cs" id="v3AdhSub">عداد وصوت</div></div><button class="v3-cb" data-view="adhkar" aria-label="الأذكار">&#9654;</button></div></div>
<div class="v3-card"><div class="v3-ch"><div class="v3-ci"><div class="v3-ct" id="homeNowName">—</div><div class="v3-cs"><span id="homeNowState">متوقف</span> · بث مباشر</div></div><button class="v3-cb" id="homePlayBtn" aria-label="تشغيل"><svg id="homePlayIcon" viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M8 5.14v13.72c0 .8.87 1.3 1.56.9l11-6.86a1.05 1.05 0 0 0 0-1.8l-11-6.86A1.05 1.05 0 0 0 8 5.14z"/></svg><svg id="homePauseIcon" viewBox="0 0 24 24" width="13" height="13" fill="currentColor" style="display:none"><path d="M7 5h3.2v14H7zM13.8 5H17v14h-3.2z"/></svg></button></div></div>
</div>
<span id="homeAfter" class="v3-hide">—</span>
<div class="v3-hide"><div id="homeRecent"></div><div id="homeFavs"></div></div>
</div>`;
var host=document.getElementById('view-home');
if(host){ host.innerHTML=HTML; }

  var AR="٠١٢٣٤٥٦٧٨٩";
  function ar(s){ return String(s).replace(/[0-9]/g,function(d){return AR[+d];}); }
  function $(id){ return document.getElementById(id); }
  var WD=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
  var GM=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];

  function cacheTimings(){
    try{
      for(var i=0;i<localStorage.length;i++){
        var k=localStorage.key(i);
        if(k && k.indexOf("qr_prayer_")===0){
          var v=JSON.parse(localStorage.getItem(k));
          if(v && v.timings) return v;
        }
      }
    }catch(e){}
    return null;
  }

  function setDate(){
    var d=new Date(), hj=$("hijri"), out;
    out = WD[d.getDay()] + " " + ar(d.getDate()) + " " + GM[d.getMonth()];
    if(hj && hj.textContent && hj.textContent!=="—") out += " · " + hj.textContent;
    var el=$("v3Date"); if(el && el.textContent!==out) el.textContent=out;
  }

  function setPlace(){
    var p=$("prayerPlace"), el=$("v3Place");
    if(!el) return;
    var t=(p && p.textContent && p.textContent!=="—") ? p.textContent : "";
    if(t && el.textContent!==t) el.textContent=t;
  }

  function setMethod(){
    var ms=$("methodSel"), el=$("v3Meth");
    if(!ms || !el || !ms.options || !ms.selectedIndex && ms.selectedIndex!==0) return;
    var o=ms.options[ms.selectedIndex];
    if(!o) return;
    var t="طريقة حساب المواقيت: " + o.text;
    if(el.textContent!==t) el.textContent=t;
  }

  var lastT=0;
  function tickRing(){
    var now=new Date();
    if(now-lastT<500) return; lastT=now;
    var c=cacheTimings();
    if(!c || !window.QRTimes || !window.QRTimes.at) return;
    var t=c.timings, keys=Object.keys(t), best=null, bestAt=null, prevAt=null, all=[];
    for(var i=0;i<keys.length;i++){
      var at=null;
      try{ at=window.QRTimes.at(t,keys[i],now); }catch(e){ at=null; }
      if(at) all.push({k:keys[i],at:at});
    }
    all.sort(function(a,b){ return a.at-b.at; });
    for(var j=0;j<all.length;j++){ if(all[j].at>now){ best=all[j]; prevAt = j>0?all[j-1].at:null; break; } }
    if(!best){ best=all[0]; }
    if(!best) return;
    var left=Math.max(0,best.at-now);
    var h=Math.floor(left/3600000), m=Math.floor(left%3600000/60000), s=Math.floor(left%60000/1000);
    var p2=function(n){ return (n<10?"0":"")+n; };
    var txt="باقي "+ar(p2(h)+":"+p2(m)+":"+p2(s))+" على الأذان";
    var cnt=$("v3Count"); if(cnt && cnt.textContent!==txt) cnt.textContent=txt;
    var ring=$("v3Ring");
    if(ring){
      var total = prevAt ? (best.at-prevAt) : (6*3600000);
      var frac = total>0 ? Math.min(1,Math.max(0,left/total)) : 1;
      ring.setAttribute("stroke-dashoffset", String((232.5*(1-frac)).toFixed(1)));
    }
  }

  function setQuran(){
    var st=null;
    try{ st=JSON.parse(localStorage.getItem("qr_v2")||"null"); }catch(e){}
    var page = st && st.quran && Number(st.quran.page) || 0;
    var sub=$("v3ContSub"), bar=$("v3Bar"), pct=$("v3Pct");
    if(!page){ return; }
    var rows=$("contRows"), line="";
    if(rows){
      var b=rows.querySelector(".dt b"), sp=rows.querySelector(".dt span");
      if(b){
        line=(b.textContent||"").trim();
        if(sp){
          var first=(sp.textContent||"").split("·")[0].trim();
          if(first) line += " · " + first;
        }
      }
    }
    if(sub){
      var t = line || ("صفحة " + ar(page));
      if(sub.textContent!==t) sub.textContent=t;
    }
    var p=Math.max(1,Math.round(page/604*100));
    if(bar) bar.style.width=p+"%";
    if(pct){ var q=ar(p)+"٪ من المصحف"; if(pct.textContent!==q) pct.textContent=q; }
  }

  function setAdhkar(){
    var h=new Date().getHours();
    var morning = h>=4 && h<15;
    var t=$("v3AdhTitle"), s=$("v3AdhSub");
    var tt = morning ? "أذكار الصباح" : "أذكار المساء";
    if(t && t.textContent!==tt) t.textContent=tt;
    if(s && s.textContent!=="عداد وصوت") s.textContent="عداد وصوت";
  }

  function run(){ setPlace(); setDate(); setMethod(); tickRing(); setQuran(); setAdhkar(); }
  var n=0;
  var iv=setInterval(function(){ run(); if(++n>8) clearInterval(iv); },700);
  setInterval(function(){ setPlace(); setDate(); tickRing(); setQuran(); setAdhkar(); },1000);
  document.addEventListener("DOMContentLoaded",run);
  setTimeout(run,1200);

var SKY={night:["#04060F","#1C2350","#3A3560"],dawn:["#2A2145","#A85A55","#F6C98A"],day:["#EAF1F7","#FBF8F1"],sunset:["#2A1030","#B23E28","#F2A45C"],isha:["#02030A","#0D1230"]};
function lum(hex){var r=parseInt(hex.substr(1,2),16)/255,g=parseInt(hex.substr(3,2),16)/255,b=parseInt(hex.substr(5,2),16)/255;return 0.2126*r+0.7152*g+0.0722*b;}
function atFor(t,re,now){var ks=Object.keys(t);for(var i=0;i<ks.length;i++){if(re.test(ks[i])){try{return window.QRTimes.at(t,ks[i],now);}catch(e){return null;}}}return null;}
function setSky(){
  var el=document.getElementById("v3Sky"); if(!el) return;
  var key="day", c=cacheTimings();
  if(c && window.QRTimes && window.QRTimes.at){
    var now=new Date(), t=c.timings;
    var f=atFor(t,/fajr/i,now), s=atFor(t,/sunrise/i,now), a=atFor(t,/asr/i,now), i2=atFor(t,/isha/i,now);
    if(f&&s&&a&&i2){
      if(now<f) key="night";
      else if(now<s) key="dawn";
      else if(now<a) key="day";
      else if(now<i2) key="sunset";
      else key="isha";
    }
  }
  var cols=SKY[key]||SKY.day;
  var bg="linear-gradient(180deg,"+cols.join(",")+")";
  if(el.dataset.k!==key){ el.dataset.k=key; el.style.background=bg; }
  var avg=cols.reduce(function(a2,c2){return a2+lum(c2);},0)/cols.length;
  var h=document.getElementById("v3Hello");
  if(h){ var col = avg<0.45 ? "#F7EFE1" : "#1C1A17"; if(h.style.color!==col) h.style.color=col; }
}

window.__sky=setSky; setSky(); setTimeout(setSky,1200); setTimeout(setSky,3000); setInterval(setSky,3000);

var hostEl=document.getElementById('view-home');
function reorderHome(){
  try{
    var v3=hostEl && hostEl.querySelector('.v3');
    if(!v3) return;
    var rowsEl=v3.querySelector('.v3-rows');
    if(!rowsEl) return;
    var kids=[].slice.call(hostEl.children);
    for(var i=0;i<kids.length;i++){ if(kids[i]!==v3){ rowsEl.appendChild(kids[i]); } }
  }catch(e){}
}

if(hostEl){
  reorderHome();
  try{ new MutationObserver(reorderHome).observe(hostEl,{childList:true}); }catch(e){}
  setTimeout(reorderHome,400); setTimeout(reorderHome,1500); setTimeout(reorderHome,4000);
  setInterval(reorderHome,3000);
}

function mtApply(t){
  document.documentElement.setAttribute('data-mt',t);
  var l=document.getElementById('mtCss');
  if(l){ var want='./bundle-'+t+'.css?v=1'; if(l.getAttribute('href')!==want) l.setAttribute('href',want); }
  try{ localStorage.setItem('mt_theme',t); }catch(e){}
  var box=document.getElementById('mtSwitchBox');
  if(box){ [].forEach.call(box.querySelectorAll('button[data-mt]'),function(b){ b.classList.toggle('on', b.getAttribute('data-mt')===t); }); }
}
window.__mt=mtApply;
function mtBuild(){
  var v=document.getElementById('view-more');
  if(!v||document.getElementById('mtSwitchBox')) return;
  var d=document.createElement('div'); d.className='mt-switch'; d.id='mtSwitchBox';
  d.innerHTML='<div class="mt-lbl">الشكل</div><button type="button" data-mt="teal">تيل + فيروزي</button><button type="button" data-mt="fajr">الفجر</button>';
  v.insertBefore(d, v.firstChild);
  [].forEach.call(d.querySelectorAll('button[data-mt]'),function(b){ b.addEventListener('click',function(){ mtApply(b.getAttribute('data-mt')); }); });
  mtApply(document.documentElement.getAttribute('data-mt')||'teal');
}
mtBuild(); setTimeout(mtBuild,1500); setInterval(mtBuild,4000);
})();
