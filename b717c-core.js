/* b717c-core — الجزء اللازم لأول فتح (المواقيت + الرئيسية والكروت + الهيكل) */



(function () {
"use strict";
var B = window.QRA;
if (!B || !B.audio) return; 
var audio = B.audio;
var $ = function (id) { return document.getElementById(id); };

var LIVE_ALT = {
cairo: [
"https://n0a.radiojar.com/8s5u5tpdtwzuv",
"https://n0c.radiojar.com/8s5u5tpdtwzuv",
"https://n0d.radiojar.com/8s5u5tpdtwzuv"
],
tarateel: ["https://backup.qurango.net/radio/tarateel"]
};

var REC_ALT = {
afasy: "https://cdn.mp3quran.net/audio/mishary-alafasy/r1/",
husary: "https://cdn.mp3quran.net/audio/mahmoud-husary/r1/",
minshawi: "https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/",
maher: "https://cdn.mp3quran.net/audio/maher-muaiqly/r1/",
basit: "https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/",
sudais: "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/"
};

var MSG = {
offline: { kind: "انقطع الاتصال", msg: "أعد الاتصال وسنكمل من نفس المكان." },
unreachable: { kind: "المصدر لا يستجيب", msg: "لا يوجد رد من الخادم. حاول مرة أخرى." },
missing: { kind: "الملف غير موجود", msg: "أفاد الخادم بأن الملف غير موجود. حاول مرة أخرى." }
};
function bodyText(kind) {
var m = (MSG[kind] || MSG.unreachable).msg;
if (kind === "missing" && isReciter(curStation())) m += " أو غيّر القارئ.";
return m;
}
var STALL_MS = 3000; 
var K_RESUME = "qr_ar_resume_v1";
var S = {
kind: null, 
at: 0,
pos: 0, 
altIdx: 0,
pending: null, 
playedOnce: false,
startedAt: 0,
firstMs: 0,
stalls: 0,
samples: 0,
lastSave: 0,
attemptAt: 0,
autoResume: false
};

function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
function toast(m) { try { B.toast(m); } catch (e) { } }
function clock(s) { try { return B.fmtTime(s); } catch (e) { return String(Math.floor(s || 0)); } }
function stations() { try { return B.stations() || []; } catch (e) { return []; } }
function appState() { try { return B.state || {}; } catch (e) { return {}; } }
function curStation() {
var id = appState().station, L = stations();
for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i];
return L[0] || null;
}
function isReciter(st) { return !!(st && st.type === "reciter"); }
function surahNo() { try { return B.surahNo(); } catch (e) { return 1; } }
function pad3(n) { return ("00" + n).slice(-3); }
function itemKey() {
var st = curStation();
if (!st) return "";
return st.id + "|" + (isReciter(st) ? surahNo() : "live");
}

function altUrls() {
var st = curStation();
if (!st) return [];
if (isReciter(st)) {
var base = REC_ALT[st.id];
return base ? [base + pad3(surahNo()) + ".mp3"] : [];
}
return (LIVE_ALT[st.id] || []).slice();
}

function conn() {
return navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;
}
function apiLevel() {
var c = conn();
if (!c) return null;
var et = c.effectiveType || "", dl = c.downlink;
if (et === "slow-2g" || et === "2g") return "weak";
if (et === "3g") return "mid";
if (et === "4g") return (typeof dl === "number" && dl > 0 && dl < 1.5) ? "mid" : "strong";
if (typeof dl === "number" && dl > 0) {
if (dl < 0.6) return "weak";
if (dl < 2) return "mid";
return "strong";
}
if (c.type === "wifi" || c.type === "ethernet") return "strong";
if (c.type === "cellular") return "mid";
return null;
}
function playLevel() {
if (!S.samples) return null;
if (S.stalls >= 2 || S.firstMs > 7000) return "weak";
if (S.stalls >= 1 || S.firstMs > 2500) return "mid";
return "strong";
}
var QLABEL = { strong: "الاتصال قوي", mid: "الاتصال متوسط", weak: "الاتصال ضعيف" };
function paintQuality() {
var q = $("arQ"), t = $("arQtxt");
if (!q || !t) return;
if (navigator.onLine === false) {
q.hidden = false;
q.setAttribute("data-lv", "off");
t.textContent = "لا يوجد اتصال";
return;
}
var lv = apiLevel() || playLevel();
if (!lv) { q.hidden = true; return; } 
q.hidden = false;
q.setAttribute("data-lv", lv);
t.textContent = QLABEL[lv];
}

var ui = {};
function buildUI() {
var retry = $("retryBtn");
if (!retry || !retry.parentNode) return false;
var panel = document.createElement("div");
panel.className = "ar-panel";
panel.id = "arPanel";
panel.hidden = true;
panel.setAttribute("role", "alert");
panel.innerHTML =
'<div class="ar-kind" id="arKind"></div>' +
'<div class="ar-msg" id="arMsg"></div>' +
'<div class="ar-btns">' +
'<button class="ar-btn ar-btn-main" id="arRetry" type="button">إعادة المحاولة</button>' +
'<button class="ar-btn" id="arAlt" type="button" hidden>جرّب مصدرًا آخر</button>' +
'</div>';

var anchor = $("status") || retry;
anchor.parentNode.insertBefore(panel, anchor.nextSibling);
var q = document.createElement("div");
q.className = "ar-q";
q.id = "arQ";
q.hidden = true;
q.innerHTML = '<span class="ar-qdot"></span><span class="ar-qtxt" id="arQtxt"></span>';
var live = $("livePill");
if (live && live.parentNode) live.parentNode.insertBefore(q, live.nextSibling);
ui.panel = panel;
ui.kind = $("arKind");
ui.msg = $("arMsg");
ui.retry = $("arRetry");
ui.alt = $("arAlt");
ui.q = q;
ui.retry.addEventListener("click", function () { retryPrimary(); });
ui.alt.addEventListener("click", function () { tryAlt(); });
var pb = $("playBtn");
if (pb) pb.addEventListener("click", function () { hide(); });
var mb = $("miniBtn");
if (mb) mb.addEventListener("click", function () { hide(); });
return true;
}
function show(kind) {
if (!ui.panel) return;
var m = MSG[kind] || MSG.unreachable;
ui.kind.textContent = m.kind;
ui.msg.textContent = bodyText(kind);
ui.panel.setAttribute("data-kind", kind);
ui.panel.hidden = false;

var alts = altUrls();
ui.alt.hidden = !(alts.length && kind !== "offline");

var st = $("status"); if (st) st.style.display = "none";
var rb = $("retryBtn"); if (rb) rb.classList.remove("show");

var pill = $("livePill"); if (pill) pill.classList.remove("on");
var lt = $("liveText"); if (lt) lt.textContent = "متوقف";

var ms = $("miniState"); if (ms) ms.textContent = m.kind;
S.kind = kind;
}
function hide() {
if (ui.panel) ui.panel.hidden = true;
var st = $("status"); if (st) st.style.display = "";
S.kind = null;
}

function remember() {
var st = curStation();
if (!st) return;
var t = 0;
try { t = audio.currentTime || 0; } catch (e) { t = 0; }
if (!(t > 2)) return;
var rec = lsGet(K_RESUME, {}) || {};
rec[itemKey()] = { t: Math.floor(t), at: Date.now(), cut: true };
lsSet(K_RESUME, rec);
}
function savedPos(key) {
var rec = lsGet(K_RESUME, {}) || {};
var v = rec[key];
if (!v || !v.cut) return 0;
if (Date.now() - (v.at || 0) > 12 * 3600 * 1000) return 0; 
return Number(v.t) || 0;
}
function clearSaved(key) {
var rec = lsGet(K_RESUME, {}) || {};
if (rec[key]) { delete rec[key]; lsSet(K_RESUME, rec); }
}
function armResume() {
var key = itemKey();
var t = S.pos > 3 ? S.pos : savedPos(key);
if (!(t > 3)) return;
S.pending = { key: key, t: t };
}
function applyResume() {
if (!S.pending) return;
var p = S.pending;
S.pending = null;
if (p.key !== itemKey()) return;
var st = curStation();
if (!isReciter(st)) return; 
var d = 0;
try { d = audio.duration; } catch (e) { d = 0; }
if (isFinite(d) && d > 0 && d <= p.t + 1) return;
try { audio.currentTime = p.t; } catch (e) { return; }
clearSaved(p.key);
toast("أكملنا من " + clock(p.t));
}

function retryPrimary() {
S.pos = S.pos || 0;
armResume();
hide();
var rb = $("retryBtn");
if (rb) rb.click();
verifySoon();
}
function tryAlt() {
var alts = altUrls();
if (!alts.length) return;
var u = alts[S.altIdx % alts.length];
S.altIdx++;
armResume();
hide();
try { audio.src = u; audio.load(); } catch (e) { }
var p = audio.play();
if (p && p.catch) p.catch(function () { });
verifySoon();
}

var verifyTimer = null;
function verifySoon() {
S.attemptAt = Date.now();
clearTimeout(verifyTimer);
verifyTimer = setTimeout(function () {
if (S.kind) return;
if (!S.attemptAt || Date.now() - S.attemptAt > 12000) return;
var url = "";
try { url = audio.getAttribute("src") || ""; } catch (e) { url = ""; }
if (!url) return;
if (!audio.paused) return;
if (S.playedOnce || audio.readyState < 2) fail(navigator.onLine === false ? "offline" : "unreachable");
}, 8000);
}

function probe(url, cb) {
var done = false;
var guard = setTimeout(function () { if (done) return; done = true; cb("unreachable"); }, 4500);
try {
var ctl = window.AbortController ? new AbortController() : null;

var opts = { method: "GET", mode: "cors", cache: "no-store", credentials: "omit" };
if (ctl) opts.signal = ctl.signal;
var kill = setTimeout(function () { try { if (ctl) ctl.abort(); } catch (e) { } }, 4000);
fetch(url, opts).then(function (r) {
clearTimeout(kill);
var code = r.status;
try { if (ctl) ctl.abort(); } catch (e) { }
if (done) return; done = true; clearTimeout(guard);
cb((code === 404 || code === 410) ? "missing" : "unreachable");
}).catch(function () {
clearTimeout(kill);
if (done) return; done = true; clearTimeout(guard);
cb("unreachable");
});
} catch (e) {
if (!done) { done = true; clearTimeout(guard); cb("unreachable"); }
}
}
function decide(code) {
if (navigator.onLine === false) { fail("offline"); return; }
var st = curStation();
var url = "";
try { url = audio.getAttribute("src") || ""; } catch (e) { url = ""; }

if (code !== 4 || !isReciter(st) || !url) { fail("unreachable"); return; }
probe(url, function (kind) { fail(kind); });
}
function fail(kind) {
if (S.kind === kind && Date.now() - S.at < 1500) return; 
var t = 0;
try { t = audio.currentTime || 0; } catch (e) { t = 0; }
if (t > 3) S.pos = t;
remember();
S.at = Date.now();
S.samples = S.samples || 0;
if (kind === "unreachable") S.stalls = Math.max(S.stalls, 2); 
paintQuality();
show(kind);
}

audio.addEventListener("pause", function () { S.attemptAt = 0; });
audio.addEventListener("loadstart", function () {
S.playedOnce = false;
S.startedAt = Date.now();
S.firstMs = 0;
S.stalls = 0;
S.altIdx = 0;
if (S.kind && S.kind !== "offline") hide();
});
audio.addEventListener("playing", function () {
if (!S.playedOnce) {
S.playedOnce = true;
S.firstMs = S.startedAt ? Date.now() - S.startedAt : 0;
S.samples++;
}
clearTimeout(verifyTimer);
hide();
paintQuality();
applyResume();

if (S.autoResume) {
S.autoResume = false;
if (!isReciter(curStation())) toast("عاد الاتصال — أكملنا البث");
}
});
audio.addEventListener("waiting", function () {
if (S.playedOnce) { S.stalls++; paintQuality(); }
});
audio.addEventListener("timeupdate", function () {
var st = curStation();
if (!isReciter(st)) return;
var t = 0;
try { t = audio.currentTime || 0; } catch (e) { return; }
if (!(t > 3)) return;
S.pos = t;
if (Date.now() - S.lastSave < 5000) return;
S.lastSave = Date.now();
remember();
});
audio.addEventListener("ended", function () {
clearSaved(itemKey());
S.pos = 0;
hide();
});
audio.addEventListener("error", function () {

setTimeout(function () {
var url = "";
try { url = audio.getAttribute("src") || ""; } catch (e) { url = ""; }
if (!url) return;
if (!audio.paused) return;
var rb = $("retryBtn");
var appGaveUp = !!(rb && rb.classList.contains("show"));
var code = (audio.error && audio.error.code) || 0;
if (!appGaveUp && !code) return; 
decide(code);
}, 80);
});

var wdLast = -1, wdAt = 0;
setInterval(function () {
if (!S.playedOnce) { wdAt = 0; return; }
if (audio.paused || audio.ended) { wdAt = 0; wdLast = -1; return; }
var now = Date.now(), t = -1;
try { t = audio.currentTime; } catch (e) { return; }
if (t !== wdLast) { wdLast = t; wdAt = now; return; }
if (!wdAt) { wdAt = now; return; }
if (now - wdAt > STALL_MS) {
wdAt = 0;

S.reconnectTries = (S.reconnectTries || 0) + 1;
if (S.reconnectTries <= 2 && navigator.onLine !== false) {
try { var u = audio.src; audio.src = u; audio.load(); audio.play().catch(function(){}); } catch (e) {}
return;
}
S.reconnectTries = 0;
fail(navigator.onLine === false ? "offline" : "unreachable");
}
}, 2000);

window.addEventListener("offline", function () {
var url = "";
try { url = audio.getAttribute("src") || ""; } catch (e) { url = ""; }
if (!url) return;
if (!audio.paused) fail("offline");
});
window.addEventListener("online", function () {
paintQuality();
if (S.kind !== "offline") return;

var pos = S.pos;
S.autoResume = true; 
armResume();
S.pos = pos;
hide();
var rb = $("retryBtn");
if (rb) rb.click();
verifySoon();
});

document.addEventListener("visibilitychange", function () {
if (!document.hidden) { wdAt = 0; wdLast = -1; paintQuality(); }
});

var bootTries = 0;
function boot() {
if (!buildUI()) {
if (++bootTries < 20) setTimeout(boot, 300); 
return;
}
paintQuality();
var c = conn();
if (c && c.addEventListener) {
try { c.addEventListener("change", paintQuality); } catch (e) { }
}
}
boot();

window.AR = {
level: function () { return apiLevel() || playLevel(); },
alts: altUrls,
state: function () { return { kind: S.kind, pos: S.pos, pending: S.pending }; },
fail: fail
};
})();

(function () {
var a = document.getElementById("audio");
if (!a) return;
var pill = null, hideTimer = null, resumeTimer = null, waitingSince = 0;
function make() {
if (pill) return pill;
pill = document.createElement("div");
pill.id = "qrLoadPill";
pill.textContent = "جارٍ التحميل…";
pill.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 64px);"
+ "z-index:60;background:rgba(20,26,24,.86);color:#fff;font:600 12.5px/1 Cairo,system-ui,sans-serif;"
+ "padding:8px 14px;border-radius:999px;display:none;pointer-events:none;"
+ "box-shadow:0 6px 18px rgba(0,0,0,.25)";
document.body.appendChild(pill);
return pill;
}
function show() {
var p = make();
clearTimeout(hideTimer);
p.style.display = "block";
}
function hide() {
if (!pill) return;
clearTimeout(hideTimer);
hideTimer = setTimeout(function () { if (pill) pill.style.display = "none"; }, 220);
}
function isLive() {
var s = a.currentSrc || a.getAttribute("src") || "";
return /radiojar|itworkscdn|osina|qurango\.net\/radio|icecast|:7987/i.test(s);
}
a.addEventListener("waiting", function () {
if (a.paused || !isLive()) return;
waitingSince = Date.now();
show();

clearTimeout(resumeTimer);
resumeTimer = setTimeout(function () {
if (a.paused) return;
try { var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
}, 2500);
});
a.addEventListener("playing", function () { clearTimeout(resumeTimer); hide(); });
a.addEventListener("canplay", function () { if (Date.now() - waitingSince > 400) hide(); });
a.addEventListener("pause", function () { clearTimeout(resumeTimer); hide(); });
})();


(function () {
"use strict";

var APP = {
name: "بَصَائِر",
tagline: "بث مباشر، مصحف بالصوت، أذكار، قبلة، ومواقيت الصلاة. صوت فقط، بلا موسيقى.",
dev: "سراج سيد",
mail: "seragsayed29@gmail.com",
url: "https://seragsayed.github.io/quran-radio/"
};
var SCREENS = [
{ id: "about", t: "حول التطبيق", d: "الإصدار والمطوّر والمصادر والتراخيص", ic: "info" },
{ id: "sources", t: "مصادر المحتوى", d: "المصحف والتفسير والتلاوات والأحاديث والفتاوى", ic: "info" },
{ id: "privacy", t: "سياسة الخصوصية", d: "ما يُخزَّن على جهازك وما لا يُخزَّن", ic: "shield" },
{ id: "faq", t: "الأسئلة الشائعة", d: "8 أسئلة من داخل التطبيق", ic: "help" },
{ id: "how", t: "كيف تستخدم التطبيق", d: "5 خطوات من أول تشغيل", ic: "steps" },
{ id: "report", t: "الإبلاغ والمقترحات", d: "بلّغ عن مشكلة أو اقترح ميزة", ic: "flag" },
{ id: "share", t: "شارك التطبيق", d: "رابط مباشر يفتح على أي جهاز", ic: "share" }
];
var ICONS = {
info: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 11v5', 'M12 8h.01'],
shield: ['M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Z', 'M9.2 12.2l2 2 3.6-3.8'],
help: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M9.6 9.4a2.5 2.5 0 1 1 3.7 2.3c-.7.4-1.3 1-1.3 1.8v.3', 'M12 17h.01'],
steps: ['M4 6h.01', 'M4 12h.01', 'M4 18h.01', 'M8 6h12', 'M8 12h12', 'M8 18h12'],
flag: ['M6 21V4', 'M6 4h9l-1.4 3.5L15 11H6'],
bulb: ['M9 18h6', 'M10 21h4', 'M12 3a6 6 0 0 0-3.5 10.9c.5.4.8 1 .8 1.6V16h5.4v-.5c0-.6.3-1.2.8-1.6A6 6 0 0 0 12 3Z'],
refresh: ['M20.5 12a8.5 8.5 0 1 1-2.5-6', 'M20.5 4v5.5H15'],
share: ['M12 15V4', 'M8.5 7.5 12 4l3.5 3.5', 'M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6']
};

function $(id) { return document.getElementById(id); }
function mk(tag, cls, text) {
var e = document.createElement(tag);
if (cls) e.className = cls;
if (text != null) e.textContent = text;
return e;
}
function svg(name, cls) {
var ns = "http://www.w3.org/2000/svg";
var s = document.createElementNS(ns, "svg");
s.setAttribute("viewBox", "0 0 24 24");
s.setAttribute("aria-hidden", "true");
if (cls) s.setAttribute("class", cls);
(ICONS[name] || []).forEach(function (d) {
var p = document.createElementNS(ns, "path");
p.setAttribute("d", d);
s.appendChild(p);
});
return s;
}
function chevron(cls) {
var ns = "http://www.w3.org/2000/svg";
var s = document.createElementNS(ns, "svg");
s.setAttribute("viewBox", "0 0 24 24");
s.setAttribute("aria-hidden", "true");
var p = document.createElementNS(ns, "path");
p.setAttribute("d", "M15 5l-7 7 7 7");
s.appendChild(p);
if (cls) s.setAttribute("class", cls);
return s;
}
var VER = { build: null, asked: false, wait: [] };
function appBuild() {
var ss = document.getElementsByTagName("script");
for (var i = 0; i < ss.length; i++) {
var m = String(ss[i].getAttribute("src") || "").match(/app\.js\?v=(\d+)/);
if (m) return m[1];
}
return "-";
}
function version() {

try { if (window.QR_BUILD) return String(window.QR_BUILD); } catch (e0) { }
try {
var qv = window.QR_VERSION;
if (qv !== undefined && qv !== null && String(qv) !== "") return String(qv);
} catch (e) { }
return VER.build || appBuild();
}

function resolveBuild(cb) {
if (cb) VER.wait.push(cb);
if (window.QR_VERSION !== undefined && window.QR_VERSION !== null) { flush(); return; }
if (VER.asked) return;
VER.asked = true;
var done = false;
function fin(v) {
if (done) return;
done = true;
if (v) VER.build = v;
flush();
}
setTimeout(function () { fin(null); }, 8000);
try {
fetch("./version.json?t=" + Date.now(), { cache: "no-store" })
.then(function (r) { return r.ok ? r.json() : null; })
.then(function (j) { if (j && j.build) { fin(String(j.build)); return; } throw new Error("no build"); })
.catch(function () {
fetch("./sw.js?t=" + Date.now(), { cache: "no-store" })
.then(function (r) { return r.ok ? r.text() : ""; })
.then(function (t) { var m = String(t).match(/quran-radio-v(\d+)/); fin(m ? m[1] : null); })
.catch(function () { fin(null); });
});
} catch (e) { fin(null); }
}
function flush() {
var v = "v" + version();
var changed = (v !== VER.shown);
VER.shown = v;
var all = document.querySelectorAll(".qab-ver, .qab-vertag");
for (var i = 0; i < all.length; i++) all[i].textContent = v;
var kv = document.querySelector("#qhelp .qab-kv b.ltr");
if (kv) kv.textContent = v;
var sm = document.querySelector("#qabEntry .smeta");
if (sm) sm.textContent = v;
var w = VER.wait; VER.wait = [];
for (var j = 0; j < w.length; j++) { try { w[j](v); } catch (e) { } }

if (changed && opened) { try { show(cur); } catch (e) { } }
}
function appUrl() {
try {
if (/^https?:/.test(location.protocol)) {
return location.origin + location.pathname.replace(/index\.html?$/i, "");
}
} catch (e) { }
return APP.url;
}
function deviceLine() {
var ua = navigator.userAgent || "";
var os = /iPhone/.test(ua) ? "iPhone" :
/iPad/.test(ua) ? "iPad" :
/Android/.test(ua) ? "Android" :
/Macintosh/.test(ua) ? "Mac" :
/Windows/.test(ua) ? "Windows" : "جهاز آخر";
var inst = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone;
var w = Math.round(window.innerWidth || 0), h = Math.round(window.innerHeight || 0);
return os + " · " + (inst ? "مثبّت" : "من المتصفح") + " · " + w + "×" + h;
}
var VIEW_NAMES = {
home: "الرئيسية", quran: "المصحف", radio: "الإذاعة", reciters: "رواد الإذاعة",
reciter: "صفحة قارئ", stories: "قصص الأنبياء", favorites: "المفضلة", more: "المزيد",
settings: "الإعدادات", search: "البحث", adhkar: "الأذكار", qibla: "القبلة"
};
function screenLine() {
var v = document.querySelector(".view.active");
if (!v) return "-";
var id = String(v.id || "").replace(/^view-/, "");
return VIEW_NAMES[id] || id || "-";
}
function stamp() {
var d = new Date();
function p(n) { return (n < 10 ? "0" : "") + n; }
return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) +
" " + p(d.getHours()) + ":" + p(d.getMinutes());
}
function toast(msg) {
if (window.QR && typeof window.QR.toast === "function") { window.QR.toast(msg); return; }
var t = $("qabToast");
if (!t) {
t = mk("div", "qab-toast");
t.id = "qabToast";
(root || document.body).appendChild(t);
}
t.textContent = msg;
t.classList.add("on");
clearTimeout(toast._t);
toast._t = setTimeout(function () { t.classList.remove("on"); }, 2400);
}
function copyText(txt, okMsg) {
function fallback() {
var ta = mk("textarea");
ta.value = txt;
ta.setAttribute("readonly", "");
ta.style.position = "fixed";
ta.style.top = "-1000px";
ta.style.opacity = "0";
document.body.appendChild(ta);
ta.select();
var ok = false;
try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
document.body.removeChild(ta);
toast(ok ? okMsg : "النسخ غير متاح. حدِّد النص وانسخه يدويًا");
}
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(txt).then(function () { toast(okMsg); }, fallback);
} else fallback();
}

var root = null, bodyEl = null, titleEl = null, backBtn = null;
var cur = "hub", opened = false, lastFocus = null;
function build() {
if (root) return;
root = mk("div", "qab");
root.id = "qhelp";
root.setAttribute("role", "dialog");
root.setAttribute("aria-modal", "true");
root.setAttribute("aria-label", "المساعدة والدعم");
root.setAttribute("tabindex", "-1");
var top = mk("div", "qab-top");
backBtn = mk("button", "qab-back");
backBtn.type = "button";
backBtn.setAttribute("aria-label", "رجوع");
var bns = "http://www.w3.org/2000/svg";
var bsvg = document.createElementNS(bns, "svg");
bsvg.setAttribute("viewBox", "0 0 24 24");
bsvg.setAttribute("aria-hidden", "true");
var bp = document.createElementNS(bns, "path");
bp.setAttribute("d", "M9 5l7 7-7 7");
bsvg.appendChild(bp);
backBtn.appendChild(bsvg);
backBtn.addEventListener("click", stepBack);
titleEl = mk("div", "qab-title", "المساعدة والدعم");
var ver = mk("div", "qab-ver", "v" + version());
top.appendChild(backBtn);
top.appendChild(titleEl);
top.appendChild(ver);
bodyEl = mk("div", "qab-body");
root.appendChild(top);
root.appendChild(bodyEl);
document.body.appendChild(root);
root.addEventListener("click", function (e) {
if (e.target === root) stepBack();
});
}

