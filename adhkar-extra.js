/* أذكار بعد الصلاة + تذكير أذكار الصباح والمساء.
   ملف مستقل: بيضيف قسم «بعد الصلاة» جوه شاشة الأذكار، وبيحفظ عدّاداته لوحده. */
(function(){
"use strict";

var POST = [{"id":"hp1","n":1,"t":"((أَسْتَغْفِرُ اللَّهَ (ثَلاَثَاً) اللَّهُمَّ أَنْتَ السَّلاَمُ، وَمِنْكَ السَّلاَمُ، تَبَارَكْتَ يَا ذَا الْجَلاَلِ وَالْإِكْرَامِ))","src":"مسلم، ١/ ٤١٤، رقم ٥٩١."},{"id":"hp2","n":3,"t":"((لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ [ثلاثاً]، اللَّهُمَّ لاَ مَانِعَ لِمَا أَعْطَيْتَ، وَلاَ مُعْطِيَ لِمَا مَنَعْتَ، وَلاَ يَنْفَعُ ذَا الْجَدِّ مِنْكَ الجَدُّ))","src":"البخاري، ١/ ٢٥٥، برقم ٨٤٤، ومسلم، ١/ ٤١٤، برقم ٥٩٣، وما بين المعقوفين زيادة من البخاري، بر"},{"id":"hp3","n":1,"t":"((لَا إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ، وَلَهُ الْحَمدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. لاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ، لاَ إِلَهَ إِلاَّ اللَّهُ، وَلاَ نَعْبُدُ إِلاَّ إِيَّاهُ, لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ وَلَهُ الثَّنَاءُ الْحَسَنُ، لَا إِلَهَ إِلاَّ اللَّهُ مُخْلِصِينَ لَهُ الدِّينَ وَلَوْ كَرِهَ الكَافِرُونَ))","src":"مسلم، ١/ ٤١٥ برقم ٥٩٤."},{"id":"hp4","n":33,"t":"((سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَاللَّهُ أَكْبَرُ (ثلاثاً وثلاثين) لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ))","src":"مسلم، ١/ ٤١٨، برقم ٥٩٧"},{"id":"hp5","n":1,"t":"بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ {قُلْ هُوَ اللَّهُ أَحَدٌ* اللَّهُ الصَّمَدُ* لَمْ يَلِدْ وَلَمْ يُولَدْ* وَلَمْ يَكُن لَّهُ كُفُواً أَحَدٌ}، بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ {قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ* مِن شَرِّ مَا خَلَقَ* وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ* وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ* وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ}، بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ {قُلْ أَعُوذُ بِرَبِّ النَّاسِ* مَلِكِ النَّاسِ* إِلَهِ النَّاسِ* مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ* الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ* مِنَ الْجِنَّةِ وَالنَّاسِ} بَعْدَ كُلِّ صَلاَةٍ","src":"أبو داود، ٢/ ٨٦، برقم ١٥٢٣، والترمذي، برقم ٢٩٠٣، والنسائي، ٣/ ٦٨، برقم ١٣٣٥"},{"id":"hp6","n":1,"t":"{اللَّهُ لاَ إِلَهَ إِلاَّ هُوَ الْحَيُّ الْقَيُّومُ لاَ تَأْخُذُهُ سِنَةٌ وَلاَ نَوْمٌ لَّهُ مَا فِي السَّمَوَاتِ وَمَا فِي الأَرْضِ مَن ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلاَّ بِإِذْنِهِ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ وَلاَ يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلاَّ بِمَا شَاءَ وَسِعَ كُرْسِيُّهُ السَّمَوَاتِ وَالأَرْضَ وَلاَ يَؤُودُهُ حِفْظُهُمَا وَهُوَ الْعَلِيُّ الْعَظِيمُ} عَقِبَ كلِّ صَلاَةٍ","src":"من قرأها دبر كل صلاة لم يمنعه من دخول الجنة إلا أن يموت. النسائي في عمل اليوم والليلة، برق"},{"id":"hp7","n":10,"t":"((لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ يُحْيِي وَيُمِيتُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ)) عَشْرَ مَرّاتٍ بَعْدَ صَلاةِ الْمَغْرِبِ وَالصُّبْحِ","src":"رواه الترمذي، ٥/ ٥١٥، برقم ٣٤٧٤، وأحمد، ٤/ ٢٢٧، برقم ١٧٩٩٠"},{"id":"hp8","n":1,"t":"((اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْماً نافِعاً، وَرِزْقاً طَيِّباً، وَعَمَلاً مُتَقَبَّلاً)) بَعْدَ السّلامِ مِنْ صَلاَةِ الفَجْرِ","src":"ابن ماجه، برقم ٩٢٥، والنسائي في عمل اليوم والليلة، برقم ١٠٢"},{"id":"p3","n":1,"t":"ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُۥ مَا فِى ٱلسَّمَـٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَـٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ","src":"آية الكرسي — البقرة 255"},{"id":"p11","n":1,"t":"اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ","src":"رواه أبو داود"}];

var AR = "0123456789";
function toAr(v){ return String(v).replace(/[0-9]/g, function(c){ return AR[Number(c)]; }); }
function pad(n){ return (n < 10 ? "0" : "") + n; }
function $(id){ return document.getElementById(id); }
function el(tag, cls, html){
  var d = document.createElement(tag);
  if(cls) d.className = cls;
  if(html != null) d.innerHTML = html;
  return d;
}
function toast(msg){
  var t = $("toast");
  if(!t) return;
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(function(){ t.classList.remove("show"); }, 2600);
}
function notify(title, body){
  try{
    if(window.Notification && Notification.permission === "granted"){
      new Notification(title, {body:body, dir:"rtl", lang:"ar", tag:"qr-adhkar-extra"});
    }
  }catch(e){}
}
function dayKey(d){
  d = d || new Date();
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}
function load(k, dflt){
  try{ var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? dflt : v; }
  catch(e){ return dflt; }
}
function store(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }

/* ---------------- مواقيت (قراءة فقط) ---------------- */
var ORDER = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
var NAMES = {Fajr:"الفجر", Dhuhr:"الظهر", Asr:"العصر", Maghrib:"المغرب", Isha:"العشاء"};
function clean(t){ return String(t || "").trim().split(" ")[0]; }
function mins(hhmm){ var p = clean(hhmm).split(":"); return p.length < 2 ? -1 : Number(p[0]) * 60 + Number(p[1]); }
function timings(){
  var t = load("qr_x_timings", null);
  if(t && t.day === dayKey() && t.t) return t.t;
  var today = dayKey();
  try{
    for(var i = 0; i < localStorage.length; i++){
      var k = localStorage.key(i);
      if(!k || k.indexOf("qr_prayer_" + today) !== 0) continue;
      var v = JSON.parse(localStorage.getItem(k) || "null");
      if(v && v.timings) return v.timings;
    }
  }catch(e){}
  return (t && t.t) || null;
}
/* آخر صلاة عدّت — بيها نعرف نبدأ عدّاد جديد */
function slot(){
  var t = timings(), now = new Date();
  var nowMin = now.getHours() * 60 + now.getMinutes(), last = null;
  if(t){
    for(var i = 0; i < ORDER.length; i++){
      var m = mins(t[ORDER[i]]);
      if(m >= 0 && m <= nowMin) last = ORDER[i];
    }
  }
  return dayKey() + "_" + (last || "before");
}

/* ---------------- حالة القسم ---------------- */
var ST = "qr_x_post";
function postState(){
  var s = load(ST, null);
  var cur = slot();
  if(!s || s.slot !== cur){ s = {slot:cur, counts:{}}; store(ST, s); }
  return s;
}
var postOn = false;

function card(item, counts){
  var c = counts[item.id] || 0;
  var d = el("div", "dhikr" + (c >= item.n ? " done" : ""));
  d.innerHTML = '<p>' + item.t + '</p>' +
    '<div class="dfoot"><div class="cnt">' + (c >= item.n ? "تم ✓" : c + " من " + item.n) + "</div>" +
    '<button class="tap">' + (c >= item.n ? "تم" : "اذكر") + "</button></div>" +
    (item.src ? '<div class="px-src">' + item.src + "</div>" : "");
  d.querySelector(".tap").addEventListener("click", function(){
    var s = postState();
    var cc = Math.min(item.n, (s.counts[item.id] || 0) + 1);
    s.counts[item.id] = cc; store(ST, s);
    d.classList.toggle("done", cc >= item.n);
    d.querySelector(".cnt").textContent = cc >= item.n ? "تم ✓" : cc + " من " + item.n;
    d.querySelector(".tap").textContent = cc >= item.n ? "تم" : "اذكر";
    progress();
    if(cc >= item.n) toast("تم ✓");
  });
  return d;
}

function progress(){
  var s = postState(), done = 0;
  for(var i = 0; i < POST.length; i++) if((s.counts[POST[i].id] || 0) >= POST[i].n) done++;
  var p = $("pxPostProg"), b = $("pxPostBar");
  if(p) p.innerHTML = '<span data-latin="1">'+done+'</span> من <span data-latin="1">'+POST.length+'</span>';
  if(b) b.style.width = Math.round(done / POST.length * 100) + "%";
}

function renderPost(){
  var host = $("pxPostList");
  if(!host) return;
  var s = postState(), frag = document.createDocumentFragment();
  host.innerHTML = "";
  for(var i = 0; i < POST.length; i++) frag.appendChild(card(POST[i], s.counts));
  host.appendChild(frag);
  progress();
}

/* ---------------- الإظهار والإخفاء ---------------- */
function appProgressCard(){
  var list = $("adhkarList");
  return list && list.previousElementSibling ? list.previousElementSibling : null;
}
/* v192: تاب واحد مفعّل دايمًا في صف الأذكار — مستمع واحد في آخر السلسلة بيفرض
   الحالة الصح مهما اشتغل من كود تاني. */
if (!window.__pxSegBound) {
  window.__pxSegBound = 1;
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("#view-adhkar .seg button") : null;
    if (!b) return;
    var per = b.getAttribute("data-period");
    var bs = document.querySelectorAll("#view-adhkar .seg button");
    for (var i = 0; i < bs.length; i++) bs[i].classList.toggle("on", bs[i] === b);
    if (per && per !== "post") { try { adhPeriod = per; } catch (err) { } }
  }, false);
}

