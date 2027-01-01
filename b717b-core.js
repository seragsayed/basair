/* b717b-core — اللازم لأول فتح؛ مُستخرج من b717b.js (v817) بلا تغيير */



window.AX_RECITERS = [
{id:"basit", name:"عبد الباسط عبد الصمد", server:"https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/", img:"img/reciters/basit.jpg", riwaya:"حفص عن عاصم", surahs:114},
{id:"husary", name:"محمود خليل الحصري", server:"https://cdn.mp3quran.net/audio/mahmoud-husary/r1/", img:"img/reciters/husary.jpg", riwaya:"حفص عن عاصم", surahs:114},
{id:"minshawi", name:"محمد صديق المنشاوي", server:"https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/", img:"img/reciters/minshawi.jpg", riwaya:"حفص عن عاصم", surahs:114},
{id:"afasy", name:"مشاري العفاسي", server:"https://cdn.mp3quran.net/audio/mishary-alafasy/r1/", img:"img/reciters/afasy.jpg", riwaya:"حفص عن عاصم", surahs:114},
{id:"maher", name:"ماهر المعيقلي", server:"https://cdn.mp3quran.net/audio/maher-muaiqly/r1/", img:"img/reciters/maher.jpg", riwaya:"حفص عن عاصم", surahs:114},
{id:"sudais", name:"عبد الرحمن السديس", server:"https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/", img:"img/reciters/sudais.jpg", riwaya:"حفص عن عاصم", surahs:114},
{id:"shuraim", name:"سعود الشريم", server:"https://cdn.mp3quran.net/audio/saud-shuraim/r1/", img:"img/reciters/shuraim.jpg", riwaya:"حفص عن عاصم", surahs:114},
{id:"alijaber", name:"علي جابر", server:"https://cdn.mp3quran.net/audio/ali-jaber/r1/", img:"img/reciters/alijaber.jpg", riwaya:"حفص عن عاصم", surahs:114},
{id:"ayyub", name:"محمد أيوب", server:"https://cdn.mp3quran.net/audio/muhammad-ayyub/r1/", img:"img/reciters/ayyub.jpg", riwaya:"حفص عن عاصم", surahs:114},
{id:"saadghamdi", name:"سعد الغامدي", server:"https://cdn.mp3quran.net/audio/saad-ghamdi/r1/", img:"img/reciters/saadghamdi.jpg", riwaya:"حفص عن عاصم", surahs:114},
{id:"ajmi", name:"أحمد بن علي العجمي", server:"https://cdn.mp3quran.net/audio/ahmad-ajmi/r1/", img:"img/reciters/ajmi.jpg", riwaya:"حفص عن عاصم", surahs:114},
{id:"yaserdosari", name:"ياسر الدوسري", server:"https://cdn.mp3quran.net/audio/yasser-dosari/r1/", img:"img/reciters/yaserdosari.jpg", riwaya:"حفص عن عاصم", surahs:114},
{id:"shatri", name:"أبو بكر الشاطري", server:"https://cdn.mp3quran.net/audio/abubakr-shatri/r1/", img:"img/reciters/shatri.jpg", riwaya:"حفص عن عاصم", surahs:114},
{id:"banna", name:"محمود علي البنا", server:"https://cdn.mp3quran.net/audio/mahmoud-banna/r1/", img:"img/reciters/banna.jpg", riwaya:"حفص عن عاصم", surahs:114},
{id:"mustafaisamil", name:"مصطفى إسماعيل", server:"https://cdn.mp3quran.net/audio/mustafa-ismail/r1/", img:"img/reciters/mustafaisamil.jpg", riwaya:"حفص عن عاصم", surahs:114},
{id:"tablawi", name:"محمد الطبلاوي", server:"https://cdn.mp3quran.net/audio/muhammad-tablawi/r1/", img:"img/reciters/tablawi.jpg", riwaya:"حفص عن عاصم", surahs:114},
{id:"refaat", name:"محمد رفعت", server:"https://cdn.mp3quran.net/audio/muhammad-refaat/r1/", riwaya:"حفص عن عاصم", surahs:31, rare:true, note:"تسجيلات قديمة · 31 سورة متاحة"},
{id:"abdullahkamel", name:"عبدالله كامل", server:"https://cdn.mp3quran.net/audio/abdullah-kamel/r1/", riwaya:"حفص عن عاصم", surahs:114, rare:true, note:"تسجيلات قديمة · المصحف كامل"},
];

window.AX_AYAH = [
{id:"ar.alafasy", name:"مشاري العفاسي", bitrate:128},
{id:"ar.husary", name:"محمود خليل الحصري", bitrate:128},
{id:"ar.minshawi", name:"محمد صديق المنشاوي", bitrate:128},
{id:"ar.mahermuaiqly", name:"ماهر المعيقلي", bitrate:128},
{id:"ar.abdulbasitmurattal", name:"عبد الباسط عبد الصمد", bitrate:64},
{id:"ar.abdurrahmaansudais", name:"عبد الرحمن السديس", bitrate:64},
{id:"ar.shaatree", name:"أبو بكر الشاطري", bitrate:128},
{id:"ar.muhammadayyoub", name:"محمد أيوب", bitrate:128},
{id:"ar.saoodshuraym", name:"سعود الشريم", bitrate:64},
{id:"ar.hudhaify", name:"علي الحذيفي", bitrate:128},
{id:"ar.ahmedajamy", name:"أحمد بن علي العجمي", bitrate:128},
{id:"ar.hanirifai", name:"هاني الرفاعي", bitrate:64},
];




(function(){
"use strict";
var PRAYERS = [
{key:"Fajr", name:"الفجر"},
{key:"Dhuhr", name:"الظهر"},
{key:"Asr", name:"العصر"},
{key:"Maghrib", name:"المغرب"},
{key:"Isha", name:"العشاء"}
];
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
new Notification(title, {body:body, dir:"rtl", lang:"ar", tag:"qr-prayer-extra"});
}
}catch(e){}
}

function clean(t){ return String(t || "").trim().split(" ")[0]; }
function mins(hhmm){
var p = clean(hhmm).split(":");
if(p.length < 2) return -1;
var h = Number(p[0]), m = Number(p[1]);
if(isNaN(h) || isNaN(m)) return -1;
return h * 60 + m;
}
function dayKey(d){
d = d || new Date();
return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}

function timingsFromDom(){
var rows = document.querySelectorAll("#plist .pitem");
if(!rows || rows.length < 5) return null;
var t = {}, i;
for(i = 0; i < PRAYERS.length && i < rows.length; i++){
var tt = rows[i].querySelector(".t");
if(!tt) return null;
var m = /(\d{1,2}):(\d{2})\s*(ص|م)/.exec(tt.textContent || "");
if(!m) return null;
var h = Number(m[1]) % 12;
if(m[3] === "م") h += 12;
t[PRAYERS[i].key] = pad(h) + ":" + m[2];
}
return t.Fajr ? t : null;
}

function timingsFromCache(){
var today = dayKey(), best = null;
try{
for(var i = 0; i < localStorage.length; i++){
var k = localStorage.key(i);
if(!k || k.indexOf("qr_prayer_") !== 0) continue;
var v = null;
try{ v = JSON.parse(localStorage.getItem(k) || "null"); }catch(e){ continue; }
if(!v || !v.timings) continue;
if(k.indexOf("qr_prayer_" + today) === 0){ best = v.timings; break; }
}
}catch(e){}
return best;
}
function readTimings(){

if(window.QRTimes && window.QRTimes.today && window.QRTimes.today.timings) return window.QRTimes.today.timings;
try{
var mine = JSON.parse(localStorage.getItem("qr_x_timings") || "null");
if(mine && mine.day === dayKey() && mine.t) return mine.t;
}catch(e){}
return null;
}

function nextTarget(t, now){
var i, m, d;
for(i = 0; i < PRAYERS.length; i++){
m = mins(t[PRAYERS[i].key]);
if(m < 0) continue;
d = (window.QRTimes && window.QRTimes.at) ? window.QRTimes.at(t, PRAYERS[i].key, now)
: new Date(now.getFullYear(), now.getMonth(), now.getDate(), Math.floor(m / 60), m % 60, 0, 0);
if(d.getTime() > now.getTime()) return {key:PRAYERS[i].key, name:PRAYERS[i].name, at:d, time:clean(t[PRAYERS[i].key])};
}

m = mins(t.Fajr);
d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, Math.floor(m / 60), m % 60, 0, 0);
return {key:"Fajr", name:PRAYERS[0].name, at:d, time:clean(t.Fajr)};
}

var cdEl = null, cdName = null, cdTime = null, cdAfter = null;
function buildCountdown(){
var strip = document.querySelector("#view-home .v2-strip");
if(!strip || $("pxCd")) return;
var box = el("div", "px-cd");
box.id = "pxCd";
box.innerHTML =
'<div class="px-cd-l"><span class="px-cd-lb">المتبقي على</span>' +
'<b class="px-cd-name" id="pxCdName">—</b></div>' +
'<div class="px-cd-t" id="pxCdTime" dir="ltr">--:--:--</div>';
strip.appendChild(box);
cdEl = box; cdName = $("pxCdName"); cdTime = $("pxCdTime");
}
function renderCountdown(){
if(!cdEl) return;
var t = readTimings();
if(!t){
cdName.textContent = "—";
cdTime.textContent = "--:--:--";
return;
}
var now = new Date();
var nx = nextTarget(t, now);
var left = Math.max(0, Math.floor((nx.at.getTime() - now.getTime()) / 1000));
var h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60), s = left % 60;
cdTime.textContent = pad(h) + ":" + pad(m) + ":" + pad(s);
cdName.textContent = nx.name;
cdEl.classList.toggle("px-soon", left > 0 && left <= 600);

for(var i = 0; i < PRAYERS.length; i++){
var p = PRAYERS[i], mm = mins(t[p.key]);
if(mm < 0) continue;
var at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), Math.floor(mm / 60), mm % 60, 0, 0);
var delta = now.getTime() - at.getTime();
if(delta < 0 || delta > 60000) continue;
var tag = dayKey() + "_" + p.key;
var done = null;
try{ done = localStorage.getItem("qr_x_prayer_ann"); }catch(e){}
if(done === tag) continue;
try{ localStorage.setItem("qr_x_prayer_ann", tag); }catch(e){}
toast("حان وقت صلاة " + p.name + " — " + arClock(t[p.key]));
notify("حان وقت صلاة " + p.name, arClock(clean(t[p.key])));
document.dispatchEvent(new CustomEvent("qr:prayer-time", {detail:{key:p.key, name:p.name}}));
}
}
function arDays(n){
if(n === 1) return "يوم";
if(n === 2) return "يومين";
if(n >= 3 && n <= 10) return n + " أيام";
return n + " يومًا";
}
function arClock(hhmm){
var p = clean(hhmm).split(":");
if(p.length < 2) return "—";
var h = Number(p[0]), m = p[1];
if(window.QR12 && QR12.hm) return QR12.hm(h, m);
return ("0" + h).slice(-2) + ":" + m;
}

var HM = ["محرم","صفر","ربيع الأول","ربيع الآخر","جمادى الأولى","جمادى الآخرة",
"رجب","شعبان","رمضان","شوال","ذو القعدة","ذو الحجة"];
var WD = ["السبت","الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة"];
var WD_S = ["س","ح","ن","ث","ر","خ","ج"];
var HF = null, HIJ_OK = false;
try{
HF = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {day:"numeric", month:"numeric", year:"numeric"});
HIJ_OK = HF.resolvedOptions().calendar === "islamic-umalqura";
}catch(e){ HIJ_OK = false; }
if(!HIJ_OK){
try{
HF = new Intl.DateTimeFormat("en-u-ca-islamic", {day:"numeric", month:"numeric", year:"numeric"});
HIJ_OK = HF.resolvedOptions().calendar === "islamic";
}catch(e){ HIJ_OK = false; }
}
function addD(d, n){ return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12, 0, 0, 0); }
function hparts(d){
var o = {day:1, month:1, year:1}, p;
try{ p = HF.formatToParts(d); }catch(e){ return o; }
for(var i = 0; i < p.length; i++){
if(p[i].type === "day") o.day = Number(p[i].value);
else if(p[i].type === "month") o.month = Number(p[i].value);
else if(p[i].type === "year") o.year = Number(p[i].value);
}
return o;
}
function monthStart(d){
var h = hparts(d);
d = addD(d, 1 - h.day);
var guard = 0;
while(hparts(d).day !== 1 && guard++ < 5) d = addD(d, -1);
return d;
}
function nextMonthStart(s){ return monthStart(addD(s, 30)); }
function prevMonthStart(s){ return monthStart(addD(s, -1)); }
function monthLen(s){ return Math.round((nextMonthStart(s) - s) / 86400000); }
var monthIndex = null;
function buildIndex(){
if(monthIndex) return monthIndex;
var today = monthStart(new Date());
var arr = [], s = today, i;
for(i = 0; i < 18; i++){ arr.push(s); s = nextMonthStart(s); }
s = prevMonthStart(today);
for(i = 0; i < 4; i++){ arr.unshift(s); s = prevMonthStart(s); }
monthIndex = arr;
return arr;
}
function startFor(year, month){
var arr = buildIndex();
for(var i = 0; i < arr.length; i++){
var h = hparts(arr[i]);
if(h.year === year && h.month === month) return arr[i];
}
return null;
}
var EVENTS = [
{m:1, d:1, name:"رأس السنة الهجرية"},
{m:1, d:10, name:"عاشوراء"},
{m:3, d:12, name:"المولد النبوي"},
{m:9, d:1, name:"شهر رمضان"},
{m:10, d:1, name:"عيد الفطر"},
{m:12, d:9, name:"يوم عرفة"},
{m:12, d:10, name:"عيد الأضحى"}
];
function eventsAhead(){
var today = new Date();
var t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0, 0);
var h = hparts(today), out = [];
for(var y = h.year; y <= h.year + 2; y++){
for(var i = 0; i < EVENTS.length; i++){
var ev = EVENTS[i], s = startFor(y, ev.m);
if(!s) continue;
var at = addD(s, ev.d - 1);
var days = Math.round((new Date(at.getFullYear(), at.getMonth(), at.getDate()) - t0) / 86400000);
if(days < 0) continue;
out.push({name:ev.name, at:at, days:days, hd:ev.d, hm:ev.m, hy:y});
}
}
out.sort(function(a, b){ return a.at - b.at; });
return out;
}
var calOff = 0;
function renderCal(){
if(!HIJ_OK) return;
var arr = buildIndex();
var baseIdx = 4; 
var idx = Math.max(0, Math.min(arr.length - 1, baseIdx + calOff));
var start = arr[idx], h = hparts(start), len = monthLen(start);
var title = HM[h.month - 1] + " " + h.year + " هـ";
var tEl = $("pxCalTitle"); if(tEl) tEl.textContent = title;
var to = $("pxHijriToday");
var nowH = hparts(new Date());
if(to) to.textContent = nowH.day + " " + HM[nowH.month - 1] + " " + nowH.year + " هـ";
var grid = $("pxCalGrid");
if(!grid) return;
var html = "";
for(var w = 0; w < 7; w++) html += '<div class="px-cal-w">' + WD_S[w] + "</div>";
var jsDay = start.getDay(); 
var col = (jsDay + 1) % 7; 
for(var b = 0; b < col; b++) html += '<div class="px-cal-c px-empty-c"></div>';
var todayK = dayKey();
var evDays = {};
var ahead = eventsAhead();
for(var e = 0; e < ahead.length; e++){
if(ahead[e].hy === h.year && ahead[e].hm === h.month) evDays[ahead[e].hd] = ahead[e].name;
}
for(var d = 1; d <= len; d++){
var g = addD(start, d - 1);
var isToday = dayKey(g) === todayK;
html += '<div class="px-cal-c' + (isToday ? " today" : "") + (evDays[d] ? " ev" : "") + '">' +
'<span>' + d + "</span>" + (evDays[d] ? '<i></i>' : "") + "</div>";
}
grid.innerHTML = html;
var prevB = $("pxCalPrev"), nextB = $("pxCalNext");
if(prevB) prevB.disabled = (idx <= 0);
if(nextB) nextB.disabled = (idx >= arr.length - 1);
renderEvents(ahead);
}
var GM = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
function gDate(d){ return d.getDate() + " " + GM[d.getMonth()] + " " + d.getFullYear(); }
function renderEvents(ahead){
var host = $("pxEvList");
if(!host) return;
ahead = ahead || eventsAhead();
if(!ahead.length){ host.innerHTML = '<div class="px-ev-empty">—</div>'; return; }
var html = "";
for(var i = 0; i < Math.min(5, ahead.length); i++){
var ev = ahead[i];
var when = ev.days === 0 ? "اليوم" : (ev.days === 1 ? "غدًا" : "المتبقي " + arDays(ev.days));
var date = ev.hd + " " + HM[ev.hm - 1] + " " + ev.hy + " هـ";
html += '<div class="px-ev' + (ev.days <= 3 ? " near" : "") + '">' +
'<div class="px-ev-n">' + ev.name + '</div>' +
'<div class="px-ev-m"><span>' + date + "</span><b>" + when + "</b></div>" +
'<div class="px-ev-g">' + gDate(ev.at) + "</div></div>";
}
host.innerHTML = html;

var near = ahead[0];
if(near && near.days <= 3){
var tag = dayKey() + "_" + near.name;
var seen = null;
try{ seen = localStorage.getItem("qr_x_ev_ann"); }catch(e){}
if(seen !== tag){
try{ localStorage.setItem("qr_x_ev_ann", tag); }catch(e){}
var body = near.days === 0 ? ("اليوم " + near.name) :
("المتبقي " + arDays(near.days) + " على " + near.name + " — " + near.hd + " " + HM[near.hm - 1]);
toast(body);
notify("مناسبة قريبة", body);
}
}
}
function buildCalendar(){
var plist = $("plist");
if(!plist || $("pxHijri")) return;
var card = plist.closest ? plist.closest(".card") : null;
if(!card) return;
var box = el("div", "card px-hijri");
box.id = "pxHijri";
box.innerHTML =
'<div class="shead"><div class="stitle">التقويم الهجري</div><div class="smeta" id="pxHijriToday">—</div></div>' +
'<div class="px-cal-nav">' +
'<button id="pxCalPrev" aria-label="الشهر السابق">›</button>' +
'<b id="pxCalTitle">—</b>' +
'<button id="pxCalNext" aria-label="الشهر التالي">‹</button>' +
'</div>' +
'<div class="px-cal-grid" id="pxCalGrid"></div>' +
'<div class="px-ev-h">المناسبات الإسلامية</div>' +
'<div id="pxEvList"></div>' +
'<div class="px-ev-src">التواريخ محسوبة على تقويم أم القرى.</div>';
card.parentNode.insertBefore(box, card.nextSibling);
var more = document.querySelector("#view-more .morelist");
if(more && !more.querySelector("[data-px-cal]")){
var b = el("button");
b.setAttribute("data-px-cal", "1");
b.innerHTML = 'التقويم الهجري<span class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></span>';
b.addEventListener("click", function(){
var nav = document.querySelector('.nav button[data-view="radio"]');
if(nav) nav.click();
setTimeout(function(){
var c = $("pxHijri");
if(c) window.scrollTo(0, c.getBoundingClientRect().top + window.pageYOffset - 60);
}, 260);
});
var settings = more.querySelector('[data-view="settings"]');
if(settings) more.insertBefore(b, settings); else more.appendChild(b);
}
if(!HIJ_OK){
$("pxCalGrid").innerHTML = '<div class="px-ev-empty">التقويم الهجري غير مدعوم في هذا المتصفح</div>';
return;
}
$("pxCalPrev").addEventListener("click", function(){ calOff = Math.max(-4, calOff - 1); renderCal(); });
$("pxCalNext").addEventListener("click", function(){ calOff = Math.min(17, calOff + 1); renderCal(); });
renderCal();
}

function css(){
if($("pxPrayerCss")) return;
var s = el("style"); s.id = "pxPrayerCss";
s.textContent = [
"/* العدّاد الحي */",
".px-cd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 2px 2px;",
"  padding:9px 11px;border-radius:14px;border:1px solid var(--line);",
"  background:linear-gradient(180deg,rgba(var(--accent-rgb),.10),rgba(0,0,0,0))}",
".px-cd-l{display:flex;align-items:baseline;gap:6px;font-size:10.5px;color:var(--muted);min-width:0}",
".px-cd-lb{white-space:nowrap}",
".px-cd-name{font-size:13.5px;color:var(--gold-soft);font-weight:700;white-space:nowrap}",
".px-cd-at{font-size:10.5px;color:var(--muted2);white-space:nowrap}",
".px-cd-t{font-size:21px;font-weight:700;letter-spacing:.5px;color:var(--gold-soft);",
"  font-variant-numeric:tabular-nums;font-feature-settings:'tnum' 1}",
".px-cd.px-soon .px-cd-t{color:#f0c26a}",
"/* التقويم الهجري */",
".px-cal-nav{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:2px 0 8px}",
".px-cal-nav b{font-size:13px;color:var(--gold-soft);font-weight:600}",
".px-cal-nav button{width:32px;height:32px;border-radius:50%;border:1px solid var(--line);",
"  background:var(--fieldbg);color:var(--gold-soft);font-size:16px;line-height:1;cursor:pointer}",
".px-cal-nav button:disabled{opacity:.35}",
".px-cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}",
".px-cal-w{text-align:center;font-size:10px;color:var(--muted2);padding-bottom:2px}",
".px-cal-c{position:relative;height:44px;display:grid;place-items:center;border-radius:10px;",
"  font-size:12px;color:var(--text);font-variant-numeric:tabular-nums}",
".px-cal-c.today{background:linear-gradient(160deg,#e8cd94,var(--gold));color:#142848;font-weight:700}",
".px-cal-c.ev i{position:absolute;bottom:5px;width:4px;height:4px;border-radius:50%;background:var(--gold)}",
".px-cal-c.today.ev i{background:#142848}",
".px-ev-h{font-size:11.5px;color:var(--gold);margin:14px 2px 6px;padding-top:10px;border-top:1px solid var(--line2)}",
".px-ev{padding:9px 2px;border-bottom:1px solid var(--line2)}",
".px-ev:last-child{border-bottom:0}",
".px-ev-n{font-size:12.5px;color:var(--text)}",
".px-ev-m{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:3px;font-size:10.5px;color:var(--muted)}",
".px-ev-m b{color:var(--muted2);font-weight:600}",
".px-ev.near .px-ev-m b{color:var(--gold-soft)}",
".px-ev-empty{text-align:center;color:var(--muted2);font-size:11.5px;padding:10px 0}"
].join("\n");
document.head.appendChild(s);
}

function start(){
css();
buildCountdown();
buildCalendar();
renderCountdown();
setInterval(renderCountdown, 1000);

document.addEventListener("visibilitychange", function(){
if(document.visibilityState === "visible") renderCountdown();
});
window.addEventListener("focus", renderCountdown);
window.addEventListener("pageshow", renderCountdown);

setInterval(function(){ readTimings(); renderCountdown(); }, 60000);
setInterval(function(){ if(HIJ_OK) renderEvents(); }, 1800000);
}
function boot(){
if(!$("plist")) return setTimeout(boot, 400);
start();
}
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
})();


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

function appProgressCard(){
var list = $("adhkarList");
return list && list.previousElementSibling ? list.previousElementSibling : null;
}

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

function openPost(prayerName){
var vs = document.querySelectorAll(".view");
for(var i = 0; i < vs.length; i++) vs[i].classList.toggle("active", vs[i].id === "view-adhkar");
document.body.classList.add("paper");
try{ window.scrollTo(0, 0); }catch(e){}
setPost(true);
if(prayerName) toast("أذكار بعد صلاة " + prayerName);
}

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

for(var k in s.fired) if(k.indexOf(today) !== 0) delete s.fired[k];
store(RK, s);
toast("وقت " + pair[1]);
notify("وقت " + pair[1], "خُذ خمس دقائق لتقرأ فيها " + pair[1]);
});
}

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

function build(){
css();
var view = $("view-adhkar");
if(!view || $("pxPostWrap")) return;
var seg = view.querySelector(".seg");
var list = $("adhkarList");
if(!seg || !list) return;

var b = el("button");
b.setAttribute("data-period", "post");
b.textContent = "بعد الصلاة";
b.addEventListener("click", function(){ setPost(true); });
seg.appendChild(b);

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

seg.addEventListener("click", function(e){
var t = e.target;
if(t && t.getAttribute && t.getAttribute("data-period") && t.getAttribute("data-period") !== "post") setPost(false);
});
buildReminder();

document.addEventListener("qr:prayer-time", function(e){
var s = load("qr_x_post_auto", {on:true});
if(!s || !s.on) return;
if(document.visibilityState !== "visible") return;
openPost(e && e.detail ? e.detail.name : "");
});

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


(function(){
"use strict";
var NAMES = [
{n:"الله", m:"الاسم الأعظم، عَلَمٌ على ذات الله سبحانه، تفرد به ولم يُسمَّ به غيره"},
{n:"الرَّحْمَنُ", m:"ذو الرحمة الواسعة التي وسعت كل شيء"},
{n:"الرَّحِيمُ", m:"المنعم برحمته على عباده، ورحمته لا تنقطع"},
{n:"الْمَلِكُ", m:"المالك المتصرف في ملكه بلا شريك ولا منازع"},
{n:"الْقُدُّوسُ", m:"المنزه عن كل نقص وعيب، الطاهر عن صفات المخلوقين"},
{n:"السَّلاَمُ", m:"السالم من كل عيب، الذي سلم خلقه من ظلمه"},
{n:"الْمُؤْمِنُ", m:"الذي يؤمّن خلقه من عذابه، ويصدق رسله بالآيات"},
{n:"الْمُهَيْمِنُ", m:"الرقيب الحافظ على خلقه، المطّلع على خفايا أمورهم"},
{n:"الْعَزِيزُ", m:"الغالب الذي لا يُقهر، المنفرد بالعزة"},
{n:"الْجَبَّارُ", m:"الذي تنفذ مشيئته ولا يخرج أحد عن تقديره، يجبر الكسير"},
{n:"الْمُتَكَبِّرُ", m:"المتعالي عن صفات الخلق، المنفرد بالعظمة والكبرياء"},
{n:"الْخَالِقُ", m:"المبدع لكل شيء من العدم على تقدير"},
{n:"الْبَارِئُ", m:"الذي أنشأ الخلق بقدرته لا عن مثال سابق"},
{n:"الْمُصَوِّرُ", m:"الذي أعطى كل مخلوق صورته وهيئته التي يتميز بها"},
{n:"الْغَفَّارُ", m:"كثير المغفرة لذنوب عباده، يغفر الذنب مرة بعد مرة"},
{n:"الْقَهَّارُ", m:"القاهر لكل شيء، خضعت له الرقاب وذلّت له الجبابرة"},
{n:"الْوَهَّابُ", m:"كثير العطاء، يهب بلا مقابل ولا سؤال"},
{n:"الرَّزَّاقُ", m:"الذي خلق الأرزاق وأوصلها إلى كل خلقه"},
{n:"الْفَتَّاحُ", m:"الذي يفتح مغلق الأمور، ويسهّل العسير، بيده المفاتيح"},
{n:"الْعَلِيمُ", m:"الذي يعلم دقائق الأمور وخفايا الضمائر، لا يعزب عنه شيء"},
{n:"الْقَابِضُ", m:"الذي يقبض الرزق والقلوب بعدله وحكمته"},
{n:"الْبَاسِطُ", m:"الذي يبسط الرزق ويوسعه لمن يشاء برحمته"},
{n:"الْخَافِضُ", m:"الذي يخفض من طغى وتكبر"},
{n:"الرَّافِعُ", m:"الذي يرفع أهل طاعته وأولياءه، ويرفع السماوات"},
{n:"الْمُعِزُّ", m:"الذي يهب العز لمن يشاء من خلقه"},
{n:"الْمُذِلُّ", m:"الذي يذل من يشاء بعدله وحكمته"},
{n:"السَّمِيعُ", m:"الذي يسمع كل صوت ظاهر وخفي، ويجيب الداعين"},
{n:"الْبَصِيرُ", m:"الذي يرى كل شيء، لا تخفى عليه خافية"},
{n:"الْحَكَمُ", m:"الذي يفصل بين خلقه بالحق، لا رادّ لحكمه"},
{n:"الْعَدْلُ", m:"الذي حرم الظلم على نفسه، يعطي كل ذي حق حقه"},
{n:"اللَّطِيفُ", m:"الرفيق بعباده، العالم بدقائق الأمور وخفاياها"},
{n:"الْخَبِيرُ", m:"العليم بما كان وما يكون، لا يغيب عن علمه شيء"},
{n:"الْحَلِيمُ", m:"الذي يمهل ولا يعاجل بالعقوبة، ويستر الذنوب"},
{n:"الْعَظِيمُ", m:"العظيم في ذاته وصفاته وأفعاله، لا أحد يساويه"},
{n:"الْغَفُورُ", m:"الساتر لذنوب عباده، المتجاوز عن خطاياهم"},
{n:"الشَّكُورُ", m:"الذي يقبل القليل من العمل ويضاعف أجرَه"},
{n:"الْعَلِيُّ", m:"الرفيع فوق خلقه، المتعالي عن الأنداد والأضداد"},
{n:"الْكَبِيرُ", m:"ذو الكبرياء في صفاته وأفعاله، لا يحتاج إلى شيء"},
{n:"الْحَفِيظُ", m:"الذي لا يغيب عن حفظه شيء، حفظه لا يتبدل"},
{n:"الْمُقِيتُ", m:"الذي يوصل القوت والرزق إلى خلقه، الحفيظ القدير"},
{n:"الْحَسِيبُ", m:"الكافي لعباده، الذي عليه الاعتماد"},
{n:"الْجَلِيلُ", m:"العظيم المطلق، المتصف بجميع صفات الكمال"},
{n:"الْكَرِيمُ", m:"كثير الخير، الجواد المعطي الذي لا ينفد عطاؤه"},
{n:"الرَّقِيبُ", m:"الذي يراقب أعمال عباده ويحصيها، لا يغيب عنه شيء"},
{n:"الْمُجِيبُ", m:"الذي يجيب دعاء من دعاه، ويعطي سائلَه"},
{n:"الْوَاسِعُ", m:"الذي وسعت رحمته ورزقه كل شيء"},
{n:"الْحَكِيمُ", m:"المحكم لأمره، اللطيف في تدبيره، الخبير بحقائق الأمور"},
{n:"الْوَدُودُ", m:"المحب لعباده الصالحين، المحبوب في قلوب أوليائه"},
{n:"الْمَجِيدُ", m:"البالغ في الشرف وكمال الصفات وكثرة الخير"},
{n:"الْبَاعِثُ", m:"الذي يبعث الخلق يوم القيامة، ويبعث الرسل"},
{n:"الشَّهِيدُ", m:"الحاضر الذي لا يغيب عنه شيء، المطّلع على كل شيء"},
{n:"الْحَقُّ", m:"الثابت الذي لا يزول، يحق الحق بكلماته"},
{n:"الْوَكِيلُ", m:"القائم بأمور خلقه، الكافي من توكل عليه"},
{n:"الْقَوِيُّ", m:"صاحب القدرة التامة التي لا تُغلب"},
{n:"الْمَتِينُ", m:"الشديد الذي لا تلحقه مشقة ولا لغوب"},
{n:"الْوَلِيُّ", m:"المحب الناصر لأوليائه، المتولي أمورهم"},
{n:"الْحَمِيدُ", m:"المستحق لكل حمد وثناء على ذاته وصفاته ونعمه"},
{n:"الْمُحْصِي", m:"الذي أحصى كل شيء بعلمه، فلا يفوته دقيق ولا جليل"},
{n:"الْمُبْدِئُ", m:"الذي أنشأ الأشياء واخترعها ابتداءً بلا مثال سابق"},
{n:"الْمُعِيدُ", m:"الذي يعيد الخلق بعد الفناء إلى الحياة"},
{n:"الْمُحْيِي", m:"الذي يمنح الحياة ويحيي الموتى"},
{n:"الْمُمِيتُ", m:"الذي كتب الموت على كل حي"},
{n:"الْحَيُّ", m:"الحي حياةً كاملة لا يعتريها فناء ولا نقص"},
{n:"الْقَيُّومُ", m:"القائم بنفسه، المقيم لغيره، القائم على كل شيء"},
{n:"الْوَاجِدُ", m:"الغني بذاته، الذي لا يفتقد شيئًا يريده"},
{n:"الْمَاجِدُ", m:"ذو المجد والكرم، كثير الخير والإحسان"},
{n:"الْوَاحِدُ", m:"المتفرد بذاته وصفاته وأفعاله، لا شريك له"},
{n:"الصَّمَدُ", m:"المقصود في الحوائج، الذي لا جوف له ولا كفء له"},
{n:"الْقَادِرُ", m:"الذي لا يعجزه شيء، تام القدرة"},
{n:"الْمُقْتَدِرُ", m:"البالغ في القدرة، المتمّم لما يريد"},
{n:"الْمُقَدِّمُ", m:"الذي يقدم من يشاء من خلقه بفضله"},
{n:"الْمُؤَخِّرُ", m:"الذي يؤخر من يشاء بعدله وحكمته"},
{n:"الأَوَّلُ", m:"الذي ليس قبله شيء"},
{n:"الآخِرُ", m:"الذي ليس بعده شيء"},
{n:"الظَّاهِرُ", m:"الظاهر بأدلته وآثاره، الذي ليس فوقه شيء"},
{n:"الْبَاطِنُ", m:"العالم بالخفايا، الذي ليس دونه شيء"},
{n:"الْوَالِي", m:"المتصرف في الأمور، مالك الأشياء ومدبرها"},
{n:"الْمُتَعَالِي", m:"المرتفع عن كل ما لا يليق بجلاله، العالي عن الأنداد"},
{n:"الْبَرُّ", m:"المحسن إلى عباده، كثير الإحسان واللطف"},
{n:"التَّوَّابُ", m:"الذي يقبل توبة عباده كلما تكررت"},
{n:"الْمُنْتَقِمُ", m:"الذي ينتقم من أعدائه بعد إمهال وإعذار"},
{n:"الْعَفُوُّ", m:"كثير العفو، الماحي لذنوب من تاب إليه"},
{n:"الرَّءُوفُ", m:"شديد الرحمة والرأفة بعباده"},
{n:"مَالِكُ الْمُلْكِ", m:"المتصرف في ملكه بلا منازع، يؤتي الملك من يشاء"},
{n:"ذُو الْجَلاَلِ وَالإِكْرَامِ", m:"ذو العظمة والجلال، الكريم المكرم لأوليائه"},
{n:"الْمُقْسِطُ", m:"الذي يعدل في حكمه وقضائه، وينصف المظلوم"},
{n:"الْجَامِعُ", m:"الذي يجمع الخلائق ليوم لا ريب فيه، ويجمع المتفرقات"},
{n:"الْغَنِيُّ", m:"الغني بذاته عن كل ما سواه"},
{n:"الْمُغْنِي", m:"الذي يغني من يشاء من خلقه بفضله"},
{n:"الْمَانِعُ", m:"الذي يمنع ما يشاء بحكمته، ويمنع من يشاء"},
{n:"الضَّارُّ", m:"الذي يقدّر الضر ابتلاءً وحكمة، لا ضارّ غيره"},
{n:"النَّافِعُ", m:"الذي يقدّر النفع ويوصله لمن يشاء"},
{n:"النُّورُ", m:"الذي أنار السماوات والأرض، وهدى القلوب بنوره"},
{n:"الْهَادِي", m:"الذي يهدي عباده إلى الحق والرشاد"},
{n:"الْبَدِيعُ", m:"الذي أبدع الخلق على غير مثال سابق"},
{n:"الْبَاقِي", m:"الذي لا يزول ولا يفنى، دائم بلا انتهاء"},
{n:"الْوَارِثُ", m:"الباقي بعد فناء خلقه، مالك كل شيء بعدهم"},
{n:"الرَّشِيدُ", m:"الذي أفعاله كلها رشد وحكمة وصواب"},
{n:"الصَّبُورُ", m:"الذي لا يعاجل العصاة بالعقوبة، يمهل ولا يهمل"}
];

var AR = "0123456789";
function toAr(v){ return String(v); } 
function bare(s){
return String(s == null ? "" : s)
.replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, "")
.replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
}
function el(tag, cls, html){
var d = document.createElement(tag);
if(cls) d.className = cls;
if(html != null) d.innerHTML = html;
return d;
}
function $(id){ return document.getElementById(id); }

function css(){
if($("pxNamesCss")) return;
var s = el("style"); s.id = "pxNamesCss";
s.textContent = [
"#view-names{padding-bottom:24px}",
".px-nsearch{display:flex;align-items:center;gap:8px;background:var(--fieldbg);border:1px solid var(--line);",
"  border-radius:14px;padding:0 12px;height:46px;margin:0 0 12px}",
".px-nsearch svg{width:17px;height:17px;fill:none;stroke:var(--muted);stroke-width:1.7;flex:0 0 auto}",
".px-nsearch input{flex:1;background:none;border:0;outline:none;color:var(--text);font:inherit;font-size:13.5px;min-width:0}",
".px-nsearch input::placeholder{color:var(--muted2)}",
".px-nsearch button{display:none;background:none;border:0;color:var(--gold-soft);font-size:19px;line-height:1;cursor:pointer;padding:0 2px}",
".px-nsearch.has button{display:block}",
".px-nm{background:linear-gradient(180deg,var(--card2),var(--card));border:1px solid var(--line2);border-radius:16px;",
"  padding:13px 14px;margin-bottom:9px}",
".px-nm-h{display:flex;align-items:center;gap:9px}",
".px-nm-i{flex:0 0 auto;width:24px;height:24px;border-radius:8px;background:var(--accentsoft2);border:1px solid var(--line);",
"  display:grid;place-items:center;font-size:10.5px;color:var(--gold-soft);font-variant-numeric:tabular-nums}",
".px-nm-h b{font-family:'Amiri Quran','Amiri',serif;font-size:21px;font-weight:400;color:var(--gold-soft);line-height:1.7}",
".px-nm-m{font-size:12.5px;line-height:1.85;color:var(--muted);margin-top:4px;padding-inline-start:33px}",
".px-note{font-size:11.5px;line-height:1.9;color:var(--muted2);margin:16px 2px 0}",
".px-empty{text-align:center;color:var(--muted);font-size:13px;padding:26px 0}",
".v2-t .i6{background:linear-gradient(160deg,#5fb6cf,#2f8ea8)}",
".v2-t .px99{font-size:14px;font-weight:700;color:#fff;letter-spacing:.5px;font-variant-numeric:tabular-nums}",
"@media(max-width:520px){.px-nm-m{font-size:14px;line-height:1.95}.px-nm-h b{font-size:22px}}" ].join("\n");
document.head.appendChild(s);
}

function activate(id){
var vs = document.querySelectorAll(".view");
for(var i = 0; i < vs.length; i++) vs[i].classList.toggle("active", vs[i].id === id);
document.body.classList.toggle("paper", id === "view-adhkar");
try{ window.scrollTo(0, 0); }catch(e){}
}

function render(q){
var host = $("pxNameList");
if(!host) return;
var needle = bare(q || "").trim();
var out = [], shown = 0;
for(var i = 0; i < NAMES.length; i++){
var it = NAMES[i];
if(needle && bare(it.n).indexOf(needle) < 0 && bare(it.m).indexOf(needle) < 0) continue;
shown++;
out.push('<div class="px-nm"><div class="px-nm-h"><span class="px-nm-i">' + toAr(i + 1) +
'</span><b>' + it.n + '</b></div><div class="px-nm-m">' + it.m + '</div></div>');
}
host.innerHTML = shown ? out.join("") : '<div class="px-empty">لا يوجد اسم بهذا البحث</div>';
}

function build(){
css();
var anchor = $("view-adhkar") || document.querySelector(".view");
if(!anchor || $("view-names")) return;
var view = el("div", "view");
view.id = "view-names";
view.innerHTML =
'<div class="v2-phead">' +
'<button class="v2-back" id="pxNamesBack" aria-label="رجوع"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>' +
'<b>أسماء الله الحسنى</b>' +
'<span class="v2-cnt">99</span>' +
'</div>' +
'<div class="px-nsearch" id="pxNSearch">' +
'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 20.4 20.4"/></svg>' +
'<input id="pxNInput" type="search" autocomplete="off" placeholder="ابحث باسم أو بمعنى…" aria-label="بحث في أسماء الله">' +
'<button id="pxNClear" aria-label="مسح البحث">×</button>' +
'</div>' +
'<div id="pxNameList"></div>' +
'<div class="px-note">الأسماء التسعة والتسعون على الرواية المشهورة لحديث الترمذي. ' +
'والثابت في الصحيحين: «إن لله تسعة وتسعين اسمًا، مائةً إلا واحدًا، من أحصاها دخل الجنة»، ' +
'وأسماء الله لا يحصيها عدّ.</div>';
anchor.parentNode.insertBefore(view, anchor.nextSibling);
render("");
$("pxNamesBack").addEventListener("click", function(){ activate("view-home"); });
var inp = $("pxNInput"), wrap = $("pxNSearch");
inp.addEventListener("input", function(){
wrap.classList.toggle("has", !!inp.value);
render(inp.value);
});
$("pxNClear").addEventListener("click", function(){
inp.value = ""; wrap.classList.remove("has"); render(""); inp.focus();
});

var tiles = document.querySelector("#view-home .v2-tiles");
if(tiles && !$("pxNamesTile")){
var t = el("button", "v2-t");
t.id = "pxNamesTile";
t.setAttribute("aria-label", "أسماء الله الحسنى");
t.innerHTML = '<span class="ic i6"><span class="px99">99</span></span>' +
'<span class="v2-lb">الأسماء الحسنى</span>';
t.addEventListener("click", function(){ activate("view-names"); });
tiles.appendChild(t);
}

var more = document.querySelector("#view-more .morelist");
if(more && !more.querySelector("[data-px-names]")){
var b = el("button");
b.setAttribute("data-px-names", "1");
b.innerHTML = 'أسماء الله الحسنى<span class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></span>';
b.addEventListener("click", function(){ activate("view-names"); });
var settings = more.querySelector('[data-view="settings"]');
if(settings) more.insertBefore(b, settings); else more.appendChild(b);
}
}
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
else build();
})();