function card() {
var c = mk("div", "qab-card");
return c;
}
function head(title, meta, metaClass) {
var h = mk("div", "qab-head");
h.appendChild(mk("div", "qab-h", title));
if (meta) h.appendChild(mk("div", "qab-meta" + (metaClass ? " " + metaClass : ""), meta));
return h;
}
function para(html) {
var p = mk("div", "qab-p");
p.innerHTML = html;
return p;
}
function note(text) { return mk("div", "qab-note", text); }
function kv(label, value, ltr) {
var r = mk("div", "qab-kv");
r.appendChild(mk("span", null, label));
r.appendChild(mk("b", ltr ? "ltr" : null, value));
return r;
}
function srcRow(title, sub, link) {
var r = mk("div", "qab-src");
r.appendChild(mk("b", null, title));
r.appendChild(mk("span", null, sub));
if (link) {
var a = mk("a", null, link.replace(/^https?:\/\//, "").replace(/\/$/, ""));
a.href = link;
a.target = "_blank";
a.rel = "noopener";
r.appendChild(a);
}
return r;
}
function unRow(text) { return mk("div", "qab-un", text); }
function faqRow(q, a) {
var d = mk("details", "qab-faq");
var s = mk("summary");
s.appendChild(mk("span", null, q));
s.appendChild(chevron("qab-cv"));
d.appendChild(s);
var p = mk("p", "qab-a");
p.innerHTML = a;
d.appendChild(p);
return d;
}
function stepRow(n, title, text) {
var r = mk("div", "qab-step");
r.appendChild(mk("div", "qab-num", String(n)));
var tx = mk("div", "qab-steptx");
tx.appendChild(mk("b", null, title));
tx.appendChild(mk("span", null, text));
r.appendChild(tx);
return r;
}
function button(label, opts) {
opts = opts || {};
var b = mk("button", "qab-btn" + (opts.pri ? " pri" : ""), label);
b.type = "button";
if (opts.icon) b.insertBefore(svg(opts.icon), b.firstChild);
if (opts.onClick) b.addEventListener("click", opts.onClick);
return b;
}

function pageHub() {
var out = [];
var c = card();
c.appendChild(head("بَصَائِر", "v" + version(), "qab-vertag"));
c.appendChild(para("كل ما يخص التطبيق ومصادره، وما يُخزَّن على جهازك، وكيف تبلّغ أو تقترح."));
var rows = mk("div", "qab-rows");
SCREENS.forEach(function (s) {
var b = mk("button", "qab-row");
b.type = "button";
var ic = mk("div", "qab-ico");
ic.appendChild(svg(s.ic));
var tx = mk("div", "qab-rowtx");
tx.appendChild(mk("b", null, s.t));
tx.appendChild(mk("span", null, s.d));
b.appendChild(ic);
b.appendChild(tx);
b.appendChild(chevron("qab-cv"));
b.addEventListener("click", function () { show(s.id); });
rows.appendChild(b);
});
c.appendChild(rows);
out.push(c);
var foot = card();
foot.appendChild(para("التطبيق ويب يعمل من المتصفح أو مثبَّتًا على الشاشة الرئيسية. لا يوجد حساب، ولا خادم يستقبل بياناتك."));
out.push(foot);
return out;
}
function pageAbout() {
var out = [];
var top = card();
var app = mk("div", "qab-app");
var img = mk("img");
img.src = "./icon-192.png";
img.alt = "";
img.width = 56;
img.height = 56;
var tx = mk("div", "qab-apptx");
tx.appendChild(mk("b", null, APP.name));
tx.appendChild(mk("span", null, APP.tagline));
app.appendChild(img);
app.appendChild(tx);
top.appendChild(app);
top.appendChild(kv("الإصدار", "v" + version(), true));
top.appendChild(kv("المطوّر", APP.dev));
top.appendChild(kv("النوع", "تطبيق ويب (PWA)"));
var upBtn = button("راجع التحديثات", {
icon: "refresh",
onClick: function () { checkUpdates(upBtn, upMsg); }
});
upBtn.classList.add("qab-btn-flat");
var upMsg = mk("div", "qab-note", "التطبيق يتحدّث تلقائيًا عند فتحه. وهذا الزر يسأل الخادم إن كان هناك بناء أحدث من الذي يعمل عندك.");
top.appendChild(upBtn);
top.appendChild(upMsg);
out.push(top);
var src = card();
src.appendChild(head("المصادر", "من المستودع"));
src.appendChild(para("هذه هي المصادر التي يستخدمها التطبيق فعلًا، مأخوذة من ملفات المشروع نفسه."));
[
["النص القرآني", "مشروع تنزيل (Tanzil)، النص العثماني إصدار 1.1، منقول حرفيًا دون تعديل.", "https://tanzil.net/"],
["التفسير", "التفسير الميسر من Quran.com (معرّف 16).", "https://quran.com"],
["الترجمة الإنجليزية", "Saheeh International عن طريق alquran.cloud.", "https://alquran.cloud"],
["التلاوات", "mp3quran.net، خادمات cdn.mp3quran.net.", "https://mp3quran.net"],
["صوت الآيات", "cdn.islamic.network، تلاوة آية آية.", "https://islamic.network"],
["الأذكار والأدعية", "حصن المسلم، hisnmuslim.com.", "https://www.hisnmuslim.com"],
["أسماء الله الحسنى", "حديث الترمذي 3507 عبر sunnah.com؛ الشرح مختصر داخل التطبيق.", "https://sunnah.com/tirmidhi:3507"],
["مواقيت الصلاة", "واجهة Aladhan (aladhan.com)، بحسب طريقة الحساب التي تختارها.", "https://aladhan.com"],
["حدود صفحات المصحف ومواضع السجدة", "من واجهة alquran.cloud: خريطة الصفحات ومواضع السجدة.", "https://alquran.cloud"],
["خطوط صفحات المصحف", "خطوط QCF4 Hafs، ملفات woff2 داخل التطبيق.", ""],
["البث المباشر", "روابط بث من Radiojar، ITWorks، Osina، Qurango.", ""],
["رادار التلاوة", "نموذج تسميع صوتي على Hugging Face، يعمل عبر Transformers.js داخل المتصفح.", "https://huggingface.co/nael239/tasme3-whisper-base-ar-quran-web"],
["الخطوط", "خط Cairo لمحمد جابر، وخط Amiri Quran لخالد حسني، مستضافان مع التطبيق.", ""],
["نبذة القرّاء", "ملخّص من مقالات ويكيبيديا العربية.", ""]
].forEach(function (r) {
src.appendChild(srcRow(r[0], r[1], r[2] || null));
});
out.push(src);
var lic = card();
lic.appendChild(head("التراخيص"));
lic.appendChild(kv("النص القرآني", "CC BY 3.0"));
lic.appendChild(kv("الخطوط", "SIL OFL 1.1"));
lic.appendChild(kv("كود التطبيق", "لا يوجد ملف ترخيص في المستودع"));
var la = mk("a", null, "tanzil.net/docs/text_license");
la.href = "https://tanzil.net/docs/text_license";
la.target = "_blank";
la.rel = "noopener";
lic.appendChild(la);
lic.appendChild(note("تقتضي رخصة النص ذكر المصدر، وهو مذكور هنا وفي إعدادات التطبيق. وتُستخدم بقية المصادر كما نشرها أصحابها، والترخيص التفصيلي لكل واحدة غير موثّق في المستودع."));
lic.appendChild(mk("div", "qab-h qab-sub", "غير موثّق في المستودع"));
lic.appendChild(unRow("صور القرّاء: المصدر غير مكتوب في المشروع."));
lic.appendChild(unRow("الصوت في قصص الأنبياء: مصدره غير مكتوب في المشروع."));
lic.appendChild(unRow("ترخيص خطوط QCF: غير مكتوب في المشروع."));
out.push(lic);
var thx = card();
thx.appendChild(head("شكر"));
[
"مشروع تنزيل: النص القرآني.",
"مجمع الملك فهد لطباعة المصحف الشريف: التفسير الميسر.",
"Quran.com: واجهة التفسير.",
"alquran.cloud: الترجمة وخريطة الصفحات.",
"mp3quran: التلاوات.",
"islamic.network: صوت الآيات.",
"Aladhan: مواقيت الصلاة.",
"حصن المسلم: الأذكار والأدعية.",
"صاحب نموذج التسميع على Hugging Face.",
"وكل من شارك في نشر النص والتفسير."
].forEach(function (t) { thx.appendChild(unRow(t)); });
thx.appendChild(note("وإن وجدت خطأً في أي شيء، فأبلغ عنه من «الإبلاغ والمقترحات»، فالتصحيح أهم من أي شيء."));
out.push(thx);
return out;
}
function checkUpdates(btn, msg) {
if (btn.dataset.busy === "1") return;
btn.dataset.busy = "1";
msg.textContent = "جارٍ الفحص…";
var running = appBuild();
function finish(state, serverV) {
btn.dataset.busy = "";
if (state === "waiting") {
msg.innerHTML = "يوجد تحديث جاهز على جهازك. أغلق التطبيق وافتحه مرة أخرى ليعمل.";
addReload(msg);
return;
}
if (state === "error") {
msg.textContent = "تعذّر التأكد من الخادم الآن. أعد المحاولة وأنت متصل بالإنترنت.";
return;
}
var a = parseInt(serverV, 10), b = parseInt(running, 10);
if (!isNaN(a) && !isNaN(b) && a > b) {
msg.innerHTML = "يوجد بناء أحدث على الخادم. أغلق التطبيق وافتحه مرة أخرى، أو اضغط «حدِّث الآن».";
addReload(msg);
} else {
msg.innerHTML = "أنت على آخر بناء. لا يوجد أحدث من ذلك على الخادم.";
}
}
function addReload(host) {
if (host.querySelector(".qab-btn")) return;
host.appendChild(button("حدِّث الآن", {
pri: true,
onClick: function () { try { location.reload(); } catch (e) { } }
}));
}
function askServer() {
var done = false;
function fin(v) { if (!done) { done = true; finish(v ? "ok" : "error", v); } }
setTimeout(function () { fin(null); }, 8000);
try {
fetch("./index.html?t=" + Date.now(), { cache: "no-store" })
.then(function (r) { return r.ok ? r.text() : ""; })
.then(function (t) {
var m = String(t).match(/app\.js\?v=(\d+)/);
fin(m ? m[1] : null);
}).catch(function () { fin(null); });
} catch (e) { fin(null); }
}
try {
if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
navigator.serviceWorker.getRegistration().then(function (reg) {
if (reg && (reg.waiting || reg.installing)) { finish("waiting"); return; }
if (reg && reg.update) { reg.update().then(askServer, askServer); return; }
askServer();
}, askServer);
} else askServer();
} catch (e) { askServer(); }
}

function pageSources() {
var out = [];
var c = card();
c.appendChild(head("مصادر المحتوى", "٧ مصادر"));
[
["نص المصحف", "المصحف العثماني كما هو منشور على quran.com — النص من إصدار مجمع الملك فهد لطباعة المصحف الشريف."],
["صور صفحات المصحف", "صور صفحات مصحف المدينة النبوية (طبعة ١٤٤١هـ) الصادرة عن مجمع الملك فهد لطباعة المصحف الشريف."],
["التفسير", "«التفسير الميسر» الصادر عن مجمع الملك فهد لطباعة المصحف الشريف."],
["التلاوات", "ملفات التلاوات المنشورة على mp3quran."],
["صوت الآيات", "أرشيف الصوت في islamic.network."],
["المواقيت", "حساب المواقيت عبر واجهة aladhan، وطريقة الحساب المختارة لكل محافظة."],
["الأحاديث والفتاوى", "الدرر السنية (dorar.net) وموقع الشيخ ابن باز (binbaz.org.sa)، منقولة بنصّها مع رابط المصدر."]
].forEach(function (r) {
var row = mk("div", "qab-src");
row.appendChild(mk("b", null, r[0]));
row.appendChild(mk("span", null, r[1]));
c.appendChild(row);
});
c.appendChild(note("قصص الأنبياء: الآيات منقولة حرفيًا من نص المصحف، والتفسير من «التفسير الميسر»، ولا يوجد في القصص أي تفصيل خارج القرآن والتفسير، ولا أي تصوير للأنبياء."));
out.push(c);
var lic = card();
lic.appendChild(head("التراخيص"));
lic.appendChild(para("نص المصحف المستخدم هنا هو نص مجمع الملك فهد كما ينشره quran.com، ويُستخدم دون تعديل. صور المصحف والتفسير الميسر من إصدارات المجمع. التلاوات تُبَثّ من مصادرها المعلنة (mp3quran). الأحاديث والفتاوى تُنسب لأصحابها مع رابط كل نص."));
lic.appendChild(note("إذا رأيت نصًا منسوبًا لمصدره خطأً، أبلغنا من «أبلغ عن مشكلة» وسيُصحَّح."));
out.push(lic);
return out;
}
function pagePrivacy() {
var out = [];
var lead = card();
lead.appendChild(head("الخصوصية في سطرين"));
lead.appendChild(para("التطبيق <b>لا يوجد فيه حساب</b>، ولا خادم يستقبل بياناتك، ولا تتبّع. كل شيء يُحفظ على جهازك أنت فقط."));
out.push(lead);
var mine = card();
mine.appendChild(head("ما يُخزَّن على جهازك"));
[
"الإعدادات والمظهر وطريقة حساب المواقيت",
"آخر موضع قراءة في المصحف",
"المفضلة والعلامات والملاحظات",
"إحصائيات القراءة والورد اليومي وسجل الأذكار",
"المسبحة وآخر خمس آيات",
"وضع الأطفال والرقم السري الخاص به",
"التنبيهات والمواقيت المحفوظة",
"التلاوات التي نزّلتها وذاكرة التخزين دون اتصال"
].forEach(function (t) { mine.appendChild(unRow(t)); });
mine.appendChild(note("كل ذلك في تخزين المتصفح على جهازك، ولا يخرج منه إلى أي مكان."));
out.push(mine);
var none = card();
none.appendChild(head("ما ليس موجودًا"));
[
"لا يوجد حساب ولا تسجيل دخول",
"لا يوجد خادم يستقبل بياناتك أو يخزّنها",
"لا توجد أدوات تحليل ولا تتبّع ولا إعلانات",
"لا يضع التطبيق أي كوكيز"
].forEach(function (t) { none.appendChild(unRow(t)); });
out.push(none);
var net = card();
net.appendChild(head("ما يخرج من الجهاز"));
net.appendChild(para("لكي يعمل الصوت والمواقيت، التطبيق يطلب بيانات من خوادم المصادر: التلاوات (mp3quran)، صوت الآيات (islamic.network)، المواقيت (aladhan)، حلقات المسابقة (يوتيوب)، ونموذج الرادار أول مرة (Hugging Face، jsDelivr). هذه الخوادم ترى عنوان IP كأي موقع على الإنترنت."));
out.push(net);
var del = card();
del.appendChild(head("حذف البيانات"));
del.appendChild(para("حذف بيانات المتصفح يمسح كل شيء. وفي الإعدادات ← البيانات فيه <b>«تصفير كل البيانات والإعدادات»</b>. ولو التطبيق مثبّت على الشاشة الرئيسية، مسح بياناته من إعدادات النظام يمسح كل شيء أيضًا."));
del.appendChild(note("آخر تحديث للصفحة: 27 ديسمبر 2026. هذه الصفحة نص ثابت داخل التطبيق، ولا يُحمَّل أي جزء منها من خادم."));
out.push(del);
return out;
}
function pageFaq() {
var out = [];
var c = card();
c.appendChild(head("الأسئلة الشائعة", "8 أسئلة"));
[
["لماذا ينزّل «رادار التلاوة» نموذجًا كبيرًا في المرة الأولى؟",
"النموذج يعمل <b>داخل جهازك</b>، لا يوجد خادم يستمع إلى البث. حجمه حوالي 106 ميجا وينزل أول مرة فقط، ويُحفظ في ذاكرة المتصفح المؤقتة، فلا ينزل مرة أخرى إلا إذا مسحت تلك الذاكرة. لذلك الأفضل تنزيله وأنت على شبكة واي فاي."],
["لماذا الإشعارات على الآيفون محدودة؟",
"متصفح الآيفون لا يرسل إشعارات إطلاقًا. يجب إضافة التطبيق إلى الشاشة الرئيسية وفتحه من الأيقونة، وعندها فقط (iOS 16.4 فما فوق) تصبح الإشعارات متاحة. والتنبيه قبل الأذان يعمل والتطبيق مفتوح، أمامك أو في الخلفية، لكن لو التطبيق مقفول تمامًا مفيش تنبيه: الويب لا يوقظ نفسه."],
["كيف أضيفه إلى الشاشة الرئيسية؟",
"آيفون: زر المشاركة ← «إضافة إلى الشاشة الرئيسية». أندرويد أو كروم: قائمة المتصفح ← «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». بعد ذلك يفتح بملء الشاشة مثل أي تطبيق، وتعمل الإشعارات."],
["لماذا القبلة مكتوب عليها «تقديري»؟",
"إذا رفضت إذن الموقع، يحسب التطبيق الاتجاه من المدينة المختارة في المواقيت، ويعلّم أنه تقديري. وإذا قُبل الإذن، يُحسب الاتجاه من موقعك الحقيقي. وفي الحالتين يُقاس الاتجاه ببوصلة الهاتف، وتتأثر بالمعادن والشواحن المحيطة بك."],
["كيف يعمل التطبيق دون اتصال؟ وهل يحتاج التفسير إلى اتصال؟",
"المصحف والأذكار والأسماء والقصص والملفات الأساسية كلها داخل التطبيق، وتُحفظ في ذاكرة المتصفح المؤقتة أول مرة تفتحه. البث المباشر والتلاوات والمواقيت الجديدة تحتاج اتصالًا بالإنترنت. والتفسير ملفه ينزل أول مرة تفتحه وأنت متصل، وبعدها يُحفظ. إذا ظهرت رسالة أنه يحتاج اتصالًا، افتحه مرة أخرى عند وجود اتصال."],
["لماذا يتوقف البث عند تشغيل تلاوة؟",
"يشغّل التطبيق مصدر صوت واحد في الوقت نفسه: إذا كان البث يعمل وبدأت تلاوة، توقف البث، والعكس. وهذا مقصود حتى لا تتراكب الأصوات."],
["لماذا تتغير جودة الصوت؟",
"«وضع توفير البيانات» في الإعدادات يجعل صوت الآيات بجودة 64 بدل 128، لتوفير باقة الإنترنت. وإن كانت مساحتك تسمح، فأغلقه لتعود الجودة الأعلى."],
["لماذا تفتح حلقات المسابقة في يوتيوب؟",
"مسابقة دولة التلاوة لا مصدر صوتي رسمي لها، فتعمل الحلقات من يوتيوب (يوتيوب) داخل التطبيق. وهذا يحتاج اتصالًا."]
].forEach(function (q) { c.appendChild(faqRow(q[0], q[1])); });
out.push(c);
return out;
}
function pageHow() {
var out = [];
var c = card();
c.appendChild(head("من أول تشغيل"));
c.appendChild(stepRow(1, "شغّل البث", "من الرئيسية اضغط تشغيل، أو افتح «رواد الإذاعة» واختر قارئًا وابدأ من أي سورة."));
c.appendChild(stepRow(2, "اقرأ المصحف", "«أكمل من حيث توقفت» يعيدك إلى آخر صفحة، وتُحفظ العلامات والملاحظات تلقائيًا."));
c.appendChild(stepRow(3, "ظبّط المواقيت", "من الإعدادات اختر مدينتك وطريقة الحساب، وفعّل «التنبيه قبل الأذان» واختر المدة قبله بالدقائق."));
c.appendChild(stepRow(4, "تابع وردك", "من «الإحصائيات» ترى صفحات اليوم والآيات والأيام المتتابعة ووردك اليومي."));
c.appendChild(stepRow(5, "ثبّته على الشاشة الرئيسية", "زر المشاركة ← إضافة إلى الشاشة الرئيسية، لكي يفتح بملء الشاشة وتعمل الإشعارات."));
out.push(c);
var tip = card();
tip.appendChild(head("تفاصيل صغيرة تُحدث فرقًا"));
tip.appendChild(unRow("إذا كان المفتاح الجانبي على الصامت، يُكتم صوت الويب على الآيفون، وهذا من النظام لا من التطبيق."));
tip.appendChild(unRow("يستمر الصوت والشاشة مغلقة ما دام البث يعمل؛ وإذا أوقف النظام الصفحة توقف الصوت، ويعود بمجرد فتح التطبيق مرة أخرى."));
tip.appendChild(unRow("يبحث البحث في السور والآيات والقرّاء والأذكار والقصص."));
out.push(tip);
return out;
}
function reportText(kind) {
var isBug = kind === "bug";
var lines = [
(isBug ? "بلاغ عن مشكلة" : "اقتراح ميزة") + ": " + APP.name,
"الإصدار: v" + version(),
"الجهاز: " + deviceLine(),
"الصفحة: " + screenLine(),
"التاريخ: " + stamp(),
""
];
if (isBug) {
lines.push("ما الذي حدث:", "", "", "ما الذي كنت تتوقعه:", "", "");
} else {
lines.push("الفكرة:", "", "", "ما الذي تحلّه أو تسهّله:", "", "");
}
return lines.join("\n");
}
function pageReport() {
var out = [];
var c = card();
c.appendChild(head("لا يوجد خادم"));
c.appendChild(para("التطبيق لا يوجد فيه خادم يستقبل بلاغات. الزر يفتح تطبيق البريد على جهازك والرسالة جاهزة، <b>أنت من يرسل</b>، ولا يُرسل شيء وحده."));
var pre = mk("pre", "qab-pre");
var kind = "bug";
function paint() { pre.textContent = reportText(kind); }
paint();
c.appendChild(pre);
out.push(c);
var acts = card();
acts.appendChild(head("اختر النوع"));
acts.appendChild(button("بلّغ عن مشكلة", {
pri: true, icon: "flag",
onClick: function () {
kind = "bug"; paint();
var body = reportText("bug");
location.href = "mailto:" + APP.mail +
"?subject=" + encodeURIComponent("بلاغ عن مشكلة: " + APP.name + " v" + version()) +
"&body=" + encodeURIComponent(body);
}
}));
acts.appendChild(button("اقترح ميزة", {
icon: "bulb",
onClick: function () {
kind = "idea"; paint();
var body = reportText("idea");
location.href = "mailto:" + APP.mail +
"?subject=" + encodeURIComponent("اقتراح ميزة: " + APP.name + " v" + version()) +
"&body=" + encodeURIComponent(body);
}
}));
acts.appendChild(button("انسخ البلاغ", {
icon: "share",
onClick: function () { copyText(reportText(kind), "تم نسخ البلاغ، أرسله إلى " + APP.mail); }
}));
acts.appendChild(note("إذا لم يكن على الجهاز تطبيق بريد، فاستخدم «انسخ البلاغ» وأرسله من أي مكان على " + APP.mail + ". بيانات الجهاز المذكورة في البلاغ تُرسل معه لنتمكن من إعادة إنتاج المشكلة. ولا يُرسل شيء دون أن تضغط."));
out.push(acts);
return out;
}
function pageShare() {
var out = [];
var c = card();
c.appendChild(head("رابط التطبيق"));
var url = appUrl();
var box = mk("pre", "qab-pre");
box.textContent = url;
c.appendChild(box);
c.appendChild(button("شارك التطبيق", {
pri: true, icon: "share",
onClick: function () {
var data = { title: APP.name, text: APP.tagline, url: url };
if (navigator.share) {
navigator.share(data).catch(function () { });
return;
}
copyText(url, "المتصفح لا يدعم المشاركة، وتم نسخ الرابط");
}
}));
c.appendChild(button("انسخ الرابط", {
onClick: function () { copyText(url, "تم نسخ الرابط"); }
}));
c.appendChild(note("إذا كان المتصفح لا يدعم المشاركة الأصلية، فزر «شارك» ينسخ الرابط وينبهك، وترسله بنفسك."));
out.push(c);
var why = card();
why.appendChild(head("لماذا تشاركه"));
why.appendChild(para("يعمل التطبيق من المتصفح على أي جهاز، ويتحول إلى تطبيق على الشاشة الرئيسية في خطوتين. ومن يفتح الرابط لا يحتاج حسابًا ولا تنزيلًا من متجر."));
out.push(why);
return out;
}
var PAGES = { about: pageAbout, sources: pageSources, privacy: pagePrivacy, faq: pageFaq, how: pageHow, report: pageReport, share: pageShare };
function show(id) {
build();
if (id === "hub" || !PAGES[id]) {
cur = "hub";
titleEl.textContent = "المساعدة والدعم";
bodyEl.innerHTML = "";
var inHub = mk("div", "qab-in");
pageHub().forEach(function (n) { inHub.appendChild(n); });
bodyEl.appendChild(inHub);
} else {
cur = id;
var meta = null;
for (var i = 0; i < SCREENS.length; i++) if (SCREENS[i].id === id) meta = SCREENS[i];
titleEl.textContent = meta ? meta.t : "المساعدة والدعم";
bodyEl.innerHTML = "";
var inX = mk("div", "qab-in");
PAGES[id]().forEach(function (n) { inX.appendChild(n); });
bodyEl.appendChild(inX);
}
bodyEl.scrollTop = 0;
if (opened) { try { history.replaceState(history.state, "", "#qhelp/" + cur); } catch (e) { } }
}
function openPanel(id) {
build();
show(id || "hub");
root.classList.add("on");
document.documentElement.classList.add("qab-lock");
opened = true;
try { history.pushState({ qab: 1 }, "", "#qhelp/" + cur); } catch (e) { }
lastFocus = document.activeElement;
try { root.focus({ preventScroll: true }); } catch (e) { }
}
function hidePanel() {
if (!opened) return;
opened = false;
root.classList.remove("on");
document.documentElement.classList.remove("qab-lock");
try {
if (/^#qhelp/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
} catch (e) { }
if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) { } }
}
function stepBack() {
if (cur !== "hub") { show("hub"); return; }
if (history.state && history.state.qab) { history.back(); return; }
hidePanel();
}

function injectEntries() {

var settings = $("view-settings");
if (settings && !$("qabEntry")) {
var c = mk("div", "card");
c.id = "qabEntry";
c.setAttribute("data-sh-sec", "about");
var h = mk("div", "shead");
h.appendChild(mk("div", "stitle", "المساعدة والدعم"));
h.appendChild(mk("div", "smeta", "v" + version()));
c.appendChild(h);
var b = mk("button", "btn", "افتح الصفحة");
b.type = "button";
b.addEventListener("click", function () { openPanel("hub"); });
c.appendChild(b);
c.appendChild(mk("div", "noterow", "المصادر والتراخيص، الخصوصية، الأسئلة الشائعة، الإبلاغ عن مشكلة، والمشاركة."));
var f = settings.querySelector("footer");
if (f) settings.insertBefore(c, f); else settings.appendChild(c);
}

var list = document.querySelector("#view-more .morelist");
if (list && !$("qabMoreRow")) {
var row = mk("button");
row.id = "qabMoreRow";
row.setAttribute("data-qab", "1");
row.textContent = "المساعدة والدعم";
var ch = mk("span", "chev qab-cv");
ch.appendChild(chevron());
row.appendChild(ch);
row.addEventListener("click", function () { openPanel("hub"); });

var anchor = list.querySelector('button[data-view="settings"]');
if (anchor && anchor.parentNode === list && anchor.nextSibling) {
list.insertBefore(row, anchor.nextSibling);
} else if (anchor && anchor.parentNode === list) {
list.appendChild(row);
} else {
list.appendChild(row);
}
}
}

function boot() {
injectEntries();
resolveBuild();
document.addEventListener("keydown", function (e) {
if (!opened) return;
if (e.key === "Escape") { e.preventDefault(); stepBack(); }
});
window.addEventListener("popstate", function () {
if (opened) hidePanel();
});

var nav = document.querySelector(".nav");
if (nav) nav.addEventListener("click", function () { if (opened) hidePanel(); }, true);

function fromHash() {
var h = String(location.hash || "").replace(/^#/, "");
if (h.indexOf("qhelp") !== 0) return;
var parts = h.split("/");
openPanel(parts[1] && PAGES[parts[1]] ? parts[1] : "hub");
}
fromHash();
}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", boot);
} else {
boot();
}
})();


(function () {
"use strict";

var VERSION = "328"; 

var vReady = null;
function loadVersion() {
if (vReady) return vReady;

var bust = "version.json?t=" + Date.now();
vReady = fetch(bust, { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
var b = j && (j.build || j.version || j.v);
if (!b) b = window.QR_BUILD;
if (!b) return;
VERSION = String(b);
window.QR_VERSION = VERSION;
if (window.WN) window.WN.version = VERSION;

syncAllVersionLabels();
[400, 1500, 3000].forEach(function (ms) { setTimeout(syncAllVersionLabels, ms); });
}).catch(function () { });
return vReady;
}
var RELEASED = "2026-12-26"; 

window.QR_VERSION = VERSION;

var NEW = {
big: true,
items: [
"شارات إنجازات موحّدة: 12 شارة في 3 مجموعات، دون أي شارة مكرّرة.",
"أصبح التطبيق أخف: تحميل تدريجي للصور وWebP، وتفتح الصفحات أسرع.",
"المسابقة التفاعلية وقوائم التشغيل: جاوب وأكمل من حيث ما وقفت.",
"سيرة النبي ﷺ ودروس التجويد أصبحت في «المزيد».",
"كل زر وشريحة مساحة لمسها 44px على الأقل — أسهل في الاستخدام بيد واحدة.",
"أصبح البحث يحتوي على حالة فارغة ترشدك إلى ما تكتبه، واقتراحات جاهزة تضغط عليها فيبحث فورًا."
]
};

var LOG = [
{
d: "2027-01-01", v: "646", items: [
"ست محطات جديدة: السعودية · دبي · أبو ظبي · الأردن · حياة · الكويت.",
"دعم HLS داخل التطبيق — المحطات التي تبث بصيغة m3u8 أصبحت تعمل على كروم وأندرويد أيضًا.",
"أسماء المحطات بسطرين: الاسم فوق والدولة تحت.",
"شاشة «ما الجديد» لم تعد تفتح وحدها — تُفتح من زرها فقط، فلا تغطي التطبيق ولا تلتقط ضغطة التشغيل.",
"أُزيلت محطة مكة من القائمة (رابطها كان يُرفض في المتصفح). وحلّت مكانها «إذاعة القرآن الكريم — الكويت» ببث يعمل.",
"إذا لم تعمل المحطة، ظهرت رسالة «تعذر الاتصال بالمحطة» وزر إعادة محاولة — لا رجوع صامت."
]
},
{
d: "2027-01-01", v: "639", items: [
"الوضع الليلي: إصلاح تباين «الحلقة» و«مباشر» و«القاهرة» و«٠٪ من هدف اليوم» — أصبحت كلها مقروءة.",
"أصبحت أزرار الأيقونات ظاهرة في كل التطبيق — وعاد السهم وعلامة الإغلاق يظهران.",
"شاشة تعريف المصحف أصبحت تظهر مرة واحدة فقط، وبشكل أوضح.",
"أسماء المحطات كاملة من غير قص، والصف الشغال عليه علامة تشغيل.",
"رقم النسخة أصبح يُحدَّث تلقائيًا مع كل بناء.",
"التطبيق أصبح يُحدِّث نفسه إلى آخر نسخة بمفرده.",
"الصفحة أصبحت تجلب آخر نسخة دائمًا، دون أن تعلق على نسخة قديمة."
]
},
{
d: "2026-12-26", v: "237", items: [
"تلاوة بكلمة مظللة: 6 قرّاء × 114 سورة، والكلمة التي تُقرأ تتظلل مع الصوت، والتوقيتات من mp3quran.",
"أذكار الصباح والمساء والنوم من «حصن المسلم» (38 ذكرًا) بتخريج كل ذكر، وفتاوى مختارة (10) وأحاديث (29) بمصادرها.",
"مصحف بمحاذاة أسطر المطبوع، وقائمة قرّاء بالبحث، وزخرفة بمقاسات الصفحة.",
"ألوان أوضح للقرّاء، وزر رجوع في كل شاشة، وزر «فوق» ذهبي — ولا تظليل لآية دون ضغطة."
,
"المصحف: تلوين التجويد ودليل ألوانه، وتفسير مسموع بصوت الجهاز، وترجمة إنجليزية، ووقفات، ووضع قراءة ليلي.",
"أدوات العبادة: الصيام والقيام والدعاء والزكاة والمواريث، وأذكار الحج والعمرة.",
"القبلة بكاميرا الهاتف، وعدّاد مباشر للصلاة القادمة.",
"إعدادات أعمق: وضع بسيط، تخصيص الرئيسية، تنزيل التلاوات، ونسخة احتياطية.",
"الشارات: 12 شارة في 3 مجموعات، وكل شارة من أرقامك أنت، ودون شارات مكرّرة.",
"تحميل تدريجي للصور وWebP: تحمّل الصفحات الصور التي تراها فقط.",
"المسابقة التفاعلية وقوائم التشغيل.",
"سيرة النبي ﷺ ودروس التجويد في «المزيد».",
"كل الأزرار والشرائح مساحة لمسها 44px على الأقل، ولا نص مقطوع على شاشة 320px.",
"تحميل مسبق للخط وخلفية الغلاف — الثانيتان الأولى أصبحتا أسرع.",
"البحث: حالة فارغة باقتراحات جاهزة (الكهف · ياسين · أذكار الصباح · الحصري).",
"دروس التجويد: «افتح في المصحف» أصبح ينقلك إلى الآية نفسها ويعلّمها، لا إلى أول السورة.",
"أصبحت أدوات المصحف العميقة شريحة داخل شريط الأدوات — ولا شيء يغطي كلام المصحف.",
"عناوين «سيرة النبي» و«درس تجويد»: أصبح العدد نصًا بجانب العنوان (7 مراحل · 6 أقسام) لا شكل زر.",
"نص الشارات الفارغة ضُبط: «أول صفحة في المصحف تفتح أول شارة».",
"أصبح تظليل الآية على الآية كلها — كل سطر فيه جزء منها — ويبقى عليها إذا قلبت ورجعت.",
"أصبحت كل أرقام الواجهة لاتينية 0-9 (التاريخ والعدادات والشارات والمسابقة).",
"أصبح عدّاد الآيات يزيد عند فتح صفحة من المصحف (مرة واحدة لكل صفحة في اليوم) — وكان قبل ذلك يبقى صفرًا.",
"كروت الشارات: كبرت الأرقام إلى 14px وأصبحت الشرائط أسمك — وأصبح الصفر يُقرأ دائرة لا نقطة.",
"تكرار في مشغل المصحف: مرة · 3 · 5 · آية مستمرة · السورة كلها، ويُحفظ مع آخر موضع.",
"«قارن قارئين (أ/ب)»: نفس الآية بصوت قارئين بالتبادل، دون مغادرة الشاشة.",
"اختصارات لوحة مفاتيح للويب (مسافة · ← → · + − · F · M · Esc) وشاشة مساعدة من الإعدادات."
]
},
{
d: "2026-12-25", items: [
"مشغّل صوت جديد: تلاوات كاملة، مؤقت نوم، سرعات، ومقارنة قراء.",
"المصحف بشكل المصحف المطبوع: تقليب تفاعلي والتفسير الميسر كامل."
]
},
{
d: "2026-12-24", items: [
"الرئيسية الجديدة: «ستسمعون الآن»، شريط المواقيت، وقصص الأنبياء بصوتها."
]
}
];
function logCount() {
var n = 0;
for (var i = 0; i < LOG.length; i++) n += LOG[i].items.length;
return n;
}
var K_SEEN = "qr_wn_seen"; 

var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
"يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
function el(tag, cls, txt) {
var e = document.createElement(tag);
if (cls) e.className = cls;
if (txt != null) e.textContent = txt;
return e;
}
function $(id) { return document.getElementById(id); }

function arN(v) { return String(v).replace(/[0-9]/g, function (d) { return "0123456789"[+d]; }); }
function dateAr(iso) {
var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
if (!m) return String(iso || "");
var mo = MONTHS[parseInt(m[2], 10) - 1] || "";
return arN(parseInt(m[3], 10)) + " " + mo + " " + arN(m[1]);
}
function readSeen() {
try { return localStorage.getItem(K_SEEN) || ""; } catch (e) { return VERSION; }
}
function markSeen() {
try { localStorage.setItem(K_SEEN, VERSION); } catch (e) { }
}

var back = null;

function toArD(x) {
return String(x).replace(/[0-9]/g, function (d) { return "0123456789".charAt(+d); });
}
function dateArA(iso) {
var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
if (!m) return String(iso || "");
var mo = MONTHS[parseInt(m[2], 10) - 1] || "";
return toArD(parseInt(m[3], 10)) + " " + mo + " " + toArD(m[1]);
}
function buildOverlay() {
if (back) return back;
back = el("div", "wn2-back");
back.id = "wnBack";
back.setAttribute("role", "dialog");
back.setAttribute("aria-modal", "true");
back.setAttribute("aria-labelledby", "wn2Title");
var scr = el("div", "wn2-screen");

var head = el("div", "wn2-head");
var idRow = el("div", "wn2-id");
var idt = el("span", "wn2-idt");
idt.appendChild(el("i", "wn2-dia"));
idt.appendChild(document.createTextNode("إذاعة القرآن الكريم"));
idRow.appendChild(idt);
idRow.appendChild(el("span", "wn2-vb", "النسخة " + toArD(VERSION)));
head.appendChild(idRow);
var trow = el("div", "wn2-trow");
var tb = el("div", "wn2-tb");
var t = el("div", "wn2-title", "ما الجديد");
t.id = "wn2Title";
tb.appendChild(t);
tb.appendChild(el("div", "wn2-sub", "آخر " + toArD(Math.min(3, LOG.length)) + " تحديثات، الأحدث الأول"));
trow.appendChild(tb);
var x = el("button", "wn2-x", "✕");
x.type = "button";
x.setAttribute("aria-label", "إغلاق");
x.addEventListener("click", closeOverlay);
trow.appendChild(x);
head.appendChild(trow);
scr.appendChild(head);

var list = el("div", "wn2-list");
LOG.slice(0, 3).forEach(function (g, i) {
var card = el("div", "wn2-card" + (i === 0 ? " fresh" : ""));
var meta = el("div", "wn2-meta");
var vv = g.v || (i === 0 ? VERSION : null);
if (vv) meta.appendChild(el("span", "wn2-mver", "v" + vv));
meta.appendChild(el("span", "wn2-mdate", dateArA(g.d)));
if (i === 0) {
var nb = el("span", "wn2-new");
nb.appendChild(el("i"));
nb.appendChild(document.createTextNode("جديد"));
meta.appendChild(nb);
}
card.appendChild(meta);
var ul = el("ul");
(g.items || []).slice(0, 5).forEach(function (s) { ul.appendChild(el("li", null, s)); });
card.appendChild(ul);
list.appendChild(card);
});
scr.appendChild(list);

var foot = el("div", "wn2-foot");
var ok = el("button", "wn2-ok", "حسنًا");
ok.type = "button";
ok.addEventListener("click", closeOverlay);
foot.appendChild(ok);
var all = el("button", "wn2-link", "كل التحديثات");
all.type = "button";
all.addEventListener("click", function () { closeOverlay(); openLog(); });
foot.appendChild(all);
scr.appendChild(foot);
back.appendChild(scr);
return back;
}
function openOverlay() {
var b = buildOverlay();
if (!b.parentNode) document.body.appendChild(b);
b.hidden = false;
markSeen();
try {
var ok = b.querySelector(".wn2-ok");
if (ok && ok.focus) ok.focus({ preventScroll: true });
} catch (e) { }
}
function closeOverlay() {
if (!back) return;
back.hidden = true;
}
function isOpen() { return !!back && !back.hidden; }

var sheet = null;
function buildSheet() {
if (sheet) return sheet;
sheet = el("div", "wn-sheet");
sheet.id = "wnSheet";
sheet.setAttribute("role", "dialog");
sheet.setAttribute("aria-modal", "true");
sheet.setAttribute("aria-labelledby", "wnLogTitle");
var box = el("div", "wn-sheetbox");
var hd = el("div", "wn-sheethd");
var t = el("b", null, "آخر التحديثات");
t.id = "wnLogTitle";
hd.appendChild(t);
var x = el("button", "wn-x", "✕");
x.type = "button";
x.setAttribute("aria-label", "إغلاق");
x.addEventListener("click", closeLog);
hd.appendChild(x);
box.appendChild(hd);
var list = el("div", "wn-log");
LOG.forEach(function (g) {
var group = el("div", "wn-group");
group.appendChild(el("div", "wn-gdate", dateAr(g.d)));
g.items.forEach(function (t) {
group.appendChild(el("div", "wn-gitem", t));
});
list.appendChild(group);
});
box.appendChild(list);
box.appendChild(el("div", "wn-foot", "النسخة الحالية v" + VERSION + " · " + dateAr(RELEASED)));
sheet.appendChild(box);
sheet.addEventListener("click", function (e) { if (e.target === sheet) closeLog(); });
return sheet;
}
function openLog() {
var s = buildSheet();
if (!s.parentNode) document.body.appendChild(s);
s.hidden = false;
}
function closeLog() {
if (sheet) sheet.hidden = true;
}

function buildSettingsCard() {
var c = el("div", "card");
c.id = "wnCard";

c.setAttribute("data-sh-sec", "about");
var head = el("div", "shead");
head.appendChild(el("div", "stitle", "آخر تحديث"));
head.appendChild(el("div", "smeta", "v" + VERSION));
c.appendChild(head);
var r1 = el("div", "srow2");
r1.appendChild(el("label", null, "النسخة"));
r1.appendChild(el("b", "wn-srowval", "v" + VERSION));
c.appendChild(r1);
var r2 = el("div", "srow2");
r2.appendChild(el("label", null, "تاريخ النشر"));
r2.appendChild(el("b", "wn-srowval", dateAr(RELEASED)));
c.appendChild(r2);
var btn = el("button", "btn", "راجع التحديثات");
btn.type = "button";
btn.id = "wnLogBtn";
btn.addEventListener("click", openLog);
c.appendChild(btn);
return c;
}
function injectSettings() {
var view = $("view-settings");
if (!view || $("wnCard")) return;
var card = buildSettingsCard();
var about = $("shAboutCard");
var foot = view.querySelector("footer");
if (about && about.parentNode === view) view.insertBefore(card, about.nextSibling);
else if (foot && foot.parentNode === view) view.insertBefore(card, foot);
else view.appendChild(card);
}

function injectAbout() {

return;
var view = $("view-about");
if (!view || view.querySelector("#wnAboutCard")) return;
var body = view.querySelector(".vhead") ? view.querySelector(".vhead").parentNode : view;
var card = el("div", "card");
card.id = "wnAboutCard";
var head = el("div", "shead");
head.appendChild(el("div", "stitle", "التحديثات"));
head.appendChild(el("div", "smeta", "v" + VERSION));
card.appendChild(head);
var btn = el("button", "btn", "راجع التحديثات");
btn.type = "button";
btn.id = "wnAboutBtn";
btn.addEventListener("click", openLog);
card.appendChild(btn);
card.appendChild(el("div", "noterow", "آخر " + logCount() + " تحديثات، الأحدث الأول."));

body.appendChild(card);
}

function appInternalVersion() {
var ss = document.getElementsByTagName("script");
for (var i = 0; i < ss.length; i++) {
var m = String(ss[i].getAttribute("src") || "").match(/app\.js\?v=(\d+)/);
if (m) return m[1];
}
return "";
}

function syncAllVersionLabels() {
if (!document.createTreeWalker) return;
var w = document.createTreeWalker(document.body, 4, null, false), n;
var re = /^v(\d{2,4})$/;
while ((n = w.nextNode())) {
var t = (n.nodeValue || "").trim();
var m = re.exec(t);
if (m && m[1] !== VERSION) n.nodeValue = n.nodeValue.replace("v" + m[1], "v" + VERSION);
}
}
function syncVersionLabels() {
var old = appInternalVersion();
if (!old || old === VERSION) return;
var hosts = ["view-about", "shAboutCard"];
hosts.forEach(function (id) {
var root = $(id);
if (!root || !document.createTreeWalker) return;
var w = document.createTreeWalker(root, 4 , null, false);
var n;
while ((n = w.nextNode())) {
var t = (n.nodeValue || "").trim();
if (t === old) n.nodeValue = (n.nodeValue || "").replace(old, VERSION);
else if (t === "v" + old) n.nodeValue = (n.nodeValue || "").replace("v" + old, "v" + VERSION);
}
});
}

function injectAll() {
try { injectSettings(); } catch (e) { }
try { injectAbout(); } catch (e) { }
try { syncVersionLabels(); } catch (e) { }
}

function watch() {
var n = 0;
var t = setInterval(function () {
n++;
injectAll();
if (n > 40) clearInterval(t);
}, 500);

document.addEventListener("click", function () {
setTimeout(injectAll, 350);
}, true);
}
function boot() {
loadVersion().then(function () {
injectAll();
watch();
afterInject();
});
}
function afterInject() {

}

document.addEventListener("keydown", function (e) {
if (e.key !== "Escape" && e.keyCode !== 27) return;
if (sheet && !sheet.hidden) { closeLog(); return; }
if (isOpen()) closeOverlay();
});
if (document.readyState === "complete") setTimeout(boot, 0);
else window.addEventListener("load", boot);

window.WN = {
version: VERSION, released: RELEASED, log: LOG,
open: openOverlay, close: closeOverlay,
openLog: openLog, closeLog: closeLog,
reset: function () { try { localStorage.removeItem(K_SEEN); } catch (e) { } },
inject: injectAll
};
})();