var postHid = [];
function hideStrayCards(on){
  var v = $("view-adhkar"); if(!v) return;
  if(on){
    postHid = [];
    var cards = v.querySelectorAll(".card.p26-hide");
    for(var i=0;i<cards.length;i++){
      if(cards[i].style.display !== "none"){ cards[i].style.display = "none"; postHid.push(cards[i]); }
    }
  } else {
    for(var j=0;j<postHid.length;j++) postHid[j].style.display = "";
    postHid = [];
  }
}
function setPost(on){
  postOn = !!on;
  var list = $("adhkarList"), pc = appProgressCard(), mine = $("pxPostWrap");
  hideStrayCards(on);
  if(list) list.style.display = on ? "none" : "";
  if(pc) pc.style.display = on ? "none" : "";
  if(mine) mine.style.display = on ? "" : "none";
  var chip = $("adhkarChip");
  if(chip) chip.textContent = on ? "بعد الصلاة" : "الصباح والمساء";
  /* v192: تاب واحد بس مفعّل. قبل كده كان بيفعّل «الصباح» و«المساء» مع بعض
     لأن الشرط كان "أي تاب مش post" — فبقى بيفعّل تاب الفترة الحالية بس. */
  var cur = (typeof adhPeriod === "string" && adhPeriod) ? adhPeriod : "morning";
  var btns = document.querySelectorAll("#view-adhkar .seg button");
  for(var i = 0; i < btns.length; i++){
    var per = btns[i].getAttribute("data-period");
    btns[i].classList.toggle("on", on ? per === "post" : per === cur);
  }
  var rem = $("pxRemCard");
  if(rem) rem.style.display = on ? "none" : "";
  if(on) renderPost();
}

