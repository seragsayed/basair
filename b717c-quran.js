/* b717c-quran — مُستخرج من b717c.js (v904) بلا تغيير؛ يُحمَّل عند الطلب */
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