(function () {
"use strict";
var $ = function (id) { return document.getElementById(id); };
function el(t, c, h) {
var d = document.createElement(t);
if (c) d.className = c;
if (h != null) d.innerHTML = h;
return d;
}
function esc(s) {
return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
});
}

var PEOPLE = [
{
n: "أبو بكر الصديق", l: "أول الخلفاء الراشدين",
d: "عبد الله بن أبي قحافة، أول الخلفاء الراشدين، وصاحب النبي ﷺ ورفيقه في الهجرة إلى المدينة. لقّبه النبي ﷺ بالصدّيق لكثرة تصديقه إياه.",
u: "https://ar.wikipedia.org/wiki/%D8%A3%D8%A8%D9%88_%D8%A8%D9%83%D8%B1_%D8%A7%D9%84%D8%B5%D8%AF%D9%8A%D9%82"
},
{
n: "عمر بن الخطاب", l: "الفاروق",
d: "أبو حفص عمر بن الخطاب العدوي، ثاني الخلفاء الراشدين، ومن كبار أصحاب النبي ﷺ. اشتُهر بعدله وإنصافه الناس من المظالم، وتولّى الخلافة بعد أبي بكر سنة 13هـ.",
u: "https://ar.wikipedia.org/wiki/%D8%B9%D9%85%D8%B1_%D8%A8%D9%86_%D8%A7%D9%84%D8%AE%D8%B7%D8%A7%D8%A8"
},
{
n: "عثمان بن عفان", l: "ذو النورين",
d: "أبو عبد الله عثمان بن عفان الأموي، ثالث الخلفاء الراشدين، ومن السابقين إلى الإسلام. لُقّب بذي النورين لأنه تزوّج ابنتي النبي ﷺ: رقية ثم أم كلثوم.",
u: "https://ar.wikipedia.org/wiki/%D8%B9%D8%AB%D9%85%D8%A7%D9%86_%D8%A8%D9%86_%D8%B9%D9%81%D8%A7%D9%86"
},
{
n: "علي بن أبي طالب", l: "ابن عم النبي ﷺ",
d: "أبو الحسن علي بن أبي طالب الهاشمي، ابن عم النبي ﷺ وزوج ابنته، ومن كتّاب الوحي، ورابع الخلفاء الراشدين.",
u: "https://ar.wikipedia.org/wiki/%D8%B9%D9%84%D9%8A_%D8%A8%D9%86_%D8%A3%D8%A8%D9%8A_%D8%B7%D8%A7%D9%84%D8%A8"
},
{
n: "بلال بن رباح", l: "مؤذّن النبي ﷺ",
d: "بلال بن رباح، صحابي ومؤذّن النبي ﷺ ومولى أبي بكر. من السابقين إلى الإسلام، وعُذّب في مكة ليترك دينه فاشتراه أبو بكر وأعتقه، واختاره النبي ﷺ مؤذّنه الأول.",
u: "https://ar.wikipedia.org/wiki/%D8%A8%D9%84%D8%A7%D9%84_%D8%A8%D9%86_%D8%B1%D8%A8%D8%A7%D8%AD"
},
{
n: "خالد بن الوليد", l: "سيف الله المسلول",
d: "أبو سليمان خالد بن الوليد المخزومي، صحابي وقائد عسكري، لقّبه النبي ﷺ بسيف الله المسلول. قاد جيوش المسلمين في حروب الردّة وفتح العراق والشام في عهد أبي بكر وعمر.",
u: "https://ar.wikipedia.org/wiki/%D8%AE%D8%A7%D9%84%D8%AF_%D8%A8%D9%86_%D8%A7%D9%84%D9%88%D9%84%D9%8A%D8%AF"
}
];
function css() {
if ($("cpCss")) return;
var st = document.createElement("style");
st.id = "cpCss";
st.textContent =
"#view-companions .cp-note{margin:10px 14px 4px;padding:10px 12px;border-radius:12px;font-size:12.5px;line-height:1.7;" +
"border:1px solid rgba(10,92,97,.25);background:rgba(10,92,97,.06)}" +
"#view-companions .cp-card{margin:10px 14px;padding:12px 14px;border-radius:14px;border:1px solid rgba(10,92,97,.18);" +
"background:var(--card,#fff)}" +
"#view-companions .cp-h{display:flex;align-items:baseline;gap:8px;justify-content:space-between;margin-bottom:6px}" +
"#view-companions .cp-h b{font-size:15px}" +
"#view-companions .cp-l{font-size:11px;padding:1px 8px;border-radius:999px;border:1px solid rgba(10,92,97,.35);" +
"background:rgba(10,92,97,.08);white-space:nowrap}" +
"#view-companions .cp-d{font-size:13.5px;line-height:1.85;opacity:.92}" +
"#view-companions .cp-src{display:inline-block;margin-top:8px;font-size:11.5px;opacity:.75;text-decoration:underline}";
(document.head || document.documentElement).appendChild(st);
}
function build() {
css();
if ($("view-companions")) return;
var anchor = $("view-tajweed") || $("view-adhkar") || document.querySelector(".view");
if (!anchor) return;
var view = el("div", "view");
view.id = "view-companions";
var head = el("div", "v2-phead");
head.innerHTML =
'<button class="v2-back" id="cpBack" aria-label="رجوع"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>' +
'<b>قصص الصحابة</b><span class="v2-ncnt">6 من أصحاب النبي ﷺ</span>';
view.appendChild(head);
view.appendChild(el("div", "cp-note",
"نبذة مختصرة عن كل صحابي، ملخّصة من مقالته في ويكيبيديا العربية ورابط المصدر أسفل كل واحد. " +
"لا يوجد هنا نص قرآني ولا حديث."));
PEOPLE.forEach(function (p) {
var c = el("article", "cp-card");
c.appendChild(el("div", "cp-h", "<b>" + esc(p.n) + '</b><span class="cp-l">' + esc(p.l) + "</span>"));
c.appendChild(el("div", "cp-d", esc(p.d)));
var a = el("a", "cp-src", "المصدر: ويكيبيديا العربية");
a.href = p.u;
a.target = "_blank";
a.rel = "noopener";
c.appendChild(a);
view.appendChild(c);
});
anchor.parentNode.insertBefore(view, anchor.nextSibling);
$("cpBack").addEventListener("click", function () {
try { if (window.QR && QR.showView) return QR.showView("more"); } catch (e) { }
var vs = document.querySelectorAll(".view");
for (var i = 0; i < vs.length; i++) vs[i].classList.toggle("active", vs[i].id === "view-more");
try { window.scrollTo(0, 0); } catch (e) { }
});

var more = document.querySelector("#view-more .morelist");
if (more && !more.querySelector("[data-qr-companions]")) {
var btn = el("button");
btn.setAttribute("data-qr-companions", "1");
btn.innerHTML = 'قصص الصحابة<span class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></span>';
btn.addEventListener("click", function () {
try { if (window.QR && QR.showView) return QR.showView("companions"); } catch (e) { }
});
var tj = more.querySelector("[data-qr-tajweed]");
if (tj && tj.parentNode) tj.parentNode.insertBefore(btn, tj.nextSibling);
else more.appendChild(btn);
}
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
else build();
setTimeout(build, 1200);
})();
;


(function () {
"use strict";
var Cap = window.Capacitor;
var LN = Cap && Cap.Plugins && Cap.Plugins.LocalNotifications;
if (!LN) return; 
var ID_BASE = 4200, DAYS = 7, WIRD_HOUR = 20;
var NAMES = { Fajr: "الفجر", Dhuhr: "الظهر", Asr: "العصر", Maghrib: "المغرب", Isha: "العشاء" };
var busy = false;
function city() {
var cs = window.CITIES || [];
var id = (window.S && S.settings && S.settings.city) || (cs[0] && cs[0].id);
for (var i = 0; i < cs.length; i++) if (cs[i].id === id) return cs[i];
return cs[0] || null;
}
function settings() { return (window.S && S.settings) || {}; }
function channels() {
if (!LN.createChannel) return Promise.resolve();
return Promise.all([
LN.createChannel({ id: "adhan", name: "أذان المواقيت", importance: 5, visibility: 1, sound: "default" }),
LN.createChannel({ id: "wird", name: "تذكير الورد", importance: 4, visibility: 1 })
]).catch(function () { });
}
function build() {
var c = city();
var T = window.QRTimes;
if (!c || !T || !T.computeAt) return [];
var tz = (T.TZ_BY_CITY && T.TZ_BY_CITY[c.id]) || "Africa/Cairo";
var st = settings();
var now = Date.now();
var out = [], id = ID_BASE;
for (var d = 0; d < DAYS; d++) {
var day = new Date(); day.setDate(day.getDate() + d);
var r;
try { r = T.computeAt(day, Number(c.lat), Number(c.lon), tz, st); } catch (e) { continue; }
if (!r || !r.timings) continue;
Object.keys(NAMES).forEach(function (k) {
var t = T.at(r.timings, k, day);
if (!t || t.getTime() <= now + 60000) return;
out.push({
id: id++, title: "أذان " + NAMES[k], body: "حان الآن وقت صلاة " + NAMES[k] + " — " + c.name,
channelId: "adhan", schedule: { at: t, allowWhileIdle: true }
});
});
var w = new Date(day); w.setHours(WIRD_HOUR, 0, 0, 0);
if (w.getTime() > now) {
out.push({
id: id++, title: "ورد اليوم", body: "تذكّر وردك من القرآن قبل أن ينتهي اليوم",
channelId: "wird", schedule: { at: w, allowWhileIdle: true }
});
}
}
return out;
}
function reschedule() {
if (busy) return; busy = true;
var list = build();
var done = function () { busy = false; };
try {
var pend = LN.getPending ? LN.getPending() : Promise.resolve({ notifications: [] });
pend.then(function (p) {
var ids = (p && p.notifications ? p.notifications : []).map(function (n) { return { id: n.id }; });
var cancel = ids.length ? LN.cancel({ notifications: ids }) : Promise.resolve();
return cancel.then(function () {
if (!list.length) return null;
return LN.schedule({ notifications: list });
});
}).then(done).catch(done);
} catch (e) { done(); }
}
function start() {
channels().then(function () {
return LN.checkPermissions ? LN.checkPermissions() : Promise.resolve({ display: "granted" });
}).then(function (p) {
if (p && p.display === "granted") return p;
return LN.requestPermissions ? LN.requestPermissions() : p;
}).then(function (p) {
if (!p || p.display !== "granted") return;
reschedule();
}).catch(function () { });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
else start();
setTimeout(start, 2500);
document.addEventListener("visibilitychange", function () { if (!document.hidden) reschedule(); });
window.QRNativeNotify = { reschedule: reschedule, build: build };
})();
;


(function () {
"use strict";
var K = "qr_dnd_v1";
var $ = function (id) { return document.getElementById(id); };
function on() { try { return localStorage.getItem(K) === "1"; } catch (e) { return false; } }
function setOn(v) { try { localStorage.setItem(K, v ? "1" : "0"); } catch (e) { } }

function reading() {
var v = document.querySelector(".view.active");
return !!v && v.id === "view-quran";
}
function muted() { return on() && reading(); }
window.QR_DND = { on: on, muted: muted, reading: reading };

var NativeN = window.Notification;
if (NativeN && !NativeN.__qrDnd) {
function Wrapped(title, opts) {
if (muted()) { return { close: function () { }, onclick: null }; }
return new NativeN(title, opts);
}
Wrapped.prototype = NativeN.prototype;
Wrapped.permission = NativeN.permission;
Wrapped.requestPermission = function () { return NativeN.requestPermission.apply(NativeN, arguments); };
Wrapped.__qrDnd = true;
try { window.Notification = Wrapped; } catch (e) { }
}

try {
var SWR = window.ServiceWorkerRegistration && window.ServiceWorkerRegistration.prototype;
if (SWR && SWR.showNotification && !SWR.showNotification.__qrDnd) {
var orig = SWR.showNotification;
var wrapped = function (title, opts) {
if (muted()) { return Promise.resolve(); }
return orig.apply(this, arguments);
};
wrapped.__qrDnd = true;
SWR.showNotification = wrapped;
}
} catch (e) { }
function css() {
if ($("dndCss")) return;
var st = document.createElement("style");
st.id = "dndCss";
st.textContent =
"#dndCard .dndrow{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:4px 2px}" +
"#dndCard .dndtx b{display:block;font-size:14px}" +
"#dndCard .dndtx span{display:block;font-size:11.5px;opacity:.72;margin-top:3px;line-height:1.6}" +
"#dndCard .dndsw{flex:0 0 auto;width:48px;height:28px;border-radius:999px;border:1px solid rgba(10,92,97,.35);" +
"background:rgba(10,92,97,.08);position:relative;transition:background .18s}" +
"#dndCard .dndsw i{position:absolute;top:3px;inset-inline-start:3px;width:20px;height:20px;border-radius:50%;" +
"background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:inset-inline-start .18s}" +
"#dndCard .dndsw.on{background:#142848;border-color:#142848}" +
"#dndCard .dndsw.on i{inset-inline-start:23px}";
(document.head || document.documentElement).appendChild(st);
}
function build() {
var view = $("view-settings");
if (!view || $("dndCard")) return;
css();
var card = document.createElement("div");
card.className = "card";
card.id = "dndCard";
card.innerHTML =
'<div class="shead"><div class="stitle">عدم الإزعاج</div><div class="smeta" id="dndState">مُعطَّل</div></div>' +
'<div class="dndrow">' +
'<div class="dndtx"><b>أوقف الإشعارات أثناء القراءة</b>' +
'<span>وأنت في شاشة المصحف، لن يظهر أي إشعار حتى تخرج منها.</span></div>' +
'<button class="dndsw" id="dndSw" role="switch" aria-checked="false" aria-label="عدم الإزعاج"><i></i></button>' +
'</div>';
var first = view.querySelector(".card");
if (first && first.parentNode) first.parentNode.insertBefore(card, first);
else view.appendChild(card);
var sw = $("dndSw"), state = $("dndState");
function paint() {
var v = on();
sw.classList.toggle("on", v);
sw.setAttribute("aria-checked", v ? "true" : "false");
state.textContent = v ? "مفعّل" : "مُعطَّل";
}
sw.addEventListener("click", function () {
setOn(!on());
paint();
try { if (window.QR && QR.toast) QR.toast(on() ? "عدم الإزعاج مفعّل — ستنتظر الإشعارات حتى تنتهي القراءة" : "عادت الإشعارات كما كانت"); } catch (e) { }
});
paint();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
else build();
setTimeout(build, 1200);
})();
;


(function () {
"use strict";
var VIEWS = [
"#view-home", "#view-more", "#view-settings", "#view-stories", "#view-adhkar",
"#view-duas", "#view-worship", "#view-companions", "#view-tajweed",
"#view-sira", "#view-recitations", "#view-queue", "#view-about"
];

function each(suffix, onlyCards) {
return VIEWS.map(function (v) {
if (onlyCards) return v + " .card:not(:has(#plist))" + (suffix || "");
return v + " " + suffix;
}).join(",");
}
function css() {
if (document.getElementById("polishCss")) return;
var st = document.createElement("style");
st.id = "polishCss";
st.textContent = [

each("", true) + "{margin-bottom:12px !important}",
each(" .card", true) + "{margin-bottom:10px !important}",

each(".secttl") + "{font-size:13px !important;font-weight:700;letter-spacing:.2px;margin:16px 14px 8px !important;opacity:.9}",
each(".shead", true) + "{margin-bottom:10px !important}",
each(".stitle", true) + "{font-size:15px !important;font-weight:700;letter-spacing:.1px}",
each(".smeta", true) + "{font-size:11.5px !important;opacity:.62}",

each(".morelist > button") + "{min-height:46px !important;padding:12px 14px !important;font-size:14px !important;line-height:1.5 !important}",
each(".morelist > button .chev") + "{opacity:.45}",

each(".noterow") + "," + each(".note") + "," + each(".card p", true) + "{line-height:1.75}",

each(" button", true) + "{border-radius:12px}",

"body > .view{max-width:460px !important;margin-left:auto !important;margin-right:auto !important}",
"body > #view-quran{max-width:none !important;margin-left:0 !important;margin-right:0 !important}"
].join("\n");
(document.head || document.documentElement).appendChild(st);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", css);
else css();
setTimeout(css, 1200);
})();
;


(function () {
"use strict";
var CSS = "/* هوية واحدة: تيل #142848 + عاجي + ذهبي. الذهبي للحالة النشطة والأرقام بس */\n.stitle,.secttl,.vhtitle,.px-wcalhead b{color:#142848 !important}\nhtml[data-dark] .stitle,html[data-dark] .secttl,html[data-dark] .vhtitle,html[data-dark] .px-wcalhead b,html[data-theme=\"navy\"] .stitle,html[data-theme=\"navy\"] .secttl,html[data-theme=\"navy\"] .vhtitle,html[data-theme=\"navy\"] .px-wcalhead b{color:#F4EEDF !important}\n/* كارت «استكمل آخر حاجة» بنفس لون باقي الكروت */\n#contCard{background:linear-gradient(180deg,var(--card2),var(--card)) !important}\n/* «صفحة +» و«صفحة −» نفس النوع فبنفس الحدود */\n.wbtn,.wbtn.primary{border:1px solid rgba(20,40,72,.5) !important;background-image:none !important}\nhtml[data-dark] .wbtn,html[data-dark] .wbtn.primary,html[data-theme=\"navy\"] .wbtn,html[data-theme=\"navy\"] .wbtn.primary{border-color:rgba(143,216,207,.35) !important}\n/* حدود كروت القصص أرفع وأهدى */\n.story{border-color:rgba(20,40,72,.18) !important}\nhtml[data-dark] .story,html[data-theme=\"navy\"] .story{border-color:rgba(244,238,223,.14) !important}\n/* زر «فوق»: مش ذهبي، ومش قاعد فوق نص */\n#toTop,html[data-dark] #toTop,html[data-theme=\"navy\"] #toTop{background:#F4F0E8 !important;border:1px solid var(--line) !important;color:var(--gold) !important;\n  width:38px !important;height:38px !important;\n  bottom:calc(var(--nav-h) + var(--mini-h) + 64px + env(safe-area-inset-bottom)) !important}\n#toTop svg,html[data-dark] #toTop svg,html[data-theme=\"navy\"] #toTop svg{stroke:currentColor !important}\n/* نفس الزر بمحدّد أقوى من vf.css (اللي فيه #FCB215 !important) */\nhtml body #toTop,html[data-dark] body #toTop,html[data-theme=\"navy\"] body #toTop{background:#F4F0E8 !important;background-image:none !important}\nhtml body #toTop:hover,html[data-dark] body #toTop:hover,html[data-theme=\"navy\"] body #toTop:hover{background:#F4F0E8 !important;background-image:none !important}\n/* الليلي الحقيقي في التطبيق = data-theme=\"navy\" (مش data-dark) */\nhtml[data-theme=\"navy\"] body #toTop,html[data-theme=\"navy\"] body #toTop:hover{background:#F4F0E8 !important;background-image:none !important}\n/* النصوص الصغيرة الذهبية على الكحلي تبقى كريمي */\nhtml[data-dark] .smeta,html[data-dark] .noterow,html[data-dark] .note,/* النصوص الصغيرة الذهبية على الكحلي تبقى كريمي */\nhtml[data-theme=\"navy\"] .smeta,html[data-theme=\"navy\"] .noterow,html[data-theme=\"navy\"] .note{color:#EDE4D2 !important;opacity:.86 !important}\n/* مفيش أي مدخل لتغيير الثيم */\n#themeRow{display:none !important}\n/* النصوص الصغيرة الذهبية على الكحلي تبقى كريمي — الذهبي للأرقام والحالة النشطة بس */\nhtml[data-dark] .grouphead,html[data-dark] .sleepnote,html[data-dark] .station-mode,\nhtml[data-dark] .comphead,html[data-dark] .hijri,html[data-dark] .srow.now .nm,\nhtml[data-dark] .pitem.now .n,html[data-dark] .pitem.now .t,html[data-dark] .readerbar .back,\nhtml[data-dark] .m22-hd b,/* النصوص الصغيرة الذهبية على الكحلي تبقى كريمي — الذهبي للأرقام والحالة النشطة بس */\nhtml[data-theme=\"navy\"] .grouphead,html[data-theme=\"navy\"] .sleepnote,html[data-theme=\"navy\"] .station-mode,html[data-theme=\"navy\"] .comphead,html[data-theme=\"navy\"] .hijri,html[data-theme=\"navy\"] .srow.now .nm,html[data-theme=\"navy\"] .pitem.now .n,html[data-theme=\"navy\"] .pitem.now .t,html[data-theme=\"navy\"] .readerbar .back,html[data-theme=\"navy\"] .m22-hd b{color:#EDE4D2 !important}\n";
function css() {
if (document.getElementById("identityCss")) return;
var st = document.createElement("style");
st.id = "identityCss";
st.textContent = CSS;
(document.head || document.documentElement).appendChild(st);
}

function hideThemeEntries() {
var els = document.querySelectorAll("#themeRow, button, [role=button]");
for (var i = 0; i < els.length; i++) {
var t = (els[i].textContent || "").replace(/\s+/g, " ").trim();
if (t.indexOf("ثيمات زيادة") >= 0) els[i].style.display = "none";
}
var row = document.getElementById("themeRow");
if (row) row.style.display = "none";
}

function hideLookCards() {
var cards = document.querySelectorAll("#view-settings .card");
for (var i = 0; i < cards.length; i++) {
var c = cards[i];
if (c.__idHidden) continue;
var t = (c.textContent || "").replace(/\s+/g, " ").trim();
var kill = false;
if (/^المظهر/.test(t) && /(تيل|رملي|أخضر)/.test(t)) kill = true;
if (/^ثيمات زيادة/.test(t)) kill = true;
if (/^خلفية زخرفية/.test(t)) kill = true;
if (kill) { c.style.display = "none"; c.__idHidden = true; }
}
}

function run() { css(); hideThemeEntries(); hideLookCards(); }
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
else run();
setTimeout(run, 1200);
setTimeout(run, 2600);
if (window.MutationObserver) {
new MutationObserver(function () { hideThemeEntries(); hideLookCards(); })
.observe(document.body, { childList: true, subtree: true });
}
})();
;


(function () {
"use strict";
var view = document.getElementById("view-search");
var inp = document.getElementById("uniSearch");
var host = document.getElementById("uniResults");
if (!view || !inp || !host) return;

var SUGG = [
{ label: "الكهف", q: "الكهف" },
{ label: "ياسين", q: "يس" },
{ label: "أذكار الصباح", q: "أصبحنا" },
{ label: "الحصري", q: "الحصري" }
];
var ICON =
'<svg viewBox="0 0 24 24" aria-hidden="true">' +
'<circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 20.4 20.4"/></svg>';
var chips = "";
for (var i = 0; i < SUGG.length; i++) {
chips += '<button type="button" class="p11-chip" data-q="' + SUGG[i].q + '">' + SUGG[i].label + "</button>";
}
var box = document.createElement("div");
box.className = "p11-empty";
box.id = "p11Empty";
box.innerHTML =
'<div class="p11-e-ic">' + ICON + "</div>" +
'<div class="p11-e-t">اكتب اسم سورة، آية، قارئ، ذكر أو قصة</div>' +
'<div class="p11-e-s">أو جرّب واحدة من هذه</div>' +
'<div class="p11-e-chips">' + chips + "</div>";

if (host.parentNode === view) view.insertBefore(box, host);
else view.appendChild(box);
function sync() {
var empty = !inp.value.trim();
box.classList.toggle("on", empty);
box.setAttribute("aria-hidden", empty ? "false" : "true");
host.classList.toggle("p11-hidden", empty);
}
inp.addEventListener("input", sync);
var clr = document.getElementById("uniClear");
if (clr) clr.addEventListener("click", function () { setTimeout(sync, 0); });
box.addEventListener("click", function (e) {
var b = e.target && e.target.closest ? e.target.closest(".p11-chip") : null;
if (!b) return;
inp.value = b.getAttribute("data-q") || "";
inp.dispatchEvent(new Event("input", { bubbles: true }));
sync();
});

var PH_FULL = inp.getAttribute("placeholder") || "";
var PH_SHORT = "ابحث عن سورة، آية، قارئ…";
var mqNarrow = window.matchMedia ? window.matchMedia("(max-width:359px)") : null;
function fitPlaceholder() {
if (!PH_FULL) return;
inp.setAttribute("placeholder", mqNarrow && mqNarrow.matches ? PH_SHORT : PH_FULL);
}
fitPlaceholder();
if (mqNarrow) {
if (mqNarrow.addEventListener) mqNarrow.addEventListener("change", fitPlaceholder);
else if (mqNarrow.addListener) mqNarrow.addListener(fitPlaceholder);
}

if (window.MutationObserver) {
new MutationObserver(sync).observe(view, { attributes: true, attributeFilter: ["class"] });
}
sync();
})();


(function () {
"use strict";
var AR = "0123456789";
function toAr(s) { return String(s).replace(/[0-9]/g, function (d) { return AR.charAt(+d); }); }
function $(id) { return document.getElementById(id); }

var VFK = "vf_prefs_v1";
function prefs() {
try { return JSON.parse(localStorage.getItem(VFK) || "{}") || {}; } catch (e) { return {}; }
}
function setPref(k, v) {
var p = prefs(); p[k] = v;
try { localStorage.setItem(VFK, JSON.stringify(p)); } catch (e) { }
}
function hashPin(pin) {
var txt = "vf|" + pin;
if (window.crypto && crypto.subtle && crypto.subtle.digest) {
return crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt)).then(function (buf) {
return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
});
}
var h = 5381;
for (var i = 0; i < txt.length; i++) h = ((h << 5) + h + txt.charCodeAt(i)) >>> 0;
return Promise.resolve("djb2-" + h.toString(16));
}
function storedHash() { return prefs().pinHash || ""; }
function isOn() { return !!storedHash(); }
function setPin(pin) { return hashPin(pin).then(function (h) { setPref("pinHash", h); return h; }); }
function disable() { var p = prefs(); delete p.pinHash; try { localStorage.setItem(VFK, JSON.stringify(p)); } catch (e) { } }
function recHash() { return prefs().recCode || ""; }
function makeRecCode() {
var s = "", a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
for (var i = 0; i < 8; i++) s += a.charAt(Math.floor(Math.random() * a.length));
return s.slice(0, 4) + "-" + s.slice(4);
}
function setRecCode(code) {
return crypto.subtle.digest("SHA-256", new TextEncoder().encode("rc|" + code)).then(function (buf) {
var h = Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
setPref("recCode", h);
});
}
function checkRecCode(code) {
if (!recHash()) return Promise.resolve(false);
return crypto.subtle.digest("SHA-256", new TextEncoder().encode("rc|" + code)).then(function (buf) {
var h = Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
return h === recHash();
});
}

var back = null, buf = "", tries = 0, coolUntil = 0, coolTimer = null, errTimer = null, onDone = null;
var mode = "unlock", stage = 0, firstPin = "", setupCb = null;
function build() {
if (back) return back;
back = document.createElement("div");
back.className = "qlk";
back.id = "qlk";
back.setAttribute("role", "dialog");
back.setAttribute("aria-modal", "true");
var bg = document.createElement("div"); bg.className = "qlk-bg"; back.appendChild(bg);
var veil = document.createElement("div"); veil.className = "qlk-veil"; back.appendChild(veil);
var brand = document.createElement("div"); brand.className = "qlk-brand";
var dia = document.createElement("i"); brand.appendChild(dia);
brand.appendChild(document.createTextNode("إذاعة القرآن الكريم"));
back.appendChild(brand);
var main = document.createElement("div"); main.className = "qlk-main";
var orb = document.createElement("div"); orb.className = "qlk-orb";
orb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"></rect><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"></path></svg>';
main.appendChild(orb);
var t = document.createElement("div"); t.className = "qlk-title"; t.textContent = "قفل التطبيق";
main.appendChild(t);
var sub = document.createElement("div"); sub.className = "qlk-sub"; sub.textContent = "اكتب الرقم السري";
main.appendChild(sub);
var boxes = document.createElement("div"); boxes.className = "qlk-boxes"; boxes.id = "qlkBoxes";
for (var i = 0; i < 4; i++) { var b = document.createElement("div"); b.className = "qlk-b"; boxes.appendChild(b); }
main.appendChild(boxes);
var err = document.createElement("div"); err.className = "qlk-err"; err.id = "qlkErr";
err.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.5 21 20H3z"></path><path d="M12 10v4.2"></path><path d="M12 17.2v.1"></path></svg>';
var errTxt = document.createElement("span"); err.appendChild(errTxt);
main.appendChild(err);
var pad = document.createElement("div"); pad.className = "qlk-pad"; pad.id = "qlkPad";
var keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];
keys.forEach(function (k) {
var btn = document.createElement("button");
btn.type = "button";
btn.className = "qlk-k" + (k === "" ? " gap" : (k === "del" ? " del" : ""));
if (k === "del") {
btn.setAttribute("aria-label", "مسح");
btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h11v14H9L3 12z"></path><path d="M12.5 9.5l5 5"></path><path d="M17.5 9.5l-5 5"></path></svg>';
btn.addEventListener("click", function () { buf = buf.slice(0, -1); paint(); });
} else if (k === "") {
btn.disabled = true;
} else {
btn.textContent = toAr(k);
btn.setAttribute("data-k", k);
btn.addEventListener("click", function () { push(k); });
}
pad.appendChild(btn);
});
main.appendChild(pad);
var forgot = document.createElement("button");
forgot.type = "button"; forgot.className = "qlk-forgot"; forgot.textContent = "نسيت الرقم؟";
forgot.addEventListener("click", openSheet);
main.appendChild(forgot);
back.appendChild(main);
var foot = document.createElement("div"); foot.className = "qlk-foot";
foot.textContent = "إذاعة القرآن الكريم · قفل محلي على الجهاز";
back.appendChild(foot);

var sh = document.createElement("div"); sh.className = "qlk-sheet"; sh.id = "qlkSheet"; sh.hidden = true;
var shin = document.createElement("div"); shin.className = "qlk-sheetin";
shin.innerHTML = '<h3>نسيت الرقم؟</h3><p>هذا الرقم يحمي هذا الجهاز فقط — لا حساب على الخادم، ولا أحد يستطيع استرجاعه لك.</p>' +
'<p>إذا مسحت بيانات التطبيق، فستعود لاستخدامه دون قفل، لكن السلسلة والإحصائيات والمفضلة ستُمسح.</p>';
var b1 = document.createElement("button"); b1.type = "button"; b1.className = "qlk-sbtn"; b1.textContent = "لديّ رمز الاسترجاع";
b1.addEventListener("click", function () {
if (!recHash()) { b1.textContent = "لا يوجد رمز استرجاع محفوظ"; return; }
if (shin.querySelector(".qlk-recin")) return;
var inp = document.createElement("input");
inp.className = "qlk-recin"; inp.type = "text"; inp.placeholder = "XXXX-XXXX";
inp.setAttribute("autocomplete", "off");
inp.style.cssText = "width:100%;margin-top:8px;padding:12px;border-radius:12px;border:1px solid rgba(46,154,144,.34);background:rgba(255,255,255,.06);color:#F2F0E6;font-family:inherit;font-size:15px;text-align:center;letter-spacing:2px";
shin.insertBefore(inp, b1);
inp.focus();
var go = document.createElement("button");
go.type = "button"; go.className = "qlk-sbtn"; go.textContent = "افتح بالكود";
go.style.marginTop = "8px";
go.addEventListener("click", function () {
var v = (inp.value || "").trim().toUpperCase();
checkRecCode(v).then(function (ok) {
if (!ok) { go.textContent = "الكود غير صحيح"; return; }
disable();
var p = prefs(); delete p.recCode;
try { localStorage.setItem(VFK, JSON.stringify(p)); } catch (e) { }
sh.hidden = true; close(false);
});
});
shin.insertBefore(go, b1);
});
var b2 = document.createElement("button"); b2.type = "button"; b2.className = "qlk-sbtn warn"; b2.textContent = "مسح بيانات التطبيق";
b2.addEventListener("click", function () {
if (b2.dataset.armed !== "1") { b2.dataset.armed = "1"; b2.textContent = "متأكد؟ المسح نهائي — اضغط مرة أخرى"; return; }
try { localStorage.removeItem("qr_v2"); } catch (e) { }
location.reload();
});
var b3 = document.createElement("button"); b3.type = "button"; b3.className = "qlk-sbtn plain"; b3.textContent = "رجوع";
b3.addEventListener("click", function () { sh.hidden = true; });
shin.appendChild(b1); shin.appendChild(b2); shin.appendChild(b3);
sh.appendChild(shin);
sh.addEventListener("click", function (e) { if (e.target === sh) sh.hidden = true; });
back.appendChild(sh);
return back;
}
function openSheet() { build(); var sh = $("qlkSheet"); if (sh) sh.hidden = false; }

function paint() {
var bs = document.querySelectorAll("#qlkBoxes .qlk-b");
for (var i = 0; i < bs.length; i++) {
var has = i < buf.length;
bs[i].className = "qlk-b" + (has ? " full" : "") + (!has && i === buf.length ? " active" : "");
bs[i].textContent = has ? toAr(buf.charAt(i)) : "";
}
}
function showErr(msg) {
var e = $("qlkErr"); if (!e) return;
e.lastChild.textContent = msg;
e.classList.add("on");
clearTimeout(errTimer);
errTimer = setTimeout(function () { e.classList.remove("on"); }, 2200);
}
function cool(ms) {
coolUntil = Date.now() + ms;
var pad = $("qlkPad"); if (pad) pad.classList.add("cool");
clearInterval(coolTimer);
coolTimer = setInterval(function () {
var left = Math.ceil((coolUntil - Date.now()) / 1000);
if (left <= 0) {
clearInterval(coolTimer); coolTimer = null; coolUntil = 0;
if (pad) pad.classList.remove("cool");
var e = $("qlkErr"); if (e) e.classList.remove("on");
return;
}
showErr("جرّب بعد " + toAr(left) + " ثانية");
}, 250);
}
function push(d) {
if (Date.now() < coolUntil) return;
if (buf.length >= 4) return;
buf += d;
paint();
if (buf.length === 4) setTimeout(check, 90);
}
function check() {

if (mode === "setup") {
if (stage === 1) {
firstPin = buf; buf = ""; stage = 2;
var tt = back.querySelector(".qlk-sub"); if (tt) tt.textContent = "أكّد الرقم السري";
paint(); return;
}
if (buf === firstPin) {
setPin(firstPin);
mode = "unlock"; stage = 0; firstPin = "";
buf = ""; close(true);
return;
}
buf = ""; stage = 1; firstPin = "";
var sb = back.querySelector(".qlk-sub"); if (sb) sb.textContent = "اكتب الرقم السري";
paint();
showErr("الرقمان غير متطابقين، ابدأ من جديد");
return;
}
var entered = buf;
var done = function (ok) {
if (ok) { tries = 0; buf = ""; close(true); return; }
tries++;
var bs = document.querySelectorAll("#qlkBoxes .qlk-b");
for (var i = 0; i < bs.length; i++) bs[i].classList.add("err");
showErr("الرقم غير صحيح، جرّب مرة أخرى");
setTimeout(function () {
for (var i = 0; i < bs.length; i++) bs[i].classList.remove("err");
buf = ""; paint();
}, 900);
if (tries >= 5) {
var wait = 30000 * Math.pow(2, Math.floor((tries - 5) / 5));
cool(wait);
}
};
hashPin(entered).then(function (h) { done(h === storedHash()); });
return;
tries++;
var bs = document.querySelectorAll("#qlkBoxes .qlk-b");
for (var i = 0; i < bs.length; i++) bs[i].classList.add("err");
showErr("الرقم غير صحيح، جرّب مرة أخرى");
setTimeout(function () {
for (var i = 0; i < bs.length; i++) bs[i].classList.remove("err");
buf = ""; paint();
}, 900);
if (tries >= 5) {
var wait = 30000 * Math.pow(2, Math.floor((tries - 5) / 5));
cool(wait);
}
}

function open(done) {
if (!isOn() && mode !== "setup") return;
build();
if (!back.parentNode) document.body.appendChild(back);
back.hidden = false;
document.documentElement.classList.add("qlk-on");
var vfo = document.getElementById("vfLock");
if (vfo) vfo.classList.remove("on");
buf = ""; tries = 0; paint();
onDone = done || null;
}
function close(ok) {
if (!back) return;
back.hidden = true;
document.documentElement.classList.remove("qlk-on");
var vfl = document.getElementById("vfLock");
if (vfl) vfl.classList.remove("on");
if (mode === "setup" && !ok) { mode = "unlock"; stage = 0; firstPin = ""; }
buf = ""; paint();
if (ok && onDone) { try { onDone(); } catch (e) { } }
onDone = null;
}
document.addEventListener("keydown", function (e) {
if (!back || back.hidden) return;
if (e.key >= "0" && e.key <= "9") { push(e.key); return; }
if (e.key === "Backspace") { buf = buf.slice(0, -1); paint(); }
});
function setup(cb) {
build();
mode = "setup"; stage = 1; firstPin = ""; setupCb = cb || null;
var tt = back.querySelector(".qlk-sub"); if (tt) tt.textContent = "اكتب الرقم السري";
if (!back.parentNode) document.body.appendChild(back);
back.hidden = false;
document.documentElement.classList.add("qlk-on");
buf = ""; paint();
}
window.QLOCK = {
enable: setPin, disable: disable, isOn: isOn, setup: setup,
open: open, close: function () { close(false); },
_state: function () { return { buf: buf, tries: tries, coolUntil: coolUntil }; }
};

function showRecCode(code) {
build();
var sh = document.getElementById("qlkSheet");
if (!sh) return;
sh.hidden = false;
sh.querySelector(".qlk-sheetin").innerHTML =
'<h3>كود الاسترجاع</h3><p>اكتب هذا الكود واحفظه في مكان آمن. هو الطريقة الوحيدة لفتح التطبيق لو نسيت الرقم.</p>' +
'<div style="font-size:22px;font-weight:800;letter-spacing:2px;color:#e8cd94;text-align:center;padding:10px 0 14px">' + code + '</div>' +
'<p>إذا مسحت بيانات التطبيق، ستُمسح سلسلة الأيام والإحصائيات والمفضلة.</p>';
var b = document.createElement("button");
b.type = "button"; b.className = "qlk-sbtn"; b.textContent = "حفظت الكود";
b.addEventListener("click", function () { sh.hidden = true; });
sh.querySelector(".qlk-sheetin").appendChild(b);
}

function paintRow() { }
function wireRow() { }

var hiddenAt = 0;
function lockDelay() {
var d = Number(prefs().lockDelay);
return isNaN(d) ? 30000 : d;
}
document.addEventListener("visibilitychange", function () {
if (document.hidden) { hiddenAt = Date.now(); return; }
if (!hiddenAt || !isOn()) return;
var waited = Date.now() - hiddenAt;
hiddenAt = 0;
var lim = lockDelay();
if (lim < 0) return; 
if (waited >= lim) open();
});

function watchOldLock() {
var vf = document.getElementById("vfLock");
if (!vf || vf.dataset.qlkWatch === "1") return;
vf.dataset.qlkWatch = "1";
new MutationObserver(function () {
if (vf.classList.contains("on")) { vf.classList.remove("on"); open(); }
}).observe(vf, { attributes: true, attributeFilter: ["class"] });
}

function boot() {
wireRow();
watchOldLock();
setInterval(watchOldLock, 1500);
setInterval(wireRow, 1500);
if (isOn()) setTimeout(function () { open(); }, 400);
}
if (document.readyState === "complete") setTimeout(boot, 0);
else window.addEventListener("load", boot);
})();