(function(){
"use strict";
var JUZ = null, STARTS = null, Q = null, ok = false, last = -1;
var AR = "0123456789";
function ar(v){ return String(v).replace(/[0-9]/g, function(c){ return AR[Number(c)]; }); }
function $(id){ return document.getElementById(id); }
function get(u){ return fetch(u).then(function(r){ return r.json(); }); }
function calc(page){
if(!ok || !page || page < 1 || page > 604) return null;
var juz = JUZ[String(page)];
var e = STARTS[page - 1];
if(!e) return null;
var s = Number(e[0]), a = Number(e[1]);
var rub = 1;
for(var i = 0; i < Q.length; i++){
var q = Q[i];
if(q.s < s || (q.s === s && q.a <= a)) rub = q.q;
else break;
}
var hizb = Math.ceil(rub / 4);
if(!juz) return null;
return { juz: Number(juz), hizb: hizb, rub: rub };
}
function css(){
if($("pxJuzCss")) return;
var st = document.createElement("style");
st.id = "pxJuzCss";
st.textContent = [
".px-juz{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;",
"  margin:0 0 8px;padding:7px 10px;border-radius:12px;border:1px solid var(--line);",
"  background:var(--fieldbg);font-size:11.5px;color:var(--muted)}",
".px-juz b{color:var(--gold-soft);font-weight:700;font-size:12.5px;",
"  font-variant-numeric:tabular-nums;margin-inline-start:3px}",
".px-juz i{font-style:normal;color:var(--line2)}"
].join("\n");
document.head.appendChild(st);
}
function paint(page){
var v = $("view-quran");
if(!v) return;
var d = calc(page);
if(!d) return;
var bar = $("pxJuzBar");
if(!bar){
bar = document.createElement("div");
bar.id = "pxJuzBar";
bar.className = "px-juz";
v.insertBefore(bar, v.firstChild);
}
bar.innerHTML = "الجزء <b>" + ar(d.juz) + "</b>" +
"<i>·</i>الحزب <b>" + ar(d.hizb) + "</b>" +
"<i>·</i>الربع <b>" + ar(d.rub) + "</b>";
}
function tick(){
try{
var st = window.QR && window.QR.state ? window.QR.state() : null;
if(!st || !st.page) return;
if(st.page === last) return;
last = st.page;
paint(st.page);
}catch(e){}
}
function boot(){
Promise.all([get("quran/pagejuz.json"), get("quran/pages.json"), get("quran/quarters.json")])
.then(function(r){
JUZ = r[0]; STARTS = r[1].starts; Q = r[2];
ok = !!(JUZ && STARTS && Q && Q.length);
css(); tick();
}).catch(function(){});
setInterval(tick, 700);
document.addEventListener("visibilitychange", function(){ if(document.visibilityState === "visible") tick(); });
}
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
})();



(function(){
function fit(){
var box = document.getElementById("qrPageImg");
if(!box) return;
var rb = document.querySelector("#readerView .readerbar");
var top = rb ? Math.round(rb.getBoundingClientRect().bottom) : 92;
var b = 0;
var cands = [document.querySelector(".qbar"), document.getElementById("axMini")];
for(var i = 0; i < cands.length; i++){
var el = cands[i]; if(!el) continue;
var r = el.getBoundingClientRect(), st = getComputedStyle(el);
if(st.display === "none" || st.visibility === "hidden" || r.height < 10) continue;
var d = Math.round(window.innerHeight - r.top);
if(d > b) b = d;
}
if(!b) b = 64;
box.style.cssText = "position:fixed;left:0;right:0;top:" + top + "px;bottom:" + b + "px;z-index:4;"
+ "background:#fff;overflow:hidden;margin:0;padding:0;border:0;"
+ "display:flex;align-items:center;justify-content:center";
}
var queued = false;
function soon(){ if(queued) return; queued = true; setTimeout(function(){ queued = false; fit(); }, 60); }
function boot(){
fit();
try{
new MutationObserver(soon).observe(document.body, {childList:true, subtree:true, attributes:true, attributeFilter:["class"]});
}catch(e){}
window.addEventListener("resize", soon);
window.addEventListener("orientationchange", soon);
setInterval(fit, 1500);
}
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
})();


(function () {
"use strict";
var QR = window.QR || {};

function $(id) { return document.getElementById(id); }
function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
function mk(tag, cls, txt) {
var e = document.createElement(tag);
if (cls) e.className = cls;
if (txt != null) e.textContent = txt;
return e;
}
function readJSON(k, d) {
try { var v = JSON.parse(localStorage.getItem(k) || "null"); return (v === null || v === undefined) ? d : v; }
catch (e) { return d; }
}
function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
function toast(m) { try { if (QR.toast) QR.toast(m); } catch (e) { } }
function go(name) { try { QR.showView(name); } catch (e) { } }
function nowView() {
var v = document.querySelector(".view.active");
return v ? v.id.replace("view-", "") : "";
}
function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { } }
function d2(n) { return (n < 10 ? "0" : "") + n; }

var DIAG = { err: "", views: [], cache: "—", space: "" };
window.addEventListener("error", function (e) {
try {
DIAG.err = String(e.message || "خطأ").slice(0, 140) + " · " +
String(e.filename || "").split("/").pop() + ":" + (e.lineno || 0);
} catch (x) { }
});
window.addEventListener("unhandledrejection", function (e) {
try { DIAG.err = "Promise · " + String((e.reason && e.reason.message) || e.reason || "").slice(0, 140); } catch (x) { }
});
function trackView(name) {
name = String(name || "");
if (!name || DIAG.views[DIAG.views.length - 1] === name) return;
DIAG.views.push(name);
if (DIAG.views.length > 6) DIAG.views.shift();
}
function fmtSize(b) {
b = Number(b) || 0;
if (b < 1024) return b + " بايت";
if (b < 1048576) return Math.round(b / 1024) + " كيلو";
if (b < 1073741824) return (Math.round(b / 104857.6) / 10) + " ميجا";
return (Math.round(b / 107374182.4) / 10) + " جيجا";
}
function diagAsync() {
try {
if (window.caches && caches.keys) caches.keys().then(function (ks) { if (ks && ks.length) DIAG.cache = ks.join(", "); }, function () { });
} catch (e) { }
try {
if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(function (v) { DIAG.space = fmtSize(v && v.usage); }, function () { });
} catch (e) { }
}
function appState() {
try { var s = QR.state ? QR.state() : null; return (s && s.S) ? s.S : {}; } catch (e) { return {}; }
}
function modeLine() {
var S = appState();
var th = document.documentElement.getAttribute("data-theme") || S.theme || "—";
var names = { teal: "فيروزي فاتح", navy: "كحلي", green: "أخضر وتيل", amber: "عسلي", ink: "حبر", wine: "عنّابي", sand: "رملي" };
var dark = S.dark === "on" ? "مفعّل" : S.dark === "off" ? "مُعطَّل" : "تلقائي";
return (names[th] || th) + " · الوضع الليلي: " + dark;
}
function cityLine() {
try {
var sel = $("citySel");
if (sel && sel.options[sel.selectedIndex]) return String(sel.options[sel.selectedIndex].textContent || "—").trim();
var S = appState();
return S.city || S.cityName || "—";
} catch (e) { return "—"; }
}
function netLine() {
var s = navigator.onLine === false ? "دون اتصال" : "متصل";
try {
var c = navigator.connection || navigator.mozConnection;
if (c && c.effectiveType) s += " · " + c.effectiveType;
} catch (e) { }
return s;
}
function stamp() {
var d = new Date();
return d.getFullYear() + "-" + d2(d.getMonth() + 1) + "-" + d2(d.getDate()) + " " + d2(d.getHours()) + ":" + d2(d.getMinutes());
}
var VIEW_AR = {
home: "الرئيسية", more: "المزيد", settings: "الإعدادات", kids: "وضع الأطفال",
tasbih: "المسبحة", last5: "آخر خمس آيات", about: "حول التطبيق", radio: "الإذاعة",
quran: "المصحف", adhkar: "الأذكار", qibla: "القبلة", stories: "قصص الأنبياء",
reciters: "رواد الإذاعة", search: "البحث", favorites: "المفضلة"
};
function viewAr(id) { return VIEW_AR[id] || id || "—"; }

function appUrl() {
var u = location.href.split("#")[0].split("?")[0];
if (/index\.html$/.test(u)) u = u.replace(/index\.html$/, "");
if (u.charAt(u.length - 1) !== "/") u += "/";
return u;
}

function appVersion() {
if (window.QR_BUILD) return String(window.QR_BUILD); 
if (window.QR_VERSION) return String(window.QR_VERSION);
var ss = document.getElementsByTagName("script");
for (var i = 0; i < ss.length; i++) {
var m = String(ss[i].getAttribute("src") || "").match(/app\.js\?v=(\d+)/);
if (m) return m[1];
}
return "—";
}
function deviceLine() {
var ua = navigator.userAgent || "";
var os = /iPhone/.test(ua) ? "iPhone" :
/iPad/.test(ua) ? "iPad" :
/Android/.test(ua) ? "Android" :
/Macintosh/.test(ua) ? "Mac" :
/Windows/.test(ua) ? "Windows" : "جهاز آخر";
var br = /EdgiOS|Edg\//.test(ua) ? "Edge" :
/CriOS|Chrome\//.test(ua) ? "Chrome" :
/FxiOS|Firefox/.test(ua) ? "Firefox" :
/Safari/.test(ua) ? "Safari" : "متصفح";
var w = window.innerWidth || 0, h = window.innerHeight || 0;
var inst = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
return os + " · " + br + " · " + w + "×" + h + (inst ? " · مثبّت" : " · في المتصفح");
}
function copyText(txt, ok, bad) {
function done(okFlag) { if (okFlag) { toast(ok); } else { toast(bad); } }
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { legacy(); });
return;
}
legacy();
function legacy() {
try {
var ta = mk("textarea");
ta.value = txt;
ta.setAttribute("readonly", "");
ta.style.position = "fixed";
ta.style.opacity = "0";
document.body.appendChild(ta);
ta.select();
ta.setSelectionRange(0, txt.length);
var okc = document.execCommand("copy");
document.body.removeChild(ta);
done(!!okc);
} catch (e) { done(false); }
}
}
function share(data, okMsg) {
if (navigator.share) {
navigator.share(data).catch(function () { });
return;
}
copyText(data.url || data.text || "", okMsg || "تم نسخ الرابط", "تعذّرت المشاركة من هذا المتصفح");
}

function css() {
if ($("sxCss")) return;
var s = mk("style");
s.id = "sxCss";
s.textContent = [
".sx-sheet{position:fixed;inset:0;background:rgba(0,0,0,.72);display:none;align-items:flex-end;justify-content:center;z-index:70}",
".sx-sheet.show{display:flex}",
".sx-box{width:100%;max-width:520px;background:var(--card);border:1px solid var(--line);border-radius:22px 22px 0 0;",
"  padding:16px 16px calc(18px + env(safe-area-inset-bottom));max-height:88vh;overflow:auto;box-shadow:0 -18px 40px -24px var(--shadow)}",
".sx-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}",
".sx-h b{font-size:15px;color:var(--gold-soft)}",
".sx-x{background:none;border:0;color:var(--muted);font-size:20px;line-height:1;cursor:pointer;padding:2px 6px}",
".sx-p{font-size:12px;color:var(--muted);line-height:1.9;margin:6px 0 10px}",
".sx-lbl{font-size:11.5px;color:var(--muted);margin:12px 0 6px;display:block}",
".sx-in,.sx-ta,.sx-sel{width:100%;background:var(--fieldbg);border:1px solid var(--line);color:var(--text);",
"  border-radius:12px;padding:12px;font-size:13px;font-family:inherit;box-sizing:border-box}",
".sx-ta{min-height:92px;resize:vertical;line-height:1.85}",
".sx-row{display:flex;gap:8px;margin-top:12px}",
".sx-row .btn{margin-top:0;flex:1}",
".sx-pin{letter-spacing:8px;text-align:center;font-size:20px;font-variant-numeric:tabular-nums;direction:ltr}",
".sx-in:focus,.sx-ta:focus,.sx-sel:focus{outline:none;border-color:var(--gold);box-shadow:0 0 0 3px var(--accentsoft)}",
".sx-warn{border-color:var(--gold);color:var(--gold-soft);font-weight:600}",
".sx-pre{background:var(--fieldbg);border:1px solid var(--line2);border-radius:12px;padding:10px 11px;font-size:11.5px;",
"  color:var(--text);white-space:pre-wrap;line-height:1.85;max-height:168px;overflow:auto;margin-top:8px;font-family:inherit}",
".sx-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}",
".sx-kid{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding:18px 10px;",
"  border-radius:20px;border:1px solid var(--line);background:linear-gradient(180deg,var(--card2),var(--card));",
"  color:var(--text);cursor:pointer;min-height:106px;font-family:inherit}",
".sx-kid:active{transform:scale(.985)}",
".sx-kid .g{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:var(--accentsoft2);",
"  border:1px solid var(--line);color:var(--gold-soft)}",
".sx-kid .g svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}",
".sx-kid span.lb{font-size:12.5px}",
".sx-badge{display:inline-flex;align-items:center;gap:6px;font-size:11px;color:var(--gold-soft);",
"  background:var(--accentsoft);border:1px solid var(--line);border-radius:99px;padding:5px 11px;margin-bottom:10px}",
".sx-badge i{width:6px;height:6px;border-radius:50%;background:var(--gold)}",
".sx-tapwrap{display:flex;justify-content:center;margin:14px 0 4px}",

"#view-tasbih .card{display:flex;flex-direction:column;min-height:calc(100vh - 230px)}",
"#view-tasbih .sx-tapwrap{order:9;margin:auto 0 6px;padding:10px 0 4px}",
"#view-tasbih .sx-chips{order:5}",
"#view-tasbih .sx-row{order:6}",
"#view-tasbih .noterow{order:10}",
"#view-tasbih .sx-tap{width:216px;height:216px;touch-action:manipulation}",
"#view-tasbih .sx-tap::after{content:\"\";position:absolute;inset:-28px;border-radius:50%}",
".sx-tap{position:relative;width:208px;height:208px;border-radius:50%;border:1px solid var(--line);",
"  background:radial-gradient(circle at 50% 40%,var(--card2),var(--card));color:var(--text);",
"  display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;font-family:inherit;",
"  box-shadow:0 18px 40px -28px var(--shadow);user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}",
".sx-tap:active{transform:scale(.985)}",
".sx-tap .n{font-size:54px;font-weight:700;color:var(--gold-soft);font-variant-numeric:tabular-nums;line-height:1}",
".sx-tap .t{font-size:11.5px;color:var(--muted);margin-top:8px;max-width:150px;text-align:center;line-height:1.6}",
".sx-ring{position:absolute;inset:-1px;width:calc(100% + 2px);height:calc(100% + 2px);pointer-events:none}",
".sx-arc{fill:none;stroke:var(--gold);stroke-width:3;stroke-linecap:round;transition:stroke-dashoffset .18s}",
".sx-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:14px}",
".sx-chips .chip{font-size:12px;padding:8px 12px;min-height:38px}",
".sx-chips .chip.sel{font-weight:700;box-shadow:inset 0 0 0 1px var(--gold)}",
".sx-l5{display:flex;flex-direction:column;gap:9px}",
".sx-l5i{display:flex;align-items:center;gap:10px;padding:12px;border-radius:16px;border:1px solid var(--line);",
"  background:linear-gradient(180deg,var(--card2),var(--card));cursor:pointer;text-align:start;color:var(--text);",
"  width:100%;font-family:inherit}",
".sx-l5i:active{transform:scale(.99)}",
".sx-l5i .num{width:26px;height:26px;flex:0 0 auto;border-radius:9px;display:grid;place-items:center;font-size:11.5px;",
"  color:var(--gold-soft);background:var(--accentsoft2);border:1px solid var(--line)}",
".sx-l5i .m{min-width:0;flex:1}",
".sx-l5i .nm{font-size:12.5px;color:var(--text)}",
".sx-l5i .tx{font-size:11px;color:var(--muted);margin-top:3px;line-height:1.75;overflow:hidden;",
"  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}",
".sx-l5i .tm{font-size:10.5px;color:var(--muted2);flex:0 0 auto;align-self:flex-start;margin-top:2px}",
".sx-empty{font-size:12px;color:var(--muted);text-align:center;padding:26px 12px;line-height:2}",
".sx-arow{display:flex;justify-content:space-between;gap:10px;padding:10px 2px;border-bottom:1px solid var(--line2);font-size:12px}",
".sx-arow:last-child{border-bottom:none}",
".sx-arow span{color:var(--muted)}",
".sx-arow b{font-weight:600;font-variant-numeric:tabular-nums}",
".sx-kv{display:flex;align-items:center;gap:8px;font-size:11.5px;color:var(--muted)}",
".sx-chipst{font-size:10.5px;color:var(--gold-soft);background:var(--accentsoft);border:1px solid var(--line);",
"  border-radius:99px;padding:3px 8px;margin-inline-start:8px;flex:0 0 auto}",
"/* وضع الأطفال: إخفاء المتقدم */",
"html.kids-on .morelist button[data-sx-adv]{display:none}",
"/* سهم «المزيد» عند مسار الصوت معكوس — بنعدّله بالعرض بس */",
"#view-more .morelist button[data-axgo] .chev svg{transform:scaleX(-1)}",
"/* شارة الحالة جنب اسم السطر مش في النص */",
"#view-more .morelist button .sx-rowlbl{margin-inline-end:auto;color:var(--text)}",
"/* الوضع الغامق: أزرار .on كانت نص على خلفية قرينة (تحت 4.5:1) */",
"html[data-dark] #view-settings .darkrow button.on{",
"  color:var(--text)!important}",
"html[data-dark] #view-settings #vfTintRow button.on{",
"  color:var(--bg)!important}",
"/* زر التصفير القديم بتاع app.js — بقى مكرر، والمسح الشامل واحد */",
"#view-settings #resetBtn{display:none!important}",
"html.kids-on #view-home .v2-t[data-sx-adv]{display:none}",
"html.kids-on #homeSearchBtn{display:none}",
"html.kids-on #view-settings .card[data-sx-adv]{display:none}",
"@media(min-width:600px){.sx-box{border-radius:22px;margin-bottom:8vh}}"
].join("\n");
document.head.appendChild(s);
}

var sheetBox = null;
function openSheet(title, build) {
closeSheet();
var wrapEl = mk("div", "sx-sheet");
wrapEl.id = "sxSheet";
var box = mk("div", "sx-box");
box.setAttribute("role", "dialog");
box.setAttribute("aria-modal", "true");
var head = mk("div", "sx-h");
var b = mk("b", null, title);
var x = mk("button", "sx-x", "✕");
x.setAttribute("aria-label", "إغلاق");
x.addEventListener("click", closeSheet);
head.appendChild(b); head.appendChild(x);
box.appendChild(head);
wrapEl.appendChild(box);
wrapEl.addEventListener("click", function (e) { if (e.target === wrapEl) closeSheet(); });
document.body.appendChild(wrapEl);
sheetBox = wrapEl;
requestAnimationFrame(function () { wrapEl.classList.add("show"); });
build(box);
return box;
}
function closeSheet() {
if (!sheetBox) return;
var el = sheetBox;
sheetBox = null;
el.classList.remove("show");
setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 140);
}
document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });

function makeView(id, title, backTo) {
var v = mk("div", "view");
v.id = "view-" + id;
var head = mk("div", "vhead");
var back = mk("button", "vback");
back.setAttribute("aria-label", "رجوع");
back.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
back.addEventListener("click", function () { go(backTo || "more"); });
var t = mk("b", null, title);
var sp = mk("span", "vsp");
head.appendChild(back); head.appendChild(t); head.appendChild(sp);
v.appendChild(head);
var body = mk("div");
v.appendChild(body);
var host = document.querySelector(".wrap") || document.body;
host.appendChild(v);
return { root: v, body: body };
}
function iconSVG(paths) {
return '<svg viewBox="0 0 24 24" aria-hidden="true">' + paths + '</svg>';
}

var KKEY = "qr_x_kids";
var KIDS = readJSON(KKEY, { on: false, pin: "" });
var KIDS_ALLOW = ["kids", "radio", "quran", "adhkar", "qibla", "reciters",
"reciter", "stories", "favorites", "more", "search", "tasbih"];
function kidsSave() { writeJSON(KKEY, KIDS); }
function kidsApply() {
document.documentElement.classList.toggle("kids-on", !!KIDS.on);
var row = document.querySelector('[data-sx="kids"]');
if (row) {
var st = row.querySelector(".sx-chipst");
if (!st) { st = mk("span", "sx-chipst"); row.appendChild(st); }
st.textContent = KIDS.on ? "مفعّل" : "مُعطَّل";
st.style.display = "";
}
var meta = $("sxKidsMeta");
if (meta) meta.textContent = KIDS.on ? "مفعّل" : "مُعطَّل";
var sw = $("sxKidsSw");
if (sw) {
sw.classList.toggle("on", !!KIDS.on);
sw.setAttribute("aria-checked", KIDS.on ? "true" : "false");
}
var chg = $("sxKidsPinBtn");
if (chg) chg.textContent = KIDS.pin ? "تغيير الرقم السري" : "تحديد رقم سري";
markAdvanced();
}

function markAdvanced() {
var keepText = ["الأذكار", "القبلة", "رواد الإذاعة", "قصص الأنبياء", "المسبحة", "وضع الأطفال"];
all("#view-more .morelist button").forEach(function (b) {
if (b.getAttribute("data-sx")) return; 
var tx = (b.textContent || "").trim();
var keep = keepText.some(function (k) { return tx.indexOf(k) === 0; });
b.toggleAttribute("data-sx-adv", !keep);
});
all("#view-home .v2-t").forEach(function (t) {
var v = t.getAttribute("data-view");
var ok = v && ["adhkar", "qibla", "reciters", "quran", "stories"].indexOf(v) > -1;
t.toggleAttribute("data-sx-adv", !ok);
});
all("#view-settings .card").forEach(function (c) {
var tx = (c.textContent || "").trim();
var basic = tx.indexOf("الوضع الليلي") === 0 || tx.indexOf("المظهر") === 0;
c.toggleAttribute("data-sx-adv", !basic);
});
}

var guardLock = false;
var guardFires = 0;
function kidsGuard() {
if (!KIDS.on || guardLock) return;
var v = nowView();
if (!v || KIDS_ALLOW.indexOf(v) > -1) return;
guardLock = true;
guardFires++;
go("kids");
toast("وضع الأطفال مفعّل");
setTimeout(function () { guardLock = false; }, 600);
}
function kidsStart() {
var obs = new MutationObserver(function () { kidsGuard(); });
obs.observe(document.querySelector(".wrap") || document.body, {
subtree: true, attributes: true, attributeFilter: ["class"]
});
}
function buildKidsView() {
var v = makeView("kids", "وضع الأطفال", "home");
var badge = mk("div");
badge.innerHTML = '<span class="sx-badge"><i></i>وضع الأطفال مفعّل — المحتوى المتقدم مخفي</span>';
v.body.appendChild(badge);
var grid = mk("div", "sx-grid");
var items = [
{ lb: "إذاعة القرآن", to: "radio", p: '<path d="M4 9.5h16V20H4z"/><path d="M4 9.5 17.5 5v4.5"/><circle cx="12" cy="14.6" r="2.4"/>' },
{ lb: "المصحف", to: "quran", p: '<path d="M4 5.6c3-1 6-1 8 .8 2-1.8 5-1.8 8-.8V19c-3-1-6-1-8 .8-2-1.8-5-1.8-8-.8z"/><path d="M12 6.4v13.4"/>' },
{ lb: "قصص الأنبياء", to: "stories", p: '<path d="M5 4.5h9a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"/><path d="M8 20a3 3 0 0 1 0-6h9"/>' },
{ lb: "الأذكار", to: "adhkar", p: '<circle cx="12" cy="12" r="8"/><path d="M12 8.6v4.2l2.8 1.8"/>' },
{ lb: "المسبحة", to: "tasbih", p: '<circle cx="12" cy="5.6" r="1.6"/><circle cx="6.2" cy="9" r="1.6"/><circle cx="17.8" cy="9" r="1.6"/><circle cx="6.2" cy="15.6" r="1.6"/><circle cx="17.8" cy="15.6" r="1.6"/><circle cx="12" cy="19" r="1.6"/>' },
{ lb: "القبلة", to: "qibla", p: '<circle cx="12" cy="12" r="8"/><path d="M15.4 8.6l-2 4.8-4.8 2 2-4.8z"/>' }
];
items.forEach(function (it) {
var b = mk("button", "sx-kid");
b.setAttribute("aria-label", it.lb);
b.innerHTML = '<span class="g">' + iconSVG(it.p) + '</span><span class="lb">' + it.lb + '</span>';
b.addEventListener("click", function () { go(it.to); });
grid.appendChild(b);
});
v.body.appendChild(grid);
var out = mk("button", "btn", "الخروج من وضع الأطفال");
out.style.marginTop = "14px";
out.addEventListener("click", function () { kidsAskPin(); });
v.body.appendChild(out);
v.body.appendChild(mk("div", "noterow", "المحتوى المتقدم (الإعدادات، الأسماء الحسنى، التقويم، الأدعية) مخفي. الخروج يحتاج الرقم السري."));
}
function pinInput(box, label) {
if (label) box.appendChild(mk("label", "sx-lbl", label));
var inp = mk("input", "sx-in sx-pin");
inp.type = "tel";
inp.inputMode = "numeric";
inp.maxLength = 4;
inp.setAttribute("autocomplete", "off");
inp.setAttribute("placeholder", "----");
inp.addEventListener("input", function () { inp.value = inp.value.replace(/[^0-9]/g, "").slice(0, 4); });
box.appendChild(inp);
return inp;
}
function kidsSetPin(change) {
openSheet(change ? "تغيير رقم وضع الأطفال" : "وضع الأطفال", function (box) {
box.appendChild(mk("div", "sx-p", change
? "اكتب رقمًا سريًا جديدًا من 4 أرقام. الرقم القديم لا يتغيّر إلا بعد حفظ الجديد."
: "اكتب رقمًا سريًا من 4 أرقام. ستحتاجه لفتح وضع الأطفال والرجوع إلى التطبيق كاملًا."));
var inp = pinInput(box, "الرقم السري");
var row = mk("div", "sx-row");
var cancel = mk("button", "btn", "إلغاء");
cancel.addEventListener("click", closeSheet);
var ok = mk("button", "btn gold", change ? "احفظ الرقم" : "تفعيل وضع الأطفال");
ok.addEventListener("click", function () {
var p = inp.value.replace(/[^0-9]/g, "");
if (p.length !== 4) { toast("يجب أن يكون الرقم 4 أرقام"); inp.focus(); return; }
KIDS.pin = p;
if (!change) KIDS.on = true;
kidsSave();
closeSheet(); kidsApply();
if (!change) go("kids");
toast(change ? "تم تغيير الرقم السري" : "تم تفعيل وضع الأطفال");
});
row.appendChild(cancel); row.appendChild(ok);
box.appendChild(row);
box.appendChild(mk("div", "sx-p", "يُحفظ الرقم على الجهاز فقط، ولا يراه أي خادم. وإن نسيته، فثمة مخرج داخل شاشة القفل نفسها."));
setTimeout(function () { inp.focus(); }, 180);
});
}

