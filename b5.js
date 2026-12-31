/* ==== radar-ui.js ==== */
/* ============================================================================
   radar-ui.js — واجهة «رادار التلاوة» جوه التطبيق
   الموديل والمطابقة في radar.js (module). هنا: زرار، شاشة موافقة، تسجيل من
   المايك، شريط تنزيل، نتيجة، وفتح الصفحة في المصحف.
   ألوان تيل، أرقام لاتينية.
   ============================================================================ */
(function () {
  "use strict";

  var CONSENT_KEY = "qr_radar_ok_v1";
  var MODEL_MB = "105.7";
  var SECS = 20;
  var radar = null;          /* createRadar() */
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

  /* ------------------------------ المايك ------------------------------ */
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

  /* ------------------------------ التحميل ------------------------------ */
  function ensureRadar(onProgress) {
    if (radar) return Promise.resolve(radar);
    return import("./radar.js").then(function (mod) {
      return Promise.resolve(mod.createRadar({ corpusUrl: "./quran-uthmani.json" })).then(function (r) {
        radar = r;
        return radar.prepare(onProgress).then(function () { return radar; });
      });
    });
  }

  /* ------------------------------ الشاشات ------------------------------ */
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
      body.appendChild(el("p", "radar-p", "أول مرة فقط — حوالي <b>" + MODEL_MB + " ميجا</b>. سيب الصفحة مفتوحة."));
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

  /* ------------------------------ التشغيل ------------------------------ */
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

  /* ------------------------------ التركيب ------------------------------ */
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

;
/* ==== p25-ui.js ==== */
/* ============================================================================
   p25-ui.js — أدوات مشتركة لمسار ٢٥ (شيت / نسخ / أرقام / تنبيه)
   ملف مستقل: بيستخدم window.QR للتنبيه بس. مفيش أي تعديل في ملف تاني.
   ========================================================================== */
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
  /* الأرقام في الواجهة لاتينية دايمًا */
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

  /* ---------------- نسخ ---------------- */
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

  /* ---------------- شيت عام ---------------- */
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

;
/* ==== p25-home.js ==== */
/* ============================================================================
   p25-home.js — مسار ٢٥ / البندين ١ و٤ (الرئيسية)

   ١) «ذكر اليوم» الموجود في home-extra.js بيفضل زي ما هو — هنا بس اللي ناقص:
      • زرار نسخ للنص (ومعاه المصدر: أذكار الصباح/المساء)
      • عدّاد «اذكره X مرات» — بتحسب اللي قلته النهاردة، وبيتصفّر مع يوم جديد
        أو لما الذكر نفسه يتغيّر. بيتخزن في localStorage لوحده (qr_p25_dhikr_v1).
   ٤) «مشاركة الورد»: زرار «نص جاهز للمشاركة» في كارت ورد اليوم — النص فيه عدد
      الصفحات والسورة والنسبة (وصورة الورد موجودة أصلاً في social-extra.js).

   مفيش أي تعديل في ملف تاني، ومفيش نص ذكر مكتوب بإيد هنا: النص بيتقرا من
   كارت «ذكر اليوم» اللي التطبيق راسمه، والسورة من quran/surahs.json.
   ========================================================================== */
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

  /* ---------------- السور (اسم السورة لسطر المشاركة) ---------------- */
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

  /* ==========================================================================
     ١) ذكر اليوم: نسخ + عدّاد
     ========================================================================== */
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

  /* ==========================================================================
     ٤) مشاركة الورد كنص جاهز
     ========================================================================== */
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
    /* السورة = اللي هو واقف عندها في المصحف */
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
    /* الكارت مكانه الرئيسية تحت شريط المواقيت — بننقل نفس الـDOM node
       (نفس الـIDs والكلاسات) ومنسيبش نسخة في شاشة الإذاعة. */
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

  /* ---------------- التركيب ---------------- */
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
    /* تغيّر اليوم أو فترة الذكر (صباح/مساء) */
    setInterval(function () { paintBar(); }, 60000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  /* واجهة صغيرة للاختبار والتسليم — مالهاش أي تأثير على التطبيق */
  window.P25HOME = { bar: paintBar, wird: openWirdSheet, text: wirdText };
})();

;
/* ==== p25-mushaf.js ==== */
/* ============================================================================
   p25-mushaf.js — مسار ٢٥ / البندين ٢ و٣ (المصحف)

   ٢) «وضع المقارنة»: الآية + الترجمة الإنجليزية + التفسير الميسر جنب بعض في
      نفس الشاشة، بتمرير متزامن (أي عمود بيتحرك والتانيين بيتبعوه على نفس
      الآية). النص القرآني من حالة التطبيق نفسها (QR.state().ayahs)، والترجمة
      من deep-en.json (Saheeh International — نفس ملف مسار ١٥)، والتفسير من
      tafsir.json.gz (الميسر — نفس مصدر زرار «تفسير»). مفيش حرف مكتوب بإيد هنا.
   ٣) «الانتقال للسجدة»: صف جوه شيت «أدوات المصحف» بيفتح سجدات السورة اللي انت
      فيها (أو أقرب سجدة لو مفيش)، وعلامة على آية السجدة في صفحة المصحف نفسها.

   مفيش أي تعديل في mushaf-extra.js ولا في app.js — بنضيف صفّين على الشيت
   الموجود، وبنستخدم window.QR بس.
   ========================================================================== */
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

  /* ==========================================================================
     بيانات: مواضع السجدة + حدود الصفحات
     ========================================================================== */
  /* ١٥ موضع سجدة — المفاتيح من مصدر خارجي (api.alquran.cloud/v1/sajda)،
     وأرقام الصفحات بتتحسب من quran/pages.json بتاع التطبيق نفسه. */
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
  /* فهرس الآية العام — بيتحسب من نفس حدود الصفحات (بدون أي جدول زيادة) */
  function pageOf(s, a, starts) {
    if (!starts) return 0;
    /* مقارنة (surah, ayah) بالترتيب الطبيعي كفاية للـbinary search */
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

  /* ==========================================================================
     ٣) علامة السجدة على الآية في الصفحة
     ========================================================================== */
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

  /* ==========================================================================
     ٣) الانتقال للسجدة
     ========================================================================== */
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
            /* أقرب سجدة بعد السورة الحالية (وبعد آخر المصحف نرجع للأول) */
            var next = null;
            for (var i = 0; i < SAJDA.length; i++) { if (SAJDA[i][0] > cur) { next = SAJDA[i]; break; } }
            if (!next) next = SAJDA[0];
            var holder = mk("div");
            body.appendChild(holder);
            sName(next[0], function (nm2) {
              holder.appendChild(row(next, "أقرب سجدة — " + nm2));
            });
          }
          body.appendChild(mk("div", "p25-note", "علامة السجدة بتظهر على الآية نفسها في صفحة المصحف (تلوين وخط تحت)."));
        });
      });
    });
  }

  /* ==========================================================================
     ٢) وضع المقارنة
     ========================================================================== */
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
    /* بعد تكبير الخط بنرجّع التزامن على أول آية ظاهرة */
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

  /* بطاقة آية بحجم مقروء (من ضغطة على أي خانة في المقارنة) */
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

  /* ==========================================================================
     التركيب: صفّين في شيت «أدوات المصحف» الموجود
     ========================================================================== */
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
    /* شيت «أدوات المصحف» بس (mushaf-extra.js بيحطله الـID ده) — قبل كده
       كانت الصفوف بتتضاف لأي شيت مصحف مفتوح (المسبحة / آخر ٥ آيات). */
    var sheet = document.getElementById("m22ToolsSheet");
    if (!sheet || !sheet.classList.contains("on")) return;
    var body = sheet.querySelector(".m22-body");
    if (!body) return;
    if (body.querySelector("#p25RowCmp")) return;
    body.appendChild(toolRow(IC_CMP, "وضع المقارنة", "الآية والترجمة والتفسير جنبًا إلى جنب", function () {
      U.closeSheet();
      /* اقفل شيت المصحف نفسه (بتاع mushaf-extra) عن طريق زرار إغلاقه */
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

  /* واجهة صغيرة للاختبار والتسليم — مالهاش أي تأثير على التطبيق */
  window.P25MUSHAF = { cmp: openCmp, sajdah: openSajdah, verse: openVerse, closeCmp: closeCmp };
})();

;
/* ==== p26-data.js ==== */
/* p26-data.js — المسار ٢٦: نصوص الأذكار والمواقيت.
   كل نص هنا متحقَّق منه على مصدره، والمرجع مكتوب مع كل ذكر:
   - sunnah.com (أرقام الكتب الحديثية: البخاري/مسلم/أبو داود/ابن ماجه)
   - حصن المسلم (hisnmuslim.com / sunnah.com/hisn)
   - النص القرآني زي ما هو في ملف المصحف (Tanzil Uthmani)
   النصوص اللي مش متأكد من ثبوتها اتشالت خالص (شوف تقرير المسار).
   مفيش أي رقم عربي-هندي هنا: كل الأرقام لاتينية. */
window.P26_DATA = {

  /* ---------- ١) أذكار الحج والعمرة ---------- */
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

  /* ---------- ٢) أذكار الطعام والنوم ---------- */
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

  /* ---------- ٣) أذكار السفر ---------- */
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

  /* ---------- ٥) دعاء ختم القرآن ----------
     ملاحظة مهمة: مفيش دعاء خاص ثابت عن النبي ﷺ لختم القرآن.
     الثابت فعل أنس بن مالك: كان إذا ختم جمع أهله وولده ودعا. */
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

  /* ---------- مدن المواقيت ----------
     نسخة من CITIES في app.js (مش متصدّرة هناك)، عشان نحسب وقت الجمعة
     لنفس المدينة وطريقة الحساب المختارة. لو اتضافت مدينة في app.js
     لازم تتضاف هنا كمان. */
  // mirror of CITIES in app.js — keep in sync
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

;
/* ==== p26.js ==== */
/* ============================================================================
   p26.js — المسار ٢٦: الأذكار والمواقيت
   ١) أذكار الحج والعمرة      → تبويب جوه شاشة الأذكار (نفس بنية adhkar-extra)
   ٢) أذكار الطعام والنوم     → نفس التبويبات
   ٣) أذكار السفر             → نفس التبويبات
   ٤) مواقيت الجمع            → كارت جديد جوه شاشة «الراديو» جنب مواقيت الصلاة
   ٥) دعاء ختم القرآن         → تبويب، مربوط بالورد وإحصائيات القراءة

   قواعد الملف:
   - مفيش لمس لأي ملف تاني. الجسر الوحيد window.QR (state / toast / showView).
   - مفيش نص ديني مكتوب هنا: كل النصوص من p26-data.js المتحقَّق منها.
   - أرقام لاتينية (0-9) في كل الواجهة.
   - شاشة الأذكار «ورق كريمي» في الوضعين، فكل ألوانها مكتوبة صريحة ومقيسة.
   ========================================================================== */
(function () {
  "use strict";

  var D = window.P26_DATA || {};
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

  /* ======================= ١–٣) تبويبات الأذكار ======================= */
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
          "الصفحات دي محسوبة من قراءتك في المصحف (" + tot + " صفحة إجمالًا).</div>" +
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
    /* مفيش أي كتابة في شيب الهيدر: عنوان القسم جوه اللوحة بس،
       والشيب بيتخبى وهو مفتوح عشان مفيش تكرار على الشاشة. */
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

    /* مدخل «أذكار أخرى» تحت الشريط: الشريط عنده 3 أزرار بالفعل،
       والرابع كان بيتقص في الشاشات الصغيرة، فبقى كارت مستقل. */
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

  /* ======================= ٤) مواقيت الجمع ======================= */
  var JK = "qr26_jumu_set";
  var jumuAt = null;      /* Date لصلاة الجمعة الجاية */
  var jumuStr = "";       /* "12:14" */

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

  /* جمعة الأسبوع الجاي (أو النهاردة لو لسه ما عدّتش) */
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


  /* v335: وقت الجمعة من نفس محرك حساب المواقيت المحلي اللي بيرسم كارت الظهر،
     عشان الرقمين ما يتناقضوش على نفس الشاشة (كان بيجي من Aladhan برقم مختلف بدقيقتين). */
  function localDhuhr(day) {
    try {
      if (!window.QRTimes || !window.QRTimes.computeAt) return "";
      var c = cityInfo();
      var tz = (window.QRTimes.TZ_BY_CITY || {})[c.id] || "Africa/Cairo";
      /* حساب نقي: setToday كان بيقلب QRTimes.today كلها على يوم الجمعة */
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
    var half = h < 12 ? "ص" : "م";
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ":" + mm + " " + half;
  }

  function cdText(ms) {
    if (ms <= 0) return "دخل وقتها";
    var m = Math.floor(ms / 60000);
    var d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
    if (d > 0) return "باقي " + d + (d === 1 ? " يوم" : " أيام") + " و" + h + (h === 1 ? " ساعة" : " ساعات");
    if (h > 0) return "باقي " + h + (h === 1 ? " ساعة" : " ساعات") + " و" + mm + (mm === 1 ? " دقيقة" : " دقيقة");
    return "باقي " + mm + (mm === 1 ? " دقيقة" : " دقيقة");
  }

  function paintJumu() {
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
      st.textContent = s.on ? ("التنبيه قبلها بـ " + s.min + " دقيقة") : "التنبيه مُعطَّل";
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
      /* لو النهاردة جمعة ووقتها عدّى بكتير، نعرض جمعة الأسبوع الجاي */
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
    /* لو التطبيق كان مقفول أول المدة، بنقول الوقت الفاضل الحقيقي مش عدد الدقايق المضبوط */
    var left = Math.max(0, Math.round((jumuAt - now) / 60000));
    var msg = left > 0 ? ("فاضل " + left + (left === 1 ? " دقيقة" : " دقيقة") + " على صلاة الجمعة")
                       : "دخل وقت صلاة الجمعة";
    toast(msg);
    notify("صلاة الجمعة", left > 0 ? (msg + " — " + clock12(jumuStr)) : (clock12(jumuStr) + " — " + msg));
  }


  /* v336: ستايل كارت «صلاة الجمعة» — الكلاسات دي ماكانش لها أي CSS فالكارت كان مبعوج */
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
        "color:inherit;border:1px solid rgba(128,128,128,.35);font:inherit;font-size:14px}" +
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
          [10, 15, 30, 60].map(function (v) { return '<option value="' + v + '">' + v + " دقيقة</option>"; }).join("") +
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
      toast("التنبيه قبل الجمعة بـ " + st.min + " دقيقة");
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

  /* ======================= التشغيل ======================= */

  /* ================= بند ٤٨: أكتر من مدينة (سفر) ================= */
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
      "background:transparent;color:inherit;border:1px solid rgba(128,128,128,.35);font:inherit;font-size:13px}" +
      "#p26Cities .p26-c-add button{padding:8px 14px;border-radius:10px;border:0;font:inherit;font-size:13px;" +
      "font-weight:700;background:rgba(20,40,72,.22);color:inherit}" +
      "#p26Cities .p26-c-empty{font-size:12px;opacity:.65;padding:6px 2px}";
    (document.head || document.documentElement).appendChild(st);
  }
  function paintCities() {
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

;
/* ==== audio-resilience.js ==== */
/* =========================================================================
   audio-resilience.js — المشغل ما يفضلش ساكت لو المصدر وقع
   تطبيق إذاعة القرآن الكريم — ملف مستقل بيتحمّل بعد app.js
   -------------------------------------------------------------------------
   مش بيمس منطق التشغيل الموجود ولا بيعيد كتابته: بيقرا من الجسر
   window.QRA اللي app.js بيصدّره (audio / state / stations / surahNo /
   surahFile / toast / fmtTime)، وبيضيف حواليه بس.

   ١) «جرّب مصدرًا آخر»
      البدائل هنا متحقَّق منها فعليًا (طلب HEAD لكل لينك، ٢٦ ديسمبر ٢٠٢٦):
        • إذاعة القاهرة   → مرايا radiojar: n0a / n0c / n0d (n0b موجود أصلًا في app.js)
        • تلاوات متواصلة  → backup.qurango.net/radio/tarateel
        • التلاوات الستة  → نفس التسجيل بالبايت على cdn.mp3quran.net
                            (٦٨٤ لينك: ٦ قرّاء × ١١٤ سورة، كلها 200، ومقاسات
                             الملفات مطابقة للسيرفرات الأصلية واحد بواحد)
      الزرار ميظهرش لو مفيش بديل متحقَّق (الشارقة ولبنان حاليًا)، و ميظهرش
      كمان وقت «انقطع الاتصال» لأن المصدر التاني مش هيفيد والنت واقف.

   ٢) مؤشر جودة الاتصال: ضعيف/متوسط/قوي
      من navigator.connection لو المتصفح بيدعمها، وإلا من قياس التشغيل نفسه
      (وقت أول صوت + عدد التوقفات). مفيش أي طلب شبكة ولا تتبّع ولا إرسال
      بيانات لأي جهة — القياس كله من عنصر الصوت المحلي.

   ٣) رسائل مختلفة لكل حالة + زرار إعادة:
      «النت فصل» · «المصدر مش رادّ» · «الملف مش موجود».

   ٤) استئناف: بيحفظ ثانية التلاوة لحظة القطع، ولما النت يرجع بيكمّل من
      نفس المكان. البث المباشر ملوش مكان، فبيرجع للبث الحي.
   ========================================================================= */
(function () {
  "use strict";

  var B = window.QRA;
  if (!B || !B.audio) return;              /* من غير الجسر: الملف بيسكت وخلاص */

  var audio = B.audio;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- ١) البدائل المتحقَّق منها ---------- */
  var LIVE_ALT = {
    cairo: [
      "https://n0a.radiojar.com/8s5u5tpdtwzuv",
      "https://n0c.radiojar.com/8s5u5tpdtwzuv",
      "https://n0d.radiojar.com/8s5u5tpdtwzuv"
    ],
    tarateel: ["https://backup.qurango.net/radio/tarateel"]
  };
  /* نفس تسجيل كل قارئ على الـCDN التاني — r3 لعبد الباسط هي المرتل
     (r1 عنده مجوّد ومدته مختلفة، فمش بديل لنفس الحاجة) */
  var REC_ALT = {
    afasy: "https://cdn.mp3quran.net/audio/mishary-alafasy/r1/",
    husary: "https://cdn.mp3quran.net/audio/mahmoud-husary/r1/",
    minshawi: "https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/",
    maher: "https://cdn.mp3quran.net/audio/maher-muaiqly/r1/",
    basit: "https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/",
    sudais: "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/"
  };

  /* ---------- رسائل الحالات ---------- */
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

  var STALL_MS = 3000;       /* v431: 3 ثواني بدل 12 — وقفة قصيرة مش موت مصدر */
  var K_RESUME = "qr_ar_resume_v1";

  var S = {
    kind: null,          /* نوع العطل الظاهر دلوقتي */
    at: 0,
    pos: 0,              /* ثانية التلاوة لحظة القطع */
    altIdx: 0,
    pending: null,       /* {key, t} استئناف مستني التحميل */
    playedOnce: false,
    startedAt: 0,
    firstMs: 0,
    stalls: 0,
    samples: 0,
    lastSave: 0,
    attemptAt: 0,
    autoResume: false
  };

  /* ---------- أدوات ---------- */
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

  /* البدائل المتاحة للحاجة اللي شغالة دلوقتي — فاضية = مفيش بديل متحقَّق */
  function altUrls() {
    var st = curStation();
    if (!st) return [];
    if (isReciter(st)) {
      var base = REC_ALT[st.id];
      return base ? [base + pad3(surahNo()) + ".mp3"] : [];
    }
    return (LIVE_ALT[st.id] || []).slice();
  }

  /* ---------- ٢) مؤشر جودة الاتصال ---------- */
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
    if (!lv) { q.hidden = true; return; }     /* مفيش أساس للقياس: منعرضش تخمين */
    q.hidden = false;
    q.setAttribute("data-lv", lv);
    t.textContent = QLABEL[lv];
  }

  /* ---------- بناء الواجهة ---------- */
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
    /* تحت اسم المحطة ورسالة المشغل مباشرة — أقرب مكان لعين المستخدم */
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

    /* البديل ميظهرش والنت واقف */
    var alts = altUrls();
    ui.alt.hidden = !(alts.length && kind !== "offline");

    /* رسالة واحدة واضحة: بنخفي رسالة المشغل القديمة وزراره وقت العطل */
    var st = $("status"); if (st) st.style.display = "none";
    var rb = $("retryBtn"); if (rb) rb.classList.remove("show");

    /* علامة «على الهواء» بتفضل شغالة وهي واقفة؟ لأ: بنطفيها لحد ما يرجع
       الصوت (app.js بيرجّعها لوحده أول ما يشتغل) */
    var pill = $("livePill"); if (pill) pill.classList.remove("on");
    var lt = $("liveText"); if (lt) lt.textContent = "متوقف";

    /* الشريط المصغّر بيقول السبب برضه بدل «جارٍ الاتصال» للأبد */
    var ms = $("miniState"); if (ms) ms.textContent = m.kind;

    S.kind = kind;
  }

  function hide() {
    if (ui.panel) ui.panel.hidden = true;
    var st = $("status"); if (st) st.style.display = "";
    S.kind = null;
  }

  /* ---------- ٤) الاستئناف ---------- */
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
    if (Date.now() - (v.at || 0) > 12 * 3600 * 1000) return 0;   /* أقدم من ١٢ ساعة: مش استئناف */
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
    if (!isReciter(st)) return;              /* البث المباشر ملوش مكان */
    var d = 0;
    try { d = audio.duration; } catch (e) { d = 0; }
    if (isFinite(d) && d > 0 && d <= p.t + 1) return;
    try { audio.currentTime = p.t; } catch (e) { return; }
    clearSaved(p.key);
    toast("أكملنا من " + clock(p.t));
  }

  /* ---------- محاولات التشغيل ---------- */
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

  /* لو المحاولة ماوصلتش لصوت، نرجّع لوحة الخطأ (٨ ثواني مهلة معقولة
     لاتصال موبايل بطيء، ومش بنلمس حاجة لو المستخدم وقف بنفسه) */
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

  /* المتصفح بيبلّغ code=4 (SRC_NOT_SUPPORTED) في حالتين مختلفتين: ملف
     مش موجود 404، أو الشبكة رفضت/قطعت الطلب. عشان نفرّق بينهم بنعمل
     طلب واحد صغير (أول بايتين) على نفس اللينك ونقرا الحالة الحقيقية.
     ده مش تتبّع: نفس السيرفر اللي كنا بنشغّل منه، ووقت العطل بس. */
  function probe(url, cb) {
    var done = false;
    var guard = setTimeout(function () { if (done) return; done = true; cb("unreachable"); }, 4500);
    try {
      var ctl = window.AbortController ? new AbortController() : null;
      /* طلب بسيط من غير هيدرز مخصّصة (مفيش preflight)، وبنقطعه أول ما
         نقرا الحالة عشان ما نحمّلش الملف */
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
    /* 404 لملف تلاوة بس هو اللي بيستاهل «الملف مش موجود»؛ البث المباشر
       مش ملف، فأي فشل فيه = المصدر مش رادّ */
    if (code !== 4 || !isReciter(st) || !url) { fail("unreachable"); return; }
    probe(url, function (kind) { fail(kind); });
  }

  function fail(kind) {
    if (S.kind === kind && Date.now() - S.at < 1500) return;   /* مش هنكرر نفس الرسالة */
    var t = 0;
    try { t = audio.currentTime || 0; } catch (e) { t = 0; }
    if (t > 3) S.pos = t;
    remember();
    S.at = Date.now();
    S.samples = S.samples || 0;
    if (kind === "unreachable") S.stalls = Math.max(S.stalls, 2);   /* المصدر مش رادّ = اتصال ضعيف */
    paintQuality();
    show(kind);
  }

  /* ---------- رصد الأحداث ---------- */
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
    /* البث المباشر ملوش مكان يكمّل منه، فبنقول للمستخدم إنه رجع (التلاوة
       ليها توست «أكملنا من …» جوه applyResume) */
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
    /* app.js بيسمع الأول وبيدير سلسلة بدائله هو؛ بنقرا النتيجة بعده */
    setTimeout(function () {
      var url = "";
      try { url = audio.getAttribute("src") || ""; } catch (e) { url = ""; }
      if (!url) return;
      if (!audio.paused) return;
      var rb = $("retryBtn");
      var appGaveUp = !!(rb && rb.classList.contains("show"));
      var code = (audio.error && audio.error.code) || 0;
      if (!appGaveUp && !code) return;      /* المشغل لسه بيجرب مصدره الجاي */
      decide(code);
    }, 80);
  });

  /* توقّف ساكت: الصوت كان شغال وبطّل يتقدّم من غير أي error */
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
      /* v431: جرّب إعادة الاتصال بنفس المصدر مرتين قبل ما تعلن إنه مات */
      S.reconnectTries = (S.reconnectTries || 0) + 1;
      if (S.reconnectTries <= 2 && navigator.onLine !== false) {
        try { var u = audio.src; audio.src = u; audio.load(); audio.play().catch(function(){}); } catch (e) {}
        return;
      }
      S.reconnectTries = 0;
      fail(navigator.onLine === false ? "offline" : "unreachable");
    }
  }, 2000);

  /* ---------- الشبكة ---------- */
  window.addEventListener("offline", function () {
    var url = "";
    try { url = audio.getAttribute("src") || ""; } catch (e) { url = ""; }
    if (!url) return;
    if (!audio.paused) fail("offline");
  });

  window.addEventListener("online", function () {
    paintQuality();
    if (S.kind !== "offline") return;
    /* النت رجع: بنحاول نكمّل لوحدنا، ولو المتصفح رفض نشغّل صوت من غير لمسة
       المستخدم هيلاقي لوحة «إعادة المحاولة» ظاهرة */
    var pos = S.pos;
    S.autoResume = true;          /* عشان نقول للمستخدم إن رجع لوحده */
    armResume();
    S.pos = pos;
    hide();
    var rb = $("retryBtn");
    if (rb) rb.click();
    verifySoon();
  });

  /* الشاشة رجعت للتطبيق: نقيس من جديد */
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) { wdAt = 0; wdLast = -1; paintQuality(); }
  });

  /* ---------- التشغيل ---------- */
  var bootTries = 0;
  function boot() {
    if (!buildUI()) {
      if (++bootTries < 20) setTimeout(boot, 300);   /* استنى لحد ما المشغل يتبني */
      return;
    }
    paintQuality();
    var c = conn();
    if (c && c.addEventListener) {
      try { c.addEventListener("change", paintQuality); } catch (e) { }
    }
  }
  boot();

  /* للتجربة والتصوير من برّه */
  window.AR = {
    level: function () { return apiLevel() || playLevel(); },
    alts: altUrls,
    state: function () { return { kind: S.kind, pos: S.pos, pending: S.pending }; },
    fail: fail
  };
})();