(function () {
"use strict";
function $(id) { return document.getElementById(id); }
function mk(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
function state() {
try { return window.QLOCK && QLOCK.isOn(); } catch (e) { return false; }
}
function build() {
var host = $("view-settings");
if (!host || $("pinCard")) return;
var card = mk("div", "card");
card.id = "pinCard";
var head = mk("div", "shead");
head.appendChild(mk("div", "stitle", "قفل التطبيق"));
var meta = mk("div", "smeta");
meta.id = "pinMeta";
meta.textContent = state() ? "مفعّل" : "مُعطَّل";
head.appendChild(meta);
card.appendChild(head);
var btn = mk("button", "btn");
btn.type = "button";
btn.id = "pinBtn";
btn.textContent = state() ? "إيقاف القفل" : "تعيين رقم سري";
card.appendChild(btn);
var note = mk("div", "noterow", "رقم سري من ٤ أرقام، محفوظ على جهازك فقط. التطبيق يسأله عند كل تشغيل، وبعد الرجوع من الخلفية بمدة تحددها.");
card.appendChild(note);
var f = host.querySelector("footer");
if (f) host.insertBefore(card, f); else host.appendChild(card);
btn.addEventListener("click", function () {
if (!window.QLOCK) return;
if (state()) {
QLOCK.disable();
meta.textContent = "مُعطَّل";
btn.textContent = "تعيين رقم سري";
return;
}
QLOCK.setup(function () {
meta.textContent = state() ? "مفعّل" : "مُعطَّل";
btn.textContent = state() ? "إيقاف القفل" : "تعيين رقم سري";
});
});
}
function boot() {
build();
setInterval(build, 1500);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else setTimeout(boot, 0);
})();


(function () {
"use strict";
var Q = window.QB = window.QB || { version: 1 };
var K_BADGES = "qr_badges";
var K_MEMO = "qr_f_memo";
var K_CHAL = "qr_s_chal";
var KHATMA_PAGES = 604; 

var ADH_ITEMS = {
morning: [["m1", 1], ["m2", 1], ["m3", 1], ["m4", 3], ["m5", 3], ["m6", 3], ["m7", 7], ["m8", 100], ["m9", 100], ["m10", 10]],
evening: [["e1", 1], ["e2", 1], ["e3", 1], ["e4", 3], ["e5", 3], ["e6", 3], ["e7", 7], ["e8", 100], ["e9", 100], ["e10", 10]]
};
var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
"يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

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
function toast(m) { try { if (window.QR && QR.toast) QR.toast(m); } catch (e) { } }
function go(v) { try { if (window.QR && QR.showView) QR.showView(v); } catch (e) { } }
function read(k, dflt) {
try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? dflt : v; }
catch (e) { return dflt; }
}
function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
function pad(n) { return (n < 10 ? "0" : "") + n; }
function dayKey(d) {
d = d || new Date();
return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}
function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12, 0, 0, 0); }
function dayText(k) {
var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(k || ""));
if (!m) return "";
return parseInt(m[3], 10) + " " + (MONTHS[parseInt(m[2], 10) - 1] || "");
}

function n2(v) { return String(Math.max(0, Math.round(+v || 0))); }

function appS() {
try { var s = window.QR && QR.state ? QR.state() : null; return (s && s.S) || null; }
catch (e) { return null; }
}
function statsDays() {
var s = appS(), d = s && s.stats && s.stats.days;
return (d && typeof d === "object") ? d : {};
}
function dayUsed(v) {
if (!v || typeof v !== "object") return false;
return !!((v.pages && v.pages.length) || (v.ayahs || 0));
}
function totalPages() {
var m = statsDays(), t = 0;
for (var k in m) { var v = m[k]; if (v && v.pages && v.pages.length) t += v.pages.length; }
return t;
}
function totalAyahs() {
var m = statsDays(), t = 0;
for (var k in m) { var v = m[k]; if (v && v.ayahs) t += +v.ayahs || 0; }
return t;
}
function daysRead() {
var m = statsDays(), t = 0;
for (var k in m) if (dayUsed(m[k])) t++;
return t;
}
function streakNow() {
var m = statsDays(), t = new Date(), n = 0, i;
if (!dayUsed(m[dayKey(t)])) t = addDays(t, -1);
for (i = 0; i < 400; i++) {
if (!dayUsed(m[dayKey(t)])) break;
n++;
t = addDays(t, -1);
}
return n;
}
function wirdDays() {
var s = appS(), d = s && s.wird && s.wird.days;
return (d && typeof d === "object") ? d : {};
}
function wirdTarget() {
var s = appS(), t = s && s.wird ? +s.wird.target : 0;
return t > 0 ? t : 20;
}
function bestDayPages() {
var m = statsDays(), best = 0;
for (var k in m) {
var v = m[k];
var p = (v && v.pages && v.pages.length) ? v.pages.length : 0;
if (p > best) best = p;
}
return best;
}
function memoCount() {
var v = read(K_MEMO, {});
return (v && typeof v === "object") ? Object.keys(v).length : 0;
}

function chalDone() {
var c = read(K_CHAL, {}), start = (c && c.start) ? new Date(c.start + "T00:00:00") : null;
if (!start || isNaN(start.getTime())) return 0;
var days = wirdDays(), target = wirdTarget(), n = 0;
for (var i = 0; i < 30; i++) {
var k = dayKey(addDays(start, i));
if ((+days[k] || 0) >= target) n++;
}
return n;
}
function adhCounts(period) {
var s = appS(), ad = s && s.adhkar;
if (!ad || ad.date !== dayKey()) return {};
var c = ad[period];
return (c && typeof c === "object") ? c : {};
}
function adhDone(period) {
var c = adhCounts(period), n = 0;
ADH_ITEMS[period].forEach(function (it) { if ((+c[it[0]] || 0) >= it[1]) n++; });
return n;
}

function adhBest() { return Math.max(adhDone("morning"), adhDone("evening")); }
function adhPeriodNow() { return new Date().getHours() < 15 ? "morning" : "evening"; }
function adhRemaining() {
var p = adhPeriodNow(), c = adhCounts(p), n = 0;
ADH_ITEMS[p].forEach(function (it) { if ((+c[it[0]] || 0) < it[1]) n++; });
return n;
}

var ICON = {
book: '<path d="M4 5.6c3-1 6-1 8 .8 2-1.8 5-1.8 8-.8V19c-3-1-6-1-8 .8-2-1.8-5-1.8-8-.8z"/><path d="M12 6.4v13.4"/>',
sun: '<circle cx="12" cy="12" r="4.1"/><path d="M12 3.4v2.2M12 18.4v2.2M3.4 12h2.2M18.4 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18"/>',
stack: '<path d="M12 3.8 3.4 8.2 12 12.6l8.6-4.4z"/><path d="M3.4 12.6 12 17l8.6-4.4"/><path d="M3.4 16.8 12 21.2l8.6-4.4"/>',
seal: '<circle cx="12" cy="12" r="8.2"/><path d="M8.2 12.3l2.7 2.7 5-5.2"/>',
flame: '<path d="M12 3.4c3.2 3.6 5.4 6.5 5.4 9.2a5.4 5.4 0 0 1-10.8 0c0-2.7 2.2-5.6 5.4-9.2z"/><path d="M12 17.4a2.4 2.4 0 0 1-2.4-2.4c0-1.2 1-2.4 2.4-3.8 1.4 1.4 2.4 2.6 2.4 3.8a2.4 2.4 0 0 1-2.4 2.4z"/>',
star: '<path d="M12 3.4 13.9 9h5.7l-4.6 3.4 1.8 5.6L12 14.6 7.2 18l1.8-5.6L4.4 9h5.7z"/>',
cal: '<path d="M5 6.4h14v13.2H5z"/><path d="M8.6 3.8v3.4M15.4 3.8v3.4M5 10.4h14"/><path d="M9.4 14.8l1.9 1.9 3.4-3.7"/>',
mark: '<path d="M7 4.4h10v15.4l-5-3.6-5 3.6z"/>',
target: '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="4.4"/><circle cx="12" cy="12" r="1.1"/>',
lines: '<path d="M4.6 7.2h14.8M4.6 12h14.8M4.6 16.8h9.6"/>',
grid: '<path d="M4.8 4.8h6v6h-6zM13.2 4.8h6v6h-6zM4.8 13.2h6v6h-6zM13.2 13.2h6v6h-6z"/>',
beads: '<path d="M12 2.8v2.2"/><circle cx="12" cy="8" r="2.1"/><circle cx="12" cy="13.4" r="2.1"/><circle cx="12" cy="18.8" r="2.1"/><path d="M9.9 21.6h4.2"/>'
};

var BADGES = [
{ id: "first_page", g: 0, name: "أول صفحة", unit: "صفحة", goal: 1, icon: "book", val: totalPages },
{ id: "wird_day", g: 0, name: "ورد كامل", unit: "صفحة", goal: wirdTarget, icon: "sun", val: bestDayPages },
{ id: "pages_100", g: 0, name: "100 صفحة", unit: "صفحة", goal: 100, icon: "stack", val: totalPages },
{ id: "pages_300", g: 0, name: "300 صفحة", unit: "صفحة", goal: 300, icon: "grid", val: totalPages },
{ id: "ayahs_1000", g: 0, name: "1000 آية", unit: "آية", goal: 1000, icon: "lines", val: totalAyahs },
{ id: "khatma_1", g: 0, name: "أول ختمة", unit: "صفحة", goal: KHATMA_PAGES, icon: "seal", val: totalPages },
{ id: "streak_7", g: 1, name: "7 أيام مواظبة", unit: "أيام", goal: 7, icon: "flame", val: streakNow },
{ id: "streak_30", g: 1, name: "٣٠ يومًا", unit: "يومًا", goal: 30, icon: "star", val: streakNow },
{ id: "chal_10", g: 1, name: "١٠ أيام من التحدي", unit: "أيام", goal: 10, icon: "cal", val: chalDone },
{ id: "memo_1", g: 2, name: "أول آية محفوظة", unit: "آية", goal: 1, icon: "mark", val: memoCount },
{ id: "memo_50", g: 2, name: "50 آية محفوظة", unit: "آية", goal: 50, icon: "target", val: memoCount },
{ id: "adh_day", g: 2, name: "أذكار اليوم كاملة", unit: "ذكر", goal: 10, icon: "beads", val: adhBest }
];
var GROUPS = ["الورد والقراءة", "المواظبة", "الحفظ والذكر"];

function store() {
var s = read(K_BADGES, null);
if (!s || typeof s !== "object") s = {};
if (!s.at || typeof s.at !== "object") s.at = {};
if (!s.seen || typeof s.seen !== "object") s.seen = {};
s.v = 1;
return s;
}
function model() {
var st = store();
return BADGES.map(function (b) {
var goal = Math.max(1, Math.round(typeof b.goal === "function" ? b.goal() : b.goal));
var v = 0;
try { v = +b.val() || 0; } catch (e) { v = 0; }
return {
b: b, goal: goal, v: v,
reached: v >= goal,
on: !!st.at[b.id] || v >= goal,
at: st.at[b.id] || ""
};
});
}

var CHEV = '<span class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></span>';
function buildView() {
if ($("view-badges")) return $("view-badges");
var wrap = document.querySelector(".wrap");
if (!wrap) return null;
var v = el("div", "view");
v.id = "view-badges";
v.innerHTML =
'<div class="vhead"><button class="vback" id="bgBack" aria-label="رجوع">' +
'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>' +
'<b>الشارات</b><span class="vsp"></span></div>' +
'<div class="bg-hero">' +
'<div class="bg-hero-top"><b id="bgOn">0 من 0</b><span>شارة مفتوحة</span></div>' +
'<div class="bg-bar"><i id="bgBar"></i></div>' +
'<p class="bg-hero-foot" id="bgFoot">—</p>' +
'</div>' +
GROUPS.map(function (t, i) {
return '<div class="secttl">' + esc(t) + '</div><div class="bg-grid" data-bg-g="' + i + '"></div>';
}).join("") +
'<div class="bg-note"><b>كل شارة مبنية على أرقامك أنت.</b> وهي نفس أرقام «إحصائيات القراءة» وورد اليوم وتحدي 30 يوم والمحفوظ والأذكار. والشارة المقفولة تبيّن كم بقي لك، ولا يوجد زر تفعيل.</div>';
wrap.appendChild(v);
var back = $("bgBack");
if (back) back.addEventListener("click", function () { go("more"); });
return v;
}
function cardHTML(m) {
var b = m.b;
var prog = m.on
? (m.at ? ("اتفتحت " + dayText(m.at)) : "اتفتحت")
: (n2(Math.min(m.v, m.goal)) + " من " + n2(m.goal) + " " + b.unit);
var pct = m.on ? 100 : Math.min(100, Math.round(m.v / m.goal * 100));
return '<div class="bg-card' + (m.on ? " on" : "") + '">' +
'<span class="bg-medal"><svg viewBox="0 0 24 24" aria-hidden="true">' + (ICON[b.icon] || ICON.star) + '</svg></span>' +
'<b class="bg-name">' + esc(b.name) + '</b>' +
'<span class="bg-prog">' + esc(prog) + '</span>' +
'<span class="bg-mini"><i style="width:' + pct + '%"></i></span>' +
'</div>';
}
function render() {
var v = buildView();
if (!v) return;
var m = model();
var on = m.filter(function (x) { return x.on; }).length;
if ($("bgOn")) $("bgOn").textContent = n2(on) + " من " + n2(m.length);
if ($("bgBar")) $("bgBar").style.width = Math.round(on / m.length * 100) + "%";
if ($("bgFoot")) {
$("bgFoot").textContent = on === m.length
? "كل الشارات مفتوحة. والقادم أرقام أكبر، لا شارات أكثر."
: (on === 0
? "لا توجد شارة بعد. أول صفحة في المصحف تفتح أول شارة."
: "المتبقي " + n2(m.length - on) + (m.length - on >= 3 && m.length - on <= 10 ? " شارات" : " شارة") + ". كل واحدة مكتوب بجانبها المتبقي كم.");
}
GROUPS.forEach(function (t, gi) {
var host = v.querySelector('[data-bg-g="' + gi + '"]');
if (!host) return;
host.innerHTML = m.filter(function (x) { return x.b.g === gi; }).map(cardHTML).join("");
});
var en = $("bgEntryN");
if (en) en.textContent = n2(on) + " من " + n2(m.length);
}

function checkNotify(silent) {
var st = store(), m = model(), fresh = [];
m.forEach(function (x) {
if (x.reached && !st.at[x.b.id]) { st.at[x.b.id] = dayKey(); fresh.push(x.b); }
});
if (!fresh.length) { write(K_BADGES, st); return; }
write(K_BADGES, st);
render();
if (silent) return;
if (fresh.length === 1) toast("شارة جديدة: " + fresh[0].name);
else toast(n2(fresh.length) + " شارات جديدة — من «المزيد» ← الشارات");
}

function mountEntries() {

var list = document.querySelector("#view-more .morelist");
if (list && !list.querySelector('[data-sgo="badges"]')) {
var b = el("button");
b.type = "button";
b.setAttribute("data-sgo", "badges");
b.innerHTML = "الشارات" + CHEV;
b.addEventListener("click", function () { open(); });
var settings = list.querySelector('[data-view="settings"]');
if (settings) list.insertBefore(b, settings); else list.appendChild(b);
}

var foot = $("statFoot");
var card = foot && foot.closest ? foot.closest(".card") : null;
if (card && !$("bgEntry")) {
var btn = el("button", "bg-entry");
btn.id = "bgEntry";
btn.type = "button";
btn.setAttribute("aria-label", "شاراتي");
btn.innerHTML = "<span>شاراتي</span><b id=\"bgEntryN\">—</b>" +
'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
btn.addEventListener("click", function () { open(); });
card.appendChild(btn);
}
}
function open() {
render();
go("badges");
checkNotify(true);
render();
}

function badgeApi() {
return !!(navigator && typeof navigator.setAppBadge === "function" && typeof navigator.clearAppBadge === "function");
}
function notifAllowed() {
try { return ("Notification" in window) && Notification.permission === "granted"; }
catch (e) { return false; }
}
function setBadge(n) {
if (!badgeApi()) return;
try { var p = navigator.setAppBadge(n); if (p && p.catch) p.catch(function () { }); } catch (e) { }
}
function clearBadge() {
if (!badgeApi()) return;
try { var p = navigator.clearAppBadge(); if (p && p.catch) p.catch(function () { }); } catch (e) { }
}
function syncAppBadge() {

clearBadge();
}

function watchStats() {
if (!window.MutationObserver) return;
var busy = false, ids = ["statPagesToday", "statPagesTotal", "statAyahs", "statStreak"];
var tick = function () {
if (busy) return;
busy = true;
setTimeout(function () { busy = false; var en = $("bgEntryN"); if (en) { var m = model(); en.textContent = n2(m.filter(function (x) { return x.on; }).length) + " من " + n2(m.length); } }, 80);
};
var mo = new MutationObserver(tick);
ids.forEach(function (id) { var n = $(id); if (n) mo.observe(n, { childList: true, characterData: true, subtree: true }); });
}

function init() {
buildView();
mountEntries();
render();
watchStats();
document.addEventListener("visibilitychange", function () {
syncAppBadge();
if (!document.hidden) { checkNotify(); render(); }
});
setTimeout(function () { checkNotify(); }, 1600);
setTimeout(function () { mountEntries(); render(); syncAppBadge(); }, 2200);
}
Q.open = open;
Q.render = render;
Q.check = checkNotify;
Q.syncAppBadge = syncAppBadge;
Q.remaining = adhRemaining;
Q.model = model;
Q.BADGES = BADGES;
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
})();


(function () {
"use strict";
var K_REP = "qr_repeat";
var K_AB = "qr_ab";

var REC = [
{ id: "ar.alafasy", name: "مشاري العفاسي", br: 128 },
{ id: "ar.husary", name: "محمود الحصري", br: 128 },
{ id: "ar.minshawi", name: "المنشاوي", br: 128 },
{ id: "ar.mahermuaiqly", name: "ماهر المعيقلي", br: 128 },
{ id: "ar.abdulbasitmurattal", name: "عبد الباسط (مرتل)", br: 64 },
{ id: "ar.abdurrahmaansudais", name: "عبد الرحمن السديس", br: 64 }
];
function $(id) { return document.getElementById(id); }
function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } }
function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return "0123456789"[+d]; }); }
function qstate() { try { return (window.QR && QR.state) ? QR.state() : null; } catch (e) { return null; } }
function toast(m) { try { if (window.QR && QR.toast) QR.toast(m); } catch (e) { } }

var MODES = [
{ k: "1", n: 1, label: "مرة" },
{ k: "3", n: 3, label: "3" },
{ k: "5", n: 5, label: "5" },
{ k: "a", n: 0, label: "آية" }, 
{ k: "s", n: -1, label: "السورة" } 
];
var rep = read(K_REP, { k: "1", c: 0 });
if (!rep || typeof rep !== "object") rep = { k: "1", c: 0 };
function repMode() {
for (var i = 0; i < MODES.length; i++) if (MODES[i].k === rep.k) return MODES[i];
return MODES[0];
}
function paintRep() {
var row = $("repRow");
if (!row) return;
var m = repMode();
[].forEach.call(row.querySelectorAll("button"), function (b) {
var on = b.getAttribute("data-rep") === m.k;
b.classList.toggle("on", on);
b.setAttribute("aria-pressed", on ? "true" : "false");
});
var note = $("repNote");
if (note) {
note.textContent = (m.n === 1) ? "" :
(m.n === 0 ? "تتكرر باستمرار" : (m.n === -1 ? "السورة تعود إلى أولها" : " تتكرر " + ar(m.n) + " مرات"));
}
}
function setRep(k) {

rep.k = k; rep.c = 0; write(K_REP, rep); paintRep();
}
function buildRep() {
var bar = document.querySelector("#readerView .readerbar");
if (!bar || $("repRow")) return;
var row = el("div", "rep-wrap");
row.id = "repRow";
var line = el("div", "rep-line");
row.appendChild(line);
MODES.forEach(function (m) {
var b = el("button", "rep-b", m.label);
b.type = "button";
b.setAttribute("data-rep", m.k);
b.addEventListener("click", function () { setRep(m.k); });
line.appendChild(b);
});
var note = el("span", "rep-note");
note.id = "repNote";
row.appendChild(note);
bar.parentNode.insertBefore(row, bar.nextSibling);
paintRep();
}

function onEnded() {
var m = repMode();
if (m.n === 1) return false;
var qa = $("qAudio");
if (!qa) return false;
if (m.n === 0) { qa.currentTime = 0; qa.play(); return true; } 
if (m.n > 0) {
rep.c = (rep.c || 0) + 1;
if (rep.c < m.n) { write(K_REP, rep); qa.currentTime = 0; qa.play(); return true; }
rep.c = 0; write(K_REP, rep); return false;
}

var cur = document.querySelector("#qtext .cur");
var key = cur ? cur.getAttribute("data-ayah") : null;
if (!key || key.indexOf(":") < 0) return false;
var ss = +key.split(":")[0], aa = +key.split(":")[1];
var meta = (window.QR && QR.surahMeta) ? QR.surahMeta(ss) : null;
var total = meta && meta.numberOfAyahs;
if (!total || aa < total) return false; 
playFromAyah(ss, 1);
return true;
}

function playFromAyah(s, a) {
try { QR.openSurah(s, a); } catch (e) { return; }
var tries = 0;
var iv = setInterval(function () {
tries++;
var st = qstate();
if (st && st.ayahs && st.ayahs.length && window.QR && QR.playAyah) {
for (var i = 0; i < st.ayahs.length; i++) {
var x = st.ayahs[i];
if (x.surah === s && x.numberInSurah === a) { clearInterval(iv); QR.playAyah(i); return; }
}
}
if (tries > 25) clearInterval(iv);
}, 200);
}
window.QREP = { onEnded: onEnded, set: setRep, mode: function () { return repMode(); } };

var ab = read(K_AB, { a: REC[0].id, b: REC[1].id, alt: true });
if (!ab || !ab.a) ab = { a: REC[0].id, b: REC[1].id, alt: true };
var abAudio = null, abTurn = "a", abAyahNo = 0, abSurah = 0, abAyah = 0, abWanted = false;
function recById(id) { for (var i = 0; i < REC.length; i++) if (REC[i].id === id) return REC[i]; return REC[0]; }
function urlFor(r, num) { return "https://cdn.islamic.network/quran/audio/" + r.br + "/" + r.id + "/" + num + ".mp3"; }
function abTarget() {
var st = qstate();
if (!st || !st.ayahs || !st.ayahs.length) return null;

var s = 0, a = 0;
var cur = document.querySelector("#qtext .cur");
var key = cur ? cur.getAttribute("data-ayah") : null;
if (key && key.indexOf(":") > 0) { s = +key.split(":")[0]; a = +key.split(":")[1]; }
if ((!s || !a) && st.S && st.S.quran && st.S.quran.ayah) { s = st.S.quran.surah; a = st.S.quran.ayah; }
var hit = null;
for (var i = 0; i < st.ayahs.length; i++) {
var x = st.ayahs[i];
if (s && a && x.surah === s && x.numberInSurah === a) hit = x;
}
if (!hit) hit = st.ayahs[0];
return hit;
}
function abPlay(which) {
var t = abTarget();
if (!t) { toast("افتح صفحة من المصحف أولًا"); return; }
abSurah = t.surah; abAyah = t.numberInSurah; abAyahNo = t.number;
if (!abAudio) { abAudio = new Audio(); abAudio.preload = "auto"; abAudio.addEventListener("ended", function () { if (ab.alt && abWanted) abPlay(abTurn === "a" ? "b" : "a"); }); }
abWanted = true;
abTurn = which || "a";
var r = recById(ab[abTurn]);
abAudio.src = urlFor(r, abAyahNo);
abAudio.play().catch(function () { toast("تعذّر تشغيل " + r.name); });
paintAB();
}
function paintAB() {
var na = $("abNameA"), nb = $("abNameB"), t = $("abTarget");
if (na) na.textContent = recById(ab.a).name;
if (nb) nb.textContent = recById(ab.b).name;
if (t) {
var showS = abSurah, showA = abAyah, showN = "";
if (!showS) { var qq = abTarget(); if (qq) { showS = qq.surah; showA = qq.numberInSurah; } }
var st0 = qstate();
if (showS && st0 && st0.surah && st0.surah.number === showS) showN = st0.surah.name;
t.textContent = showS ? ("الآية " + ar(showA) + (showN ? (" · سورة " + showN) : "")) : "افتح صفحة من المصحف أولًا";
}
var ba = $("abPlayA"), bb = $("abPlayB");
if (ba) ba.classList.toggle("on", abTurn === "a" && abWanted && abAudio && !abAudio.paused);
if (bb) bb.classList.toggle("on", abTurn === "b" && abWanted && abAudio && !abAudio.paused);
var tx = $("abText");
if (tx) {
var tg = abTarget(), tx2 = (tg && tg.text) ? String(tg.text) : "";
if (tx2.length > 320) tx2 = tx2.slice(0, 320) + "…";
tx.textContent = tx2; tx.style.display = tx2 ? "" : "none";
}
var alt = $("abAlt");
if (alt) { alt.classList.toggle("on", !!ab.alt); alt.setAttribute("aria-pressed", ab.alt ? "true" : "false"); }
}
function buildAB() {
if ($("view-cmpab")) return;
var wrap = document.querySelector(".wrap") || document.body;
var v = el("div", "view");
v.id = "view-cmpab";
v.innerHTML =
'<div class="vhead"><button class="vback" id="abBack" aria-label="رجوع"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button><b>قارن قارئين</b><span class="vsp"></span></div>' +
'<div class="ab-note">نفس الآية بصوت قارئين، واحدة بعد الأخرى. الاختيار يُحفظ، والصوت يعمل خارج الشاشة أيضًا.</div>' +
'<div class="ab-target" id="abTarget">—</div>' +
'<div class="ab-pick"><label>القارئ أ<select id="abSelA"></select></label><label>القارئ ب<select id="abSelB"></select></label></div>' +
'<div class="ab-btns">' +
'<button class="ab-btn" id="abPlayA" type="button"><b>أ</b><span id="abNameA">—</span></button>' +
'<button class="ab-btn" id="abPlayB" type="button"><b>ب</b><span id="abNameB">—</span></button>' +
'</div>' +
'<div class="ab-text" id="abText" dir="rtl"></div>' +
'<button class="ab-alt" id="abAlt" type="button">بدّل بينهما تلقائيًا</button>' +
'<button class="ab-stop" id="abStop" type="button">أوقف المقارنة</button>';
wrap.appendChild(v);
var sa = $("abSelA"), sb = $("abSelB");
REC.forEach(function (r) {
var o1 = el("option", null, r.name); o1.value = r.id; if (r.id === ab.a) o1.selected = true; sa.appendChild(o1);
var o2 = el("option", null, r.name); o2.value = r.id; if (r.id === ab.b) o2.selected = true; sb.appendChild(o2);
});
sa.addEventListener("change", function () { ab.a = sa.value; write(K_AB, ab); paintAB(); });
sb.addEventListener("change", function () { ab.b = sb.value; write(K_AB, ab); paintAB(); });
$("abPlayA").addEventListener("click", function () { abPlay("a"); });
$("abPlayB").addEventListener("click", function () { abPlay("b"); });
$("abAlt").addEventListener("click", function () { ab.alt = !ab.alt; write(K_AB, ab); paintAB(); });
$("abStop").addEventListener("click", function () { abWanted = false; if (abAudio) abAudio.pause(); paintAB(); });
$("abBack").addEventListener("click", function () { try { QR.showView("more"); } catch (e) { } });
paintAB();
}
window.QAB = { audio: function () { return abAudio; }, target: function () { return abTarget(); }, play: abPlay };
function openAB() { buildAB(); try { QR.showView("cmpab"); } catch (e) { } paintAB(); }