var pinFails = 0, pinWait = 0;
function kidsAskPin(onOk) {
openSheet("قفل وضع الأطفال", function (box) {
box.appendChild(mk("div", "sx-p", "اكتب الرقم السري الذي حددته عند تفعيل وضع الأطفال."));
var inp = pinInput(box);
var err = mk("div", "sx-p", "");
err.style.color = "var(--gold-soft)";
box.appendChild(err);
var row = mk("div", "sx-row");
var cancel = mk("button", "btn", "إلغاء");
cancel.addEventListener("click", closeSheet);
var ok = mk("button", "btn gold", "قفل");
ok.addEventListener("click", function () {
if (pinWait > Date.now()) {
err.textContent = " انتظر " + Math.ceil((pinWait - Date.now()) / 1000) + " ثانية وأعد المحاولة";
return;
}
if (inp.value === KIDS.pin) {
pinFails = 0;
KIDS.on = false; kidsSave(); closeSheet(); kidsApply(); go("more");
toast("تم إغلاق وضع الأطفال");
if (typeof onOk === "function") { try { onOk(); } catch (e) { } }
return;
}
pinFails++;
if (pinFails >= 5) {
pinFails = 0;
pinWait = Date.now() + 30000;
err.textContent = "5 محاولات خاطئة — انتظر 30 ثانية";
buzz(60);
} else {
err.textContent = "الرقم غير صحيح، جرّب مرة أخرى (" + pinFails + " من 5)";
buzz(30);
}
inp.value = ""; inp.focus();
});
row.appendChild(cancel); row.appendChild(ok);
box.appendChild(row);

var forgot = mk("button", "btn", "نسيت الرقم السري؟");
forgot.style.marginTop = "10px";
forgot.addEventListener("click", function () { kidsForgot(); });
box.appendChild(forgot);
setTimeout(function () { inp.focus(); }, 180);
});
}
function kidsForgot() {
openSheet("نسيت رقم وضع الأطفال", function (box) {
box.appendChild(mk("div", "sx-p", "لا توجد طريقة لمعرفة الرقم (يُحفظ على جهازك فقط). والحل أن نغلق وضع الأطفال ونمسح رقمه، ويبقى كل شيء آخر كما هو: المفضلة، الإحصائيات، الإعدادات."));
box.appendChild(mk("label", "sx-lbl", "للتأكيد اكتب كلمة «مسح»"));
var inp = mk("input", "sx-in");
inp.setAttribute("placeholder", "مسح");
inp.setAttribute("autocomplete", "off");
box.appendChild(inp);
var row = mk("div", "sx-row");
var cancel = mk("button", "btn", "إلغاء");
cancel.addEventListener("click", closeSheet);
var yes = mk("button", "btn sx-warn", "أغلق وضع الأطفال");
yes.disabled = true;
yes.style.opacity = ".55";
inp.addEventListener("input", function () {
var good = inp.value.trim() === "مسح";
yes.disabled = !good;
yes.style.opacity = good ? "1" : ".55";
});
yes.addEventListener("click", function () {
if (inp.value.trim() !== "مسح") { buzz(30); return; }
KIDS.on = false; KIDS.pin = ""; kidsSave();
pinFails = 0; pinWait = 0;
closeSheet(); kidsApply(); go("more");
toast("تم إغلاق وضع الأطفال ومسح الرقم");
});
row.appendChild(cancel); row.appendChild(yes);
box.appendChild(row);
box.appendChild(mk("div", "sx-p", "للرجوع إلى وضع الأطفال مرة أخرى، حدِّد رقمًا جديدًا من الإعدادات ← وضع الأطفال."));
setTimeout(function () { inp.focus(); }, 180);
});
}
function kidsOpen() {
if (KIDS.on) { kidsAskPin(); return; }
if (!KIDS.pin) { kidsSetPin(); return; }
openSheet("وضع الأطفال", function (box) {
box.appendChild(mk("div", "sx-p", "وضع الأطفال يخفي المحتوى المتقدم ويترك الأساسيات فقط: الإذاعة، المصحف، القصص، الأذكار، المسبحة، القبلة."));
var row = mk("div", "sx-row");
var cancel = mk("button", "btn", "إلغاء");
cancel.addEventListener("click", closeSheet);
var ok = mk("button", "btn gold", "تفعيل");
ok.addEventListener("click", function () {
KIDS.on = true; kidsSave(); closeSheet(); kidsApply(); go("kids");
toast("تم تفعيل وضع الأطفال");
});
row.appendChild(cancel); row.appendChild(ok);
box.appendChild(row);
});
}

var TKEY = "qr_x_tasbih";
var TAS = readJSON(TKEY, { n: 0, target: 33, total: 0, dhikr: 0 });
var DHIKR = [
{ t: "سُبْحَانَ اللَّه", g: 33 },
{ t: "الْحَمْدُ لِلَّه", g: 33 },
{ t: "اللَّهُ أَكْبَر", g: 34 },
{ t: "لَا إِلَهَ إِلَّا اللَّه", g: 100 },
{ t: "أَسْتَغْفِرُ اللَّه", g: 100 }
];
function tasSave() { writeJSON(TKEY, TAS); }
function buildTasbihView() {
var v = makeView("tasbih", "المسبحة", "more");
var card = mk("div", "card");
var head = mk("div", "shead");
var t = mk("div", "stitle", "عدّاد التسبيح");
var m = mk("div", "smeta");
m.id = "sxTasMeta";
head.appendChild(t); head.appendChild(m);
card.appendChild(head);
var wrapTap = mk("div", "sx-tapwrap");
var btn = mk("button", "sx-tap");
btn.id = "sxTap";
btn.setAttribute("aria-label", "سبّح");
btn.innerHTML = '<svg class="sx-ring" viewBox="0 0 100 100" aria-hidden="true">' +
'<circle class="sx-arc" id="sxArc" cx="50" cy="50" r="47" transform="rotate(-90 50 50)" stroke-dasharray="295.3" stroke-dashoffset="295.3"/></svg>' +
'<span class="n" id="sxCount">0</span><span class="t" id="sxDhikr">سُبْحَانَ اللَّه</span>';
btn.addEventListener("click", function () {
TAS.n++; TAS.total++;
buzz(12);
if (TAS.target > 0 && TAS.n >= TAS.target) { buzz([40, 60, 40]); toast("تمّ العدد " + TAS.target); }
tasSave(); tasRender();
});
wrapTap.appendChild(btn);
card.appendChild(wrapTap);
var chips = mk("div", "sx-chips");
chips.id = "sxDhikrChips";
DHIKR.forEach(function (d, i) {
var c = mk("button", "chip", d.t);
c.setAttribute("data-d", String(i));
c.addEventListener("click", function () {
TAS.dhikr = i; TAS.target = d.g; TAS.n = 0; tasSave(); tasRender();
});
chips.appendChild(c);
});
card.appendChild(chips);
var tchips = mk("div", "sx-chips");
[33, 99, 100, 0].forEach(function (n) {
var c = mk("button", "chip", n ? "الهدف " + n : "بدون هدف");
c.setAttribute("data-t", String(n));
c.addEventListener("click", function () { TAS.target = n; tasSave(); tasRender(); });
tchips.appendChild(c);
});
card.appendChild(tchips);
var row = mk("div", "sx-row");
var zero = mk("button", "btn", "تصفير العدّاد");
zero.addEventListener("click", function () {
TAS.n = 0; tasSave(); tasRender(); toast("تم تصفير العدّاد");
});
row.appendChild(zero);
card.appendChild(row);
v.body.appendChild(card);
v.body.appendChild(mk("div", "noterow", "العدّاد يُحفظ تلقائيًا، ويكمل من حيث توقفت حتى إذا أغلقت التطبيق."));
return v;
}
function tasRender() {
var n = $("sxCount"), arc = $("sxArc"), dk = $("sxDhikr"), meta = $("sxTasMeta");
if (n) n.textContent = String(TAS.n);
if (dk) dk.textContent = DHIKR[TAS.dhikr] ? DHIKR[TAS.dhikr].t : DHIKR[0].t;
if (meta) meta.textContent = TAS.target > 0 ? ("من " + TAS.target + " · إجمالي " + TAS.total) : ("إجمالي " + TAS.total);
if (arc) {
var pct = TAS.target > 0 ? Math.min(1, TAS.n / TAS.target) : 0;
arc.setAttribute("stroke-dashoffset", String(Math.round(295.3 * (1 - pct) * 10) / 10));
}
all("#sxDhikrChips .chip").forEach(function (c) {
c.classList.toggle("sel", Number(c.getAttribute("data-d")) === Number(TAS.dhikr));
});
all("#view-tasbih .sx-chips .chip[data-t]").forEach(function (c) {
c.classList.toggle("sel", Number(c.getAttribute("data-t")) === Number(TAS.target));
});
}

var LKEY = "qr_x_last5";
var LAST = readJSON(LKEY, []);
if (!Array.isArray(LAST)) LAST = [];
var lastKey = "";
function lastSave() { writeJSON(LKEY, LAST.slice(0, 5)); }
function sname(n) {
try { return QR.surahName ? QR.surahName(Number(n)) : ("سورة " + n); }
catch (e) { return "سورة " + n; }
}
function ago(ts) {
var d = Math.max(0, Date.now() - Number(ts || 0));
var mn = Math.floor(d / 60000);
if (mn < 1) return "الآن";
if (mn < 60) return "من " + mn + " د";
var h = Math.floor(mn / 60);
if (h < 24) return "من " + h + " س";
return "من " + Math.floor(h / 24) + " ي";
}
function lastTrack() {
var st = null;
try { st = QR.state ? QR.state() : null; } catch (e) { st = null; }
if (!st || !st.S || !st.S.quran) return;
var s = Number((st.surah && st.surah.number) || st.S.quran.surah || 0);
var a = Number(st.S.quran.ayah || 0);
if (!s || s < 1) return;
if (!a && st.ayahs && st.ayahs.length) a = Number(st.ayahs[0].numberInSurah || 0);
if (!a) a = 1;
var k = s + ":" + a;
if (k === lastKey) return;
lastKey = k;
var txt = "";
var arr = st.ayahs || [];
for (var i = 0; i < arr.length; i++) {
if (arr[i] && Number(arr[i].numberInSurah) === a) { txt = String(arr[i].text || ""); break; }
}
LAST = LAST.filter(function (x) { return (x.s + ":" + x.a) !== k; });
LAST.unshift({ s: s, a: a, t: Date.now(), x: txt.slice(0, 160) });
LAST = LAST.slice(0, 5);
lastSave();
lastRender();
}
function buildLastView() {
var v = makeView("last5", "آخر خمس آيات", "more");
var card = mk("div", "card");
var head = mk("div", "shead");
head.appendChild(mk("div", "stitle", "آخر المواضع التي توقفت عندها"));
card.appendChild(head);
var host = mk("div", "sx-l5");
host.id = "sxLastList";
card.appendChild(host);
v.body.appendChild(card);
v.body.appendChild(mk("div", "noterow", "يُسجَّل تلقائيًا كلما فتحت آية أو تنقلت في المصحف. اضغط على أي واحدة لفتحها."));
return v;
}
function lastRender() {
var host = $("sxLastList");
if (!host) return;
host.innerHTML = "";
if (!LAST.length) {
host.appendChild(mk("div", "sx-empty", "لم تفتح المصحف بعد. أول آية تقرأها ستظهر هنا."));
return;
}
LAST.forEach(function (x, i) {
var b = mk("button", "sx-l5i");
b.setAttribute("aria-label", sname(x.s) + " آية " + x.a);
var nm = sname(x.s) + " · آية " + x.a;
b.innerHTML = '<span class="num">' + (i + 1) + '</span>' +
'<span class="m"><span class="nm">' + nm + '</span>' +
(x.x ? '<span class="tx">' + x.x.replace(/</g, "&lt;") + '</span>' : '') + '</span>' +
'<span class="tm">' + ago(x.t) + '</span>';
b.addEventListener("click", function () {
try { QR.openSurah(Number(x.s), Number(x.a)); } catch (e) { toast("تعذّر فتح الآية"); }
});
host.appendChild(b);
});
}


var STORE_URL = "";
var SHARE_TXT = "إذاعة القرآن الكريم — بث مباشر، مصحف بالصوت، أذكار، قبلة، ومواقيت الصلاة. يعمل دون حساب.";
function shareApp() {
share({ title: "إذاعة القرآن الكريم", text: SHARE_TXT, url: appUrl() }, "تم نسخ رابط التطبيق");
}
function shareOpen() {
openSheet("مشاركة التطبيق", function (box) {
box.appendChild(mk("div", "sx-p", "أرسل الرابط إلى من تحب — يفتح مباشرة دون تثبيت."));
var pre = mk("div", "sx-pre", appUrl());
pre.id = "sxShareUrl";
pre.dir = "ltr";
box.appendChild(pre);
var row = mk("div", "sx-row");
var cp = mk("button", "btn", "نسخ الرابط");
cp.addEventListener("click", function () { copyText(appUrl(), "تم نسخ رابط التطبيق", "تعذّر النسخ — حدِّد الرابط يدويًا"); });
var sh = mk("button", "btn gold", "مشاركة");
sh.addEventListener("click", function () { shareApp(); });
row.appendChild(cp); row.appendChild(sh);
box.appendChild(row);
var row2 = mk("div", "sx-row");
var wa = mk("button", "btn", "واتساب");
wa.addEventListener("click", function () {
window.open("https://wa.me/?text=" + encodeURIComponent(SHARE_TXT + "\n" + appUrl()), "_blank", "noopener");
});
var close = mk("button", "btn", "إغلاق");
close.addEventListener("click", closeSheet);
row2.appendChild(wa); row2.appendChild(close);
box.appendChild(row2);
box.appendChild(mk("div", "sx-p", "إن كان المتصفح لا يدعم المشاركة الأصلية، فإن «مشاركة» تنسخ الرابط لترسله بنفسك."));
});
}
function rateApp() {
share({
title: "إذاعة القرآن الكريم",
text: "أستمع إلى القرآن على هذا التطبيق كل يوم: إذاعة مباشرة ومصحف وأذكار ومواقيت. جرّبه وأخبرني برأيك.",
url: appUrl()
}, "تم نسخ نص التقييم");
}
function rateOpen() {
openSheet("تقييم التطبيق", function (box) {
if (STORE_URL) {
box.appendChild(mk("div", "sx-p", "التطبيق على المتجر — التقييم هناك يساعد آخرين على إيجاده."));
var goStore = mk("button", "btn gold", "افتح صفحة التطبيق في المتجر");
goStore.addEventListener("click", function () { window.open(STORE_URL, "_blank", "noopener"); });
box.appendChild(goStore);
var cp0 = mk("button", "btn", "نسخ رابط المتجر");
cp0.addEventListener("click", function () { copyText(STORE_URL, "تم نسخ رابط المتجر", "تعذّر النسخ"); });
box.appendChild(cp0);
return;
}
box.appendChild(mk("div", "sx-p", "التطبيق ليس على App Store ولا Google Play بعد، فلا توجد صفحة تقييم رسمية الآن. وبمجرد نزوله، يفتح هذا الزر صفحة المتجر مباشرة."));
box.appendChild(mk("div", "sx-p", "إلى أن ينزل: شارك التطبيق مع من تعرفه، وهذا أفضل تقييم الآن."));
var row = mk("div", "sx-row");
var close = mk("button", "btn", "إغلاق");
close.addEventListener("click", closeSheet);
var sh = mk("button", "btn gold", "شارك التطبيق");
sh.addEventListener("click", function () { closeSheet(); shareOpen(); });
row.appendChild(close); row.appendChild(sh);
box.appendChild(row);
});
}


var REPORT_TO = { mail: "seragsayed29@gmail.com", wa: "" };
var KINDS = ["مشكلة في التشغيل أو الصوت", "مشكلة في المصحف أو القراءة", "مشكلة في المواقيت أو الأذان",
"مشكلة في الشكل أو الواجهة", "مشكلة في الإعدادات", "شيء آخر"];
function diagBlock() {
return [
"— بيانات الجهاز —",
"النسخة: " + appVersion(),
"الذاكرة المؤقتة: " + DIAG.cache,
"الجهاز: " + deviceLine(),
"المتصفح: " + String(navigator.userAgent || "—").slice(0, 180),
"المظهر: " + modeLine(),
"المدينة: " + cityLine(),
"الاتصال: " + netLine(),
"المساحة المستخدمة: " + (DIAG.space || "—"),
"الشاشة الحالية: " + viewAr(nowView()),
"آخر الشاشات: " + (DIAG.views.length ? DIAG.views.map(viewAr).join(" ← ") : "—"),
"آخر خطأ: " + (DIAG.err || "لا يوجد"),
"الوقت: " + stamp(),
"الرابط: " + appUrl().replace(/^https?:\/\//, "")
].join("\n");
}
function reportText(kind, desc) {
return "إبلاغ عن مشكلة — إذاعة القرآن الكريم\n" +
"النوع: " + (kind || KINDS[0]) + "\n" +
"الوصف: " + (desc || "—") + "\n\n" + diagBlock();
}
function reportOpen() {
openSheet("الإبلاغ عن مشكلة", function (box) {
box.appendChild(mk("div", "sx-p", "اذكر ما حدث. البيانات أدناه تُكتب تلقائيًا (النسخة، والجهاز، والشاشة التي حدثت فيها المشكلة، وآخر خطأ)."));
box.appendChild(mk("label", "sx-lbl", "نوع المشكلة"));
var sel = mk("select", "sx-sel");
KINDS.forEach(function (k, i) {
var o = mk("option", null, k);
o.value = String(i);
sel.appendChild(o);
});
box.appendChild(sel);
box.appendChild(mk("label", "sx-lbl", "الوصف"));
var ta = mk("textarea", "sx-ta");
ta.setAttribute("placeholder", "مثال: الصوت ينقطع عند فتح المصحف");
box.appendChild(ta);
box.appendChild(mk("label", "sx-lbl", "الرسالة التي ستُرسل"));
var pre = mk("div", "sx-pre");
pre.id = "sxRepPre";
box.appendChild(pre);
function refresh() { pre.textContent = reportText(KINDS[Number(sel.value)] || KINDS[0], ta.value.trim()); }
sel.addEventListener("change", refresh);
ta.addEventListener("input", refresh);
refresh();
var row = mk("div", "sx-row");
var ml = mk("button", "btn gold", "إرسال بإيميل");
ml.addEventListener("click", function () {
var sub = encodeURIComponent("إبلاغ — إذاعة القرآن — v" + appVersion());
var body = encodeURIComponent(pre.textContent);
location.href = "mailto:" + REPORT_TO.mail + "?subject=" + sub + "&body=" + body;
});
var wa = mk("button", "btn", "واتساب");
wa.addEventListener("click", function () {
var url = REPORT_TO.wa ? ("https://wa.me/" + REPORT_TO.wa + "?text=" + encodeURIComponent(pre.textContent))
: ("https://wa.me/?text=" + encodeURIComponent(pre.textContent));
window.open(url, "_blank", "noopener");
});
row.appendChild(ml); row.appendChild(wa);
box.appendChild(row);
var row2 = mk("div", "sx-row");
var cp = mk("button", "btn", "نسخ الرسالة");
cp.addEventListener("click", function () { copyText(pre.textContent, "تم نسخ الرسالة", "تعذّر النسخ — حدّد النص وانسخه يدويًا"); });
var cpd = mk("button", "btn", "نسخ بيانات الجهاز");
cpd.addEventListener("click", function () { copyText(diagBlock(), "تم نسخ بيانات الجهاز", "تعذّر النسخ"); });
row2.appendChild(cp); row2.appendChild(cpd);
box.appendChild(row2);
box.appendChild(mk("div", "sx-p", "يفتح البريد تطبيق البريد على جهازك والرسالة جاهزة — ولا تُرسل وحدها. ولا يوجد خادم يأخذ بياناتك."));
});
}

function buildAboutView() {
var v = makeView("about", "حول التطبيق", "more");
var card = mk("div", "card");
var head = mk("div", "shead");
head.appendChild(mk("div", "stitle", "إذاعة القرآن الكريم"));
head.appendChild(mk("div", "smeta", "v" + appVersion()));
card.appendChild(head);
card.appendChild(mk("div", "sx-p", "بث مباشر لإذاعة القرآن الكريم، مصحف بالصوت، أذكار، قبلة، ومواقيت الصلاة. صوت فقط، بلا موسيقى."));
function arow(label, val) {
var r = mk("div", "sx-arow");
r.appendChild(mk("span", null, label));
r.appendChild(mk("b", null, val));
card.appendChild(r);
}
arow("النسخة", "v" + appVersion()); 
arow("الجهاز", deviceLine());
arow("الرابط", appUrl().replace(/^https?:\/\//, "").replace(/\/$/, ""));
v.body.appendChild(card);
var store = mk("div", "sx-arow");
store.appendChild(mk("span", null, "رابط المتجر"));
store.appendChild(mk("b", null, STORE_URL ? "متاح" : "مؤقت — لم يُنشر بعد"));
card.appendChild(store);
v.body.appendChild(card);
var acts = mk("div", "card");
var ah = mk("div", "shead");
ah.appendChild(mk("div", "stitle", "شارك التطبيق"));
acts.appendChild(ah);
var rate = mk("button", "btn gold", STORE_URL ? "قيّم التطبيق على المتجر" : "تقييم التطبيق (مؤقت)");
rate.addEventListener("click", rateOpen);
acts.appendChild(rate);
var sh = mk("button", "btn", "مشاركة التطبيق");
sh.addEventListener("click", shareOpen);
acts.appendChild(sh);
var rp = mk("button", "btn", "الإبلاغ عن مشكلة");
rp.addEventListener("click", reportOpen);
acts.appendChild(rp);
acts.appendChild(mk("div", "noterow", "إذا كان المتصفح لا يدعم المشاركة، يُنسخ الرابط وترسله بنفسك."));
v.body.appendChild(acts);
return v;
}

function resetOpen() {
openSheet("إعادة تعيين التطبيق", function (box) {
box.appendChild(mk("div", "sx-p", "سيُحذف كل شيء ويعود التطبيق كما في أول مرة:"));
var list = mk("div", "sx-pre",
"• المظهر والوضع الليلي\n" +
"• المدينة وطريقة الحساب\n" +
"• التنبيهات قبل الأذان\n" +
"• المفضلة وإحصائيات القراءة وآخر موضع\n" +
"• المسبحة وآخر خمس آيات\n" +
"• وضع الأطفال والرقم السري\n" +
"• أي بيانات محفوظة من الإضافات");
list.style.whiteSpace = "pre-wrap";
box.appendChild(list);
box.appendChild(mk("div", "sx-p", "لا يمكن استرجاع ما مُسح. والنسخة المحفوظة على الجهاز ستُحذف أيضًا."));
var row = mk("div", "sx-row");
var cancel = mk("button", "btn gold", "إلغاء");
cancel.addEventListener("click", closeSheet);
var ok = mk("button", "btn sx-warn", "امسح كل شيء");
ok.addEventListener("click", function () {
closeSheet();
toast("جارٍ إعادة التعيين…");
try { localStorage.clear(); } catch (e) { }
try { sessionStorage.clear(); } catch (e) { }
var jobs = [];
if (window.caches && caches.keys) {
jobs.push(caches.keys().then(function (ks) {
return Promise.all(ks.map(function (k) { return caches.delete(k); }));
}).catch(function () { }));
}
if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
return Promise.all(rs.map(function (r) { return r.unregister(); }));
}).catch(function () { }));
}
Promise.all(jobs).then(function () { location.reload(); }, function () { location.reload(); });
});
row.appendChild(cancel); row.appendChild(ok);
box.appendChild(row);
});
}
function installSettings() {
var old = $("resetBtn");
if (!old || $("sxResetBtn")) return;
var card = old.closest(".card") || old.parentNode;
var b = mk("button", "btn", "إعادة تعيين التطبيق (مسح كل شيء)");
b.id = "sxResetBtn";
b.style.marginTop = "8px";
b.addEventListener("click", resetOpen);
if (old.nextSibling) card.insertBefore(b, old.nextSibling); else card.appendChild(b);
var note = mk("div", "noterow", "المسح الشامل يزيل كل شيء: المفضلة، والإحصائيات، والمسبحة، ووضع الأطفال ورقمه، والنسخة المحفوظة — ويعود التطبيق كما في أول مرة. ويلزم تأكيد بكلمة مكتوبة.");
card.appendChild(note);
}

function buildKidsCard() {
if ($("sxKidsCard")) return;
var view = $("view-settings");
if (!view) return;
var c = mk("div", "card");
c.id = "sxKidsCard";
c.setAttribute("data-sh-sec", "privacy");
var head = mk("div", "shead");
head.appendChild(mk("div", "stitle", "وضع الأطفال"));
var meta = mk("div", "smeta", KIDS.on ? "مفعّل" : "مُعطَّل");
meta.id = "sxKidsMeta";
head.appendChild(meta);
c.appendChild(head);
var row = mk("div", "srow2");
row.appendChild(mk("label", null, "الأساسيات فقط + قفل بالرقم"));
var sw = mk("button", "sw" + (KIDS.on ? " on" : ""));
sw.id = "sxKidsSw";
sw.type = "button";
sw.setAttribute("role", "switch");
sw.setAttribute("aria-checked", KIDS.on ? "true" : "false");
sw.setAttribute("aria-label", "وضع الأطفال");
sw.appendChild(mk("i"));
sw.addEventListener("click", function () {
if (KIDS.on) { kidsAskPin(); return; }
if (!KIDS.pin) { kidsSetPin(false); return; }
KIDS.on = true; kidsSave(); kidsApply(); go("kids");
toast("تم تفعيل وضع الأطفال");
});
row.appendChild(sw);
c.appendChild(row);
var pin = mk("button", "btn", KIDS.pin ? "تغيير الرقم السري" : "تحديد رقم سري");
pin.id = "sxKidsPinBtn";
pin.addEventListener("click", function () {
if (!KIDS.pin) { kidsSetPin(false); return; }
kidsAskPin(function () { kidsSetPin(true); });
});
c.appendChild(pin);
var open = mk("button", "btn", "افتح شاشة الأطفال");
open.addEventListener("click", function () {
if (!KIDS.on) { toast("فعّل وضع الأطفال أولًا"); return; }
go("kids");
});
c.appendChild(open);
c.appendChild(mk("div", "noterow", "يخفي الإعدادات والبحث والمفضلة والأدوات المتقدمة (الأسماء الحسنى، التقويم، الأدعية، الختمة، التلاوات) ويترك: الإذاعة، والمصحف، والقصص، والأذكار، والمسبحة، والقبلة. والخروج منه يحتاج الرقم السري."));
view.appendChild(c);
}

function resetGuard() {
document.addEventListener("click", function (e) {
var b = e.target && e.target.closest ? e.target.closest("#shSheet .sx-warn, #sxSheet .sx-warn") : null;
if (!b) return;
if (!/امسح كل (حاجة|شيء)/.test(b.textContent || "")) return;
if (navigator.onLine === false) {
e.preventDefault();
e.stopPropagation();
toast("يلزم اتصال قبل المسح — يُمسح المخزَّن، ولن يفتح التطبيق دون اتصال");
}
}, true);
}

function moreRow(attr, label, fn, adv) {
var b = mk("button");
b.setAttribute(attr, "1");
b.innerHTML = label + '<span class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></span>';
if (adv) b.setAttribute("data-sx-adv", "");
b.addEventListener("click", fn);
return b;
}

function dedupe22() {
var dup = document.querySelector('#view-more .morelist button[data-m22="recent"]');
if (dup && dup.parentNode) dup.parentNode.removeChild(dup);
}

var MOREGROUPS = [
{ t: "الاستماع", k: ["ax:recitations", "ax:queue", "ax:compare", "view:reciters", "p21:dl"] },
{ t: "العبادات والذكر", k: ["sx:tasbih", "view:adhkar", "view:qibla", "sx:last5", "sgo:duas", "names", "q24:khatma", "worship"] },
{ t: "القرآن والورد", k: ["sgo:verse", "sgo:challenge", "sgo:quiz", "sgo:badges", "sgo:share", "view:stories", "view:sira", "view:tajweed", "cal", "sgo:ask"] },
{ t: "التطبيق", k: ["kids", "sx:report", "sx:share", "sx:about", "view:settings"] }
];
function rowKey(b) {
if (b.hasAttribute("data-axgo")) return "ax:" + b.getAttribute("data-axgo");
if (b.hasAttribute("data-q24")) return "q24:" + b.getAttribute("data-q24");
if (b.hasAttribute("data-px-cal")) return "cal";
if (b.hasAttribute("data-px-names")) return "names";
if (b.hasAttribute("data-px-worship")) return "worship";
if (b.hasAttribute("data-p21")) return "p21:" + b.getAttribute("data-p21");
if (b.hasAttribute("data-sgo")) return "sgo:" + b.getAttribute("data-sgo");
if (b.hasAttribute("data-sx")) {
var v = b.getAttribute("data-sx");
if (v === "kids") return "kids";
return v && v !== "1" ? "sx:" + v : "sx:?";
}
if (b.hasAttribute("data-view")) return "view:" + b.getAttribute("data-view");
return "raw:" + (b.textContent || "").replace(/\s+/g, " ").trim();
}
function organizeMore() {
var list = document.querySelector("#view-more .morelist");
if (!list || list.__org) return;
var rows = all("#view-more .morelist > button");
if (!rows.length) return;
var byKey = {};
rows.forEach(function (b) { var k = rowKey(b); (byKey[k] = byKey[k] || []).push(b); });
var taken = [], seq = [];
MOREGROUPS.forEach(function (g) {
var items = [];
g.k.forEach(function (k) {
(byKey[k] || []).forEach(function (b) {
if (taken.indexOf(b) < 0) { taken.push(b); items.push(b); }
});
});
if (items.length) seq.push({ t: g.t, items: items });
});
var rest = rows.filter(function (b) { return taken.indexOf(b) < 0; });
if (rest.length) seq.push({ t: "أمور أخرى", items: rest });
var want = [];
seq.forEach(function (g) {
want.push("T:" + g.t);
g.items.forEach(function (b) { want.push(b); });
});
var cur = [];
Array.prototype.slice.call(list.children).forEach(function (c) {
if (c.tagName === "BUTTON") cur.push(c);
else if (c.getAttribute && c.getAttribute("data-sx-sec")) cur.push("T:" + c.getAttribute("data-sx-sec"));
});
var same = cur.length === want.length && want.every(function (w, i) { return w === cur[i]; });
if (same) { updateMoreSecs(); return; }
list.__org = true;
all("#view-more .morelist > .secttl").forEach(function (t) { if (t.parentNode) t.parentNode.removeChild(t); });
seq.forEach(function (g) {
var t = mk("div", "secttl", g.t);
t.setAttribute("data-sx-sec", g.t);
list.appendChild(t);
g.items.forEach(function (b) { list.appendChild(b); });
});
list.__org = false;
updateMoreSecs();
}

function updateMoreSecs() {
var kids = document.documentElement.classList.contains("kids-on");
all("#view-more .morelist > .secttl").forEach(function (t) {
var any = false, n = t.nextElementSibling;
while (n && !(n.classList && n.classList.contains("secttl"))) {
if (n.tagName === "BUTTON" && !(kids && n.hasAttribute("data-sx-adv"))) any = true;
n = n.nextElementSibling;
}
t.style.display = any ? "" : "none";
});
}

function isolateMore() {
var old = document.querySelector("#view-more .morelist");
if (!old || !old.parentNode) return;
var fresh = mk("div", "morelist");
fresh.id = "sxMoreList";
old.parentNode.insertBefore(fresh, old);
while (old.firstChild) fresh.appendChild(old.firstChild);
if (old.parentNode) old.parentNode.removeChild(old);
if (window.MutationObserver) {
new MutationObserver(function () {
if (!old.children.length) return;
Array.prototype.slice.call(old.children).forEach(function (c) { fresh.appendChild(c); });
organizeMore();
}).observe(old, { childList: true });
}
organizeMore();
}
function installMore() {
var more = document.querySelector("#view-more .morelist");
if (!more || more.querySelector("[data-sx]")) return;
var rows = [
moreRow("data-sx", "المسبحة", function () { go("tasbih"); tasRender(); }, false),
moreRow("data-sx", "آخر خمس آيات", function () { go("last5"); lastRender(); }, true),
moreRow("data-sx", "وضع الأطفال", kidsOpen, false),
moreRow("data-sx", "الإبلاغ عن مشكلة", reportOpen, true),
moreRow("data-sx", "مشاركة التطبيق", shareOpen, true)
];
rows[0].setAttribute("data-sx", "tasbih");
rows[1].setAttribute("data-sx", "last5");
rows[2].setAttribute("data-sx", "kids");
rows[3].setAttribute("data-sx", "report");
rows[4].setAttribute("data-sx", "share");

var kidsRow = rows[2];
kidsRow.innerHTML = '<span class="sx-rowlbl">وضع الأطفال</span>' +
'<span class="sx-chipst">' + (KIDS.on ? "مفعّل" : "مُعطَّل") + '</span>' +
'<span class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></span>';
var about = moreRow("data-sx", "حول التطبيق", function () { go("about"); }, true);
about.setAttribute("data-sx", "about");
rows.concat([about]).forEach(function (r) { more.appendChild(r); });
dedupe22();
isolateMore();
organizeMore();
}

