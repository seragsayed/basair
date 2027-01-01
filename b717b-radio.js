/* b717b-radio — مُستخرج من b717b.js (v817) بلا تغيير؛ يُحمَّل عند الطلب */
(function () {
"use strict";
var Q = window.QR; 
var A = window.QRA; 
if (!Q || !A || !A.audio) { return; }
var K = "qr_pl_v1";
var K_RESUME = "qr_ar_resume_v1";
var $ = function (id) { return document.getElementById(id); };
function mk(tag, cls, txt) {
var e = document.createElement(tag);
if (cls) { e.className = cls; }
if (txt != null) { e.textContent = txt; }
return e;
}
function esc(s) {
return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
});
}
function toast(m) { try { if (Q.toast) { Q.toast(m); } else if (A.toast) { A.toast(m); } } catch (e) { } }
function read(k, d) {
try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; }
catch (e) { return d; }
}
function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }

var D = read(K, null);
if (!D || typeof D !== "object") { D = {}; }
if (!D.lists || !D.lists.length || Object.prototype.toString.call(D.lists) !== "[object Array]") { D.lists = []; }
if (!D.active || typeof D.active !== "object") { D.active = null; }
if (typeof D.seq !== "number") { D.seq = D.lists.length; }
if (!D.open || typeof D.open !== "string") { D.open = D.lists.length ? D.lists[0].id : ""; }
if (!D.tab) { D.tab = "lists"; }
D.v = 1;
function saveD() { write(K, D); }
function listById(id) {
for (var i = 0; i < D.lists.length; i++) { if (D.lists[i].id === id) { return D.lists[i]; } }
return null;
}
function newId() { D.seq += 1; return "l" + D.seq.toString(36) + Math.floor(Math.random() * 900 + 100).toString(36); }

var SURAHS = null;
function loadSurahs(cb) {
if (SURAHS) { cb(); return; }
fetch("./quran/surahs.json").then(function (r) {
if (!r.ok) { throw new Error("http"); }
return r.json();
}).then(function (j) {
SURAHS = (j || []).map(function (s) {
return { n: +s.number, name: String(s.name), ayahs: +s.numberOfAyahs };
}).filter(function (s) { return s.n && s.name; });
cb();
}).catch(function () {
SURAHS = [];
cb();
});
}
function surahName(n) {
n = +n;
if (SURAHS) {
for (var i = 0; i < SURAHS.length; i++) { if (SURAHS[i].n === n) { return SURAHS[i].name; } }
}
try { var t = A.surahName(n); if (t) { return t; } } catch (e) { }
return "سورة " + n;
}

function stations() { try { return A.stations() || []; } catch (e) { return []; } }
function reciters() {
return stations().filter(function (s) { return s.type === "reciter"; });
}
function stationById(id) {
var L = stations();
for (var i = 0; i < L.length; i++) { if (L[i].id === id) { return L[i]; } }
return null;
}
function appState() { try { return A.state || {}; } catch (e) { return {}; } }
function rowFor(s) {
if (!s) { return null; }
var rows = document.querySelectorAll("#stationList .srow");
for (var i = 0; i < rows.length; i++) {
if (rows[i].getAttribute("aria-label") === s.name) { return rows[i]; }
}
return null;
}
function countTxt(n) {
if (n === 1) { return "تلاوة واحدة"; }
if (n === 2) { return "تلاوتين"; }
if (n >= 3 && n <= 10) { return n + " تلاوات"; }
return n + " تلاوة";
}
function surahTitle(n) { return "سورة " + surahName(n); }
function isRecPlaying() {
var st = appState();
var s = stationById(st.station);
return !!(s && s.type === "reciter");
}
function curItem() {
var st = appState();
var s = stationById(st.station);
if (!s || s.type !== "reciter") { return null; }
return { id: s.id, s: Number(st.reciterSurah) || 1 };
}


function playItem(it) {
if (!it) { return false; }
var s = stationById(it.id);
var row = rowFor(s);
if (!row) { return false; }
var st = appState();
st.station = "__qpl";
st.reciterSurah = Number(it.s) || 1;
try { A.save(); } catch (e) { }
row.click();
return true;
}
function activeInfo() {
if (!D.active) { return null; }
var list = listById(D.active.lid);
if (!list || !list.items.length) { return null; }
var i = Math.max(0, Math.min(Number(D.active.i) || 0, list.items.length - 1));
return { list: list, i: i, item: list.items[i] };
}

function stillOnItem() {
var a = activeInfo();
if (!a) { return false; }
var c = curItem();
return !!(c && c.id === a.item.id && c.s === Number(a.item.s));
}
function playList(lid, from) {
var list = listById(lid);
if (!list || !list.items.length) { toast("القائمة فاضية — ضيف تلاوة الأول"); return; }
var i = Math.max(0, Math.min(Number(from) || 0, list.items.length - 1));
D.active = { lid: lid, i: i };
saveD();
if (playItem(list.items[i])) {
var s = stationById(list.items[i].id);
toast("بيشغّل «" + list.name + "» — " + surahTitle(list.items[i].s) + (s ? " · " + s.name : ""));
} else {
D.active = null;
saveD();
toast("تعذّر التشغيل الآن — جرّب مرة أخرى");
}
render();
}
function clearActive() {
if (!D.active) { return; }
D.active = null;
saveD();
}

function dropResume(id, s) {
try {
var rec = read(K_RESUME, {}) || {};
var key = id + "|" + s;
if (rec[key]) { delete rec[key]; write(K_RESUME, rec); }
} catch (e) { }
}