/* فتح قسم بعد الصلاة من أي مكان (بعد ما الصلاة تدخل) */
function openPost(prayerName){
  var vs = document.querySelectorAll(".view");
  for(var i = 0; i < vs.length; i++) vs[i].classList.toggle("active", vs[i].id === "view-adhkar");
  document.body.classList.add("paper");
  try{ window.scrollTo(0, 0); }catch(e){}
  setPost(true);
  if(prayerName) toast("أذكار بعد صلاة " + prayerName);
}

/* ---------------- التذكير بوقت الصباح والمساء ---------------- */
var RK = "qr_x_adhrem";
function remSettings(){
  var s = load(RK, null);
  if(!s) s = {on:true, morning:"06:30", evening:"18:00", fired:{}};
  if(!s.fired) s.fired = {};
  return s;
}
function arTime(v){
  var m = /^(\d{1,2}):(\d{2})$/.exec(String(v||"").trim());
  if(!m) return "";
  var h = Number(m[1]), mi = m[2];
  if(window.QR12 && QR12.hm) return QR12.hm(h, mi);
  return (h<10?"0":"") + h + ":" + mi;
}
function remCss(){
  if($("pxRemCss")) return;
  var st = el("style"); st.id = "pxRemCss";
  st.textContent = [
    ".px-rem-t{position:relative;display:inline-flex;align-items:center;justify-content:center;",
    "  min-width:96px;height:38px;padding:0 12px;border:1px solid var(--line);border-radius:12px;",
    "  background:var(--fieldbg);cursor:pointer}",
    ".px-rem-t b{font-size:13px;color:var(--gold-soft);font-weight:600;white-space:nowrap;pointer-events:none}",
    ".px-rem-t input[type=time]{position:absolute;inset:0;width:100%;height:100%;opacity:0;border:0;cursor:pointer}"
  ].join("\n");
  document.head.appendChild(st);
}
function buildReminder(){
  remCss();
  var view = $("view-adhkar");
  if(!view || $("pxRemCard")) return;
  var s = remSettings();
  var box = el("div", "card px-rem");
  box.id = "pxRemCard";
  box.innerHTML =
    '<div class="shead"><div class="stitle">تذكير أذكار الصباح والمساء</div><div class="smeta" id="pxRemState">—</div></div>' +
    '<div class="srow2"><label for="pxRemM">وقت أذكار الصباح</label>' +
      '<span class="px-rem-t"><b id="pxRemMT"></b><input type="time" id="pxRemM" value="' + s.morning + '"></span></div>' +
    '<div class="srow2"><label for="pxRemE">وقت أذكار المساء</label>' +
      '<span class="px-rem-t"><b id="pxRemET"></b><input type="time" id="pxRemE" value="' + s.evening + '"></span></div>' +
    '<div class="srow2"><label for="pxRemSw">تنبيه في هذا الوقت</label><button class="sw" id="pxRemSw" aria-label="تشغيل التنبيه"><i></i></button></div>' +
    '<div class="px-rem-note">التنبيه يعمل والتطبيق مفتوح. إن أغلقته لن يصلك.</div>';
  view.appendChild(box);

  var sw = $("pxRemSw");
  function paint(){
    var st = remSettings();
    sw.classList.toggle("on", !!st.on);
    var s2 = $("pxRemState");
    if(s2) s2.textContent = st.on ? "مفعّل" : "مُعطَّل";
    var mt = $("pxRemMT"), et = $("pxRemET");
    if(mt) mt.textContent = arTime(st.morning);
    if(et) et.textContent = arTime(st.evening);
  }
  paint();
  sw.addEventListener("click", function(){
    var st = remSettings(); st.on = !st.on; store(RK, st); paint();
    toast(st.on ? "التذكير مفعّل" : "التذكير مُعطَّل");
  });
  $("pxRemM").addEventListener("change", function(){
    var st = remSettings(); st.morning = this.value || "06:30"; store(RK, st);
    paint(); toast("وقت الصباح: " + arTime(st.morning));
  });
  $("pxRemE").addEventListener("change", function(){
    var st = remSettings(); st.evening = this.value || "18:00"; store(RK, st);
    paint(); toast("وقت المساء: " + arTime(st.evening));
  });
}
function checkReminder(){
  var s = remSettings();
  if(!s.on) return;
  var now = new Date(), hm = pad(now.getHours()) + ":" + pad(now.getMinutes());
  var today = dayKey();
  [["morning", "أذكار الصباح"], ["evening", "أذكار المساء"]].forEach(function(pair){
    if(s[pair[0]] !== hm) return;
    var tag = today + "_" + pair[0];
    if(s.fired[tag]) return;
    s.fired[tag] = 1;
    /* ننضّف القديم */
    for(var k in s.fired) if(k.indexOf(today) !== 0) delete s.fired[k];
    store(RK, s);
    toast("وقت " + pair[1]);
    notify("وقت " + pair[1], "خُذ خمس دقائق لتقرأ فيها " + pair[1]);
  });
}