function navGuard() {
var nav = document.querySelector(".nav");
if (!nav) return;
nav.addEventListener("click", function (e) {
if (!KIDS.on) return;
var b = e.target && e.target.closest ? e.target.closest('button[data-view="home"]') : null;
if (!b) return;
e.preventDefault();
e.stopPropagation();
go("kids");
}, true);
}

function wrapShow() {
if (!QR.showView || QR.showView.__sxWrapped) return;
var orig = QR.showView;
var wrapped = function (name) {
if (KIDS.on && KIDS_ALLOW.indexOf(String(name)) < 0) { guardFires++; return orig.call(QR, "kids"); }
trackView(name);
return orig.apply(QR, arguments);
};
wrapped.__sxWrapped = true;
QR.showView = wrapped;
}
function watchMore() {
var more = document.querySelector("#view-more .morelist");
if (!more || !window.MutationObserver) return;
var t = null;
var mo = new MutationObserver(function () {
markAdvanced(); dedupe22(); updateMoreSecs();
if (t) clearTimeout(t);
t = setTimeout(function () { organizeMore(); }, 80);
});
mo.observe(more, { childList: true });
}
function init() {
css();
buildKidsView();
buildTasbihView();
buildLastView();
buildAboutView();
buildKidsCard();
installMore();
installSettings();
kidsApply();
tasRender();
lastRender();
watchMore();
navGuard();
kidsStart();
wrapShow();
resetGuard();
diagAsync();
trackView(nowView());
setInterval(kidsGuard, 900);
setTimeout(markAdvanced, 400);
setTimeout(markAdvanced, 1400);
setTimeout(markAdvanced, 2800);
setTimeout(organizeMore, 900);
setTimeout(organizeMore, 2200);
setTimeout(function () { isolateMore(); organizeMore(); }, 3000);
setTimeout(function () { isolateMore(); organizeMore(); }, 4500);
setTimeout(function () { buildKidsCard(); }, 1600);
if (KIDS.on) setTimeout(function () { go("kids"); }, 260);

setInterval(function () {
if (document.visibilityState === "hidden") return;
lastTrack();
}, 1500);
}

window.SX = {
kids: function () { return KIDS; },
kidsOpen: kidsOpen, kidsAskPin: kidsAskPin, kidsApply: kidsApply,
kidsForgot: kidsForgot, kidsCard: buildKidsCard,
report: reportOpen, reset: resetOpen, share: shareOpen, rate: rateOpen,
reportText: reportText, diag: diagBlock,
tasbih: function () { return TAS; }, last: function () { return LAST; },
text: function (k, d) { return reportText(k, d); },
organizeMore: organizeMore, moreRows: function () { return all("#view-more .morelist > button"); },
markAdvanced: markAdvanced, closeSheet: closeSheet,
guardFires: function () { return guardFires; }
};
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
})();


(function () {
function arNum(v) {
return String(v == null ? "" : v).replace(/[0-9]/g, function (c) { return "0123456789"[+c]; });
}

function fixDigits(root) {
var walk = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, null);
var n;
while ((n = walk.nextNode())) {
if (n.nodeValue && /10 ث/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/10 ث/g, "10 ث");
}
}


function pinVersion() {
var v = window.QR_VERSION;
if (!v) return;
v = String(v);
try {
var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n;
while ((n = w.nextNode())) {
if (n.nodeValue && /^\s*v?237\s*$/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace("237", v);
}
} catch (e) {}
}
pinVersion();
setTimeout(pinVersion, 0);
setTimeout(pinVersion, 800);
setTimeout(pinVersion, 2500);
document.addEventListener("click", function () { setTimeout(pinVersion, 60); }, true);

function dropAboutShare() {
var v = document.getElementById("view-about");
if (!v) return;
Array.prototype.forEach.call(v.querySelectorAll("button,a"), function (b) {
var t = (b.textContent || "").replace(/\s+/g, " ").trim();
if (t === "مشاركة التطبيق" && b.parentNode) b.parentNode.removeChild(b);
});
}
dropAboutShare();
setTimeout(dropAboutShare, 700);
setTimeout(dropAboutShare, 2200);
document.addEventListener("click", function () { setTimeout(dropAboutShare, 120); }, true);

function fixTasbih() {
var c = document.getElementById("sxCount");
if (!c) return;
if (c.textContent === "٠" || c.textContent === "0") {
c.textContent = "ابدأ";
c.style.fontSize = "30px";
c.style.fontWeight = "600";
c.style.opacity = ".55";
} else {
c.style.fontSize = "";
c.style.fontWeight = "";
c.style.opacity = "";
}
}


function run() {
try { fixDigits(); } catch (e) {}
try { fixTasbih(); } catch (e) {}
}
function boot() {
run();
try {
var __opts = { childList: true, subtree: true, characterData: true };
var __mo = new MutationObserver(function (muts) {

var targets = [];
for (var i = 0; i < muts.length; i++) {
var m = muts[i];
if (m.type === "childList") {
for (var j = 0; j < m.addedNodes.length; j++) if (m.addedNodes[j].nodeType === 1) targets.push(m.addedNodes[j]);
} else if (m.target && m.target.nodeType === 1) targets.push(m.target);
}
if (!targets.length) return;
__mo.disconnect();
try {
for (var k = 0; k < targets.length; k++) { try { fixDigits(targets[k]); } catch (e) {} }
try { fixTasbih(); } catch (e) {}
} finally { try { __mo.observe(document.body, __opts); } catch (e) {} }
});
__mo.observe(document.body, __opts);
} catch (e) {}
setInterval(run, 2500);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
})();


(function () {
"use strict";
var QR = window.QR || {};
var APP = "quran-radio";
var K_SIMPLE = "qr_x_simple";
var K_SAVE = "qr_x_datasave";

function $(id) { return document.getElementById(id); }
function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
function mk(tag, cls, txt) {
var e = document.createElement(tag);
if (cls) e.className = cls;
if (txt != null) e.textContent = txt;
return e;
}
function rd(k, d) {
try { var v = JSON.parse(localStorage.getItem(k) || "null"); return (v === null || v === undefined) ? d : v; }
catch (e) { return d; }
}
function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
function rm(k) { try { localStorage.removeItem(k); } catch (e) { } }
function rawGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function rawSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
function toast(m) { try { if (QR.toast) QR.toast(m); } catch (e) { } }
function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { } }
function S() { try { var s = QR.state ? QR.state() : null; return s ? s.S : null; } catch (e) { return null; } }
function saveApp() { try { if (QR.save) QR.save(); } catch (e) { } }
function go(name) { try { if (QR.showView) QR.showView(name); } catch (e) { } }
function isObj(v) { return !!v && typeof v === "object" && Object.prototype.toString.call(v) !== "[object Array]"; }
function appUrl() {
var u = location.href.split("#")[0].split("?")[0];
if (/index\.html$/.test(u)) u = u.replace(/index\.html$/, "");
if (u.charAt(u.length - 1) !== "/") u += "/";
return u;
}
function appVersion() {
if (window.QR_VERSION) return String(window.QR_VERSION);
var ss = document.getElementsByTagName("script");
for (var i = 0; i < ss.length; i++) {
var m = String(ss[i].getAttribute("src") || "").match(/app\.js\?v=(\d+)/);
if (m) return m[1];
}
return "—";
}
function deviceLine() {
var ua = navigator.userAgent || "";
var os = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" :
/Android/.test(ua) ? "Android" : /Macintosh/.test(ua) ? "Mac" :
/Windows/.test(ua) ? "Windows" : "جهاز آخر";
var br = /EdgiOS|Edg\//.test(ua) ? "Edge" : /CriOS|Chrome\//.test(ua) ? "Chrome" :
/FxiOS|Firefox/.test(ua) ? "Firefox" : /Safari/.test(ua) ? "Safari" : "متصفح";
var inst = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
return os + " · " + br + " · " + (window.innerWidth || 0) + "×" + (window.innerHeight || 0) + (inst ? " · مثبّت" : " · في المتصفح");
}
function copyText(txt, ok, bad) {
function done(f) { toast(f ? ok : bad); }
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { legacy(); });
return;
}
legacy();
function legacy() {
try {
var ta = mk("textarea");
ta.value = txt;
ta.setAttribute("readonly", "");
ta.style.position = "fixed";
ta.style.opacity = "0";
document.body.appendChild(ta);
ta.select();
ta.setSelectionRange(0, txt.length);
var okc = document.execCommand("copy");
document.body.removeChild(ta);
done(!!okc);
} catch (e) { done(false); }
}
}
function fmtBytes(b) {
b = Number(b) || 0;
if (b < 1024) return b + " بايت";
if (b < 1048576) return (Math.round(b / 1024)) + " كيلو";
if (b < 1073741824) return (Math.round(b / 104857.6) / 10) + " ميجا";
return (Math.round(b / 107374182.4) / 10) + " جيجا";
}

function css() {
if ($("shCss")) return;
var s = mk("style");
s.id = "shCss";
s.textContent = [
"html.sh-simple .v2-tiles,html.sh-simple .duo,html.sh-simple #homeSearchBtn,",
"html.sh-simple #contCard,html.sh-simple .hsearch,html.sh-simple #sHomeVerse{display:none!important}",
"html.sh-simple .nav button[data-view=\"favorites\"]{display:none!important}",
"html.sh-simple #view-more .morelist button:not([data-view=\"settings\"]){display:none!important}",
"html.sh-simple #view-more .morelist .secttl{display:none!important}",
"html.sh-simple #view-settings > .card:not(.sh-simple-card),",
"html.sh-simple #view-settings > .secttl,html.sh-simple #view-settings > .slead,",
"html.sh-simple #view-settings > #shNav{display:none!important}"
].join("\n");
document.head.appendChild(s);
}

var sheetEl = null;
function openSheet(title, build) {
closeSheet();
var wrap = mk("div", "sx-sheet");
wrap.id = "shSheet";
var box = mk("div", "sx-box");
box.setAttribute("role", "dialog");
box.setAttribute("aria-modal", "true");
var head = mk("div", "sx-h");
head.appendChild(mk("b", null, title));
var x = mk("button", "sx-x", "✕");
x.setAttribute("aria-label", "إغلاق");
x.addEventListener("click", closeSheet);
head.appendChild(x);
box.appendChild(head);
wrap.appendChild(box);
wrap.addEventListener("click", function (e) { if (e.target === wrap) closeSheet(); });
document.body.appendChild(wrap);
sheetEl = wrap;
requestAnimationFrame(function () { wrap.classList.add("show"); });
build(box);
return box;
}
function closeSheet() {
if (!sheetEl) return;
var el = sheetEl;
sheetEl = null;
el.classList.remove("show");
setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 140);
}
document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });
function row2(label, ctrl) {
var r = mk("div", "srow2");
r.appendChild(mk("label", null, label));
r.appendChild(ctrl);
return r;
}
function switchEl(on, onToggle) {
var b = mk("button", "sw" + (on ? " on" : ""));
b.type = "button";
b.setAttribute("role", "switch");
b.setAttribute("aria-checked", on ? "true" : "false");
b.appendChild(mk("i"));
b.addEventListener("click", function () {
var next = !b.classList.contains("on");
b.classList.toggle("on", next);
b.setAttribute("aria-checked", next ? "true" : "false");
buzz(10);
onToggle(next);
});
return b;
}
function card(title, meta) {
var c = mk("div", "card");
var h = mk("div", "shead");
h.appendChild(mk("div", "stitle", title));
if (meta) h.appendChild(mk("div", "smeta", meta));
c.appendChild(h);
return c;
}
function desc(text) { return mk("div", "noterow", text); }

var SECTIONS = [
{ id: "look", t: "المظهر", d: "المظهر والوضع الليلي والأداء." },
{ id: "sound", t: "الصوت", d: "جودة الصوت وسلوك التشغيل." },
{ id: "notify", t: "التنبيهات", d: "المدينة والمواقيت والتنبيه قبل الأذان." },
{ id: "data", t: "البيانات", d: "المحفوظات والتخزين والنسخة الاحتياطية." },
{ id: "privacy", t: "الخصوصية", d: "ما يُحفظ وأين، ومن يصل إليه." },
{ id: "about", t: "حول", d: "النسخة والمشاركة والإبلاغ." }
];

var RULES = [
{ sec: "look", m: ["وضع بسيط", "المظهر", "الوضع الليلي", "سمات إضافية", "خط المصحف",
"خلفية زخرفية", "البطارية والأداء"] },
{ sec: "sound", m: ["توفير البيانات", "صوت التقليب"] },
{ sec: "notify", m: ["المدينة وطريقة الحساب", "تنبيه قبل الأذان", "إشعارات من خارج التطبيق"] },
{ sec: "data", m: ["إحصائيات القراءة", "القراءة", "التخزين", "نسخة احتياطية",
"علاماتي", "ملاحظاتي", "وضع الحفظ", "مسح البيانات", "البيانات"] },
{ sec: "privacy", m: ["أين بياناتك", "قفل التطبيق", "وضع الخصوصية"] },
{ sec: "about", m: ["حول ومشاركة", "النص القرآني", "الاختصارات", "الآيفون"] }
];

function topCards(view) {
return all(".card", view).filter(function (c) {
var p = c.parentNode;
return !(p && p.closest && p.closest(".card"));
});
}
function cardTitle(c) {
var t = c.querySelector(".shead .stitle");
if (t) return (t.textContent || "").trim();
var t2 = c.querySelector(".stitle");
return t2 ? (t2.textContent || "").trim() : (c.textContent || "").trim().slice(0, 40);
}
function secOf(c) {
var own = c.getAttribute("data-sh-sec");
if (own) return own;
var t = cardTitle(c);
for (var i = 0; i < RULES.length; i++) {
for (var j = 0; j < RULES[i].m.length; j++) {
if (t.indexOf(RULES[i].m[j]) === 0) return RULES[i].sec;
}
}
return "data";
}

var SIMPLE = !!rd(K_SIMPLE, false);
var SAVER = !!rd(K_SAVE, false);
function applySimple() {
document.documentElement.classList.toggle("sh-simple", !!SIMPLE);
}

function buildSimpleCard() {
var c = card("وضع بسيط");
c.classList.add("sh-simple-card");
c.setAttribute("data-sh-sec", "look");
var badge = mk("span", "sx-chipst", SIMPLE ? "مفعّل" : "مقفول");
var sw = switchEl(SIMPLE, function (on) {
SIMPLE = on;
wr(K_SIMPLE, on);
applySimple();
badge.textContent = on ? "مفعّل" : "مقفول";
toast(on ? "تم تفعيل الوضع البسيط — الأساسيات فقط" : "تم إغلاق الوضع البسيط");
});
var lb = mk("label", null, "الأساسيات فقط");
lb.appendChild(badge);
var r = mk("div", "srow2");
r.appendChild(lb);
r.appendChild(sw);
c.appendChild(r);
c.appendChild(desc("يخفي المفضلة والبحث والقصص والأذكار والقبلة والإعدادات المتقدمة. ويترك: مواقيت الصلاة، والبث، والمصحف."));
return c;
}

var SAVER_EDITIONS = ["ar.alafasy", "ar.husary", "ar.mahermuaiqly", "ar.abdulbasitmurattal",
"ar.abdurrahmaansudais", "ar.shaatree", "ar.saoodshuraym", "ar.hudhaify", "ar.ahmedajamy", "ar.hanirifai"];
var patched = false;
function rewriteAudio(u) {
if (!SAVER || typeof u !== "string") return u;
var m = u.match(/^https?:\/\/cdn\.islamic\.network\/quran\/audio\/128\/(ar\.[a-z]+)\//);
if (!m) return u;
if (SAVER_EDITIONS.indexOf(m[1]) < 0) return u;
return u.replace("/audio/128/", "/audio/64/");
}
function patchMedia() {
if (patched || !window.HTMLMediaElement) return;
var proto = HTMLMediaElement.prototype;
var d = Object.getOwnPropertyDescriptor(proto, "src");
if (d && d.set && d.configurable) {
Object.defineProperty(proto, "src", {
configurable: true,
enumerable: d.enumerable,
get: function () { return d.get.call(this); },
set: function (v) { return d.set.call(this, rewriteAudio(v)); }
});
}
var setAttr = proto.setAttribute;
if (setAttr) {
proto.setAttribute = function (name, value) {
if (String(name).toLowerCase() === "src") value = rewriteAudio(String(value));
return setAttr.call(this, name, value);
};
}

document.addEventListener("error", function (e) {
var el = e.target;
if (!el || !el.currentSrc && !el.src) return;
if (!SAVER) return;
var src = String(el.currentSrc || el.src || "");
if (src.indexOf("/quran/audio/64/") < 0) return;
var back = src.replace("/audio/64/", "/audio/128/");
if (back === src) return;
var t = 0;
try { t = el.currentTime || 0; } catch (err) { }
try {
el.setAttribute("data-sh-retry", "1");
el.src = back;
el.load();
if (t > 0) el.addEventListener("loadedmetadata", function () { try { el.currentTime = t; } catch (err) { } }, { once: true });
} catch (err) { }
}, true);
patched = true;
}
function applySaver() {
document.documentElement.classList.toggle("sh-datasave", !!SAVER);
if (SAVER) patchMedia();
}
function buildSaverCard() {
var c = card("توفير البيانات");
c.setAttribute("data-sh-sec", "sound");
var badge = mk("span", "sx-chipst", SAVER ? "مفعّل" : "مُعطَّل");
var sw = switchEl(SAVER, function (on) {
SAVER = on;
wr(K_SAVE, on);
applySaver();
badge.textContent = on ? "مفعّل" : "مُعطَّل";
toast(on ? "تم تفعيل توفير البيانات — جودة الآيات 64" : "تم إيقاف توفير البيانات — جودة الآيات 128");
});
var lb = mk("label", null, "جودة أقل للصوت");
lb.appendChild(badge);
var r = mk("div", "srow2");
r.appendChild(lb);
r.appendChild(sw);
c.appendChild(r);
c.appendChild(desc("تلاوة الآيات تعمل بجودة 64 كيلوبت بدل 128 — نصف استهلاك الإنترنت تقريبًا. أما الإذاعات المباشرة فتبقى كما هي."));
return c;
}

function lsSize() {
var n = 0, ch = 0;
try {
for (var i = 0; i < localStorage.length; i++) {
var k = localStorage.key(i);
n++;
ch += (k || "").length + (localStorage.getItem(k) || "").length;
}
} catch (e) { }
return { keys: n, bytes: ch * 2 };
}
function cacheSize() {
if (!window.caches || !caches.keys) return Promise.resolve({ names: 0, bytes: 0 });
return caches.keys().then(function (ks) {
return Promise.all(ks.map(function (k) {
return caches.open(k).then(function (c) {
return c.keys().then(function (reqs) {
return Promise.all(reqs.slice(0, 400).map(function (r) {
return c.match(r).then(function (res) {
if (!res) return 0;
var cl = res.headers.get("content-length");
if (cl) return Number(cl) || 0;
return res.clone().blob().then(function (b) { return b.size; }).catch(function () { return 0; });
});
})).then(function (arr) { return arr.reduce(function (a, b) { return a + b; }, 0); });
});
}).catch(function () { return 0; });
})).then(function (sizes) {
return { names: ks.length, bytes: sizes.reduce(function (a, b) { return a + b; }, 0) };
});
}).catch(function () { return { names: 0, bytes: 0 }; });
}
function buildStorageCard() {
var c = card("التخزين", "جارٍ الحساب…");
c.setAttribute("data-sh-sec", "data");
c.id = "shStorageCard";
var host = mk("div");
host.id = "shStorageRows";
c.appendChild(host);
var btn = mk("button", "btn", "مسح الذاكرة المؤقتة (الملفات المحفوظة)");
btn.addEventListener("click", clearCache);
c.appendChild(btn);
c.appendChild(desc("الذاكرة المؤقتة هي نسخة التطبيق المحفوظة للعمل بدون إنترنت. مسحه لا يمسح إعداداتك ولا المفضلة، لكن التطبيق يحتاج اتصالًا في أول مرة بعد المسح."));
return c;
}
function renderStorage() {
var host = $("shStorageRows");
var cardEl = $("shStorageCard");
if (!host || !cardEl) return;
var ls = lsSize();
host.innerHTML = "";
var r1 = mk("div", "srow2");
r1.appendChild(mk("label", null, "إعداداتك وبياناتك"));
var b1 = mk("b", null, fmtBytes(ls.bytes) + " · " + ls.keys + " مفتاح");
r1.appendChild(b1);
host.appendChild(r1);
var r2 = mk("div", "srow2");
r2.appendChild(mk("label", null, "ملفات التطبيق (الذاكرة المؤقتة)"));
var b2 = mk("b", null, "…");
r2.appendChild(b2);
host.appendChild(r2);
var r3 = mk("div", "srow2");
r3.appendChild(mk("label", null, "المتاح على الجهاز"));
var b3 = mk("b", null, "…");
r3.appendChild(b3);
host.appendChild(r3);
cacheSize().then(function (cs) {
b2.textContent = fmtBytes(cs.bytes) + (cs.names ? " · " + cs.names + " مخزن" : "");
var m = cardEl.querySelector(".smeta");
if (m) m.textContent = fmtBytes(ls.bytes + cs.bytes) + " إجمالي";
});
if (navigator.storage && navigator.storage.estimate) {
navigator.storage.estimate().then(function (e) {
b3.textContent = fmtBytes(e.quota || 0);
}).catch(function () { b3.textContent = "—"; });
} else { b3.textContent = "—"; }
}
function clearCache() {
openSheet("مسح الذاكرة المؤقتة", function (box) {
box.appendChild(mk("div", "sx-p", "ستُزال نسخة التطبيق المحفوظة للعمل بدون إنترنت. إعداداتك والمفضلة وآخر موضع لن تُمس."));
box.appendChild(mk("div", "sx-p", "بعد المسح، تحتاج أول فتحة للتطبيق اتصالًا لتحميل الملفات من جديد."));
var row = mk("div", "sx-row");
var no = mk("button", "btn", "إلغاء");
no.addEventListener("click", closeSheet);
var yes = mk("button", "btn gold", "امسح الذاكرة المؤقتة");
yes.addEventListener("click", function () {
closeSheet();
if (!window.caches || !caches.keys) { toast("هذا المتصفح لا يحفظ تخزينًا مؤقتًا"); return; }
caches.keys().then(function (ks) {
return Promise.all(ks.map(function (k) { return caches.delete(k); }));
}).then(function () {
toast("تم مسح التخزين المؤقت");
renderStorage();
}).catch(function () { toast("تعذّر مسح الذاكرة المؤقتة"); });
});
row.appendChild(no); row.appendChild(yes);
box.appendChild(row);
});
}

var EXPORT_PREFIX = ["qr_", "vf_"];
var SKIP_KEYS = ["qr_reloaded"];
function backupKeys() {
var out = [];
try {
for (var i = 0; i < localStorage.length; i++) {
var k = localStorage.key(i);
if (!k || SKIP_KEYS.indexOf(k) > -1) continue;
var ok = false;
for (var j = 0; j < EXPORT_PREFIX.length; j++) if (k.indexOf(EXPORT_PREFIX[j]) === 0) ok = true;
if (ok) out.push(k);
}
} catch (e) { }
return out.sort();
}
function buildExport() {
var keys = backupKeys(), data = {};
keys.forEach(function (k) { data[k] = rawGet(k); });
var S = parseMaybe(rawGet("qr_v2")) || (window.QR && QR.state ? QR.state().S : null);
return {
app: APP,
kind: "settings-backup",
v: 1,
at: new Date().toISOString(),
exportedAt: new Date().toISOString(),
build: appVersion(),
device: deviceLine(),
count: keys.length,
data: S || {}, 
keys: data 
};
}
function exportJson() { return JSON.stringify(buildExport(), null, 2); }
function fileName() {
var d = new Date();
function p(n) { return (n < 10 ? "0" : "") + n; }
return "quran-settings-" + d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + ".json";
}
function downloadText(txt, name) {
try {
var blob = new Blob([txt], { type: "application/json" });
var url = URL.createObjectURL(blob);
var a = document.createElement("a");
a.href = url;
a.download = name;
a.rel = "noopener";
document.body.appendChild(a);
a.click();
setTimeout(function () {
try { document.body.removeChild(a); URL.revokeObjectURL(url); } catch (e) { }
}, 1500);
return true;
} catch (e) { return false; }
}
function mergeDeep(a, b) {
if (!isObj(a) || !isObj(b)) return b;
var out = {}, k;
for (k in a) if (Object.prototype.hasOwnProperty.call(a, k)) out[k] = a[k];
for (k in b) {
if (!Object.prototype.hasOwnProperty.call(b, k)) continue;
out[k] = (isObj(out[k]) && isObj(b[k])) ? mergeDeep(out[k], b[k]) : b[k];
}
return out;
}
function parseMaybe(raw) {
if (raw == null) return null;
try { return JSON.parse(raw); } catch (e) { return undefined; }
}
function checkBackup(obj) {
if (!obj || !isObj(obj)) return { ok: false, why: "الملف ليس JSON صالحًا" };
var hasData = isObj(obj.data), hasKeys = isObj(obj.keys);
if (!hasData && !hasKeys) return { ok: false, why: "الملف ليس نسخة احتياطية من التطبيق" };
if (obj.app && obj.app !== APP) return { ok: false, why: "الملف يخص تطبيقًا آخر" };
var d = hasData ? obj.data : {};
var days = 0, pages = 0, k;
if (isObj(d.stats) && isObj(d.stats.days)) {
for (k in d.stats.days) {
days++;
pages += (((d.stats.days[k] || {}).pages) || []).length;
}
}
return {
ok: true, hasData: hasData, hasKeys: hasKeys,
count: hasKeys ? Object.keys(obj.keys).length : 0,
at: obj.at || obj.exportedAt || "", build: obj.build || "",
days: days, pages: pages,
favs: (d.favs || []).length,
pos: (d.quran && (d.quran.page || d.quran.surah)) ? (d.quran.page ? ("صفحة " + d.quran.page) : ("سورة " + d.quran.surah)) : "غير محدد"
};
}
function applyBackup(obj) {
var info = checkBackup(obj);
if (!info.ok) return { ok: false, why: info.why };
var data = obj.keys;
var wrote = 0, merged = 0;

if (isObj(obj.data)) {
var curS = parseMaybe(rawGet("qr_v2"));
var nextS = isObj(curS) ? mergeDeep(curS, obj.data) : obj.data;
rawSet("qr_v2", JSON.stringify(nextS));
wrote++; merged++;
}
if (!isObj(data)) return { ok: true, wrote: wrote, merged: merged };
Object.keys(data).forEach(function (k) {
if (SKIP_KEYS.indexOf(k) > -1) return;
var okPrefix = false;
for (var j = 0; j < EXPORT_PREFIX.length; j++) if (k.indexOf(EXPORT_PREFIX[j]) === 0) okPrefix = true;
if (!okPrefix) return;
var incomingRaw = data[k];
if (incomingRaw == null) return;
var incoming = parseMaybe(incomingRaw);
var cur = parseMaybe(rawGet(k));
if (incoming !== undefined && isObj(cur) && isObj(incoming)) {
rawSet(k, JSON.stringify(mergeDeep(cur, incoming)));
merged++;
} else {
rawSet(k, String(incomingRaw));
}
wrote++;
});
return { ok: wrote > 0, wrote: wrote, merged: merged, why: wrote ? "" : "الملف لا يحتوي أي مفتاح يخص التطبيق" };
}
function readFile(file, cb) {
var fr = new FileReader();
fr.onload = function () {
var obj = null;
try { obj = JSON.parse(String(fr.result || "")); } catch (e) { obj = null; }
cb(obj);
};
fr.onerror = function () { cb(null); };
fr.readAsText(file);
}
function exportSheet() {
var txt = exportJson();
var info = buildExport();
openSheet("تصدير الإعدادات", function (box) {
box.appendChild(mk("div", "sx-p", "الملف يحتوي على كل ما هو محفوظ على الجهاز: الإعدادات، والمفضلة، وإحصائيات القراءة، وآخر موضع، والمسبحة، ووضع الأطفال، وأي إعداد من الإضافات."));
var pre = mk("div", "sx-pre", "المفاتيح: " + info.count + "\nالنسخة: " + info.build + "\nالحجم: " + fmtBytes(txt.length * 2));
box.appendChild(pre);
box.appendChild(mk("div", "sx-p", "يُحفظ الملف على جهازك فقط. ولا تُرسل أي بيانات إلى أي خادم."));
var row = mk("div", "sx-row");
var copy = mk("button", "btn", "نسخ JSON");
copy.addEventListener("click", function () { copyText(txt, "تم نسخ الملف", "تعذّر النسخ — جرّب التنزيل"); });
var dl = mk("button", "btn gold", "تنزيل الملف");
dl.addEventListener("click", function () {
if (downloadText(txt, fileName())) toast("تم تنزيل الملف");
else { copyText(txt, "تم النسخ بدلًا من التنزيل", "تعذّر تنزيل الملف"); }
});
row.appendChild(copy); row.appendChild(dl);
box.appendChild(row);
});
}
function importSheet() {
openSheet("استيراد الإعدادات", function (box) {
box.appendChild(mk("div", "sx-p", "اختر ملف النسخة الاحتياطية الذي صدّرته من التطبيق. وما ليس موجودًا في الملف سيبقى كما هو — فالاستيراد لا يدمّر إعداداتك الحالية."));
var inp = mk("input", "sx-in");
inp.type = "file";
inp.accept = ".json,application/json";
box.appendChild(inp);
var pre = mk("div", "sx-pre", "لا يوجد ملف بعد");
box.appendChild(pre);
var row = mk("div", "sx-row");
var cancel = mk("button", "btn", "إلغاء");
cancel.addEventListener("click", closeSheet);
var ok = mk("button", "btn gold", "استورد");
ok.disabled = true;
var picked = null;
inp.addEventListener("change", function () {
picked = inp.files && inp.files[0] ? inp.files[0] : null;
if (!picked) { pre.textContent = "لا يوجد ملف بعد"; ok.disabled = true; return; }
readFile(picked, function (obj) {
var info = checkBackup(obj);
if (!info.ok) {
pre.textContent = info.why;
picked = null; ok.disabled = true;
return;
}
pre.textContent = "الملف: " + picked.name +
"\nالمفاتيح: " + (info.count || "—") +
"\nتاريخ التصدير: " + (info.at ? String(info.at).slice(0, 10) : "—") +
"\nالنسخة: " + (info.build || "—") +
"\nإحصائيات: " + info.days + " يوم · " + info.pages + " صفحة" +
"\nالمفضلة: " + info.favs +
"\nآخر موضع: " + info.pos +
"\n\nما ليس موجودًا في الملف سيبقى كما هو.";
ok.disabled = false;
});
});
ok.addEventListener("click", function () {
if (!picked) return;
readFile(picked, function (obj) {
var res = applyBackup(obj);
if (!res.ok) { toast(res.why || "الملف غير صالح"); return; }
closeSheet();
toast(" تم استيراد " + res.wrote + " مفتاح — سيعيد التطبيق التحديث");
setTimeout(function () { location.reload(); }, 900);
});
});
row.appendChild(cancel); row.appendChild(ok);
box.appendChild(row);
box.appendChild(mk("div", "sx-p", "بعد الاستيراد يعيد التطبيق تحميل نفسه لتظهر الإعدادات الجديدة."));
});
}

function hookBackup() {
var view = $("view-settings");
if (!view || view.__shBk) return;
view.__shBk = true;
view.addEventListener("click", function (e) {
var t = e.target && e.target.closest ? e.target : null;
if (!t) return;
if (t.closest("#vfExp")) {
e.preventDefault(); e.stopPropagation();
exportSheet();
} else if (t.closest("#vfImp")) {
e.preventDefault(); e.stopPropagation();
importSheet();
}
}, true);
}

var RESETS = {
look: {
name: "المظهر",
what: "المظهر، الوضع الليلي، حجم خط المصحف، توفير الطاقة، والوضع البسيط",
run: function (S) {
S.theme = "teal"; S.dark = "auto";
if (S.quran) S.quran.fontSize = 21;
rm("qr_tech_lite"); rm(K_SIMPLE);
}
},
sound: {
name: "الصوت",
what: "مستوى الصوت، سرعة التلاوة، صوت التقليب، وتوفير البيانات",
run: function (S) {
S.vol = 80; S.rate = 1; S.flipSound = true;
rm(K_SAVE);
}
},
notify: {
name: "التنبيهات",
what: "المدينة، طريقة الحساب، وقت التنبيه، والتنبيهات المفعّلة",
run: function (S) {
S.settings = { city: "benisuef", method: 5, minutesBefore: 10, notify: { Fajr: true, Dhuhr: true, Asr: false, Maghrib: true, Isha: false } };
rm("qr_x_prayer_ann"); rm("qr_x_ev_ann"); rm("qr_x_timings");
var del = [];
try {
for (var i = 0; i < localStorage.length; i++) {
var k = localStorage.key(i);
if (k && k.indexOf("qr_prayer_") === 0) del.push(k);
}
} catch (e) { }
del.forEach(rm);
}
},
data: {
name: "البيانات",
what: "المفضلة، إحصائيات القراءة، آخر موضع، المسبحة، الملاحظات، والأذكار المحفوظة",
run: function (S) {
S.favs = [];
S.stats = { days: {} };
S.wird = { days: {}, target: 20 };
S.adhkar = {}; S.notified = {}; S.last = {};
if (S.quran) { S.quran.surah = 1; S.quran.ayah = 0; }
["qr_resume_v1", "qr_x_tasbih", "qr_x_last5", "qr_f_marks", "qr_f_notes", "qr_f_memo",
"qr_f_quarters", "qr_f_prefs", "qr_s_chal", "qr_s_verse", "qr_badges", "qr_axq_v1", "qr_axcmp_v1",
"qr_axrate_v1", "qr_axsleep_v1"].forEach(rm);
}
}
};
function resetSection(id) {
var r = RESETS[id];
if (!r) return;
openSheet("إعادة تعيين " + r.name, function (box) {
box.appendChild(mk("div", "sx-p", "سيعود إلى حالته الأصلية: " + r.what + "."));
box.appendChild(mk("div", "sx-p", "لن تتأثر بقية الأقسام."));
var row = mk("div", "sx-row");
var no = mk("button", "btn", "إلغاء");
no.addEventListener("click", closeSheet);
var yes = mk("button", "btn sx-warn", "إعادة تعيين");
yes.addEventListener("click", function () {

var live = null;
try { live = window.QR && QR.state ? QR.state().S : null; } catch (e) { live = null; }
var target = live || parseMaybe(rawGet("qr_v2"));
if (!target) { toast("تعذّر الوصول إلى الإعدادات"); return; }
r.run(target);
if (live) saveApp(); else rawSet("qr_v2", JSON.stringify(target));
closeSheet();
toast(" تمت إعادة تعيين " + r.name + " — سيعيد التطبيق التحديث");
setTimeout(function () { location.reload(); }, 900);
});
row.appendChild(no); row.appendChild(yes);
box.appendChild(row);
});
}
function buildResetCard(id) {
var r = RESETS[id];
var c = card("إعادة تعيين " + r.name, "هذا القسم فقط");
c.setAttribute("data-sh-sec", id);
c.setAttribute("data-sh-reset", id);
var b = mk("button", "btn", "إعادة تعيين " + r.name);
b.addEventListener("click", function () { resetSection(id); });
c.appendChild(b);
c.appendChild(desc(" يُعيد " + r.what + " للحالة الأصلية. لن تتأثر بقية الأقسام."));
return c;
}



function buildPrivacyCard() {
var c = card("أين بياناتك", "على جهازك فقط");
c.setAttribute("data-sh-sec", "privacy");
var rows = [
["محفوظ على الجهاز", "الإعدادات، والمفضلة، وإحصائيات القراءة، وآخر موضع، والمسبحة. كل ذلك في تخزين المتصفح — لا حساب ولا خادم للتطبيق."],
["لا نجمعها", "لا تتبّع، ولا إعلانات، ولا تحليلات، ولا رفع لأي بيانات."],
["يخرج من الجهاز", "طلبات الصوت للمصدر (mp3quran و islamic.network) وطلبات المواقيت (aladhan.com). وهذه ترى عنوان الـIP كأي موقع تفتحه."],
["النسخة الاحتياطية", "الملف الذي تصدّره يُحفظ على جهازك. ولا يُرفع منه شيء."]
];
rows.forEach(function (r) {
var d = mk("div", "srow2");
var box = mk("div");
var lb = mk("label", null, r[0]);
lb.style.display = "block";
box.appendChild(lb);
var sp = mk("div", "noterow", r[1]);
sp.style.marginTop = "4px";
box.appendChild(sp);
d.appendChild(box);
c.appendChild(d);
});
return c;
}

function reportOpen() {
if (window.SX && SX.report) { SX.report(); return; }
toast("الإبلاغ غير متاح الآن — جرّبه من «المزيد»");
}

function shareApp() {
var data = {
title: "إذاعة القرآن الكريم",
text: "إذاعة القرآن الكريم — بث مباشر، مصحف بالصوت، أذكار، قبلة، ومواقيت الصلاة. يعمل دون حساب.",
url: appUrl()
};
if (window.SX && SX.share) { SX.share(); return; }
if (navigator.share) { navigator.share(data).catch(function () { }); return; }
copyText(data.url, "تم نسخ رابط التطبيق", "تعذّرت المشاركة من هذا المتصفح");
}
function rateSheet() {
openSheet("تقييم التطبيق — مؤقت", function (box) {
box.appendChild(mk("div", "sx-p", "التطبيق ليس على App Store ولا Google Play بعد، فلا يوجد رابط تقييم رسمي الآن."));
box.appendChild(mk("div", "sx-p", "إلى أن يصدر، يُرسل التقييم كرسالة فيها رابط التطبيق. وبمجرد أن يصدر يتغيّر الزر إلى رابط المتجر الرسمي."));
var row = mk("div", "sx-row");
var close = mk("button", "btn", "إغلاق");
close.addEventListener("click", closeSheet);
var send = mk("button", "btn gold", "أرسل تقييمك");
send.addEventListener("click", function () {
var data = {
title: "إذاعة القرآن الكريم",
text: "أستمع إلى القرآن على هذا التطبيق كل يوم: إذاعة مباشرة ومصحف وأذكار ومواقيت. جرّبه وأخبرني برأيك.",
url: appUrl()
};
if (navigator.share) { navigator.share(data).catch(function () { }); closeSheet(); return; }
copyText(data.text + "\n" + data.url, "تم نسخ نص التقييم", "تعذّر النسخ");
closeSheet();
});
row.appendChild(close); row.appendChild(send);
box.appendChild(row);
});
}
function buildAboutCard() {
var c = card("حول ومشاركة", "v" + appVersion());
c.setAttribute("data-sh-sec", "about");
var r2 = mk("div", "srow2");
r2.appendChild(mk("label", null, "رابط المتجر"));
var badge = mk("b", null, "مؤقت — لم يُنشر بعد");
badge.style.fontWeight = "400";
r2.appendChild(badge);
c.appendChild(r2);
var sh = mk("button", "btn gold", "مشاركة التطبيق");
sh.addEventListener("click", shareApp);
c.appendChild(sh);
var rt = mk("button", "btn", "تقييم التطبيق (مؤقت)");
rt.addEventListener("click", rateSheet);
c.appendChild(rt);
var rp = mk("button", "btn", "الإبلاغ عن مشكلة");
rp.addEventListener("click", reportOpen);
c.appendChild(rp);
var ab = mk("button", "btn", "حول التطبيق والتراخيص");
ab.addEventListener("click", function () { go("about"); });
c.appendChild(ab);
c.appendChild(desc("التقييم مؤقت حتى يصدر التطبيق على متجر. والمشاركة ترسل رابط التطبيق كما هو."));
return c;
}

var WIPE_WORD = "مسح";
function wipeAll() {
try { localStorage.clear(); } catch (e) { }
try { sessionStorage.clear(); } catch (e) { }
var jobs = [];
if (window.caches && caches.keys) {
jobs.push(caches.keys().then(function (ks) {
return Promise.all(ks.map(function (k) { return caches.delete(k); }));
}).catch(function () { }));
}
if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
return Promise.all(rs.map(function (r) { return r.unregister(); }));
}).catch(function () { }));
}
Promise.all(jobs).then(function () { location.reload(); }, function () { location.reload(); });
}
function fullResetSheet() {
openSheet("إعادة تعيين التطبيق", function (box) {
box.appendChild(mk("div", "sx-p", "الخطوة 1 من 2 — سيُحذف كل شيء:"));
box.appendChild(mk("div", "sx-pre",
"• المظهر والوضع الليلي والوضع البسيط\n" +
"• المدينة وطريقة الحساب والتنبيهات\n" +
"• المفضلة وإحصائيات القراءة وآخر موضع\n" +
"• المسبحة وآخر خمس آيات والملاحظات\n" +
"• وضع الأطفال والرقم السري\n" +
"• التخزين المؤقت والنسخة المحفوظة"));
var r1 = mk("div", "sx-row");
var no = mk("button", "btn", "إلغاء");
no.addEventListener("click", closeSheet);
var next = mk("button", "btn sx-warn", "متابعة");
r1.appendChild(no); r1.appendChild(next);
box.appendChild(r1);
var step2 = mk("div");
step2.style.display = "none";
box.appendChild(step2);
next.addEventListener("click", function () {
step2.style.display = "";
box.appendChild(mk("div", "sx-p", "الخطوة 2 من 2 — للتأكيد اكتب كلمة «" + WIPE_WORD + "» في الخانة. لا يمكن استرجاع ما مُسح."));
var inp = mk("input", "sx-in");
inp.setAttribute("placeholder", WIPE_WORD);
inp.setAttribute("autocomplete", "off");
step2.appendChild(inp);
var r2 = mk("div", "sx-row");
var cancel2 = mk("button", "btn", "إلغاء");
cancel2.addEventListener("click", closeSheet);
var yes = mk("button", "btn sx-warn", "امسح كل شيء");
yes.disabled = true;
yes.style.opacity = ".55";
inp.addEventListener("input", function () {
var ok = inp.value.trim() === WIPE_WORD;
yes.disabled = !ok;
yes.style.opacity = ok ? "1" : ".55";
});
yes.addEventListener("click", function () {
if (inp.value.trim() !== WIPE_WORD) { buzz(30); return; }
closeSheet();
toast("جارٍ إعادة التعيين…");
wipeAll();
});
r2.appendChild(cancel2); r2.appendChild(yes);
step2.appendChild(r2);
inp.focus();
});
});
}