document.addEventListener("ended", function (e) {
if (!e.target || e.target !== A.audio) { return; }
var a = activeInfo();
if (!a) { return; }
if (!stillOnItem()) { clearActive(); return; }
e.stopImmediatePropagation();
dropResume(a.item.id, a.item.s);
var nxt = a.i + 1;
if (nxt < a.list.items.length) {
D.active = { lid: a.list.id, i: nxt };
saveD();
var ok = playItem(a.list.items[nxt]);
if (!ok) { clearActive(); }
render();
return;
}
clearActive();
try { if (A.stopRadio) { A.stopRadio(); } } catch (err) { }
toast("خلصت «" + a.list.name + "»");
render();
}, true);

var card = null, body = null, nameRow = null;
function buildCard() {
if (card || $("qplCard")) { card = $("qplCard"); body = $("qplBody"); return; }
var player = document.querySelector("#view-radio .card.player");
if (!player || !player.parentNode) { return; }
card = mk("div", "card qpl");
card.id = "qplCard";
card.innerHTML =
'<div class="qpl-seg" role="tablist" aria-label="المشغل وقوائم التشغيل">' +
'<button type="button" class="on" role="tab" aria-selected="true" data-qpl-tab="lists">قوائم التشغيل</button>' +
'<button type="button" role="tab" aria-selected="false" data-qpl-tab="add">إضافة تلاوة</button>' +
'</div>' +
'<div id="qplBody"></div>';
player.parentNode.insertBefore(card, player.nextSibling);
body = $("qplBody");
Array.prototype.forEach.call(card.querySelectorAll("[data-qpl-tab]"), function (b) {
b.addEventListener("click", function () { setTab(b.getAttribute("data-qpl-tab")); });
});
body.addEventListener("click", onBodyClick);
body.addEventListener("change", onBodyChange);
}
function setTab(t) {
D.tab = (t === "add") ? "add" : "lists";
saveD();
Array.prototype.forEach.call(card.querySelectorAll("[data-qpl-tab]"), function (b) {
var on = b.getAttribute("data-qpl-tab") === D.tab;
b.classList.toggle("on", on);
b.setAttribute("aria-selected", on ? "true" : "false");
});
render();
}

function renderLists() {
var a = activeInfo();
var html = '<div class="qpl-head">' +
'<div class="qpl-h"><b>قوائمي</b><span>' + D.lists.length + '</span></div>' +
'<button type="button" class="qpl-new" id="qplNew">+ قائمة جديدة</button>' +
'</div>' +
'<div class="qpl-name" id="qplNameRow" hidden>' +
'<input id="qplNameInp" type="text" maxlength="40" placeholder="اسم القائمة" aria-label="اسم القائمة">' +
'<button type="button" class="qpl-ok" id="qplNameOk">حفظ</button>' +
'<button type="button" class="qpl-cancel" id="qplNameCancel">إلغاء</button>' +
'</div>';
if (!D.lists.length) {
html += '<div class="qpl-empty"><b>لا توجد قوائم بعد.</b><span>أنشئ قائمة، وأضف فيها تلاوات، وشغّلها بالترتيب.</span></div>';
return html;
}
html += '<div class="qpl-lists">';
D.lists.forEach(function (list) {
var on = !!(a && a.list.id === list.id);
var open = D.open === list.id;
var first = list.items.length ? (surahName(list.items[0].s)) : "";
var sub = list.items.length
? (countTxt(list.items.length) + (on ? " · يعمل الآن" : "") + (first ? " · يبدأ بـ" + first : ""))
: "فاضية — ضيف تلاوة";
html += '<div class="qpl-row' + (on ? " on" : "") + '">' +
'<button type="button" class="qpl-play" data-play="' + esc(list.id) + '" aria-label="شغّل ' + esc(list.name) + '">' +
'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.14v13.72c0 .8.87 1.3 1.56.9l11-6.86a1.05 1.05 0 0 0 0-1.8l-11-6.86A1.05 1.05 0 0 0 8 5.14z"/></svg></button>' +
'<button type="button" class="qpl-meta" data-open="' + esc(list.id) + '" aria-expanded="' + (open ? "true" : "false") + '">' +
'<b>' + esc(list.name) + '</b><span>' + esc(sub) + '</span></button>' +
'<button type="button" class="qpl-ren" data-ren="' + esc(list.id) + '" aria-label="تغيير الاسم">' +
'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.6 19.4l.9-3.6 9.1-9.1 2.7 2.7-9.1 9.1z"/><path d="M14 5.3l1.6-1.6a1.4 1.4 0 0 1 2 0l1.7 1.7a1.4 1.4 0 0 1 0 2L17.7 9z"/></svg></button>' +
'<button type="button" class="qpl-x" data-del="' + esc(list.id) + '" aria-label="حذف القائمة">✕</button>' +
'</div>';
if (open) {
html += '<div class="qpl-open">';
if (!list.items.length) {
html += '<div class="qpl-open-empty">لا توجد تلاوات في هذه القائمة. افتح تبويب «إضافة تلاوة».</div>';
} else {
list.items.forEach(function (it, i) {
var st = stationById(it.id);
var now = !!(a && a.list.id === list.id && a.i === i);
html += '<div class="qpl-t' + (now ? " now" : "") + '">' +
'<span class="qpl-n">' + (i + 1) + '</span>' +
'<button type="button" class="qpl-go" data-go="' + esc(list.id) + ":" + i + '">' +
'<b>' + esc(surahName(it.s)) + '</b><span>' + esc(st ? st.name : it.id) + '</span></button>' +
'<span class="qpl-mv">' +
'<button type="button" data-up="' + esc(list.id) + ":" + i + '" aria-label="فوق"' + (i === 0 ? " disabled" : "") + '>▲</button>' +
'<button type="button" data-dn="' + esc(list.id) + ":" + i + '" aria-label="تحت"' + (i === list.items.length - 1 ? " disabled" : "") + '>▼</button>' +
'</span>' +
'<button type="button" class="qpl-rm" data-rm="' + esc(list.id) + ":" + i + '" aria-label="حذف">✕</button>' +
'</div>';
});
}
html += '</div>';
}
});
html += '</div>';
return html;
}