/* ---------------- ستايل ---------------- */
function css(){
  if($("pxAdhCss")) return;
  var s = el("style"); s.id = "pxAdhCss";
  s.textContent = [
    ".px-track{height:6px;border-radius:99px;background:rgba(255,255,255,.07);overflow:hidden}",
    "body.paper .px-track{background:#e9dfc9}",
    ".px-src{font-size:10.5px;color:var(--muted2);margin-top:8px;padding-top:8px;border-top:1px solid var(--line2)}",
    "body.paper .px-src{color:#9aa79f;border-top-color:#efe7d6}",
    ".px-rem-note{font-size:11px;color:var(--muted2);line-height:1.8;margin-top:8px}",
    "body.paper .px-rem-note{color:#9aa79f}",
    ".px-rem input[type=time]{background:var(--fieldbg);border:1px solid var(--line);color:var(--text);",
    "  border-radius:10px;padding:8px 10px;font:inherit;font-size:12.5px;min-width:112px}",
    "body.paper .px-rem input[type=time]{background:#fff;border-color:#e3d9c3;color:#14332a}",
    "body.paper .px-rem .srow2{border-bottom-color:#efe7d6}",
    "body.paper .px-rem .stitle{color:#14332a}",
    "body.paper .px-rem .smeta{color:#7d8a82}",
    "body.paper .px-rem .sw{background:#efe7d6;border-color:#e0d5bd}",
    "body.paper .px-rem .sw i{background:#fff;box-shadow:0 1px 3px rgba(20,51,42,.25)}",
    "body.paper .px-rem .sw.on{background:#1c5c46;border-color:#1c5c46}",
    "body.paper .px-rem .sw.on i{background:#f7f3e8}",
    ".px-post-hd{font-size:11.5px;color:var(--muted2);line-height:1.9;margin:2px 2px 12px}"
  ].join("\n");
  document.head.appendChild(s);
}

