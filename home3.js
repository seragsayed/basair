(function(){
var HTML=`<div class="v3">
      <div class="v3-hello">
        <h1>السلام عليكم</h1>
        <div class="v3-div"><i></i><s></s><s></s><s></s><i></i></div>
        <div class="v3-tag">نورٌ على نور — صفحة كل يوم</div>
      </div>

      <div class="v3-hero">
        <div class="v3-hp"></div>
        <div class="v3-dpill" id="v3Date">—</div>
        <div class="v3-main">
          <div class="v3-ring">
            <svg width="86" height="86" viewBox="0 0 86 86" aria-hidden="true">
              <circle cx="43" cy="43" r="37" fill="none" stroke="rgba(201,162,94,.20)" stroke-width="5"></circle>
              <circle id="v3Ring" cx="43" cy="43" r="37" fill="none" stroke="#D9B673" stroke-width="5" stroke-linecap="round" stroke-dasharray="232.5" stroke-dashoffset="232.5"></circle>
            </svg>
            <div class="v3-rt"><b id="v3Count">—</b><span>باقي على الأذان</span></div>
          </div>
          <div class="v3-hr">
            <span class="v3-lb">الصلاة القادمة</span>
            <div class="v3-nm" id="homeNextName">—</div>
            <div class="v3-tm" id="homeNextTime">—</div>
            <div class="v3-after" id="homeAfter">—</div>
          </div>
        </div>
        <div class="v3-prow" id="homePrayers"></div>
        <div class="v3-meth" id="v3Meth">طريقة حساب المواقيت: الهيئة المصرية العامة للمساحة</div>
        <button class="v3-hbtn" data-view="prayer" id="v3AllBtn">عرض جميع المواقيت ‹</button>
      </div>

      <div class="v3-rows">
        <div class="v3-card" id="contCard" style="display:none">
          <div class="v3-ch">
            <div class="v3-ci"><div class="v3-ct">متابعة القرآن</div><div class="v3-cs" id="v3ContSub">—</div></div>
            <button class="v3-cb" data-view="quran" aria-label="المصحف">◫</button>
          </div>
          <div class="v3-prog">
            <div class="v3-pbar"><i id="v3Bar"></i></div>
            <div class="v3-pf"><span id="v3Pct">—</span><span class="v3-more" data-view="quran">متابعة ›</span></div>
          </div>
          <div id="contRows" class="v3-hide"></div>
        </div>

        <div class="v3-card">
          <div class="v3-ch">
            <div class="v3-ci"><div class="v3-ct" id="v3AdhTitle">أذكار</div><div class="v3-cs" id="v3AdhSub">عداد وصوت</div></div>
            <button class="v3-cb" data-view="adhkar" aria-label="الأذكار">▶</button>
          </div>
        </div>

        <div class="v3-card">
          <div class="v3-ch">
            <div class="v3-ci"><div class="v3-ct" id="homeNowName">—</div><div class="v3-cs"><span id="homeNowState">متوقف</span> · بث مباشر</div></div>
            <button class="v3-cb" id="homePlayBtn" aria-label="تشغيل أو إيقاف">
              <svg id="homePlayIcon" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5.14v13.72c0 .8.87 1.3 1.56.9l11-6.86a1.05 1.05 0 0 0 0-1.8l-11-6.86A1.05 1.05 0 0 0 8 5.14z"/></svg>
              <svg id="homePauseIcon" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" style="display:none"><path d="M7 5h3.2v14H7zM13.8 5H17v14h-3.2z"/></svg>
            </button>
          </div>
        </div>
      </div>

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
    var txt=ar(p2(h)+":"+p2(m)+":"+p2(s));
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


var hostEl=document.getElementById('view-home');
function reorderHome(){
  try{
    var v3=hostEl && hostEl.querySelector('.v3');
    if(!v3) return;
    var rowsEl=v3.querySelector('.v3-rows');
    if(!rowsEl) return;
    var kids=[].slice.call(hostEl.children);
    for(var i=0;i<kids.length;i++){
      var c=kids[i];
      if(c!==v3){ rowsEl.appendChild(c); }
    }
  }catch(e){}
}
if(hostEl){
  reorderHome();
  try{ new MutationObserver(reorderHome).observe(hostEl,{childList:true}); }catch(e){}
  setTimeout(reorderHome,400); setTimeout(reorderHome,1500); setTimeout(reorderHome,4000);
  setInterval(reorderHome,3000);
}
})();