var muted = false, prevVol = 1;
function audios() {
var out = [];
["audio", "qAudio", "stAudio"].forEach(function (id) { var a = $(id); if (a && a.tagName === "AUDIO") out.push(a); });
[].forEach.call(document.querySelectorAll("audio"), function (a) { if (out.indexOf(a) < 0) out.push(a); });
return out;
}
function typing(e) {
var t = e.target;
if (!t) return false;
var tag = (t.tagName || "").toLowerCase();
return tag === "input" || tag === "textarea" || tag === "select" || t.isContentEditable;
}
function isVisible(e) { return !!(e && e.offsetWidth && e.offsetHeight); }
function togglePlay() {
var b = $("qPlay");
if (isVisible(b)) { b.click(); return; }
var r = $("playBtn") || $("bigPlay") || document.querySelector("[data-play-main]");
if (r) { r.click(); return; }
var a = audios()[0];
if (a) { a.paused ? a.play() : a.pause(); }
}
function step(d) {
var b = $(d > 0 ? "qNext" : "qPrev");
if (isVisible(b)) { b.click(); return; }
var a = audios()[0];
if (a && isFinite(a.duration)) a.currentTime = Math.max(0, Math.min(a.duration, a.currentTime + d * 10));
}
function vol(d) {
var list = audios();
list.forEach(function (a) { a.volume = Math.max(0, Math.min(1, Math.round((a.volume + d) * 10) / 10)); });
var v = list.length ? list[0].volume : 1;
toast("الصوت " + ar(Math.round(v * 100)) + "%");
}
function muteAll() {
muted = !muted;
var list = audios();
if (muted) { prevVol = list.length ? list[0].volume : 1; list.forEach(function (a) { a.muted = true; }); toast("كتم"); }
else { list.forEach(function (a) { a.muted = false; if (prevVol) a.volume = prevVol; }); toast("عاد الصوت"); }
}
function closeTop() {
var sels = [".wn-back:not([hidden])", ".sheet:not([hidden])", ".ds-sheet", ".p11-sheet"];
for (var i = 0; i < sels.length; i++) {
var s = document.querySelector(sels[i]);
if (isVisible(s)) { var x = s.querySelector(".wn-x,.close,[data-close]"); if (x) { x.click(); return; } }
}
try { QR.showView("home"); } catch (e) { }
}
function onKey(e) {
if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
var k = e.key;
if (k === " " || k === "Spacebar") { e.preventDefault(); togglePlay(); return; }
if (k === "ArrowRight") { e.preventDefault(); step(-1); return; } 
if (k === "ArrowLeft") { e.preventDefault(); step(1); return; }
if (k === "+" || k === "=") { e.preventDefault(); vol(0.1); return; }
if (k === "-" || k === "_") { e.preventDefault(); vol(-0.1); return; }
if (k === "f" || k === "F") { e.preventDefault(); try { QR.showView("search"); } catch (x) { } setTimeout(function () { var i = $("uniSearch"); if (i) i.focus(); }, 120); return; }
if (k === "m" || k === "M") { e.preventDefault(); muteAll(); return; }
if (k === "Escape") { closeTop(); return; }
}
var SHORTCUTS = [
["مسافة", "تشغيل / إيقاف"],
["→ / ←", "الآية السابقة / التالية"],
["+ / −", "الصوت أعلى / أقل"],
["F", "البحث"],
["M", "كتم الصوت"],
["Esc", "خروج / رجوع"]
];
function openHelp() {
try { var tt = $("toast"); if (tt) tt.classList.remove("show"); } catch (e) { }
var back = $("kbdBack");
if (!back) {
back = el("div", "kbd-back");
back.id = "kbdBack";
back.innerHTML = '<div class="kbd-card" role="dialog" aria-modal="true" aria-label="اختصارات لوحة المفاتيح">' +
'<button class="kbd-x" id="kbdX" aria-label="إغلاق">✕</button>' +
'<div class="kbd-h">اختصارات لوحة المفاتيح</div>' +
'<div class="kbd-s">تعمل على الكمبيوتر في المتصفح.</div>' +
'<div class="kbd-list" id="kbdList"></div>' +
'<button class="kbd-ok" id="kbdOk" type="button">حسنًا</button></div>';
document.body.appendChild(back);
var list = $("kbdList");
SHORTCUTS.forEach(function (s) {
var r = el("div", "kbd-row");
r.appendChild(el("kbd", null, s[0]));
r.appendChild(el("span", null, s[1]));
list.appendChild(r);
});
$("kbdX").addEventListener("click", function () { back.hidden = true; });
$("kbdOk").addEventListener("click", function () { back.hidden = true; });
back.addEventListener("click", function (e) { if (e.target === back) back.hidden = true; });
}
back.hidden = false;
}
window.QKBD = { open: openHelp };
function buildEntries() {

var list = document.querySelector("#view-more .morelist");
if (list) {
var oldAb = list.querySelector('[data-ab="1"]');
if (oldAb) oldAb.remove();
}

var set = $("view-settings");
if (set && !$("kbdRow")) {
var row = el("button", "sx-arow kbd-row-btn");
row.id = "kbdRow";
row.type = "button";
row.innerHTML = '<span>اختصارات لوحة المفاتيح</span><b>؟</b>';
row.addEventListener("click", openHelp);
var card = set.querySelector(".card");
if (card && card.parentNode) card.parentNode.insertBefore(row, card.nextSibling); else set.appendChild(row);
}
}
function boot() {
buildRep();
buildEntries();
document.addEventListener("keydown", onKey);

var row = $("repRow");
if (row && !$("abFromBar")) {
var b = el("button", "rep-b ab-from-bar", "قارن");
b.id = "abFromBar";
b.type = "button";
b.setAttribute("aria-label", "قارن قارئين");
b.addEventListener("click", openAB);
(row.querySelector(".rep-line") || row).appendChild(b);
}
document.addEventListener("click", function (e) {
var t = e.target;
if (t && t.closest && t.closest("[data-view]") && !$("view-cmpab")) return;
if (t && t.closest && t.closest(".morelist")) setTimeout(buildEntries, 60);
}, true);
setTimeout(buildEntries, 1200);
setTimeout(buildEntries, 4000);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
})();