function navChips() {
var wrap = mk("div", "sx-chips");
wrap.id = "shNav";

wrap.style.display = "grid";
wrap.style.gridTemplateColumns = "repeat(3,1fr)";
SECTIONS.forEach(function (s) {
var b = mk("button", "chip", s.t);
b.type = "button";
b.addEventListener("click", function () {
var t = document.getElementById("shSec-" + s.id);
if (t && t.scrollIntoView) t.scrollIntoView({ behavior: "smooth", block: "start" });
});
wrap.appendChild(b);
});
return wrap;
}
var calls = 0, writes = 0;
function organize() {
calls++;
var view = $("view-settings");
if (!view) return;
var cards = topCards(view);
if (!cards.length) return;

var navEl = $("shNav");
if (!navEl) {
navEl = navChips();
var firstCard = view.querySelector(".card");
if (firstCard) view.insertBefore(navEl, firstCard); else view.insertBefore(navEl, view.firstChild);
}
var mine = {
simple: $("shSimpleCard"),
saver: $("shSaverCard"),
flip: $("shFlipCard"),
storage: $("shStorageCard"),
privacy: $("shPrivacyCard"),
about: $("shAboutCard")
};
if (!mine.simple) { mine.simple = buildSimpleCard(); mine.simple.id = "shSimpleCard"; }
if (!mine.saver) { mine.saver = buildSaverCard(); mine.saver.id = "shSaverCard"; }
if (!mine.storage) { mine.storage = buildStorageCard(); }
if (!mine.privacy) { mine.privacy = buildPrivacyCard(); mine.privacy.id = "shPrivacyCard"; }
if (!mine.about) { mine.about = buildAboutCard(); mine.about.id = "shAboutCard"; }

var buckets = {};
SECTIONS.forEach(function (s) { buckets[s.id] = []; });
cards.forEach(function (c) {
if (c.getAttribute("data-sh-reset")) return; 
if (c.id === "shSimpleCard" || c.id === "shSaverCard" || c.id === "shFlipCard" ||
c.id === "shStorageCard" || c.id === "shPrivacyCard" || c.id === "shAboutCard") return;
buckets[secOf(c)].push(c);
});

function pull(list, titleStart) {
for (var i = 0; i < list.length; i++) {
if (cardTitle(list[i]).indexOf(titleStart) === 0) return list.splice(i, 1)[0];
}
return null;
}
var look = [mine.simple, pull(buckets.look, "المظهر"), pull(buckets.look, "الوضع الليلي"), pull(buckets.look, "البطارية والأداء")]
.filter(Boolean).concat(buckets.look);
var sound = [mine.saver].filter(Boolean).concat(buckets.sound);
var notify = [pull(buckets.notify, "المدينة وطريقة الحساب"), pull(buckets.notify, "تنبيه قبل الأذان"), pull(buckets.notify, "إشعارات من خارج التطبيق")]
.filter(Boolean).concat(buckets.notify);
var data = [pull(buckets.data, "إحصائيات القراءة"), pull(buckets.data, "القراءة"), mine.storage,
pull(buckets.data, "نسخة احتياطية"), pull(buckets.data, "علاماتي"), pull(buckets.data, "ملاحظاتي"),
pull(buckets.data, "وضع الحفظ"), pull(buckets.data, "مسح البيانات"), pull(buckets.data, "البيانات")]
.filter(Boolean).concat(buckets.data);
var privacy = [mine.privacy, pull(buckets.privacy, "قفل التطبيق"), pull(buckets.privacy, "وضع الخصوصية")]
.filter(Boolean).concat(buckets.privacy);
var about = [mine.about, pull(buckets.about, "النص القرآني"), pull(buckets.about, "الاختصارات"), pull(buckets.about, "الآيفون")]
.filter(Boolean).concat(buckets.about);
var map = { look: look, sound: sound, notify: notify, data: data, privacy: privacy, about: about };


var seq = [];
var vhead = view.querySelector(":scope > .viewhead");
if (vhead) seq.push(vhead);
if (navEl && navEl.parentNode === view) seq.push(navEl);
SECTIONS.forEach(function (s) {
var titleId = "shSec-" + s.id;
var head = document.getElementById(titleId);
if (!head) { head = mk("div", "secttl", s.t); head.id = titleId; }
if (s.id !== "look") head.setAttribute("data-sx-adv", "");
else head.removeAttribute("data-sx-adv");
seq.push(head);
var d = document.getElementById("shSecD-" + s.id);
if (!d) { d = mk("div", "slead", s.d); d.id = "shSecD-" + s.id; }
if (s.id !== "look") d.setAttribute("data-sx-adv", "");
else d.removeAttribute("data-sx-adv");
seq.push(d);
map[s.id].forEach(function (c) { if (c) seq.push(c); });
if (RESETS[s.id]) {
var rc = document.getElementById("shReset-" + s.id);
if (!rc) { rc = buildResetCard(s.id); rc.id = "shReset-" + s.id; }
seq.push(rc);
}
});
var f = view.querySelector("footer");
if (f) seq.push(f);

all(":scope > div", view).forEach(function (d) {
if (d.id || d.className) return;
if (!d.children.length && !(d.textContent || "").trim()) d.parentNode.removeChild(d);
});
var cur = Array.prototype.slice.call(view.children);
var same = cur.length === seq.length && seq.every(function (el, i) { return cur[i] === el; });
if (!same) {
writes++;
seq.forEach(function (el) { view.appendChild(el); });
}
renderStorage();
}

function hookFullReset() {
var view = $("view-settings");
if (!view || view.__shHooked) return;
view.__shHooked = true;
view.addEventListener("click", function (e) {
var t = e.target && e.target.closest ? e.target.closest("#sxResetBtn") : null;
if (!t) return;
e.preventDefault();
e.stopPropagation();
fullResetSheet();
}, true);
}

function watch() {
var view = $("view-settings");
if (!view || !window.MutationObserver) return;
var t = null;
var mo = new MutationObserver(function () {
if (t) clearTimeout(t);
t = setTimeout(function () { organize(); hookFullReset(); hookBackup(); }, 120);
});
mo.observe(view, { childList: true });
}
function init() {
css();
applySimple();
applySaver();
organize();
hookFullReset();
hookBackup();
watch();
setTimeout(function () { organize(); hookFullReset(); hookBackup(); }, 600);
setTimeout(function () { organize(); hookFullReset(); hookBackup(); }, 1600);
setTimeout(function () { organize(); hookFullReset(); hookBackup(); }, 3200);
}

window.SH = {
organize: organize, sections: SECTIONS,
stats: function () { return { calls: calls, writes: writes }; },
simple: function () { return SIMPLE; },
saver: function () { return SAVER; },
exportJson: exportJson, buildExport: buildExport, applyBackup: applyBackup, checkBackup: checkBackup,
report: reportOpen, rate: rateSheet, share: shareApp,
fullReset: fullResetSheet, resetSection: resetSection,
clearCache: clearCache, renderStorage: renderStorage,
exportSheet: exportSheet, importSheet: importSheet,
rewriteAudio: rewriteAudio
};
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
})();


(function(){
"use strict";
var ICONS = {
"mushaf": {d:"<path d=\"M4 5.6c3-1 6-1 8 .8 2-1.8 5-1.8 8-.8V19c-3-1-6-1-8 .8-2-1.8-5-1.8-8-.8z\"/><path d=\"M12 6.4v13.4\"/>", f:false},
"radio": {d:"<circle cx=\"12\" cy=\"12\" r=\"2.6\"/><path d=\"M7.4 7.4a6.5 6.5 0 0 0 0 9.2M16.6 7.4a6.5 6.5 0 0 1 0 9.2\"/><path d=\"M4.6 4.6a10.4 10.4 0 0 0 0 14.8M19.4 4.6a10.4 10.4 0 0 1 0 14.8\"/>", f:false},
"adhkar": {d:"<path d=\"M12 2.8v2.4\"/><circle cx=\"12\" cy=\"8\" r=\"2.1\"/><circle cx=\"12\" cy=\"13.4\" r=\"2.1\"/><circle cx=\"12\" cy=\"18.8\" r=\"2.1\"/><path d=\"M9.9 21.4h4.2\"/>", f:false},
"prayer": {d:"<circle cx=\"12\" cy=\"12\" r=\"8.2\"/><path d=\"M12 7.4V12l3.1 1.9\"/>", f:false},
"search": {d:"<circle cx=\"11\" cy=\"11\" r=\"6.4\"/><path d=\"M15.8 15.8 20.4 20.4\"/>", f:false},
"play": {d:"<path d=\"M8 5.14v13.72c0 .8.87 1.3 1.56.9l11-6.86a1.05 1.05 0 0 0 0-1.8l-11-6.86A1.05 1.05 0 0 0 8 5.14z\"/>", f:true},
"pause": {d:"<path d=\"M7 5h3.2v14H7zM13.8 5H17v14h-3.2z\"/>", f:true},
"next": {d:"<path d=\"M15 5l-7 7 7 7\"/>", f:false},
"prev": {d:"<path d=\"M9 5l7 7-7 7\"/>", f:false},
"star": {d:"<path d=\"M12 3.4 13.9 9h5.7l-4.6 3.4 1.8 5.6L12 14.6 7.2 18l1.8-5.6L4.4 9h5.7z\"/>", f:false},
"star-fill": {d:"<path d=\"M12 3.4 13.9 9h5.7l-4.6 3.4 1.8 5.6L12 14.6 7.2 18l1.8-5.6L4.4 9h5.7z\"/>", f:true},
"heart": {d:"<path d=\"M12 20.5S4 15 4 9.6A4.4 4.4 0 0 1 12 6.9a4.4 4.4 0 0 1 8 2.7c0 5.4-8 10.9-8 10.9z\"/>", f:false},
"share": {d:"<circle cx=\"18\" cy=\"5\" r=\"2.4\"/><circle cx=\"6\" cy=\"12\" r=\"2.4\"/><circle cx=\"18\" cy=\"19\" r=\"2.4\"/><path d=\"M8.2 10.9 15.8 6.2M8.2 13.1l7.6 4.7\"/>", f:false},
"qibla": {d:"<circle cx=\"12\" cy=\"12\" r=\"8.2\"/><path d=\"M15.2 8.8 10 10.6 8.8 15.2 14 13.4z\"/>", f:false},
"settings": {d:"<circle cx=\"12\" cy=\"12\" r=\"3.1\"/><path d=\"M19.3 14.2a7.7 7.7 0 0 0 0-4.4l1.6-1.2-1.6-2.8-1.9.8a7.7 7.7 0 0 0-3.8-2.2L13.2 2.4h-2.4l-.4 2a7.7 7.7 0 0 0-3.8 2.2l-1.9-.8L3.1 8.6l1.6 1.2a7.7 7.7 0 0 0 0 4.4l-1.6 1.2 1.6 2.8 1.9-.8a7.7 7.7 0 0 0 3.8 2.2l.4 2h2.4l.4-2a7.7 7.7 0 0 0 3.8-2.2l1.9.8 1.6-2.8z\"/>", f:false},
"mic": {d:"<rect x=\"9.2\" y=\"2.8\" width=\"5.6\" height=\"10.4\" rx=\"2.8\"/><path d=\"M5.8 11.4a6.2 6.2 0 0 0 12.4 0M12 17.6V21M9 21h6\"/>", f:false},
"story": {d:"<path d=\"M4.4 4.6h6.2a3 3 0 0 1 3 3V20a2.4 2.4 0 0 0-2.4-2.4H4.4z\"/><path d=\"M19.6 4.6h-3.2a3 3 0 0 0-3 3V20a2.4 2.4 0 0 1 2.4-2.4h3.8z\"/>", f:false},
"home": {d:"<path d=\"M12 3.4 3.1 11.3h2.6v9.3h5.1v-5.3h2.4v5.3h5.1v-9.3h2.6z\"/>", f:false},
"alert": {d:"<circle cx=\"12\" cy=\"12\" r=\"8.4\"/><path d=\"M12 7.8v5.2\"/><path d=\"M12 16.4v.1\"/>", f:false},
"check": {d:"<path d=\"M4.8 12.6l4.4 4.4 10-10.2\"/>", f:false},
"info": {d:"<circle cx=\"12\" cy=\"12\" r=\"8.4\"/><path d=\"M12 11v5.2\"/><path d=\"M12 7.8v.1\"/>", f:false},
"queue": {d:"<path d=\"M4 7h10M4 12h10M4 17h6\"/><path d=\"M17.6 10.4v6.2\"/><path d=\"M15.2 14.4l2.4 2.4 2.4-2.4\"/>", f:false},
"chevron": {d:"<path d=\"M15 5l-7 7 7 7\"/>", f:false},
"close": {d:"<path d=\"M6 6l12 12M18 6L6 18\"/>", f:false},
};

function svg(name){
var it = ICONS[name] || ICONS.chevron;
var ns = "http://www.w3.org/2000/svg";
var el = document.createElementNS(ns, "svg");
el.setAttribute("viewBox", "0 0 24 24");
el.setAttribute("class", "ds-svg");
el.setAttribute("aria-hidden", "true");
el.setAttribute("focusable", "false");
if(it.f) el.setAttribute("data-fill", "1");
el.innerHTML = it.d;
return el;
}

var GLYPHS = {
"\u06E9": "mushaf", 
"\u25C9": "radio", 
"\u2727": "qibla", 
"\u2699": "settings", 
"\u2605": "star", 
"\u2606": "star", 
"\u2741": "adhkar", 
"\u2302": "home", 
"\u2315": "search", 
"\u2665": "heart", 
"\u2715": "close", 
"\u00D7": "close" 
};

var SKIP = ".splogo,.vhglyph,.star,#readerView,.qtext,.tafpanel,#tafPanel,#tafBody,#tafAyah," +
".m22-sheet,.m22-back,.mushaf-page,.spchip,.speedrow";
function replaceIn(node){
if(!node || node.nodeType !== 3) return false;
var raw = node.nodeValue;
if(!raw) return false;
var t = raw.trim();
if(!t) return false;
var name = GLYPHS[t];
var cut = 0;
if(name){ cut = raw.indexOf(t) + t.length; } 
else if(t.charAt(0) === "\u2605" && t.charAt(1) === " "){ 
name = "star"; cut = raw.indexOf("\u2605") + 1;
}
if(!name) return false;
var parent = node.parentNode;
if(!parent || (parent.closest && parent.closest(SKIP))) return false;
var frag = document.createDocumentFragment();
var start = raw.indexOf(t) >= 0 ? raw.indexOf(t) : 0;
if(start > 0) frag.appendChild(document.createTextNode(raw.slice(0, start)));
frag.appendChild(svg(name));
var rest = raw.slice(cut).replace(/^\s+/, "");
if(rest) frag.appendChild(document.createTextNode(" " + rest));
parent.replaceChild(frag, node);
return true;
}
function scan(root){
if(!root || root.nodeType !== 1 || !root.isConnected) return;
if(root.closest && root.closest(SKIP)) return;
var kids = root.childNodes;
for(var i = kids.length - 1; i >= 0; i--){
if(kids[i].nodeType === 3) replaceIn(kids[i]);
}
if(!root.querySelectorAll) return;
var all = root.querySelectorAll("*");
for(var j = 0; j < all.length; j++){
var el = all[j];
if(el.closest && el.closest(SKIP)) continue;
var ch = el.childNodes;
for(var k = ch.length - 1; k >= 0; k--){
if(ch[k].nodeType === 3) replaceIn(ch[k]);
}
}
}
var queued = [];
var raf = 0;
function flush(){
raf = 0;
var list = queued; queued = [];
for(var i = 0; i < list.length; i++){ scan(list[i]); emptyIcons(list[i]); }
}
function enqueue(el){
if(!el) return;
if(queued.indexOf(el) > -1) return;
queued.push(el);
if(!raf) raf = requestAnimationFrame(flush);
}
function startObserver(){
if(!window.MutationObserver) return;
var mo = new MutationObserver(function(muts){
for(var i = 0; i < muts.length; i++){
var add = muts[i].addedNodes;
for(var j = 0; j < add.length; j++){
if(add[j].nodeType === 1) enqueue(add[j]);
}
}
});
mo.observe(document.body, {childList: true, subtree: true});
}

function loading(target, on){
var list = !target ? [] : (target.nodeType === 1 ? [target] : Array.prototype.slice.call(target));
for(var i = 0; i < list.length; i++){
var el = list[i];
if(!el || !el.classList) continue;
if(on){ el.classList.add("ds-loading"); el.setAttribute("aria-busy", "true"); }
else { el.classList.remove("ds-loading"); el.removeAttribute("aria-busy"); }
}
}

function bindAudio(){
var pairs = [
["audio", ["playBtn", "homePlayBtn", "miniBtn"]],
["qAudio", ["qPlayBtn"]]
];
pairs.forEach(function(pair){
var a = document.getElementById(pair[0]);
if(!a) return;
var btns = pair[1].map(function(id){ return document.getElementById(id); }).filter(Boolean);
if(!btns.length) return;
var timer = 0;
function on(){ loading(btns, true); clearTimeout(timer); timer = setTimeout(function(){ loading(btns, false); }, 12000); }
function off(){ clearTimeout(timer); loading(btns, false); }
a.addEventListener("waiting", on);
a.addEventListener("loadstart", on);
a.addEventListener("playing", off);
a.addEventListener("canplay", off);
a.addEventListener("pause", off);
a.addEventListener("ended", off);
a.addEventListener("error", off);
});
}

function mk(tag, cls, txt){
var e = document.createElement(tag);
if(cls) e.className = cls;
if(txt != null) e.textContent = txt;
return e;
}

var toastTimer = 0;
function toast(text, type){
var el = document.getElementById("toast");
if(!el) return;
el.textContent = text || "";
if(type) el.setAttribute("data-type", type); else el.removeAttribute("data-type");
el.classList.add("show");
clearTimeout(toastTimer);
toastTimer = setTimeout(function(){ el.classList.remove("show"); }, 2400);
}

var OK_WORDS = ["تم النسخ","تم الحفظ","تم","أُضيف","تمت الإضافة","تم الحذف","حُذف","نُقل","نُسخ","حُفظ"];
var ERR_WORDS = ["فشل", "تعذّر", "لا يوجد اتصال", "خطأ", "حدثت مشكلة"];
function classifyToast(){
var el = document.getElementById("toast");
if(!el || el.hasAttribute("data-type")) return;
var t = el.textContent || "";
for(var i = 0; i < ERR_WORDS.length; i++) if(t.indexOf(ERR_WORDS[i]) > -1){ el.setAttribute("data-type", "err"); return; }
for(var j = 0; j < OK_WORDS.length; j++) if(t.indexOf(OK_WORDS[j]) > -1){ el.setAttribute("data-type", "ok"); return; }
}

function confirmSheet(opt){
opt = opt || {};
return new Promise(function(resolve){
var back = mk("div", "ds-confirm-back");
var box = mk("div", "ds-confirm");
box.setAttribute("role", "alertdialog");
box.setAttribute("aria-modal", "true");
box.setAttribute("aria-label", opt.title || "تأكيد");
var cancel = mk("button", null, opt.cancel || "إلغاء");
var ok = mk("button", "ds-ok", opt.ok || "تأكيد");
var row = mk("div", "ds-confirm-btns");
row.appendChild(cancel);
row.appendChild(ok);
box.appendChild(mk("h3", null, opt.title || "متأكد؟"));
if(opt.text) box.appendChild(mk("p", null, opt.text));
box.appendChild(row);
back.appendChild(box);
document.body.appendChild(back);
cancel.focus();
function done(v){
document.removeEventListener("keydown", onKey);
if(back.parentNode) back.parentNode.removeChild(back);
resolve(v);
}
function onKey(e){ if(e.key === "Escape" || e.keyCode === 27){ e.preventDefault(); done(false); } }
cancel.addEventListener("click", function(){ done(false); });
ok.addEventListener("click", function(){ done(true); });
back.addEventListener("click", function(e){ if(e.target === back) done(false); });
document.addEventListener("keydown", onKey);
});
}

var CONFIRMS = {
resetBtn: {title: "تصفير كل البيانات", text: "سيُمسح كل شيء: المفضلة، وآخر موضع قراءة، والإحصائيات والإعدادات. لا يمكن التراجع.", ok: "امسح"},
resetStatsBtn: {title: "تصفير الإحصائيات", text: "عدد الصفحات والآيات والأيام المتتابعة سيعود صفرًا.", ok: "صفّر"},
clearPosBtn: {title: "مسح آخر موضع قراءة", text: "لن يظهر «أكمل من حيث توقفت» مرة أخرى حتى تفتح صفحة جديدة.", ok: "امسح"},
axQClear: {title: "مسح قائمة الاستماع", text: "سيُحذف كل ما في القائمة.", ok: "امسح"}
};
var CONFIRM_SEL = "#resetBtn,#resetStatsBtn,#clearPosBtn,#axQClear,[data-ds-confirm]";
var bypass = null;
function bindConfirms(){
document.addEventListener("click", function(e){
var t = e.target && e.target.closest ? e.target.closest(CONFIRM_SEL) : null;
if(!t) return;
if(bypass === t){ bypass = null; return; }
e.preventDefault();
e.stopImmediatePropagation();
var cfg = CONFIRMS[t.id] || {
title: t.getAttribute("data-ds-title") || "متأكد؟",
text: t.getAttribute("data-ds-text") || "",
ok: t.getAttribute("data-ds-ok") || "تأكيد"
};
confirmSheet(cfg).then(function(ok){
if(!ok) return;
bypass = t;
t.dispatchEvent(new MouseEvent("click", {bubbles: true, cancelable: true, view: window}));
bypass = null;
});
}, true);
}

function skeleton(host, rows){
if(!host) return;
var old = host.querySelector(".ds-skel");
if(old) old.parentNode.removeChild(old);
var n = rows | 0;
if(!n){ host.removeAttribute("aria-busy"); host.classList.remove("ds-skel-host"); return; }
var wrap = mk("div", "ds-skel");
wrap.setAttribute("aria-hidden", "true");
for(var i = 0; i < n; i++){
var r = mk("div", "ds-skel-row");
r.appendChild(mk("i", "ds-sk-av"));
var lines = mk("div", "ds-sk-lines");
lines.appendChild(mk("i", "ds-sk-l1"));
lines.appendChild(mk("i", "ds-sk-l2"));
r.appendChild(lines);
wrap.appendChild(r);
}
host.classList.add("ds-skel-host");
host.setAttribute("aria-busy", "true");
host.appendChild(wrap);
}

function empty(host, opt){
if(!host) return;
opt = opt || {};
host.innerHTML = "";
var wrap = mk("div", "ds-empty");
if(opt.icon) wrap.setAttribute("data-ds-empty", opt.icon);
if(opt.text) wrap.appendChild(mk("div", null, opt.text));
if(opt.action && opt.action.label){
var b = mk("button", "ds-empty-btn", opt.action.label);
if(opt.action.onClick) b.addEventListener("click", opt.action.onClick);
wrap.appendChild(b);
}
host.appendChild(wrap);
}

var LABELS = {
homePlayBtn: "تشغيل أو إيقاف البث", homeShare: "مشاركة التطبيق", homeBell: "تنبيه الأذان",
playBtn: "تشغيل أو إيقاف البث", miniBtn: "تشغيل أو إيقاف", miniOpen: "فتح المشغل",
shareAyah: "مشاركة الآية", uniClear: "مسح البحث", compClose: "إغلاق",
qPlayBtn: "تشغيل التلاوة", readerBack: "رجوع", qExit: "خروج من وضع القراءة"
};
function a11y(root){
Object.keys(LABELS).forEach(function(id){
var el = document.getElementById(id);
if(el && !el.getAttribute("aria-label")) el.setAttribute("aria-label", LABELS[id]);
});
var t = document.getElementById("toast");
if(t && !t.getAttribute("aria-live")){ t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); }
var live = document.querySelectorAll(".status,.sleepnote,.ds-msg");
for(var i = 0; i < live.length; i++){
if(!live[i].getAttribute("aria-live")) live[i].setAttribute("aria-live", "polite");
}
if(!root || !root.querySelectorAll) return;
var btns = root.querySelectorAll("button");
for(var j = 0; j < btns.length; j++){
var b = btns[j];
if(b.getAttribute("aria-label") || b.getAttribute("title")) continue;
if((b.textContent || "").trim()) continue;
var lbl = b.getAttribute("data-ds-label");
if(lbl) b.setAttribute("aria-label", lbl);
}
}

function emptyIcons(root){
var list = [];
if(root && root.nodeType === 1 && root.classList && root.classList.contains("dempty")) list.push(root);
if(root && root.querySelectorAll) list = list.concat(Array.prototype.slice.call(root.querySelectorAll(".dempty")));
list.forEach(function(d){
if(d.hasAttribute("data-ds-empty")) return;
var t = d.textContent || "";
var k = /مفضل/.test(t) ? "star" : (/قائمة|انتظار|استمع/.test(t) ? "queue" : (/إذاع|بث|راديو/.test(t) ? "radio" : "search"));
d.setAttribute("data-ds-empty", k);
});
}

function boot(){
scan(document.body);
startObserver();
bindAudio();
bindConfirms();
a11y(document.body);
emptyIcons(document.body);
var t = document.getElementById("toast");
if(t && window.MutationObserver){
new MutationObserver(classifyToast).observe(t, {childList: true, characterData: true, subtree: true});
}
}
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
window.DS = {
icon: svg,
html: function(name){ return svg(name).outerHTML; },
loading: loading,
toast: toast,
confirm: confirmSheet,
skeleton: skeleton,
empty: empty,
a11y: a11y,
scan: scan,
names: Object.keys(ICONS)
};
})();