function renderAdd() {
var recs = reciters();
if (!recs.length) { return '<div class="qpl-empty"><b>لا يوجد قرّاء متاحون الآن.</b></div>'; }
var cur = curItem();
var html = '<div class="qpl-add">' +
'<label class="qpl-lb" for="qplRec">القارئ</label>' +
'<select id="qplRec" class="qpl-sel">' +
recs.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.name) + '</option>'; }).join("") +
'</select>' +
'<label class="qpl-lb" for="qplSur">السورة</label>' +
'<select id="qplSur" class="qpl-sel">' +
(SURAHS && SURAHS.length
? SURAHS.map(function (s) { return '<option value="' + s.n + '">' + s.n + " — " + esc(s.name) + '</option>'; }).join("")
: '<option value="1">1 — الفاتحة</option>') +
'</select>' +
'<label class="qpl-lb" for="qplList">القائمة</label>' +
'<select id="qplList" class="qpl-sel">' +
(D.lists.length
? D.lists.map(function (l) { return '<option value="' + esc(l.id) + '"' + (D.open === l.id ? " selected" : "") + '>' + esc(l.name) + '</option>'; }).join("")
: '<option value="">قائمة جديدة</option>') +
'</select>' +
'<div class="qpl-name" id="qplNewRow"' + (D.lists.length ? " hidden" : "") + '>' +
'<input id="qplNewName" type="text" maxlength="40" placeholder="اسم القائمة الجديدة" aria-label="اسم القائمة الجديدة">' +
'</div>' +
'<button type="button" class="qpl-btn qpl-primary" id="qplAddBtn">أضف للقائمة</button>' +
(cur ? '<button type="button" class="qpl-btn" id="qplAddNow">أضف ما يعمل الآن (' + esc(surahTitle(cur.s)) + ')</button>' : "") +
'<div class="qpl-hint">التلاوات محفوظة على جهازك فقط، وتبقى بعد إغلاق التطبيق.</div>' +
'</div>';
return html;
}
function render() {
if (!body) { return; }
if (D.tab === "add") {
if (!SURAHS) {
body.innerHTML = '<div class="qpl-empty"><b>جارٍ تجهيز السور…</b></div>';
loadSurahs(function () { render(); });
return;
}
body.innerHTML = renderAdd();
return;
}
body.innerHTML = renderLists();
}

function splitKey(v) {
var p = String(v || "").split(":");
return { id: p[0], i: Number(p[1]) || 0 };
}
function hitOf(node) {
var t = node;
while (t && t !== body) {
if (t.nodeType === 1) {
if (t.id === "qplNew" || t.id === "qplNameOk" || t.id === "qplNameCancel" ||
t.id === "qplAddBtn" || t.id === "qplAddNow") { return t; }
if (t.getAttribute("data-play") || t.getAttribute("data-open") || t.getAttribute("data-ren") ||
t.getAttribute("data-del") || t.getAttribute("data-go") || t.getAttribute("data-up") ||
t.getAttribute("data-dn") || t.getAttribute("data-rm")) { return t; }
}
t = t.parentNode;
}
return null;
}
function onBodyClick(e) {
var t = hitOf(e.target);
if (!t) { return; }
var g = function (a) { return t.getAttribute(a); };
if (t.id === "qplNew") { showNameEditor("", true); return; }
if (t.id === "qplNameOk") { commitName(); return; }
if (t.id === "qplNameCancel") { hideNameEditor(); return; }
if (g("data-play")) { playList(g("data-play"), 0); return; }
if (g("data-open")) {
var oid = g("data-open");
D.open = (D.open === oid) ? "" : oid;
saveD();
render();
return;
}
if (g("data-ren")) { showNameEditor(g("data-ren"), false); return; }
if (g("data-del")) { askDelete(g("data-del")); return; }
if (g("data-go")) { var k1 = splitKey(g("data-go")); playList(k1.id, k1.i); return; }
if (g("data-up")) { move(splitKey(g("data-up")), -1); return; }
if (g("data-dn")) { move(splitKey(g("data-dn")), 1); return; }
if (g("data-rm")) { removeItem(splitKey(g("data-rm"))); return; }
if (t.id === "qplAddBtn") { addItem(); return; }
if (t.id === "qplAddNow") { addNow(); return; }
}
function onBodyChange(e) {
if (e.target && e.target.id === "qplList") {
var row = $("qplNewRow");
if (row) { row.hidden = !!e.target.value; }
}
}