(function () {
'use strict';

var DW = 430; 
var ROWS = 15; 
var FS = 23; 
var LH = 2.15; 
var PITCH = FS * LH; 
var PADX = 8, PADT = 6, BAND = 30, PADB = 24;
var DH = Math.round(PADT + BAND + ROWS * PITCH + PADB); 
var CW = DW - PADX * 2; 
var BASMALA = 0.72; 

window.__mfxOn = true;
function $(id) { return document.getElementById(id); }
function qa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

function cardOf(el) {
var p = el;
while (p && !(p.classList && p.classList.contains('card'))) p = p.parentNode;
return p || (el && el.parentNode);
}

function ensure() {
var host = $('qtext');
if (!host) return null;
var card = cardOf(host);
if (!card) return null;
var stage = $('mfxStage');
var page = $('mfxPage');

if (document.querySelectorAll('#mfxStage').length > 1 || document.querySelectorAll('#mfxPage').length > 1) {
card.appendChild(host);
var pn0 = document.querySelector('.mpageno');
if (pn0) card.appendChild(pn0);
qa('#mfxStage,#mfxPage').forEach(function (el) { if (el.parentNode) el.parentNode.removeChild(el); });
stage = null; page = null;
}
if (!stage) { stage = document.createElement('div'); stage.id = 'mfxStage'; }
if (!page) { page = document.createElement('div'); page.id = 'mfxPage'; }
if (stage.parentNode !== card) card.appendChild(stage);
if (page.parentNode !== stage) stage.appendChild(page);
if (host.parentNode !== page) page.appendChild(host);

var pg = host.querySelector('.mpage');
var mh = host.querySelector('.mhead');
if (mh && pg && mh.parentNode !== pg) pg.insertBefore(mh, pg.firstChild);
var pn = host.querySelector('.mpageno') || card.querySelector('.mpageno') || page.querySelector('.mpageno');
if (pn && pn.parentNode !== page) page.appendChild(pn);

fixPageno();

if (card.style.display === 'flex') { card.style.display = ''; card.style.flexDirection = ''; }
host.style.flex = '';
host.style.minHeight = '';
return { card: card, stage: stage, page: page, host: host };
}

function design() {
var host = $('qtext');
if (!host) return;
var pg = host.querySelector('.mpage.mlines.qcf') || host.querySelector('.mpage');
if (!pg) return;
pg.classList.remove('vf-tiny');
var lines = qa('.mline', pg);
lines.forEach(function (l) {
l.style.letterSpacing = '0px';
l.style.wordSpacing = '0px';
l.style.paddingLeft = '0px';
l.style.paddingRight = '0px';
l.style.boxSizing = 'border-box';
l.style.textAlign = 'center';
l.style.textAlignLast = 'center';
});

lines.forEach(function (l) {
if (l.querySelector('[data-ayah="1:1"]')) l.classList.add('mcenter');
});

var ns = Math.round(PITCH * 0.74), nfs = Math.round(PITCH * 0.40), nva = -Math.round(PITCH * 0.10);
qa('.num,.qcfnum', pg).forEach(function (n) {
n.style.setProperty('height', ns + 'px', 'important');
n.style.setProperty('width', ns + 'px', 'important');
n.style.setProperty('font-size', nfs + 'px', 'important');
n.style.setProperty('vertical-align', nva + 'px', 'important');
});

qa('.mline.hdr:not(.band) .qrun', pg).forEach(function (run) {
run.style.removeProperty('font-size');
void run.offsetWidth;
var w = run.offsetWidth;
if (!w) return;
var cur = parseFloat(getComputedStyle(run).fontSize) || FS;
var fs = Math.round(cur * (CW * BASMALA) / w * 100) / 100;
if (!isFinite(fs) || fs <= 0) return;

if (fs > FS * 2.2) return;
if (fs < FS * 0.5) return;
run.style.setProperty('font-size', fs + 'px', 'important');
});
}

function setK(o, k) {
o.page.style.width = DW + 'px';
o.page.style.height = DH + 'px';
o.page.style.transform = 'scale(' + k + ')';
o.stage.style.width = Math.round(DW * k) + 'px';
o.stage.style.height = Math.round(DH * k) + 'px';
}

function fixPageno() {
var pns = document.querySelectorAll('.mpageno');
if (!pns.length) return;
for (var pi = 1; pi < pns.length; pi++) { if (pns[pi].parentNode) pns[pi].parentNode.removeChild(pns[pi]); }
var pn = pns[0];
var curPage = (window.QR && QR.state && QR.state().page) || 0;
if (!curPage) return;
var want = (typeof toArNum === 'function') ? toArNum(curPage) : String(curPage);
if (String(pn.textContent || '').trim() !== want) pn.textContent = want;
}
window.__mfxFixPageno = fixPageno;
function apply() {
var o = ensure();
if (!o) return;
var qv = $('view-quran');
var reading = !!(qv && qv.classList.contains('reading'));
if (reading) {
document.documentElement.classList.add('vf-noscroll');
document.body.classList.add('vf-noscroll');
} else {

document.documentElement.classList.remove('vf-noscroll');
document.body.classList.remove('vf-noscroll');
}
var qbar = document.querySelector('#view-quran .qbar');
var barTop = qbar ? qbar.getBoundingClientRect().top : window.innerHeight;

var miniBar = document.getElementById('mini');
var miniRect = null;
if (miniBar && miniBar.classList.contains('show')) {
miniRect = miniBar.getBoundingClientRect();
if (miniRect.height > 20 && miniRect.top > 100 && miniRect.top < barTop) barTop = miniRect.top;
}

var mpBox = document.querySelector('.mpage.mpimg') || document.querySelector('#qtext .mpage.mpimg');
if (mpBox) {
var mpBottom = miniRect ? Math.round(window.innerHeight - miniRect.top) : 52;
var mpWant = mpBottom + 'px';
try { mpBox.style.setProperty('bottom', mpWant, 'important'); } catch (e) { mpBox.style.bottom = mpWant; }
if (!mpBox.__mfxWatch) {
mpBox.__mfxWatch = 1;
try {
new MutationObserver(function () {
var mb = document.getElementById('mini');
if (!mb || !mb.classList.contains('show')) return;
var mr = mb.getBoundingClientRect();
if (mr.height < 20) return;
var want = Math.round(window.innerHeight - mr.top);
var cur = parseInt(mpBox.style.getPropertyValue('bottom'), 10);
if (cur === want) return;
if (mpBox.__mfxBusy) return;
mpBox.__mfxBusy = 1;
try { mpBox.style.setProperty('bottom', want + 'px', 'important'); } catch (e) {}
setTimeout(function () { mpBox.__mfxBusy = 0; }, 0);
}).observe(mpBox, { attributes: true, attributeFilter: ['style'] });
} catch (e) {}
}
}

if (mpBox) {
var mpImg = mpBox.querySelector('img.mpageimg') || mpBox.querySelector('img');
if (mpImg) {
try {
mpImg.style.setProperty('height', '100%', 'important');
mpImg.style.setProperty('width', 'auto', 'important');
mpImg.style.setProperty('max-width', '100%', 'important');
mpImg.style.setProperty('max-height', '100%', 'important');
mpImg.style.setProperty('margin', '0 auto', 'important');
mpImg.style.setProperty('object-fit', 'contain', 'important');
mpImg.style.setProperty('object-position', 'top center', 'important');
} catch (e) {}
}
}
var rv = document.getElementById('readerView');
var rb = document.querySelector('#readerView .readerbar');
var rvTop = rv ? rv.getBoundingClientRect().top : o.card.getBoundingClientRect().top;
var rbH = rb ? rb.getBoundingClientRect().height : 0;
var limit = barTop - 4;

if (rv && reading) {
var rh = Math.max(200, Math.round(limit - rvTop));
if (Math.abs(rv.clientHeight - rh) > 1) rv.style.height = rh + 'px';
}
var availH = limit - rvTop - rbH - 10;
var availW = o.card.clientWidth - 12;
if (!(availH > 80)) availH = Math.max(120, window.innerHeight - 160);
if (!(availW > 80)) availW = DW;
var kH = availH / DH, kW = availW / DW;
var k = Math.min(kH, kW);
var scrollY = false;

if (kW > kH && kH < 0.45 && kW > 0.3) {

k = Math.min(kW, 1);
scrollY = true;
}
if (!(k > 0.05)) k = 0.05;
if (rv && reading) rv.style.overflowY = scrollY ? 'auto' : '';

setK(o, k);

for (var i = 0; i < (scrollY ? 0 : 3); i++) {
setK(o, k);
var over = o.card.getBoundingClientRect().bottom - limit;
if (over <= 0.5) break;
var nh = DH * k - over;
if (nh < 120) break;
k = Math.round(k * (nh / (DH * k)) * 10000) / 10000;
}
}

var lastPg = null, timer = 0, __runBusy = false;
function run() {
if (__runBusy) return;
__runBusy = true;
try {
var host = $('qtext');
var pg = host && host.querySelector('.mpage');
if (pg && pg !== lastPg) { lastPg = pg; design(); }
apply();
} catch (e) { } finally { __runBusy = false; }
}
function soon(ms) { clearTimeout(timer); timer = setTimeout(run, ms || 40); }
function boot() {
var host = $('qtext');
if (host && window.MutationObserver) {
new MutationObserver(function () { soon(30); }).observe(host, { childList: true });
}
var card = host && host.parentNode;
if (card && window.ResizeObserver) {
try { new ResizeObserver(function () { soon(90); }).observe(card); } catch (e) { }
}
window.addEventListener('resize', function () { soon(120); });
window.addEventListener('orientationchange', function () { soon(320); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { lastPg = null; soon(60); });
[0, 150, 500, 1100, 2000].forEach(function (ms) { setTimeout(run, ms); });
[3000, 6000].forEach(function (ms) { setTimeout(run, ms); }); 
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})();


(function () {
"use strict";
var MEM = {}, ASK = {}, lastKey = "", curEl = null;
function $(id) { return document.getElementById(id); }
function accent() {
var cs = getComputedStyle(document.documentElement);
var v = cs.getPropertyValue("--acc") || cs.getPropertyValue("--accent") || cs.getPropertyValue("--brand");
v = (v || "").trim();
return v || "#142848";
}
function rgba(h, a) {
var m = /^#([0-9a-f]{6})$/i.exec(String(h || "").trim());
if (!m) return "rgba(46,154,144," + a + ")";
var n = parseInt(m[1], 16);
return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
}
function css() {
if ($("qtCss")) return;
var a = accent();
document.documentElement.style.setProperty("--qtbg", rgba(a, 0.42));
document.documentElement.style.setProperty("--qtbd", rgba(a, 0.62));
var st = document.createElement("style");
st.id = "qtCss";
st.textContent = "#view-quran [data-ayah].qtn{border-radius:8px;background:var(--qtbg);" +
"box-shadow:inset 0 0 0 2px var(--qtbd);transition:background .15s linear}";
(document.head || document.documentElement).appendChild(st);
}

function current() {
var ax = $("axAudio");
if (!ax) return null;
var src = ax.getAttribute("src") || "";
if (!src) return null;
var m = /\/(\d{3})\.mp3(?:\?|$)/.exec(src);
if (!m) return null;
var recs = window.AX_RECITERS || [];
for (var i = 0; i < recs.length; i++) {
if (src.indexOf(recs[i].server) === 0) return { rid: recs[i].id, s: parseInt(m[1], 10), ax: ax };
}
return null;
}

var IDX = null, IDXASK = null, BG = {}, BASK = {};
function bundleIndex(cb) {
if (IDX) { cb(IDX); return; }
if (IDXASK) { IDXASK.push(cb); return; }
IDXASK = [cb];
var done = function (j) {
if (j) IDX = j;
var q = IDXASK || []; IDXASK = null;
q.forEach(function (f) { try { f(IDX || null); } catch (e) { } });
};
try {
fetch("data/timings/index.json", { cache: "force-cache" })
.then(function (r) { return r.ok ? r.json() : null; })
.then(done).catch(function () { done(null); });
} catch (e) { done(null); }
}
function gunzipJson(buf) {
if (!("DecompressionStream" in window)) return Promise.resolve(null);
try {
var st = new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"));
return new Response(st).json();
} catch (e) { return Promise.resolve(null); }
}

function bundle(rid, cb) {
if (BG[rid]) { cb(BG[rid]); return; }
if (BASK[rid]) { BASK[rid].push(cb); return; }
BASK[rid] = [cb];
var done = function (j) {
if (j) BG[rid] = j;
var q = BASK[rid] || []; delete BASK[rid];
q.forEach(function (f) { try { f(j || null); } catch (e) { } });
};
bundleIndex(function (idx) {
var e = idx && idx.map ? idx.map[rid] : null;
if (!e || !e.file) { done(null); return; }
fetch(e.file, { cache: "force-cache" })
.then(function (r) { return r.ok ? r.arrayBuffer() : null; })
.then(function (b) { return b ? gunzipJson(b) : null; })
.then(function (j) {
if (!j || !j.surahs) { done(null); return; }
var out = {};
for (var k in j.surahs) {
if (!Object.prototype.hasOwnProperty.call(j.surahs, k)) continue;
var ay = (j.surahs[k] || {}).ayahs || [];
var rows = [];
for (var i = 0; i < ay.length; i++) rows.push([ay[i].n, ay[i].start, ay[i].end]);
if (rows.length) out[String(k)] = rows;
}
done(out);
}).catch(function () { done(null); });
});
}
function load(rid, cb) {
if (MEM[rid]) { cb(MEM[rid]); return; }
if (ASK[rid]) { ASK[rid].push(cb); return; }
ASK[rid] = [cb];
var done = function (j) {
if (j) MEM[rid] = j;
var q = ASK[rid] || []; delete ASK[rid];
q.forEach(function (f) { try { f(j || null); } catch (e) { } });
};
try {
bundle(rid).then(done).catch(function () { done(null); });
} catch (e) { done(null); }
}
function pick(rows, ms) {
var lo = 0, hi = rows.length - 1;
while (lo <= hi) {
var mid = (lo + hi) >> 1, r = rows[mid];
if (ms < r[1]) hi = mid - 1;
else if (ms >= r[2]) lo = mid + 1;
else return r;
}
return hi >= 0 ? rows[hi] : null;
}

var V4 = { basit: 51, husary: 113, minshawi: 107, afasy: 118, maher: 97, sudais: 52,
shuraim: 30, alijaber: 74, ayyub: 104, saadghamdi: 29, ajmi: 5, yaserdosari: 89,
shatri: 4, banna: 116, mustafaisamil: 120, tablawi: 101 };
var W = {}; 
var WASK = {};
var NO = {}; 
var band = null, bandKey = "";
function loadWords(rid, s, cb) {
var k = rid + "|" + s;
if (W[k]) { cb(W[k]); return; }
if (NO[k]) { cb(null); return; } 
if (WASK[k]) { WASK[k].push(cb); return; }
WASK[k] = [cb];
var done = function (rows) {
if (rows) W[k] = rows; else NO[k] = true;
var q = WASK[k] || []; delete WASK[k];
q.forEach(function (f) { try { f(rows || null); } catch (e) { } });
};
var id = V4[rid];
if (!id) { NO[k] = true; done(null); return; }
try {
fetch("https://api.mp3quran.net/v4/recitations/" + id + "/surahs/" + s + "/word-timings")
.then(function (r) { return r.ok ? r.json() : null; })
.then(function (j) { done(j && j.data && j.data.words ? j.data.words : null); })
.catch(function () { done(null); });
} catch (e) { done(null); }
}

function bandEl() {
if (band && document.body.contains(band)) return band;
band = document.createElement("div");
band.id = "qtBand";
band.style.cssText = "position:fixed;pointer-events:none;z-index:5;border-radius:5px;" +
"background:rgba(46,154,144,.34);box-shadow:inset 0 0 0 1px rgba(46,154,144,.60);display:none";
document.body.appendChild(band);
return band;
}
function textNodes(el) {
var out = [], w = document.createTreeWalker(el, 4, null, false), n;
while ((n = w.nextNode())) out.push(n);
return out;
}
function ayahTokens(els) {
var toks = [];
for (var i = 0; i < els.length; i++) {
var nodes = textNodes(els[i]);
for (var j = 0; j < nodes.length; j++) {
var t = nodes[j].nodeValue || "", cur = null;
for (var c = 0; c < t.length; c++) {
var ch = t.charAt(c);
if (/\s/.test(ch)) { if (cur) { toks.push(cur); cur = null; } }
else {
if (!cur) cur = { n: nodes[j], s: c, e: c + 1 };
else cur.e = c + 1;
}
}
if (cur) { toks.push(cur); cur = null; }
}
}
return toks;
}

function wordRangeFrom(els, apiIdx, apiTotal) {
var toks = ayahTokens(els);
if (!toks.length) return null;
var M = toks.length, N = apiTotal || M, k;
if (N <= 1 || M <= 1) k = 0;
else if (N === M) k = apiIdx - 1;
else k = Math.round((apiIdx - 1) * (M - 1) / (N - 1));
if (k < 0) k = 0;
if (k > M - 1) k = M - 1;
var w = toks[k];
try {
var r = document.createRange();
r.setStart(w.n, w.s); r.setEnd(w.n, w.e);
return r;
} catch (e) { return null; }
}
function paintWord(els, s, a, ms) {
var c = current(); if (!c) return;
loadWords(c.rid, s, function (rows) {
if (!rows) return;
var idx = -1, total = 0;
for (var i = 0; i < rows.length; i++) {
var r = rows[i];
if (r[0] !== a) continue;
if (r[1] > total) total = r[1];
if (idx < 0 && ms >= r[2] && ms < r[3]) idx = r[1];
}
if (idx < 0) { if (band) band.style.display = "none"; bandKey = ""; return; }
var key = s + ":" + a + ":" + idx;
if (key === bandKey) return;
var rng = wordRangeFrom(els, idx, total);
if (!rng) return;
var rect = rng.getBoundingClientRect();
if (!rect || !rect.width) return;
var b = bandEl();
b.style.display = "block";
b.style.left = rect.left + "px";
b.style.top = rect.top + "px";
b.style.width = rect.width + "px";
b.style.height = rect.height + "px";
bandKey = key;
});
}
function clear() {
if (curEl && curEl.length) {
for (var ci = 0; ci < curEl.length; ci++) { try { curEl[ci].classList.remove("qtn"); } catch (e) { } }
} else if (curEl) { try { curEl.classList.remove("qtn"); } catch (e) { } }
curEl = null; lastKey = "";
if (band) { band.style.display = "none"; }
bandKey = "";
}
function mark(s, a) {
var key = s + ":" + a;
if (key === lastKey && curEl && curEl.length && document.body.contains(curEl[0])) return;
clear();
lastKey = key;

var els = document.querySelectorAll('#view-quran [data-ayah="' + key + '"]');
if (!els.length) els = document.querySelectorAll('#qtext [data-ayah="' + key + '"]');
var best = null, bestLen = -1;
for (var i = 0; i < els.length; i++) {
els[i].classList.add("qtn");
var L = (els[i].textContent || "").trim().length;
if (L > bestLen) { bestLen = L; best = els[i]; }
}
curEl = els.length ? els : null;
if (els.length) { try { paintWord(els, s, a, lastMs); } catch (e) { } }
}
var lastMs = 0;
function tick() {
var c = current();
if (!c) { clear(); return; }
if (c.ax.paused) { clear(); return; }
load(c.rid, function (j) {
if (!j) return;
var rows = j[String(c.s)];
if (!rows || !rows.length) return;
lastMs = Math.round(c.ax.currentTime * 1000);
var r = pick(rows, lastMs);
if (r) {
mark(c.s, r[0]);
if (curEl && curEl.length) { try { paintWord(curEl, c.s, r[0], lastMs); } catch (e) { } }
}
});
}
function boot() {
css();
setInterval(tick, 400);
document.addEventListener("visibilitychange", function () { if (!document.hidden) tick(); });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
})();


(function () {
"use strict";
var KEY = "qr_h24";
function is24() { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
function set24(v) { try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) { } }
function hm(h, m) {
h = Number(h); m = Number(m);
if (!isFinite(h)) return "—";
if (!isFinite(m)) m = 0;
var mm = (m < 10 ? "0" : "") + m;
if (is24()) return (h < 10 ? "0" : "") + h + ":" + mm;
var suffix = h >= 12 ? "م" : "ص";
var h12 = h % 12; if (h12 === 0) h12 = 12;
return h12 + ":" + mm + " " + suffix;
}
window.QR12 = { is24: is24, set24: set24, hm: hm };

var SEL = "#plist .pitem .t, #nextTime, .p26-j-time, .vf-stamp-time, #qiblaDeg";
function norm(txt) {
var t = String(txt || "").trim();
var m = /^(\d{1,2}):(\d{2})(?:\s*(ص|م))?$/.exec(t);
if (!m) return null;
var h = Number(m[1]);
if (m[3]) { h = h % 12; if (m[3] === "م") h += 12; }
return { h: h, m: Number(m[2]) };
}
function retime() {
var nodes = document.querySelectorAll(SEL);
Array.prototype.forEach.call(nodes, function (el) {

if (!el.dataset.qr12src) {
var v0 = norm(el.textContent);
if (!v0) return;
el.dataset.qr12src = v0.h + ":" + v0.m;
}
var sp = String(el.dataset.qr12src).split(":");
var v = { h: Number(sp[0]), m: Number(sp[1]) };
if (!isFinite(v.h)) return;
var out = hm(v.h, v.m);

if (el.closest && el.closest("#hmPrayers")) out = out.replace(/\s([\u0635\u0645])$/, "$1");
if (el.textContent !== out) el.textContent = out;
});
}
var obs = null;
function watch() {
if (obs || !window.MutationObserver) return;
obs = new MutationObserver(function () { retime(); });
obs.observe(document.body, { childList: true, subtree: true });
}
window.QR12.retime = retime;
function $(id) { return document.getElementById(id); }
function paint() {
try { document.documentElement.classList.toggle("t12", !is24()); } catch (e) { }
var b12 = $("clock12Btn12"), b24 = $("clock24Btn24");
if (b12) b12.classList.toggle("on", !is24());
if (b24) b24.classList.toggle("on", is24());
}
function apply() {
paint();
try { if (window.QR12 && QR12.retime) QR12.retime(); } catch (e) { }

try {
var pr = document.getElementById("hmPrayers");
if (pr) pr.setAttribute("data-sig", "");
var vp = document.getElementById("view-prayer");
if (vp) vp.setAttribute("data-sig", "");
} catch (e) { }

try { if (window.QR && QR.showView) { QR.showView("home"); } } catch (e) { }
try { if (window.QR && QR.showView) { QR.showView("settings"); } } catch (e) { }
}
function build() {
var host = $("view-settings");
if (!host || $("clockCard")) return;
var card = document.createElement("div");
card.className = "card";
card.id = "clockCard";
card.innerHTML =
'<div class="shead"><div class="stitle">نظام الوقت</div><div class="smeta" id="clockMeta">' +
(is24() ? "٢٤ ساعة" : "١٢ ساعة") + '</div></div>' +
'<div class="seg" role="group" aria-label="نظام الوقت">' +
'<button type="button" id="clock12Btn12">١٢ ساعة</button>' +
'<button type="button" id="clock24Btn24">٢٤ ساعة</button>' +
'</div>' +
'<div class="noterow">يطبّق على المواقيت وعدّاد الصلاة القادمة وقائمة الاستماع وأي وقت في التطبيق.</div>';
var f = host.querySelector("footer");
if (f) host.insertBefore(card, f); else host.appendChild(card);
$("clock12Btn12").addEventListener("click", function () { set24(false); var m = $("clockMeta"); if (m) m.textContent = "١٢ ساعة"; apply(); });
$("clock24Btn24").addEventListener("click", function () { set24(true); var m = $("clockMeta"); if (m) m.textContent = "٢٤ ساعة"; apply(); });
paint();
}
setInterval(function () { build(); retime(); watch(); }, 1200);
setTimeout(function(){ retime(); watch(); }, 1500);
document.addEventListener("DOMContentLoaded", build);
setTimeout(build, 500);
})();


(function () {
"use strict";
var MAX = 8, TRY = 16;
function $(id) { return document.getElementById(id); }
function rows() {
var v = $("view-stories");
if (!v) return [];
return Array.prototype.slice.call(v.querySelectorAll(".trow"));
}

function toEn(s) {
return String(s || "").replace(/[\u0660-\u0669]/g, function (d) {
return String(d.charCodeAt(0) - 0x0660);
});
}
function durOf(txt) {
var m = /(\d+):(\d+)/.exec(toEn(txt));
return m ? Number(m[1]) * 60 + Number(m[2]) : 1e9;
}
function qLen() {
try {
var o = JSON.parse(localStorage.getItem("qr_axq_v1") || "{}");
return (o.queue || []).length;
} catch (e) { return 0; }
}
function toast(m) { try { if (window.QR && QR.toast) QR.toast(m); } catch (e) { } }
function addOf(row) {
var bs = row.querySelectorAll("button");
for (var i = 0; i < bs.length; i++) {
if ((bs[i].textContent || "").trim() === "＋") return bs[i];
}
return null;
}

function addStory(r) {
var b = r.querySelector(".ax-add") || addOf(r);
if (b) { b.click(); return true; }
if (window.AX && window.AX.add) {
var id = r.getAttribute("data-story") || "";
if (!id) return false;
var before = qLen();
try { window.AX.add({ k: "story", id: id }); } catch (e) { return false; }
return qLen() > before;
}
return false;
}
function start() {
var list = rows().filter(function (r) { return /صوت/.test(r.textContent || ""); });

if (!list.length && !(window.__blWait > 0)) {
window.__blWait = 1;
try { QR.showView("stories"); } catch (e) { }
setTimeout(function () { window.__blWait = 0; start(); }, 700);
return;
}
if (!list.length) { toast("لا توجد قصص صوتية ظاهرة الآن"); return; }
list.sort(function (a, b) { return durOf(a.textContent) - durOf(b.textContent); });

if (!list[0].querySelector(".ax-add") && window.AX && window.AX.decorate) {
try { window.AX.decorate(); } catch (e) { }
}
var ready = !!(window.AX || list[0].querySelector(".ax-add") || addOf(list[0]));
if (!ready && !(window.__blT > 9)) {
window.__blT = (window.__blT || 0) + 1;
setTimeout(start, 400);
return;
}
window.__blT = 0;
var before = qLen(), added = 0;
list.slice(0, TRY).forEach(function (r) {
if (added >= MAX) return;
if (!addStory(r)) return;
added = qLen() - before;
});
toast(added ? ("أُضيفت " + added + " قصة — نشغّل القائمة") : "القائمة ممتلئة أو لا يوجد ما يُضاف");
if (!added) return;
setTimeout(function () {
try { QR.showView("queue"); } catch (e) { }
setTimeout(function () {
var p = $("axQPlay");
if (p) p.click();
}, 600);
}, 500);
}
function css() {
if ($("busyCss")) return;
var st = document.createElement("style");
st.id = "busyCss";
st.textContent =
"#busyBtn{display:block;width:calc(100% - 28px);margin:10px 14px 4px;padding:12px;border-radius:14px;" +
"border:1px solid rgba(46,154,144,.45);background:rgba(46,154,144,.14);color:inherit;font:inherit;" +
"font-size:14px;font-weight:700;text-align:center}" +
"#busyBtn small{display:block;font-weight:400;font-size:11px;opacity:.7;margin-top:4px}";
(document.head || document.documentElement).appendChild(st);
}
function build() {
var v = $("view-stories");
if (!v || $("busyBtn")) return;
css();
var b = document.createElement("button");
b.id = "busyBtn";
b.type = "button";
b.innerHTML = "اسمع وأنت مشغول<small>أقصر ثماني قصص صوتية متتابعة — للمشي أو القيادة</small>";
b.addEventListener("click", start);
v.insertBefore(b, v.firstChild);
}
setInterval(build, 2000);
setTimeout(build, 1200);
window.QR_BUSY = { start: start, durOf: durOf };
})();


(function () {
"use strict";
var $ = function (id) { return document.getElementById(id); };
var SEC = [
{ key: "morning", t: "أذكار الصباح", d: "من الفجر إلى الضحى" },
{ key: "evening", t: "أذكار المساء", d: "من العصر إلى المغرب" },
{ key: "sleep", t: "أذكار النوم", d: "قبل النوم" },
{ key: "post", t: "أذكار بعد الصلاة", d: "بعد كل صلاة مفروضة", panel: "pxPostWrap" },
{ key: "more", t: "أذكار أخرى", d: "حج وعمرة · طعام ونوم · سفر · ختم القرآن", panel: "p26Wrap" }
];
var open = null;
function view() { return $("view-adhkar"); }
function progCard() {
var v = view(); if (!v) return null;
var p = $("adhkarProgress");
return p ? p.closest(".card") : null;
}
function setState(sec) {
var v = view(); if (!v) return;
var secs = $("adhSecs"), list = $("adhkarList"), src = $("adhkarSrc"), pc = progCard();
var head = v.querySelector(".v2-phead");
open = sec || null;
v.classList.toggle("adh-open", !!sec);
var panel = sec && sec.panel ? $(sec.panel) : null;
Array.prototype.forEach.call(v.children, function (el) {
if (el === head) { el.hidden = false; return; }
if (el === secs) { el.hidden = !!sec; return; }
if (panel) { el.hidden = el !== panel; return; }
if (el === list || el === src || el === pc) { el.hidden = !sec; return; }
el.hidden = true;
});
var tt = v.querySelector(".v2-phead b");
if (tt) tt.textContent = sec ? sec.t : "الأذكار";
}
function counts() {
var out = {};
var st = null;
try { st = (window.S && S.adhkar) || null; } catch (e) { }
if (!st) { try { st = JSON.parse(localStorage.getItem("qr_adhkar") || "{}"); } catch (e) { st = {}; } }
return st || {};
}
function build() {
var v = view(); if (!v) return;
if ($("adhSecs")) { if (!open) setState(null); return; }
var box = document.createElement("div");
box.id = "adhSecs";
box.className = "adh-secs";
SEC.forEach(function (s) {
var b = document.createElement("button");
b.type = "button";
b.className = "adh-sec";
b.setAttribute("data-sec", s.key);
b.innerHTML = '<b>' + s.t + '</b><span>' + s.d + '</span><i class="adh-sec-go">‹</i>';
b.addEventListener("click", function () {
if (s.key === "more") { var po = $("p26Portal"); if (po) po.click(); }
else { var seg = v.querySelector('.seg button[data-period="' + s.key + '"]'); if (seg) seg.click(); }
setTimeout(function () { setState(s); try { window.scrollTo(0, 0); } catch (e) { } }, 60);
});
box.appendChild(b);
});
var head = v.querySelector(".v2-phead");
if (head && head.nextSibling) v.insertBefore(box, head.nextSibling);
else v.insertBefore(box, v.firstChild);

var back = v.querySelector(".v2-back");
if (back && !back.__adhHook) {
back.__adhHook = 1;
back.addEventListener("click", function (e) {
if (open) { e.preventDefault(); e.stopPropagation(); setState(null); try { window.scrollTo(0, 0); } catch (x) { } }
}, true);
}
setState(null);
}
setInterval(build, 1200);
document.addEventListener("DOMContentLoaded", build);
setTimeout(build, 500);
window.QR_ADH_SECTIONS = { build: build, setState: setState };
})();


(function () {
"use strict";
var $ = function (id) { return document.getElementById(id); };
function build() {
var host = $("sxMoreList") || document.querySelector("#view-more .morelist");
if (!host || $("moreTawashihTile")) return;
var anchor = null;
Array.prototype.forEach.call(host.querySelectorAll("button"), function (b) {
if (/رواد الإذاعة/.test(b.textContent || "")) anchor = b;
});
var b = document.createElement("button");
b.type = "button";
b.id = "moreTawashihTile";
b.textContent = "تواشيح وابتهالات";
b.addEventListener("click", function () {
var v = document.getElementById("view-tawashih");
if (v) v.style.display = ""; 
try { QR.showView("tawashih"); } catch (e) { }
try { window.scrollTo(0, 0); } catch (e) { }
});
if (anchor && anchor.parentNode === host) host.insertBefore(b, anchor.nextSibling);
else host.appendChild(b);
}
setInterval(build, 1500);
document.addEventListener("DOMContentLoaded", build);
setTimeout(build, 700);
})();


(function () {
"use strict";
var K = "qr_qfont";
var FONTS = [
{ id: "amiri", name: "أميري قرآن" },
{ id: "naskh", name: "نسخ" },
{ id: "scheh", name: "شيرازادي" }
];
function $(id) { return document.getElementById(id); }
function get() { try { var v = localStorage.getItem(K); return (v === "naskh" || v === "scheh") ? v : "amiri"; } catch (e) { return "amiri"; } }
function toast(m) { try { if (window.QR && QR.toast) QR.toast(m); } catch (e) { } }
function apply() {
var id = get();
if (id === "amiri") document.documentElement.removeAttribute("data-qfont");
else document.documentElement.setAttribute("data-qfont", id);
var nm = $("qfName");
if (nm) {
for (var i = 0; i < FONTS.length; i++) if (FONTS[i].id === id) nm.textContent = FONTS[i].name;
}
paint();
}
function paint() {
var row = $("qfRow");
if (!row) return;
var id = get();
var bs = row.querySelectorAll("button");
for (var i = 0; i < bs.length; i++) {
var on = bs[i].getAttribute("data-qf") === id;
bs[i].classList.toggle("on", on);
bs[i].setAttribute("aria-pressed", on ? "true" : "false");
}
}
function build() {
if ($("qfRow")) return;
var themeRow = $("themeRow");
if (!themeRow) return;
var card = themeRow.closest ? themeRow.closest(".card") : null;
if (!card || !card.parentNode) return;
var wrap = document.createElement("div");
wrap.className = "card";
wrap.id = "qfCard";
wrap.innerHTML =
'<div class="shead"><div class="stitle">خط النص القرآني</div><div class="smeta" id="qfName">أميري قرآن</div></div>' +
'<div class="themes" id="qfRow"></div>' +
'<p class="smeta" style="margin:8px 2px 0;line-height:1.7">الخطوط الثلاثة بترخيص SIL Open Font License 1.1. الاختيار يؤثر على نص القرآن في القراءة والتلاوة والتفاسير، لا على صفحات المصحف.</p>';
card.parentNode.insertBefore(wrap, card.nextSibling);
var row = $("qfRow");
FONTS.forEach(function (f) {
var b = document.createElement("button");
b.className = "themebtn";
b.setAttribute("data-qf", f.id);
b.setAttribute("role", "button");
b.setAttribute("aria-label", "خط " + f.name);
b.innerHTML = '<span>' + f.name + '</span>';
b.addEventListener("click", function () {
try { localStorage.setItem(K, f.id); } catch (e) { }
apply();
toast("الخط: " + f.name);
});
row.appendChild(b);
});
apply();
}
function boot() {
apply();
build();
var v = document.getElementById("view-settings");
if (v) {
var mo = new MutationObserver(function () { if (!$("qfRow")) build(); else paint(); });
mo.observe(v, { childList: true, subtree: true });
}
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
window.QF = { apply: apply, build: build, get: get };
})();


(function(){
"use strict";
if (window.__qword) return;
window.__qword = 1;
var REC = {"ar.alafasy":7, "ar.husary":6, "ar.minshawi":9, "ar.abdulbasitmurattal":2, "ar.abdurrahmaansudais":3};
var MAP = {}, WAIT = {}, LAST = null, ON = null;
function qstate(){ try { return (window.QR && QR.state && QR.state().S.quran) || null; } catch(e){ return null; } }
function rid(){ var q = qstate(); return (q && REC[q.reciter]) ? REC[q.reciter] : null; }
function vkey(){ var q = qstate(); if (!q || !q.surah || !q.ayah) return null; return q.surah + ":" + q.ayah; }
function audio(){ return window.qAudio || null; }
function load(surah, cb){
var r = rid(); if (!r) { cb(null); return; }
var k = r + ":" + surah;
if (MAP[k]) { cb(MAP[k]); return; }
if (WAIT[k]) { WAIT[k].push(cb); return; }
WAIT[k] = [cb];
var done = function(m){ var q = WAIT[k] || []; delete WAIT[k]; if (m) MAP[k] = m; for (var i = 0; i < q.length; i++) { try { q[i](m); } catch(e){} } };
try {
fetch("https://api.qurancdn.com/api/qdc/audio/reciters/" + r + "/audio_files?chapter=" + surah + "&segments=true", {cache:"force-cache"})
.then(function(x){ return x.json(); })
.then(function(j){
var m = {}, af = (j.audio_files || [])[0] || {}, vt = af.verse_timings || [];
for (var i = 0; i < vt.length; i++){ var v = vt[i]; if (v.segments && v.segments.length) m[v.verse_key] = {f:v.timestamp_from, t:v.timestamp_to, s:v.segments}; }
done(m);
})
.catch(function(){ done(null); });
} catch(e) { done(null); }
}
function clear(){
if (ON) { try { ON.className = "qw"; } catch(e){} }
ON = null; LAST = null;
}

function split(sp){
if (sp.getAttribute("data-qws")) return;
var t = sp.textContent || "", n = t.length;
if (!n) return;
var frag = document.createDocumentFragment();
for (var i = 0; i < n; i++){
var e = document.createElement("span");
e.className = "qw";
e.textContent = t.charAt(i);
frag.appendChild(e);
}
sp.textContent = "";
sp.appendChild(frag);
sp.setAttribute("data-qws", "1");
}
function paint(key, wi){
var host = document.getElementById("qtext");
if (!host) { clear(); return; }
var spans = host.querySelectorAll('[data-ayah="' + key + '"].qrun');
if (!spans.length) { clear(); return; }

var sp = null, off = 0, a = 0;
for (var i = 0; i < spans.length; i++){
var L = (spans[i].textContent || "").length;
if (wi <= a + L) { sp = spans[i]; off = L - (wi - a); break; }
a += L;
}
if (!sp) { clear(); return; }
split(sp);
var target = sp.children[off];
if (!target) { clear(); return; }
if (ON === target) { LAST = {key:key, wi:wi}; return; }
if (ON) ON.className = "qw";
target.className = "qw qw-on";
ON = target;
LAST = {key:key, wi:wi};
}
function tick(){
var a = audio();
if (!a || a.paused || !a.duration) { clear(); return; }
var k = vkey(); if (!k) { clear(); return; }
var surah = parseInt(k.split(":")[0], 10);
load(surah, function(m){
if (!m || !m[k]) { clear(); return; }
var v = m[k], dq = (v.t - v.f) / 1000;
if (!(dq > 0)) { clear(); return; }
var sc = a.duration / dq, t = a.currentTime, wi = 0;
for (var i = 0; i < v.s.length; i++){
var s = (v.s[i][1] - v.f) / 1000 * sc, e = (v.s[i][2] - v.f) / 1000 * sc;
if (t >= s - 0.08 && t < e + 0.02) { wi = v.s[i][0]; break; }
}
if (!wi) { clear(); return; }
paint(k, wi);
});
}
function bind(){
var a = audio();
if (!a) { setTimeout(bind, 700); return; }
if (a.__qwBound) return;
a.__qwBound = 1;
a.addEventListener("timeupdate", tick);
a.addEventListener("seeked", tick);
a.addEventListener("pause", clear);
a.addEventListener("ended", clear);
a.addEventListener("loadedmetadata", tick);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
else bind();
})();


(function(){
"use strict";
if (window.__dateconv) return;
window.__dateconv = 1;
var HM = ["محرم","صفر","ربيع الأول","ربيع الآخر","جمادى الأولى","جمادى الآخرة","رجب","شعبان","رمضان","شوال","ذو القعدة","ذو الحجة"];
var GM = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
var AR = "0123456789";
function ar(n){ return String(n).replace(/[0-9]/g, function(d){ return AR[+d]; }); }
function lat(s){ return String(s).replace(/[٠-٩]/g, function(d){ return String(AR.indexOf(d)); }).replace(/[^\d]/g,""); }
function hijriOf(date){
var f = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {day:"numeric", month:"numeric", year:"numeric", timeZone:"UTC"});
var p = f.formatToParts(date), o = {};
p.forEach(function(x){ o[x.type] = x.value; });
return {y:+o.year, m:+o.month, d:+o.day};
}
function gregOfHijri(hy, hm, hd){
var gy = Math.round(hy * 0.970224 + 621.57);
var guess = new Date(Date.UTC(gy, 0, 1));
var base = guess.getTime();
for (var k = -420; k <= 460; k++){
var d = new Date(base + k*86400000);
var h = hijriOf(d);
if (h.y === hy && h.m === hm && h.d === hd) return d;
}
return null;
}
var CSS_ADDED = false;
function ensureCss(){
if (CSS_ADDED) return;
CSS_ADDED = true;
var st = document.createElement("style");
st.textContent = [
"#dcOv{position:fixed;inset:0;background:rgba(0,0,0,.55);display:none;z-index:2147482000;align-items:flex-end;justify-content:center}",
"#dcOv.on{display:flex}",
"#dcCard{width:100%;max-width:520px;background:var(--card,#0b2b21);color:var(--txt,#f1f6ef);border:1px solid var(--line,rgba(46,154,144,.22));border-radius:20px 20px 0 0;padding:16px 16px 22px;box-sizing:border-box;font-family:inherit}",
"@media(min-width:560px){#dcOv{align-items:center}#dcCard{border-radius:20px}}",
"#dcCard h3{margin:0 0 4px;font-size:16px;font-weight:800}",
"#dcCard .dcsub{font-size:12px;opacity:.72;margin-bottom:12px}",
"#dcDir{display:flex;gap:8px;margin-bottom:12px}",
"#dcDir button{flex:1;padding:9px 6px;border-radius:12px;border:1px solid var(--line,rgba(46,154,144,.22));background:transparent;color:inherit;font:inherit;font-size:12.5px;cursor:pointer}",
"#dcDir button.on{background:var(--gold,#142848);color:#04231d;font-weight:800;border-color:transparent}",
"#dcRow{display:flex;gap:8px;margin-bottom:12px}",
"#dcRow .fld{flex:1;min-width:0}",
"#dcRow label{display:block;font-size:11px;opacity:.7;margin-bottom:4px}",
"#dcRow input,#dcRow select{width:100%;box-sizing:border-box;padding:10px 8px;border-radius:12px;border:1px solid var(--line,rgba(46,154,144,.22));background:var(--card2,#0f3529);color:inherit;font:inherit;font-size:14px}",
"#dcOut{background:var(--card2,#0f3529);border:1px solid var(--line,rgba(46,154,144,.22));border-radius:14px;padding:12px;font-size:14px;line-height:1.7;min-height:22px}",
"#dcOut b{color:var(--gold,#142848)}",
"#dcErr{color:#ff9a8a;font-size:12.5px;margin-top:8px;min-height:16px}",
"#dcClose{margin-top:12px;width:100%;padding:12px;border-radius:14px;border:0;background:var(--gold,#142848);color:#04231d;font:inherit;font-weight:800;font-size:14px;cursor:pointer}"
].join("\n");
document.head.appendChild(st);
}
var DIR = "h2g";
function build(){
ensureCss();
var ov = document.createElement("div"); ov.id = "dcOv";
ov.innerHTML =
'<div id="dcCard" role="dialog" aria-modal="true" aria-label="محوّل التاريخ">' +
'<h3>محوّل التاريخ</h3>' +
'<div class="dcsub" id="dcToday"></div>' +
'<div id="dcDir">' +
'<button type="button" data-dir="h2g" class="on">هجري ← ميلادي</button>' +
'<button type="button" data-dir="g2h">ميلادي ← هجري</button>' +
'</div>' +
'<div id="dcRow">' +
'<div class="fld"><label>اليوم</label><input id="dcD" inputmode="numeric" maxlength="2" value=""></div>' +
'<div class="fld"><label>الشهر</label><select id="dcM"></select></div>' +
'<div class="fld"><label>السنة</label><input id="dcY" inputmode="numeric" maxlength="4" value=""></div>' +
'</div>' +
'<div id="dcOut"></div>' +
'<div id="dcErr"></div>' +
'<button type="button" id="dcClose">حسنًا</button>' +
'</div>';
document.body.appendChild(ov);
ov.addEventListener("click", function(e){ if (e.target === ov) close(); });
ov.querySelector("#dcClose").addEventListener("click", close);
ov.querySelectorAll("#dcDir button").forEach(function(b){
b.addEventListener("click", function(){
DIR = b.getAttribute("data-dir");
ov.querySelectorAll("#dcDir button").forEach(function(x){ x.classList.toggle("on", x === b); });
fillMonths(); prefill(); calc();
});
});
["dcD","dcY"].forEach(function(id){
var el = ov.querySelector("#"+id);
el.addEventListener("input", function(){
var v = ar(lat(el.value));
if (el.value !== v){ el.value = v; }
calc();
});
});
ov.querySelector("#dcM").addEventListener("change", calc);
}
function fillMonths(){
var sel = document.getElementById("dcM");
var names = DIR === "h2g" ? HM : GM;
sel.innerHTML = "";
names.forEach(function(n, i){
var o = document.createElement("option");
o.value = String(i+1); o.textContent = n; sel.appendChild(o);
});
}
function prefill(){
var now = new Date();
if (DIR === "h2g"){
var h = hijriOf(now);
document.getElementById("dcD").value = ar(h.d);
document.getElementById("dcM").value = String(h.m);
document.getElementById("dcY").value = ar(h.y);
} else {
document.getElementById("dcD").value = ar(now.getUTCDate());
document.getElementById("dcM").value = String(now.getUTCMonth()+1);
document.getElementById("dcY").value = ar(now.getUTCFullYear());
}
}
function todayLine(){
var now = new Date();
var h = hijriOf(now);
var g = {d:now.getUTCDate(), m:now.getUTCMonth()+1, y:now.getUTCFullYear()};
return "اليوم: " + ar(h.d) + " " + HM[h.m-1] + " " + ar(h.y) + " هـ · " + ar(g.d) + " " + GM[g.m-1] + " " + ar(g.y) + " م";
}
function calc(){
var err = document.getElementById("dcErr"), out = document.getElementById("dcOut");
err.textContent = ""; out.textContent = "";
var d = +lat(document.getElementById("dcD").value);
var m = +document.getElementById("dcM").value;
var y = +lat(document.getElementById("dcY").value);
if (!d || !m || !y){ out.textContent = "اكتب اليوم والشهر والسنة."; return; }
if (DIR === "h2g"){
if (y < 1200 || y > 1600){ err.textContent = "يجب أن تكون السنة الهجرية بين 1200 و1600."; return; }
if (d < 1 || d > 30){ err.textContent = "يجب أن يكون اليوم من 1 إلى 30."; return; }
var g = gregOfHijri(y, m, d);
if (!g){ err.textContent = "هذا التاريخ غير موجود في تقويم أم القرى."; return; }
out.innerHTML = "<b>" + ar(d) + " " + HM[m-1] + " " + ar(y) + " هـ</b> = " +
ar(g.getUTCDate()) + " " + GM[g.getUTCMonth()] + " " + ar(g.getUTCFullYear()) + " م";
} else {
if (y < 1900 || y > 2200){ err.textContent = "يجب أن تكون السنة الميلادية بين 1900 و2200."; return; }
if (d < 1 || d > 31){ err.textContent = "يجب أن يكون اليوم من 1 إلى 31."; return; }
var dt = new Date(Date.UTC(y, m-1, d, 12));
if (dt.getUTCMonth() !== m-1){ err.textContent = "هذا الشهر لا يتضمن " + ar(d) + " يوم."; return; }
var hh = hijriOf(dt);
out.innerHTML = "<b>" + ar(d) + " " + GM[m-1] + " " + ar(y) + " م</b> = " +
ar(hh.d) + " " + HM[hh.m-1] + " " + ar(hh.y) + " هـ";
}
}
function open(){
if (!document.getElementById("dcOv")) build();
document.getElementById("dcToday").textContent = todayLine();
fillMonths(); prefill(); calc();
document.getElementById("dcOv").classList.add("on");
}
function close(){ var o = document.getElementById("dcOv"); if (o) o.classList.remove("on"); }
window.DATECONV = {open:open, close:close};
function addCard(){
var more = document.getElementById("view-more");
if (!more || document.getElementById("dcCardBtn")) return;
var anchor = null;
var btns = more.querySelectorAll("button");
for (var i = 0; i < btns.length; i++){ if ((btns[i].textContent||"").indexOf("أدعية مختارة") === 0) anchor = btns[i]; }
if (!anchor) anchor = btns[btns.length-1];
var b = document.createElement("button");
b.type = "button"; b.id = "dcCardBtn";
b.innerHTML = 'محوّل التاريخ<span class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"></path></svg></span>';
b.addEventListener("click", open);
if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(b, anchor.nextSibling);
else more.appendChild(b);
}
function boot(){ addCard(); setTimeout(addCard, 1500); }
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
})();


(function(){
"use strict";
var LIST = null, PENDING = false;
var ARD = "0123456789";
function ar(n){ return String(n).replace(/\d/g, function(d){ return ARD[+d]; }); }
function norm(s){
s = String(s == null ? "" : s);
s = s.replace(/[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED\u0640]/g, "");
s = s.replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627").replace(/\u0649/g, "\u064A").replace(/\u0629/g, "\u0647");
s = s.replace(/[^\u0621-\u064A0-9\s]/g, " ").replace(/\s+/g, " ").trim();
return s;
}
function bare(s){ return norm(s).replace(/^ال/, ""); }
function load(cb){
if(LIST){ cb(LIST); return; }
var done = function(j){ if(j && j.length === 114){ LIST = j; cb(j); } else cb(null); };
try{
var c = JSON.parse(localStorage.getItem("qr_surah_list_v2") || "null");
if(c && c.length === 114){ LIST = c; cb(c); return; }
}catch(e){}
if(PENDING) return;
PENDING = true;
fetch("quran/surahs.json").then(function(r){ return r.json(); }).then(function(j){
PENDING = false;
try{ if(j && j.length === 114) localStorage.setItem("qr_surah_list_v2", JSON.stringify(j)); }catch(e){}
done(j);
}).catch(function(){ PENDING = false; cb(null); });
}
function matches(list, q){
var nq = norm(q), bq = bare(q), out = [];
if(!nq) return out;
for(var i=0;i<list.length;i++){
var s = list[i], nm = norm(s.name), bn = bare(s.name);
var hit = nm.indexOf(nq) > -1 || bn.indexOf(bq) > -1 || String(s.number) === nq;
if(!hit && (s.englishName||"").toLowerCase().indexOf(nq.toLowerCase()) > -1) hit = true;
if(hit) out.push(s);
if(out.length >= 6) break;
}
return out;
}
function box(){
var host = document.getElementById("uniResults");
if(!host) return null;
var b = document.getElementById("surahQuick");
if(!b){ b = document.createElement("div"); b.id = "surahQuick"; }
if(b.parentNode !== host) host.insertBefore(b, host.firstChild);
return b;
}
function render(q){
load(function(list){
var b = box();
if(!b) return;
if(!list){ b.innerHTML = ""; return; }
var hits = matches(list, q);
if(!hits.length){ b.innerHTML = ""; return; }
var html = '<div class="uni-grp">سور</div>';
hits.forEach(function(s){
html += '<button type="button" class="uni-res" data-s="' + s.number + '" data-quick="1">' +
'<span class="uni-k">سورة</span>' +
'<span class="uni-t">' + s.name + '</span>' +
'<span class="uni-s">رقم ' + ar(s.number) + ' · ' + ar(s.numberOfAyahs) + ' آية</span></button>';
});
b.innerHTML = html;
});
}
var tmr = null;
document.addEventListener("input", function(e){
var el = e.target;
if(!el || el.id !== "uniSearch") return;
var q = el.value || "";
clearTimeout(tmr);
if(!q.trim()){ var b = document.getElementById("surahQuick"); if(b) b.innerHTML = ""; return; }
tmr = setTimeout(function(){ render(q); }, 120);
}, true);
load(function(){});

var guard = false;
function ensure(){
if(guard) return;
var host = document.getElementById("uniResults");
if(!host) return;
var inp = document.getElementById("uniSearch");
var q = inp ? (inp.value || "") : "";
if(!q.trim()) return;
var b = document.getElementById("surahQuick");
if(b && b.parentNode === host && host.firstChild === b) return;
guard = true;
render(q);
setTimeout(function(){ guard = false; }, 40);
}
var mo = new MutationObserver(function(){ ensure(); });
function startObs(){ var host = document.getElementById("uniResults"); if(host) mo.observe(host, { childList: true }); }
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", startObs); else startObs();
})();


(function () {
"use strict";
if (window.__lx) return;
window.__lx = 1;
var CSS = [

".lx-hide{display:none!important}",

"#view-home.active{display:flex!important;flex-direction:column}",
"#view-home>*{order:9}",
"#view-home>.v2-strip{order:1}",
"#view-home>.hero{order:2}",
"#view-home>.hsearch{order:3}",
"#view-home>.v2-tiles{order:4}",
"#view-home>.contcard{order:5}",
"#view-home>.lx-wird{order:6}",
"#view-home>.lx-daily{order:7}",
"#view-home>.s-home-verse{order:7}",
"#view-home>.p25-dhrow{order:7}",
"#view-home>.duo{order:8}",

"#view-home .v2-row{display:none!important}",
"#view-home .v2-strip{padding:10px 12px!important;margin-bottom:6px!important}",
"#view-home .lx-cnt{padding:8px 12px!important;margin:0 0 12px!important;border-radius:14px!important}",
"#view-home .lx-cnt *{font-size:13px!important;line-height:1.5!important}",
"#view-home .lx-cnt [class*='num'],#view-home .lx-cnt b{font-size:15px!important}",

"#view-home .contcard .conthd{cursor:pointer}",
"#view-home .contcard #contRows > *:nth-child(n+2){display:none!important}",
"#view-home .contcard .lx-cont-more{display:inline-block!important}",
"#view-home .lx-cont-more{display:inline-block;margin-top:8px;background:transparent;border:0;color:var(--gold,#c8a45c);font:inherit;font-size:12px;padding:4px 2px;cursor:pointer;text-decoration:underline}",

"#view-home .lx-wird .ring{display:none!important}",
"#view-home .lx-wird .wstrk-cols{display:none!important}",
"#view-home .lx-wird .wirdfoot{display:none!important}",
"#view-home .lx-wird .wstrk-note{display:none!important}",
"#view-home .lx-wird .wirdtop{margin:2px 0 6px!important}",
"#view-home .lx-wird .wstrk{display:none!important}",
"#view-home .lx-wird .wirdshare,#view-home .lx-wird .wirdfoot2{display:none!important}",
"#view-home .lx-wird .wirdbtns{margin-top:6px!important}",
"#view-home .lx-wird .wirdnum small{font-size:11px}",

"#view-home .lx-daily{display:grid!important;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 10px}",
"#view-home .lx-daily .s-home-verse{margin:0!important;padding:10px!important;min-height:0!important}",
"#view-home .lx-daily .s-home-verse p,#view-home .lx-daily .s-home-verse .svtext{font-size:13px!important;line-height:1.6!important;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",
"#view-home .lx-daily .p25-dhrow{grid-column:1/-1;margin:0!important;padding:6px 10px!important}",

".hsearch-stick.lx-hs-off{display:none!important}",

".view{padding-bottom:118px!important}",

"#iosInstall.lx-banner{padding:5px 10px!important;font-size:12px!important;line-height:1.35!important;border-radius:12px!important;left:8px!important;right:8px!important;max-width:none!important}",
"#iosInstall.lx-banner .iosinst-t{font-size:12px!important}",

"#view-adhkar .seg{display:none!important}",

"#qrPageImg.mpage{left:0!important;right:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:#fff!important}",
"#qrPageImg.mpage img.mpageimg{width:100%!important;max-width:100%!important;height:100%!important;max-height:100%!important;object-fit:contain!important;object-position:center top!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important}",
"#view-quran.reading .card{padding:0!important;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:transparent!important}",
"#view-quran.reading .wrap,#view-quran.reading .viewhead{padding-top:0!important;margin-top:0!important}",
"#qtext.mpagehost{overflow:hidden!important}",

"#view-quran .lx-note{display:none!important}",

".nav .lbl{letter-spacing:0}"
].join("\n");
function once(id, tag, txt) {
if (document.getElementById(id)) return document.getElementById(id);
var e = document.createElement(tag || "style");
e.id = id;
if (txt != null) e.textContent = txt;
(tag === "style" ? document.head : document.body).appendChild(e);
return e;
}
function $(s, r) { return (r || document).querySelector(s); }
function all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function T(e) { return e ? (e.textContent || "").replace(/\s+/g, " ").trim() : ""; }
function hide(e) { if (e) e.classList.add("lx-hide"); }
function nav(v) { try { if (window.QR && QR.showView) QR.showView(v); } catch (e) { } }

function fixNav() {
var n = $("nav.nav");
if (!n) return;
var q = n.querySelector('[data-view="quran"]');
if (q) {
var l = q.querySelector(".lbl"); if (l) l.textContent = "المصحف";
q.setAttribute("aria-label", "المصحف");
}
var r = n.querySelector('[data-view="radio"]');
if (r) {
var l2 = r.querySelector(".lbl"); if (l2) l2.textContent = "الاستماع";
r.setAttribute("aria-label", "الاستماع");
}
var f = n.querySelector('[data-view="favorites"]');
if (f && f.parentNode) f.parentNode.removeChild(f);
}

function fixHome() {
var h = document.getElementById("view-home");
if (!h) return;
var strip = $(".v2-strip", h);
var hero = $(".hero", h);
var tiles = $(".v2-tiles", h);
var cont = $(".contcard", h);
if (!cont) cont = all(":scope > *", h).filter(function (c) { return /استكمل/.test(T(c)) && /card/.test(c.className); })[0] || null;
var duo = $(".duo", h);
var search = $(".hsearch", h);

var cnt = null;
all(":scope > *", h).forEach(function (c) { if (!cnt && /باقي على/.test(T(c))) cnt = c; });
if (cnt) { cnt.classList.add("lx-cnt"); }

if (cont) {
var rows = all("#contRows > *", cont);
rows.slice(1).forEach(hide);
var hd = $(".conthd", cont);
if (hd && !$(".lx-cont-more", cont)) {
var b = document.createElement("button");
b.type = "button";
b.className = "lx-cont-more";
b.textContent = "كل ما فتحته";
b.addEventListener("click", function () { nav("quran"); });
cont.appendChild(b);
}
}

var wird = all(":scope > *", h).filter(function (c) { return /ورد اليوم/.test(T(c)) && c.classList.contains("card"); })[0];
if (wird) {
wird.classList.add("lx-wird");
all("button", wird).forEach(function (b) { if (/شارك|نسخ/.test(T(b))) hide(b); });
}

var dhrow = $(".p25-dhrow", h);
if (dhrow) dhrow.classList.add("lx-dhrow");

var stlist = $(".stlist", h);
if (stlist) {
hide(stlist);
var ttl = stlist.previousElementSibling;
if (ttl && /إذاعات مباشرة/.test(T(ttl))) hide(ttl);
}
all(":scope > .dcard", h).forEach(hide); 

}

function fixFavorites() {
var h = document.getElementById("view-home");
if (h && !h.getAttribute("data-lx-fav")) {
h.setAttribute("data-lx-fav", "1");
var cards = all(".duo .dcard", h);
cards.forEach(function (c) {
if (!/المفضلة/.test(T(c))) return;
var hd = $(".dh", c) || c;
hd.style.cursor = "pointer";
hd.setAttribute("role", "button");
hd.setAttribute("aria-label", "المفضلة");
hd.addEventListener("click", function (e) { e.preventDefault(); nav("favorites"); });
});
}

var more = document.getElementById("view-more");
if (more && !document.getElementById("lxFavRow")) {
var host = $(".morelist", more) || more;
var b = document.createElement("button");
b.id = "lxFavRow";
b.type = "button";
b.innerHTML = 'المفضلة<span class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></span>';
b.addEventListener("click", function () { nav("favorites"); });
host.appendChild(b);
}
}

var AR = "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669";
var FA = "\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9";
var DIG = new RegExp("[" + AR + FA + "]", "");
function lat(s) {
var o = "";
for (var i = 0; i < s.length; i++) {
var c = s.charCodeAt(i), d = -1;
if (c >= 0x0660 && c <= 0x0669) d = c - 0x0660;
else if (c >= 0x06F0 && c <= 0x06F9) d = c - 0x06F0;
o += d < 0 ? s.charAt(i) : String(d);
}
return o;
}
var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, SELECT: 1, OPTION: 1, SVG: 1 };
function latScope(root) {
if (!root) return;
var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
acceptNode: function (n) {
if (!DIG.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
var p = n.parentNode;
if (!p || SKIP[p.nodeName.toUpperCase()]) return NodeFilter.FILTER_REJECT;
return NodeFilter.FILTER_ACCEPT;
}
});
var n, k = 0;
while ((n = w.nextNode())) { n.nodeValue = lat(n.nodeValue); if (++k > 2000) break; }
}

function normEl(el) {
if (!el) return 0;
var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
acceptNode: function (n) { return DIG.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; }
});
var n, k = 0;
while ((n = w.nextNode())) { n.nodeValue = lat(n.nodeValue); if (++k > 500) break; }
return k;
}
function watchDigits() {
["pxJuzBar", "readerSub", "readerTitle"].forEach(function (id) {
var e = document.getElementById(id);
if (!e || e.__lxDig) return;
e.__lxDig = 1;

try { e.setAttribute('data-latin', '1'); } catch (err) { }
normEl(e);
});
}
function fixDigits() {
var skip = SKIP;
var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
acceptNode: function (n) {
if (!DIG.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
var p = n.parentNode;
if (!p || skip[p.nodeName.toUpperCase()]) return NodeFilter.FILTER_REJECT;
return NodeFilter.FILTER_ACCEPT;
}
});
var n, k = 0;
while ((n = w.nextNode())) { n.nodeValue = lat(n.nodeValue); if (++k > 4000) break; }
}

function fixSearch() {
all(".hsearch-stick").forEach(function (e) {
var v = e.closest(".view");
if (v && v.id !== "view-home") e.classList.add("lx-hs-off");
else e.classList.remove("lx-hs-off");
});
}

function fixQuran() {
var v = document.getElementById("view-quran");
if (!v) return;
all(".noterow, .snote", v).forEach(function (e) { if (e.getBoundingClientRect().height > 40 && /وضع الحفظ|الحفظ/.test(T(e))) e.classList.add("lx-note"); });
}

function fixSettings() {
var v = document.getElementById("view-settings");
if (!v || window.innerWidth > 820) return;
all(".card", v).forEach(function (c) { if (/اختصارات لوحة المفاتيح/.test(T(c))) hide(c); });

all(".kbd-row-btn", v).forEach(function (el) { if (el.parentNode) el.parentNode.removeChild(el); });
all("*", v).forEach(function (el) {
if (el.children.length === 0 && /اختصارات لوحة المفاتيح/.test(T(el))) {
var row = el.closest ? el.closest(".card, .srow, .srow2, li, .sx-row") : null;
if (row && row.parentNode) row.parentNode.removeChild(row);
else if (el.parentNode) el.parentNode.removeChild(el);
}
});
}
var busy = false;
function fixBanner() {
var b = document.getElementById("iosInstall");
if (!b) return;
var n = document.querySelector("nav.nav");
var h = n ? Math.round(n.getBoundingClientRect().height) : 64;
b.style.setProperty("bottom", h + "px", "important");
b.classList.add("lx-banner");
if (!b.getAttribute("data-lx-t")) {
b.setAttribute("data-lx-t", "1");
setTimeout(function () { try { b.classList.add("lx-hide"); } catch (e) { } }, 4000);
}
}

var ONB_CSS = [

".onbov{pointer-events:none!important}",
".onbov .onbcard{pointer-events:auto!important}",

".onbskip{opacity:1!important;color:#0a5c61!important;background:#fff!important;"
+ "border:1px solid rgba(10,92,97,.35)!important;border-radius:999px!important;"
+ "padding:8px 16px!important;min-height:40px!important;font-weight:700!important;"
+ "font-size:13px!important;box-shadow:0 2px 6px rgba(0,0,0,.12)!important;z-index:2!important}",

"body:has(.onbov) #wnBack,body:has(.onbov) .wn2-back{display:none!important}"
];
function apply() {
if (busy) return;
busy = true;
try { _apply(); } finally { busy = false; }
}
function _apply() {
try { once("lx-style", "style", CSS); } catch (e) { }
try { once("lx-style-onb", "style", ONB_CSS); } catch (e) { }
try { fixNav(); } catch (e) { }
try { fixHome(); } catch (e) { }
try { fixFavorites(); } catch (e) { }
try { fixSearch(); } catch (e) { }
try { fixQuran(); } catch (e) { }
try { fixSettings(); } catch (e) { }
try { fixBanner(); } catch (e) { }
try { fixDigits(); } catch (e) { }
try { watchDigits(); } catch (e) { }
}
window.__lxApply = apply;

var t = null;
function soon() { if (t) return; t = setTimeout(function () { t = null; apply(); }, 120); }
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", soon);
soon();
window.addEventListener("load", soon);
setTimeout(soon, 800);
setTimeout(soon, 2500);
setTimeout(soon, 6000);

setInterval(function () {
try {
if (!document.getElementById("lxFavRow") || !$("#view-home .lx-daily .s-home-verse")) apply();
} catch (e) { }
}, 3000);

setInterval(function () { try { fixDigits(); watchDigits(); } catch (e) { } }, 2000);
document.addEventListener("click", function (e) {
if (e.target && e.target.closest && e.target.closest(".nav,.morelist,[data-view]")) setTimeout(soon, 60);
}, true);


})();