(function () {
"use strict";
if (window.__hn) return;
window.__hn = 1;
var W = window;
var QR = W.QR || {};
var QRA = W.QRA || {};
function $(id) { return document.getElementById(id); }
function all(sel, root) {
return Array.prototype.slice.call((root || document).querySelectorAll(sel));
}
function mk(tag, cls, html) {
var d = document.createElement(tag);
if (cls) d.className = cls;
if (html != null) d.innerHTML = html;
return d;
}
function on(el, ev, fn, opt) { if (el) el.addEventListener(ev, fn, opt); }
function esc(s) {
return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
});
}
function n2(x) { return String(x == null ? "" : x).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }); }

function stateObj() { try { return QR.state ? QR.state() : null; } catch (e) { return null; } }
function S() { var s = stateObj(); return s && s.S ? s.S : null; }
function saveS() { try { if (QR.save) QR.save(); } catch (e) { } }
function showView(v, k) { try { return QR.showView ? QR.showView(v, k) : null; } catch (e) { } }
function surahNo(v) {
if (v && typeof v === "object") return v.number || v.num || v.n || v.id || v.surah || 1;
var k = parseInt(v, 10);
return isFinite(k) && k > 0 ? k : 1;
}
function surahName(n) {
var k = surahNo(n);
try { var v = QR.surahName ? QR.surahName(k) : String(k); return String(v == null ? k : v); } catch (e) { return String(k); }
}
function openSurah(n, a) { try { if (QR.openSurah) return QR.openSurah(n, a); } catch (e) { } }
function stations() { try { return (QRA.stations && QRA.stations()) || []; } catch (e) { return []; } }
function stationById(id) {
var arr = stations();
for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
return null;
}
function activeView() {
var v = document.querySelector(".view.active");
return v ? v.id.replace("view-", "") : "home";
}

var KEY = "qr_hn_v1";
var D = (function () {
var d = null;
try { d = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { }
if (!d || typeof d !== "object") d = {};
if (!d.plays || typeof d.plays !== "object") d.plays = {};
if (!d.more || typeof d.more !== "object") d.more = {};
var bad = [];
for (var k in d.plays) {
var p = d.plays[k];
if (!p || k.indexOf("[object") > -1 || String(p.name || "").indexOf("[object") > -1) bad.push(k);
}
for (var i = 0; i < bad.length; i++) delete d.plays[bad[i]];
return d;
})();
function saveD() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { } }
function dayKey(d) {
d = d || new Date();
return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
}
function times(n) {
if (n === 1) return "مرة واحدة";
if (n === 2) return "مرتين";
if (n >= 3 && n <= 10) return n + " مرات";
return n + " مرة";
}
function relTime(ts) {
if (!ts) return "";
var m = Math.floor((Date.now() - ts) / 60000);
if (m < 1) return " · الآن";
if (m === 1) return " · منذ دقيقة";
if (m === 2) return " · منذ دقيقتين";
if (m < 60) return " · منذ " + m + (m <= 10 ? " دقائق" : " دقيقة");
var h = Math.floor(m / 60);
if (h === 1) return " · منذ ساعة";
if (h === 2) return " · منذ ساعتين";
if (h < 24) return " · منذ " + h + (h <= 10 ? " ساعات" : " ساعة");
var d = Math.floor(h / 24);
if (d === 1) return " · أمس";
if (d === 2) return " · منذ يومين";
if (d < 30) return " · منذ " + d + (d <= 10 ? " أيام" : " يومًا");
return "";
}
var IC = {
play: '<svg viewBox="0 0 24 24"><path d="M8 5.6v12.8L19 12z"/></svg>',
book: '<svg viewBox="0 0 24 24"><path d="M4 5.6c3-1 6-1 8 .8 2-1.8 5-1.8 8-.8V19c-3-1-6-1-8 .8-2-1.8-5-1.8-8-.8z"/><path d="M12 6.4v13.4"/></svg>',
radio: '<svg viewBox="0 0 24 24"><path d="M8 5.4v13.2l11.2-6.6z"/></svg>',
story: '<svg viewBox="0 0 24 24"><path d="M4 6.4h16v9.2H13l-4 3.4v-3.4H4z"/></svg>'
};

function isBefore(a, b) {
var n = a.nextSibling;
while (n) { if (n === b) return true; n = n.nextSibling; }
return false;
}
function orderHome() {
var home = $("view-home");
if (!home) return;
var strip = home.querySelector(".v2-strip");
var cont = $("contCard");
var hero = home.querySelector("section.hero");
var search = $("homeSearchBtn");
var verse = $("sHomeVerse");
var dhikr = $("hnDhikr");
var duo = home.querySelector(".duo");
var most = $("hnMost");
var tiles = home.querySelector(".v2-tiles");
var secttl = home.querySelector(".secttl");
var stlist = home.querySelector(".stlist");

var seq = [strip, cont, hero, search, verse, dhikr, duo, most, tiles, secttl, stlist].filter(function (x) {
return !!x;
});
for (var i = 0; i < seq.length - 1; i++) {
var a = seq[i], b = seq[i + 1];
if (!a || !b || a === b || a.parentNode !== home || b.parentNode !== home) continue;
if (!isBefore(a, b)) home.insertBefore(a, b);
}

[verse, dhikr].forEach(function (el) {
if (el && !el.parentNode) el.style.display = "none";
});
}

var syncing = false;
function storyRow() {
var box = $("contCard"), host = $("contRows");
if (!box || !host) return;
var wrap = $("hnStoryRow");
if (!wrap) {
wrap = mk("div");
wrap.id = "hnStoryRow";
if (host.nextSibling) host.parentNode.insertBefore(wrap, host.nextSibling);
else host.parentNode.appendChild(wrap);
}
var s = S(), l = (s && s.last) || {};
if (!l.story || !l.storyTs) { wrap.innerHTML = ""; syncResume(); return; }
wrap.innerHTML =
'<button class="crow" id="hnStoryBtn" type="button">' +
'<span class="cic">' + IC.story + '</span>' +
'<span class="ctxt"><b>' + esc(l.storyName || "قصة") + '</b>' +
'<span>قصة' + relTime(l.storyTs) + '</span></span>' +
'<span class="cgo">أكمل</span>' +
'</button>';
on($("hnStoryBtn"), "click", function () { openStoryById(l.story, l.storySeries); });
syncResume();
}
function syncResume() {
if (syncing) return;
var box = $("contCard"), host = $("contRows"), wrap = $("hnStoryRow");
if (!box) return;
var appRows = host ? host.children.length : 0;
var myRows = wrap ? wrap.children.length : 0;
var want = (appRows + myRows) ? "block" : "none";
if (box.style.display !== want) {
syncing = true;
box.style.display = want;
syncing = false;
}
}
function bindResumeWatch() {
var box = $("contCard"), host = $("contRows");
if (!box) return;
if (window.MutationObserver) {
new MutationObserver(syncResume).observe(box, { attributes: true, attributeFilter: ["style"] });
if (host) new MutationObserver(function () { storyRow(); labelContinue(); }).observe(host, { childList: true });
}
var head = box.querySelector(".conthd span");
if (head) head.textContent = "استكمل آخر شيء";
storyRow();
labelContinue();
}

function labelContinue() {
var host = $("contRows");
if (!host) return;
all(".crow .cgo", host).forEach(function (c) {
if (c.textContent !== "أكمل") c.textContent = "أكمل";
});
}
function openStoryById(id, series) {
if (!id) return;
showView("stories");
setTimeout(function () {
var key = series || String(id).replace(/-\d+$/, "");

if (window.QRLazy) QRLazy.ensureKey($("storyList"), key);
var el = document.querySelector('#storyList [data-story="' + key + '"]');
if (el) { el.click(); return; }
if (window.QRLazy) QRLazy.ensureKey($("storyList"), id);
el = document.querySelector('#storyList [data-story="' + id + '"]');
if (el) el.click();
}, 140);
}

function playKey(p) { return p.kind + ":" + p.id + (p.sub ? ":" + p.sub : ""); }
function countPlay(info) {
if (!info || !info.id) return;
var k = playKey(info);
var p = D.plays[k];
if (!p) p = D.plays[k] = { n: 0 };
p.n = (p.n || 0) + 1;
p.ts = Date.now();
p.name = info.name;
p.kind = info.kind;
p.id = info.id;
if (info.sub) p.sub = info.sub;
if (info.series) p.series = info.series;
saveD();
renderMost();
}
var lastPlayed = {};
function hookAudio(audioEl, slot, resolve) {
if (!audioEl || audioEl.__hnHooked) return;
audioEl.__hnHooked = 1;
on(audioEl, "play", function () {
var info = null;
try { info = resolve(); } catch (e) { info = null; }
if (!info) return;
var k = playKey(info);
if (lastPlayed[slot] === k) return; 
lastPlayed[slot] = k;
countPlay(info);
});
}
function radioInfo() {
var s = S();
if (!s || !s.station) return null;
var st = stationById(s.station);
if (!st) return null;
if (st.type === "reciter") {
var stt = stateObj();
var sn = surahNo(stt && stt.surah);
return { kind: "reciter", id: st.id, sub: String(sn), name: st.name + " — سورة " + surahName(sn) };
}
return { kind: "radio", id: st.id, name: st.name };
}
function quranInfo() {
var stt = stateObj();
if (!stt || !stt.surah) return null;
var sn = surahNo(stt.surah);
return { kind: "quran", id: String(sn), name: "سورة " + surahName(sn) };
}
function storyInfo() {
var box = $("storyText");
var id = box ? box.getAttribute("data-story") : "";
if (!id) return null;
var t = box.querySelector(".stitle");
var name = t ? t.textContent.replace(/\s+/g, " ").trim() : "";
return { kind: "story", id: id, series: String(id).replace(/-\d+$/, ""), name: name || "قصة" };
}
function hookPlays() {
try { hookAudio(QRA.audio, "radio", radioInfo); } catch (e) { }
try { hookAudio(QRA.qAudio, "quran", quranInfo); } catch (e) { }
try { hookAudio(QRA.storyAudio && QRA.storyAudio(), "story", storyInfo); } catch (e) { }

var sa = null;
try { sa = QRA.storyAudio && QRA.storyAudio(); } catch (e) { }
if (sa && !sa.__hnStoryLast) {
sa.__hnStoryLast = 1;
on(sa, "play", function () {
var info = storyInfo();
var s = S();
if (!info || !s) return;
if (!s.last) s.last = {};
s.last.story = info.id;
s.last.storySeries = info.series;
s.last.storyName = info.name;
s.last.storyTs = Date.now();
saveS();
storyRow();
});
}
}
function kindWord(p) {
if (p.kind === "radio") return "إذاعة";
if (p.kind === "reciter") return "تلاوة";
if (p.kind === "quran") return "مصحف";
if (p.kind === "story") return "قصة";
return "تشغيل";
}
function renderMost() {
var home = $("view-home");
var duo = home ? home.querySelector(".duo") : null;
if (!home || !duo) return;
var host = $("hnMost");
if (!host) {
host = mk("div", "dcard");
host.id = "hnMost";
host.innerHTML = '<div class="dh"><b>الأكثر استماعاً</b><span></span></div><div id="hnMostRows"></div>';
duo.parentNode.insertBefore(host, duo.nextSibling);
}
var rows = $("hnMostRows");
if (!rows) return;
var arr = [];
for (var k in D.plays) {
var p = D.plays[k];
if (p && p.n > 0 && p.name) arr.push(p);
}
arr.sort(function (a, b) { return (b.n - a.n) || ((b.ts || 0) - (a.ts || 0)); });
var seen = {}, uniq = [];
arr.forEach(function (p) {
var id = p.kind === "story" ? "story:" + (p.series || p.name) : p.kind + ":" + p.name;
if (seen[id]) return;
seen[id] = 1;
uniq.push(p);
});
arr = uniq.slice(0, 4);
if (!arr.length) {
host.style.display = "none";
rows.innerHTML = "";
return;
}
host.style.display = "";
var html = "";
arr.forEach(function (p) {
html += '<div class="ditem" data-hn="' + esc(playKey(p)) + '">' +
'<div class="dt"><b>' + esc(p.name) + '</b>' +
'<span>' + kindWord(p) + ' · اتشغّلت ' + times(p.n) + '</span></div></div>';
});
rows.innerHTML = html;
all("[data-hn]", rows).forEach(function (el) {
on(el, "click", function () { openPlayed(el.getAttribute("data-hn")); });
});
orderHome();
}
function openPlayed(key) {
var p = D.plays[key];
if (!p) return;
if (p.kind === "radio" || p.kind === "reciter") { openStation(p.id); return; }
if (p.kind === "quran") {
showView("quran");
setTimeout(function () { openSurah(Number(p.id) || 1); }, 120);
return;
}
if (p.kind === "story") { openStoryById(p.id, p.series); return; }
}
function openStation(id) {
var st = stationById(id);
showView("radio");
setTimeout(function () {
var playing = QRA.audio && !QRA.audio.paused;
var s = S();
if (s && s.station === id && playing) return; 
var rows = all("#stationList .srow");
for (var i = 0; i < rows.length; i++) {
var nm = rows[i].querySelector(".nm");
if (nm && st && nm.textContent.trim() === st.name) {
var grp = rows[i].closest(".stgroup");
var head = grp ? grp.querySelector(".compseasonshead") : null;
var body = grp ? grp.querySelector(".compbody") : null;
if (head && body && body.style.display === "none") head.click();
rows[i].click();
return;
}
}
}, 120);
}

var ADH = null;
function parseAdhkar(src) {
var i = src.indexOf("var ADHKAR");
if (i < 0) return null;
var s = src.indexOf("{", i), depth = 0, q = 0, end = -1;
for (var k = s; k < src.length; k++) {
var c = src.charAt(k);
if (q) {
if (c === "\\") { k++; continue; }
if (c === q) q = 0;
continue;
}
if (c === '"' || c === "'") { q = c; continue; }
if (c === "{") depth++;
else if (c === "}") { depth--; if (!depth) { end = k; break; } }
}
if (end < 0) return null;
var obj = null;
try { obj = (new Function("return (" + src.slice(s, end + 1) + ");"))(); } catch (e) { return null; }
if (!obj || !obj.morning || !obj.evening) return null;
return obj;
}
function loadAdhkar(cb) {

try {
var A = window.ADHKAR;
if (A && A.morning && A.evening) { cb(A); return; }
} catch (e) { }
if (window.__adhSrc) { var o0 = parseAdhkar(window.__adhSrc); if (o0) cb(o0); return; }
var tag = document.querySelector('script[src*="app.js"]');
var url = tag ? tag.getAttribute("src") : "./app.js";
fetch(url).then(function (r) { return r.text(); }).then(function (t) {
window.__adhSrc = t;
var obj = parseAdhkar(t);
if (obj) cb(obj);
}).catch(function () { });
}
function dhikrPeriod() {
var h = new Date().getHours();
return (h >= 16 || h < 4) ? "evening" : "morning";
}
function pickDhikr(list, seed) {
var h = 0;
for (var i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 1000003;
return list[h % list.length];
}
function renderDhikr() {
if (!ADH) return;
var per = dhikrPeriod();
var list = ADH[per] || [];
if (!list.length) return;
var item = pickDhikr(list, dayKey());
var home = $("view-home");
if (!home) return;
var host = $("hnDhikr");
if (!host) {
host = mk("button", "s-home-verse");
host.id = "hnDhikr";
host.type = "button";
host.innerHTML = '<div class="s-hv-top"><b>ذكر اليوم</b><span id="hnDhikrTag"></span></div>' +
'<div class="s-hv-txt" id="hnDhikrTxt"></div>' +
'<div class="s-hv-ref" id="hnDhikrRef"></div>';
on(host, "click", function () { showView("adhkar"); });
var verse = $("sHomeVerse"), search = $("homeSearchBtn");
var anchor = verse || search;
if (anchor && anchor.parentNode === home) home.insertBefore(host, anchor.nextSibling);
else home.appendChild(host);
}
var txt = $("hnDhikrTxt");
if (txt) txt.textContent = item.t;
var tag = $("hnDhikrTag");
if (tag) tag.textContent = (per === "morning" ? "الصباح" : "المساء");
var ref = $("hnDhikrRef");
if (ref) ref.textContent = (item.n > 1 ? "×" + n2(item.n) : "مرة واحدة") + " · من أذكار التطبيق";
orderHome();
}

var NAV = [
{ key: "home", label: "الرئيسية", attr: 'data-view="home"', svg: '<path d="M12 3.4 3.1 11.3h2.6v9.3h5.1v-5.3h2.4v5.3h5.1v-9.3h2.6z"/>' },
{ key: "quran", label: "المصحف", attr: 'data-view="quran"', svg: '<path d="M4 5.6c3-1 6-1 8 .8 2-1.8 5-1.8 8-.8V19c-3-1-6-1-8 .8-2-1.8-5-1.8-8-.8z"/><path d="M12 6.4v13.4"/>' },
{ key: "radio", label: "الاستماع", attr: 'data-view="radio"', fab: true, svg: '<circle cx="12" cy="12" r="2.9"/><path d="M8 5.4v13.2l11.2-6.6z"/>' },
{ key: "adhkar", label: "الأذكار", attr: 'data-view="adhkar"', svg: '<path d="M12 3.6c3.2 3.6 5.4 6.4 5.4 9.1a5.4 5.4 0 0 1-10.8 0c0-2.7 2.2-5.5 5.4-9.1z"/>' },
{ key: "more", label: "المزيد", attr: 'data-view="more"', svg: '<circle cx="6" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18" cy="12" r="1.7"/>' }
];
var pinnedNav = null;
function buildNav() {
var nav = document.querySelector("nav.nav");
if (!nav) return;
var html = "";
NAV.forEach(function (it) {
var inner = it.fab
? '<span class="cfc"><svg viewBox="0 0 24 24" aria-hidden="true">' + it.svg + '</svg></span>'
: '<svg viewBox="0 0 24 24" aria-hidden="true">' + it.svg + '</svg>';
html += '<button ' + it.attr + (it.fab ? ' class="cfab"' : '') + ' aria-label="' + it.label + '">' +
inner + '<span class="lbl">' + it.label + '</span></button>';
});
nav.innerHTML = html;
all("button", nav).forEach(function (b) {
on(b, "click", function () {
var v = b.getAttribute("data-view");
if (v === "prayer") { pinnedNav = "prayer"; gotoPrayer(); return; }
pinnedNav = null;
showView(v, b.getAttribute("data-nav"));
syncNav(v);
});
});
}

function bindHomeBrand() {
var brand = document.querySelector(".top .brand");
if (!brand || brand.getAttribute("data-hn-home")) return;
brand.setAttribute("data-hn-home", "1");
brand.setAttribute("role", "button");
brand.setAttribute("aria-label", "الرئيسية");
brand.style.cursor = "pointer";
on(brand, "click", function () { showView("home"); });
}
function bindHomePrayer() {
var row = document.getElementById("homePrayers");
var card = row && row.parentNode;
if (!card || card.getAttribute("data-hn-pr")) return;
card.setAttribute("data-hn-pr", "1");
card.style.cursor = "pointer";
on(card, "click", function () { gotoPrayer(); });
}
function bindPrayerBack() {
var v = document.getElementById("view-prayer");
if (!v || v.querySelector(".vhback")) return;
var host = v.querySelector(".viewhead") || v;
var b = document.createElement("button");
b.className = "vhback";
b.type = "button";
b.setAttribute("aria-label", "رجوع");
b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
b.addEventListener("click", function () { showView("home"); syncNav("home"); });
if (host === v) v.insertBefore(b, v.firstChild); else host.appendChild(b);
}
function gotoPrayer() {
showView("prayer", "home");
syncNav("home");
window.scrollTo(0, 0);
}
var lastNav = "";
function syncNav(force) {
var nav = document.querySelector("nav.nav");
if (!nav) return;
var active = activeView();
var key = force || active;
if (!force) {
if (active === "radio" && pinnedNav) key = pinnedNav;
else if (active !== "radio") pinnedNav = null;
}
var sig = key + "|" + active;
if (sig === lastNav) return;
lastNav = sig;
all("button", nav).forEach(function (b) {
var k = b.getAttribute("data-nav") || b.getAttribute("data-view");
b.classList.toggle("on", k === key);
});
paintSearch();
}
function watchViews() {
if (!window.MutationObserver) return;
var wrap = document.querySelector(".wrap") || document.body;
var obs = new MutationObserver(function () { syncNav(); });
obs.observe(wrap, { subtree: true, attributes: true, attributeFilter: ["class"] });
syncNav();
}

var moreGuard = false;
function moreKey(b) {
var v = b.getAttribute("data-view"); if (v) return "v:" + v;
var g = b.getAttribute("data-sgo"); if (g) return "sgo:" + g;
var a = b.getAttribute("data-axgo"); if (a) return "ax:" + a;
if (b.hasAttribute("data-px-cal")) return "cal";
if (b.hasAttribute("data-px-names")) return "names";
var sx = b.getAttribute("data-sx"); if (sx && sx !== "1") return "sx:" + sx;
return "t:" + (b.textContent || "").replace(/\s+/g, " ").trim().slice(0, 24);
}
function sortMore() {
var list = document.querySelector("#view-more .morelist");
if (!list) return;

if (list.querySelector(".secttl[data-sx-sec]")) return;
var btns = all("button", list);
if (btns.length < 2) return;
var arr = btns.map(function (b, i) {
var k = moreKey(b);
return { b: b, i: i, n: (D.more[k] && D.more[k].n) || 0, set: b.getAttribute("data-view") === "settings" ? 1 : 0 };
});
arr.sort(function (a, b) {
if (a.set !== b.set) return a.set - b.set;
if (b.n !== a.n) return b.n - a.n;
return a.i - b.i;
});
var same = true;
for (var j = 0; j < arr.length; j++) if (arr[j].i !== j) { same = false; break; }
if (same) return;
moreGuard = true;
arr.forEach(function (x) { list.appendChild(x.b); });
setTimeout(function () { moreGuard = false; }, 0);
}
function bindMore() {
var list = document.querySelector("#view-more .morelist");
if (!list) return;
on(list, "click", function (e) {
var b = e.target && e.target.closest ? e.target.closest("button") : null;
if (!b || !list.contains(b)) return;
var k = moreKey(b);
if (!D.more[k]) D.more[k] = { n: 0 };
D.more[k].n = (D.more[k].n || 0) + 1;
D.more[k].ts = Date.now();
saveD();
setTimeout(sortMore, 260);
}, true);
if (window.MutationObserver) {
new MutationObserver(function () { if (!moreGuard) sortMore(); }).observe(list, { childList: true });
}
sortMore();
}

var SEARCH_HTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 20.4 20.4"/></svg>' +
'<span>ابحث عن سورة أو قارئ أو ذكر</span>';
var SEARCH_HOSTS = [
{ view: "view-radio", after: ".viewhead" },
{ view: "view-quran", after: ".viewhead" },
{ view: "view-adhkar", after: ".v2-phead" },
{ view: "view-more", after: ".vhead" }
];
function addSearchBars() {
SEARCH_HOSTS.forEach(function (h) {
var view = $(h.view);
if (!view) return;
if (view.querySelector("[data-hn-search]")) return;
var b = mk("button", "hsearch hsearch-stick", SEARCH_HTML);
b.setAttribute("data-hn-search", "1");
b.type = "button";
b.setAttribute("aria-label", "بحث");
on(b, "click", function () { showView("search"); });
var anchor = h.after ? view.querySelector(h.after) : null;
if (anchor && anchor.parentNode === view) view.insertBefore(b, anchor.nextSibling);
else view.insertBefore(b, view.firstChild);
});
}
function quranReading() {
var rd = $("readerView");
var v = $("view-quran");
return !!((rd && rd.style.display !== "none") || (v && v.classList.contains("reading")));
}

function stickyHome() {
var bars = all("[data-hn-search]");
var home = $("homeSearchBtn");
if (home && bars.indexOf(home) < 0) bars.push(home);
bars.forEach(function (b) {
if (b.className.indexOf("hsearch-stick") < 0) b.className += " hsearch-stick";
});
guardTopEdge(bars);
}

function guardTopEdge(bars) {
var off = $("offbar");
if (!off || !bars.length) return;
var sync = function () {
var shown = !!(off.classList && off.classList.contains("on"));
var stuck = false;
for (var i = 0; i < bars.length; i++) {
var r = bars[i].getBoundingClientRect();
if (r.height > 0 && r.top <= 0.5 && r.bottom > 0) { stuck = true; break; }
}
var v = (!shown && stuck) ? "hidden" : "";
if (off.style.visibility !== v) off.style.visibility = v;
};
sync();
on(window, "scroll", sync, { passive: true });
if (window.MutationObserver) {
new MutationObserver(sync).observe(off, { attributes: true, attributeFilter: ["class"] });
}
}
function paintSearch() {
var kids = document.documentElement.classList.contains("kids-on");
var focus = document.body.classList.contains("m22-focus");
var reading = quranReading();
all("[data-hn-search]").forEach(function (b) {
var inQuran = b.closest ? !!b.closest("#view-quran") : false;
var hide = kids || focus || (inQuran && reading);
var want = hide ? "none" : "";
if (b.style.display !== want) b.style.display = want;
});
}
function watchSearch() {
if (!window.MutationObserver) return;
var obs = new MutationObserver(paintSearch);
obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
obs.observe(document.body, { attributes: true, attributeFilter: ["class"] });
var rd = $("readerView");
if (rd) obs.observe(rd, { attributes: true, attributeFilter: ["style", "class"] });
paintSearch();
}

function init() {
buildNav();
bindHomeBrand();
bindHomePrayer();
bindPrayerBack();
orderHome();
bindResumeWatch();
hookPlays();
renderMost();
addSearchBars();
stickyHome();
watchSearch();
bindMore();
watchViews();
loadAdhkar(function (obj) { ADH = obj; renderDhikr(); });

var tries = 0;
var t = setInterval(function () {
orderHome();
if (++tries > 12) clearInterval(t);
}, 500);
orderHome();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
})();