/* ---------------- بناء القسم ---------------- */
function build(){
  css();
  var view = $("view-adhkar");
  if(!view || $("pxPostWrap")) return;
  var seg = view.querySelector(".seg");
  var list = $("adhkarList");
  if(!seg || !list) return;

  /* زرار ثالث في شريط التبديل */
  var b = el("button");
  b.setAttribute("data-period", "post");
  b.textContent = "بعد الصلاة";
  b.addEventListener("click", function(){ setPost(true); });
  seg.appendChild(b);

  /* قسم العدّادات */
  var wrap = el("div");
  wrap.id = "pxPostWrap";
  wrap.style.display = "none";
  wrap.innerHTML =
    '<div class="card">' +
      '<div class="shead"><div class="stitle">انتهيت <span id="pxPostProg">0 من 0</span></div>' +
      '<button class="chip" id="pxPostReset">تصفير</button></div>' +
      '<div class="px-track">' +
        '<div id="pxPostBar" style="height:100%;width:0;background:var(--gold);transition:width .3s"></div>' +
      '</div>' +
    '</div>' +
    '<div class="px-post-hd">هذه الأذكار تُقال بعد كل صلاة، ويبدأ العدّاد من جديد مع كل صلاة.</div>' +
    '<div id="pxPostList"></div>';
  list.parentNode.insertBefore(wrap, list.nextSibling);

  $("pxPostReset").addEventListener("click", function(){
    var s = postState(); s.counts = {}; store(ST, s); renderPost(); toast("تم التصفير");
  });

  /* الرجوع للصباح/المساء يخفي القسم */
  seg.addEventListener("click", function(e){
    var t = e.target;
    if(t && t.getAttribute && t.getAttribute("data-period") && t.getAttribute("data-period") !== "post") setPost(false);
  });

  buildReminder();

  /* يظهر بعد كل صلاة لو المستخدم شغّل الخيار */
  document.addEventListener("qr:prayer-time", function(e){
    var s = load("qr_x_post_auto", {on:true});
    if(!s || !s.on) return;
    if(document.visibilityState !== "visible") return;
    openPost(e && e.detail ? e.detail.name : "");
  });

  /* زرار تشغيل/إيقاف الظهور التلقائي */
  var box = el("div", "card px-rem");
  box.innerHTML =
    '<div class="srow2"><label for="pxAutoSw">أذكار بعد الصلاة تظهر تلقائيًا بعد كل صلاة</label>' +
    '<button class="sw on" id="pxAutoSw" aria-label="ظهور تلقائي بعد الصلاة"><i></i></button></div>';
  view.appendChild(box);
  var sw = $("pxAutoSw");
  var st0 = load("qr_x_post_auto", {on:true});
  sw.classList.toggle("on", !!st0.on);
  sw.addEventListener("click", function(){
    var st = load("qr_x_post_auto", {on:true});
    st.on = !st.on; store("qr_x_post_auto", st);
    sw.classList.toggle("on", !!st.on);
    toast(st.on ? "سيظهر بعد كل صلاة" : "لن يظهر من تلقاء نفسه");
  });

  setInterval(checkReminder, 20000);
}

if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
else build();
})();