(function () {
var PAD = 6; 
var cache = {}; 
function contentBox(img) {
var W = img.naturalWidth, H = img.naturalHeight;
if (!W || !H) return null;
var key = (img.currentSrc || img.src || "") + "|" + W + "x" + H;
if (Object.prototype.hasOwnProperty.call(cache, key)) return cache[key];
var out = null;
try {
var sw = Math.min(560, W), sh = Math.round(H * sw / W);
var c = document.createElement("canvas");
c.width = sw; c.height = sh;
var g = c.getContext("2d", { willReadFrequently: true });
g.drawImage(img, 0, 0, sw, sh);
var d = g.getImageData(0, 0, sw, sh).data;
var minx = sw, miny = sh, maxx = -1, maxy = -1;
for (var y = 0; y < sh; y++) {
var row = y * sw * 4;
for (var x = 0; x < sw; x++) {
var i = row + x * 4;
if (d[i + 3] > 16 && !(d[i] > 242 && d[i + 1] > 242 && d[i + 2] > 242)) {
if (x < minx) minx = x;
if (x > maxx) maxx = x;
if (y < miny) miny = y;
if (y > maxy) maxy = y;
}
}
}
if (maxx > minx && maxy > miny) {
out = { x0: minx / sw, y0: miny / sh, x1: (maxx + 1) / sw, y1: (maxy + 1) / sh };
}
} catch (e) { out = null; }
cache[key] = out;
return out;
}
function fit() {
var b = document.getElementById("qrPageImg");
if (!b) return;
var im = b.querySelector("img");
if (!im || !im.naturalWidth) return;
var box = contentBox(im);
if (!box) return;
var cw = box.x1 - box.x0, ch = box.y1 - box.y0;
if (!(cw > 0.2 && ch > 0.2)) return;
var aw = b.clientWidth - PAD * 2, ah = b.clientHeight - PAD * 2;
if (!(aw > 40 && ah > 40)) return;
var W = im.naturalWidth, H = im.naturalHeight;
var s = Math.min(aw / (W * cw), ah / (H * ch));
var dw = W * s, dh = H * s;

var cwid = dw * cw, chgt = dh * ch;
var left = PAD + (aw - cwid) / 2 - box.x0 * dw;
var top = PAD + (ah - chgt) / 2 - box.y0 * dh;
var st = im.style;
var wv = dw.toFixed(1) + "px", hv = dh.toFixed(1) + "px";
var lv = left.toFixed(1) + "px", tv = top.toFixed(1) + "px";
if (st.getPropertyValue("width") === wv && st.getPropertyValue("height") === hv &&
st.getPropertyValue("left") === lv && st.getPropertyValue("top") === tv &&
st.getPropertyValue("object-fit") === "fill") return;
st.setProperty("position", "absolute", "important");
st.setProperty("left", lv, "important");
st.setProperty("top", tv, "important");
st.setProperty("width", wv, "important");
st.setProperty("height", hv, "important");
st.setProperty("max-width", "none", "important");
st.setProperty("max-height", "none", "important");
st.setProperty("margin", "0", "important");
st.setProperty("padding", "0", "important");
st.setProperty("object-fit", "fill", "important");
st.setProperty("object-position", "0 0", "important");
st.setProperty("border", "0", "important");
st.setProperty("border-radius", "0", "important");
st.setProperty("box-shadow", "none", "important");
st.setProperty("background", "#fff", "important");
b.style.setProperty("overflow", "hidden", "important");
b.style.setProperty("padding", "0", "important");
b.style.setProperty("background", "#fff", "important");
}
function kick() { try { fit(); } catch (e) { } }

document.addEventListener("load", function (e) {
var t = e.target;
if (t && t.tagName === "IMG" && t.closest && t.closest("#qrPageImg")) {
kick();
setTimeout(kick, 60);
setTimeout(kick, 300);
setTimeout(kick, 900);
setTimeout(kick, 2000);
}
}, true);

var mo = null;
function watch() {
var b = document.getElementById("qrPageImg");
if (!b) return;
if (!mo) {
mo = new MutationObserver(function () { kick(); });
}
var im = b.querySelector("img");
try {
mo.observe(b, { childList: true, attributes: true, attributeFilter: ["style", "class"] });
if (im) mo.observe(im, { attributes: true, attributeFilter: ["style", "src"] });
} catch (e) { }
kick();
}
document.addEventListener("DOMContentLoaded", function () { setTimeout(watch, 0); });
setInterval(function () { watch(); }, 1500);
window.addEventListener("resize", kick);
window.addEventListener("orientationchange", function () { setTimeout(kick, 300); });
document.addEventListener("click", function () { setTimeout(kick, 400); }, true);
})();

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

var same=cur.replace(/\?.*$/,'')===w.replace(/\?.*$/,'');
if(!same) l.setAttribute('href',w);
}
try{localStorage.setItem(KEY,t);}catch(e){}
var b=$('mtSwitchBox');
if(b){[].forEach.call(b.querySelectorAll('button[data-mt]'),function(x){x.classList.toggle('on',x.getAttribute('data-mt')===t);});}
}
window.__mt=mtApply;
function mtBuild(){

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
if(me){ var sel=document.getElementById('methodSel'); if(sel&&sel.options[sel.selectedIndex]){ var _n=sel.options[sel.selectedIndex].text,_c={1:'باكستان',2:'أمريكا الشمالية',4:'السعودية',5:'مصر',8:'الخليج',9:'الكويت',10:'قطر',16:'الإمارات'}[String(sel.value)]||''; var _dup=false; if(_c){var _i=_n.indexOf(_c);while(_i>=0){var _b=_i>0?_n.charAt(_i-1):' ',_a=(_i+_c.length<_n.length)?_n.charAt(_i+_c.length):' ';if(/[^ء-ي]/.test(_b)&&/[^ء-ي]/.test(_a)){_dup=true;break;}_i=_n.indexOf(_c,_i+1);}} var tx='طريقة حساب المواقيت: '+_n+(_c&&!_dup?' — '+_c:''); if(me.textContent!==tx) me.textContent=tx; } }
var pl=$('hmPlace'); if(pl){ var pp=document.getElementById('prayerPlace'); if(pp&&pp.textContent&&pp.textContent!=='—'&&pl.textContent!==pp.textContent) pl.textContent=pp.textContent; }
var ad=$('hmAdh'); if(ad){ var hr=now.getHours(); var tt=(hr>=4&&hr<15)?'أذكار الصباح':'أذكار المساء'; if(ad.textContent!==tt) ad.textContent=tt; }
var st=null; try{ st=JSON.parse(localStorage.getItem('qr_v2')||'null'); }catch(e){}
var page=st&&st.quran&&Number(st.quran.page)||0;
var qs=$('hmQsub'), qb=$('hmQbar'), qp=$('hmQpct');
if(qs&&page){ var qq='صفحة '+ar(page)+' من المصحف'; if(qs.textContent!==qq) qs.textContent=qq; }
if(qb&&page){ qb.style.width=Math.max(1,Math.round(page/604*100))+'%'; }
if(qp&&page){ qp.textContent=ar(Math.round(page/604*100))+'%'; }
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

(function(){
function lat(s){return String(s||'').replace(/[\u0660-\u0669]/g,function(c){return String(c.charCodeAt(0)-0x0660);});}
var IDS=['hmPrayers','hmCount','homeNextTime','homeNextName','hmStreak','hmPct','pxPostProg'];
function mark(){
for(var i=0;i<IDS.length;i++){ var e=document.getElementById(IDS[i]); if(e && !e.hasAttribute('data-latin')) e.setAttribute('data-latin','1'); }
var cs=document.querySelectorAll('#hmPrayers .hm-pc .v, #hmPrayers .hm-pc b, #hmPrayers .hm-pc span, #pxPostList .cnt, #view-adhkar .cnt');
for(var j=0;j<cs.length;j++) if(!cs[j].hasAttribute('data-latin')) cs[j].setAttribute('data-latin','1');
}

function once(){
mark();
var nodes=document.querySelectorAll('#hmPrayers .hm-pc .v, #hmCount, #homeNextTime, #hmStreak, #hmPct, #pxPostProg, #pxPostList .cnt, #view-adhkar .cnt, #plist .pitem .t, #nextTime');
for(var i=0;i<nodes.length;i++){
var t=nodes[i].textContent;
if(/[\u0660-\u0669]/.test(t)) nodes[i].textContent=lat(t);
}
}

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

(function(){window.__tagRx419=function(){var r=document.getElementById('rxScreen');if(!r)return;var ns=r.querySelectorAll('*');for(var i=0;i<ns.length;i++){if(ns[i].children.length===0&&!ns[i].hasAttribute('data-latin'))ns[i].setAttribute('data-latin','1');}};window.__rx419=1;})();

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

















(function () {
"use strict";
var HL = "#E0B024", INK = "#142848";
var cache = {}, key = "", map = null, idx = -1, curSpan = null;
function strip(w) {
return String(w || "")
.replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED\u08F0-\u08F2]/g, "")
.replace(/[^\u0621-\u064A\u0671]/g, "");
}
function audioEl() { return document.getElementById("storyAudio"); }
function bodyEl() { return document.getElementById("storyBody"); }
function epId(a) {
var s = (a && (a.currentSrc || a.src)) || "";
var m = /\/audio\/stories\/([^\/?#]+)\.mp3/i.exec(s);
return m ? m[1] : "";
}
function wrapWords(root) {
var spans = [];
var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
var nodes = [];
while (walker.nextNode()) nodes.push(walker.currentNode);
nodes.forEach(function (tn) {
if (!tn.nodeValue || !tn.nodeValue.trim()) return;
var parts = tn.nodeValue.split(/(\s+)/);
var frag = document.createDocumentFragment();
parts.forEach(function (p) {
if (!p) return;
if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
var sp = document.createElement("span");
sp.className = "ss-w";
sp.textContent = p;
frag.appendChild(sp);
spans.push(sp);
});
tn.parentNode.replaceChild(frag, tn);
});
return spans;
}
function align(spans, words) {
var out = [], i = 0, j = 0;
while (i < spans.length && j < words.length) {
var a = strip(spans[i].textContent), b = strip(words[j].w);
if (!a) { i++; continue; }
if (!b) { j++; continue; }
if (a === b) { out.push({ span: spans[i], t: words[j].t }); i++; j++; continue; }
if (b.indexOf(a) === 0 || a.indexOf(b) === 0) { out.push({ span: spans[i], t: words[j].t }); i++; j++; continue; }

var k = i + 1, found = -1;
while (k < spans.length && k < i + 6) { if (strip(spans[k].textContent) === b) { found = k; break; } k++; }
if (found >= 0) { i = found; continue; }
j++;
}
return out;
}
function clear() {
if (curSpan) { curSpan.style.backgroundColor = ""; curSpan.style.color = ""; curSpan.style.borderRadius = ""; }
curSpan = null;
}
function build() {
var body = bodyEl();
if (!body || !map || !map.length) return;
var spans = wrapWords(body);
var aligned = align(spans, map);
window.__SS = { spans: spans, aligned: aligned };
idx = -1;
clear();
}
function tick() {
var a = audioEl(), al = window.__SS && window.__SS.aligned;
if (!a || !al || !al.length) return;
var t = a.currentTime, n = -1;
for (var i = 0; i < al.length; i++) { if (al[i].t <= t + 0.02) n = i; else break; }
if (n === idx) return;
idx = n;
clear();
if (n < 0) return;
var sp = al[n].span;
sp.style.backgroundColor = HL;
sp.style.color = INK;
sp.style.borderRadius = "4px";
curSpan = sp;
try {
var r = sp.getBoundingClientRect();
if (r.top < 90 || r.bottom > innerHeight - 120) sp.scrollIntoView({ block: "center", behavior: "smooth" });
} catch (e) { }
}
function load(id) {
if (!id) return;
if (key === id) return;
key = id; map = null; idx = -1; clear();
if (cache[id]) { map = cache[id]; build(); return; }
fetch("./audio/stories/" + id + ".times.json", { cache: "force-cache" })
.then(function (r) { return r.ok ? r.json() : null; })
.then(function (j) {
if (!j || !j.words || key !== id) return;
cache[id] = j.words;
map = j.words;
build();
})
.catch(function () { });
}

function ensureSeekable(a) {
if (!a || a.__ssBlob) return;
var src = a.currentSrc || a.src || "";
if (!src || /^blob:/i.test(src)) return;
if (a.seekable && a.seekable.length && a.seekable.end(0) > 0) return;
a.__ssBlob = true;
var t0 = a.currentTime || 0, wasPlaying = !a.paused;
fetch(src, { cache: "force-cache" })
.then(function (r) { return r.ok ? r.blob() : null; })
.then(function (b) {
if (!b) { a.__ssBlob = false; return; }
var url = URL.createObjectURL(b);
var onMeta = function () {
a.removeEventListener("loadedmetadata", onMeta);
try { if (t0 > 0) a.currentTime = t0; } catch (e) { }
if (wasPlaying) { try { a.play(); } catch (e) { } }
};
a.addEventListener("loadedmetadata", onMeta);
a.src = url;
try { a.load(); } catch (e) { }
})
.catch(function () { a.__ssBlob = false; });
}
function check() {
var a = audioEl();
if (!a) return;
var id = epId(a);
if (id && id !== key) load(id);
if (id) ensureSeekable(a);
}
setInterval(check, 700);
setInterval(tick, 120);
document.addEventListener("timeupdate", tick, true);
if (window.MutationObserver) {
var mo = new MutationObserver(function () { check(); });
try { mo.observe(document.body, { childList: true, subtree: true }); } catch (e) { }
}
})();


(function () {
"use strict";
var CREAM = [244, 240, 232], NAVY = [20, 40, 72], GOLDDARK = [138, 106, 18], WHITEC = [251, 247, 241], DARK = [13, 27, 49];
function px(c) { var m = String(c || "").match(/[\d.]+/g); return m ? [+m[0], +m[1], +m[2], m.length > 3 ? +m[3] : 1] : null; }
function lum(c) { function f(x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); } return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }
function ratio(a, b) { var la = lum(a), lb = lum(b), hi = Math.max(la, lb), lo = Math.min(la, lb); return (hi + 0.05) / (lo + 0.05); }
function rgb(c) { return "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")"; }
function isGold(c) { return c[0] > 150 && c[1] > 110 && c[2] < 140 && (c[0] - c[2]) > 60; }
function hexOrRgb(s) {
s = String(s).trim();
if (s.charAt(0) === "#") { var h = s.slice(1); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1]; }
return px(s);
}
function gradAvg(bi) {
var stops = String(bi).match(/#[0-9a-fA-F]{3,8}|rgba?\([^)]*\)/g) || [];
var sum = [0, 0, 0], n = 0;
for (var i = 0; i < stops.length; i++) { var c = hexOrRgb(stops[i]); if (!c) continue; sum[0] += c[0]; sum[1] += c[1]; sum[2] += c[2]; n++; }
return n ? [sum[0] / n, sum[1] / n, sum[2] / n, 1] : null;
}

function bgOf(el) {
var e = el;
while (e && e !== document.documentElement) {
var cs = getComputedStyle(e);
var bi = cs.backgroundImage || "none";
if (/gradient/i.test(bi)) { var g = gradAvg(bi); if (g) return g; }
if (/url\(/i.test(bi)) return null;
var c = px(cs.backgroundColor);
if (c && c[3] > 0.6) return c;
e = e.parentElement;
}
return [255, 255, 255, 1];
}
function hidden(el) {
if (el.getAttribute && el.getAttribute("aria-hidden") === "true") return true;
if (el.closest && el.closest(".sr-only,[hidden]")) return true;
var cs = getComputedStyle(el);
if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return true;
return false;
}
function ownText(el) {
for (var i = 0; i < el.childNodes.length; i++) { var n = el.childNodes[i]; if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim()) return true; }
return false;
}
var fails = [];
function fixOne(el) {
if (/^(SCRIPT|STYLE|CANVAS|SVG|PATH|IMG|VIDEO|INPUT|TEXTAREA|BR|HR)$/.test(el.tagName)) return;
if (!ownText(el)) return;
if (el.closest && el.closest(".vhshade,.viewhead")) return;
var cs = getComputedStyle(el);
if (!(parseFloat(cs.fontSize) >= 10)) return;
if (hidden(el)) return;
var col = px(cs.color); if (!col || col[3] < 0.2) return;
var bg = bgOf(el); if (!bg) return;
if (ratio(col, bg) >= 4.5) return;
var darkBg = lum(bg) < 0.18;
var want = darkBg ? CREAM : (isGold(col) ? GOLDDARK : NAVY);
if (ratio(want, bg) < 4.5) want = darkBg ? WHITEC : DARK;
if (ratio(want, bg) < 4.5) { fails.push({ cls: String(el.className || "").slice(0, 30), c: cs.color, bg: rgb(bg), t: (el.textContent || "").slice(0, 20) }); return; }
el.style.setProperty("color", rgb(want), "important");
}
function fixIcon(el) {
if (!/^(BUTTON|A)$/.test(el.tagName) && el.getAttribute("role") !== "button") return;
if (!el.querySelector || !el.querySelector("svg,i,img")) return;
if (ownText(el)) return;
if (hidden(el)) return;
var cs = getComputedStyle(el);
var col = px(cs.color); if (!col || col[3] < 0.2) return;
var bg = bgOf(el); if (!bg) return;
var want = lum(bg) < 0.18 ? CREAM : NAVY;
if (ratio(want, bg) < 3) return;
if (ratio(col, bg) < 3) el.style.setProperty("color", rgb(want), "important");
var svg = el.querySelector("svg");
if (svg) {
var nodes = [svg].concat([].slice.call(svg.querySelectorAll("*")));
for (var k = 0; k < nodes.length; k++) {
var nd = nodes[k], ns = getComputedStyle(nd);
var st = px(ns.stroke), fl = px(ns.fill);
if (st && st[3] > 0.2 && ratio(st, bg) < 3) nd.style.setProperty("stroke", rgb(want), "important");
if (fl && fl[3] > 0.2 && ratio(fl, bg) < 3) nd.style.setProperty("fill", rgb(want), "important");
}
}
}
function scrub(root) {
try {
var host = root || document.body; if (!host) return;
var w = document.createTreeWalker(host, NodeFilter.SHOW_TEXT, null, false);
var n;
while ((n = w.nextNode())) {
var v = n.nodeValue;
if (!v) continue;
if (v.indexOf("undefined") < 0 && v.indexOf("NaN") < 0) continue;
var t = v.replace(/\bundefined\b/g, "").replace(/\bNaN\b/g, "");
if (t !== v) n.nodeValue = t;
}
} catch (e) { }
}
var busy = false;
function run(root) {
if (busy) return;
busy = true;
try {
var els = (root || document.body).querySelectorAll("*");
for (var i = 0; i < els.length; i++) { fixOne(els[i]); fixIcon(els[i]); }
scrub(root);
} catch (e) { }
busy = false;
}
var t = null;
function soon(muts) {
if (t) clearTimeout(t);
t = setTimeout(function () {
if (!muts || !muts.length) { run(); return; }
var roots = [];
muts.forEach(function (m) {
if (m.type === "attributes") { if (m.target && m.target.nodeType === 1) roots.push(m.target); }
else { for (var i = 0; i < m.addedNodes.length; i++) { var n = m.addedNodes[i]; if (n.nodeType === 1) roots.push(n); } }
});
if (!roots.length) { run(); return; }
roots.slice(0, 60).forEach(function (r) { run(r); if (r.parentElement) run(r.parentElement); });
}, 100);
}
function boot() {
run();
if (window.MutationObserver) {
var mo = new MutationObserver(soon);
try { mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "data-mt", "hidden", "aria-hidden"] }); } catch (e) { }
}
setInterval(function () { run(); }, 5000);
window.__INKFAIL = function () { return fails.slice(0, 50); };
window.FAJR_INK = function () { run(); };
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else setTimeout(boot, 500);
})();


(function(){
function upd(){
var t=document.getElementById('toTop'); if(!t) return;
var y=window.pageYOffset||document.documentElement.scrollTop||document.body.scrollTop||0;
if(y>=400){
t.style.setProperty('display','flex','important');
t.style.setProperty('opacity','1','important');
t.classList.remove('tt-off'); t.classList.add('on');
} else {
t.style.setProperty('display','none','important');
t.classList.add('tt-off'); t.classList.remove('on');
}
}
window.addEventListener('scroll',upd,{passive:true});
window.addEventListener('resize',upd);
document.addEventListener('DOMContentLoaded',upd);
setTimeout(upd,200); setTimeout(upd,1200); setTimeout(upd,3000); upd();
})();


(function () {
function el(id) { return document.getElementById(id); }
function showErr(msg) {
var st = el("status"), lt = el("liveText"), rb = el("retryBtn");
if (lt) lt.textContent = "تعذّر الاتصال";
if (st) { st.textContent = msg || "تعذر الاتصال بالمحطة، حاول مرة أخرى"; st.style.display = "block"; st.classList.add("err"); }
if (rb) rb.classList.add("show");
}
var origPlay = HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play = function () {
var p = origPlay.apply(this, arguments);
if (p && p.catch) {
p.catch(function (e) {
var n = e && e.name;
if (n === "AbortError") return; 
if (n === "NotAllowedError") showErr("المتصفح منع التشغيل — اضغط تشغيل مرة أخرى");
else showErr("تعذر الاتصال بالمحطة، حاول مرة أخرى");
});
}
return p;
};
function bind() {
var a = document.querySelector("audio");
if (!a) return setTimeout(bind, 600);
a.addEventListener("error", function () {
if (a.error) showErr("تعذر الاتصال بالمحطة، حاول مرة أخرى");
});
a.addEventListener("stalled", function () {  });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
else bind();
})();


(function () {
var probe = document.createElement("audio");
var nativeHls = !!probe.canPlayType("application/vnd.apple.mpegurl");
function isHls(u) { return typeof u === "string" && /\.m3u8(\?|$)/i.test(u); }
function say(msg) {
var st = document.getElementById("status"), lt = document.getElementById("liveText"), rb = document.getElementById("retryBtn");
if (lt) lt.textContent = "تعذّر الاتصال";
if (st) { st.textContent = msg; st.style.display = "block"; st.classList.add("err"); }
if (rb) rb.classList.add("show");
}
var d = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "src");
if (!d || !d.set) return;
Object.defineProperty(HTMLMediaElement.prototype, "src", {
configurable: true,
get: function () { return d.get.call(this); },
set: function (v) {
if (isHls(v) && !nativeHls) {
if (window.Hls && window.Hls.isSupported()) {
try {
if (this.__hls) { try { this.__hls.destroy(); } catch (e) {} }
var h = new window.Hls({ enableWorker: true });
h.loadSource(v);
h.attachMedia(this);
h.on(window.Hls.Events.ERROR, function (ev, data) {
if (data && data.fatal) say("تعذر الاتصال بالمحطة، حاول مرة أخرى");
});
this.__hls = h;
return;
} catch (e) { say("تعذر الاتصال بالمحطة، حاول مرة أخرى"); return; }
}
say("المحطة غير مدعومة على هذا المتصفح");
return;
}
if (this.__hls) { try { this.__hls.destroy(); } catch (e) {} this.__hls = null; }
d.set.call(this, v);
}
});
})();


(function () {
function childCard() {
var cards = document.querySelectorAll('#view-more .m2-card');
for (var i = 0; i < cards.length; i++) {
var t = (cards[i].textContent || '').trim();
if (t.indexOf('وضع الأطفال') === 0 && !cards[i].querySelector('.m2-ic')) {
var ic = document.createElement('div');
ic.className = 'm2-ic';
ic.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3z"/><path d="M9.5 12l1.8 1.8L15 10"/></svg>';
cards[i].insertBefore(ic, cards[i].firstChild);
var meta = cards[i].querySelector('.meta') || cards[i];
if (!cards[i].querySelector('.m2-desc')) {
var d = document.createElement('div');
d.className = 'm2-desc';
d.textContent = 'قفل المحتوى المخصص للأطفال';
meta.appendChild(d);
}
}
}
}

function killEmptyBar() {
var bars = document.querySelectorAll('#view-more .m2-bar');
for (var i = 0; i < bars.length; i++) {
if (!(bars[i].textContent || '').trim() && bars[i].children.length === 0) bars[i].style.setProperty('display','none','important');
}
}
setInterval(killEmptyBar, 1200);
document.addEventListener('click', function () { setTimeout(killEmptyBar, 300); }, true);
var t = null;
function tick() { clearTimeout(t); t = setTimeout(childCard, 250); }
document.addEventListener('click', tick, true);
setInterval(childCard, 1500);

function scroller() {
var v = document.querySelector('.view.active');
if (v) {
var n = v;
while (n && n !== document.body) {
var s = getComputedStyle(n);
if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 20) return n;
n = n.parentElement;
}
}
return document.scrollingElement || document.documentElement;
}
function upd() {
var b = document.getElementById('toTop');
if (!b) return;
var el = scroller();
var y = el === document.scrollingElement || el === document.documentElement ? (window.pageYOffset || el.scrollTop) : el.scrollTop;
if (y >= 400) {
b.style.setProperty('display', 'flex', 'important');
b.style.setProperty('opacity', '1', 'important');
b.classList.remove('tt-off'); b.classList.add('on');
} else {
b.style.setProperty('display', 'none', 'important');
b.classList.add('tt-off'); b.classList.remove('on');
}
}
window.addEventListener('scroll', upd, true);
window.addEventListener('resize', upd);
document.addEventListener('click', function () { setTimeout(upd, 400); }, true);
setInterval(upd, 900);
setTimeout(upd, 300);
})();