/* =========================================================================
   v324 — «جاري التحميل» بدل الصمت عند التوقف
   -------------------------------------------------------------------------
   القياس على اللايف: أقصى مخزون قدام في البث المباشر ~٢٫٣ ثانية، فأي نزلة
   شبكة بتعمل توقف قصير. الكود ده بيعرّف المستخدم إن ده حاصل (شريط صغير
   «جارٍ التحميل…») وبيحاول يكمّل لوحده بسرعة، بدل ما يفضل ساكت من غير سبب.
   مبيغيّرش أي منطق تشغيل موجود — بيضيف طبقة إظهار + محاولة استئناف بس.
   ========================================================================= */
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
    /* لو التوقف طال أكتر من ٢٫٥ ثانية، نحاول نكمّل بدل ما نسيب المتصفح ساكت */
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

;
/* ==== about.js ==== */
/* ============================================================================
   about.js — «حول والمساعدة والدعم» لتطبيق إذاعة القرآن الكريم
   ----------------------------------------------------------------------------
   ملف مستقل. مفيش أي تعديل على app.js ولا على أي ملف تاني.
   بيضيف شاشتين دخول (الإعدادات + المزيد) ولوحة فيها ٦ صفحات:

     ١) حول التطبيق        — الإصدار · المطوّر · المصادر · التراخيص · شكر
     ٢) سياسة الخصوصية      — اللي بيتخزن على الجهاز بس، ومفيش سيرفر ولا تتبّع
     ٣) الأسئلة الشائعة     — ٨ أسئلة من جوّه التطبيق نفسه
     ٤) كيف تستخدم التطبيق  — ٥ خطوات
     ٥) الإبلاغ والمقترحات  — mailto جاهز + نسخ البلاغ (مفيش سيرفر)
     ٦) شارك التطبيق        — navigator.share مع نسخ اللينك كبديل

   قواعد متّبعة هنا:
   • كل مصادر وتراخيص الصفحة دي مأخوذة من الريبو نفسه (NOTICE.txt،
     quran/text/README.md، تعليقات app.js وduas-data.js وstories.js
     وstyles.css). أي حاجة مصدرها مش موثّق مكتوب جنبها «غير موثّق» —
     مفيش أي مصدر متألّف.
   • أرقام لاتينية، RTL، ويشتغل على ٣٢٠px.
   • الذهبي مش مستخدم هنا خالص.
   • روابط مباشرة: #qhelp أو #qhelp/privacy أو #qhelp/faq ... إلخ.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------------- بيانات ثابتة ---------------- */
  var APP = {
    name: "بَصَائِر",
    tagline: "بث مباشر، مصحف بالصوت، أذكار، قبلة، ومواقيت الصلاة. صوت فقط، بلا موسيقى.",
    dev: "سراج سيد",
    mail: "seragsayed29@gmail.com",
    url: "https://seragsayed.github.io/quran-radio/"
  };

  var SCREENS = [
    { id: "about", t: "حول التطبيق", d: "الإصدار والمطوّر والمصادر والتراخيص", ic: "info" },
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

  /* ---------------- أدوات ---------------- */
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
    /* ١) رقم الإصدار الرسمي لو التطبيق بيوفّره
       ٢) رقم البناء المنشور (من sw.js)
       ٣) رقم البناء من app.js?v= */
    try {
      var qv = window.QR_VERSION;
      if (qv !== undefined && qv !== null && String(qv) !== "") return String(qv);
    } catch (e) { }
    return VER.build || appBuild();
  }

  /* رقم البناء المنشور: نفس الرقم اللي الناشر بيرفعه في sw.js كل نشر */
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
      fetch("./sw.js?t=" + Date.now(), { cache: "no-store" })
        .then(function (r) { return r.ok ? r.text() : ""; })
        .then(function (t) {
          var m = String(t).match(/quran-radio-v(\d+)/);
          fin(m ? m[1] : null);
        }).catch(function () { fin(null); });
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
    /* لو الرقم اتغيّر واللوحة مفتوحة، نعيد رسم الشاشة كلها عشان مفيش رقم قديم في أي مكان */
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

  /* ---------------- بناء اللوحة ---------------- */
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

  /* ---------------- عناصر مساعدة ---------------- */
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

  /* ---------------- الصفحات ---------------- */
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
    foot.appendChild(para("التطبيق ويب يعمل من المتصفح أو مثبَّتًا على الشاشة الرئيسية. لا يوجد حساب، ولا سيرفر يستقبل بياناتك."));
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
    var upMsg = mk("div", "qab-note", "التطبيق يتحدّث تلقائيًا عند فتحه. وهذا الزر يسأل السيرفر إن كان هناك بناء أحدث من الذي يعمل عندك.");
    top.appendChild(upBtn);
    top.appendChild(upMsg);
    out.push(top);

    var src = card();
    src.appendChild(head("المصادر", "من الريبو"));
    src.appendChild(para("هذه هي المصادر التي يستخدمها التطبيق فعلًا، مأخوذة من ملفات المشروع نفسه."));
    [
      ["النص القرآني", "مشروع تنزيل (Tanzil)، النص العثماني إصدار 1.1، منقول حرفيًا بدون تعديل.", "https://tanzil.net/"],
      ["التفسير", "التفسير الميسر من Quran.com (معرّف 16).", "https://quran.com"],
      ["الترجمة الإنجليزية", "Saheeh International عن طريق alquran.cloud.", "https://alquran.cloud"],
      ["التلاوات", "mp3quran.net، سيرفرات cdn.mp3quran.net.", "https://mp3quran.net"],
      ["صوت الآيات", "cdn.islamic.network، تلاوة آية آية.", "https://islamic.network"],
      ["الأذكار والأدعية", "حصن المسلم، hisnmuslim.com.", "https://www.hisnmuslim.com"],
      ["أسماء الله الحسنى", "حديث الترمذي 3507 عبر sunnah.com؛ الشرح مختصر جوّه التطبيق.", "https://sunnah.com/tirmidhi:3507"],
      ["مواقيت الصلاة", "واجهة Aladhan (aladhan.com)، بحسب طريقة الحساب التي تختارها.", "https://aladhan.com"],
      ["حدود صفحات المصحف ومواضع السجدة", "من واجهة alquran.cloud: خريطة الصفحات ومواضع السجدة.", "https://alquran.cloud"],
      ["خطوط صفحات المصحف", "خطوط QCF4 Hafs، ملفات woff2 جوّه التطبيق.", ""],
      ["البث المباشر", "روابط بث من Radiojar، ITWorks، Osina، Qurango.", ""],
      ["رادار التلاوة", "نموذج تسميع صوتي على Hugging Face، بيشتغل عبر Transformers.js جوّه المتصفح.", "https://huggingface.co/nael239/tasme3-whisper-base-ar-quran-web"],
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
    lic.appendChild(note("تقتضي رخصة النص ذكر المصدر، وهو مذكور هنا وفي إعدادات التطبيق. وتُستخدم بقية المصادر كما نشرها أصحابها، والترخيص التفصيلي لكل واحدة غير موثّق في الريبو."));
    lic.appendChild(mk("div", "qab-h qab-sub", "غير موثّق في الريبو"));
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
        msg.innerHTML = "أنت على آخر بناء. لا يوجد أحدث من ذلك على السيرفر.";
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
      "المسبحة وآخر 5 آيات",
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
    net.appendChild(para("لكي يعمل الصوت والمواقيت، التطبيق يطلب بيانات من خوادم المصادر: التلاوات (mp3quran)، صوت الآيات (islamic.network)، المواقيت (aladhan)، حلقات المسابقة (يوتيوب)، ونموذج الرادار أول مرة (Hugging Face، jsDelivr). السيرفرات دي بتشوف عنوان الـIP زي أي موقع على النت."));
    out.push(net);

    var del = card();
    del.appendChild(head("حذف البيانات"));
    del.appendChild(para("حذف بيانات المتصفح يمسح كل شيء. وفي الإعدادات ← البيانات فيه <b>«تصفير كل البيانات والإعدادات»</b>. ولو التطبيق مثبّت على الشاشة الرئيسية، مسح بياناته من إعدادات النظام يمسح كل شيء أيضًا."));
    del.appendChild(note("آخر تحديث للصفحة: 27 ديسمبر 2026. هذه الصفحة نص ثابت داخل التطبيق، ولا يُحمَّل أي جزء منها من سيرفر."));
    out.push(del);
    return out;
  }

  function pageFaq() {
    var out = [];
    var c = card();
    c.appendChild(head("الأسئلة الشائعة", "8 أسئلة"));
    [
      ["لماذا ينزّل «رادار التلاوة» نموذجًا كبيرًا في المرة الأولى؟",
        "النموذج يعمل <b>داخل جهازك</b>، لا يوجد سيرفر يستمع إلى البث. حجمه حوالي 106 ميجا وينزل أول مرة فقط، ويُحفظ في ذاكرة المتصفح المؤقتة، فلا ينزل مرة أخرى إلا إذا مسحت تلك الذاكرة. لذلك الأفضل تنزيله وأنت على شبكة واي فاي."],
      ["لماذا الإشعارات على الآيفون محدودة؟",
        "متصفح الآيفون لا يرسل إشعارات إطلاقًا. يجب إضافة التطبيق إلى الشاشة الرئيسية وفتحه من الأيقونة، وعندها فقط (iOS 16.4 وطالع) تصبح الإشعارات متاحة. والتنبيه قبل الأذان يعمل والتطبيق مفتوح، أمامك أو في الخلفية، لكن لو التطبيق مقفول تمامًا مفيش تنبيه: الويب مش بيصحّي نفسه."],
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
    c.appendChild(head("لا يوجد سيرفر"));
    c.appendChild(para("التطبيق لا يوجد فيه سيرفر يستقبل بلاغات. الزر يفتح تطبيق البريد على جهازك والرسالة جاهزة، <b>أنت من يرسل</b>، ولا يُرسل شيء وحده."));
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

  var PAGES = { about: pageAbout, privacy: pagePrivacy, faq: pageFaq, how: pageHow, report: pageReport, share: pageShare };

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

  /* ---------------- مداخل الشاشة ---------------- */
  function injectEntries() {
    /* ١) الإعدادات — كارت في آخر القسم */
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

    /* ٢) المزيد — سطر بنفس شكل باقي السطور */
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
      /* يتحط جنب «الإعدادات» مباشرة، مش آخر قائمة طويلة */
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

  /* ---------------- تشغيل ---------------- */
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

    /* لو المستخدم دخل من لينكات جوه التطبيق وهو فاتح */
    var nav = document.querySelector(".nav");
    if (nav) nav.addEventListener("click", function () { if (opened) hidePanel(); }, true);

    /* روابط مباشرة: #qhelp أو #qhelp/privacy */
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
