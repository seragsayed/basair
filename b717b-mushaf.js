/* b717b-mushaf — مُستخرج من b717b.js (v817) بلا تغيير؛ يُحمَّل عند الطلب */
(function () {
"use strict";
var CONSENT_KEY = "qr_radar_ok_v1";
var MODEL_MB = "105.7";
var SECS = 20;
var radar = null; 
var busy = false;
function el(tag, cls, html) {
var e = document.createElement(tag);
if (cls) e.className = cls;
if (html != null) e.innerHTML = html;
return e;
}
function toast(msg) {
try { if (window.QR && QR.toast) { QR.toast(msg); return; } } catch (e) {}
var t = el("div", "radar-toast", msg);
document.body.appendChild(t);
setTimeout(function () { t.remove(); }, 2600);
}
function closeAll() {
var o = document.querySelectorAll(".radar-back,.radar-sheet");
for (var i = 0; i < o.length; i++) o[i].remove();
}
function sheet(title, build) {
closeAll();
var back = el("div", "radar-back");
var box = el("div", "radar-sheet");
var hd = el("div", "radar-hd");
hd.appendChild(el("b", null, title));
var x = el("button", "radar-x", "✕");
x.type = "button";
x.setAttribute("aria-label", "إغلاق");
x.addEventListener("click", closeAll);
hd.appendChild(x);
box.appendChild(hd);
var body = el("div", "radar-body");
box.appendChild(body);
build(body, box);
back.addEventListener("click", closeAll);
document.body.appendChild(back);
document.body.appendChild(box);
return box;
}

function record(seconds, onLevel, onTick) {
return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
.then(function (stream) {
var AC = window.AudioContext || window.webkitAudioContext;
var ctx = new AC();
var src = ctx.createMediaStreamSource(stream);
var proc = ctx.createScriptProcessor(4096, 1, 1);
var mute = ctx.createGain();
mute.gain.value = 0.0001;
src.connect(proc);
proc.connect(mute);
mute.connect(ctx.destination);
var chunks = [], frames = 0, done = false;
return new Promise(function (resolve, reject) {
proc.onaudioprocess = function (ev) {
if (done) return;
var ch = ev.inputBuffer.getChannelData(0);
chunks.push(new Float32Array(ch));
frames += ch.length;
if (onLevel) {
var s = 0;
for (var i = 0; i < ch.length; i += 16) s += Math.abs(ch[i]);
onLevel(Math.min(1, (s / (ch.length / 16)) * 6));
}
if (onTick) onTick(frames / ctx.sampleRate);
if (frames >= seconds * ctx.sampleRate) finish();
};
function finish() {
if (done) return;
done = true;
proc.onaudioprocess = null;
try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
var merged = new Float32Array(frames), off = 0;
for (var i = 0; i < chunks.length; i++) { merged.set(chunks[i], off); off += chunks[i].length; }
var sr = ctx.sampleRate;
try { ctx.close(); } catch (e) {}
resolve({ audio: resample(merged, sr, 16000), sampleRate: 16000 });
}
window.__radarStop = finish;
});
});
}
function resample(data, from, to) {
if (from === to) return data;
var ratio = from / to, len = Math.round(data.length / ratio), out = new Float32Array(len);
for (var i = 0; i < len; i++) {
var pos = i * ratio, idx = Math.floor(pos), frac = pos - idx;
out[i] = (data[idx] || 0) * (1 - frac) + (data[idx + 1] || 0) * frac;
}
return out;
}

function ensureRadar(onProgress) {
if (radar) return Promise.resolve(radar);
return import("./radar.js").then(function (mod) {
return Promise.resolve(mod.createRadar({ corpusUrl: "./quran-uthmani.json" })).then(function (r) {
radar = r;
return radar.prepare(onProgress).then(function () { return radar; });
});
});
}

function consent(done) {
sheet("رادار التلاوة", function (body) {
body.appendChild(el("p", "radar-p",
"سنشغّل الميكروفون " + SECS + " ثانية، نسمع التلاوة، ونخبرك بالسورة والآية."));
body.appendChild(el("p", "radar-p radar-note",
"يحتاج تنزيل نموذج التعرّف <b>" + MODEL_MB + " ميجابايت</b> أول مرة فقط، وبعد ذلك يبقى على جهازك. " +
"يُعالَج الصوت على جهازك — ولا يُرفع شيء إلى أي خادم."));
var row = el("div", "radar-row");
var ok = el("button", "radar-btn radar-on", "موافق، ابدأ");
ok.type = "button";
ok.addEventListener("click", function () {
try { localStorage.setItem(CONSENT_KEY, "1"); } catch (e) {}
closeAll(); done(true);
});
var no = el("button", "radar-btn", "ليس الآن");
no.type = "button";
no.addEventListener("click", function () { closeAll(); done(false); });
row.appendChild(ok); row.appendChild(no);
body.appendChild(row);
});
}
function progressScreen() {
return sheet("جارٍ تنزيل نموذج التعرّف", function (body) {
body.appendChild(el("p", "radar-p", "أول مرة فقط — حوالي <b>" + MODEL_MB + " ميجا</b>. اترك الصفحة مفتوحة."));
var net = "";
try {
var c = navigator.connection || {};
if (c.type === "cellular" || c.effectiveType === "2g" || c.effectiveType === "3g") net = "أنت على شبكة هاتف — هذا التحميل كبير، والأفضل استخدام واي فاي.";
else if (c.type && c.type !== "wifi" && c.type !== "ethernet") net = "لم أتأكد من اتصالك بشبكة واي فاي — هذا التحميل كبير.";
} catch (e) {}
if (net) body.appendChild(el("p", "radar-p radar-warn", net));
var bar = el("div", "radar-barwrap", '<b class="radar-bar" style="width:0%"></b>');
body.appendChild(bar);
var lab = el("div", "radar-plab", "0%");
body.appendChild(lab);
var row = el("div", "radar-row");
var cancel = el("button", "radar-btn", "إلغاء");
body.appendChild(el("p", "radar-note", "الإلغاء يوقف المحاولة بعد الجزء الذي يُحمَّل الآن."));
cancel.type = "button";
cancel.addEventListener("click", function () {
window.__radarCancelled = true;
closeAll();
toast("سيتوقف بعد الجزء الحالي");
});
row.appendChild(cancel);
body.appendChild(row);
window.__radarProg = function (p, loaded, total) {
var w = Math.max(0, Math.min(100, Math.round(p)));
bar.firstChild.style.width = w + "%";
var extra = "";
if (loaded && total) extra = " · " + (loaded / 1048576).toFixed(1) + " / " + (total / 1048576).toFixed(1) + " ميجا";
lab.textContent = w + "%" + extra;
};
});
}
function listenScreen() {
return sheet("أستمع…", function (body) {
body.appendChild(el("p", "radar-p", "اسمع التلاوة " + SECS + " ثانية. الأفضل تقريب الهاتف من الصوت."));
var meter = el("div", "radar-meter", '<b style="width:0%"></b>');
body.appendChild(meter);
var lab = el("div", "radar-plab", "0 / " + SECS);
body.appendChild(lab);
var row = el("div", "radar-row");
var stop = el("button", "radar-btn radar-on", "تم");
stop.type = "button";
stop.addEventListener("click", function () { if (window.__radarStop) window.__radarStop(); });
row.appendChild(stop);
body.appendChild(row);
window.__radarLevel = function (v) { meter.firstChild.style.width = Math.round(v * 100) + "%"; };
window.__radarTick = function (s) { lab.textContent = Math.min(SECS, Math.round(s)) + " / " + SECS; };
});
}
function resultScreen(r, uncertain) {
var m = r.result || r;
var n = m.surah || 0, a = m.ayah || 0;
var name = m.surahName || "";
if (!name) { try { name = (window.QR && QR.surahName) ? QR.surahName(n) : String(n); } catch (e) { name = String(n); } }
var pct = Math.round((r.confidence || 0) * 100);
sheet(uncertain ? "نتيجة غير مؤكدة" : "النتيجة", function (body) {
if (uncertain) body.appendChild(el("p", "radar-p radar-warn",
"لست متأكدًا من الآية. هذه أقرب ما سمعته — راجعه بنفسك قبل الاعتماد عليه."));
var card = el("div", "radar-res");
card.appendChild(el("div", "radar-resname", "سورة " + name));
card.appendChild(el("div", "radar-resmeta", (uncertain ? "غير مؤكدة" : "مؤكدة") + " · آية " + a + (m.page ? " · صفحة " + m.page : "")));
card.appendChild(el("div", "radar-conf", "درجة التطابق " + pct + "%"));
if (m.text) card.appendChild(el("div", "radar-restext", m.text));
body.appendChild(card);
var row = el("div", "radar-row");
var open = el("button", "radar-btn radar-on", uncertain ? "افتح هذه الصفحة وراجعها" : "افتح في المصحف");
open.type = "button";
open.addEventListener("click", function () {
closeAll();
try { QR.openSurah(n, a); } catch (e) {}
});
var again = el("button", "radar-btn", "اسمع مرة أخرى");
again.type = "button";
again.addEventListener("click", function () { closeAll(); start(); });
row.appendChild(open); row.appendChild(again);
body.appendChild(row);
});
}
function noMatchScreen(r) {
sheet("تعذّر التعرف على التلاوة", function (body) {
body.appendChild(el("p", "radar-p",
"تعذّر التعرف على التلاوة. جرّب تقريب الهاتف من الصوت، أو اختر مكانًا أهدأ."));
if (r && r.text) body.appendChild(el("div", "radar-restext", r.text));
var row = el("div", "radar-row");
var again = el("button", "radar-btn radar-on", "جرّب مرة أخرى");
again.type = "button";
again.addEventListener("click", function () { closeAll(); start(); });
row.appendChild(again);
body.appendChild(row);
});
}

function start() {
if (busy) return;
busy = true;
window.__radarCancelled = false;
ensureRadar(function (p) {
if (!p) return;
if (p.phase === "model") { if (window.__radarProg) window.__radarProg(p.percent, p.loaded, p.total); return; }
if (window.__radarProg) window.__radarProg(p.percent || 0);
})
.then(function (rd) {
closeAll();
if (window.__radarCancelled) { busy = false; return; }
listenScreen();
return record(SECS, function (v) { if (window.__radarLevel) window.__radarLevel(v); },
function (s) { if (window.__radarTick) window.__radarTick(s); })
.then(function (rec) {
closeAll();
var wait = sheet("جارٍ البحث عن الآية…", function (body) {
body.appendChild(el("p", "radar-p", "ثانية واحدة…"));
});
return rd.fromAudio(rec.audio, rec.sampleRate).then(function (res) {
closeAll();
var conf = (res && res.confidence) || 0;
var best = (res && res.result) || (res && res.top && res.top[0]) || null;
if (best && conf >= 0.72) resultScreen({ result: best, confidence: conf }, false);
else if (best && conf >= 0.55) resultScreen({ result: best, confidence: conf }, true);
else noMatchScreen(res);
});
});
})
.catch(function (err) {
closeAll();
var m = String((err && err.message) || err || "");
if (/Permission|NotAllowed|denied|NotFound|Requested device|no.*device/i.test(m)) toast("لا يوجد ميكروفون متاح أو الإذن غير ممنوح — اسمح بالميكروفون من إعدادات المتصفح وحاول مرة أخرى");
else if (/import|fetch|network|Failed/i.test(m)) toast("تعذّر تحميل مكتبة التعرّف — تحقق من الاتصال وحاول مرة أخرى");
else toast("حدثت مشكلة: " + m.slice(0, 60));
})
.then(function () { busy = false; });
}
function begin() {
if (busy) return;
var ok = false;
try { ok = localStorage.getItem(CONSENT_KEY) === "1"; } catch (e) {}
if (ok) { progressScreen(); start(); return; }
consent(function (yes) { if (yes) { progressScreen(); start(); } });
}

function mount() {
var view = document.getElementById("view-radio");
if (!view || document.getElementById("radarBtn")) return;
var b = el("button", "radar-btn-main",
'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3"/></svg><span>رادار التلاوة</span>');
b.id = "radarBtn";
b.type = "button";
b.addEventListener("click", begin);
var host = view.querySelector(".card");
if (host && host.parentNode) host.parentNode.insertBefore(b, host);
else view.insertBefore(b, view.firstChild);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
else mount();
window.addEventListener("load", function () { setTimeout(mount, 400); });
window.RADAR_UI = { open: begin, mount: mount };
})();
(function () {
"use strict";
if (window.__p25m) return;
window.__p25m = 1;
var U = window.P25UI;
if (!U) return;
var QR = window.QR || {};
var $ = U.$, mk = U.mk, esc = U.esc;
function state() { try { return (QR.state && QR.state()) || {}; } catch (e) { return {}; } }
function toast(m) { U.toast(m); }


var SAJDA = [
[7, 206], [13, 15], [16, 50], [17, 109], [19, 58], [22, 18], [22, 77],
[25, 60], [27, 26], [32, 15], [38, 24], [41, 38], [53, 62], [84, 21], [96, 19]
];
var SJ = {};
SAJDA.forEach(function (x) { SJ[x[0] + ":" + x[1]] = 1; });
var PAGES = null, PAGES_ASKED = false, PAGES_WAIT = [];
function loadPages(cb) {
if (PAGES) { cb(PAGES); return; }
PAGES_WAIT.push(cb);
if (PAGES_ASKED) return;
PAGES_ASKED = true;
fetch("quran/pages.json").then(function (r) { return r.json(); }).then(function (j) {
var st = (j && j.starts) || null;
PAGES = (st && st.length === 604) ? st : null;
PAGES_ASKED = false;
var w = PAGES_WAIT; PAGES_WAIT = [];
w.forEach(function (f) { try { f(PAGES); } catch (e) { } });
}).catch(function () {
PAGES_ASKED = false;
var w = PAGES_WAIT; PAGES_WAIT = [];
w.forEach(function (f) { try { f(null); } catch (e) { } });
});
}

function pageOf(s, a, starts) {
if (!starts) return 0;

function cmp(x, y) { return (x[0] - y[0]) || (x[1] - y[1]); }
var lo = 0, hi = 603, t = [s, a];
while (lo < hi) {
var mid = Math.ceil((lo + hi) / 2);
if (cmp(starts[mid], t) <= 0) lo = mid; else hi = mid - 1;
}
return lo + 1;
}
function curSurahNo() {
var st = state();
if (st.surah && st.surah.number) return Number(st.surah.number) || 1;
var ay = st.ayahs || [];
if (ay.length && ay[0].surah) return Number(ay[0].surah) || 1;
var S = st.S || {};
return Number((S.quran || {}).surah) || 1;
}
function sName(n, cb) {
var t = "";
try { t = QR.surahName ? String(QR.surahName(Number(n)) || "") : ""; } catch (e) { t = ""; }
if (!t || /^\d+$/.test(t)) t = "سورة " + n;
cb(t.indexOf("سورة") === 0 ? t : "سورة " + t);
}
function toAr(n) { return String(n == null ? "" : n).replace(/[0-9]/g, function (d) { return "0123456789"[+d]; }); }

function markSajda() {
var host = $("qtext");
if (!host) return;
var els = host.querySelectorAll("[data-ayah]");
for (var i = 0; i < els.length; i++) {
var k = els[i].getAttribute("data-ayah");
if (SJ[k]) els[i].classList.add("p25-sj");
else els[i].classList.remove("p25-sj");
}
}
function watchMarks() {
var host = $("qtext");
if (!host || !window.MutationObserver) return;
var t = null;
new MutationObserver(function () {
clearTimeout(t);
t = setTimeout(markSajda, 70);
}).observe(host, { childList: true, subtree: true });
markSajda();
}

function openSajdah() {
var cur = curSurahNo();
loadPages(function (starts) {
sName(cur, function (nm) {
var here = SAJDA.filter(function (x) { return x[0] === cur; });
U.sheet("السجدات", function (body) {
body.appendChild(mk("div", "p25-note", here.length
? ("في " + esc(nm) + " " + (here.length === 1 ? "سجدة واحدة" : (here.length === 2 ? "سجدتان" : here.length + " سجدات")) + ". اضغط عليها لفتحها في الصفحة.")
: ("لا توجد سجدة في " + esc(nm) + ".")));
function row(x, label) {
var b = mk("button", "p25-rowbtn");
b.type = "button";
var pg = starts ? pageOf(x[0], x[1], starts) : 0;
b.innerHTML = '<span class="p25-rb"><b>' + esc(label) + '</b><span>آية ' + x[1] +
(pg ? (" · صفحة " + toAr(pg)) : "") + '</span></span><span class="p25-chev">‹</span>';
b.addEventListener("click", function () {
U.closeSheet();
try { if (QR.openSurah) QR.openSurah(x[0], x[1]); } catch (e) { }
setTimeout(markSajda, 400);
});
return b;
}
here.forEach(function (x) {
sName(x[0], function (n2) { });
body.appendChild(row(x, "سجدة تلاوة"));
});
if (!here.length) {

var next = null;
for (var i = 0; i < SAJDA.length; i++) { if (SAJDA[i][0] > cur) { next = SAJDA[i]; break; } }
if (!next) next = SAJDA[0];
var holder = mk("div");
body.appendChild(holder);
sName(next[0], function (nm2) {
holder.appendChild(row(next, "أقرب سجدة — " + nm2));
});
}
body.appendChild(mk("div", "p25-note", "علامة السجدة تظهر على الآية نفسها في صفحة المصحف (تلوين وخط تحت)."));
});
});
});
}

var CMP = {
el: null, ayahs: [], page: 0, en: null, taf: null,
sync: true, fs: 0, lock: false, loading: false, open: false
};
var FSKEY = "qr_p25_cmpfs";
try { CMP.fs = Math.max(0, Math.min(2, Number(localStorage.getItem(FSKEY)) || 0)); } catch (e) { }
function loadEn(cb) {
if (CMP.en) { cb(CMP.en); return; }
fetch("deep-en.json").then(function (r) { return r.json(); }).then(function (j) {
CMP.en = j || {};
cb(CMP.en);
}).catch(function () { cb(null); });
}
function loadTaf(cb) {
if (CMP.taf) { cb(CMP.taf); return; }
function plain() {
return fetch("tafsir.json").then(function (r) { if (!r.ok) throw new Error("http"); return r.json(); });
}
function gz() {
if (typeof DecompressionStream === "undefined") return Promise.reject(new Error("no-ds"));
return fetch("tafsir.json.gz").then(function (r) {
if (!r.ok) throw new Error("http");
return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).json();
});
}
gz().catch(plain).then(function (j) {
CMP.taf = j || {};
cb(CMP.taf);
}).catch(function () { cb(null); });
}
function buildCmp() {
if (CMP.el) return CMP.el;
var el = mk("div", "p25-cmp");
el.id = "p25Cmp";
el.setAttribute("role", "dialog");
el.setAttribute("aria-modal", "true");
el.setAttribute("aria-label", "وضع المقارنة");
el.innerHTML =
'<div class="p25-cmp-hd">' +
'<button type="button" class="p25-cmp-x" id="p25CmpX" aria-label="إغلاق المقارنة">&#10005;</button>' +
'<div class="p25-cmp-ttl"><b>مقارنة</b><span id="p25CmpSub">—</span></div>' +
'<button type="button" class="p25-cmp-sync on" id="p25CmpSync" aria-pressed="true" aria-label="تمرير متزامن">' +
'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.6 7.2 6.4 10.4l3.2 3.2"/><path d="M6.4 10.4h6.2a4 4 0 0 1 4 4v.4"/><path d="M14.4 16.8l3.2-3.2-3.2-3.2"/></svg>' +
'<span>تزامن</span></button>' +
'</div>' +
'<div class="p25-cmp-wrap">' +
'<div class="p25-cols" id="p25Cols">' +
'<div class="p25-col"><div class="p25-col-h">الآية</div><div class="p25-pane" id="p25PaneQ" data-c="q"></div></div>' +
'<div class="p25-col"><div class="p25-col-h">الترجمة</div><div class="p25-pane" id="p25PaneT" data-c="t"></div></div>' +
'<div class="p25-col"><div class="p25-col-h">التفسير</div><div class="p25-pane" id="p25PaneF" data-c="f"></div></div>' +
'</div>' +
'<div class="p25-cmp-load" id="p25CmpLoad">جارٍ تجهيز الترجمة والتفسير…</div>' +
'</div>' +
'<div class="p25-cmp-ft">' +
'<span class="p25-ft-lbl">حجم الخط</span>' +
'<button type="button" class="p25-fs" id="p25FsDn" aria-label="خط أصغر">−</button>' +
'<button type="button" class="p25-fs" id="p25FsUp" aria-label="خط أكبر">+</button>' +
'<span class="p25-ft-note">الترجمة: Saheeh International · التفسير: الميسر</span>' +
'</div>';
document.body.appendChild(el);
CMP.el = el;
$("p25CmpX").addEventListener("click", closeCmp);
$("p25CmpSync").addEventListener("click", function () {
CMP.sync = !CMP.sync;
this.classList.toggle("on", CMP.sync);
this.setAttribute("aria-pressed", CMP.sync ? "true" : "false");
});
$("p25FsDn").addEventListener("click", function () { setFs(CMP.fs - 1); });
$("p25FsUp").addEventListener("click", function () { setFs(CMP.fs + 1); });
document.addEventListener("keydown", function (e) {
if (e.key === "Escape" && CMP.open) closeCmp();
});
["q", "t", "f"].forEach(function (c) {
var p = pane(c);
p.addEventListener("scroll", function () { onScroll(c); }, { passive: true });
});
applyFs();
return el;
}
function pane(c) { return $(c === "q" ? "p25PaneQ" : c === "t" ? "p25PaneT" : "p25PaneF"); }
function panes() { return [pane("q"), pane("t"), pane("f")]; }
function setFs(v) {
v = Math.max(0, Math.min(2, v));
if (v === CMP.fs) return;
CMP.fs = v;
try { localStorage.setItem(FSKEY, String(v)); } catch (e) { }
applyFs();

var a = anchorOf(pane("q"));
if (a) panes().forEach(function (p) { applyAnchor(p, a); });
}
function applyFs() {
var el = CMP.el;
if (!el) return;
var sizes = [13, 15.5, 18];
el.style.setProperty("--p25-fs", sizes[CMP.fs] + "px");
var cols = $("p25Cols");
if (cols) {
cols.classList.toggle("p25-z1", CMP.fs === 1);
cols.classList.toggle("p25-z2", CMP.fs === 2);
}
var dn = $("p25FsDn"), up = $("p25FsUp");
if (dn) dn.disabled = CMP.fs <= 0;
if (up) up.disabled = CMP.fs >= 2;
}
function anchorOf(p) {
var kids = p.children;
if (!kids.length) return null;
var top = p.scrollTop, i = 0;
for (var k = 0; k < kids.length; k++) {
if (kids[k].offsetTop <= top + 2) i = k; else break;
}
var b = kids[i], h = b.offsetHeight || 1;
return { key: b.getAttribute("data-v"), r: Math.max(0, Math.min(1, (top - b.offsetTop) / h)) };
}
function applyAnchor(p, a) {
if (!a || !p) return;
var b = p.querySelector('[data-v="' + a.key + '"]');
if (!b) return;
p.scrollTop = b.offsetTop + a.r * (b.offsetHeight || 1);
}
function onScroll(c) {
if (!CMP.sync || CMP.lock) return;
var src = pane(c);
if (!src) return;
var a = anchorOf(src);
if (!a) return;
CMP.lock = true;
panes().forEach(function (p) { if (p !== src) applyAnchor(p, a); });
setTimeout(function () { CMP.lock = false; }, 60);
}
function blockHTML(key, num, txt, kind) {
return '<div class="p25-v" data-v="' + esc(key) + '" role="button" tabindex="0" aria-label="آية ' + num + ' — اعرضها بحجم أكبر">' +
'<span class="p25-k">' + num + '</span>' +
'<p class="p25-txt">' + esc(txt) + '</p></div>';
}
function renderCmp() {
var q = [], t = [], f = [];
CMP.ayahs.forEach(function (a) {
var key = a.surah + ":" + a.numberInSurah;
q.push(blockHTML(key, a.numberInSurah, a.text || "", "q"));
var en = (CMP.en && CMP.en[key]) || "—";
var tf = (CMP.taf && CMP.taf[key]) || "—";
t.push(blockHTML(key, a.numberInSurah, en, "t"));
f.push(blockHTML(key, a.numberInSurah, tf, "f"));
});
pane("q").innerHTML = q.join("");
pane("t").innerHTML = t.join("");
pane("f").innerHTML = f.join("");
panes().forEach(function (p) { p.scrollTop = 0; });
var sub = $("p25CmpSub");
if (sub) {
var first = CMP.ayahs[0], last = CMP.ayahs[CMP.ayahs.length - 1];
sName(first.surah, function (nm) {
var tail = " · صفحة " + toAr(CMP.page) + " · " + CMP.ayahs.length + " آية";
if (first.surah === last.surah) { sub.textContent = nm + tail; return; }
sName(last.surah, function (nm2) {
sub.textContent = nm.replace(/^سورة\s+/, "") + " و" + nm2.replace(/^سورة\s+/, "") + tail;
});
});
}
var load = $("p25CmpLoad");
if (load) load.style.display = "none";
panes().forEach(function (p) {
p.onclick = function (e) {
var b = e.target && e.target.closest ? e.target.closest(".p25-v") : null;
if (b) openVerse(b.getAttribute("data-v"));
};
p.onkeydown = function (e) {
if (e.key !== "Enter" && e.key !== " ") return;
var b = e.target && e.target.closest ? e.target.closest(".p25-v") : null;
if (b) { e.preventDefault(); openVerse(b.getAttribute("data-v")); }
};
});
}
function openCmp() {
var st = state();
var ayahs = (st.ayahs || []).slice();
if (!ayahs.length) { toast("افتح صفحة من المصحف الأول"); return; }
CMP.ayahs = ayahs;
CMP.page = Number(st.page) || 0;
buildCmp();
var load = $("p25CmpLoad");
if (load) { load.style.display = "flex"; load.textContent = "جارٍ تجهيز الترجمة والتفسير…"; }
pane("q").innerHTML = pane("t").innerHTML = pane("f").innerHTML = "";
CMP.el.classList.add("on");
CMP.open = true;
document.body.classList.add("p25-lock");
applyFs();
var done = 0, ok = { en: false, tf: false };
function maybe() {
if (++done < 2) return;
if (!ok.en && !ok.tf) {
if (load) { load.style.display = "flex"; load.textContent = "الترجمة والتفسير يُحمَّلان أول مرة وأنت متصل بالإنترنت. أغلق وافتح مرة أخرى عند وجود اتصال."; }
return;
}
renderCmp();
}
loadEn(function (j) { ok.en = !!j; CMP.en = j || CMP.en; maybe(); });
loadTaf(function (j) { ok.tf = !!j; CMP.taf = j || CMP.taf; maybe(); });
}
function closeCmp() {
if (!CMP.el) return;
CMP.el.classList.remove("on");
CMP.open = false;
document.body.classList.remove("p25-lock");
}

function openVerse(key) {
var idx = -1;
for (var i = 0; i < CMP.ayahs.length; i++) {
if (CMP.ayahs[i].surah + ":" + CMP.ayahs[i].numberInSurah === key) { idx = i; break; }
}
if (idx < 0) return;
var a = CMP.ayahs[idx];
var en = (CMP.en && CMP.en[key]) || "";
var tf = (CMP.taf && CMP.taf[key]) || "";
sName(a.surah, function (nm) {
U.sheet("آية " + a.numberInSurah + " · " + nm, function (body) {
var box = mk("div");
box.innerHTML =
'<div class="p25-vbox"><h4>الآية</h4><p class="p25-ayah">' + esc(a.text || "") + '</p></div>' +
'<div class="p25-vbox"><h4>الترجمة</h4><p class="p25-en">' + esc(en || "—") + '</p></div>' +
'<div class="p25-vbox"><h4>التفسير الميسر</h4><p class="p25-tf">' + esc(tf || "—") + '</p></div>';
body.appendChild(box);
var nav = mk("div", "p25-vnav");
var prev = mk("button", "p25-btn", "<span>الآية السابقة</span>");
prev.type = "button";
prev.disabled = idx <= 0;
prev.addEventListener("click", function () {
if (idx <= 0) return;
var k2 = CMP.ayahs[idx - 1].surah + ":" + CMP.ayahs[idx - 1].numberInSurah;
U.closeSheet(); setTimeout(function () { openVerse(k2); }, 60);
});
var next = mk("button", "p25-btn p25-on", "<span>الآية التالية</span>");
next.type = "button";
next.disabled = idx >= CMP.ayahs.length - 1;
next.addEventListener("click", function () {
if (idx >= CMP.ayahs.length - 1) return;
var k2 = CMP.ayahs[idx + 1].surah + ":" + CMP.ayahs[idx + 1].numberInSurah;
U.closeSheet(); setTimeout(function () { openVerse(k2); }, 60);
});
nav.appendChild(prev); nav.appendChild(next);
body.appendChild(nav);
});
});
}

var IC_CMP = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="5" width="5.2" height="14" rx="1.4"/><rect x="9.4" y="5" width="5.2" height="14" rx="1.4"/><rect x="15.6" y="5" width="5.2" height="14" rx="1.4"/></svg>';
var IC_SJD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18.4h16"/><path d="M7.4 18.4c0-3.4 2-5.6 4.6-5.6s4.6 2.2 4.6 5.6"/><circle cx="12" cy="8" r="2.3"/></svg>';
function toolRow(icon, label, hint, fn) {
var b = mk("button", "m22-tool");
b.type = "button";
b.id = label === "وضع المقارنة" ? "p25RowCmp" : "p25RowSjd";
b.setAttribute("aria-label", label);
b.innerHTML = icon + '<span class="m22-tl">' + label + (hint ? '<i>' + hint + '</i>' : '') + '</span><span class="m22-chev">‹</span>';
b.addEventListener("click", function () { fn(); });
return b;
}
function ensureSheetRows() {

var sheet = document.getElementById("m22ToolsSheet");
if (!sheet || !sheet.classList.contains("on")) return;
var body = sheet.querySelector(".m22-body");
if (!body) return;
if (body.querySelector("#p25RowCmp")) return;
body.appendChild(toolRow(IC_CMP, "وضع المقارنة", "الآية والترجمة والتفسير جنبًا إلى جنب", function () {
U.closeSheet();

var x = document.querySelector(".m22-x");
if (x) x.click();
setTimeout(openCmp, 120);
}));
body.appendChild(toolRow(IC_SJD, "الانتقال للسجدة", "سجدات السورة التي أنت فيها", function () {
var x = document.querySelector(".m22-x");
if (x) x.click();
setTimeout(openSajdah, 120);
}));
}
function watchSheet() {
if (!window.MutationObserver) return;
var t = null;
new MutationObserver(function () {
clearTimeout(t);
t = setTimeout(ensureSheetRows, 60);
}).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
}
function init() {
watchMarks();
watchSheet();
ensureSheetRows();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();

window.P25MUSHAF = { cmp: openCmp, sajdah: openSajdah, verse: openVerse, closeCmp: closeCmp };
})();