var editing = "";
function showNameEditor(lid, isNew) {
editing = isNew ? "__new" : lid;
var row = $("qplNameRow");
if (!row) { return; }
var inp = $("qplNameInp");
row.hidden = false;
if (inp) {
var l = lid ? listById(lid) : null;
inp.value = l ? l.name : "";
inp.placeholder = l ? "اسم القائمة" : "اسم القائمة الجديدة";
try { inp.focus(); } catch (e) { }
}
}
function hideNameEditor() {
editing = "";
var row = $("qplNameRow");
if (row) { row.hidden = true; }
}
function commitName() {
var inp = $("qplNameInp");
var name = inp ? String(inp.value || "").trim() : "";
if (!name) { toast("اكتب اسم للقائمة"); return; }
if (editing === "__new") {
var l = { id: newId(), name: name, items: [], at: Date.now() };
D.lists.push(l);
D.open = l.id;
toast("أُنشئت «" + name + "»");
} else if (editing) {
var old = listById(editing);
if (old) { old.name = name; toast("تغيّر الاسم"); }
}
saveD();
hideNameEditor();
render();
}

var delArm = "", delTimer = null;
function askDelete(lid) {
var list = listById(lid);
if (!list) { return; }
if (delArm !== lid) {
delArm = lid;
toast("اضغط ✕ مرة أخرى لحذف «" + list.name + "»");
clearTimeout(delTimer);
delTimer = setTimeout(function () { delArm = ""; }, 4000);
return;
}
delArm = "";
clearTimeout(delTimer);
var a = activeInfo();
if (a && a.list.id === lid) { clearActive(); }
for (var i = 0; i < D.lists.length; i++) {
if (D.lists[i].id === lid) { D.lists.splice(i, 1); break; }
}
if (D.open === lid) { D.open = D.lists.length ? D.lists[0].id : ""; }
saveD();
toast("اتحذفت «" + list.name + "»");
render();
}

function move(key, d) {
var list = listById(key.id);
if (!list) { return; }
var i = key.i, j = i + d;
if (j < 0 || j >= list.items.length) { return; }
var t = list.items[i];
list.items[i] = list.items[j];
list.items[j] = t;
if (D.active && D.active.lid === list.id) {
if (D.active.i === i) { D.active.i = j; }
else if (D.active.i === j) { D.active.i = i; }
}
saveD();
render();
}
function removeItem(key) {
var list = listById(key.id);
if (!list) { return; }
var it = list.items[key.i];
if (!it) { return; }
list.items.splice(key.i, 1);
if (D.active && D.active.lid === list.id) {
if (!list.items.length) { D.active = null; }
else if (D.active.i > key.i) { D.active.i -= 1; }
else if (D.active.i === key.i) { D.active.i = Math.min(D.active.i, list.items.length - 1); }
}
saveD();
toast("أُزيلت " + surahTitle(it.s) + " من «" + list.name + "»");
render();
}

function targetList() {
var sel = $("qplList");
var lid = sel ? String(sel.value || "") : "";
if (lid) { return listById(lid); }
var inp = $("qplNewName");
var name = inp ? String(inp.value || "").trim() : "";
if (!name) { name = "قائمتي " + (D.lists.length + 1); }
var l = { id: newId(), name: name, items: [], at: Date.now() };
D.lists.push(l);
D.open = l.id;
return l;
}
function push(list, item) {
var last = list.items[list.items.length - 1];
if (last && last.id === item.id && Number(last.s) === Number(item.s)) {
toast("هذا آخر عنصر في القائمة أصلًا");
return false;
}
list.items.push(item);
saveD();
toast("أُضيفت " + surahTitle(item.s) + " لـ«" + list.name + "»");
return true;
}
function addItem() {
var rec = $("qplRec"), sur = $("qplSur");
if (!rec || !sur) { return; }
var list = targetList();
if (push(list, { id: String(rec.value), s: Number(sur.value) || 1 })) {
D.tab = "lists";
saveD();
setTab("lists");
} else {
render();
}
}
function addNow() {
var c = curItem();
if (!c) { toast("لا توجد تلاوة تعمل الآن"); return; }
var list = targetList();
if (push(list, c)) {
D.tab = "lists";
saveD();
setTab("lists");
} else {
render();
}
}