window.Q24_DUAS = {
"quran": [
{
"t": "وَمِنْهُم مَّن يَقُولُ رَبَّنَآ ءَاتِنَا فِى ٱلدُّنْيَا حَسَنَةً وَفِى ٱلْـَٔاخِرَةِ حَسَنَةً وَقِنَا عَذَابَ ٱلنَّارِ",
"s": "سورة البقرة — 201",
"k": "quran"
},
{
"t": "وَإِذْ يَرْفَعُ إِبْرَٰهِـۧمُ ٱلْقَوَاعِدَ مِنَ ٱلْبَيْتِ وَإِسْمَـٰعِيلُ رَبَّنَا تَقَبَّلْ مِنَّآ ۖ إِنَّكَ أَنتَ ٱلسَّمِيعُ ٱلْعَلِيمُ",
"s": "سورة البقرة — 127",
"k": "quran"
},
{
"t": "لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا ٱكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَآ إِن نَّسِينَآ أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَآ إِصْرًا كَمَا حَمَلْتَهُۥ عَلَى ٱلَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِۦ ۖ وَٱعْفُ عَنَّا وَٱغْفِرْ لَنَا وَٱرْحَمْنَآ ۚ أَنتَ مَوْلَىٰنَا فَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَـٰفِرِينَ",
"s": "سورة البقرة — 286",
"k": "quran"
},
{
"t": "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ ٱلْوَهَّابُ",
"s": "سورة آل عمران — 8",
"k": "quran"
},
{
"t": "هُنَالِكَ دَعَا زَكَرِيَّا رَبَّهُۥ ۖ قَالَ رَبِّ هَبْ لِى مِن لَّدُنكَ ذُرِّيَّةً طَيِّبَةً ۖ إِنَّكَ سَمِيعُ ٱلدُّعَآءِ",
"s": "سورة آل عمران — 38",
"k": "quran"
},
{
"t": "وَمَا كَانَ قَوْلَهُمْ إِلَّآ أَن قَالُوا۟ رَبَّنَا ٱغْفِرْ لَنَا ذُنُوبَنَا وَإِسْرَافَنَا فِىٓ أَمْرِنَا وَثَبِّتْ أَقْدَامَنَا وَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَـٰفِرِينَ",
"s": "سورة آل عمران — 147",
"k": "quran"
},
{
"t": "قَالَا رَبَّنَا ظَلَمْنَآ أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ ٱلْخَـٰسِرِينَ",
"s": "سورة الأعراف — 23",
"k": "quran"
},
{
"t": "رَبَّنَا ٱغْفِرْ لِى وَلِوَٰلِدَىَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ ٱلْحِسَابُ",
"s": "سورة ابراهيم — 41",
"k": "quran"
},
{
"t": "إِذْ أَوَى ٱلْفِتْيَةُ إِلَى ٱلْكَهْفِ فَقَالُوا۟ رَبَّنَآ ءَاتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا",
"s": "سورة الكهف — 10",
"k": "quran"
},
{
"t": "قَالَ رَبِّ ٱشْرَحْ لِى صَدْرِى وَيَسِّرْ لِىٓ أَمْرِى وَٱحْلُلْ عُقْدَةً مِّن لِّسَانِى يَفْقَهُوا۟ قَوْلِى",
"s": "سورة طه — 25-28",
"k": "quran"
},
{
"t": "۞ وَأَيُّوبَ إِذْ نَادَىٰ رَبَّهُۥٓ أَنِّى مَسَّنِىَ ٱلضُّرُّ وَأَنتَ أَرْحَمُ ٱلرَّٰحِمِينَ",
"s": "سورة الأنبياء — 83",
"k": "quran"
},
{
"t": "وَقُل رَّبِّ ٱغْفِرْ وَٱرْحَمْ وَأَنتَ خَيْرُ ٱلرَّٰحِمِينَ",
"s": "سورة المؤمنون — 118",
"k": "quran"
},
{
"t": "وَٱلَّذِينَ يَقُولُونَ رَبَّنَا هَبْ لَنَا مِنْ أَزْوَٰجِنَا وَذُرِّيَّـٰتِنَا قُرَّةَ أَعْيُنٍ وَٱجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا",
"s": "سورة الفرقان — 74",
"k": "quran"
},
{
"t": "فَتَبَسَّمَ ضَاحِكًا مِّن قَوْلِهَا وَقَالَ رَبِّ أَوْزِعْنِىٓ أَنْ أَشْكُرَ نِعْمَتَكَ ٱلَّتِىٓ أَنْعَمْتَ عَلَىَّ وَعَلَىٰ وَٰلِدَىَّ وَأَنْ أَعْمَلَ صَـٰلِحًا تَرْضَىٰهُ وَأَدْخِلْنِى بِرَحْمَتِكَ فِى عِبَادِكَ ٱلصَّـٰلِحِينَ",
"s": "سورة النمل — 19",
"k": "quran"
},
{
"t": "فَسَقَىٰ لَهُمَا ثُمَّ تَوَلَّىٰٓ إِلَى ٱلظِّلِّ فَقَالَ رَبِّ إِنِّى لِمَآ أَنزَلْتَ إِلَىَّ مِنْ خَيْرٍ فَقِيرٌ",
"s": "سورة القصص — 24",
"k": "quran"
},
{
"t": "وَوَصَّيْنَا ٱلْإِنسَـٰنَ بِوَٰلِدَيْهِ إِحْسَـٰنًا ۖ حَمَلَتْهُ أُمُّهُۥ كُرْهًا وَوَضَعَتْهُ كُرْهًا ۖ وَحَمْلُهُۥ وَفِصَـٰلُهُۥ ثَلَـٰثُونَ شَهْرًا ۚ حَتَّىٰٓ إِذَا بَلَغَ أَشُدَّهُۥ وَبَلَغَ أَرْبَعِينَ سَنَةً قَالَ رَبِّ أَوْزِعْنِىٓ أَنْ أَشْكُرَ نِعْمَتَكَ ٱلَّتِىٓ أَنْعَمْتَ عَلَىَّ وَعَلَىٰ وَٰلِدَىَّ وَأَنْ أَعْمَلَ صَـٰلِحًا تَرْضَىٰهُ وَأَصْلِحْ لِى فِى ذُرِّيَّتِىٓ ۖ إِنِّى تُبْتُ إِلَيْكَ وَإِنِّى مِنَ ٱلْمُسْلِمِينَ",
"s": "سورة الأحقاف — 15",
"k": "quran"
},
{
"t": "وَٱلَّذِينَ جَآءُو مِنۢ بَعْدِهِمْ يَقُولُونَ رَبَّنَا ٱغْفِرْ لَنَا وَلِإِخْوَٰنِنَا ٱلَّذِينَ سَبَقُونَا بِٱلْإِيمَـٰنِ وَلَا تَجْعَلْ فِى قُلُوبِنَا غِلًّا لِّلَّذِينَ ءَامَنُوا۟ رَبَّنَآ إِنَّكَ رَءُوفٌ رَّحِيمٌ",
"s": "سورة الحشر — 10",
"k": "quran"
},
{
"t": "فَتَعَـٰلَى ٱللَّهُ ٱلْمَلِكُ ٱلْحَقُّ ۗ وَلَا تَعْجَلْ بِٱلْقُرْءَانِ مِن قَبْلِ أَن يُقْضَىٰٓ إِلَيْكَ وَحْيُهُۥ ۖ وَقُل رَّبِّ زِدْنِى عِلْمًا",
"s": "سورة طه — 114",
"k": "quran"
}
],
"groups": [
{
"g": "همّ وكرب وفرج",
"items": [
{
"t": "اللَّهُمَّ إِنِّي عَبْدُكَ، ابْنُ عَبْدِكَ، ابْنُ أَمَتِكَ، نَاصِيَتِي بِيَدِكَ، مَاضٍ فِيَّ حُكْمُكَ، عَدْلٌ فِيَّ قَضَاؤُكَ، أَسْأَلُكَ بِكُــــلِّ اسْمٍ هُوَ لَكَ، سَمَّيْتَ بِهِ نَفْسَكَ، أَوْ أَنْزَلْتَهُ فِي كِتَابِكَ، أَوْ عَلَّمْتَهُ أَحَداً مِنْ خَلْقِكَ، أَوِ اسْتَأْثَرْتَ بِهِ فِي عِلْمِ الغَيْبِ عِنْدَكَ، أَنْ تَجْعَلَ القُرْآنَ رَبِيعَ قَلْبِي، وَنُورَ صَدْرِي، وَجَلاَءَ حُزْنِي، وَذَهَابَ هَمِّي",
"s": "حصن المسلم — دعاء الهم والحزن",
"k": "hisn"
},
{
"t": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ",
"s": "حصن المسلم — دعاء الهم والحزن",
"k": "hisn"
},
{
"t": "لاَ إِلَهَ إِلاَّ اللَّهُ الْعَظِيمُ الْحَلِيمُ، لاَ إِلَهَ إِلاَّ اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لاَ إِلَهَ إِلاَّ اللَّهُ رَبُّ السَّمَوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ",
"s": "حصن المسلم — دعاء الكرب",
"k": "hisn"
},
{
"t": "اللَّهُمَّ رَحْمَتَكَ أَرْجُو، فَلاَ تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ، وَأَصْلِحْ لِي شَأْنِي كُلَّهُ، لاَ إِلَهَ إِلاَّ أَنْتَ",
"s": "حصن المسلم — دعاء الكرب",
"k": "hisn"
},
{
"t": "لاَ إِلَهَ إِلاَّ أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظّالِمِينَ",
"s": "حصن المسلم — دعاء الكرب",
"k": "hisn"
},
{
"t": "اللَّهُ اللَّهُ رَبِّي لاَ أُشْرِكُ بِهِ شَيْئاً",
"s": "حصن المسلم — دعاء الكرب",
"k": "hisn"
},
{
"t": "اللَّهُمَّ لاَ سَهْلَ إِلاَّ مَا جَعَلْتَهُ سَهْلاً، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلاً",
"s": "حصن المسلم — دعاء من استصعب عليه أمر",
"k": "hisn"
},
{
"t": "قَدَرُ اللَّهُ وَمَا شَاءَ فَعَلَ",
"s": "حصن المسلم — الدعاء حينما يقع ما لا يرضاه أو ُ غلب على أمره",
"k": "hisn"
}
]
},
{
"g": "حاجات ودَين واستخارة",
"items": [
{
"t": "اللَّهُمَّ اكْفِنِي بِحَلاَلِكَ عَنْ حَرَامِكَ، وَأَغْنِنِي بِفَضْلِكِ عَمَّنْ سِوَاكَ",
"s": "حصن المسلم — دعاء قضاء الدين",
"k": "hisn"
},
{
"t": "قَالَ جَابرُ بْنُ عَبْدِ اللَّهِ رَضِيَ اللَّهُ عَنْهُمَا: كَانَ رسُولُ اللَّهِ صلى الله عليه وسلم يُعَلِّمُنَا الْاسْتِخَارَةَ فِي الْأُمُورِ كُلِّهَا كَمَا يُعَلِّمُنَا السُّورَةَ مِنَ الْقُرْآنِ، يَقُولُ: ((إِذَا هَمَّ أَحَدُكُمْ بِالْأَمْرِ فَلْيَرْكَعْ رَكْعَتَيْنِ مِنْ غَيْرِ الْفَرِيضَةِ، ثُمَّ لْيَقُلْ: اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ العَظِيمِ؛ فَإِنَّكَ تَقْدِرُ وَلاَ أَقْدِرُ، وَتَعْلَمُ وَلاَ أَعْلَمُ، وَأَنْتَ عَلاَّمُ الغُيُوبِ، اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الأمْرَ - وَيُسَمِّي حَاجَتَهُ - خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي – أَوْ قَالَ: عَاجِلِهِ وَآجِلِهِ - فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثمَّ بَارِكْ لِي فِيهِ، وَإِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي – أَوْ قَالَ: عَاجِلِهِ وَآجِلِهِ – فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ وَاقْدُرْ لِيَ الْخَيْرَ حَيْثُ كَانَ، ثُمَّ أَرْضِنِي بِهِ)).وَمَا نَدِمَ مَنِ اسْتَخَارَ الْخَالِقَ، وَشَاوَرَ الْمَخْلُوقِينَ الْمُؤْمِنِينَ وَتَثَبَّتَ فِي أَمْرِهِ، فَقَدْ قَالَ اللَّه تعالى: ﴿وَشاوِرْهُمْ فِي الْأَمْرِ فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ﴾ ",
"s": "حصن المسلم — دعاء صلاة الاستخارة",
"k": "hisn"
}
]
},
{
"g": "يومك وليلتك",
"items": [
{
"t": "بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَاَ حَوْلَ وَلَا قُوَّةَ إِلاَّ بِاللَّهِ",
"s": "حصن المسلم — الذكر عند الخروج من المنزل",
"k": "hisn"
},
{
"t": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ أَنْ أَضِلَّ، أَوْ أُضَلَّ، أَوْ أَزِلَّ، أَوْ أُزَلَّ، أَوْ أَظْلِمَ، أَوْ أُظْلَمَ، أَوْ أَجْهَلَ، أَوْ يُجْهَلَ عَلَيَّ",
"s": "حصن المسلم — الذكر عند الخروج من المنزل",
"k": "hisn"
},
{
"t": "لاَ بأْسَ طَهُورٌ إِنْ شَاءَ اللَّهُ",
"s": "حصن المسلم — الدعاء للمريض في عيادته",
"k": "hisn"
},
{
"t": "((أَسْأَلُ اللَّهَ الْعَظيمَ رَبَّ الْعَرْشِ الْعَظِيمِ أَنْ يَشْفيَكَ)) (سبع مرات)",
"s": "حصن المسلم — الدعاء للمريض في عيادته",
"k": "hisn"
},
{
"t": "إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ، اللَّهُمَّ أْجُرْنِي فِي مُصِيبَتِي، وَأَخْلِفْ لِي خَيْرَاً مِنْهَا",
"s": "حصن المسلم — دعاء من أصيب بمصيبة",
"k": "hisn"
}
]
},
{
"g": "رمضان والصيام",
"items": [
{
"t": "اللَّهُ أَكْبَرُ، اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالْأَمْنِ وَالْإِيمَانِ، وَالسَّلاَمَةِ وَالْإِسْلاَمِ، وَالتَّوْفِيقِ لِمَا تُحِبُّ رَبَّنَا وَتَرْضَى، رَبُّنَا وَرَبُّكَ اللَّهُ",
"s": "حصن المسلم — دعاء رؤية الهلال",
"k": "hisn"
},
{
"t": "ذَهَبَ الظَّمَأُ وَابْتَلَّتِ العُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ",
"s": "حصن المسلم — الدعاء عند إفطار الصائم",
"k": "hisn"
},
{
"t": "اللَّهُمَّ إِنِّي أَسْأَلُكَ بِرَحْمَتِكَ الَّتِي وَسِعَتْ كُلَّ شَيْءٍ أَنْ تَغْفِرَ لِي",
"s": "حصن المسلم — الدعاء عند إفطار الصائم",
"k": "hisn"
}
]
}
],
"sources": {
"quran": {
"name": "Tanzil Quran Text (Uthmani)",
"url": "https://tanzil.net/",
"note": "النص من ملف المصحف جوّه التطبيق"
},
"hisn": {
"name": "حصن المسلم — سعيد بن علي بن وهف القحطاني",
"url": "https://www.hisnmuslim.com/",
"note": "النصوص من واجهة الموقع الرسمي"
}
}
};








(function () {
'use strict';
var KEY = 'qr_aqsa_style';
var root = document.documentElement;
var style = 'tanzil';
try { if (localStorage.getItem(KEY) === 'aqsa') style = 'aqsa'; } catch (e) { }
function $(id) { return document.getElementById(id); }
function save(v) { try { localStorage.setItem(KEY, v); } catch (e) { } }

function page() {
var host = $('qtext');
if (!host) return null;
return host.querySelector('.mpage.mlines');
}
function metrics(pg) {
var r = pg.getBoundingClientRect();
if (!r.width || !r.height) return null;
var W = Math.round(r.width), H = Math.round(r.height);
var head = pg.querySelector('.mhead');
var T = 0;
if (head) T = Math.round(head.getBoundingClientRect().bottom - r.top);
if (!T || T < 14 || T > H * 0.2) T = Math.round(H * 0.066);
var cs = getComputedStyle(pg);
var padX = parseFloat(cs.paddingLeft) || 15;
var t = Math.round(Math.min(15, Math.max(9, padX - 3)));
return { W: W, H: H, T: T, t: t };
}

function patterns() {
return '' +
'<pattern id="aqBand" width="9" height="9" patternUnits="userSpaceOnUse">' +
'<rect width="9" height="9" style="fill:var(--aq-pink)"/>' +
'<path d="M4.5 1.15c1.05 1.35 1.05 2.55 0 3.9-1.05-1.35-1.05-2.55 0-3.9z" style="fill:var(--aq-pink-l);stroke:var(--aq-green);stroke-width:.42"/>' +
'<path d="M4.5 7.85c1.05-1.35 1.05-2.55 0-3.9-1.05 1.35-1.05 2.55 0 3.9z" style="fill:var(--aq-pink-l);stroke:var(--aq-green);stroke-width:.42"/>' +
'<circle cx="4.5" cy="4.5" r=".75" style="fill:var(--aq-red)"/>' +
'</pattern>' +
'<pattern id="aqTop" width="13" height="13" patternUnits="userSpaceOnUse">' +
'<rect width="13" height="13" style="fill:var(--aq-paper-hi)"/>' +
'<path d="M6.5 2.1c1.7 1.5 1.7 4.2 0 5.7-1.7-1.5-1.7-4.2 0-5.7z" style="fill:var(--aq-pink);stroke:var(--aq-green);stroke-width:.38;opacity:.55"/>' +
'<path d="M2.4 9.9c.8-.6 1.6-.6 2.4 0" style="fill:none;stroke:var(--aq-green-l);stroke-width:.42;opacity:.5"/>' +
'<circle cx="10.2" cy="10.3" r=".6" style="fill:var(--aq-red);opacity:.4"/>' +
'</pattern>';
}
function cornerBlock(x, y, c) {
var m = c / 2, d = c * 0.30, e = c * 0.215;
return '<g>' +
'<rect x="' + x + '" y="' + y + '" width="' + c + '" height="' + c + '" rx="1.2" style="fill:var(--aq-paper-hi);stroke:var(--aq-green);stroke-width:1"/>' +
'<rect x="' + (x + 1.6) + '" y="' + (y + 1.6) + '" width="' + (c - 3.2) + '" height="' + (c - 3.2) + '" rx=".8" style="fill:none;stroke:var(--aq-gold);stroke-width:.55"/>' +

'<rect x="' + (x + m - d) + '" y="' + (y + m - d) + '" width="' + (2 * d) + '" height="' + (2 * d) + '" style="fill:var(--aq-pink-l);stroke:var(--aq-green);stroke-width:.6"/>' +
'<rect x="' + (x + m - d) + '" y="' + (y + m - d) + '" width="' + (2 * d) + '" height="' + (2 * d) + '" transform="rotate(45 ' + (x + m) + ' ' + (y + m) + ')" style="fill:none;stroke:var(--aq-green);stroke-width:.6"/>' +
'<circle cx="' + (x + m) + '" cy="' + (y + m) + '" r="' + e + '" style="fill:var(--aq-red)"/>' +
'</g>';
}
function svgFor(m) {
var W = m.W, H = m.H, T = m.T, t = m.t;
var a = 1.6; 
var b0 = a, b1 = a + t; 
var c = t + 3; 
var hb = Math.max(6, Math.round(t * 0.52)); 
var p = [];
p.push('<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" preserveAspectRatio="none" aria-hidden="true">');
p.push('<defs>' + patterns() + '</defs>');

p.push('<rect x="' + b0 + '" y="' + b0 + '" width="' + (W - 2 * b0) + '" height="' + hb + '" style="fill:url(#aqBand)"/>');
p.push('<rect x="' + b0 + '" y="' + (T - hb - 1) + '" width="' + (W - 2 * b0) + '" height="' + hb + '" style="fill:url(#aqBand)"/>');

p.push('<rect x="' + b0 + '" y="' + T + '" width="' + t + '" height="' + (H - b0 - T) + '" style="fill:url(#aqBand)"/>');
p.push('<rect x="' + (W - b1) + '" y="' + T + '" width="' + t + '" height="' + (H - b0 - T) + '" style="fill:url(#aqBand)"/>');
p.push('<rect x="' + b0 + '" y="' + (H - b1) + '" width="' + (W - 2 * b0) + '" height="' + t + '" style="fill:url(#aqBand)"/>');

p.push('<rect x="' + (b0 + 0.45) + '" y="' + (b0 + 0.45) + '" width="' + (W - 2 * b0 - 0.9) + '" height="' + (H - 2 * b0 - 0.9) + '" style="fill:none;stroke:var(--aq-green-d);stroke-width:.9"/>');
p.push('<path d="M' + (b1 - 0.45) + ' ' + T + ' V' + (H - b1 + 0.45) + ' H' + (W - b1 + 0.45) + ' V' + T + '" style="fill:none;stroke:var(--aq-green);stroke-width:1"/>');
p.push('<path d="M' + (b1 + 1.3) + ' ' + T + ' V' + (H - b1 - 1.3) + ' H' + (W - b1 - 1.3) + ' V' + T + '" style="fill:none;stroke:var(--aq-gold-l);stroke-width:.55;opacity:.9"/>');

p.push('<path d="M' + b0 + ' ' + (T - 0.5) + ' H' + (W - b0) + '" style="stroke:var(--aq-green);stroke-width:1"/>');
p.push('<path d="M' + (b0 + 1.4) + ' ' + (T - 1.9) + ' H' + (W - b0 - 1.4) + '" style="stroke:var(--aq-gold);stroke-width:.55;opacity:.85"/>');
p.push('<path d="M' + b0 + ' ' + (b0 + hb + 0.4) + ' H' + (W - b0) + '" style="stroke:var(--aq-green);stroke-width:.8;opacity:.9"/>');
p.push('<path d="M' + b0 + ' ' + (T - hb - 1.6) + ' H' + (W - b0) + '" style="stroke:var(--aq-green);stroke-width:.8;opacity:.9"/>');

p.push(cornerBlock(b0, b0, c));
p.push(cornerBlock(W - b0 - c, b0, c));
p.push(cornerBlock(b0, H - b0 - c, c));
p.push(cornerBlock(W - b0 - c, H - b0 - c, c));
p.push('</svg>');
return p.join('');
}
function frameEl(pg, make) {
var f = pg.querySelector('.aqsa-frame');
if (!f && make) {
f = document.createElement('div');
f.className = 'aqsa-frame';
f.setAttribute('aria-hidden', 'true');
pg.insertBefore(f, pg.firstChild);
}
return f;
}
function draw() {
var pg = page();
if (!pg) return;
if (style !== 'aqsa') { var old = pg.querySelector('.aqsa-frame'); if (old) old.remove(); return; }
if (!pg.getClientRects().length) return;
var m = metrics(pg);
if (!m) return;
var f = frameEl(pg, true);
if (!f) return;
var key = m.W + 'x' + m.H + 'x' + m.T + 'x' + m.t;
if (f.getAttribute('data-k') === key) return;
f.setAttribute('data-k', key);
f.innerHTML = svgFor(m);
}
var tDraw = 0;
function drawSoon() { clearTimeout(tDraw); tDraw = setTimeout(draw, 40); }

function apply() {
if (style === 'aqsa') root.setAttribute('data-mushaf-style', 'aqsa');
else root.removeAttribute('data-mushaf-style');
var opts = document.querySelectorAll('[data-aqsa]');
for (var i = 0; i < opts.length; i++) {
var on = opts[i].getAttribute('data-aqsa') === style;
opts[i].classList.toggle('on', on);
opts[i].setAttribute('aria-pressed', on ? 'true' : 'false');
}
var now = $('aqsaNow');
if (now) now.textContent = style === 'aqsa' ? 'الأقصى' : 'تنزيل';
if (style === 'aqsa') drawSoon();
}
function setStyle(v) {
style = v === 'aqsa' ? 'aqsa' : 'tanzil';
save(style);
apply();
if (style === 'aqsa') { setTimeout(draw, 60); setTimeout(draw, 400); }
}

function mountCard() {
var view = $('view-settings');
if (!view || $('aqsaCard')) return;
var cards = view.querySelectorAll('.card');
var anchor = null;
for (var i = 0; i < cards.length; i++) {
if (cards[i].querySelector('#darkRow')) { anchor = cards[i]; break; }
}
var card = document.createElement('div');
card.className = 'card';
card.id = 'aqsaCard';
card.innerHTML = '<div class="shead"><div class="stitle">صفحة المصحف</div>' +
'<div class="smeta" id="aqsaNow">تنزيل</div></div>' +
'';
var btns = card.querySelectorAll('[data-aqsa]');
for (var b = 0; b < btns.length; b++) {
(function (btn) {
btn.addEventListener('click', function () { setStyle(btn.getAttribute('data-aqsa')); });
})(btns[b]);
}
if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(card, anchor.nextSibling);
else view.insertBefore(card, view.firstChild);
}

function boot() {
apply();
mountCard();
apply();
draw();
var host = $('qtext');
if (host && window.MutationObserver) {
new MutationObserver(function () { if (style === 'aqsa') drawSoon(); }).observe(host, { childList: true });
}
if (host && window.ResizeObserver) {
var ro = new ResizeObserver(function () { if (style === 'aqsa') drawSoon(); });
var pg = page(); if (pg) ro.observe(pg);
new MutationObserver(function () { var p2 = page(); if (p2) ro.observe(p2); })
.observe(host, { childList: true });
}
window.addEventListener('resize', function () { if (style === 'aqsa') setTimeout(draw, 200); });
window.addEventListener('orientationchange', function () { if (style === 'aqsa') setTimeout(draw, 400); });
[200, 600, 1400, 2600].forEach(function (t) { setTimeout(function () { if (style === 'aqsa') draw(); }, t); });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})();






(function () {
"use strict";
if (window.P25UI) return;
var QR = window.QR || {};
function $(id) { return document.getElementById(id); }
function mk(tag, cls, html) {
var e = document.createElement(tag);
if (cls) e.className = cls;
if (html != null) e.innerHTML = html;
return e;
}
function esc(s) {
return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
});
}

function latin(s) {
return String(s == null ? "" : s).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); });
}
function toast(m) { try { if (QR.toast) QR.toast(m); } catch (e) { } }
function times(n) {
n = Number(n) || 1;
if (n === 1) return "مرة واحدة";
if (n === 2) return "مرتين";
if (n <= 10) return n + " مرات";
return n + " مرة";
}

function legacyCopy(t) {
try {
var a = document.createElement("textarea");
a.value = t;
a.setAttribute("readonly", "");
a.style.position = "fixed";
a.style.top = "-1000px";
a.style.opacity = "0";
document.body.appendChild(a);
a.select();
var ok = false;
try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
document.body.removeChild(a);
return ok;
} catch (e) { return false; }
}
function copyText(t) {
if (navigator.clipboard && navigator.clipboard.writeText) {
return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return legacyCopy(t); });
}
return Promise.resolve(legacyCopy(t));
}

var back = null, sheet = null, body = null, titleEl = null, onClose = null, escBound = false;
function build() {
if (sheet) return;
back = mk("div", "p25-back");
back.id = "p25Back";
back.addEventListener("click", function () { closeSheet(); });
sheet = mk("div", "p25-sheet");
sheet.id = "p25Sheet";
sheet.setAttribute("role", "dialog");
sheet.setAttribute("aria-modal", "true");
var hd = mk("div", "p25-sh-hd");
titleEl = mk("b");
titleEl.id = "p25ShTitle";
var x = mk("button", "p25-x", "&#10005;");
x.type = "button";
x.setAttribute("aria-label", "إغلاق");
x.addEventListener("click", function () { closeSheet(); });
hd.appendChild(titleEl);
hd.appendChild(x);
body = mk("div", "p25-sh-body");
body.id = "p25ShBody";
sheet.appendChild(hd);
sheet.appendChild(body);
document.body.appendChild(back);
document.body.appendChild(sheet);
}
function openSheet(title, fill, afterClose) {
build();
titleEl.textContent = title || "";
body.innerHTML = "";
body.scrollTop = 0;
onClose = afterClose || null;
back.classList.add("on");
sheet.classList.add("on");
document.body.classList.add("p25-lock");
if (!escBound) {
escBound = true;
document.addEventListener("keydown", function (e) {
if (e.key === "Escape" && sheet && sheet.classList.contains("on")) closeSheet();
});
}
try { fill(body); } catch (e) { }
return body;
}
function closeSheet() {
if (!sheet) return;
back.classList.remove("on");
sheet.classList.remove("on");
document.body.classList.remove("p25-lock");
var f = onClose; onClose = null;
if (f) { try { f(); } catch (e) { } }
}
function sheetOpen() { return !!(sheet && sheet.classList.contains("on")); }
window.P25UI = {
$: $, mk: mk, esc: esc, latin: latin, toast: toast, times: times,
copy: copyText, sheet: openSheet, closeSheet: closeSheet, sheetOpen: sheetOpen
};
})();


(function () {
"use strict";
if (window.__p25h) return;
window.__p25h = 1;
var U = window.P25UI;
if (!U) return;
var QR = window.QR || {};
var $ = U.$, mk = U.mk, esc = U.esc;
function state() { try { return (QR.state && QR.state()) || {}; } catch (e) { return {}; } }
function dayKey(d) {
d = d || new Date();
return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
}
function hash(s) {
var h = 0;
for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000003;
return "h" + h;
}

var SUR = null, SUR_ASKED = false, SUR_WAIT = [];
function loadSurahs(cb) {
if (SUR) { cb(SUR); return; }
SUR_WAIT.push(cb);
if (SUR_ASKED) return;
SUR_ASKED = true;
fetch("quran/surahs.json").then(function (r) { return r.json(); }).then(function (j) {
SUR = (j && j.length === 114) ? j : null;
SUR_ASKED = false;
var w = SUR_WAIT; SUR_WAIT = [];
w.forEach(function (f) { try { f(SUR); } catch (e) { } });
}).catch(function () {
SUR_ASKED = false;
var w = SUR_WAIT; SUR_WAIT = [];
w.forEach(function (f) { try { f(null); } catch (e) { } });
});
}
function surahTitle(n, cb) {
n = Number(n) || 1;
loadSurahs(function (list) {
var nm = list && list[n - 1] ? String(list[n - 1].name) : "";
if (!nm) { try { nm = QR.surahName ? String(QR.surahName(n) || "") : ""; } catch (e) { nm = ""; } }
if (!nm) nm = String(n);
cb(nm.indexOf("سورة") === 0 ? nm : "سورة " + nm);
});
}

var DK = "qr_p25_dhikr_v1";
function dkLoad() {
try {
var o = JSON.parse(localStorage.getItem(DK) || "null");
if (o && typeof o === "object") return { d: o.d || "", k: o.k || "", n: Number(o.n) || 0 };
} catch (e) { }
return { d: "", k: "", n: 0 };
}
function dkSave(o) { try { localStorage.setItem(DK, JSON.stringify(o)); } catch (e) { } }
function dhikrNow() {
var card = $("hnDhikr");
if (!card) return null;
var txtEl = $("hnDhikrTxt"), refEl = $("hnDhikrRef"), tagEl = $("hnDhikrTag");
var text = txtEl ? String(txtEl.textContent || "").trim() : "";
if (!text) return null;
var m = U.latin(refEl ? refEl.textContent : "").match(/(\d+)/);
var n = m ? Number(m[1]) : 1;
if (!n || n < 1) n = 1;
var period = tagEl ? String(tagEl.textContent || "").trim() : "";
return { text: text, n: n, period: period, key: hash(text) };
}
var bar = null, busy = false;
function paintBar() {
if (busy) return;
var card = $("hnDhikr");
var info = dhikrNow();
if (!card || !info) { if (bar) bar.style.display = "none"; return; }
if (!bar) {
bar = mk("div", "p25-dhrow");
bar.id = "p25Dhikr";
var bCopy = mk("button", "p25-btn");
bCopy.type = "button";
bCopy.id = "p25Copy";
bCopy.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.2"/><path d="M15 5.6A1.6 1.6 0 0 0 13.4 4H5.6A1.6 1.6 0 0 0 4 5.6v7.8A1.6 1.6 0 0 0 5.6 15"/></svg><span id="p25CopyLbl">نسخ الذكر</span>';
bCopy.addEventListener("click", onCopy);
var bCount = mk("button", "p25-btn");
bCount.type = "button";
bCount.id = "p25Count";
bCount.addEventListener("click", onCount);
var bReset = mk("button", "p25-btn p25-mini");
bReset.type = "button";
bReset.id = "p25Reset";
bReset.setAttribute("aria-label", "تصفير عدّاد الذكر");
bReset.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.6 12a7.4 7.4 0 1 0 2.3-5.3"/><path d="M4.4 4.6v4.6h4.6"/></svg>';
bReset.addEventListener("click", onReset);
bar.appendChild(bCopy);
bar.appendChild(bCount);
bar.appendChild(bReset);
card.parentNode.insertBefore(bar, card.nextSibling);
}
if (bar.previousSibling !== card && card.parentNode) {
card.parentNode.insertBefore(bar, card.nextSibling);
}
bar.style.display = "";
var o = dkLoad();
if (o.d !== dayKey() || o.k !== info.key) { o = { d: dayKey(), k: info.key, n: 0 }; dkSave(o); }
paintCount(info, o);
}
function paintCount(info, o) {
var b = $("p25Count");
if (!b) return;
var done = o.n >= info.n;
b.classList.toggle("p25-on", done);
b.setAttribute("aria-pressed", done ? "true" : "false");
b.setAttribute("aria-label", done
? ("تمّ ذكر اليوم — " + U.times(info.n))
: ("عدّاد الذكر — اذكره " + U.times(info.n)));
b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' +
(done ? '<path d="M5 12.5l4.4 4.4L19 6.8"/>' : '<path d="M12 5v14M5 12h14"/>') +
'</svg><span>' + (done ? "تمّ اليوم" : ("اذكره " + U.times(info.n))) + '</span>' +
'<b class="p25-num">' + o.n + "/" + info.n + '</b>';
var r = $("p25Reset");
if (r) r.style.display = o.n > 0 ? "" : "none";
}
function onCount() {
var info = dhikrNow();
if (!info) return;
var o = dkLoad();
if (o.d !== dayKey() || o.k !== info.key) o = { d: dayKey(), k: info.key, n: 0 };
if (o.n >= info.n) { U.toast("الذكر مكتمل اليوم — التصفير من الزر المجاور"); return; }
o.n = o.n + 1;
dkSave(o);
paintCount(info, o);
if (o.n === info.n) U.toast("تمّ ذكر اليوم — تقبّل الله");
}
function onReset() {
var info = dhikrNow();
if (!info) return;
dkSave({ d: dayKey(), k: info.key, n: 0 });
paintCount(info, { n: 0 });
U.toast("تم تصفير العدّاد");
}
function onCopy() {
var info = dhikrNow();
if (!info) return;
var label = info.period ? ("أذكار " + info.period) : "";
var t = info.text + (label ? "\n\n— " + label + " · تطبيق إذاعة القرآن الكريم" : "");
var b = $("p25Copy"), lbl = $("p25CopyLbl");
U.copy(t).then(function (ok) {
if (!ok) { U.toast("تعذّر النسخ الآن"); return; }
if (lbl) lbl.textContent = "تم النسخ";
if (b) b.classList.add("p25-on");
setTimeout(function () {
if (lbl) lbl.textContent = "نسخ الذكر";
if (b) b.classList.remove("p25-on");
}, 1800);
});
}

function wirdData() {
var st = state(), S = st.S || {};
var w = S.wird || {};
var days = w.days || {};
var today = dayKey();
var n = Number(days[today]) || 0;
var target = Number(w.target) || 20;
var pct = target ? Math.min(100, Math.round(n / target * 100)) : 0;
var keys = Object.keys(days).filter(function (k) { return Number(days[k]) > 0; });
var streak = 0, d = new Date();
while (true) {
if ((Number(days[dayKey(d)]) || 0) >= target) { streak++; d.setDate(d.getDate() - 1); }
else break;
}

var q = S.quran || {};
var surahNo = Number(q.surah) || 1;
var page = Number(q.page || st.page || 0);
return { n: n, target: target, pct: pct, days: keys.length, streak: streak, surah: surahNo, page: page };
}
function wirdText(cb) {
var d = wirdData();
surahTitle(d.surah, function (name) {
var lines = [
"وردي اليوم: " + d.n + " من " + d.target + " صفحة (" + d.pct + "%)",
"السورة: " + name.replace(/^سورة\s+/, "")
];
if (d.streak > 0) lines.push("متواصل: " + d.streak + (d.streak === 1 ? " يوم" : " أيام"));
lines.push("من تطبيق إذاعة القرآن الكريم");
cb(lines.join("\n"), d);
});
}
function openWirdSheet() {
wirdText(function (txt) {
U.sheet("شارك وردك", function (body) {
body.appendChild(mk("div", "p25-ready", esc(txt)));
var row = mk("div", "p25-actions");
var bCopy = mk("button", "p25-btn", '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.2"/><path d="M15 5.6A1.6 1.6 0 0 0 13.4 4H5.6A1.6 1.6 0 0 0 4 5.6v7.8A1.6 1.6 0 0 0 5.6 15"/></svg><span>نسخ النص</span>');
bCopy.type = "button";
bCopy.addEventListener("click", function () {
U.copy(txt).then(function (ok) {
var sp = bCopy.querySelector("span");
if (!ok) { U.toast("تعذّر النسخ الآن"); return; }
if (sp) sp.textContent = "تم النسخ";
setTimeout(function () { if (sp) sp.textContent = "نسخ النص"; }, 1800);
});
});
var bShare = mk("button", "p25-btn p25-on", '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.4"/><circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="19" r="2.4"/><path d="M8.2 10.9 15.8 6.2M8.2 13.1l7.6 4.7"/></svg><span>مشاركة</span>');
bShare.type = "button";
bShare.addEventListener("click", function () {
if (navigator.share) {
try { navigator.share({ title: "وردي", text: txt }).catch(function () { }); return; } catch (e) { }
}
U.copy(txt).then(function (ok) { U.toast(ok ? "تم نسخ النص — ألصقه في أي مكان" : "تعذّرت المشاركة الآن"); });
});
row.appendChild(bCopy);
row.appendChild(bShare);
body.appendChild(row);
body.appendChild(mk("div", "p25-note", "النص من بيانات وردك على الجهاز. وصورة الورد موجودة أيضًا في زر «شارك تقدمك كصورة» أدناه."));
});
});
}
function mountWird() {
var plus = $("wirdPlus");
if (!plus) return;
var card = plus.closest ? plus.closest(".card") : null;
if (!card) return;

var home = $("view-home");
if (home && card.parentElement !== home) {
var strip = home.querySelector(".v2-strip");
if (strip && strip.parentElement === home) home.insertBefore(card, strip.nextSibling);
else home.insertBefore(card, home.firstChild);
}
if ($("p25WirdTxt")) return;
var b = mk("button", "s-btn");
b.id = "p25WirdTxt";
b.type = "button";
b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 4.6h14v10.6L14.2 20H5z"/><path d="M14 20v-4.8h5"/><path d="M8.2 9h7.6M8.2 12.2h5"/></svg>نص جاهز للمشاركة';
b.addEventListener("click", openWirdSheet);
card.appendChild(b);
}

var t = null;
function refresh() {
clearTimeout(t);
t = setTimeout(function () { paintBar(); mountWird(); }, 40);
}
function init() {
paintBar();
mountWird();
var home = $("view-home");
if (home && window.MutationObserver) {
new MutationObserver(function () { refresh(); }).observe(home, { childList: true });
}
document.addEventListener("visibilitychange", function () { if (!document.hidden) refresh(); });

setInterval(function () { paintBar(); }, 60000);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();

window.P25HOME = { bar: paintBar, wird: openWirdSheet, text: wirdText };
})();




window.P26_DATA = {

hajj: [
{
id: "hajj1",
t: "لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ",
rep: "من الإحرام لحد رمي جمرة العقبة",
src: "مسلم 1184"
},
{
id: "hajj2",
t: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
rep: "بين الركن اليماني والحجر الأسود",
src: "أبو داود 1892 — حسّنه الألباني"
},
{
id: "hajj3",
t: "إِنَّ الصَّفَا وَالْمَرْوَةَ مِنْ شَعَائِرِ اللَّهِ — أَبْدَأُ بِمَا بَدَأَ اللَّهُ بِهِ",
rep: "أول ما تقرب من الصفا",
src: "مسلم 1218"
},
{
id: "hajj4",
t: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ، أَنْجَزَ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الْأَحْزَابَ وَحْدَهُ",
rep: "على الصفا والمروة، 3 مرات وتدعي بينهم",
src: "مسلم 1218"
},
{
id: "hajj5",
t: "اللَّهُ أَكْبَرُ",
rep: "مع كل حصاة عند رمي الجمار",
src: "مسلم 1218"
}
],

food: [
{
id: "food1",
t: "بِسْمِ اللَّهِ",
rep: "قبل ما تبدأ الأكل",
src: "البخاري 5376"
},
{
id: "food2",
t: "بِسْمِ اللَّهِ أَوَّلَهُ وَآخِرَهُ",
rep: "لو نسيت التسمية في أول الأكل",
src: "أبو داود 3767 — صحيح"
},
{
id: "food3",
t: "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا الطَّعَامَ وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ",
rep: "بعد ما تخلص الأكل",
src: "أبو داود 4023 — حسّنه الألباني"
},
{
id: "food4",
t: "اللَّهُمَّ بَارِكْ لَهُمْ فِيمَا رَزَقْتَهُمْ، وَاغْفِرْ لَهُمْ، وَارْحَمْهُمْ",
rep: "دعاء الضيف لصاحب الطعام",
src: "مسلم 2042"
},
{
id: "food5",
t: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
rep: "قبل النوم",
src: "البخاري 6324"
},
{
id: "food6",
t: "اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ",
rep: "قبل النوم، وتحط يدك اليمنى تحت خدك",
src: "أبو داود 5045 — صحيح"
},
{
id: "food7",
t: "اللَّهُ لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ، لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ، لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ، مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ، يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ، وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ، وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ، وَلَا يَئُودُهُ حِفْظُهُمَا، وَهُوَ الْعَلِيُّ الْعَظِيمُ",
rep: "آية الكرسي قبل النوم",
src: "البخاري 2311 — البقرة 255"
},
{
id: "food8",
t: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ",
rep: "أول ما تصحى من النوم",
src: "البخاري 6324"
}
],

travel: [
{
id: "travel1",
t: "اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ، اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَذَا الْبِرَّ وَالتَّقْوَى، وَمِنَ الْعَمَلِ مَا تَرْضَى، اللَّهُمَّ هَوِّنْ عَلَيْنَا سَفَرَنَا هَذَا وَاطْوِ عَنَّا بُعْدَهُ، اللَّهُمَّ أَنْتَ الصَّاحِبُ فِي السَّفَرِ وَالْخَلِيفَةُ فِي الْأَهْلِ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ وَعْثَاءِ السَّفَرِ، وَكَآبَةِ الْمَنْظَرِ، وَسُوءِ الْمُنْقَلَبِ فِي الْمَالِ وَالْأَهْلِ",
rep: "لما تستوي على الدابة أو العربية",
src: "مسلم 1342"
},
{
id: "travel2",
t: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
rep: "لما تنزل منزلة في السفر",
src: "مسلم 2708"
},
{
id: "travel3",
t: "اللَّهُمَّ رَبَّ السَّمَاوَاتِ السَّبْعِ وَمَا أَظْلَلْنَ، وَرَبَّ الْأَرَضِينَ السَّبْعِ وَمَا أَقْلَلْنَ، وَرَبَّ الشَّيَاطِينِ وَمَا أَضْلَلْنَ، وَرَبَّ الرِّيَاحِ وَمَا ذَرَيْنَ، أَسْأَلُكَ خَيْرَ هَذِهِ الْقَرْيَةِ وَخَيْرَ أَهْلِهَا وَخَيْرَ مَا فِيهَا، وَأَعُوذُ بِكَ مِنْ شَرِّهَا وَشَرِّ أَهْلِهَا وَشَرِّ مَا فِيهَا",
rep: "عند دخول بلد أو قرية",
src: "الحاكم 2/100 — صححه ووافقه الذهبي، وابن السني 524"
},
{
id: "travel4",
t: "آيِبُونَ، تَائِبُونَ، عَابِدُونَ، لِرَبِّنَا حَامِدُونَ",
rep: "في الرجوع من السفر",
src: "مسلم 1342"
}
],

khatm: {
note: "لا يوجد دعاء ختم ثابت عن النبي ﷺ، والثابت فعل أنس بن مالك رضي الله عنه: كان إذا ختم القرآن جمع أهله وولده ودعا.",
noteSrc: "الإسلام سؤال وجواب 65581",
duas: [
{
id: "khatm1",
t: "رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ",
src: "البقرة 127"
},
{
id: "khatm2",
t: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
src: "البقرة 201"
},
{
id: "khatm3",
t: "اللَّهُمَّ إِنِّي عَبْدُكَ، ابْنُ عَبْدِكَ، ابْنُ أَمَتِكَ، نَاصِيَتِي بِيَدِكَ، مَاضٍ فِيَّ حُكْمُكَ، عَدْلٌ فِيَّ قَضَاؤُكَ، أَسْأَلُكَ بِكُلِّ اسْمٍ هُوَ لَكَ، سَمَّيْتَ بِهِ نَفْسَكَ، أَوْ أَنْزَلْتَهُ فِي كِتَابِكَ، أَوْ عَلَّمْتَهُ أَحَدًا مِنْ خَلْقِكَ، أَوِ اسْتَأْثَرْتَ بِهِ فِي عِلْمِ الْغَيْبِ عِنْدَكَ، أَنْ تَجْعَلَ الْقُرْآنَ رَبِيعَ قَلْبِي، وَنُورَ صَدْرِي، وَجَلَاءَ حُزْنِي، وَذَهَابَ هَمِّي",
src: "أحمد 3712 — صححه الألباني، السلسلة الصحيحة 199"
},
{
id: "khatm4",
t: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا",
src: "ابن ماجه 925 — صحيح"
},
{
id: "khatm5",
t: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى",
src: "مسلم 2721"
}
]
},


cities: [
{id:"benisuef",name:"بني سويف",lat:29.1192,lon:30.9968},
{id:"cairo",name:"القاهرة",lat:30.0444,lon:31.2357},
{id:"giza",name:"الجيزة",lat:30.0131,lon:31.2089},
{id:"alex",name:"الإسكندرية",lat:31.2001,lon:29.9187},
{id:"mansoura",name:"المنصورة",lat:31.0409,lon:31.3785},
{id:"tanta",name:"طنطا",lat:30.7865,lon:31.0004},
{id:"minya",name:"المنيا",lat:28.1099,lon:30.7503},
{id:"assiut",name:"أسيوط",lat:27.1809,lon:31.1837},
{id:"sohag",name:"سوهاج",lat:26.5591,lon:31.6957},
{id:"luxor",name:"الأقصر",lat:25.6872,lon:32.6396},
{id:"aswan",name:"أسوان",lat:24.0889,lon:32.8998},
{id:"kuwait",name:"الكويت",lat:29.3759,lon:47.9774},
{id:"riyadh",name:"الرياض",lat:24.7136,lon:46.6753},
{id:"jeddah",name:"جدة",lat:21.4858,lon:39.1925},
{id:"makkah",name:"مكة المكرمة",lat:21.4225,lon:39.8262},
{id:"madinah",name:"المدينة المنورة",lat:24.5247,lon:39.5692},
{id:"dubai",name:"دبي",lat:25.2048,lon:55.2708},
{id:"doha",name:"الدوحة",lat:25.2854,lon:51.5310}
],
methods: {
"5": "الهيئة المصرية العامة للمساحة",
"4": "أم القرى — السعودية",
"3": "رابطة العالم الإسلامي",
"2": "ISNA — أمريكا الشمالية",
"1": "جامعة كراتشي",
"8": "دبي",
"9": "الكويت"
}
};


(function () {
"use strict";
var D = window.P26_DATA || {};
function syncD(){ D = window.P26_DATA || {}; return D; }
var Q = window.Q26 = window.Q26 || {};
function $(id) { return document.getElementById(id); }
function el(tag, cls, html) {
var d = document.createElement(tag);
if (cls) d.className = cls;
if (html != null) d.innerHTML = html;
return d;
}
function esc(s) {
return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
});
}
function pad(n) { return (n < 10 ? "0" : "") + n; }
function dayKey(d) {
d = d || new Date();
return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}
function apiDate(d) {
return pad(d.getDate()) + "-" + pad(d.getMonth() + 1) + "-" + d.getFullYear();
}
function read(k, dflt) {
try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? dflt : v; }
catch (e) { return dflt; }
}
function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
function toast(m) { try { if (window.QR && QR.toast) QR.toast(m); } catch (e) { } }
function showView(v) { try { if (window.QR && QR.showView) QR.showView(v); } catch (e) { } }
function appState() {
try { var s = window.QR && QR.state ? QR.state() : null; return s && s.S ? s.S : null; }
catch (e) { return null; }
}