(function(){
"use strict";
var AR="٠١٢٣٤٥٦٧٨٩";
function toNum(s){var n=0;for(var i=0;i<s.length;i++){var d=AR.indexOf(s[i]);if(d<0)return null;n=n*10+d;}return n;}
function nameOf(n){try{if(window.QR&&QR.surahName){var v=QR.surahName(n);if(v)return v;}}catch(e){}return null;}
function fixOne(el){
if(!el||el.children.length)return;
var t=(el.textContent||"").trim();
if(t.indexOf("سورة ")!==0)return;
var m=t.match(/^سورة\s+([0-9٠-٩]+)/);if(!m)return;
var num=/[0-9]/.test(m[1])?parseInt(m[1],10):toNum(m[1]);
if(!num)return;
var nm=nameOf(num);if(!nm)return;
if(t.indexOf(nm)>-1)return;
el.textContent=t.replace(m[0],"سورة "+nm);
}
function fix(){
var roots=["mini","axMini"];
for(var r=0;r<roots.length;r++){
var box=document.getElementById(roots[r]);if(!box)continue;
var els=box.querySelectorAll("*");
for(var i=0;i<els.length;i++)fixOne(els[i]);
}
}
var t=null;
function later(){clearTimeout(t);t=setTimeout(fix,80);}
function boot(){
fix();
if(!document.body)return setTimeout(boot,500);
try{new MutationObserver(later).observe(document.body,{childList:true,subtree:true,characterData:true});}catch(e){}
setTimeout(fix,1200);setTimeout(fix,3000);setTimeout(fix,6000);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();


(function(){
"use strict";
var CSS='html body #view-home .hm-bar{height:15px!important;border-radius:8px!important;position:relative!important;overflow:hidden!important}'+
'html body #view-home .hm-bar #hmQpct{position:absolute!important;top:0!important;bottom:0!important;left:0!important;right:auto!important;height:15px!important;line-height:15px!important;padding:0 7px!important;margin:0!important;font-size:10px!important;font-weight:700!important;z-index:4!important;pointer-events:none!important;display:block!important}'+
'html body #view-home .hm-cf{gap:8px!important}';
function inject(){ if(document.getElementById('p658css'))return; var s=document.createElement('style'); s.id='p658css'; s.textContent=CSS; document.head.appendChild(s); }
function col(){ return document.documentElement.getAttribute('data-mt')==='teal'?'#F4F0E8':'#142848'; }
function move(){
var qb0=document.getElementById('hmQbar');var bar=qb0?qb0.parentElement:null;
var pct=document.getElementById('hmQpct');
if(!bar||!pct)return;
if(pct.parentElement!==bar)bar.appendChild(pct);
var want=col();
if(pct.style.getPropertyValue('color')!==want)pct.style.setProperty('color',want,'important');
pct.style.setProperty('font-size','10px','important');
pct.style.setProperty('position','absolute','important');
}
function boot(){
inject();move();
try{new MutationObserver(move).observe(document.body,{childList:true,subtree:true,characterData:true});}catch(e){}
setInterval(move,900);
setTimeout(move,1500);setTimeout(move,4000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();


(function(){
"use strict";
var CSS=
'html body #view-more .m2-card[data-span1],html body #view-more .m2-grid > .m2-card[data-span1]:not(#zz){grid-column:span 1!important;justify-self:stretch!important}'+
'html body #view-more .m2-card[data-kids]>*:not(.m2-ic){display:none!important}'+
'html body #view-more .m2-card[data-kids]::after{content:"وضع الأطفال\\A مُعطَّل";white-space:pre-line;text-align:right;font-size:14px;font-weight:700;line-height:1.5;color:#142848;flex:1}'+
'html body.mfx-night #view-more .m2-card[data-kids]::after{color:#F4F0E8}';
function css(){if(document.getElementById('v664css'))return;var s=document.createElement('style');s.id='v664css';s.textContent=CSS;document.head.appendChild(s);}
function fix(){
var v=document.getElementById('view-more');if(!v)return;
var els=v.querySelectorAll('.m2-card,button,a');
for(var i=0;i<els.length;i++){
var e=els[i],t=(e.textContent||'').trim();
if(t.indexOf('آخر خمس آيات')>-1&&!e.hasAttribute('data-span1'))e.setAttribute('data-span1','1');
if((t.indexOf('اسأل')===0)&&getComputedStyle(e).gridColumn.indexOf('/')>-1&&!e.hasAttribute('data-span1'))e.setAttribute('data-span1','1');
if(t.indexOf('وضع الأطفال')>-1&&t.indexOf('قفل المحتوى')>-1&&!e.hasAttribute('data-kids'))e.setAttribute('data-kids','1');
}
}
function killBar(){
var bars=document.querySelectorAll('#view-more .m2-bar');
for(var i=0;i<bars.length;i++){try{bars[i].remove();}catch(e){bars[i].parentNode&&bars[i].parentNode.removeChild(bars[i]);}}
}
function glyph(){
var v=document.getElementById('view-more'); if(!v) return;
var w=document.createTreeWalker(v,NodeFilter.SHOW_TEXT,null);
var n, list=[];
while(n=w.nextNode()){ if(n.nodeValue && n.nodeValue.indexOf('\uFDFA')>-1) list.push(n); }
for(var i=0;i<list.length;i++){ list[i].nodeValue=list[i].nodeValue.replace(/\uFDFA/g,'صلى الله عليه وسلم'); }
}
function boot(){
css();fix();glyph();killBar();
try{new MutationObserver(function(){css();fix();glyph();killBar();}).observe(document.body,{childList:true,subtree:true,characterData:true});}catch(e){}
setInterval(function(){css();fix();glyph();killBar();},600);
setTimeout(function(){fix();glyph();},1200);setTimeout(function(){fix();glyph();},3000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();


(function(){
"use strict";
var CSS=
'html body #view-adhkar .card.p26-hide{padding:10px 14px!important;min-height:0!important;height:auto!important}'+
'html body #view-adhkar .card.p26-hide .shead{margin:0!important;padding:0!important;min-height:0!important;height:auto!important;align-items:center!important}'+
'html body #view-adhkar .card.p26-hide .stitle{font-size:13.5px!important;line-height:1.25!important}'+
'html body #view-adhkar .card.p26-hide .chip{font-size:11px!important;padding:4px 10px!important;line-height:1.2!important}'+
'html body #view-adhkar .card.p26-hide > div[style]{margin-top:8px!important}'+
'html body #p26Wrap svg,html body #p26Wrap svg *{stroke:#E0B024!important;color:#E0B024!important}'+
'html body #p26Wrap svg[fill]:not([fill="none"]){fill:#E0B024!important}'+
'html body #view-adhkar.adh-open .v2-phead > span{display:none!important}';
function css(){var s=document.getElementById('v670css');if(s)return;s=document.createElement('style');s.id='v670css';s.textContent=CSS;document.head.appendChild(s);}
function boot(){css();setTimeout(css,1200);setTimeout(css,3500);setTimeout(css,7000);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();


(function(){
var css=[

'html body .qcard{background:#142848!important;border:1px solid rgba(224,176,36,.28)!important}',
'html body .qcard .qt b{color:#F4F0E8!important}',
'html body .qcard .qt span{color:rgba(244,240,232,.72)!important}',
'html body .qcard .qplay{background:transparent!important;border:0!important}',
'html body .qcard .qplay svg{fill:#E0B024!important;stroke:none!important}',
'html body .qseg{border:1.5px solid #7E8798!important}',
'html body .qseg button:not(.on){border:1.5px solid #7E8798!important}',
'html body .searchbox{border:1.5px solid #7E8798!important}',
'html body .qrail{border:1.5px solid #7E8798!important}',
'html body .qrail button{border:1.5px solid #7E8798!important}',
'html body.mfx-night .qseg{border:1.5px solid rgba(244,240,232,.55)!important}',
'html body.mfx-night .qseg button:not(.on){border:1.5px solid rgba(244,240,232,.55)!important}',
'html body.mfx-night .searchbox{border:1.5px solid rgba(244,240,232,.55)!important}',
'html body.mfx-night .qrail{border:1.5px solid rgba(244,240,232,.55)!important}',
'html body.mfx-night .qrail button{border:1.5px solid rgba(244,240,232,.55)!important}',
'html body .qrail{background:rgba(244,240,232,.10)!important;border-radius:14px!important;padding:6px!important;overflow-y:auto!important;overflow-x:hidden!important;scrollbar-width:thin!important;box-sizing:border-box!important}',
'html body:not(.mfx-night) .qrail{background:rgba(20,40,72,.05)!important}',
'html body #toTop{background:#F4F0E8!important;border:1.5px solid #E0B024!important;color:#142848!important;border-radius:14px!important;position:fixed!important;top:auto!important;left:auto!important;right:calc(12px + env(safe-area-inset-right,0px))!important;bottom:calc(93px + env(safe-area-inset-bottom,0px))!important;z-index:60!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:0!important;line-height:0!important}',
'html body #toTop svg{stroke:#142848!important;fill:none!important;display:block!important;width:18px!important;height:18px!important;margin:0!important;flex:0 0 auto!important}',
'html body .seg button:not(.on){border:1.5px solid #7E8798!important;background:#F4F0E8!important;color:#142848!important}',
'html body.mfx-night .seg button:not(.on){border:1.5px solid rgba(244,240,232,.45)!important;background:transparent!important;color:#F4F0E8!important}',

'html body #rxs .r3-card,html body #rxs .r3-card span,html body #rxs .r3-card .r3-ico{color:#F4F0E8!important}',
'html body #rxs .r3-card .r3-ico svg{fill:#F4F0E8!important;stroke:#F4F0E8!important}',
'html body #rxs .r3-card.is-on span{color:#F4F0E8!important}',
'html body #rxs .r3-card .r3-badge{background:#C2352E!important;color:#F4F0E8!important}',
'html body #rxs .r3-stage > svg{fill:#142848!important;stroke:#E0B024!important}',
'html body #rxs .r3-stage > svg path,html body #rxs .r3-stage > svg rect,html body #rxs .r3-stage > svg polygon{fill:#142848!important;stroke:#E0B024!important}',
'html body #rxs .rxs-sheet{display:flex!important;flex-direction:column!important}',
'html body #rxs .r3-stage{flex:1 1 auto!important;display:flex!important;align-items:center!important;justify-content:center!important;min-height:0!important}',
'html body #rxs .r3-stations{margin-top:auto!important}',
'html body #rxs .r3-head{display:flex!important;align-items:center!important;gap:10px!important}',
'html body #rxs .b714back{width:38px!important;height:38px!important;border-radius:12px!important;border:1.5px solid rgba(224,176,36,.55)!important;background:transparent!important;color:#F4F0E8!important;display:flex!important;align-items:center!important;justify-content:center!important;font-size:18px!important;line-height:1!important;flex:0 0 auto!important;margin-inline-start:auto!important}',
'html body #rxs input[type=range]{-webkit-appearance:none!important;appearance:none!important;height:6px!important;background:transparent!important}',
'html body #rxs input[type=range]::-webkit-slider-runnable-track{height:6px!important;border-radius:3px!important;background:rgba(244,240,232,.28)!important}',
'html body #rxs input[type=range]::-webkit-slider-thumb{-webkit-appearance:none!important;width:22px!important;height:22px!important;border-radius:50%!important;background:#F4F0E8!important;border:2px solid #E0B024!important;margin-top:-8px!important;box-shadow:0 1px 4px rgba(0,0,0,.35)!important}',
'html body #rxs input[type=range]::-moz-range-track{height:6px!important;border-radius:3px!important;background:rgba(244,240,232,.28)!important}',
'html body #rxs input[type=range]::-moz-range-thumb{width:22px!important;height:22px!important;border-radius:50%!important;background:#F4F0E8!important;border:2px solid #E0B024!important}',
'html body #rxs .r3-vol svg,html body #rxs .r3-vol i{color:#F4F0E8!important;fill:#F4F0E8!important;stroke:#F4F0E8!important;opacity:1!important}',
'html body #rxs .b714mute{width:34px!important;height:34px!important;border-radius:10px!important;border:1.5px solid rgba(224,176,36,.55)!important;background:transparent!important;color:#F4F0E8!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;font-size:15px!important;line-height:1!important;flex:0 0 auto!important;margin-inline-start:8px!important}',
'html body .adhksrc,html body .adh-src,html body .adhk-src{color:rgba(20,40,72,.62)!important}',
'html body.mfx-night .adhksrc,html body.mfx-night .adh-src,html body.mfx-night .adhk-src{color:rgba(244,240,232,.72)!important}',
'html body #view-adhkar .adh-sec .adh-sec-go{color:rgba(20,40,72,.72)!important}',
'html body.mfx-night #view-adhkar .adh-sec .adh-sec-go{color:rgba(244,240,232,.72)!important}',
'html body input,html body textarea,html body select{color:#142848!important;background:#F4F0E8!important;border:1.5px solid #7E8798!important;caret-color:#142848!important}',
'html body input::placeholder,html body textarea::placeholder{color:rgba(20,40,72,.75)!important;opacity:1!important}',
'html[data-theme="navy"] body input,html[data-theme="navy"] body textarea,html[data-theme="navy"] body select,html body.mfx-night input,html body.mfx-night textarea,html body.mfx-night select{color:#F4F0E8!important;background:rgba(244,240,232,.08)!important;border-color:rgba(244,240,232,.55)!important;caret-color:#F4F0E8!important}',
'html[data-theme="navy"] body input::placeholder,html body.mfx-night input::placeholder{color:rgba(244,240,232,.75)!important;opacity:1!important}',
'html body #view-settings select,html body select{pointer-events:auto!important;min-height:32px!important;position:relative!important;z-index:2!important}',
'html body #view-settings .srow,html body #view-settings .srow2{pointer-events:auto!important}',
'html body #view-adhkar .adh-more-grid{display:grid!important;grid-template-columns:1fr 1fr!important;gap:10px!important;margin:12px 0 0!important}',
'html body #view-adhkar .adh-more-card{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:4px!important;padding:12px!important;border-radius:14px!important;border:1.5px solid rgba(224,176,36,.45)!important;background:rgba(244,240,232,.06)!important;color:#F4F0E8!important;text-align:right!important;font-size:14px!important}',
'html body:not(.mfx-night) #view-adhkar .adh-more-card{background:rgba(20,40,72,.04)!important;color:#142848!important;border-color:rgba(20,40,72,.25)!important}',
'html body #view-adhkar .adh-more-card b{font-weight:700!important}',
'html body #view-adhkar .adh-more-card span{font-size:11px!important;opacity:.72!important}',
'html[data-mt="fajr"] #stationMode::before{color:#142848!important}',
'html[data-mt="fajr"] input::placeholder,html[data-mt="fajr"] textarea::placeholder{color:rgba(20,40,72,.75)!important;opacity:1!important}',
'html[data-mt="fajr"] .hm-rt > span,html[data-mt="fajr"] nav.nav > button.cfab.on > span.lbl{color:#142848!important}',

'html[data-mt="fajr"] .hm-rt > span{color:#142848!important}',
'html[data-mt="fajr"] #view-settings .srow2 > label{color:#142848!important}',
'html[data-mt="fajr"] nav.nav > button.cfab.on > span.lbl{color:#142848!important}',
'html[data-mt="fajr"] i.adh-sec-go{color:rgba(20,40,72,.72)!important}',
'html[data-mt="fajr"] #rxVolume > span,html[data-mt="fajr"] #rxStation > span{color:#142848!important}'
].join('\n');
function enforceTop(){
var t=document.getElementById('toTop');
if(!t)return;
if(t.parentNode!==document.body)document.body.appendChild(t);
t.style.setProperty('position','fixed','important');
t.style.setProperty('top','auto','important');
t.style.setProperty('left','auto','important');
t.style.setProperty('right','calc(12px + env(safe-area-inset-right,0px))','important');
t.style.setProperty('bottom','calc(93px + env(safe-area-inset-bottom,0px))','important');
t.style.setProperty('background','#F4F0E8','important');
t.style.setProperty('border','1.5px solid #E0B024','important');
t.style.setProperty('color','#142848','important');
var sv=t.querySelector('svg');
if(sv){sv.style.setProperty('stroke','#142848','important');sv.style.setProperty('fill','none','important');}
}
function guard(node,fn,opts){
if(!node||!window.MutationObserver)return;
var mo=new MutationObserver(function(){try{mo.disconnect();}catch(e){} try{fn();}catch(e){} try{mo.observe(node,opts);}catch(e){}});
try{mo.observe(node,opts);}catch(e){}
}
function watchTop(){
var t=document.getElementById('toTop');
if(!t||t.__b715w)return;
t.__b715w=1;
guard(t,enforceTop,{attributes:true,attributeFilter:['style','class']});
}
function backBtn(){
var sh=document.querySelector('#rxs .rxs-sheet'); if(!sh)return;
var head=sh.querySelector('.r3-head'); if(!head)return;
if(head.querySelector('.b714back'))return;
var b=document.createElement('button');
b.type='button';b.className='b714back';b.setAttribute('aria-label','رجوع');b.textContent='✕';
b.addEventListener('click',function(ev){ev.stopPropagation();var rx=document.getElementById('rxs');if(rx){rx.classList.remove('on');rx.classList.remove('r3');}});
head.appendChild(b);
}
function paintArch(){
var sh=document.querySelector('#rxs .rxs-sheet'); if(!sh)return;
var svg=sh.querySelector('.r3-stage > svg'); if(!svg)return;
svg.style.setProperty('fill','#142848','important');
svg.style.setProperty('stroke','#E0B024','important');
var kids=svg.querySelectorAll('path,rect,polygon,circle,ellipse,line,polyline');
for(var i=0;i<kids.length;i++){
var e=kids[i],f=e.getAttribute('fill');
if(f&&f!=='none')e.style.setProperty('fill','#142848','important');
e.style.setProperty('stroke','#E0B024','important');
}
}
function markNav(){
var q=document.querySelectorAll('button');
for(var k=0;k<q.length;k++){var tx=(q[k].textContent||'').trim();if(tx==='جزء'||tx==='حزب'||tx==='ربع')q[k].classList.add('b714nav');}
}
function alignRail(){
var rail=document.querySelector('#view-quran .qrail'),cards=document.querySelector('#view-quran .qcards');
if(!rail||!cards)return;
var r=rail.getBoundingClientRect(),c=cards.getBoundingClientRect(),d=Math.round(r.top-c.top);
if(Math.abs(d)>1)rail.style.setProperty('margin-top',d>0?('-'+d+'px'):(''+(-d)+'px'),'important');
}
function muteBtn(){
var vol=document.querySelector('#rxs .r3-vol'); if(!vol)return;
if(vol.querySelector('.b714mute'))return;
var aud=document.querySelector('audio');
var b=document.createElement('button');
b.type='button';b.className='b714mute';b.setAttribute('aria-label','كتم');
b.textContent=(aud&&aud.muted)?'\u{1F507}':'\u{1F50A}';
b.addEventListener('click',function(ev){
ev.stopPropagation();
var a=document.querySelector('audio'); if(!a)return;
a.muted=!a.muted;
b.textContent=a.muted?'\u{1F507}':'\u{1F50A}';
});
vol.appendChild(b);
}
function fixInputs(){
var night=document.body.className.indexOf('mfx-night')>-1||document.documentElement.getAttribute('data-theme')==='navy';
var ins=document.querySelectorAll('input,textarea,select');
for(var i=0;i<ins.length;i++){
var e=ins[i],t=(e.type||'').toLowerCase();
if(t==='range'||t==='checkbox'||t==='radio'||t==='color'||t==='file')continue;
if(night){
e.style.setProperty('color','#F4F0E8','important');
e.style.setProperty('background','rgba(244,240,232,.08)','important');
e.style.setProperty('border','1.5px solid rgba(244,240,232,.55)','important');
e.style.setProperty('caret-color','#F4F0E8','important');
}else{
e.style.setProperty('color','#142848','important');
e.style.setProperty('background','#F4F0E8','important');
e.style.setProperty('border','1.5px solid #7E8798','important');
e.style.setProperty('caret-color','#142848','important');
}
}
}
function fixSelects(){
var ids=['citySel','methodSel','asrSel','minBefore'];
for(var i=0;i<ids.length;i++){
var s=document.getElementById(ids[i]);
if(!s||s.__b714)continue;
s.__b714=1;
(function(sel){
var row=sel.closest('.srow,.srow2,label,div');
if(row){
row.style.setProperty('cursor','pointer');
row.addEventListener('click',function(ev){
if(ev.target===sel)return;
ev.preventDefault();
try{sel.focus({preventScroll:false});}catch(e){sel.focus();}
try{sel.showPicker?sel.showPicker():sel.click();}catch(e){try{sel.click();}catch(e2){}}
},false);
}
})(s);
}
}
function dedupeTitle(){
var v=document.getElementById('view-adhkar'); if(!v)return;
var back=v.querySelector('.p26-back span');
if(!back)return;
var txt=(back.textContent||'').trim();
var others=[].slice.call(v.querySelectorAll('b,h1,h2,.v2-phead b,.stitle')).filter(function(e){return (e.textContent||'').trim()===txt;});
if(others.length)back.style.setProperty('display','none','important');
}
function moreCards(){
var v=document.getElementById('view-adhkar'); if(!v)return;
if(v.querySelector('.adh-more-grid'))return;
var host=v.querySelector('#adhSecs')||v.querySelector('.adh-secs');
if(!host)return;
var data=[['حج وعمرة','أذكار المناسك'],['طعام ونوم','آداب اليوم'],['سفر','دعاء الطريق'],['ختم القرآن','بعد الختم']];
var grid=document.createElement('div'); grid.className='adh-more-grid';
data.forEach(function(d){
var b=document.createElement('button');
b.type='button'; b.className='adh-more-card';
var t=document.createElement('b'); t.textContent=d[0];
var sp=document.createElement('span'); sp.textContent=d[1];
b.appendChild(t); b.appendChild(sp);
b.addEventListener('click',function(){
var sec=document.querySelector('.adh-sec[data-sec="more"]');
if(sec)sec.click();
});
grid.appendChild(b);
});
host.parentNode.insertBefore(grid, host.nextSibling);
}
function rxVol(){
['rxVolume','rxStation'].forEach(function(id){
var box=document.getElementById(id); if(!box)return;
var sp=box.querySelector('span'); if(!sp)return;
var night=document.body.className.indexOf('mfx-night')>-1;
if(sp.getAttribute('style')!==null)sp.removeAttribute('style');
sp.style.setProperty('color', night?'#F4F0E8':'#142848');
if(!sp.__b715w){sp.__b715w=1;guard(sp,function(){var n=document.body.className.indexOf('mfx-night')>-1;if(sp.getAttribute('style')!==null)sp.removeAttribute('style');sp.style.setProperty('color',n?'#F4F0E8':'#142848');},{attributes:true,attributeFilter:['style']});}
});
}
function fajrFix(){
var isFajr=document.documentElement.getAttribute('data-mt')==='fajr';
if(!isFajr)return;
var els=[].slice.call(document.querySelectorAll('.hm-rt > span, nav.nav > button.cfab.on > span.lbl, .hm-rt b, #stationMode'));
for(var i=0;i<els.length;i++){
els[i].style.setProperty('color','#142848','important');
els[i].style.setProperty('-webkit-text-fill-color','#142848','important');
}
}
function apply(){
var s=document.getElementById('b714');
if(!s){s=document.createElement('style');s.id='b714';document.head.appendChild(s);}
s.textContent=css;
enforceTop();watchTop();markNav();backBtn();paintArch();alignRail();muteBtn();fixInputs();fixSelects();dedupeTitle();moreCards();rxVol();fajrFix();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
window.addEventListener('pageshow',apply);
document.addEventListener('click',function(){setTimeout(apply,700);},true);
window.addEventListener('scroll',function(){enforceTop();},{passive:true});
guard(document.body,apply,{childList:true,subtree:false});
document.addEventListener('visibilitychange',apply);
setTimeout(apply,900); setTimeout(apply,2400);
})();

(function(){
function $(i){return document.getElementById(i);}
function q(a){return [].slice.call(document.querySelectorAll(a));}
function night(){return document.body.className.indexOf('mfx-night')>-1;}
function methName(){
var id=null;
try{ if(window.S&&S.settings&&S.settings.method!=null) id=String(S.settings.method); }catch(e){}
if(!id){ var s=$('methodSel'); if(s&&s.value) id=String(s.value); }
var M=window.METHODS||[];
for(var i=0;i<M.length;i++){ if(String(M[i].id)===id) return M[i].name; }
return null;
}
function methLabel(){
var me=$('hmMeth'); if(!me) return;
var n=methName(); if(!n) return;
var id=null; try{ if(window.S&&S.settings&&S.settings.method!=null) id=String(S.settings.method); }catch(e){}
if(!id){ var _ms=$('methodSel'); if(_ms&&_ms.value) id=String(_ms.value); }
var _c={1:'باكستان',2:'أمريكا الشمالية',4:'السعودية',5:'مصر',8:'الخليج',9:'الكويت',10:'قطر',16:'الإمارات'}[String(id)]||''; var _dup=false; if(_c){var _i=n.indexOf(_c);while(_i>=0){var _b=_i>0?n.charAt(_i-1):' ',_a=(_i+_c.length<n.length)?n.charAt(_i+_c.length):' ';if(/[^ء-ي]/.test(_b)&&/[^ء-ي]/.test(_a)){_dup=true;break;}_i=n.indexOf(_c,_i+1);}} var tx='طريقة حساب المواقيت: '+n+(_c&&!_dup?' — '+_c:'');
if(me.textContent!==tx) me.textContent=tx;
}
function adhSub(){ q('.hm-cs').forEach(function(e){ if((e.textContent||'').trim()==='عداد وصوت') e.textContent='عداد'; }); }
function hijri(){
var src=$('hijri'); if(!src) return;
var tx=(src.textContent||'').trim(); if(!tx) return;
var d=$('b718hij');
if(d){ if(d.textContent!==tx) d.textContent=tx; return; }
var br=document.querySelector('.hm-brand'); if(!br) return;
d=document.createElement('div'); d.id='b718hij'; d.className='b718-hij'; d.textContent=tx;
br.appendChild(d);
}
function cards(){
q('.hm-card').forEach(function(c){
if(night()){
if(c.style.getPropertyValue('background-color')) c.style.removeProperty('background-color');
if(c.style.getPropertyValue('background')) c.style.removeProperty('background');
if(!c.classList.contains('b718c')) c.classList.add('b718c');
} else if(c.classList.contains('b718c')) { c.classList.remove('b718c'); }
});
}
var css=''
+'html body .hm-more{white-space:nowrap!important;word-break:keep-all!important}'
+'body.mfx-night .hm-card.b718c{background:#1D3559!important;border:1px solid rgba(224,176,36,.30)!important}'
+'.b718-hij{font-size:10.5px;line-height:1.5;margin-top:1px;color:inherit;direction:rtl;text-align:right}'
+'html[data-mt="fajr"] select{color:#142848!important;background:#FFF!important;border-color:rgba(20,40,72,.25)!important}'
+'html[data-mt="fajr"] #surahSearch,html[data-mt="fajr"] #uniSearch{color:#142848!important;background:#FAF6EC!important}'
+'html[data-mt="fajr"] #surahSearch::placeholder,html[data-mt="fajr"] #uniSearch::placeholder{color:rgba(20,40,72,.75)!important}'
+'html[data-mt="fajr"] nav.nav>button.cfab.on>span.lbl{color:#142848!important}'
+'html[data-mt="fajr"] .p26-tile.sel small{color:#142848!important}'
+'html[data-mt="fajr"] #view-adhkar .adh-sec span{color:#5B6878!important}';
function apply(){
var s=$('b718'); if(!s){ s=document.createElement('style'); s.id='b718'; document.head.appendChild(s); }
if(s.textContent!==css) s.textContent=css;
methLabel(); adhSub(); hijri(); cards();
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply); else apply();
window.addEventListener('pageshow',apply);
document.addEventListener('visibilitychange',apply);
document.addEventListener('click',function(){setTimeout(apply,600);},true);
setTimeout(apply,800); setTimeout(apply,2200);
try{ var mo=new MutationObserver(function(){ try{mo.disconnect();}catch(e){} try{apply();}catch(e){} try{mo.observe(document.body,{childList:true,subtree:false,attributes:true,attributeFilter:['class']});}catch(e){} }); mo.observe(document.body,{childList:true,subtree:false,attributes:true,attributeFilter:['class']}); }catch(e){}
})();

(function(){
function q(a){return [].slice.call(document.querySelectorAll(a));}
var css='html body .hm-bar{background:rgba(244,240,232,.16)!important;border-radius:99px!important;overflow:hidden!important}'
+'html body .hm-bar i{background:#E0B024!important;border-radius:99px!important;height:100%!important;display:block!important}'
+'html body .hm-more{display:inline-flex!important;align-items:center!important;gap:3px!important;white-space:nowrap!important}'
+'html body .hm-more svg{flex:0 0 auto!important}';
function apply(){
var s=document.getElementById('b719'); if(!s){s=document.createElement('style');s.id='b719';document.head.appendChild(s);} if(s.textContent!==css)s.textContent=css;
var h=document.getElementById('b718hij'); if(h&&h.parentNode) h.parentNode.removeChild(h);
q('.hm-more').forEach(function(e){
if(e.getAttribute('data-b719')) return; e.setAttribute('data-b719','1');
var t=(e.textContent||'').replace(/[\u203a\u00bb>]/g,'').trim();
e.textContent=t;
var sv=document.createElementNS('http://www.w3.org/2000/svg','svg');
sv.setAttribute('viewBox','0 0 24 24'); sv.setAttribute('width','13'); sv.setAttribute('height','13');
sv.setAttribute('fill','none'); sv.setAttribute('stroke','currentColor'); sv.setAttribute('stroke-width','2');
sv.setAttribute('stroke-linecap','round'); sv.setAttribute('stroke-linejoin','round');
sv.setAttribute('aria-hidden','true');
sv.innerHTML='<path d="M9 6l6 6-6 6"/>';
e.appendChild(sv);
});
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply); else apply();
window.addEventListener('pageshow',apply);
document.addEventListener('click',function(){setTimeout(apply,600);},true);
setTimeout(apply,800); setTimeout(apply,2200);
try{ var mo=new MutationObserver(function(){ try{mo.disconnect();}catch(e){} try{apply();}catch(e){} try{mo.observe(document.body,{childList:true,subtree:false});}catch(e){} }); mo.observe(document.body,{childList:true,subtree:false}); }catch(e){}
})();

(function(){
var css='html body #b718hij{display:none!important}';
function apply(){ var s=document.getElementById('b720'); if(!s){s=document.createElement('style');s.id='b720';document.head.appendChild(s);} if(s.textContent!==css)s.textContent=css; var h=document.getElementById('b718hij'); if(h&&h.parentNode)h.parentNode.removeChild(h); }
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply); else apply();
window.addEventListener('pageshow',apply);
document.addEventListener('click',function(){setTimeout(apply,600);},true);
setTimeout(apply,800); setTimeout(apply,2200);
try{ var mo=new MutationObserver(function(){ try{mo.disconnect();}catch(e){} try{apply();}catch(e){} try{mo.observe(document.body,{childList:true,subtree:false});}catch(e){} }); mo.observe(document.body,{childList:true,subtree:false}); }catch(e){}
})();

(function(){
var OK={prayer:1,qibla:1};
function on(e){
var t=e.target; while(t&&t!==document&&!(t.getAttribute&&t.getAttribute('data-view'))) t=t.parentNode;
if(!t||!t.getAttribute) return;
var v=t.getAttribute('data-view'); if(!v||!OK[v]) return;
if(!(window.QR&&window.QR.showView)) return;
try{ QR.showView(v); }catch(err){}
}
document.addEventListener('click',on,true);
})();

(function(){
var css='html body .top .brand #hijri{display:none!important}';
function apply(){ var s=document.getElementById('b722'); if(!s){s=document.createElement('style');s.id='b722';document.head.appendChild(s);} if(s.textContent!==css)s.textContent=css; }
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply); else apply();
window.addEventListener('pageshow',apply);
document.addEventListener('click',function(){setTimeout(apply,600);},true);
setTimeout(apply,800); setTimeout(apply,2200);
})();

(function(){
function q(a){return [].slice.call(document.querySelectorAll(a));}
function isNight(){
var mt=(document.documentElement.getAttribute('data-mt')||'').toLowerCase();
if(mt==='fajr'||mt==='teal'||mt==='sand'||mt==='light') return false;
if(mt) return true;
return document.body.className.indexOf('mfx-night')>-1;
}
function apply(){
var n=isNight();
var col=n?'#F4F0E8':'#142848';
var bg=n?'rgba(244,240,232,.08)':'#F4F0E8';
var bd=n?'1.5px solid rgba(244,240,232,.55)':'1.5px solid #7E8798';
q('input,textarea,select').forEach(function(e){
var t=(e.type||'').toLowerCase();
if(t==='range'||t==='checkbox'||t==='radio'||t==='color'||t==='file') return;
e.style.setProperty('color',col,'important');
e.style.setProperty('background',bg,'important');
e.style.setProperty('border',bd,'important');
e.style.setProperty('caret-color',col,'important');
});
if(!n){
q('nav .cfab.on .lbl').forEach(function(e){ e.style.setProperty('color','#142848','important'); });
q('.p26-tile small').forEach(function(e){ e.style.setProperty('color','#142848','important'); });
}
var s=document.getElementById('b723');
var css='html[data-mt="fajr"] #surahSearch::placeholder,html[data-mt="fajr"] #uniSearch::placeholder{color:rgba(20,40,72,.75)!important}';
if(!s){ s=document.createElement('style'); s.id='b723'; document.head.appendChild(s); }
if(s.textContent!==css) s.textContent=css;
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply); else apply();
window.addEventListener('pageshow',apply);
document.addEventListener('visibilitychange',apply);
document.addEventListener('click',function(){setTimeout(apply,600);},true);
document.addEventListener('change',function(){setTimeout(apply,300);},true);
setTimeout(apply,700); setTimeout(apply,1800); setTimeout(apply,3000);
try{ var mo=new MutationObserver(function(){ try{mo.disconnect();}catch(e){} try{apply();}catch(e){} try{mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-mt','data-theme']});}catch(e){} }); mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-mt','data-theme']}); }catch(e){}
})();

(function(){
var css='html[data-mt="fajr"] nav.nav>button.cfab.on>span.lbl{color:#142848!important}'
+'html[data-mt="fajr"] .p26-tile.sel small{color:#142848!important}';
function apply(){ var s=document.getElementById('b724'); if(!s){s=document.createElement('style');s.id='b724';document.head.appendChild(s);} if(s.textContent!==css)s.textContent=css; }
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply); else apply();
window.addEventListener('pageshow',apply);
document.addEventListener('click',function(){setTimeout(apply,500);},true);
setTimeout(apply,700); setTimeout(apply,1800);
})();

(function(){
function q(a){return [].slice.call(document.querySelectorAll(a));}
var MAP={Fajr:'الفجر',Sunrise:'الشروق',Dhuhr:'الظهر',Asr:'العصر',Maghrib:'المغرب',Isha:'العشاء'};
function timings(){
try{ if(window.QRTimes&&QRTimes.today&&QRTimes.today.timings) return QRTimes.today.timings; }catch(e){}
try{ var k=Object.keys(localStorage).filter(function(x){return /^qr_prayer_/.test(x);}).sort().pop(); if(k){ var v=JSON.parse(localStorage.getItem(k)); if(v&&v.timings) return v.timings; } }catch(e){}
return null;
}
function want(t){
var m=String(t||'').match(/(\d{1,2}):(\d{2})/); if(!m) return null;
var h=+m[1], mm=m[2];
var is24=true; try{ if(window.QR12&&QR12.is24) is24=QR12.is24(); }catch(e){}
if(is24) return (h<10?'0':'')+h+':'+mm;
var suf=h>=12?'م':'ص'; var h12=h%12; if(h12===0) h12=12; return h12+':'+mm+' '+suf;
}
function fix(){
var T=timings(); if(!T) return;
q('#plist .pitem').forEach(function(row){
var nEl=row.querySelector('.n'), tEl=row.querySelector('.t'); if(!nEl||!tEl) return;
var name=(nEl.textContent||'').trim(), key=null;
for(var k in MAP){ if(MAP[k]===name) key=k; }
if(!key||!T[key]) return;
var w=want(T[key]); if(!w) return;
if((tEl.textContent||'').trim()!==w) tEl.textContent=w;
});
var big=document.querySelector('#view-prayer .ptime');
if(big){
var nk=(document.querySelector('#view-prayer .pitem.now .n')||{}).textContent;
if(nk){ var nm=nk.trim(), kk=null; for(var k2 in MAP){ if(MAP[k2]===nm) kk=k2; } if(kk&&T[kk]){ var w2=want(T[kk]); if(w2&&(big.textContent||'').trim()!==w2) big.textContent=w2; } }
}
}
function apply(){
try{ if(window.QR12&&QR12.set24) QR12.set24(true); }catch(e){}
try{ if(window.QR12&&QR12.retime) QR12.retime(); }catch(e){}
fix();
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply); else apply();
window.addEventListener('pageshow',apply);
document.addEventListener('click',function(){setTimeout(apply,500);},true);
setTimeout(apply,700); setTimeout(apply,1600); setTimeout(apply,3000);
})();


(function(){
function apply(){
try{ if(window.QR12&&QR12.set24) QR12.set24(true); }catch(e){}
try{ if(window.QR12&&QR12.retime) QR12.retime(); }catch(e){}
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply); else apply();
window.addEventListener('pageshow',apply);
document.addEventListener('click',function(){setTimeout(apply,500);},true);
setTimeout(apply,700); setTimeout(apply,1600); setTimeout(apply,3200);
})();


(function(){
function apply(){ try{ if(window.QR12&&QR12.set24) QR12.set24(true); }catch(e){} }
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply); else apply();
setTimeout(apply,900); setTimeout(apply,2500);
})();


(function(){
function q(a){return [].slice.call(document.querySelectorAll(a));}
var MAP={Fajr:'الفجر',Sunrise:'الشروق',Dhuhr:'الظهر',Asr:'العصر',Maghrib:'المغرب',Isha:'العشاء'};
function timings(){
try{ if(window.QRTimes&&QRTimes.today&&QRTimes.today.timings) return QRTimes.today.timings; }catch(e){}
try{ var ks=Object.keys(localStorage).filter(function(x){return /^qr_prayer_/.test(x);}).sort(); if(ks.length){ var v=JSON.parse(localStorage.getItem(ks[ks.length-1])); if(v&&v.timings) return v.timings; } }catch(e){}
return null;
}
function sync(){
try{ if(window.QR12&&QR12.set24) QR12.set24(true); }catch(e){}
var T=timings(); if(!T) return;
var touched=false;
q('#plist .pitem').forEach(function(row){
var nEl=row.querySelector('.n'), tEl=row.querySelector('.t');
if(!nEl||!tEl) return;
var name=(nEl.textContent||'').trim(), key=null;
for(var k in MAP){ if(MAP[k]===name) key=k; }
if(!key||!T[key]) return;
var m=String(T[key]).match(/(\d{1,2}):(\d{2})/); if(!m) return;
var src=(+m[1])+':'+(+m[2]);
if(tEl.dataset.qr12src!==src){ tEl.dataset.qr12src=src; touched=true; }
});
try{ if(window.QR12&&QR12.retime) QR12.retime(); }catch(e){}
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',sync); else sync();
window.addEventListener('pageshow',sync);
document.addEventListener('click',function(){setTimeout(sync,600);},true);
setTimeout(sync,900); setTimeout(sync,2200); setTimeout(sync,4000);
})();