function boot() {
buildCard();
if (!card) { return; }

Array.prototype.forEach.call(card.querySelectorAll("[data-qpl-tab]"), function (b) {
var on = b.getAttribute("data-qpl-tab") === D.tab;
b.classList.toggle("on", on);
b.setAttribute("aria-selected", on ? "true" : "false");
});
render();
loadSurahs(function () { if (D.tab === "add") { render(); } });

document.addEventListener("click", function (e) {
var t = e.target, hit = null;
while (t && t !== document) {
if (t.nodeType === 1 && t.classList && t.classList.contains("srow")) { hit = t; break; }
t = t.parentNode;
}
if (!hit) { return; }
setTimeout(function () { if (D.active && !stillOnItem()) { clearActive(); render(); } }, 80);
}, true);
}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", boot);
} else {
boot();
}
})();
(function () {
"use strict";
var B = window.QRA;
if (!B || !B.audio) { return; }
var $ = function (id) { return document.getElementById(id); };
var $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
var APP_URL = location.href.split("?")[0];
var KQ = "qr_p3q_v1";

function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
function toast(m) { try { B.toast(m); } catch (e) { } }
function state() { try { return B.state || {}; } catch (e) { return {}; } }
function saveState() { try { B.save(); } catch (e) { } }
function stations() { try { return B.stations() || []; } catch (e) { return []; } }
function byId(id) { var L = stations(); for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
function curStation() { return byId(state().station) || stations()[0] || null; }
function isRec(s) { return !!(s && s.type === "reciter"); }
function surahNo() { return Number(state().reciterSurah) || 1; }
function surahName(n) { try { var t = B.surahName(+n); if (t) { return t; } } catch (e) { } return "سورة " + n; }
function surahTitle(n) { var nm = surahName(n); return nm.indexOf("سورة") === 0 ? nm : "سورة " + nm; }
function mmss(sec) {
if (!isFinite(sec) || sec < 0) { sec = 0; }
sec = Math.floor(sec);
var m = Math.floor(sec / 60), s = sec % 60;
return m + ":" + (s < 10 ? "0" : "") + s;
}
function sleepRemain() {
var e = Number(state().sleepEnd) || 0;
if (!e) { return 0; }
var r = e - Date.now();
return r > 0 ? r : 0;
}
function mk(tag, cls, txt) {
var e = document.createElement(tag);
if (cls) { e.className = cls; }
if (txt != null) { e.textContent = txt; }
return e;
}
function icon(paths, w) {
return '<svg viewBox="0 0 24 24" width="' + (w || 18) + '" height="' + (w || 18) +
'" aria-hidden="true" fill="currentColor">' + paths + '</svg>';
}
var IC = {
prev: icon('<path d="M7.4 5.4h2.3v13.2H7.4zM18.6 5.9v12.2L9.6 12z"/>'),
next: icon('<path d="M14.3 5.4h2.3v13.2h-2.3zM5.4 5.9v12.2L14.4 12z"/>'),
back10: '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 5.6a6.6 6.6 0 1 1-6.5 5.4"/><path d="M12.3 3.2 8.6 5.7l3.7 2.5" fill="currentColor" stroke="none"/></svg>',
fwd10: '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 5.6a6.6 6.6 0 1 0 6.5 5.4"/><path d="M11.7 3.2l3.7 2.5-3.7 2.5" fill="currentColor" stroke="none"/></svg>',
shuffle: icon('<path d="M4 6.6h3.1c1.7 0 2.7.9 3.7 2.4l2.4 3.7c1 1.5 2 2.4 3.7 2.4H20v2.2h-3.1c-1.7 0-2.7-.9-3.7-2.4l-2.4-3.7c-1-1.5-2-2.4-3.7-2.4H4z"/><path d="M15.9 3.3 20 6.6l-4.1 3.3z"/><path d="M15.9 14.2 20 17.5l-4.1 3.3z"/>', 16),
list: icon('<path d="M4.6 6.4h14.8v1.9H4.6zM4.6 11.1h14.8v1.9H4.6zM4.6 15.8h9.4v1.9H4.6z"/>', 16),
heart: icon('<path d="M12 20.1S4.2 15 4.2 9.9A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.8 2.7c0 5.1-7.8 10.2-7.8 10.2z"/>', 16),
plus: icon('<path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/>', 16),
share: icon('<path d="M17.7 3.1a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM6.3 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM17.7 15.9a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM8.6 11.1l6.8-3.5 1 1.9-6.8 3.5zM8.6 12.9l6.8 3.5 1-1.9-6.8-3.5z"/>', 16),
up: icon('<path d="M12 7.4 19 14.4l-1.4 1.4L12 10.2l-5.6 5.6L5 14.4z"/>', 16),
down: icon('<path d="M12 16.6 5 9.6l1.4-1.4L12 13.8l5.6-5.6L19 9.6z"/>', 16),
x: icon('<path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4z"/>', 15)
};

var Q = lsGet(KQ, null);
if (!Q || !Q.list || !Q.list.length || typeof Q.i !== "number") { Q = { kind: "", list: [], i: 0 }; }
function saveQ() { lsSet(KQ, { kind: Q.kind, list: Q.list, i: Q.i }); }
function liveStations() { return stations().filter(function (s) { return s.type === "live"; }); }
function currentItem() {
var s = curStation();
if (!s) { return null; }
return isRec(s) ? { id: s.id, surah: surahNo() } : { id: s.id };
}
function clampI() {
if (Q.i < 0) { Q.i = 0; }
if (Q.i > Q.list.length - 1) { Q.i = Q.list.length - 1; }
}
function syncQueue() {
var s = curStation();
if (!s) { return; }
var kind = isRec(s) ? ("surah:" + s.id) : "live";
if (Q.kind !== kind) {
Q.kind = kind;
if (isRec(s)) {
Q.list = [];
for (var n = 1; n <= 114; n++) { Q.list.push({ id: s.id, surah: n }); }
Q.i = surahNo() - 1;
} else {
Q.list = liveStations().map(function (x) { return { id: x.id }; });
Q.i = 0;
for (var j = 0; j < Q.list.length; j++) { if (Q.list[j].id === s.id) { Q.i = j; } }
}
clampI();
saveQ();
return;
}
var k = -1, m, it;
for (m = 0; m < Q.list.length; m++) {
it = Q.list[m];
if (isRec(s)) { if (it.id === s.id && it.surah === surahNo()) { k = m; break; } }
else if (it.id === s.id) { k = m; break; }
}
if (k > -1) { Q.i = k; return; }
var c = currentItem();
if (c) { Q.list.splice(Math.min(Q.i, Q.list.length), 0, c); saveQ(); }
}
function rowFor(s) {
if (!s) { return null; }
var rows = $$("#stationList .srow");
for (var i = 0; i < rows.length; i++) { if (rows[i].getAttribute("aria-label") === s.name) { return rows[i]; } }
return null;
}

function playItem(it) {
if (!it) { return false; }
var s = byId(it.id);
var row = rowFor(s);
if (!row) { return false; }
state().station = "__p3";
if (it.surah) { state().reciterSurah = it.surah; }
saveState();
row.click();
return true;
}
function step(d) {
syncQueue();
var n = Q.list.length;
if (!n) { return; }
var wrap = (Q.kind === "live");
var j = Q.i + d;
if (j < 0) { if (!wrap) { toast("هذا أول عنصر في القائمة"); return; } j = n - 1; }
if (j > n - 1) { if (!wrap) { toast("هذا آخر عنصر في القائمة"); return; } j = 0; }
var it = Q.list[j];
if (!it) { return; }
Q.i = j;
saveQ();
if (playItem(it)) { paint(); }
}
function shuffleNow() {
syncQueue();
var n = Q.list.length;
if (n < 2) { toast("لا يوجد سوى مصدر واحد في هذا القسم"); return; }
var j = -1, k, t;
for (t = 0; t < 40; t++) { k = Math.floor(Math.random() * n); if (k !== Q.i) { j = k; break; } }
if (j < 0) { j = (Q.i + 1) % n; }
var it = Q.list[j];
Q.i = j;
saveQ();
if (!playItem(it)) { return; }
var s = byId(it.id);
toast("عشوائي: " + (it.surah ? surahTitle(it.surah) : (s ? s.name : "")));
paint();
}

function favOn() {
var s = curStation();
return !!(s && (state().favs || []).indexOf(s.id) > -1);
}
function favToggle() {
var row = rowFor(curStation());
var star = row ? row.querySelector(".star") : null;
if (!star) { return; }
star.click();
paint();
}

function shareNow() {
var s = curStation();
if (!s) { return; }
var what = isRec(s) ? (surahTitle(surahNo()) + " بصوت " + s.name) : (s.name + " — بث مباشر");
var txt = "أستمع إلى " + what + "\nمن تطبيق إذاعة القرآن الكريم\n" + APP_URL;
if (navigator.share) {
try { navigator.share({ title: "إذاعة القرآن الكريم", text: txt }).catch(function () { }); return; } catch (e) { }
}
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(txt).then(function () { toast("تم النسخ — ألصقه في أي مكان"); }, function () { toast("تعذّرت المشاركة الآن"); });
return;
}
toast("تعذّرت المشاركة الآن");
}

function AXapi() { return window.AX || null; }
function laterAdd() {
var s = curStation();
if (!s) { return; }
var A = AXapi();
if (!A || !A.add) { toast("«استمع لاحقًا» غير متاح الآن"); return; }
A.add(isRec(s) ? { k: "surah", rid: s.id, s: surahNo() } : { k: "live", id: s.id });
}

var deck = null, badge = null, chipFav = null, btnPrev = null, btnNext = null, sheetOn = false;
function buildDeck() {
var card = document.querySelector("#view-radio .card.player");
if (!card || deck) { return; }
deck = mk("div", "p3-deck");
deck.id = "p3deck";
deck.innerHTML =
'<div class="skiprow p3-ctl">' +
'<button type="button" class="skipbtn" id="p3prev" aria-label="السابق">' + IC.prev + '</button>' +
'<button type="button" class="skipbtn" id="p3back" aria-label="رجوع 10 ثوان">' + IC.back10 + '<span>10</span></button>' +
'<button type="button" class="skipbtn" id="p3fwd" aria-label="تقديم 10 ثوان"><span>10</span>' + IC.fwd10 + '</button>' +
'<button type="button" class="skipbtn" id="p3next" aria-label="التالي">' + IC.next + '</button>' +
'</div>' +
'<div class="sleeprow p3-acts">' +
'<button type="button" class="chip" id="p3shuffle">' + IC.shuffle + ' عشوائي</button>' +
'<button type="button" class="chip" id="p3queue">' + IC.list + ' القائمة <b class="p3-badge" id="p3badge">0</b></button>' +
'<button type="button" class="chip" id="p3fav" aria-pressed="false">' + IC.heart + ' <span id="p3favTxt">مفضلة</span></button>' +
'<button type="button" class="chip" id="p3later">' + IC.plus + ' استمع لاحقًا</button>' +
'<button type="button" class="chip" id="p3share">' + IC.share + ' مشاركة</button>' +
'</div>';
var anchor = $("retryBtn");
if (anchor && anchor.parentNode === card) { card.insertBefore(deck, anchor.nextSibling); }
else { card.appendChild(deck); }

var oldBack = $("skipBack"), oldFwd = $("skipFwd");
var oldRow = document.querySelector("#view-radio .card.player .skiprow:not(.p3-ctl)");
if (oldRow && oldRow.parentNode) { oldRow.parentNode.removeChild(oldRow); }
badge = $("p3badge");
chipFav = $("p3fav");
btnPrev = $("p3prev");
btnNext = $("p3next");
$("p3prev").addEventListener("click", function () { step(-1); });
$("p3next").addEventListener("click", function () { step(1); });
$("p3back").addEventListener("click", function () { if (oldBack) { oldBack.click(); } });
$("p3fwd").addEventListener("click", function () { if (oldFwd) { oldFwd.click(); } });
$("p3shuffle").addEventListener("click", shuffleNow);
$("p3queue").addEventListener("click", openSheet);
$("p3fav").addEventListener("click", favToggle);
$("p3later").addEventListener("click", laterAdd);
$("p3share").addEventListener("click", shareNow);
}

var sBack = null, sSheet = null;
function sheetEls() {
if (sSheet) { return; }
sBack = mk("div", "m22-back");
sBack.addEventListener("click", closeSheet);
sSheet = mk("div", "m22-sheet");
sSheet.id = "p3sheet";
sSheet.setAttribute("role", "dialog");
sSheet.setAttribute("aria-modal", "true");
sSheet.setAttribute("aria-label", "قائمة الانتظار");
document.body.appendChild(sBack);
document.body.appendChild(sSheet);
}
function openSheet() {
sheetEls();
syncQueue();
sSheet.innerHTML = "";
var hd = mk("div", "m22-hd");
hd.appendChild(mk("b", null, "قائمة الانتظار"));
var x = mk("button", "m22-x");
x.type = "button";
x.innerHTML = IC.x;
x.setAttribute("aria-label", "إغلاق");
x.addEventListener("click", closeSheet);
hd.appendChild(x);
sSheet.appendChild(hd);
var body = mk("div", "m22-body");
sSheet.appendChild(body);
var s = curStation();
body.appendChild(mk("div", "m22-note",
(isRec(s) ? ("سور " + s.name) : "الإذاعات") + " — الترتيب هو ترتيب التشغيل، و«التالي» يسير عليه"));
if (!Q.list.length) { body.appendChild(mk("div", "m22-note", "القائمة فارغة.")); }
Q.list.slice(Q.i).forEach(function (it, n) {
var i = Q.i + n;
var st = byId(it.id);
if (!st) { return; }
var isNow = (i === Q.i);
var row = mk("div", "m22-tool p3-row" + (isNow ? " p3-now" : ""));
row.appendChild(mk("span", "p3-n", String(i + 1)));
var tx = mk("div", "p3-tx");
var l1 = mk("div");
l1.appendChild(mk("b", null, it.surah ? surahTitle(it.surah) : st.name));
var l2 = mk("div");
l2.appendChild(mk("span", "smeta", it.surah ? ("بصوت " + st.name) : (st.tag || "بث مباشر")));
tx.appendChild(l1);
tx.appendChild(l2);
row.appendChild(tx);
if (isNow) {
row.appendChild(mk("span", "smeta", "يعمل الآن"));
} else {
if (n > 1) {
var up = mk("button", "rshare");
up.type = "button";
up.innerHTML = IC.up;
up.setAttribute("aria-label", "أعلى");
up.addEventListener("click", function () { moveItem(i, -1); });
row.appendChild(up);
}
if (i < Q.list.length - 1) {
var dn = mk("button", "rshare");
dn.type = "button";
dn.innerHTML = IC.down;
dn.setAttribute("aria-label", "أسفل");
dn.addEventListener("click", function () { moveItem(i, 1); });
row.appendChild(dn);
}
var del = mk("button", "rshare");
del.type = "button";
del.innerHTML = IC.x;
del.setAttribute("aria-label", "أزل من القائمة");
del.addEventListener("click", function () { removeItem(i); });
row.appendChild(del);
}
body.appendChild(row);
});
laterSection(body);
var rem = sleepRemain();
if (rem > 0) {
body.appendChild(mk("div", "m22-note", "مؤقت النوم يعمل — المتبقي " + mmss(rem / 1000) + "، وسيتوقف الصوت تلقائيًا"));
}
body.appendChild(mk("div", "m22-note", "الترتيب أعلاه هو ترتيب التشغيل. «السابق» يعود في القائمة نفسها."));
sBack.classList.add("on");
sSheet.classList.add("on");
sheetOn = true;
paint();

if (isRec(s) && namesPending() && (openSheet.tries = (openSheet.tries || 0) + 1) <= 6) {
setTimeout(function () { if (sheetOn) { openSheet(); } }, 600);
} else { openSheet.tries = 0; }
}

function laterSection(body) {
var A = AXapi();
if (!A || !A.state) { return; }
var stt = A.state() || {};
var list = stt.queue || [];
var now = stt.now || null;
var head = mk("div", "shead");
head.appendChild(mk("div", "stitle", "استمع لاحقًا"));
head.appendChild(mk("div", "smeta", list.length ? (list.length + " في القائمة") : "فارغة"));
body.appendChild(head);
if (now) {
var r0 = mk("div", "m22-tool p3-row");
var t0 = mk("div", "p3-tx");
var q1 = mk("div"); q1.appendChild(mk("b", null, laterTitle(A, now)));
var q2 = mk("div"); q2.appendChild(mk("span", "smeta", "يعمل من «استمع لاحقًا»"));
t0.appendChild(q1); t0.appendChild(q2);
r0.appendChild(t0);
body.appendChild(r0);
}
list.slice(0, 4).forEach(function (it, i) {
var r = mk("div", "m22-tool p3-row");
r.appendChild(mk("span", "p3-n", String(i + 1)));
var t = mk("div", "p3-tx");
var s1 = mk("div"); s1.appendChild(mk("b", null, laterTitle(A, it)));
var s2 = mk("div"); s2.appendChild(mk("span", "smeta", laterSub(A, it)));
t.appendChild(s1); t.appendChild(s2);
r.appendChild(t);
body.appendChild(r);
});
if (list.length > 4) { body.appendChild(mk("div", "m22-note", "و" + (list.length - 4) + " أيضًا في القائمة")); }
var acts = mk("div", "sleeprow");
if (list.length) {
var play = mk("button", "chip", "شغّل «استمع لاحقًا»");
play.type = "button";
play.addEventListener("click", function () {
try { A.play(list[0]); closeSheet(); } catch (e) { toast("تعذّر التشغيل"); }
});
acts.appendChild(play);
}
var open = mk("button", "chip", "افتح «استمع لاحقاً»");
open.type = "button";
open.addEventListener("click", function () {
try { closeSheet(); A.go("queue"); } catch (e) { }
});
acts.appendChild(open);
body.appendChild(acts);
if (!list.length && !now) {
body.appendChild(mk("div", "m22-note", "زر «استمع لاحقًا» بجوار التحكم يضيف ما يعمل الآن هنا."));
}
}

function laterTitle(A, it) {
if (!it) { return ""; }
if (it.k === "surah") { return surahTitle(it.s); }
if (it.k === "live") { var st = byId(it.id); return st ? st.name : "بث مباشر"; }
if (it.k === "story") { return "قصة"; }
if (it.k === "ayah") { return surahTitle(it.s) + " — آية " + it.a; }
return "عنصر";
}
function laterSub(A, it) {
if (!it) { return ""; }
if (it.k === "surah") { var st = byId(it.rid); return st ? ("بصوت " + st.name) : "تلاوة"; }
if (it.k === "live") { return "بث مباشر"; }
if (it.k === "story") { return "قصص الأنبياء"; }
if (it.k === "ayah") { return "آية"; }
return "";
}

function namesPending() {
return surahName(1) === "سورة 1" || surahName(2) === "سورة 2";
}
function closeSheet() {
if (sBack) { sBack.classList.remove("on"); }
if (sSheet) { sSheet.classList.remove("on"); }
sheetOn = false;
}
function moveItem(i, d) {
var j = i + d;
if (j < 0 || j > Q.list.length - 1) { return; }
var t = Q.list[i];
Q.list[i] = Q.list[j];
Q.list[j] = t;
if (Q.i === i) { Q.i = j; }
else if (Q.i === j) { Q.i = i; }
saveQ();
openSheet();
}
function removeItem(i) {
if (i === Q.i) { return; } 
Q.list.splice(i, 1);
if (i < Q.i) { Q.i -= 1; }
clampI();
saveQ();
openSheet();
toast("أُزيل من القائمة");
}
document.addEventListener("keydown", function (e) {
if (e.key === "Escape" && sheetOn) { closeSheet(); }
});


function paintTime() {
if (!deck) { return; }
var s = curStation();
if (!s || !isRec(s)) { return; }
var a = B.audio;
var d = isFinite(a.duration) ? a.duration : 0;
var c = a.currentTime || 0;
var tot = $("totalTime");
if (tot && d > 0) {
if (tot.getAttribute("dir") !== "ltr") { tot.setAttribute("dir", "ltr"); }
tot.textContent = "-" + mmss(Math.max(0, d - c));
}
}
function paint() {
if (!deck) { return; }
var s = curStation();
if (!s) { return; }
syncQueue();
var rec = isRec(s);
var up = Math.max(0, Q.list.length - 1 - Q.i);
if (badge) {
badge.textContent = String(up);
badge.style.display = up ? "" : "none";
}
var on = favOn();
if (chipFav) {
chipFav.classList.toggle("sel", on);
chipFav.setAttribute("aria-pressed", on ? "true" : "false");
var t = $("p3favTxt");
if (t) { t.textContent = on ? "في المفضلة" : "مفضلة"; }
}

if (btnPrev && btnNext) {
if (rec) {
btnPrev.disabled = (Q.i <= 0);
btnNext.disabled = (Q.i >= Q.list.length - 1);
} else {
btnPrev.disabled = false;
btnNext.disabled = false;
}
}

var b10 = $("p3back"), f10 = $("p3fwd");
if (b10) { b10.style.display = rec ? "" : "none"; }
if (f10) { f10.style.display = rec ? "" : "none"; }
if (rec) { paintTime(); }
if (sheetOn) { markNow(); }
}
function markNow() {
if (!sSheet) { return; }
var rows = sSheet.querySelectorAll(".p3-row");
for (var i = 0; i < rows.length; i++) { rows[i].classList.toggle("p3-now", i === Q.i); }
}

document.addEventListener("ended", function (e) {
if (e.target !== B.audio) { return; }
try {
var s = curStation();
if (!isRec(s)) { return; }
if (sleepRemain() === 0 && Number(state().sleepEnd) > 0) { return; } 
syncQueue();
var j = Q.i + 1;
if (j > Q.list.length - 1) { return; }
var it = Q.list[j];
if (!it || it.id !== s.id || it.surah === surahNo()) { return; }
if (!rowFor(byId(it.id))) { return; }
e.stopPropagation(); 
Q.i = j;
saveQ();
playItem(it);
paint();
} catch (err) { }
}, true);

function init() {
buildDeck();
if (!deck) { return; }
var a = B.audio;
a.addEventListener("timeupdate", paintTime);
a.addEventListener("loadedmetadata", paint);
a.addEventListener("durationchange", paint);
a.addEventListener("playing", paint);
a.addEventListener("pause", paint);
var nm = $("stationName");
if (nm && window.MutationObserver) {
new MutationObserver(function () { paint(); }).observe(nm, { childList: true, characterData: true, subtree: true });
}
var pick = $("surahPick");
if (pick) { pick.addEventListener("change", function () { setTimeout(paint, 60); }); }
syncQueue();
paint();
}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", init);
} else {
init();
}
})();