var TABS = [
{ k: "hajj", n: "حج وعمرة", d: "أذكار المناسك: التلبية، الطواف، الصفا والمروة، ورمي الجمار." },
{ k: "food", n: "طعام ونوم", d: "قبل الأكل وبعده، وقبل النوم والاستيقاظ." },
{ k: "travel", n: "سفر", d: "دعاء السفر والركوب، والنزول في الطريق، ودخول البلد، والرجوع." },
{ k: "khatm", n: "ختم القرآن", d: "دعاء ختم القرآن، ومتابعة وردك وختمتك." }
];
var tabNow = "hajj";
var mineOn = false;
function tabsHTML() {
return '<div class="p26-tabs" role="tablist">' + TABS.map(function (t) {
return '<button type="button" class="p26-tab' + (t.k === tabNow ? " on" : "") +
'" role="tab" data-tab="' + t.k + '" aria-selected="' + (t.k === tabNow) + '">' + esc(t.n) + "</button>";
}).join("") + "</div>";
}
function dhikrCard(it) {
return '<div class="p26-card">' +
'<p class="p26-t">' + esc(it.t) + "</p>" +
(it.rep ? '<div class="p26-rep">' + esc(it.rep) + "</div>" : "") +
'<div class="p26-src">' + esc(it.src) + "</div>" +
"</div>";
}
function listHTML(k) {
var t = TABS.filter(function (x) { return x.k === k; })[0] || TABS[0];
var items = D[k] || [];
return '<div class="p26-hd">' + esc(t.d) + "</div>" + items.map(dhikrCard).join("");
}
function wirdToday() {
var s = appState();
var days = s && s.wird && s.wird.days ? s.wird.days : {};
var n = Number(days[dayKey()] || 0);
var target = Number((s && s.wird && s.wird.target) || 20);
if (!(target > 0)) target = 20;
return { n: n, target: target };
}
function pagesTotal() {
var s = appState();
var days = s && s.stats && s.stats.days ? s.stats.days : {};
var tot = 0;
for (var k in days) {
var v = days[k];
if (v && v.pages && v.pages.length) tot += v.pages.length;
}
return tot;
}
function khatmHTML() {
var K = D.khatm || { duas: [] };
var w = wirdToday();
var tot = pagesTotal();
var full = Math.floor(tot / 604), cur = tot % 604;
var pct = Math.min(100, Math.round(cur / 604 * 100));
var wpct = Math.min(100, Math.round(w.n / w.target * 100));
return '<div class="p26-hd">' + esc((TABS[3] || {}).d || "") + "</div>" +
'<div class="p26-card p26-kcard">' +
'<div class="p26-krow"><span class="p26-klb">ورد اليوم</span>' +
'<b class="p26-kv">' + w.n + " من " + w.target + " صفحة</b></div>" +
'<div class="p26-bar"><i style="width:' + wpct + '%"></i></div>' +
'<div class="p26-krow"><span class="p26-klb">الختمة الحالية</span>' +
'<b class="p26-kv">' + cur + " من 604 صفحة</b></div>" +
'<div class="p26-bar"><i style="width:' + pct + '%"></i></div>' +
'<div class="p26-kfoot">' + (full ? "خلصت " + full + " ختمة كاملة. " : "") +
"هذه الصفحات محسوبة من قراءتك في المصحف (" + tot + " صفحة إجمالًا).</div>" +
'<div class="p26-kbtns">' +
'<button type="button" class="p26-btn" id="p26GoQuran">افتح المصحف</button>' +
'<button type="button" class="p26-btn ghost" id="p26GoWird">افتح الورد</button>' +
"</div>" +
"</div>" +
'<div class="p26-note"><b>ملاحظة:</b> ' + esc(K.note || "") +
'<span class="p26-note-src">' + esc(K.noteSrc || "") + "</span></div>" +
(K.duas || []).map(function (d) {
return '<div class="p26-card">' +
'<p class="p26-t">' + esc(d.t) + "</p>" +
'<div class="p26-src">' + esc(d.src) + "</div>" +
"</div>";
}).join("");
}
function wireKhatm() {
var q = $("p26GoQuran"), w = $("p26GoWird");
if (q) q.addEventListener("click", function () { showView("quran"); });
if (w) w.addEventListener("click", function () {
showView("radio");
setTimeout(function () {
var c = $("wirdCount");
var card = c && c.closest ? c.closest(".card") : null;
if (card && card.scrollIntoView) card.scrollIntoView({ behavior: "smooth", block: "center" });
}, 120);
});
}
function renderTab(k) {
syncD();
tabNow = k;
var host = $("p26Body");
if (!host) return;
var tabs = document.querySelectorAll("#p26Wrap .p26-tab");
for (var i = 0; i < tabs.length; i++) {
var on = tabs[i].getAttribute("data-tab") === k;
tabs[i].classList.toggle("on", on);
tabs[i].setAttribute("aria-selected", on ? "true" : "false");
}
host.innerHTML = (k === "khatm") ? khatmHTML() : listHTML(k);
if (k === "khatm") wireKhatm();
}
function setMine(on) {
var view = $("view-adhkar");
if (!view) return;
mineOn = !!on;
view.classList.toggle("p26-on", mineOn);

var btns = view.querySelectorAll(".seg button");
for (var i = 0; i < btns.length && mineOn; i++) btns[i].classList.remove("on");
if (mineOn) renderTab(tabNow);
}
function markHidden(view, wrap) {
var cards = view.querySelectorAll(".card");
for (var i = 0; i < cards.length; i++) {
if (!wrap.contains(cards[i])) cards[i].classList.add("p26-hide");
}
["adhkarList", "pxPostWrap", "p26Portal", "adhkarChip"].forEach(function (id) {
var n = $(id);
if (n) n.classList.add("p26-hide");
});
}
function mountAdhkar() {
var view = $("view-adhkar");
if (!view || $("p26Wrap")) return;
var seg = view.querySelector(".seg");
var list = $("adhkarList");
if (!seg || !list) return;

var portal = el("button");
portal.id = "p26Portal";
portal.type = "button";
portal.className = "p26-portal";
portal.innerHTML = '<span class="p26-portal-x">' +
'<span class="p26-portal-t">أذكار أخرى</span>' +
'<span class="p26-portal-s">حج وعمرة · طعام ونوم · سفر · ختم القرآن</span>' +
"</span>" +
'<span class="p26-portal-c" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></span>';
portal.addEventListener("click", function () { setMine(true); });
seg.parentNode.insertBefore(portal, seg.nextSibling);
var wrap = el("div");
wrap.id = "p26Wrap";
wrap.innerHTML =
'<div class="p26-top">' +
'<button type="button" class="p26-back" id="p26Back">' +
'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>' +
'<span>الأذكار</span>' +
"</button>" +
'<span class="p26-top-t">أذكار أخرى</span>' +
"</div>" +
tabsHTML() + '<div id="p26Body"></div>';
view.appendChild(wrap);
$("p26Back").addEventListener("click", function () { setMine(false); });
wrap.addEventListener("click", function (e) {
var t = e.target && e.target.closest ? e.target.closest(".p26-tab") : null;
if (t) { renderTab(t.getAttribute("data-tab")); }
});
markHidden(view, wrap);
renderTab(tabNow);
}

var JK = "qr26_jumu_set";
var jumuAt = null; 
var jumuStr = ""; 
function jumuSettings() {
var s = read(JK, null);
if (!s || typeof s !== "object") s = { on: true, min: 30, fired: "" };
if (typeof s.on !== "boolean") s.on = true;
if (!(Number(s.min) > 0)) s.min = 30;
if (typeof s.fired !== "string") s.fired = "";
return s;
}
function cityInfo() {
var s = appState();
var id = s && s.settings ? s.settings.city : "benisuef";
var list = D.cities || [];
for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
return list[0] || { id: "benisuef", name: "بني سويف", lat: 29.0661, lon: 31.0994 };
}
function methodId() {
var s = appState();
var m = s && s.settings ? Number(s.settings.method) : 5;
return m || 5;
}
function methodName(m) { return (D.methods || {})[String(m)] || "طريقة الحساب المختارة"; }

function fridayTarget(now) {
now = now || new Date();
var d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0, 0);
var add = (5 - d.getDay() + 7) % 7;
d.setDate(d.getDate() + add);
return d;
}
function hm2date(day, hhmm) {
var p = String(hhmm || "").split(":");
if (p.length < 2) return null;
return new Date(day.getFullYear(), day.getMonth(), day.getDate(), Number(p[0]), Number(p[1]), 0, 0);
}
function todayCachedDhuhr() {
var c = cityInfo(), m = methodId();
var v = read("qr_prayer_" + dayKey() + "_" + c.id + "_" + m, null);
if (v && v.timings && v.timings.Dhuhr) return String(v.timings.Dhuhr).split(" ")[0];
var x = read("qr_x_timings", null);
if (x && x.day === dayKey() && x.t && x.t.Dhuhr) return String(x.t.Dhuhr).split(" ")[0];
return "";
}

function localDhuhr(day) {
try {
if (!window.QRTimes || !window.QRTimes.computeAt) return "";
var c = cityInfo();
var tz = (window.QRTimes.TZ_BY_CITY || {})[c.id] || "Africa/Cairo";

var r = window.QRTimes.computeAt(day || new Date(), Number(c.lat), Number(c.lon), tz,
{ method: methodId(), school: 0 });
var t = r && r.timings && r.timings.Dhuhr;
return t ? String(t).split(" ")[0] : "";
} catch (e) { return ""; }
}
function jumuCacheKey(day) { return "qr26_jumu_" + dayKey(day) + "_" + cityInfo().id + "_" + methodId(); }
function jumuResolve(cb) {
var day = fridayTarget(new Date());
var today = dayKey() === dayKey(day);
var loc = localDhuhr(day);
if (loc) { write(jumuCacheKey(day), { t: loc }); cb(loc, true); return; }
var cached = read(jumuCacheKey(day), null);
if (cached && cached.t) { cb(cached.t, true); return; }
if (today) {
var t = todayCachedDhuhr();
if (t) { write(jumuCacheKey(day), { t: t }); cb(t, true); return; }
}
var c = cityInfo(), m = methodId();
var url = "https://api.aladhan.com/v1/timings/" + apiDate(day) +
"?latitude=" + c.lat + "&longitude=" + c.lon + "&method=" + m + "&school=0";
fetch(url, { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
var t = j && j.data && j.data.timings ? String(j.data.timings.Dhuhr).split(" ")[0] : "";
if (!t) throw new Error("bad");
write(jumuCacheKey(day), { t: t });
cb(t, true);
}).catch(function () {
cb(today ? todayCachedDhuhr() : "", false);
});
}
var MONTHS_AR=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
function arDayNum(n){ return String(n).replace(/[0-9]/g, function(c){ return "0123456789"[Number(c)]; }); }
function dayAr(d){ return arDayNum(d.getDate())+" "+MONTHS_AR[d.getMonth()]; }
function clock12(hhmm) {
var p = String(hhmm || "").split(":");
if (p.length < 2) return "—";
var h = Number(p[0]), mm = p[1];
if (isNaN(h)) return "—";
if (window.QR12 && QR12.hm) return QR12.hm(h, mm);
return ("0" + h).slice(-2) + ":" + mm;
}

function arUnit(n, one, two, few, many) {
if (n === 1) return one;
if (n === 2) return two;
if (n >= 3 && n <= 10) return n + " " + few;
return n + " " + many;
}
function cdText(ms) {
if (ms <= 0) return "دخل وقتها";
var m = Math.floor(ms / 60000);
var d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
var parts = [];
if (d > 0) parts.push(arUnit(d, "يوم", "يومين", "أيام", "يومًا"));
if (h > 0) parts.push(arUnit(h, "ساعة", "ساعتين", "ساعات", "ساعة"));
if (mm > 0) parts.push(arUnit(mm, "دقيقة", "دقيقتين", "دقائق", "دقيقة"));
if (!parts.length) parts.push("أقل من دقيقة");
return "المتبقي " + parts.join(" و");
}
function paintJumu() {
syncD();
var box = $("p26Jumu");
if (!box) return;
var c = cityInfo();
var cityEl = $("p26JumuCity");
if (cityEl) cityEl.textContent = c.name + (jumuAt ? " · الجمعة " + dayAr(jumuAt) : "");
var tEl = $("p26JumuTime");
if (tEl) tEl.textContent = jumuStr ? clock12(jumuStr) : "—";
var cdEl = $("p26JumuCd");
if (cdEl) {
if (jumuAt) {
var now = new Date();
var sameDay = dayKey(now) === dayKey(jumuAt);
cdEl.textContent = sameDay ? (now < jumuAt ? cdText(jumuAt - now) : "الجمعة اليوم") : cdText(jumuAt - now);
} else {
cdEl.textContent = "—";
}
}
var st = $("p26JumuState");
if (st) {
var s = jumuSettings();
st.textContent = s.on ? ("التنبيه قبلها بـ " + s.min + (s.min>=3&&s.min<=10?" دقائق":" دقيقة")) : "التنبيه مُعطَّل";
}
var sw = $("p26JumuSw");
if (sw) {
sw.classList.toggle("on", !!jumuSettings().on);
sw.setAttribute("aria-label", jumuSettings().on ? "إيقاف تنبيه الجمعة" : "تشغيل تنبيه الجمعة");
}
var src = $("p26JumuSrc");
if (src) src.textContent = "المواقيت من Aladhan — " + methodName(methodId());
}
function computeJumu() {
var day = fridayTarget(new Date());
jumuResolve(function (t) {
jumuStr = t || "";
jumuAt = jumuStr ? hm2date(day, jumuStr) : null;

if (jumuAt) {
var now = new Date();
if (now - jumuAt > 3 * 3600 * 1000) {
var nx = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 7, 12, 0, 0, 0);
jumuResolve2(nx);
return;
}
}
paintJumu();
});
}
function jumuResolve2(day) {
var loc2 = localDhuhr(day);
if (loc2) { write(jumuCacheKey(day), { t: loc2 }); jumuStr = loc2; jumuAt = hm2date(day, loc2); paintJumu(); return; }
var cached = read(jumuCacheKey(day), null);
if (cached && cached.t) { jumuStr = cached.t; jumuAt = hm2date(day, jumuStr); paintJumu(); return; }
var c = cityInfo(), m = methodId();
var url = "https://api.aladhan.com/v1/timings/" + apiDate(day) +
"?latitude=" + c.lat + "&longitude=" + c.lon + "&method=" + m + "&school=0";
fetch(url, { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
var t = j && j.data && j.data.timings ? String(j.data.timings.Dhuhr).split(" ")[0] : "";
if (!t) throw new Error("bad");
write(jumuCacheKey(day), { t: t });
jumuStr = t; jumuAt = hm2date(day, t); paintJumu();
}).catch(function () { paintJumu(); });
}
function notify(title, body) {
try {
if (window.Notification && Notification.permission === "granted") {
new Notification(title, { body: body, dir: "rtl", lang: "ar", tag: "qr-p26-jumu" });
}
} catch (e) { }
}
function tickJumu() {
if (!jumuAt) return;
var s = jumuSettings();
if (!s.on) return;
var now = new Date();
var at = new Date(jumuAt.getTime() - s.min * 60000);
if (now < at || now > jumuAt) return;
var tag = dayKey(jumuAt);
if (s.fired === tag) return;
s.fired = tag; write(JK, s);

var left = Math.max(0, Math.round((jumuAt - now) / 60000));
var msg = left > 0 ? ("المتبقي " + left + (left >= 3 && left <= 10 ? " دقائق" : " دقيقة") + " على صلاة الجمعة")
: "دخل وقت صلاة الجمعة";
toast(msg);
notify("صلاة الجمعة", left > 0 ? (msg + " — " + clock12(jumuStr)) : (clock12(jumuStr) + " — " + msg));
}

function injectJumuCss() {
if (document.getElementById("p26JumuCss")) return;
var st = document.createElement("style");
st.id = "p26JumuCss";
st.textContent =
"#p26Jumu .p26-j-top{display:flex;align-items:center;justify-content:space-between;gap:12px;" +
"padding:8px 2px 12px;border-bottom:1px solid rgba(128,128,128,.18)}" +
"#p26Jumu .p26-j-time{display:flex;flex-direction:column;gap:2px;min-width:0}" +
"#p26Jumu .p26-j-time b{font-size:32px;line-height:1.05;font-weight:800;letter-spacing:.5px;" +
"font-variant-numeric:tabular-nums;white-space:nowrap}" +
"#p26Jumu .p26-j-cd{font-size:13px;line-height:1.6;opacity:.72;text-align:start;max-width:58%}" +
"#p26Jumu .p26-j-row{display:flex;align-items:center;justify-content:space-between;gap:10px;" +
"padding:10px 2px;border-bottom:1px solid rgba(128,128,128,.12)}" +
"#p26Jumu .p26-j-row2{border-bottom:0;padding-bottom:4px}" +
"#p26Jumu .p26-j-row label{font-size:14px;opacity:.85;white-space:nowrap}" +
"#p26Jumu .p26-sel{min-width:112px;padding:6px 10px;border-radius:10px;background:transparent;" +
"color:inherit;border:1px solid rgba(20,40,72,.20);font:inherit;font-size:14px}" +
"#p26Jumu .p26-j-state{font-size:13px;opacity:.8;line-height:1.6;padding-inline-end:8px}" +
"#p26Jumu .p26-j-note{font-size:12px;opacity:.6;padding:10px 2px 0;line-height:1.7}" +
"#p26Jumu .p26-j-src{font-size:11px;opacity:.5;padding:6px 2px 2px;line-height:1.6}";
(document.head || document.documentElement).appendChild(st);
}
function mountJumu() {
injectJumuCss();
if ($("p26Jumu")) return;
var plist = $("plist");
var card = plist && plist.closest ? plist.closest(".card") : null;
var view = $("view-radio");
if (!card || !view) return;
var box = el("div", "card p26-jumu");
box.id = "p26Jumu";
box.innerHTML =
'<div class="shead"><div class="stitle">صلاة الجمعة</div>' +
'<div class="smeta" id="p26JumuCity">—</div></div>' +
'<div class="p26-j-top">' +
'<div class="p26-j-cd" id="p26JumuCd">—</div>' +
'<div class="p26-j-time"><b id="p26JumuTime">—</b></div>' +
"</div>" +
'<div class="p26-j-row">' +
'<label for="p26JumuMin">تنبيه قبلها</label>' +
'<select id="p26JumuMin" class="p26-sel">' +
[10, 15, 30, 60].map(function (v) { return '<option value="' + v + '">' + v + (v <= 10 ? " دقائق" : " دقيقة") + "</option>"; }).join("") +
"</select>" +
"</div>" +
'<div class="p26-j-row p26-j-row2">' +
'<div class="p26-j-state" id="p26JumuState">—</div>' +
'<button type="button" class="sw" id="p26JumuSw" aria-label="تنبيه الجمعة"><i></i></button>' +
"</div>" +
'<div class="p26-j-note">التنبيه يعمل والتطبيق مفتوح. إذا أغلقته لن يصلك.</div>' +
'<div class="p26-j-src" id="p26JumuSrc">—</div>';
card.parentNode.insertBefore(box, card.nextSibling);
var sel = $("p26JumuMin"), sw = $("p26JumuSw");
var s = jumuSettings();
sel.value = String(s.min);
sel.addEventListener("change", function () {
var st = jumuSettings(); st.min = Number(this.value) || 30; st.fired = ""; write(JK, st);
toast("التنبيه قبل الجمعة بـ " + st.min + (st.min <= 10 ? " دقائق" : " دقيقة"));
paintJumu();
});
sw.addEventListener("click", function () {
var st = jumuSettings(); st.on = !st.on; st.fired = ""; write(JK, st);
if (st.on) {
try {
if (window.Notification && Notification.permission === "default") Notification.requestPermission();
} catch (e) { }
}
toast(st.on ? "تنبيه الجمعة مفعّل" : "تنبيه الجمعة مقفول");
paintJumu();
});
paintJumu();
computeJumu();
}


function citiesSaved() {
var s = appState();
if (!s.settings) s.settings = {};
if (!Array.isArray(s.settings.cities)) s.settings.cities = [];
var cur = s.settings.city;
if (cur && s.settings.cities.indexOf(cur) < 0) s.settings.cities.unshift(cur);
return s.settings.cities;
}
function cityById(id) {
var list = D.cities || [];
for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
return null;
}
var PRAYER_KEYS = [["Fajr", "الفجر"], ["Dhuhr", "الظهر"], ["Asr", "العصر"], ["Maghrib", "المغرب"], ["Isha", "العشاء"]];
function nextFor(c) {
try {
if (!window.QRTimes || !c) return null;
var tz = (window.QRTimes.TZ_BY_CITY || {})[c.id] || "Africa/Cairo";
var r = window.QRTimes.computeAt(new Date(), Number(c.lat), Number(c.lon), tz,
{ method: methodId(), school: 0 });
var t = r && r.timings; if (!t) return null;
var now = new Date(), cur = now.getHours() * 60 + now.getMinutes();
for (var i = 0; i < PRAYER_KEYS.length; i++) {
var v = String(t[PRAYER_KEYS[i][0]] || "").split(" ")[0];
if (!v) continue;
var p2 = v.split(":"), m = Number(p2[0]) * 60 + Number(p2[1]);
if (m >= cur) return { name: PRAYER_KEYS[i][1], time: v };
}
var f = String(t.Fajr || "").split(" ")[0];
return f ? { name: "الفجر", time: f, tomorrow: true } : null;
} catch (e) { return null; }
}
function citiesCss() {
if (document.getElementById("p26CitiesCss")) return;
var st = document.createElement("style");
st.id = "p26CitiesCss";
st.textContent =
"#p26Cities .p26-c-list{display:flex;flex-wrap:wrap;gap:8px;padding:10px 2px 4px}" +
"#p26Cities .p26-chip{display:flex;flex-direction:column;gap:2px;align-items:flex-start;" +
"padding:8px 12px;border-radius:12px;border:1px solid rgba(128,128,128,.30);background:transparent;" +
"color:inherit;font:inherit;font-size:13px;line-height:1.5;min-width:96px}" +
"#p26Cities .p26-chip b{font-size:14px;font-weight:700}" +
"#p26Cities .p26-chip small{font-size:11px;opacity:.7}" +
"#p26Cities .p26-chip.on{border-color:rgba(20,40,72,.75);background:rgba(20,40,72,.14)}" +
"#p26Cities .p26-c-add{display:flex;gap:8px;align-items:center;padding:10px 2px 2px}" +
"#p26Cities .p26-c-add select{flex:1;min-width:0;padding:8px 10px;border-radius:10px;" +
"background:transparent;color:inherit;border:1px solid rgba(20,40,72,.20);font:inherit;font-size:13px}" +
"#p26Cities .p26-c-add button{padding:8px 14px;border-radius:10px;border:0;font:inherit;font-size:13px;" +
"font-weight:700;background:rgba(20,40,72,.22);color:inherit}" +
"#p26Cities .p26-c-empty{font-size:12px;opacity:.65;padding:6px 2px}";
(document.head || document.documentElement).appendChild(st);
}
function paintCities() {
syncD();
var box = document.getElementById("p26CitiesList");
if (!box) return;
citiesCss();
var s = appState(), cur = s.settings ? s.settings.city : "";
var ids = citiesSaved();
box.innerHTML = "";
ids.forEach(function (id) {
var c = cityById(id);
if (!c) return;
var nx = nextFor(c);
var b = document.createElement("button");
b.type = "button";
b.className = "p26-chip" + (id === cur ? " on" : "");
b.setAttribute("data-city", id);
var t1 = document.createElement("b"); t1.textContent = c.name;
var t2 = document.createElement("small");
t2.textContent = nx ? (nx.name + " " + nx.time + (nx.tomorrow ? " (غدًا)" : "")) : "—";
b.appendChild(t1); b.appendChild(t2);
b.addEventListener("click", function () { switchCity(id); });
box.appendChild(b);
});
if (!ids.length) {
var e = document.createElement("div"); e.className = "p26-c-empty";
e.textContent = "أضف مدينة أخرى من الأسفل — ستظهر هنا بمواقيتها.";
box.appendChild(e);
}
var sel = document.getElementById("p26CityPick");
if (sel && !sel.getAttribute("data-filled")) {
sel.setAttribute("data-filled", "1");
(D.cities || []).forEach(function (c) {
var o = document.createElement("option");
o.value = c.id; o.textContent = c.name;
sel.appendChild(o);
});
}
}
function switchCity(id) {
var sel = document.getElementById("citySel");
if (sel) {
sel.value = id;
try { sel.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) { }
} else {
var s = appState();
s.settings.city = id;
if (window.QR && QR.save) { try { QR.save(); } catch (e) { } }
}
setTimeout(function () { paintCities(); paintJumu(); computeJumu(); }, 120);
}
function mountCities() {
if (document.getElementById("p26Cities")) return;
var card = document.getElementById("plist");
var view = document.getElementById("view-radio");
if (!card || !view) return;
var host = card.closest ? card.closest(".card") : card.parentNode;
if (!host) return;
citiesCss();
var box = document.createElement("div");
box.className = "card p26-cities";
box.id = "p26Cities";
box.innerHTML =
'<div class="shead"><div class="stitle">مدن أخرى</div>' +
'<div class="smeta">اضغط على مدينة للتبديل</div></div>' +
'<div class="p26-c-list" id="p26CitiesList"></div>' +
'<div class="p26-c-add">' +
'<select id="p26CityPick" aria-label="اختر مدينة"><option value="">مدينة جديدة…</option></select>' +
'<button type="button" id="p26CityAdd">إضافة</button>' +
'</div>';
host.parentNode.insertBefore(box, host.nextSibling);
document.getElementById("p26CityAdd").addEventListener("click", function () {
var sel = document.getElementById("p26CityPick");
var id = sel && sel.value;
if (!id) { toast("اختر مدينة أولًا"); return; }
var s = appState();
if (!Array.isArray(s.settings.cities)) s.settings.cities = [];
if (s.settings.cities.indexOf(id) < 0) s.settings.cities.push(id);
if (window.QR && QR.save) { try { QR.save(); } catch (e) { } }
sel.value = "";
paintCities();
toast("أُضيفت: " + ((cityById(id) || {}).name || ""));
});
paintCities();
setInterval(paintCities, 60000);
}
function boot() {
mountAdhkar();
mountJumu();
mountCities();
setInterval(tickJumu, 30000);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
Q.setMine = setMine;
Q.renderTab = renderTab;
Q.repaintJumu = function () { computeJumu(); };
})();
