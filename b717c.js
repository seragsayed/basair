/* بصائر bundle b717c.js — build 717 */

/* ===== audio-resilience.js ===== */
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

   ٤) استئناف: بيحفظ ثانية التلاوة لحظة القطع، ولما النت يرجع بيأكمل من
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
    /* البث المباشر ملوش مكان يأكمل منه، فبنقول للمستخدم إنه رجع (التلاوة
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
    /* النت رجع: بنحاول نأكمل لوحدنا، ولو المتصفح رفض نشغّل صوت من غير لمسة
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
   «جارٍ التحميل…») وبيحاول يأكمل لوحده بسرعة، بدل ما يفضل ساكت من غير سبب.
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
    /* لو التوقف طال أكتر من ٢٫٥ ثانية، نحاول نأكمل بدل ما نسيب المتصفح ساكت */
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


/* ===== about.js ===== */
/* ============================================================================
   about.js — «حول والمساعدة والدعم» لتطبيق إذاعة القرآن الكريم
   ----------------------------------------------------------------------------
   ملف مستقل. مفيش أي تعديل على app.js ولا على أي ملف تاني.
   بيضيف شاشتين دخول (الإعدادات + المزيد) ولوحة فيها ٦ صفحات:

     ١) حول التطبيق        — الإصدار · المطوّر · المصادر · التراخيص · شكر
     ٢) سياسة الخصوصية      — اللي بيتخزن على الجهاز بس، ومفيش خادم ولا تتبّع
     ٣) الأسئلة الشائعة     — ٨ أسئلة من جوّه التطبيق نفسه
     ٤) كيف تستخدم التطبيق  — ٥ خطوات
     ٥) الإبلاغ والمقترحات  — mailto جاهز + نسخ البلاغ (مفيش خادم)
     ٦) شارك التطبيق        — navigator.share مع نسخ اللينك كبديل

   قواعد متّبعة هنا:
   • كل مصادر وتراخيص الصفحة دي مأخوذة من المستودع نفسه (NOTICE.txt،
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
    /* ٠) رقم البناء الحقيقي من الصفحة (QR_BUILD) — بيتغيّر مع كل رفعة
       ١) رقم الإصدار الرسمي لو التطبيق بيوفّره
       ٢) رقم البناء المنشور (من version.json أو sw.js)
       ٣) رقم البناء من app.js?v= */
    try { if (window.QR_BUILD) return String(window.QR_BUILD); } catch (e0) { }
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

  /* مصادر المحتوى — أضيفت بناء على طلب الكابتن: كل مصدر باسمه ورخصته */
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
    net.appendChild(para("لكي يعمل الصوت والمواقيت، التطبيق يطلب بيانات من خوادم المصادر: التلاوات (mp3quran)، صوت الآيات (islamic.network)، المواقيت (aladhan)، حلقات المسابقة (يوتيوب)، ونموذج الرادار أول مرة (Hugging Face، jsDelivr). الخادمات دي بتشوف عنوان الـIP زي أي موقع على النت."));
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


/* ===== whatsnew.js ===== */
/* ============================================================================
   whatsnew.js — نظام «إيه الجديد» + «آخر التحديثات» لتطبيق إذاعة القرآن الكريم
   ----------------------------------------------------------------------------
   ملف مستقل بالكامل. مفيش أي تعديل في أي ملف شغّال:
     • شاشة «إيه الجديد» بتظهر مرة واحدة بعد كل تحديث كبير، بعد تحميل الصفحة.
     • كارت «آخر تحديث» في الإعدادات (رقم النسخة + تاريخ النشر).
     • زرار «راجع التحديثات» في «حول التطبيق» بيفتح آخر 8 تحديثات، سطر لكل واحد.

   المطلوب وقت النشر (سطرين في index.html + سطر في sw.js):
     <link rel="stylesheet" href="./whatsnew.css?v=1">            (في <head>)
     <script src="./whatsnew.js?v=1"></script>                    (آخر <body>)
     "./whatsnew.js", "./whatsnew.css",                            (في SHELL في sw.js)

   كل تحديث جديد: غيّر VERSION و RELEASED تحت، وزوّد سطر في أول LOG،
   وحدّث NEW.items لو التحديث كبير (big: true).

   أرقام لاتينية · RTL · صفر اعتماد على مكتبات.
   ============================================================================ */
(function () {
  "use strict";

  /* ======================== ١) بيانات النسخة ======================== */
  var VERSION = "328";              /* احتياطي فقط — الرقم الحقيقي بيُقرأ من version.json */
  /* v335: مصدر واحد للحقيقة لرقم النسخة: version.json (نفس اللي بيقراه الـsw والكاش) */
  var vReady = null;
  function loadVersion() {
    if (vReady) return vReady;
    /* رقم البناء الحقيقي: من version.json بكاش-باستر، وإلا QR_BUILD، وإلا الاحتياطي */
    var bust = "version.json?t=" + Date.now();
    vReady = fetch(bust, { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
      var b = j && (j.build || j.version || j.v);
      if (!b) b = window.QR_BUILD;
      if (!b) return;
      VERSION = String(b);
      window.QR_VERSION = VERSION;
      if (window.WN) window.WN.version = VERSION;
      /* أي لافتة اتبنت قبل ما الرقم يوصل، بنصلّحها هنا (مفيش رقم قديم يفضل على الشاشة) */
      syncAllVersionLabels();
      [400, 1500, 3000].forEach(function (ms) { setTimeout(syncAllVersionLabels, ms); });
    }).catch(function () { });
    return vReady;
  }
  var RELEASED = "2026-12-26";      /* تاريخ النشر */

  /* مصدر واحد للحقيقة لرقم النسخة: أي حاجة في التطبيق تقرأ ده.
     رقم app.js?v= رقم داخلي للـreload ومش بيتعرض للمستخدم. */
  window.QR_VERSION = VERSION;

  /* اللي بيتعرض في شاشة «إيه الجديد» — نسخة كبيرة بس */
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

  /* آخر التحديثات — الأحدث الأول. تاريخ واحد لكل يوم، وسطر لكل تغيير. */
  var LOG = [
    {
      d: "2027-01-01", v: "646", items: [
        "ست محطات جديدة: السعودية · دبي · أبو ظبي · الأردن · حياة · الكويت.",
        "دعم HLS جوه التطبيق — المحطات اللي بتبث بصيغة m3u8 بقت تشتغل على كروم وأندرويد كمان.",
        "أسماء المحطات بسطرين: الاسم فوق والدولة تحت.",
        "شاشة «ما الجديد» مبقتش تفتح لوحدها — بتفتح من زرارها بس، فمش هتغطي التطبيق ولا هتبلع ضغطة التشغيل.",
        "محطة مكة اتشالت من القايمة (رابطها كان بيترفض في المتصفح). مكانها بقى «إذاعة القرآن الكريم — الكويت» ببث شغال.",
        "لو المحطة مشتغلتش، رسالة «تعذر الاتصال بالمحطة» وزرار إعادة محاولة — مفيش رجوع صامت."
      ]
    },
    {
      d: "2027-01-01", v: "639", items: [
        "الوضع الليلي: إصلاح تباين «الحلقة» و«مباشر» و«القاهرة» و«٠٪ من هدف اليوم» — كلها بقت مقروءة.",
        "أزرار الأيقونات بقت باينة في كل التطبيق — السهم وعلامة الإغلاق رجعوا يظهروا.",
        "شاشة تعريف المصحف بقت تظهر مرة واحدة بس، وبشكل أوضح.",
        "أسماء المحطات كاملة من غير قص، والصف الشغال عليه علامة تشغيل.",
        "رقم النسخة بقى بيتحدّث تلقائي مع كل بناء.",
        "التطبيق بقى بيحدّث نفسه لآخر نسخة لوحده.",
        "الصفحة بقت بتجيب آخر نسخة على طول، من غير ما تعلق على نسخة قديمة."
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

  var K_SEEN = "qr_wn_seen";        /* آخر نسخة اتفرج عليها */

  /* ======================== ٢) أدوات ======================== */
  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
    "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function $(id) { return document.getElementById(id); }

  /* 2026-12-26 → ٢٦ ديسمبر ٢٠٢٦ (أرقام عربية-هندية زي باقي التطبيق) */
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

  /* ======================== ٣) شاشة «إيه الجديد» ======================== */
  var back = null;

  /* v213: أرقام عربي-هندية للشاشة دي (تاريخ وعدد التحديثات) */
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

    /* ---- الهيدر: صف الهوية + شارة النسخة، ثم العنوان وزرار الإغلاق ---- */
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

    /* ---- اللستة: آخر ٣ إصدارات ككروت، الأحدث الأول ---- */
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

    /* ---- الفوتر الثابت ---- */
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

  /* ======================== ٤) شيت «آخر التحديثات» ======================== */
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

  /* ======================== ٥) الإعدادات: كارت «آخر تحديث» ======================== */
  function buildSettingsCard() {
    var c = el("div", "card");
    c.id = "wnCard";
    /* عشان settings-hub يحطّه في قسم «حول» بدل ما يبعزقه في «البيانات» */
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

  /* ======================== ٦) «حول»: زرار «راجع التحديثات» ======================== */
  function injectAbout() {
    /* زرار «راجع التحديثات» بقى في about.js بس — واحد مش اتنين */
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

    /* آخر كارت في الصفحة — بعد «شارك التطبيق» */
    body.appendChild(card);
  }

  /* ======================== ٧) رقم النسخة في «حول» والإعدادات ========================
     app.js?v=111 رقم داخلي للـreload ومش معناه حاجة للمستخدم —
     بنستبدله في العُقد النصية اللي فيها الرقم لوحده (111 أو v111) بـv158. */
  function appInternalVersion() {
    var ss = document.getElementsByTagName("script");
    for (var i = 0; i < ss.length; i++) {
      var m = String(ss[i].getAttribute("src") || "").match(/app\.js\?v=(\d+)/);
      if (m) return m[1];
    }
    return "";
  }

  /* v336: أي نص في الصفحة شكله v<رقم> ولسه على رقم قديم → يتحدّث للرقم الحقيقي */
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
      var w = document.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */, null, false);
      var n;
      while ((n = w.nextNode())) {
        var t = (n.nodeValue || "").trim();
        if (t === old) n.nodeValue = (n.nodeValue || "").replace(old, VERSION);
        else if (t === "v" + old) n.nodeValue = (n.nodeValue || "").replace("v" + old, "v" + VERSION);
      }
    });
  }

  /* ======================== ٨) التشغيل ======================== */
  function injectAll() {
    try { injectSettings(); } catch (e) { }
    try { injectAbout(); } catch (e) { }
    try { syncVersionLabels(); } catch (e) { }
  }

  /* لو الإعدادات/حول اتبنوا بعدنا (settings-extra + settings-hub)، بنعيد المحاولة */
  function watch() {
    var n = 0;
    var t = setInterval(function () {
      n++;
      injectAll();
      if (n > 40) clearInterval(t);
    }, 500);
    /* وبعد أي ضغطة تنقّل، عشان لو صفحة اتبنت من جديد */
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
    /* 644: شاشة «ما الجديد» مبقتش تفتح لوحدها خالص — من الزرار بس.
       كانت بتفتح مع كل بناء جديد وتغطي التطبيق وتبلع الضغطات. */
  }

  /* Esc يقفل أي طبقة مفتوحة */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" && e.keyCode !== 27) return;
    if (sheet && !sheet.hidden) { closeLog(); return; }
    if (isOpen()) closeOverlay();
  });

  if (document.readyState === "complete") setTimeout(boot, 0);
  else window.addEventListener("load", boot);

  /* للتجربة والتصوير من برّه */
  window.WN = {
    version: VERSION, released: RELEASED, log: LOG,
    open: openOverlay, close: closeOverlay,
    openLog: openLog, closeLog: closeLog,
    reset: function () { try { localStorage.removeItem(K_SEEN); } catch (e) { } },
    inject: injectAll
  };
})();


/* ===== bundle-small1.js ===== */
/* حزمة السكربتات الصغيرة — نفس ترتيب التحميل الأصلي */
/* ==== companions.js ==== */
/* ============================================================================
   companions.js — بند ٩٦: «قصص الصحابة»
   صفحة في «المزيد» بتعرض نبذة مختصرة عن صحابة النبي ﷺ.
   كل نبذة ملخّصة من ملخّص مقالة ويكيبيديا العربية لنفس الاسم، ولينك المصدر
   مكتوب تحت كل واحد — مفيش نص قرآني ولا حديث مكتوب هنا، ومفيش معلومة من غير مصدر.
   ========================================================================== */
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

  /* النبذ ملخّصة من ملخّص ويكيبيديا العربية لكل اسم (المصدر في آخر كل كارت) */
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

    /* سطر في «المزيد» */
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
/* ==== native-notify.js ==== */
/* ============================================================================
   native-notify.js — إشعارات النسخة المثبّتة (APK) على أندرويد.
   بيشتغل بس جوه تطبيق Capacitor (window.Capacitor موجود)؛ في المتصفح مفيش أي أثر.
   بيجدول: أذان المواقيت الخمسة + تذكير ورد اليوم — محليًا على الجهاز،
   من نفس حساب المواقيت اللي في التطبيق (QRTimes)، من غير سيرفر ومن غير نت.
   ========================================================================== */
(function () {
  "use strict";
  var Cap = window.Capacitor;
  var LN = Cap && Cap.Plugins && Cap.Plugins.LocalNotifications;
  if (!LN) return;                       /* متصفح عادي: مفيش حاجة تتعمل */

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
/* ==== dnd.js ==== */
/* ============================================================================
   dnd.js — بند ١٠٨: «وضع عدم الإزعاج»
   سويتش في الإعدادات: وهو شغال، الإشعارات بتتوقف وقت ما انت بتقرأ في المصحف.
   الطريقة: بنلفّ Notification و ServiceWorkerRegistration.showNotification
   بغلاف بيسأل الأول: الدنيا هادية؟ لو المستخدم في شاشة المصحف والوضع شغال،
   الإشعار بيتلغى قبل ما يظهر. باقي الوقت كل حاجة زي ما هي.
   ========================================================================== */
(function () {
  "use strict";

  var K = "qr_dnd_v1";
  var $ = function (id) { return document.getElementById(id); };

  function on() { try { return localStorage.getItem(K) === "1"; } catch (e) { return false; } }
  function setOn(v) { try { localStorage.setItem(K, v ? "1" : "0"); } catch (e) { } }

  /* «بتقرأ» = شاشة المصحف هي الشاشة المفتوحة دلوقتي */
  function reading() {
    var v = document.querySelector(".view.active");
    return !!v && v.id === "view-quran";
  }
  function muted() { return on() && reading(); }

  window.QR_DND = { on: on, muted: muted, reading: reading };

  /* ١) قناع على Notification */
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

  /* ٢) قناع على showNotification بتاع الـservice worker */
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
/* ==== polish.js ==== */
/* ============================================================================
   polish.js — بند ١١٨: اتساق الشكل العام
   تنسيق ومسافات وخطوط وأحجام — مش هوية جديدة ومش إعادة تصميم.
   مفيش لون جديد: نفس التيل #142848 والعاجي والذهبي الموجودين.
   مستثنى صريح: شاشة المصحف (#view-quran) وكارت مواقيت الصلاة في الرئيسية.
   ========================================================================== */
(function () {
  "use strict";

  var VIEWS = [
    "#view-home", "#view-more", "#view-settings", "#view-stories", "#view-adhkar",
    "#view-duas", "#view-worship", "#view-companions", "#view-tajweed",
    "#view-sira", "#view-recitations", "#view-queue", "#view-about"
  ];

  /* بنبني المحدّدات واحدة واحدة — مفيش دمج قايمة بفاصلة مع سيلكتور نازل */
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
      /* ١) إيقاع المسافات بين الكروت */
      each("", true) + "{margin-bottom:12px !important}",
      each(" .card", true) + "{margin-bottom:10px !important}",
      /* ٢) عناوين الأقسام */
      each(".secttl") + "{font-size:13px !important;font-weight:700;letter-spacing:.2px;margin:16px 14px 8px !important;opacity:.9}",
      each(".shead", true) + "{margin-bottom:10px !important}",
      each(".stitle", true) + "{font-size:15px !important;font-weight:700;letter-spacing:.1px}",
      each(".smeta", true) + "{font-size:11.5px !important;opacity:.62}",
      /* ٣) صفوف القوايم */
      each(".morelist > button") + "{min-height:46px !important;padding:12px 14px !important;font-size:14px !important;line-height:1.5 !important}",
      each(".morelist > button .chev") + "{opacity:.45}",
      /* ٤) النصوص */
      each(".noterow") + "," + each(".note") + "," + each(".card p", true) + "{line-height:1.75}",
      /* ٥) حواف الأزرار جوه الكروت */
      each(" button", true) + "{border-radius:12px}",
      /* ٦) توحيد العرض: كل الشاشات بنفس عمود الرئيسية (٤٦٠px في النص).
         الهيدر وشريط التنقل والمسجّل بيفضلوا مفرودين لأنهم مش جوه .view.
         المصحف مستثنى: بيفضل بعرضه الكامل. */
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
/* ==== identity.js ==== */
/* ============================================================================
   identity.js — هوية واحدة ثابتة: تيل #142848 + عاجي + ذهبي.
   الذهبي للحالة النشطة والأرقام المهمة بس — مش للعناوين ولا الحدود ولا الأزرار.
   مفيش أي مدخل لتغيير الثيم في التطبيق: نهاري / ليلي بس.
   اللي بيفضل من الإعدادات: الوضع الليلي · خط المصحف · المصحف النصي ·
   إعادة تعيين المظهر · دليل ألوان التجويد.
   ========================================================================== */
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

  /* أي مدخل لتغيير الثيم يتشال من الواجهة (الكود بيفضل، المدخل بيتخفي) */
  function hideThemeEntries() {
    var els = document.querySelectorAll("#themeRow, button, [role=button]");
    for (var i = 0; i < els.length; i++) {
      var t = (els[i].textContent || "").replace(/\s+/g, " ").trim();
      if (t.indexOf("ثيمات زيادة") >= 0) els[i].style.display = "none";
    }
    var row = document.getElementById("themeRow");
    if (row) row.style.display = "none";
  }

  /* كروت تغيير الشكل في الإعدادات: المظهر (تيل/رملي/أخضر) · ثيمات زيادة · خلفية زخرفية */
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

  /* أي ثيم قديم محفوظ بره نهاري/ليلي بيرجع لتيل */
  function normalizeTheme() {
    var h = document.documentElement;
    var t = h.getAttribute("data-theme");
    if (t && t !== "teal" && t !== "navy") {
      h.setAttribute("data-theme", "teal");
      h.removeAttribute("data-dark");
    }
  }

  function run() { css(); hideThemeEntries(); hideLookCards(); normalizeTheme(); }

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
/* ==== path11.js ==== */
/* ==========================================================================
   path11.js — الحالة الفاضية لصفحة «البحث»
   --------------------------------------------------------------------------
   صفحة البحث كانت بتفضل فاضية تمامًا قبل ما المستخدم يكتب. الملف ده بيحط
   مكانها بلوك مفيد: سطر بيقول له يكتب إيه، وتحته اقتراحات جاهزة بتدوس عليها
   فتبحث على طول.

   مستقل بالكامل: مفيش أي تعديل في app.js. بيستخدم نفس الـinput ونفس نتايج
   البحث (#uniSearch / #uniResults) اللي التطبيق بيستخدمهم.
   ========================================================================== */
(function () {
  "use strict";

  var view = document.getElementById("view-search");
  var inp = document.getElementById("uniSearch");
  var host = document.getElementById("uniResults");
  if (!view || !inp || !host) return;

  /* الاقتراحات: كل واحدة بتحط كلمة البحث بتاعتها وخلاص (من غير ما تغيّر فلتر
     «الكل/سور/آيات…») عشان الفلتر ما يفضلش متعلّق بعد كده.
     • «ياسين» بتدوّر بـ«يس» — ده اسم السورة في التطبيق، والبحث حرفي.
     • «أذكار الصباح» بتدوّر بـ«أصبحنا» — أول كلمة في أذكار الصباح، لأن البحث
       بيدوّر في نص الذكر نفسه مش في عنوان القسم. */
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

  /* مكانه بين فلاتر البحث ونتايج البحث */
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

  /* ٣٢٠px: نص الـplaceholder الكامل بيتقطع جوه خانة البحث (٢١٣px في ١٩١px)،
     فبنستبدله بنسخة أقصر على الشاشات الضيقة بس، ونرجّعه زي ما كان فوق ٣٦٠. */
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

  /* الشاشة بتتفتح بـshowView اللي بيغيّر كلاس .view — بنعيد التزامن مع كل فتحة */
  if (window.MutationObserver) {
    new MutationObserver(sync).observe(view, { attributes: true, attributeFilter: ["class"] });
  }
  sync();
})();


/* ===== lock.js ===== */
/* ============ v213: قفل التطبيق (PIN) ============
   رقم محلي على الجهاز بس — مفيش حساب على السيرفر.
   التخزين: qr_v2.lock = { pin:"1234", on:true }
   واجهة: window.QLOCK.{enable,disable,isOn,open,close}
*/
(function () {
  "use strict";
  var AR = "0123456789";
  function toAr(s) { return String(s).replace(/[0-9]/g, function (d) { return AR.charAt(+d); }); }
  function $(id) { return document.getElementById(id); }

  /* ---------- التخزين: نفس تخزين vf.js (vf_prefs_v1.pinHash) ---------- */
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

  /* ---------- الحالة ---------- */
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

    /* شيت الاسترجاع */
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

  /* ---------- الرسم ---------- */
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
    /* وضع إنشاء رقم جديد: خطوتين — اكتب، وأكّد */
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

  /* ---------- الفتح والقفل ---------- */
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

  /* عرض كود الاسترجاع مرة واحدة بعد الإنشاء */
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

  /* صف الإعدادات */
  function paintRow() { }
  function wireRow() { }

  /* إعادة السؤال بعد الرجوع من الخلفية (المدة من prefs.lockDelay، الافتراضي ٣٠ ثانية) */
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
    if (lim < 0) return;                 /* -1 = مش بيسأل تاني في نفس الجلسة */
    if (waited >= lim) open();
  });

  /* أي محاولة من vf.js إنه يعرض قفله القديم → نعرض شاشتنا بدلًا منه */
  function watchOldLock() {
    var vf = document.getElementById("vfLock");
    if (!vf || vf.dataset.qlkWatch === "1") return;
    vf.dataset.qlkWatch = "1";
    new MutationObserver(function () {
      if (vf.classList.contains("on")) { vf.classList.remove("on"); open(); }
    }).observe(vf, { attributes: true, attributeFilter: ["class"] });
  }

  /* قفل بارد: لو مفعّل، بيسأل عند كل تشغيل */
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


/* ===== lock-ui.js ===== */
/* lock-ui.js — صف «قفل التطبيق» في الإعدادات (يربط lock.js بالواجهة) */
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


/* ===== badges.js ===== */
/* ============================================================================
   badges.js — بند ١٤٧ (شارات إنجازات) + بند ١٦٤ (badge على أيقونة التطبيق)
   ----------------------------------------------------------------------------
   ملف مستقل. مفيش أي لمس لـ app.js: الجسر الوحيد window.QR
   (state / toast / showView).

   كل شارة مربوطة برقم مسجّل فعلًا في التطبيق، مفيش رقم مخترع:
     • الإحصائيات ....... S.stats.days (صفحات وآيات لكل يوم) + السلسلة
     • الورد ............ S.wird.days / S.wird.target
     • تحدي ٣٠ يوم ...... qr_s_chal.start + S.wird.days
     • الحفظ ............ qr_f_memo
     • الختمة ........... مجموع الصفحات ÷ ٦٠٤ (نفس حساب p26.js)
     • الأذكار .......... S.adhkar (عدّادات الصباح والمساء)

   الشارة الجديدة = توست واحد خفيف، مش مودال بيقاطع.
   الشارة المقفولة بتقول «3 من 7» مش قفل مبهم.
   الشارة اللي اتفتحت بتفضل مفتوحة (بتتخزن في qr_badges) حتى لو الإحصائيات اتصفّرت.

   ٢) badge على الأيقونة: navigator.setAppBadge / clearAppBadge.
      بيشتغل بس لو الإشعارات مسموحة، وبيتنضّف أول ما التطبيق يبقى في المقدمة.
      المتصفحات اللي مش داعمة (Safari/iOS القديم) بتعدّي من غير أي رسالة خطأ.
   ========================================================================== */
(function () {
  "use strict";

  var Q = window.QB = window.QB || { version: 1 };

  var K_BADGES = "qr_badges";
  var K_MEMO = "qr_f_memo";
  var K_CHAL = "qr_s_chal";
  var KHATMA_PAGES = 604;             /* نفس رقم p26.js */

  /* نفس أرقام ADHKAR في app.js — المعرّف وعدد التكرارات بس (النصوص هناك) */
  var ADH_ITEMS = {
    morning: [["m1", 1], ["m2", 1], ["m3", 1], ["m4", 3], ["m5", 3], ["m6", 3], ["m7", 7], ["m8", 100], ["m9", 100], ["m10", 10]],
    evening: [["e1", 1], ["e2", 1], ["e3", 1], ["e4", 3], ["e5", 3], ["e6", 3], ["e7", 7], ["e8", 100], ["e9", 100], ["e10", 10]]
  };

  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
    "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  /* ------------------------------ أدوات ------------------------------ */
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
  /* الأرقام لاتينية زي باقي التطبيق */
  function n2(v) { return String(Math.max(0, Math.round(+v || 0))); }

  /* ------------------------------ قراءة البيانات ------------------------------ */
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
  /* أيام التحدي المكتملة = أيام الورد اللي وصلت الهدف جوه الـ30 يوم (نفس حساب social-extra) */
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
  /* أذكار اليوم كاملة: الصباح أو المساء */
  function adhBest() { return Math.max(adhDone("morning"), adhDone("evening")); }
  function adhPeriodNow() { return new Date().getHours() < 15 ? "morning" : "evening"; }
  function adhRemaining() {
    var p = adhPeriodNow(), c = adhCounts(p), n = 0;
    ADH_ITEMS[p].forEach(function (it) { if ((+c[it[0]] || 0) < it[1]) n++; });
    return n;
  }

  /* ------------------------------ الشارات ------------------------------ */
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

  /* g: 0 = الورد والقراءة · 1 = المواظبة · 2 = الحفظ والذكر */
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

  /* الحالة المخزّنة: { v:1, at:{id:dateKey}, seen:{id:1} } */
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

  /* ------------------------------ الشاشة ------------------------------ */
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
          : "فاضل " + n2(m.length - on) + (m.length - on >= 3 && m.length - on <= 10 ? " شارات" : " شارة") + ". كل واحدة مكتوب بجانبها المتبقي كم.");
    }
    GROUPS.forEach(function (t, gi) {
      var host = v.querySelector('[data-bg-g="' + gi + '"]');
      if (!host) return;
      host.innerHTML = m.filter(function (x) { return x.b.g === gi; }).map(cardHTML).join("");
    });
    var en = $("bgEntryN");
    if (en) en.textContent = n2(on) + " من " + n2(m.length);
  }

  /* ------------------------------ التوست ------------------------------ */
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

  /* ------------------------------ المداخل ------------------------------ */
  function mountEntries() {
    /* سطر في «المزيد» */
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
    /* زرار في كارت الإحصائيات */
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

  /* ======================================================================
     ٢) badge على أيقونة التطبيق — عدد الأذكار المتبقية في الفترة الحالية
     ----------------------------------------------------------------------
     ليه ده مش «الصلاة الجاية»: رقم الصلاة الجاية لازم يتغيّر كل دقيقة،
     ومش واضح هو ساعات ولا دقايق. الأذكار رقم بيقل لما تخلّص ذكر، وبيوصل
     صفر لما تخلص، فالأيقونة بتنضف لوحدها من غير أي كود زيادة.
     ====================================================================== */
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
    /* v323: شلنا الرقم اللي كان بيظهر على أيقونة التطبيق (كان عدد الأذكار المتبقية).
       رقم من غير كلمة جنبه مش مفهوم — «١٠» لوحدها مش بتقول للمستخدم حاجة،
       فالأفضل الأيقونة تفضل نضيفة. الشارات نفسها جوّه التطبيق زي ما هي. */
    clearBadge();
  }

  /* رقم الزرار في كارت الإحصائيات بيتحدّث مع أي تغيير في الأرقام */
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

  /* ------------------------------ التشغيل ------------------------------ */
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


/* ===== v177.js ===== */
/* ============================================================================
   v177 — تلات أدوات مستقلة (مفيش لمس لمنطق التطبيق غير سطر واحد في app.js)
   ١) تكرار الآية/السورة في مشغل المصحف  ٢) مقارنة قارئين A/B على نفس الآية
   ٣) اختصارات لوحة المفاتيح للويب + شاشة مساعدة
   ========================================================================== */
(function () {
  "use strict";

  var K_REP = "qr_repeat";
  var K_AB  = "qr_ab";

  /* نفس قايمة القرّاء اللي في app.js — المعرّفات والبت ريت من cdn.islamic.network */
  var REC = [
    { id: "ar.alafasy",            name: "مشاري العفاسي",     br: 128 },
    { id: "ar.husary",             name: "محمود الحصري",      br: 128 },
    { id: "ar.minshawi",           name: "المنشاوي",          br: 128 },
    { id: "ar.mahermuaiqly",       name: "ماهر المعيقلي",     br: 128 },
    { id: "ar.abdulbasitmurattal", name: "عبد الباسط (مرتل)", br: 64  },
    { id: "ar.abdurrahmaansudais", name: "عبد الرحمن السديس", br: 64  }
  ];

  function $(id) { return document.getElementById(id); }
  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return "0123456789"[+d]; }); }
  function qstate() { try { return (window.QR && QR.state) ? QR.state() : null; } catch (e) { return null; } }
  function toast(m) { try { if (window.QR && QR.toast) QR.toast(m); } catch (e) { } }

  /* ========================================================================
     ١) التكرار
     ====================================================================== */
  var MODES = [
    { k: "1",  n: 1,  label: "مرة" },
    { k: "3",  n: 3,  label: "3" },
    { k: "5",  n: 5,  label: "5" },
    { k: "a",  n: 0,  label: "آية" },   /* ٠ = مستمر على الآية */
    { k: "s",  n: -1, label: "السورة" } /* -١ = مستمر على السورة */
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
    /* v179: مفيش توست — كان بيقع فوق صفحة المصحف. السطر تحت الشرائح هو اللي بيقول الحالة */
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

  /* بينادي عليه app.js عند نهاية الآية — لو رجّع true يبقى التطبيق ميأكملش */
  function onEnded() {
    var m = repMode();
    if (m.n === 1) return false;
    var qa = $("qAudio");
    if (!qa) return false;
    if (m.n === 0) { qa.currentTime = 0; qa.play(); return true; }          /* آية مستمرة */
    if (m.n > 0) {
      rep.c = (rep.c || 0) + 1;
      if (rep.c < m.n) { write(K_REP, rep); qa.currentTime = 0; qa.play(); return true; }
      rep.c = 0; write(K_REP, rep); return false;
    }
    /* السورة: لو دي آخر آية في السورة نرجّعها من أول آية ونأكمل */
    var cur = document.querySelector("#qtext .cur");
    var key = cur ? cur.getAttribute("data-ayah") : null;
    if (!key || key.indexOf(":") < 0) return false;
    var ss = +key.split(":")[0], aa = +key.split(":")[1];
    var meta = (window.QR && QR.surahMeta) ? QR.surahMeta(ss) : null;
    var total = meta && meta.numberOfAyahs;
    if (!total || aa < total) return false;          /* لسه فيه آيات بعدها */
    playFromAyah(ss, 1);
    return true;
  }

  /* يشغّل آية محددة (سورة/آية) من غير ما يفتح صفحة غلط — بيستنى الصفحة تحمّل بعدين بينادي playAyah */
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

  /* ========================================================================
     ٢) مقارنة قارئين A/B
     ====================================================================== */
  var ab = read(K_AB, { a: REC[0].id, b: REC[1].id, alt: true });
  if (!ab || !ab.a) ab = { a: REC[0].id, b: REC[1].id, alt: true };
  var abAudio = null, abTurn = "a", abAyahNo = 0, abSurah = 0, abAyah = 0, abWanted = false;

  function recById(id) { for (var i = 0; i < REC.length; i++) if (REC[i].id === id) return REC[i]; return REC[0]; }
  function urlFor(r, num) { return "https://cdn.islamic.network/quran/audio/" + r.br + "/" + r.id + "/" + num + ".mp3"; }

  function abTarget() {
    var st = qstate();
    if (!st || !st.ayahs || !st.ayahs.length) return null;
    /* الآية المقصودة: المعلّمة في الصفحة، وإلا آخر آية اتسمعت، وإلا أول آية في الصفحة */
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

  /* ========================================================================
     ٣) اختصارات لوحة المفاتيح
     ====================================================================== */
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
    if (k === "ArrowRight") { e.preventDefault(); step(-1); return; }   /* RTL: يمين = السابق */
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
    /* بند ١١٧: «قارن قارئين (أ/ب)» اتشال من «المزيد» لأن «قارن القرّاء» بقى
       المدخل الوحيد للمقارنة. الشاشة نفسها (openAB) لسه موجودة في الملف
       وبتتنادى من أي مكان تاني لو احتجناها — اتشال السطر بس. */
    var list = document.querySelector("#view-more .morelist");
    if (list) {
      var oldAb = list.querySelector('[data-ab="1"]');
      if (oldAb) oldAb.remove();
    }
    /* سطر الاختصارات في الإعدادات */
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
    /* «قارن» جوّه صف التكرار — مش في شريط المشغل عشان ما يزحمش القارئ */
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


/* ===== mfx.js ===== */
/* ============================================================================
   mfx.js — تخطيط صفحة المصحف الثابت (fixed design + transform: scale)
   ----------------------------------------------------------------------------
   القرار المعتمد (٢٦ ديسمبر): مقاس تصميم واحد، والصفحة تتكبّر كوحدة واحدة
   بـtransform: scale. مفيش أي حساب خط لكل جهاز، ومفيش تمديد سطور.

   النتيجة: نفس الصفحة بالحرف على كل الشاشات، والصفحة كاملة دايماً —
   من غير سكرول ومن غير زووم.

   كل الأرقام هنا ثوابت تصميم بالبكسل. مفيش قياس جهاز بيدخل فيها.
   ============================================================================ */
(function () {
  'use strict';

  /* ---------- مقاسات التصميم ---------- */
  var DW = 430;                 /* عرض الصفحة في التصميم */
  var ROWS = 15;                /* شبكة المصحف المطبوع */
  var FS = 23;                  /* مقاس خط التصميم */
  var LH = 2.15;                /* ارتفاع السطر = ٢٫١٥ × الخط */
  var PITCH = FS * LH;          /* ٤٩٫٤٥px بين السطر والتالي */
  var PADX = 8, PADT = 6, BAND = 30, PADB = 24;
  var DH = Math.round(PADT + BAND + ROWS * PITCH + PADB);   /* ٨٠٢px */
  var CW = DW - PADX * 2;       /* ٤١٤px عرض النص */
  var BASMALA = 0.72;           /* بسملة السطر المستقل: ٧٢٪ من عرض النص زي المطبوع */

  /* بيقفل حسابات app.js / vf.js / mushaf-extra.js القديمة (سطر واحد في كل ملف) */
  window.__mfxOn = true;

  function $(id) { return document.getElementById(id); }
  function qa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* البطاقة اللي فيها #qtext — بتفضل هي نفسها مهما لفّينا الصفحة */
  function cardOf(el) {
    var p = el;
    while (p && !(p.classList && p.classList.contains('card'))) p = p.parentNode;
    return p || (el && el.parentNode);
  }

  /* ---------- ١) الهيكل: مسرح بمقاس التصميم + الصفحة جواه ---------- */
  function ensure() {
    var host = $('qtext');
    if (!host) return null;
    var card = cardOf(host);
    if (!card) return null;
    var stage = $('mfxStage');
    var page = $('mfxPage');

    /* شبكة أمان: لو اتكرر الهيكل (لفّ مزدوج) نرجّع المحتوى للبطاقة ونبني من جديد */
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

    /* الترويسة ورقم الصفحة جوه الصفحة نفسها — يتكبّروا معاها وميتقصّوش */
    var pg = host.querySelector('.mpage');
    var mh = host.querySelector('.mhead');
    if (mh && pg && mh.parentNode !== pg) pg.insertBefore(mh, pg.firstChild);
    var pn = host.querySelector('.mpageno') || card.querySelector('.mpageno') || page.querySelector('.mpageno');
    if (pn && pn.parentNode !== page) page.appendChild(pn);
    /* v224: رقم الصفحة يبقى رقم واحد نضيف — نشيل أي نسخة زيادة وأي نص غريب */
    fixPageno();
    /* vf.js كان بيلف البطاقة flex عشان رقم الصفحة — بنفكّ ده في الوضع الثابت */
    if (card.style.display === 'flex') { card.style.display = ''; card.style.flexDirection = ''; }
    host.style.flex = '';
    host.style.minHeight = '';
    return { card: card, stage: stage, page: page, host: host };
  }

  /* ---------- ٢) تنسيق الصفحة على مقاس التصميم (ثوابت) ---------- */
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
    /* بسملة الفاتحة (١:١) بتتوسّط سطرها زي المطبوع */
    lines.forEach(function (l) {
      if (l.querySelector('[data-ayah="1:1"]')) l.classList.add('mcenter');
    });

    /* وردة رقم الآية: مقاس ثابت من إيقاع السطر */
    var ns = Math.round(PITCH * 0.74), nfs = Math.round(PITCH * 0.40), nva = -Math.round(PITCH * 0.10);
    qa('.num,.qcfnum', pg).forEach(function (n) {
      n.style.setProperty('height', ns + 'px', 'important');
      n.style.setProperty('width', ns + 'px', 'important');
      n.style.setProperty('font-size', nfs + 'px', 'important');
      n.style.setProperty('vertical-align', nva + 'px', 'important');
    });

    /* بسملة السطر المستقل: بتتظبط على نسبة من عرض النص. القياس هنا على مقاس
       التصميم نفسه، فالنتيجة واحدة على كل الأجهزة. */
    qa('.mline.hdr:not(.band) .qrun', pg).forEach(function (run) {
      run.style.removeProperty('font-size');
      void run.offsetWidth;
      var w = run.offsetWidth;
      if (!w) return;
      var cur = parseFloat(getComputedStyle(run).fontSize) || FS;
      var fs = Math.round(cur * (CW * BASMALA) / w * 100) / 100;
      if (!isFinite(fs) || fs <= 0) return;
      /* حماية من قياس مبكر (الخط لسه ما اتحمّلش): المقاس لازم يفضل قريب من مقاس النص */
      if (fs > FS * 2.2) return;
      if (fs < FS * 0.5) return;
      run.style.setProperty('font-size', fs + 'px', 'important');
    });
  }

  /* ---------- ٣) الصفحة تتكبّر كوحدة وتتوسّط ---------- */
  function setK(o, k) {
    o.page.style.width = DW + 'px';
    o.page.style.height = DH + 'px';
    o.page.style.transform = 'scale(' + k + ')';
    o.stage.style.width = Math.round(DW * k) + 'px';
    o.stage.style.height = Math.round(DH * k) + 'px';
  }

  /* v224: رقم الصفحة رقم واحد نضيف — أي نسخة زيادة أو نص غريب يتشال */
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
      /* v222: لازم يتشال في كل مسارات الخروج، وإلا الصفحة بتتجمد بعد «خروج» */
      document.documentElement.classList.remove('vf-noscroll');
      document.body.classList.remove('vf-noscroll');
    }
    var qbar = document.querySelector('#view-quran .qbar');
    var barTop = qbar ? qbar.getBoundingClientRect().top : window.innerHeight;
    /* v333: المشغّل الصغير بيقعد فوق شريط التنقل — لازم يتحسب في المساحة المتاحة */
    var miniBar = document.getElementById('mini');
    var miniRect = null;
    if (miniBar && miniBar.classList.contains('show')) {
      miniRect = miniBar.getBoundingClientRect();
      if (miniRect.height > 20 && miniRect.top > 100 && miniRect.top < barTop) barTop = miniRect.top;
    }
    /* v334: الصندوق الثابت بتاع صورة الصفحة لازم يقف فوق المشغّل الصغير كمان، مش فوق شريط التنقل بس */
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
    /* v334: الصورة نفسها تتصغّر لتناسب الصندوق بدل ما تتقصّ — الصفحة كاملة لازم تبان */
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
    /* ارتفاع شاشة القراءة بيتظبط على المساحة الحقيقية — عشان مفيش أب يقصّ الصفحة */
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
    /* v269: على الموبايل الأفقي الارتفاع صغير جدًا (200px) فالصفحة بتبقى غير مقروءة.
       لو العرض يسمح بصفحة أكبر، بنكبر بالعرض ونسيب الصفحة تتسكرول بالطول. */
    if (kW > kH && kH < 0.45 && kW > 0.3) {
      /* بس لما الطول يخلي الصفحة غير مقروءة — 1280×720 (kH≈0.62) ما بيتأثرش */
      k = Math.min(kW, 1);
      scrollY = true;
    }
    if (!(k > 0.05)) k = 0.05;
    if (rv && reading) rv.style.overflowY = scrollY ? 'auto' : '';

    /* v272: لازم نحط المقاس على المسرح والصفحة مرة واحدة على الأقل،
       وإلا المسرح بيفضل ارتفاعه صفر ومفيش حاجة تتسكرول. */
    setK(o, k);

    /* حلقة تصحيح واحدة: لو البطاقة (بحشوها) لسه بتعدّي حدّ سطر التحكم،
       بنصغّر بنفس النسبة. مفيش أي قياس خط هنا — بس مقاس الصفحة كوحدة. */
    for (var i = 0; i < (scrollY ? 0 : 3); i++) {
      setK(o, k);
      var over = o.card.getBoundingClientRect().bottom - limit;
      if (over <= 0.5) break;
      var nh = DH * k - over;
      if (nh < 120) break;
      k = Math.round(k * (nh / (DH * k)) * 10000) / 10000;
    }
  }

  /* ---------- ٤) التشغيل ---------- */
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
    [3000, 6000].forEach(function (ms) { setTimeout(run, ms); });       /* شبكة أمان: أي إعادة رسم أو تغيّر في الشرائط */
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();


/* ===== timings.js ===== */
/* =========================================================================
   timings.js — تظليل الآية اللي بتتقرا مع التلاوة (v1)
   -------------------------------------------------------------------------
   بيقرا data/timings/{bundle}.json.gz (مولّد من mp3quran v4: صف لكل آية
   [رقم الآية, بداية ms, نهاية ms]، والبسملة آية ٠ مدمجة مع الآية ١).
   وبيحرّك التظليل مع صوت «تلاوات كاملة» (#axAudio) على شاشة النص.
   مفيش أي نص ديني مكتوب هنا — أرقام بس.
   ========================================================================= */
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

  /* القارئ والسورة من مصدر الصوت نفسه — مش من حالة مخزّنة */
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

  /* الحزم محفوظة gzip في data/timings/ — نقرا index.json ونجيب ملف المقرئ ونفكّه */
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
  /* يرجّع { "1": [[n,start,end],...], ... } زي اللي tick() بيتوقعه */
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


  /* ================= بند ٤٤: تزامن كلمة بكلمة ================= */
  var V4 = { basit: 51, husary: 113, minshawi: 107, afasy: 118, maher: 97, sudais: 52,
    shuraim: 30, alijaber: 74, ayyub: 104, saadghamdi: 29, ajmi: 5, yaserdosari: 89,
    shatri: 4, banna: 116, mustafaisamil: 120, tablawi: 101 };
  var W = {};          /* rid|surah -> rows */
  var WASK = {};
  var NO = {};         /* rid|surah -> غير مدعوم (مفيش word-timings) — مش بنعيد الطلب */
  var band = null, bandKey = "";

  function loadWords(rid, s, cb) {
    var k = rid + "|" + s;
    if (W[k]) { cb(W[k]); return; }
    if (NO[k]) { cb(null); return; }   /* قارئ/سورة مش مدعومين: بنسكت من غير أي طلب تاني */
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

  /* الشريط بيتحسب من نطاق الكلمة نفسه — مفيش أي تغيير في نص الصفحة أو خطها */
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

  /* بيرجّع نطاق كلمة واحدة بالظبط من الرسم — ولو ترقيم المزوّد مختلف عن تقسيم
     الرسم بنربط بالنسبة عشان الشريط ما يقعش على أكتر من كلمة */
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
    /* التظليل لازم يقع على كل أجزاء الآية: مقاطع النص + وردة الرقم */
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


/* ===== clock12.js ===== */
/* clock12.js — نظام الوقت ١٢/٢٤ ساعة.
   الافتراضي ١٢ ساعة، والإعداد في «الإعدادات» ويطبّق على كل وقت في التطبيق. */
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

  /* إعادة كتابة الأوقات المعروضة نفسها — لأن بعض القوايم بتترسم قبل تحميل الملف ده */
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
      /* نحفظ الأصل ٢٤ ساعة مرة واحدة، وأي إعادة تحويل تقرأ الأصل لا الناتج */
      if (!el.dataset.qr12src) {
        var v0 = norm(el.textContent);
        if (!v0) return;
        el.dataset.qr12src = v0.h + ":" + v0.m;
      }
      var sp = String(el.dataset.qr12src).split(":");
      var v = { h: Number(sp[0]), m: Number(sp[1]) };
      if (!isFinite(v.h)) return;
      var out = hm(v.h, v.m);
      /* في شريط المواقيت المساحة ضيقة: من غير مسافة قبل ص/م */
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
    /* نجبر كارت الصلاة يتبني من جديد بالأرقام الجديدة */
    try {
      var pr = document.getElementById("hmPrayers");
      if (pr) pr.setAttribute("data-sig", "");
      var vp = document.getElementById("view-prayer");
      if (vp) vp.setAttribute("data-sig", "");
    } catch (e) { }
    /* إعادة رسم الشاشات اللي فيها أوقات */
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


/* ===== busy-listen.js ===== */
/* =========================================================================
   busy-listen.js — بند ٦٤: «اسمع وأنت مشغول»
   بياخد أقصر القصص الصوتية الظاهرة، يضيفها لقائمة «استمع لاحقًا»، ويشغّل
   القائمة على طول — مناسب للمشي/القيادة (مفيش شاشة تتفرج عليها).
   ========================================================================= */
(function () {
  "use strict";
  var MAX = 8, TRY = 16;

  function $(id) { return document.getElementById(id); }

  function rows() {
    var v = $("view-stories");
    if (!v) return [];
    return Array.prototype.slice.call(v.querySelectorAll(".trow"));
  }

  /* أرقام عربية-هندية ← لاتينية، عشان ترتيب المدة يشتغل */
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

  /* إضافة قصة: زر الصف لو موجود، وإلا ننده addItem مباشرة (الزر بيتحط بعد الرسم) */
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
    /* لو شاشة القصص لسه ما اترسمتش (بنفتح من الرئيسية) نفتحها ونستنى رسمها */
    if (!list.length && !(window.__blWait > 0)) {
      window.__blWait = 1;
      try { QR.showView("stories"); } catch (e) { }
      setTimeout(function () { window.__blWait = 0; start(); }, 700);
      return;
    }
    if (!list.length) { toast("لا توجد قصص صوتية ظاهرة الآن"); return; }
    list.sort(function (a, b) { return durOf(a.textContent) - durOf(b.textContent); });

    /* أزرار «＋» بتتحط بعد الرسم — بنطلبها ونستنى شوية قبل ما نحكم إن مفيش إضافة */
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


/* ===== adhkar-sections.js ===== */
/* adhkar-sections.js — صفحة الأذكار: أقسام بس، والدخول على القسم يفتح محتواه.
   نفس الشاشة بحالتين: حالة «الأقسام» وحالة «قسم مفتوح» بسهم رجوع. */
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
    /* سهم الرجوع: لو إحنا جوه قسم، يرجع للأقسام مش للرئيسية */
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


/* ===== more-tawashih.js ===== */
/* more-tawashih.js — مدخل «تواشيح وابتهالات» في «المزيد».
   المحتوى موجود في التطبيق (29 مادة) بس مكنش ليه أي مدخل بعد ما الرئيسية اتغيّرت. */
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
      if (v) v.style.display = "";          /* tawashih.js بيقفل الشاشة بـ display:none */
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


/* ===== qfont-extra.js ===== */
/* ============================================================================
   qfont-extra.js — بند ٤ (الخطوط): صف اختيار خط النص القرآني في الإعدادات
   ----------------------------------------------------------------------------
   ملف مستقل زي باقي ملفات *-extra: مفيش لمس لمنطق app.js.
   الخطوط نفسها معرّفة في styles.css مع ترخيصها:
     • أميري قرآن ....... Khaled Hosny — SIL OFL 1.1 — fonts/amiri-quran-arabic.woff2
     • نسخ .............. Noto Naskh Arabic (Google Fonts) — SIL OFL 1.1 — noto-naskh-arabic.woff2
     • شيرازادي ......... Scheherazade New (SIL) — SIL OFL 1.1 — scheherazade-new.woff2
   الافتراضي «أميري قرآن» — مفيش أي تغيير في الشكل لحد ما المستخدم يختار.
   الاختيار بيتخزن في localStorage: qr_qfont
   ========================================================================== */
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


/* ===== qword.js ===== */
/* qword.js — تظليل الكلمة اللي بتتقرا دلوقتي في صفحة المصحف (بند ٣٨)
   التوقيتات من quran.com (qdc) لنفس التسجيلات اللي على cdn.islamic.network.
   التظليل بيحصل بتغليف الحرف نفسه في span، فالنص بيبقى فوق الخلفية ومقروء. */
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
  /* بنقسّم حروف السطر لـ spans مرة واحدة بس؛ النص نفسه ما بيتغيرش */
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
    /* حروف QCF متخزّنة بالترتيب البصري (يسار→يمين)، فالكلمة رقم wi
       جوه السطر اللي طوله L وبيبدأ عند الكلمة a+1 = الحرف رقم L-(wi-a) */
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


/* ===== dateconv.js ===== */
/* dateconv.js — محوّل التاريخ الهجري/الميلادي (بند ٤٩) */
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


/* ===== surah-search.js ===== */
/* v304: البحث بأسماء السور — وحدة مستقلة بتقرا surahs.json وبتضيف نتائج «سور»
   قبل نتائج البحث الموحّد، من غير ما تلمس منطق البحث الأصلي. */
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

  /* إعادة الإدراج لو البحث الأصلي مسح المحتوى أو أعاد الرسم */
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


/* ===== layout.js ===== */
/* ============================================================================
   layout.js — بصائر · تمريرة تنظيم واحدة (آخر سكربت في الصفحة)
   الهدف: تقليل التكدس في الرئيسية وتوحيد التنقل من غير ما تتشال وظيفة.
   كل عنصر بيتحرّك أو يتضغّط؛ اللي بيتخفي من الرئيسية له نفس المكان ظاهر في تاب.
   لو محتاج ترجّع كل حاجة زي ما كانت: شيل السطر <script src="./layout.js"> من index.html.
   ========================================================================== */
(function () {
  "use strict";
  if (window.__lx) return;
  window.__lx = 1;

  var CSS = [
    /* ---------- عام ---------- */
    ".lx-hide{display:none!important}",
    /* ---------- الرئيسية: الترتيب بـCSS (بيصمد أمام إعادة رسم التطبيق) ---------- */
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
    /* ---------- الرئيسية: بطاقة الصلاة ---------- */
    "#view-home .v2-row{display:none!important}",
    "#view-home .v2-strip{padding:10px 12px!important;margin-bottom:6px!important}",
    "#view-home .lx-cnt{padding:8px 12px!important;margin:0 0 12px!important;border-radius:14px!important}",
    "#view-home .lx-cnt *{font-size:13px!important;line-height:1.5!important}",
    "#view-home .lx-cnt [class*='num'],#view-home .lx-cnt b{font-size:15px!important}",
    /* ---------- الرئيسية: «استكمل آخر حاجة» ---------- */
    "#view-home .contcard .conthd{cursor:pointer}",
    "#view-home .contcard #contRows > *:nth-child(n+2){display:none!important}",
    "#view-home .contcard .lx-cont-more{display:inline-block!important}",
    "#view-home .lx-cont-more{display:inline-block;margin-top:8px;background:transparent;border:0;color:var(--gold,#c8a45c);font:inherit;font-size:12px;padding:4px 2px;cursor:pointer;text-decoration:underline}",
    /* ---------- الرئيسية: ورد اليوم مضغوط ---------- */
    "#view-home .lx-wird .ring{display:none!important}",
    "#view-home .lx-wird .wstrk-cols{display:none!important}",
    "#view-home .lx-wird .wirdfoot{display:none!important}",
    "#view-home .lx-wird .wstrk-note{display:none!important}",
    "#view-home .lx-wird .wirdtop{margin:2px 0 6px!important}",
    "#view-home .lx-wird .wstrk{display:none!important}",
    "#view-home .lx-wird .wirdshare,#view-home .lx-wird .wirdfoot2{display:none!important}",
    "#view-home .lx-wird .wirdbtns{margin-top:6px!important}",
    "#view-home .lx-wird .wirdnum small{font-size:11px}",
    /* ---------- الرئيسية: آية اليوم + ذكر اليوم في صف ---------- */
    "#view-home .lx-daily{display:grid!important;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 10px}",
    "#view-home .lx-daily .s-home-verse{margin:0!important;padding:10px!important;min-height:0!important}",
    "#view-home .lx-daily .s-home-verse p,#view-home .lx-daily .s-home-verse .svtext{font-size:13px!important;line-height:1.6!important;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",
    "#view-home .lx-daily .p25-dhrow{grid-column:1/-1;margin:0!important;padding:6px 10px!important}",
    /* ---------- بحث عام: نسخة واحدة بس (الرئيسية) ---------- */
    ".hsearch-stick.lx-hs-off{display:none!important}",
    /* ---------- مساحة تحت الشاشة فوق الشريط + المشغل ---------- */
    ".view{padding-bottom:118px!important}",
    /* بانر التثبيت: شريط رفيع فوق الشريط السفلي بالظبط */
    "#iosInstall.lx-banner{padding:5px 10px!important;font-size:12px!important;line-height:1.35!important;border-radius:12px!important;left:8px!important;right:8px!important;max-width:none!important}",
    "#iosInstall.lx-banner .iosinst-t{font-size:12px!important}",
    /* ---------- الأذكار: سيلكتور واحد بدل اتنين ---------- */
    "#view-adhkar .seg{display:none!important}",
    /* ---------- المصحف: الصفحة بعرض الشاشة كامل من غير قص ---------- */
    "#qrPageImg.mpage{left:0!important;right:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:#fff!important}",
    "#qrPageImg.mpage img.mpageimg{width:100%!important;max-width:100%!important;height:100%!important;max-height:100%!important;object-fit:contain!important;object-position:center top!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important}",
    "#view-quran.reading .card{padding:0!important;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:transparent!important}",
    "#view-quran.reading .wrap,#view-quran.reading .viewhead{padding-top:0!important;margin-top:0!important}",
    "#qtext.mpagehost{overflow:hidden!important}",
    /* ---------- المصحف: كروت أقل قبل قائمة السور ---------- */
    "#view-quran .lx-note{display:none!important}",
    /* ---------- الشريط السفلي ---------- */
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

  /* ---------------- 1) الشريط السفلي: الرئيسية · المصحف · الاستماع · الأذكار · المزيد ---------------- */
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

  /* ---------------- 2) الرئيسية: ترتيب وضغط ---------------- */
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

    /* عدّاد الصلاة كارت منفصل */
    var cnt = null;
    all(":scope > *", h).forEach(function (c) { if (!cnt && /باقي على/.test(T(c))) cnt = c; });
    if (cnt) { cnt.classList.add("lx-cnt"); }

    /* «استكمل آخر حاجة»: صف واحد + الكل */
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

    /* ورد اليوم: نسخة الرئيسية مضغوطة (الكارت الكامل موجود في تاب مباشر) */
    var wird = all(":scope > *", h).filter(function (c) { return /ورد اليوم/.test(T(c)) && c.classList.contains("card"); })[0];
    if (wird) {
      wird.classList.add("lx-wird");
      all("button", wird).forEach(function (b) { if (/شارك|نسخ/.test(T(b))) hide(b); });
    }

    /* آية اليوم + ذكر اليوم: بنسيبهم أبناء مباشرين للرئيسية
       (نقلهم جوه حاوية كان بيكسر ترتيب home-extra.js) */
    var dhrow = $(".p25-dhrow", h);
    if (dhrow) dhrow.classList.add("lx-dhrow");

    /* اللي بيتخفي من الرئيسية وله مكان ظاهر في تاب تاني */
    var stlist = $(".stlist", h);
    if (stlist) {
      hide(stlist);
      var ttl = stlist.previousElementSibling;
      if (ttl && /إذاعات مباشرة/.test(T(ttl))) hide(ttl);
    }
    all(":scope > .dcard", h).forEach(hide); /* «الأكثر استماعاً» = نفس محتوى رواد الإذاعة */

    /* الترتيب نفسه بـCSS (order) عشان ما نتصارعش مع إعادة رسم التطبيق */
  }

  /* ---------------- 3) المفضلة: مدخل ظاهر (كانت شاشة يتيمه) ---------------- */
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
    /* ومدخل تاني في «المزيد» */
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

  /* ---------------- 3b) أرقام لاتينية بس (قاعدة الهوية) ---------------- */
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
  /* شريط الجزء/الحزب و«صفحة … · … آية» بيعيدوا كتابة الأرقام عربية-هندية
     بعد كل قلب صفحة، وبعد ما apply() بيخلص. مراقب مستهدف عليهم بس —
     بعد التحويل مفيش أرقام عربية فمفيش حلقة. */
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
      /* perf: كان فيه MutationObserver بيكتب في نفس العنصر، وapp.js عنده مراقب
         بيحوّل الأرقام لعربي-هندي — الاتنين بيتخانقوا = حلقة. الحل: نوسم العنصر
         data-latin (app.js بيتخطاه) ونكتب مرة واحدة بدون مراقب. */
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

  /* ---------------- 4) بحث واحد: اخفاء النسخ المكررة على الشاشات التانية ---------------- */
  function fixSearch() {
    all(".hsearch-stick").forEach(function (e) {
      var v = e.closest(".view");
      if (v && v.id !== "view-home") e.classList.add("lx-hs-off");
      else e.classList.remove("lx-hs-off");
    });
  }

  /* ---------------- 5) المصحف: قبل قائمة السور ---------------- */
  function fixQuran() {
    var v = document.getElementById("view-quran");
    if (!v) return;
    all(".noterow, .snote", v).forEach(function (e) { if (e.getBoundingClientRect().height > 40 && /وضع الحفظ|الحفظ/.test(T(e))) e.classList.add("lx-note"); });
  }

  /* ---------------- 6) الإعدادات: اختصارات لوحة المفاتيح مش للموبايل ---------------- */
  function fixSettings() {
    var v = document.getElementById("view-settings");
    if (!v || window.innerWidth > 820) return;
    all(".card", v).forEach(function (c) { if (/اختصارات لوحة المفاتيح/.test(T(c))) hide(c); });
    /* حذف نهائي من الـDOM لأي عنصر بيحمل النص ده (مش مجرد إخفاء) */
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

  /* الجولة التعريفية و«إيه الجديد»: مشاكل أول تشغيل */
  var ONB_CSS = [
    /* الطبقة المعتّمة للجولة بصرية بس — دوسة شريط التنقل لازم توصل للزرار */
    ".onbov{pointer-events:none!important}",
    ".onbov .onbcard{pointer-events:auto!important}",
    /* «تخطي» واضح من أول خطوة */
    ".onbskip{opacity:1!important;color:#0a5c61!important;background:#fff!important;"
      + "border:1px solid rgba(10,92,97,.35)!important;border-radius:999px!important;"
      + "padding:8px 16px!important;min-height:40px!important;font-weight:700!important;"
      + "font-size:13px!important;box-shadow:0 2px 6px rgba(0,0,0,.12)!important;z-index:2!important}",
    /* «إيه الجديد» ما تظهرش فوق الجولة — واحدة ورا التانية */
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

  /* التنفيذ: بعد تحميل السكربتات التانية + مع كل تغيير في الشاشة */
  var t = null;
  function soon() { if (t) return; t = setTimeout(function () { t = null; apply(); }, 120); }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", soon);
  soon();
  window.addEventListener("load", soon);
  setTimeout(soon, 800);
  setTimeout(soon, 2500);
  setTimeout(soon, 6000);

  /* لو التطبيق أعاد بناء الرئيسية أو «المزيد» وضاع اللي ضفناه، بنعيده */
  setInterval(function () {
    try {
      if (!document.getElementById("lxFavRow") || !$("#view-home .lx-daily .s-home-verse")) apply();
    } catch (e) { }
  }, 3000);

  /* شريط الجزء/الحزب و«صفحة ٥٠ · ٩٠ آية» بيتكتبوا بعد ما apply() بيخلص
     (وبيتغيّروا مع كل قلب صفحة)، فالأرقام العربية-الهندية كانت بترجع تظهر.
     تايمر خفيف على التطبيع بس — مفيش مراقب على النصوص. */
  setInterval(function () { try { fixDigits(); watchDigits(); } catch (e) { } }, 2000);

  document.addEventListener("click", function (e) {
    if (e.target && e.target.closest && e.target.closest(".nav,.morelist,[data-view]")) setTimeout(soon, 60);
  }, true);

  /* مفيش أي MutationObserver على النصوص: بيسبب حلقة مع إعادة رسم التطبيق
     وقفل الصفحة. التطبيع بالتايمر بس. */

  /* مفيش مراقب على شجرة الرئيسية: بنعيد التطبيق بالتايمر والنقرات بس،
     عشان ما ندخلش في حلقة مع سكربتات التطبيق اللي بتعيد الرسم. */
})();

/* ===================== صفحة المصحف: قص الهامش الأبيض وملء العرض =====================
   صور صفحات المصحف فيها هامش أبيض حواليها جوه الملف نفسه (~15% من كل جهة،
   وبيختلف من صفحة لصفحة). القاعدة: نقيس حدود المحتوى الحقيقية مرة واحدة لكل
   صفحة على canvas، وبعدين نكبّر بحيث المحتوى هو اللي يملأ المساحة.
   الأصغر بين (ملء العرض) و(ملء الارتفاع) هو اللي بيفوز — فالصفحة كاملة
   عمرها ما تتقطع، ومفيش أي تكبير للمستخدم. */
(function () {
  var PAD = 6;          /* هامش صغير حوالين الورقة */
  var cache = {};       /* حدود المحتوى لكل صفحة — تتقاس مرة واحدة */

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
    /* التوسيط بحجم المحتوى نفسه (مش حجم الصورة) — الصورة أوسع من محتواها */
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

  /* الصورة بتحمّل بعد ما mfx.js بيحط ستايله، فبنعيد الظبط بعد التحميل
     وبعد كام نبضة قصيرة، وكمان كل شوية لو mfx.js رجّع مقاسه */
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

  /* mfx.js بيكتب ستايله inline !important على نفس الصورة. أي CSS في ورق
     بيخسر قدام inline !important، والتايمر بيسابق الرسم. الحل: MutationObserver
     بيرد بعد كل كتابة بتاعتهم في نفس الدورة (microtask) قبل الرسم.
     fit() بترجع فورًا لو القيم صح، فمفيش حلقة. */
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


/* ===== home3.js ===== */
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
    /* نفس الملف المحمّل؟ بلاش نلمسه — تغيير الرقم بيعيد تنزيله كله */
    var same=cur.replace(/\?.*$/,'')===w.replace(/\?.*$/,'');
    if(!same) l.setAttribute('href',w);
  }
  try{localStorage.setItem(KEY,t);}catch(e){}
  var b=$('mtSwitchBox');
  if(b){[].forEach.call(b.querySelectorAll('button[data-mt]'),function(x){x.classList.toggle('on',x.getAttribute('data-mt')===t);});}
}
window.__mt=mtApply;
function mtBuild(){
  /* قرار سراج: الإعدادات مكانها «الإعدادات» مش «المزيد» */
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
  /* مصدر واحد: مواقيت النهاردة للمدينة والطريقة المختارة نفسها.
     قبل كده كان بياخد أول مفتاح qr_prayer_ في الكاش مهما كان يومه أو مدينته،
     فالصف كان ممكن يعرض مواقيت يوم تاني. */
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
/* أوقات الصلاة بأرقام لاتينية: ٥ و٠ بيتشابهوا في الخط العربي والتوقيت بيتقرأ غلط */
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
/* كل وقت في عموده: لو النص أطول من الخانة (أوقات زي 11:59 ص على موبايل ضيق)
   بنصغّر خط القيمة دي لوحدها لحد ما تدخل جوّاها — مش بنغيّر خط التطبيق ولا ألوانه،
   وبكده مفيش وقت بيدخل على اللي جنبه. */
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
  /* الصلاة القادمة والعدّاد من الصلوات الخمس بس: الشروق ليه وقت في الصف لكنه مش أذان */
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
  if(me){ var sel=document.getElementById('methodSel'); if(sel&&sel.options[sel.selectedIndex]){ var tx='طريقة حساب المواقيت: '+sel.options[sel.selectedIndex].text; if(me.textContent!==tx) me.textContent=tx; } }
  var pl=$('hmPlace'); if(pl){ var pp=document.getElementById('prayerPlace'); if(pp&&pp.textContent&&pp.textContent!=='—'&&pl.textContent!==pp.textContent) pl.textContent=pp.textContent; }
  var ad=$('hmAdh'); if(ad){ var hr=now.getHours(); var tt=(hr>=4&&hr<15)?'أذكار الصباح':'أذكار المساء'; if(ad.textContent!==tt) ad.textContent=tt; }
  var st=null; try{ st=JSON.parse(localStorage.getItem('qr_v2')||'null'); }catch(e){}
  var page=st&&st.quran&&Number(st.quran.page)||0;
  var qs=$('hmQsub'), qb=$('hmQbar'), qp=$('hmQpct');
  if(qs&&page){ var qq='صفحة '+ar(page)+' من المصحف'; if(qs.textContent!==qq) qs.textContent=qq; }
  if(qb&&page){ qb.style.width=Math.max(1,Math.round(page/604*100))+'%'; }
  if(qp&&page){ qp.textContent=ar(Math.max(1,Math.round(page/604*100)))+'%'; }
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
/* build 406: أوقات الصلاة والعدّاد بأرقام لاتينية (٥ في El Messiri بتتشابه مع ٠) */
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


/* ===== build 415: أرقام لاتينية بدون intervals — وسم مرة واحدة + مراقب محدود ===== */
(function(){
  function lat(s){return String(s||'').replace(/[\u0660-\u0669]/g,function(c){return String(c.charCodeAt(0)-0x0660);});}
  var IDS=['hmPrayers','hmCount','homeNextTime','homeNextName','hmStreak','hmPct','pxPostProg'];
  function mark(){
    for(var i=0;i<IDS.length;i++){ var e=document.getElementById(IDS[i]); if(e && !e.hasAttribute('data-latin')) e.setAttribute('data-latin','1'); }
    var cs=document.querySelectorAll('#hmPrayers .hm-pc .v, #hmPrayers .hm-pc b, #hmPrayers .hm-pc span, #pxPostList .cnt, #view-adhkar .cnt');
    for(var j=0;j<cs.length;j++) if(!cs[j].hasAttribute('data-latin')) cs[j].setAttribute('data-latin','1');
  }
  /* تحويل مرة واحدة بعد الرسم — بدون أي interval */
  function once(){
    mark();
    var nodes=document.querySelectorAll('#hmPrayers .hm-pc .v, #hmCount, #homeNextTime, #hmStreak, #hmPct, #pxPostProg, #pxPostList .cnt, #view-adhkar .cnt, #plist .pitem .t, #nextTime');
    for(var i=0;i<nodes.length;i++){
      var t=nodes[i].textContent;
      if(/[\u0660-\u0669]/.test(t)) nodes[i].textContent=lat(t);
    }
  }
  /* مراقب محدود على الحاويات فقط + حارس إعادة دخول */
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

/* build 419: وسم أرقام الراديو لاتينية مرة واحدة بعد البناء */
(function(){window.__tagRx419=function(){var r=document.getElementById('rxScreen');if(!r)return;var ns=r.querySelectorAll('*');for(var i=0;i<ns.length;i++){if(ns[i].children.length===0&&!ns[i].hasAttribute('data-latin'))ns[i].setAttribute('data-latin','1');}};window.__rx419=1;})();

/* build 423: بانر التثبيت يختفي بعد ٦ ثواني وميظهرش تاني في نفس الجلسة */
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


/* ===== radio-sheet.js ===== */
/* راديو بصائر — شاشة منبثقة من تحت بشكل المرجع، وقرصين بيتلفّوا بالصبع (الصوت/المحطة). */
(function(){
  var NAVY='#142848', GOLD='#E0B024', CREAM='#F4F0E8', HAIR='rgba(14,33,51,.14)';
  var CSS=[
  '#rxs{position:fixed;inset:0;z-index:99990;display:none;direction:rtl}',
  '#rxs.on{display:block}',
  '#rxs .rxs-bd{position:absolute;inset:0;background:rgba(20,40,72,.55);opacity:0;transition:opacity .25s}',
  '#rxs.on .rxs-bd{opacity:1}',
  '#rxs .rxs-sheet{position:absolute;left:0;right:0;bottom:0;margin:0 auto;max-width:470px;background:'+CREAM+';',
  '  border-radius:24px 24px 0 0;padding:12px 14px calc(12px + env(safe-area-inset-bottom));',
  '  box-shadow:0 -20px 44px -22px rgba(20,40,72,.65);transform:translateY(103%);',
  '  transition:transform .3s cubic-bezier(.22,.8,.24,1);font-family:"El Messiri","Segoe UI",Tahoma,sans-serif;color:'+NAVY+'}',
  '#rxs.on .rxs-sheet{transform:translateY(0)}',
  '#rxs .rxs-grab{width:44px;height:4px;border-radius:3px;background:rgba(14,33,51,.18);margin:2px auto 8px}',
  '#rxs .rxs-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}',
  '#rxs .rxs-title{font-size:15px;font-weight:700}',
  '#rxs .rxs-chip{display:inline-flex;align-items:center;gap:6px;background:rgba(14,33,51,.07);',
  '  border-radius:999px;padding:5px 10px;font-size:11px;color:#142848;max-width:46%}',
  '#rxs .rxs-chip i{width:6px;height:6px;border-radius:50%;background:#E0B024;flex:none}',
  '#rxs .rxs-chip.ok i{background:#1f8a5b}#rxs .rxs-chip.warn i{background:#b4762a}#rxs .rxs-chip.bad i{background:#a8322a}',
  '#rxs .rxs-x{width:30px;height:30px;border-radius:50%;border:1px solid '+HAIR+';background:#F4F0E8;color:'+NAVY+';',
  '  font-size:13px;line-height:1;display:flex;align-items:center;justify-content:center;padding:0}',
  '#rxs .rxs-fm{background:'+NAVY+';border-radius:16px;padding:10px 12px 12px;position:relative;overflow:hidden}',
  '#rxs .rxs-dial{direction:ltr;position:relative}',
  '#rxs .rxs-scale{display:flex;justify-content:space-between;font-size:9.5px;color:rgba(244,238,223,.62);padding:0 2px}',
  '#rxs .rxs-ticks{position:relative;height:16px;margin:3px 0 6px}',
  '#rxs .rxs-ticks i{position:absolute;top:0;width:1px;height:8px;background:rgba(244,238,223,.42)}',
  '#rxs .rxs-ticks i.b{height:13px;background:rgba(244,238,223,.7)}',
  '#rxs .rxs-needle{position:absolute;top:22px;width:2px;height:26px;background:'+GOLD+';border-radius:2px;',
  '  box-shadow:0 0 8px rgba(224,176,36,.9);transform:translateX(-50%);transition:left .2s}',
  '#rxs .rxs-fmrow{display:flex;align-items:center;gap:10px;margin-top:6px}',
  '#rxs .rxs-freq{font-size:15px;font-weight:700;color:'+GOLD+';font-variant-numeric:tabular-nums;flex:none}',
  '#rxs .rxs-nm{font-size:14px;font-weight:600;color:#F4EEDF;line-height:1.3}',
  '#rxs .rxs-sub{font-size:10.5px;color:rgba(244,238,223,.6);margin-top:2px}',
  '#rxs .rxs-grille{height:38px;margin:12px 2px 4px;border-radius:6px;',
  '  background-image:radial-gradient(rgba(27,51,87,.42) 1.1px,transparent 1.2px);background-size:9px 9px;background-position:2px 2px}',
  '#rxs .rxs-knobs{direction:rtl;display:flex;align-items:center;justify-content:space-between;gap:6px;margin:4px 6px 0}',
  '#rxs .rxs-knob{width:64px;height:64px;border-radius:50%;border:0;padding:0;position:relative;flex:none;',
  '  display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 38% 32%,#1B3357,'+NAVY+' 72%);',
  '  box-shadow:0 8px 16px -10px rgba(14,33,51,.9),inset 0 1px 2px rgba(255,255,255,.18);touch-action:none;',
  '  cursor:grab}',
  '#rxs .rxs-knob i{position:absolute;left:50%;top:4px;width:2px;height:9px;border-radius:2px;background:'+GOLD+';',
  '  transform-origin:50% 28px;transform:translate(-50%,0) rotate(0deg);box-shadow:0 0 6px rgba(224,176,36,.8)}',
  '#rxs .rxs-kw{display:flex;flex-direction:column;align-items:center;gap:7px;flex:none}',
  '#rxs .rxs-kw>span{font-size:11px;color:'+NAVY+';white-space:nowrap}',
  '#rxs .rxs-knob svg{width:24px;height:24px;fill:none;stroke:'+GOLD+';stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
  '#rxs .rxs-play{width:74px;height:74px;border-radius:50%;border:0;padding:0;flex:none;background:'+GOLD+';',
  '  display:flex;align-items:center;justify-content:center;box-shadow:0 12px 22px -12px rgba(224,176,36,.95)}',
  '#rxs .rxs-play svg{width:26px;height:26px;fill:'+NAVY+';display:block}',
  '#rxs .rxs-foot{direction:ltr;display:flex;align-items:center;justify-content:space-between;margin:30px 4px 0;font-size:11px;color:'+NAVY+'}',
  '#rxs .rxs-star{width:30px;height:30px;border-radius:50%;border:1px solid '+HAIR+';background:#F4F0E8;color:'+NAVY+';font-size:14px;line-height:1;padding:0}',
  '#rxs .rxs-star.on{background:'+GOLD+';border-color:'+GOLD+';color:'+NAVY+'}',
  '#rxs .rxs-pct{font-variant-numeric:tabular-nums;font-weight:700;color:'+NAVY+'}',
  '#rxs .rxs-mid{color:rgba(20,40,72,.72)}',
  '#rxs .rxs-mid{flex:1;text-align:center}'
  ].join('');

  function injectCSS(){
    if(document.getElementById('rxsCss')) return;
    var s=document.createElement('style'); s.id='rxsCss'; s.textContent=CSS;
    document.head.appendChild(s);
  }
  var au=null, rows=[], isOpen=false, tick=null, prevView=null;
  var VOL_KEY='mt_radio_vol';
  function volOK(){ var a=audio(); if(!a) return false; var x=a.volume; try{ a.volume=0.5; var ok=Math.abs(a.volume-0.5)<0.02; a.volume=x; return ok; }catch(e){ return false; } }
  function applySavedVol(){ var a=audio(); if(!a||!volOK()) return; var v=parseFloat(localStorage.getItem(VOL_KEY)); if(isFinite(v)) a.volume=Math.max(0,Math.min(1,v)); }
  function audio(){ if(!au) au=document.getElementById('audio'); return au; }
  function stationRows(){
    rows=[].slice.call(document.querySelectorAll('#stationList .srow'));
    return rows;
  }
  function curIdx(){
    var nm=(document.getElementById('stationName')||{}).textContent||'';
    for(var i=0;i<rows.length;i++){ var n=rows[i].querySelector('.nm'); if(n && n.textContent.trim()===nm.trim()) return i; }
    return 0;
  }
  var KNOWN={'إذاعة القرآن الكريم من القاهرة':'93.6','إذاعة القرآن الكريم — لبنان 93.3':'93.3'};
  function freqFor(i,n){
    var nm=rows[i]?rows[i].querySelector('.nm').textContent.trim():'';
    if(KNOWN[nm]) return KNOWN[nm];
    if(n<2) return '93.6';
    return (88+(i/(n-1))*20).toFixed(1);
  }

  function build(){
    if(document.getElementById('rxs')) return;
    var d=document.createElement('div'); d.id='rxs'; d.setAttribute('aria-hidden','true');
    d.innerHTML=
      '<div class="rxs-bd" data-x="1"></div>'+
      '<div class="rxs-sheet" role="dialog" aria-label="إذاعة القرآن">'+
        '<div class="rxs-grab"></div>'+
        '<div class="rxs-head">'+
          '<button class="rxs-x" id="rxsClose" aria-label="إغلاق" data-x="1">&#10005;</button>'+
          '<span class="rxs-title">إذاعة القرآن</span>'+
          '<span class="rxs-chip" id="rxsChip"><i></i><b id="rxsChipT">متوقف</b></span>'+
        '</div>'+
        '<div class="rxs-fm">'+
          '<div class="rxs-dial">'+
            '<div class="rxs-scale" data-latin="1"><span>88</span><span>92</span><span>96</span><span>100</span><span>104</span><span>108</span></div>'+
            '<div class="rxs-ticks" id="rxsTicks"></div>'+
            '<div class="rxs-needle" id="rxsNeedle" style="left:28%"></div>'+
          '</div>'+
          '<div class="rxs-fmrow"><b class="rxs-freq" id="rxsFreq" data-latin="1">93.6</b>'+
            '<div><div class="rxs-nm" id="rxsName">إذاعة القرآن الكريم من القاهرة</div>'+
            '<div class="rxs-sub" id="rxsSub">بث إنترنت مباشر</div></div></div>'+
        '</div>'+
        '<div class="rxs-grille"></div>'+
        '<div class="rxs-knobs">'+
          '<div class="rxs-kw"><button class="rxs-knob" id="rxsSt" aria-label="المحطة"><i></i>'+
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 10.5v3M12 13.5a4.5 4.5 0 0 1 4.5 4.5v2h-9v-2A4.5 4.5 0 0 1 12 13.5zM4 21h16M8.5 8.5a5 5 0 0 1 7 0"/></svg>'+
          '</button><span>المحطة</span></div>'+
          '<button class="rxs-play" id="rxsPlay" aria-label="تشغيل"><svg viewBox="0 0 24 24" aria-hidden="true"><path id="rxsPlayPath" d="M8 5.4v13.2l11.2-6.6z"/></svg></button>'+
          '<div class="rxs-kw"><button class="rxs-knob" id="rxsVol" aria-label="الصوت"><i></i>'+
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3L11.5 6v12L7 14.5H4zM15 9a4.5 4.5 0 0 1 0 6M17.6 6.4a8 8 0 0 1 0 11.2"/></svg>'+
          '</button><span>الصوت</span></div>'+
        '</div>'+
        '<div class="rxs-foot">'+
          '<button class="rxs-star" id="rxsStar" aria-label="مفضلة">&#9733;</button>'+
          '<span class="rxs-mid" id="rxsMid">بث إنترنت · 24 ساعة</span>'+
          '<b class="rxs-pct" id="rxsPct" data-latin="1">100%</b>'+
        '</div>'+
      '</div>';
    document.body.appendChild(d);
    var tk='';
    for(var i=0;i<=40;i++){ tk+='<i class="'+(i%5===0?'b':'')+'" style="left:'+(i/40*100).toFixed(2)+'%"></i>'; }
    d.querySelector('#rxsTicks').innerHTML=tk;
    d.addEventListener('click',function(e){ if(e.target.getAttribute('data-x')) close(); });
    d.querySelector('#rxsClose').addEventListener('click',close);
    d.querySelector('#rxsPlay').addEventListener('click',function(){
      var b=document.getElementById('playBtn'); if(b) b.click();
      setTimeout(sync,120);
    });
    d.querySelector('#rxsStar').addEventListener('click',function(){
      var i=curIdx(), r=rows[i]; if(!r) return;
      var st=r.querySelector('.star'); if(st) st.click();
      setTimeout(sync,150);
    });
    wireKnob(d.querySelector('#rxsVol'), setVolume);
    wireKnob(d.querySelector('#rxsSt'), setStation);
    if(!volOK()) muteMode(d.querySelector('#rxsVol'));
    var vkw=d.querySelector('#rxsVol');
    if(vkw&&vkw.parentNode&&!vkw.parentNode.querySelector('.rxs-volpct')){
      var vb=document.createElement('b'); vb.className='rxs-volpct';
      vb.style.cssText='display:block;font-size:11.5px;font-weight:800;color:#E0B024;line-height:1';
      vkw.parentNode.appendChild(vb);
    }
    ['playing','pause','waiting','error','loadedmetadata'].forEach(function(ev){
      var a=audio(); if(a) a.addEventListener(ev,function(){ if(isOpen) sync(); });
    });
  }

  /* لو الجهاز مش بيسمح بتغيير الصوت برمجيًا (iOS) القرص يبقى كتم/إلغاء كتم بدل ما يبقى ميت */
  function muteMode(el){
    if(!el) return; el.__mute=1;
    var sv=el.querySelector('svg');
    if(sv) sv.innerHTML='<path d="M4 9.5h3L11.5 6v12L7 14.5H4z"/><path d="M15.5 9.5l4 5M19.5 9.5l-4 5"/>';
    el.setAttribute('aria-label','كتم الصوت');
    var lb=el.parentNode?el.parentNode.querySelector('span'):null;
    if(lb) lb.textContent='كتم';
    el.addEventListener('pointerup',function(){
      var a=audio(); if(!a) return;
      a.muted=!a.muted;
      var k=el.querySelector('i'); if(k) k.style.transform='translate(-50%,0) rotate('+(-135+(a.muted?0:270))+'deg)';
      var p=document.getElementById('rxsPct'); if(p) p.textContent=a.muted?'مكتوم':'صوت';
      var vb2=document.querySelector('#rxs .rxs-volpct'); if(vb2) vb2.textContent=a.muted?'مكتوم':'يعمل';
      el.setAttribute('aria-label',a.muted?'إلغاء الكتم':'كتم الصوت');
    });
  }
  /* إيقاف تلقائي: خروج التطبيق من قدام أو أي حاجة بتاخد المايك */
  var resumeHidden=false, resumeMic=false, micHeld=0;
  function pauseIt(why){
    var a=audio(); if(!a||a.paused) return;
    a.pause();
    if(why==='hidden') resumeHidden=true; else resumeMic=true;
    if(isOpen) sync();
  }
  function resumeIt(){
    var a=audio(); if(!a||document.hidden) return;
    if(resumeHidden){ resumeHidden=false; var p=a.play(); if(p&&p.catch) p.catch(function(){}); }
    else if(resumeMic&&micHeld<=0){ resumeMic=false; var q=a.play(); if(q&&q.catch) q.catch(function(){}); }
  }
  function wireGuards(){
    try{ if(navigator.audioSession) navigator.audioSession.type='playback'; }catch(e){}
    document.addEventListener('visibilitychange',function(){
      if(document.hidden){ pauseIt('hidden'); } else { resumeIt(); if(isOpen) sync(); }
    });
    window.addEventListener('pagehide',function(){ pauseIt('hidden'); });
    var md=navigator.mediaDevices;
    if(md&&typeof md.getUserMedia==='function'&&!md.__mtMic){
      md.__mtMic=1;
      var orig=md.getUserMedia.bind(md);
      md.getUserMedia=function(c){
        var wants=!c||c.audio!==false;
        return orig(c).then(function(st){
          if(wants){
            micHeld++; pauseIt('mic');
            st.getAudioTracks().forEach(function(t){ t.addEventListener('ended',function(){ micHeld=Math.max(0,micHeld-1); resumeIt(); }); });
          }
          return st;
        });
      };
    }
    var a=audio();
    if(a){ a.addEventListener('play',function(){ resumeHidden=false; resumeMic=false; }); }
  }
  function wireKnob(el, setter){
    var drag=false;
    function val(e){
      var r=el.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
      var a=Math.atan2(e.clientX-cx, -(e.clientY-cy))*180/Math.PI;
      if(a<-135) a=-135; if(a>135) a=135;
      return (a+135)/270;
    }
    el.addEventListener('pointerdown',function(e){ drag=true; try{el.setPointerCapture(e.pointerId);}catch(_){} setter(val(e)); e.preventDefault(); });
    el.addEventListener('pointermove',function(e){ if(drag){ setter(val(e)); e.preventDefault(); } });
    el.addEventListener('pointerup',function(){ drag=false; });
    el.addEventListener('pointercancel',function(){ drag=false; });
  }

  function setVolume(v){
    var a=audio(); if(!a) return;
    v=Math.max(0,Math.min(1,v));
    a.volume=v;
    try{ localStorage.setItem(VOL_KEY, String(v)); }catch(_){}
    var deg=-135+v*270;
    var k=document.querySelector('#rxsVol i'); if(k) k.style.transform='translate(-50%,0) rotate('+deg+'deg)';
    var p=document.querySelector('#rxsPct'); if(p) p.textContent=Math.round(v*100)+'%';
    var vpb=document.querySelector('#rxs .rxs-volpct'); if(vpb) vpb.textContent=Math.round(v*100)+'%';
  }
  function setStation(v){
    stationRows(); var n=rows.length; if(!n) return;
    var i=Math.round(Math.max(0,Math.min(1,v))*(n-1));
    var k=document.querySelector('#rxsSt i'); if(k) k.style.transform='translate(-50%,0) rotate('+(-135+(i/(n>1?n-1:1))*270)+'deg)';
    if(i===curIdx()){ sync(); return; }
    rows[i].click();
    setTimeout(sync,220);
  }

  function sync(){
    stationRows();
    var n=rows.length, i=curIdx();
    var nm=(document.getElementById('stationName')||{}).textContent||'';
    var a=audio();
    var eN=document.getElementById('rxsName'); if(eN&&nm) eN.textContent=nm.trim();
    var tagEl=rows[i]?rows[i].querySelector('.tag'):null;
    var eS=document.getElementById('rxsSub'); if(eS) eS.textContent=tagEl?tagEl.textContent.trim():'بث إنترنت مباشر';
    var realF=KNOWN[(nm||'').trim()]||null;
    var eF=document.getElementById('rxsFreq'); if(eF) eF.textContent=realF?realF:'بث';
    var bigEl=document.querySelector('#rxs .rxs-bigfreq'); if(bigEl) bigEl.textContent=realF?realF:'بث';
    var fuEl=document.querySelector('#rxs .rxs-fmunit'); if(fuEl) fuEl.textContent=realF?'FM':'';
    var rgEl=document.querySelector('#rxs .rxs-range'); if(rgEl) rgEl.textContent=realF?'من 88 إلى 108':'';
    /* المؤشر على التردد الحقيقي المعروض (88–108)، مش على ترتيب المحطة في القايمة */
    var nd=document.getElementById('rxsNeedle');
    if(nd){
      var fTxt=realF?realF.replace(/[^\d.]/g,''):'';
      var fNum=parseFloat(fTxt);
      nd.style.display=realF?'':'none';
      var pct=isFinite(fNum)?((fNum-88)/20)*100:(n>1?(i/(n-1))*100:28);
      pct=Math.max(2,Math.min(98,pct));
      nd.style.left=pct.toFixed(1)+'%';
    }
    var kk=document.querySelector('#rxsSt i'); if(kk) kk.style.transform='translate(-50%,0) rotate('+(-135+(n>1?i/(n-1):0)*270)+'deg)';
    var chip=document.getElementById('rxsChip'), ct=document.getElementById('rxsChipT');
    if(chip&&ct){
      var cls='', txt='متوقف';
      var pb=document.getElementById('playBtn');
      if(pb&&pb.classList.contains('loading')){cls='warn';txt='يتصل…';}
      else if(a&&!a.paused){cls='ok';txt='شغّال';}
      else if(document.getElementById('retryBtn')&&document.getElementById('retryBtn').classList.contains('show')){cls='bad';txt='تعذّر التشغيل';}
      chip.className='rxs-chip '+cls; ct.textContent=txt;
    }
    var pp=document.getElementById('rxsPlayPath');
    if(pp) pp.setAttribute('d', (a&&!a.paused)?'M7 5h3.2v14H7zM13.8 5H17v14h-3.2z':'M8 5.4v13.2l11.2-6.6z');
    var st=document.getElementById('rxsStar');
    if(st&&rows[i]) st.classList.toggle('on', !!rows[i].querySelector('.star.on'));
    var vk=document.querySelector('#rxsVol');
    if(vk&&!vk.__mute){ var v=vk?vk.querySelector('i'):null; if(v&&a) v.style.transform='translate(-50%,0) rotate('+(-135+a.volume*270)+'deg)'; }
    var pc=document.getElementById('rxsPct'); if(pc&&a) pc.textContent=(vk&&vk.__mute)?(a.muted?'مكتوم':'صوت'):Math.round(a.volume*100)+'%';
    var vp=document.querySelector('#rxs .rxs-volpct'); if(vp&&a) vp.textContent=(vk&&vk.__mute)?(a.muted?'مكتوم':'يعمل'):(Math.round(a.volume*100)+'%');
  }

  function open(){
    build(); injectCSS(); stationRows();
    if(!rows.length){
      var keep=prevView;
      try{ window.QR.showView('radio'); }catch(e){}
      stationRows();
      if(keep){ try{ window.QR.showView(keep.replace('view-','')); }catch(e){} }
    }
    var d=document.getElementById('rxs'); if(!d) return;
    d.classList.add('on'); d.setAttribute('aria-hidden','false'); isOpen=true;
    applySavedVol();
    sync();
    document.documentElement.style.overflow='hidden';
    if(tick) clearInterval(tick); tick=setInterval(function(){ if(isOpen) sync(); },900);
  }
  function close(){
    var d=document.getElementById('rxs'); if(!d) return;
    d.classList.remove('on'); d.setAttribute('aria-hidden','true'); isOpen=false;
    document.documentElement.style.overflow='';
    if(prevView && prevView!=='view-radio'){ try{ window.QR.showView(prevView.replace('view-','')); }catch(e){} }
    prevView=null;
    if(tick){ clearInterval(tick); tick=null; }
  }

  function boot(){
    injectCSS(); build(); stationRows(); wireGuards();
    document.addEventListener('click',function(e){
      var t=e.target&&e.target.closest?e.target.closest('[data-view="radio"]'):null;
      if(!t) return;
      e.preventDefault(); e.stopPropagation();
      var a=document.querySelector('.view.active');
      prevView=a?a.id:null;
      open();
    },true);
    var mo=document.getElementById('miniOpen');
    if(mo) mo.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); var a=document.querySelector('.view.active'); prevView=a?a.id:null; open(); },true);
    window.__rxSheet={open:open,close:close};
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();


/* ===== radio-stations.js ===== */
/* بصائر — راديو فكرة ٣ «محطات راديو بصائر» — إعادة بناء على موك IMG_6512. */
(function(){
  var REAL={'إذاعة القرآن الكريم — لبنان 93.3':'93.3'};
  var BC='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="14" r="1.8"/><path d="M8.6 10.6a5 5 0 0 0 0 6.8M15.4 10.6a5 5 0 0 1 0 6.8M5.8 7.8a9 9 0 0 0 0 12.4M18.2 7.8a9 9 0 0 1 0 12.4"/><path d="M12 12V4"/></svg>';
  var ICONS={
    'قاهرة':'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.4" r="1.8"/><path d="M8.9 10.3a4.4 4.4 0 0 0 0 6.2M15.1 10.3a4.4 4.4 0 0 1 0 6.2"/><path d="M12 11.6V4.2"/></svg>',
    'شارقة':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 20V11a7.5 7.5 0 0 1 15 0v9"/><path d="M8.5 20v-8.5a3.5 3.5 0 0 1 7 0V20"/></svg>',
    'لبنان':'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="9.2" width="17.6" height="10.6" rx="2"/><path d="M6.6 13.6h4.2"/><circle cx="16.4" cy="13.6" r="1.6"/><path d="M8.2 9.2L16 4.8"/></svg>',
    'مكة':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20v-6.6a7 7 0 0 1 14 0V20"/><path d="M2.6 20V11M21.4 20V11"/><path d="M12 4.6v2.2"/></svg>',
    'صنعاء':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V12.4h14V20"/><path d="M8.2 12.4V8.6a3.8 3.8 0 0 1 7.6 0v3.8"/><path d="M12 20v-4"/></svg>',
    'تلاوات':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.2 14.4v-2.2a7.8 7.8 0 0 1 15.6 0v2.2"/><rect x="2.8" y="13.4" width="4.4" height="6.8" rx="2.2"/><rect x="16.8" y="13.4" width="4.4" height="6.8" rx="2.2"/></svg>'
  };
  var DEF='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15v-3M8 18v-7M12 20V8M16 17v-5M20 14v-2"/></svg>';
  /* قوس مدبّب متساوي الأضلاع: ٣١٥ عرض · ٩٠ جنب مستقيم · قوسين نصف قطر ٣١٥ · القمة ٢٧٣ فوق خط بداية القوس */
  /* قوس الموك: خطين مفتوحين من تحت — خارجي باهت (197) + داخلي ذهبي (187.3) — قمة مدبّبة عند (195,178) */
  var ARCH='<svg class="r3-arch" viewBox="0 0 390 392" preserveAspectRatio="none" aria-hidden="true">'+
    '<defs>'+
    '<linearGradient id="r3fill" gradientUnits="userSpaceOnUse" x1="0" y1="21.5" x2="0" y2="330">'+
    '<stop offset="0" stop-color="#E0B024" stop-opacity="0.16"/>'+
    '<stop offset="1" stop-color="#E0B024" stop-opacity="0"/></linearGradient>'+
    '<linearGradient id="r3fadeIn" gradientUnits="userSpaceOnUse" x1="0" y1="162" x2="0" y2="392">'+
    '<stop offset="0" stop-color="#E9C46A" stop-opacity="1"/>'+
    '<stop offset="1" stop-color="#E9C46A" stop-opacity="0"/></linearGradient>'+
    '<linearGradient id="r3fadeOut" gradientUnits="userSpaceOnUse" x1="0" y1="162" x2="0" y2="392">'+
    '<stop offset="0" stop-color="#B08A3E" stop-opacity="1"/>'+
    '<stop offset="1" stop-color="#B08A3E" stop-opacity="0"/></linearGradient>'+
    '</defs>'+
    '<path d="M51.7 392 L51.7 162 C51.7 54 144.1 49.3 195 21.5 C245.9 49.3 338.3 54 338.3 162 L338.3 392 Z" '+
    'fill="url(#r3fill)" stroke="none"/>'+
    '<path d="M51.7 392 L51.7 162 C51.7 54 144.1 49.3 195 21.5 M338.3 392 L338.3 162 C338.3 54 245.9 49.3 195 21.5" '+
    'fill="none" stroke="url(#r3fadeIn)" stroke-width="2.5" stroke-linejoin="miter" stroke-linecap="butt"/>'+
    '<path d="M41.7 392 L41.7 162 C41.7 46 136 40 195 10.3 M348.3 392 L348.3 162 C348.3 46 254 40 195 10.3" '+
    'fill="none" stroke="url(#r3fadeOut)" stroke-width="1.5" stroke-linejoin="miter" stroke-linecap="butt"/>'+
    '</svg>';
  var WAVE=[8,15,24,34,22];            /* أطوال شرايط الموج من برّه لجوه */
  function stationIcon(n){ for(var k in ICONS){ if(n.indexOf(k)>-1) return ICONS[k]; } return DEF; }
  var root=null, els={};

  function rows(){
    return [].slice.call(document.querySelectorAll('#stationList .srow')).map(function(r){
      var nm=r.querySelector('.nm'), tg=r.querySelector('.tag');
      return {name:nm?(nm.textContent||'').trim():'', tag:tg?(tg.textContent||'').trim():'', row:r};
    }).filter(function(o){ return o.name; });
  }
  var ORDER=['قاهرة','شارقة','لبنان','مكة','صنعاء','تلاوات'];
  function ord(n){ for(var i=0;i<ORDER.length;i++){ if(n.indexOf(ORDER[i])>-1) return i; } return 99; }
  function liveRows(){
    return rows().filter(function(o){ return /بث مباشر|تلاوات متواصلة/.test(o.tag+o.name); })
                 .sort(function(a,b){ return ord(a.name)-ord(b.name); });
  }
  function shortName(n){ return n.replace('إذاعة القرآن الكريم من ','').replace('إذاعة القرآن الكريم — ','').trim(); }
  function curName(){ var e=document.getElementById('stationName'); return e?(e.textContent||'').trim():''; }
  function audioEl(){ return document.getElementById('audio'); }
  function playing(){ var a=audioEl(); return !!a && !a.paused; }

  function build(){
    root=document.getElementById('rxs'); if(!root) return;
    var sheet=root.querySelector('.rxs-sheet')||root;
    root.classList.add('r3');
    var playEl=root.querySelector('.rxs-play');
    if(playEl && playEl.parentNode) playEl.parentNode.removeChild(playEl);
    ['.r3-head','.r3-title','.r3-stage','.r3-stations','.r3-vol','.r3-tabs'].forEach(function(s){
      var e=root.querySelector(s); if(e&&e.parentNode) e.parentNode.removeChild(e);
    });

    if(sheet.style){
      var set=function(k,v){ try{ sheet.style.setProperty(k,v,'important'); }catch(e){} };
      set('background','#142848'); set('padding','0'); set('margin','0 auto');
      set('width','100%'); set('max-width','390px'); set('height','844px'); set('max-height','844px');
      set('top','0'); set('bottom','auto'); set('border-radius','36px 36px 0 0');
      set('overflow','hidden'); set('box-sizing','border-box');
      set('display','flex'); set('flex-direction','column'); set('justify-content','flex-start');
    }
    var bd=root.querySelector('.rxs-bd'); if(bd&&bd.style) bd.style.setProperty('background','rgba(8,16,32,.62)','important');
    ['.rxs-grab','.rxs-head','.rxs-fm','.rxs-grille','.rxs-knobs','.rxs-status','.rxs-foot'].forEach(function(s){
      var e=root.querySelector(s);
      if(e&&e.style) e.style.setProperty('display','none','important');
    });

    /* الهيدر */
    var hd=document.createElement('div'); hd.className='r3-head';
    hd.innerHTML='<div class="r3-logo"><svg viewBox="0 0 24 24"><path d="M6 20V11a6 6 0 0 1 12 0v9"/><path d="M9.5 20v-8.5a2.5 2.5 0 0 1 5 0V20"/></svg></div>'+
      '<div class="r3-brand">بَصَائِر</div>';
    sheet.appendChild(hd);

    /* العنوان */
    var t3=document.createElement('div'); t3.className='r3-title'; t3.textContent='محطات راديو بصائر';
    sheet.appendChild(t3);

    /* القوس */
    var stage=document.createElement('div'); stage.className='r3-stage';
    stage.innerHTML=ARCH+'<div class="r3-bc">'+BC+'</div>'+
      '<div class="r3-freq">بصائر <b>FM</b></div>'+
      '<div class="r3-tuner"><div class="r3-ticks"></div><div class="r3-needle"></div></div>'+
      '<div class="r3-now"><div class="r3-cur">المحطة الحالية:</div><div class="r3-nm">—</div></div>'+
      '<div class="r3-player"><div class="r3-wave"></div><div class="r3-slot"></div><div class="r3-wave"></div></div>';
    var tk=stage.querySelector('.r3-ticks');
    for(var i=0;i<22;i++){ tk.appendChild(document.createElement('i')); }
    var waves=stage.querySelectorAll('.r3-wave');
    for(var w=0;w<2;w++){
      for(var j=0;j<WAVE.length;j++){
        var h=WAVE[w===0?j:WAVE.length-1-j];
        var bar=document.createElement('i'); bar.style.height=h+'px'; bar.style.animationDelay=(j*0.09)+'s';
        waves[w].appendChild(bar);
      }
    }
    if(playEl){ stage.querySelector('.r3-slot').appendChild(playEl);
      playEl.style.setProperty('display','flex','important');
      playEl.style.setProperty('visibility','visible','important');
      playEl.style.setProperty('opacity','1','important');
      playEl.style.setProperty('position','static','important');
    }
    sheet.appendChild(stage);

    /* المحطات */
    var st=document.createElement('div'); st.className='r3-stations';
    st.innerHTML='<div class="r3-slbl">محطات البث:</div><div class="r3-cards"></div>';
    sheet.appendChild(st);
    var cards=st.querySelector('.r3-cards');

    /* الصوت */
    var vol=document.createElement('div'); vol.className='r3-vol';
    vol.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L11.5 6.2v11.6L7.2 14.5H4z"/><path d="M15 9.4a4.2 4.2 0 0 1 0 5.2"/><path d="M17.6 7a7.6 7.6 0 0 1 0 10"/></svg>'+
      '<input type="range" min="0" max="100" value="68" aria-label="الصوت">'+
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L11.5 6.2v11.6L7.2 14.5H4z"/><path d="M15 9.4a4.2 4.2 0 0 1 0 5.2"/><path d="M17.6 7a7.6 7.6 0 0 1 0 10"/></svg>';
    sheet.appendChild(vol);

    /* الشريط السفلي */
    var tabs=document.createElement('div'); tabs.className='r3-tabs';
    tabs.innerHTML='<button data-t="lib"><svg viewBox="0 0 24 24"><path d="M5.6 8h12.8l1.1 11.4a1 1 0 0 1-1 1.1H5.5a1 1 0 0 1-1-1.1L5.6 8z"/><path d="M9.2 8V6.2a2.8 2.8 0 0 1 5.6 0V8"/></svg><span>المفصلة</span></button>'+
      '<button data-t="live" class="on"><svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="1.7"/><path d="M8.6 9.6a5 5 0 0 0 0 6.8M15.4 9.6a5 5 0 0 1 0 6.8"/><path d="M12 11.3V4"/></svg><span>البث المباشر</span></button>'+
      '<button data-t="fav"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9z"/></svg><span>الأرشيف</span></button>';
    sheet.appendChild(tabs);
    tabs.querySelector('[data-t=fav]').onclick=function(){ go('favorites'); };
    tabs.querySelector('[data-t=lib]').onclick=function(){ go('tilawa'); };
    tabs.querySelector('[data-t=live]').onclick=function(){ if(sheet) sheet.scrollTop=0; };

    var rangeEl=vol.querySelector('input');
    function fillTrack(){ rangeEl.style.setProperty('--p', (+rangeEl.value)+'%'); }
    rangeEl.oninput=function(){ fillTrack(); var a=audioEl(); var v=(+rangeEl.value)/100;
      try{ if(a) a.volume=v; localStorage.setItem('mt_radio_vol',String(v)); }catch(e){}
      var pc=document.querySelector('#rxs .rxs-pct'); if(pc) pc.textContent=Math.round(v*100)+'%'; };

    fillTrack();
    els={stage:stage,cards:cards,tabs:tabs,fillTrack:fillTrack,freq:stage.querySelector('.r3-freq'),
         nm:stage.querySelector('.r3-nm'),tuner:stage.querySelector('.r3-tuner'),
         needle:stage.querySelector('.r3-needle'),player:stage.querySelector('.r3-player'),
         range:rangeEl,play:playEl};
    paintCards(); sync();
  }

  function go(v){ try{ if(window.__rxSheet) window.__rxSheet.close(); }catch(e){} try{ window.QR.showView(v); }catch(e){} }

  function paintCards(){
    if(!els.cards) return;
    var cur=curName(); els.cards.innerHTML='';
    liveRows().forEach(function(o){
      var b=document.createElement('button'); b.className='r3-card';
      if(o.name===cur) b.classList.add('is-on');
      b.innerHTML='<b class="r3-badge">مباشر</b><div class="r3-ico">'+stationIcon(o.name)+'</div><span>'+shortName(o.name)+'</span>';
      b.onclick=function(){ try{ o.row.click(); }catch(e){} setTimeout(sync,300); setTimeout(sync,900); };
      els.cards.appendChild(b);
    });
  }

  function sync(){
    if(!root||!els.freq) return;
    var cur=curName(), real=REAL[cur]||null;
    els.freq.innerHTML = real ? ('بصائر <b>FM '+real+'</b>') : 'بصائر <b>FM</b>';
    els.nm.textContent = cur || '—';
    els.needle.style.display='block';
    els.needle.style.left = real ? Math.max(3,Math.min(97,((parseFloat(real)-88)/20)*100))+'%' : '50%';
    els.player.classList.toggle('on', playing());
    var a=audioEl();
    if(els.range && a && !els.range.__drag){ els.range.value=String(Math.round((a.volume==null?1:a.volume)*100)); if(els.fillTrack) els.fillTrack(); }
    var cs=els.cards.children;
    for(var i=0;i<cs.length;i++){ var t=cs[i].querySelector('span'); cs[i].classList.toggle('is-on', !!t && t.textContent===shortName(cur)); }
  }
  window.__radio3={build:build,sync:sync};
  setInterval(function(){ if(root&&document.getElementById('rxs')) sync(); },1500);
})();

/* ==== تشغيل السكين على اللايف: تحميل الـCSS + بناء الشاشة عند فتح الشيت ==== */
(function(){
  if(!document.getElementById('rstationCss')){
    var l=document.createElement('link'); l.id='rstationCss'; l.rel='stylesheet';
    l.href='./radio-stations.css?v=4'; document.head.appendChild(l);
  }
  function hook(){
    if(!window.__rxSheet || window.__rxSheet.__stationSkin) return;
    var o=window.__rxSheet.open;
    window.__rxSheet.open=function(){
      var r=o.apply(this,arguments);
      setTimeout(function(){ try{ window.__radio3.build(); }catch(e){} },180);
      return r;
    };
    window.__rxSheet.__stationSkin=1;
  }
  hook();
  function fitSheet(){
    var sh=document.querySelector('#rxs .rxs-sheet'); if(!sh) return;
    sh.style.setProperty('top','44px','important');
    sh.style.setProperty('height','calc(100% - 44px)','important');
    sh.style.setProperty('max-height','calc(100% - 44px)','important');
    sh.style.setProperty('margin','0 auto','important');
    sh.style.setProperty('border-radius','28px 28px 0 0','important');
  }
  setInterval(function(){
    hook();
    fitSheet();
    var r=document.getElementById('rxs');
    var open=!!(r && getComputedStyle(r).display!=='none');
    if(document.body.classList.contains('r3-open')!==open) document.body.classList.toggle('r3-open',open);
    if(open && !r.querySelector('.r3-stage')){
      try{ window.__radio3.build(); }catch(e){}
    }
  },300);
})();


/* ===== radio-hls.js ===== */
/* راديو بصائر — HLS رسمي لمحطة القاهرة مع fallback لـradiojar.
   hls.js كسول. على iOS التشغيل أصلي. أي كتابة داخلية على src متعديش الـoverride. */
(function(){
  var HLS_URL='https://service.webvideocore.net/CL1olYogIrDWvwqiIKK7eCxOS4PStqG9DuEjAr2ZjZQtvS3d4y9r0cvRhvS17SGN/a_7a4vuubc6mo8.m3u8';
  var CDN='https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';
  var LIVE=/(radiojar|itworkscdn|osina|streamerr|mp3quran)/i;
  var loading=false, hls=null, original=null, usingHls=false, internal=false, starting=false;

  function audio(){ return document.getElementById('audio'); }
  /* موفّر البيانات: لو مفعّل، الراديو يستخدم البث الصوتي (radiojar ~71kbps) بدل HLS (~356kbps) */
  function saverOn(){
    try{ var c=JSON.parse(localStorage.getItem('qr21_set')||'{}'); return !!c.saver; }catch(e){ return false; }
  }
  function isCairo(){
    try{ var s=JSON.parse(localStorage.getItem('qr_v2')||'{}'); return !s.station || s.station==='cairo'; }
    catch(e){ return true; }
  }
  function loadHls(cb){
    if(window.Hls){ cb(); return; }
    if(loading){ setTimeout(function(){ loadHls(cb); },250); return; }
    loading=true;
    var s=document.createElement('script'); s.src=CDN; s.async=true;
    s.onload=function(){ loading=false; cb(); };
    s.onerror=function(){ loading=false; cb(new Error('hls-load-failed')); };
    document.head.appendChild(s);
  }
  function stopHls(){
    if(hls){ internal=true; try{ hls.destroy(); }catch(e){} internal=false; hls=null; }
    usingHls=false;
  }
  function fallback(a){
    if(!original) return;
    var mp3=original;
    stopHls();
    try{ internal=true; a.src=mp3; internal=false; a.load(); a.play().catch(function(){}); }catch(e){ internal=false; }
  }
  /* تنضيف كامل: مفيش حالة بتورث من التشغيل السابق */
  function clearState(a){
    try{ if(hls){ internal=true; hls.destroy(); internal=false; } }catch(e){ internal=false; }
    hls=null; usingHls=false;
    try{ internal=true; a.pause(); a.removeAttribute('src'); a.load(); internal=false; }catch(e){ internal=false; }
  }
  function startHls(a, mp3){
    original=mp3;
    starting=true;
    clearState(a);
    setTimeout(function(){ starting=false; },2500);
    var native=a.canPlayType('application/vnd.apple.mpegurl');
    if(native && !window.MediaSource){
      usingHls=true;
      try{ internal=true; a.src=HLS_URL; internal=false; a.load(); a.play().catch(function(){}); }catch(e){ internal=false; }
      return;
    }
    loadHls(function(err){
      if(err || !window.Hls || !window.Hls.isSupported()){ fallback(a); return; }
      stopHls();
      var h=new window.Hls({liveSyncDurationCount:3,maxBufferLength:30,lowLatencyMode:false,enableWorker:true});
      hls=h; usingHls=true;
      h.on(window.Hls.Events.ERROR,function(ev,data){
        if(data && data.fatal){ usingHls=false; fallback(a); }
      });
      h.loadSource(HLS_URL);
      internal=true; h.attachMedia(a); internal=false;
      h.on(window.Hls.Events.MANIFEST_PARSED,function(){ a.play().catch(function(){}); });
    });
  }

  function boot(){
    var a=audio(); if(!a) return;
    var d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'src');
    try{
      Object.defineProperty(a,'src',{
        configurable:true,
        get:function(){ return d.get.call(a); },
        set:function(v){
          if(internal){ d.set.call(a,v); return; }
          if(v && LIVE.test(v) && isCairo() && !saverOn()){ startHls(a,v); return; }
          d.set.call(a,v);
        }
      });
    }catch(e){}
    /* أي إيقاف بينضّف كل حاجة، فالتشغيل التالي يبدأ من الأول */
    var pause0=a.pause.bind(a);
    a.pause=function(){ if(!internal){ clearState(a); } return pause0(); };
    a.addEventListener('stalled',function(){ retry(a); });
    a.addEventListener('error',function(){
      if(!usingHls || starting) return;                 /* خطأ قديم من محاولة سابقة */
      if(!(a.error && a.error.code===4)) return;         /* بس SRC_NOT_SUPPORTED */
      if(hls) return;                                    /* hls لسه شغال */
      fallback(a);
    });
    var lastRetry=0;
    function retry(el){
      var now=Date.now(); if(now-lastRetry<4000) return; lastRetry=now;
      try{
        if(usingHls && hls){ hls.startLoad(); el.play().catch(function(){}); return; }
        if(el.src){ var s=el.src; internal=true; el.src=s; internal=false; el.load(); el.play().catch(function(){}); }
      }catch(e){ internal=false; }
    }
    /* watchdog: 6 ثواني ولسه واقف → fallback */
    setInterval(function(){
      if(!usingHls) return;
      if(a.paused && a.currentTime===0){ fallback(a); }
    },6000);
    window.__radioHls={stop:function(){ clearState(a); try{ pause0(); }catch(e){} },usingHls:function(){ return usingHls; },url:function(){ return HLS_URL; },fallback:function(){ fallback(a); }};
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();


/* ===== radio545.js ===== */
/* بصائر — راديو 548: بناء عناصر الموك (رقم كبير + كارت الحالة + شريط الأزرار) */
(function(){
  function build(){
    var s=document.getElementById('rxs'); if(!s) return;
    var fm=s.querySelector('.rxs-fm'); if(!fm) return;
    if(!fm.querySelector('.rxs-bigfreq')){
      var big=document.createElement('div'); big.className='rxs-bigfreq'; big.textContent='93.6';
      var u=document.createElement('div'); u.className='rxs-fmunit'; u.textContent='FM';
      var rg=document.createElement('div'); rg.className='rxs-range'; rg.textContent='88 – 108';
      var dv=document.createElement('div'); dv.className='rxs-div';
      fm.appendChild(big); fm.appendChild(u); fm.appendChild(rg); fm.appendChild(dv);
    }
    var knobs=s.querySelector('.rxs-knobs');
    if(knobs && !s.querySelector('.rxs-status')){
      var st=document.createElement('div'); st.className='rxs-status';
      var b=document.createElement('b'); b.className='rxs-st-state'; b.textContent='متوقف';
      var sp=document.createElement('span'); sp.className='rxs-st-net'; sp.textContent='الاتصال متوسط · بث إنترنت · 24 ساعة';
      st.appendChild(b); st.appendChild(sp);
      knobs.parentNode.insertBefore(st, knobs.nextSibling);
    }
  }
  function sync(){
    var s=document.getElementById('rxs'); if(!s) return;
    var au=document.getElementById('audio');
    var st=s.querySelector('.rxs-st-state');
    if(st && au) st.textContent = au.paused ? 'متوقف' : 'يعمل الآن';
    var ti=s.querySelector('.rxs-title'); if(ti && ti.textContent.trim()!=='الإذاعة') ti.textContent='الإذاعة';
    var sb=document.getElementById('rxsSub'); if(sb && sb.textContent.indexOf('FM')<0) sb.textContent='FM · بث مباشر';
    var chip=document.getElementById('rxsChip'); if(chip && au) chip.textContent = au.paused ? 'متوقف' : 'يعمل الآن';
    if(!s.__hid){
      s.querySelectorAll('*').forEach(function(e){
        var t=(e.textContent||'').trim();
        if(/^d{1,3}%$/.test(t) && e.children.length===0){ var row=e.parentElement; if(row && row!==s) row.style.display='none'; s.__hid=1; }
      });
      s.querySelectorAll('[class*=star],[class*=batt]').forEach(function(e){ e.style.display='none'; });
    }
  }
  var n=0;
  var iv=setInterval(function(){ build(); sync(); if(++n>2400) clearInterval(iv); }, 1000);
  document.addEventListener('DOMContentLoaded', build);
})();


/* ===== kids-plus.js ===== */
/* ============================================================================
   kids-plus.js — وحدة مستقلة تُحسّن «وضع الأطفال» في تطبيق بَصَائِر.
   ملف واحد، لا يعتمد على أي ملف آخر، ولا يعدّل أي ملف في المستودع.

   ما تضيفه:
   ١) رقم سري من ٤ أرقام، يُحفظ كتلبيد (hash) مع ملح وتكرار في localStorage.
   ٢) شاشة خروج تطلب الرقم السري: ٣ محاولات خاطئة = قفل ٦٠ ثانية (يبقى بعد إعادة التحميل).
   ٣) تخصيص المحتوى: تلاوات · قصص الأنبياء · أذكار · مسابقة · أسماء الله، وما عداها يُخفى فورًا.
   ٤) شاشة «نسيت الرقم السري»: لا استعادة، إلا رقم استرداد يُعرض مرة واحدة عند التفعيل،
      أو إعادة تعيين الجهاز / مسح بيانات التطبيق.
   ٥) كل تغيير في الإعدادات يظهر في الواجهة في الحال.

   التركيب: سطر واحد قبل </body>، بعد بقية سكربتات التطبيق:
   <script src="./kids-plus.js" defer></script>
   ========================================================================== */
(function () {
  "use strict";
  if (window.__KIDS_PLUS__) { return; }
  window.__KIDS_PLUS__ = 1;

  /* ---------------------------------------------------------------- ثوابت */
  var KEY = "qr_kids_plus_v1";     /* حالة الوحدة */
  var LEGACY = "qr_x_kids";        /* حالة وضع الأطفال القديمة في التطبيق */
  var ITER = 4000;                 /* تكرار التلبيد: يُبطئ تخمين الرقم */
  var MAX_FAILS = 3;
  var LOCK_MS = 60000;

  var CATS = [
    { k: "tilawa",  label: "تلاوات",        view: "radio",   ic: "wave" },
    { k: "stories", label: "قصص الأنبياء",  view: "stories", ic: "book" },
    { k: "adhkar",  label: "أذكار",         view: "adhkar",  ic: "beads" },
    { k: "quiz",    label: "مسابقة",        view: "quiz",    ic: "quiz",  row: "#qzMoreRow" },
    { k: "names",   label: "أسماء الله",    view: "names",   ic: "names", row: "[data-px-names]" }
  ];
  /* الشاشات المسموحة داخل وضع الأطفال لكل قسم */
  var VIEWS = {
    tilawa:  ["radio", "reciters", "reciter", "recitations", "queue"],
    stories: ["stories"],
    adhkar:  ["adhkar"],
    quiz:    ["quiz"],
    names:   ["names"]
  };

  var ICONS = {
    lock: '<rect x="4.6" y="10.4" width="14.8" height="10" rx="2.6"/><path d="M8.2 10.4V7.8a3.8 3.8 0 0 1 7.6 0v2.6"/><path d="M12 14.4v2.2"/>',
    gear: '<circle cx="12" cy="12" r="3.1"/><path d="M19.3 14.2a7.7 7.7 0 0 0 0-4.4l1.6-1.2-1.6-2.8-1.9.8a7.7 7.7 0 0 0-3.8-2.2L13.2 2.4h-2.4l-.4 2a7.7 7.7 0 0 0-3.8 2.2l-1.9-.8L3.1 8.6l1.6 1.2a7.7 7.7 0 0 0 0 4.4l-1.6 1.2 1.6 2.8 1.9-.8a7.7 7.7 0 0 0 3.8 2.2l.4 2h2.4l.4-2a7.7 7.7 0 0 0 3.8-2.2l1.9.8 1.6-2.8z"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    copy: '<rect x="8.6" y="8.6" width="11" height="11" rx="2.2"/><path d="M15.4 8.6V6.8a2.2 2.2 0 0 0-2.2-2.2H6.8a2.2 2.2 0 0 0-2.2 2.2v6.4a2.2 2.2 0 0 0 2.2 2.2h1.8"/>',
    check: '<path d="M4.8 12.6l4.4 4.4 10-10.2"/>',
    wave: '<path d="M4.4 12v-1.6M7.6 15V9M10.8 17.4V6.6M14 15V9M17.2 13.2v-2.4"/>',
    book: '<path d="M5 4.6h8.6a3 3 0 0 1 3 3V19.4H8a3 3 0 0 1-3-3z"/><path d="M8 19.4a3 3 0 0 1 0-6h8.6"/>',
    beads: '<circle cx="12" cy="12.4" r="6.4" stroke-dasharray="1.2 2.6"/><circle cx="12" cy="3.8" r="1.5"/>',
    quiz: '<circle cx="12" cy="12" r="8.2"/><path d="M9.6 9.7a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1.1 1-1.1 1.7"/><circle cx="12" cy="16.4" r=".9"/>',
    names: '<path d="M12 4.2c.8 4.1 2.4 5.8 6.5 6.5-4.1.8-5.8 2.4-6.5 6.5-.8-4.1-2.4-5.8-6.5-6.5 4.1-.7 5.8-2.4 6.5-6.5z"/>',
    back: '<path d="M15 5l-7 7 7 7"/>'
  };

  /* -------------------------------------------------------------- أدوات */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (html != null) { n.innerHTML = html; }
    return n;
  }
  function svg(name) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[name] || "") + "</svg>";
  }
  function toast(m) {
    try { if (window.QR && QR.toast) { QR.toast(m); return; } } catch (e) { }
    var t = document.getElementById("toast");
    if (t) { t.textContent = m; t.classList.add("show"); setTimeout(function () { t.classList.remove("show"); }, 2200); }
  }
  function buzz(ms) { try { if (navigator.vibrate) { navigator.vibrate(ms); } } catch (e) { } }
  function showView(v) { try { if (window.QR && QR.showView) { QR.showView(v); } } catch (e) { } }

  /* --------------------------------------------------------- SHA-256 */
  function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
  function sha256(msg) {
    var K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var bytes = [], i, c, c2, cp;
    for (i = 0; i < msg.length; i++) {
      c = msg.charCodeAt(i);
      if (c < 0x80) { bytes.push(c); }
      else if (c < 0x800) { bytes.push(0xc0 | (c >> 6), 0x80 | (c & 63)); }
      else if (c < 0xd800 || c >= 0xe000) { bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); }
      else {
        i++; c2 = msg.charCodeAt(i); cp = 0x10000 + (((c & 0x3ff) << 10) | (c2 & 0x3ff));
        bytes.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
      }
    }
    var bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) { bytes.push(0); }
    var hi = Math.floor(bitLen / 0x100000000), lo = bitLen >>> 0;
    bytes.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255,
      (lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
    var w = new Array(64), t, off, s0, s1, a, b, cc, d, e, f, g, h, S0, S1, ch, maj, t1, t2;
    for (off = 0; off < bytes.length; off += 64) {
      for (t = 0; t < 16; t++) {
        w[t] = ((bytes[off + t * 4] << 24) | (bytes[off + t * 4 + 1] << 16) | (bytes[off + t * 4 + 2] << 8) | bytes[off + t * 4 + 3]) | 0;
      }
      for (t = 16; t < 64; t++) {
        s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      a = H[0]; b = H[1]; cc = H[2]; d = H[3]; e = H[4]; f = H[5]; g = H[6]; h = H[7];
      for (t = 0; t < 64; t++) {
        S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        ch = (e & f) ^ (~e & g);
        t1 = (h + S1 + ch + K[t] + w[t]) | 0;
        S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        maj = (a & b) ^ (a & cc) ^ (b & cc);
        t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = cc; cc = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + cc) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(function (x) { return ("00000000" + (x >>> 0).toString(16)).slice(-8); }).join("");
  }
  function randHex(n) {
    var out = "", a = "0123456789abcdef", i;
    try {
      var buf = new Uint8Array(n);
      (window.crypto || window.msCrypto).getRandomValues(buf);
      for (i = 0; i < n; i++) { out += a[buf[i] & 15]; }
      return out;
    } catch (e) { }
    for (i = 0; i < n; i++) { out += a[Math.floor(Math.random() * 16)]; }
    return out;
  }
  /* تلبيد بطيء: sha256 متكرر على الملح والقيمة */
  function hashValue(salt, value) {
    var h = sha256(salt + "|" + value + "|basair-kids");
    for (var i = 0; i < ITER; i++) { h = sha256(h + salt); }
    return h;
  }
  function makeRecord(value) {
    var salt = randHex(16);
    return { s: salt, h: hashValue(salt, value) };
  }
  function matchRecord(rec, value) {
    if (!rec || !rec.s || !rec.h) { return false; }
    return hashValue(rec.s, value) === rec.h;
  }

  /* --------------------------------------------------------------- الحالة */
  function defaults() {
    return {
      v: 1, on: false,
      cats: { tilawa: 1, stories: 1, adhkar: 1, quiz: 0, names: 0 },
      pin: null, rec: null, fails: 0, lock: 0
    };
  }
  function load() {
    var d = defaults();
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) { return d; }
      var o = JSON.parse(raw);
      if (!o || typeof o !== "object") { return d; }
      d.on = !!o.on;
      d.pin = o.pin && o.pin.s && o.pin.h ? { s: String(o.pin.s), h: String(o.pin.h) } : null;
      d.rec = o.rec && o.rec.s && o.rec.h ? { s: String(o.rec.s), h: String(o.rec.h) } : null;
      d.fails = Number(o.fails) || 0;
      d.lock = Number(o.lock) || 0;
      if (o.cats) {
        CATS.forEach(function (c) { d.cats[c.k] = o.cats[c.k] ? 1 : 0; });
      }
    } catch (e) { }
    return d;
  }
  var state = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { }
  }
  function onCount() {
    var n = 0;
    CATS.forEach(function (c) { if (state.cats[c.k]) { n++; } });
    return n;
  }

  /* مزامنة الحالة مع وضع الأطفال الأصلي في التطبيق (html.kids-on و qr_x_kids) */
  function sxKids() {
    try { return (window.SX && SX.kids) ? SX.kids() : null; } catch (e) { return null; }
  }
  function syncOn() {
    var k = sxKids();
    if (k) { k.on = !!state.on; k.pin = ""; }
    try { localStorage.setItem(LEGACY, JSON.stringify({ on: !!state.on, pin: "" })); } catch (e) { }
    try { if (window.SX && SX.kidsApply) { SX.kidsApply(); } } catch (e) { }
    document.documentElement.classList.toggle("kids-on", !!state.on);
    var btn = document.getElementById("sxKidsPinBtn");
    if (btn) {
      var want = state.pin ? "تغيير الرقم السري" : "تحديد رقم سري";
      if (btn.textContent !== want) { btn.textContent = want; }
    }
    var note = $("#sxKidsCard .noterow");
    if (note) {
      var txt = "يُظهر الأقسام التي تختارها فقط، ويخفي ما عداها، ويقفل الخروج برقم سري من أربعة أرقام.";
      if (note.textContent !== txt) { note.textContent = txt; }
    }
  }

  /* ------------------------------------------------------------- الأنماط */
  function injectCss() {
    if (document.getElementById("kpCss")) { return; }
    var css = [
      /* لوحة الألوان: كحلي ‎#142848‎ · ذهبي ‎#E0B024‎ · كريمي ‎#F4F0E8‎ */
      ".kp-back{position:fixed;inset:0;z-index:900;display:flex;align-items:flex-end;justify-content:center;",
      "background:rgba(20,40,72,.52);font-family:'ElMessiri','El Messiri','Cairo',system-ui,sans-serif}",
      ".kp-sheet{width:100%;max-width:440px;background:#F4F0E8;color:#142848;border-radius:22px 22px 0 0;",
      "padding:16px 16px calc(16px + env(safe-area-inset-bottom));max-height:88vh;overflow:auto;box-sizing:border-box;",
      "box-shadow:0 -18px 48px -22px rgba(20,40,72,.55)}",
      ".kp-shead{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px}",
      ".kp-title{font-size:17px;font-weight:700;color:#142848;line-height:1.5}",
      ".kp-x{width:34px;height:34px;flex:0 0 auto;border:0;border-radius:10px;background:transparent;color:#142848;",
      "display:grid;place-items:center;cursor:pointer;padding:0}",
      ".kp-x svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round}",
      ".kp-p{font-size:13px;line-height:1.95;color:rgba(20,40,72,.78);margin:8px 0}",
      ".kp-note{font-size:11.5px;line-height:1.9;color:rgba(20,40,72,.62);margin:10px 0 0}",
      ".kp-lbl{display:block;font-size:12px;color:rgba(20,40,72,.7);margin:12px 0 6px}",
      ".kp-in{width:100%;box-sizing:border-box;background:#fff;border:1px solid rgba(20,40,72,.22);border-radius:13px;",
      "color:#142848;padding:13px 12px;font-size:15px;font-family:inherit;letter-spacing:.28em;",
      "font-variant-numeric:tabular-nums;direction:ltr;text-align:center!important}",
      ".kp-in::placeholder{color:rgba(20,40,72,.34);letter-spacing:.2em}",
      ".kp-in:focus{outline:none;border-color:#E0B024;box-shadow:0 0 0 3px rgba(224,176,36,.28)}",
      ".kp-in[disabled]{opacity:.55}",
      ".kp-in.code{letter-spacing:.16em;direction:ltr;text-transform:uppercase}",
      ".kp-msg{font-size:12.5px;line-height:1.8;color:#8a1c1c;min-height:20px;margin:8px 0 0}",
      ".kp-msg.ok{color:#0a5c61}",
      ".kp-row{display:flex;gap:8px;margin-top:14px}",
      ".kp-btn{flex:1;min-height:46px;border-radius:14px;border:1px solid rgba(20,40,72,.26);background:transparent;",
      "color:#142848;font-family:inherit;font-size:13.5px;font-weight:600;cursor:pointer;padding:10px 12px;",
      "display:flex;align-items:center;justify-content:center;gap:7px}",
      ".kp-btn:active{transform:scale(.99)}",
      ".kp-btn.main{background:#142848;border-color:#142848;color:#F4F0E8;font-weight:700}",
      ".kp-btn.gold{background:#E0B024;border-color:#E0B024;color:#142848;font-weight:700}",
      ".kp-btn.ghost{background:transparent}",
      ".kp-btn svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}",
      ".kp-btn[disabled]{opacity:.5;cursor:default}",
      ".kp-link{display:block;margin:14px auto 2px;background:none;border:0;padding:6px 4px;color:#142848;",
      "font-family:inherit;font-size:12.5px;font-weight:600;text-decoration:underline;text-underline-offset:4px;cursor:pointer}",
      ".kp-rows{margin-top:6px;border-top:1px solid rgba(20,40,72,.12)}",
      ".kp-srow{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 2px;",
      "border-bottom:1px solid rgba(20,40,72,.12)}",
      ".kp-srow b{font-size:13.5px;font-weight:600;color:#142848}",
      ".kp-srow small{display:block;font-size:11px;color:rgba(20,40,72,.6);margin-top:3px;font-weight:400}",
      ".kp-sw{display:inline-block;width:48px;height:28px;flex:0 0 auto;border-radius:99px;box-sizing:border-box;",
      "border:1px solid rgba(20,40,72,.26);background:#fff;position:relative;cursor:pointer;padding:0;",
      "transition:background .15s,border-color .15s;outline-offset:3px}",
      ".kp-sw i{position:absolute;top:3px;inset-inline-start:3px;width:20px;height:20px;border-radius:50%;",
      "background:#142848;transition:transform .16s,background .16s}",
      ".kp-sw[aria-checked='true']{background:#142848;border-color:#142848}",
      ".kp-sw[aria-checked='true'] i{background:#E0B024;transform:translateX(-20px)}",
      ".kp-code{display:flex;align-items:center;justify-content:center;gap:10px;background:#fff;border:1px dashed rgba(20,40,72,.3);",
      "border-radius:14px;padding:16px 10px;margin:12px 0 6px}",
      ".kp-code b{font-size:24px;letter-spacing:.18em;direction:ltr;font-variant-numeric:tabular-nums;color:#142848}",
      /* شاشة الأطفال */
      "#view-kids{padding-bottom:26px}",
      ".kp-kv{font-family:'ElMessiri','El Messiri','Cairo',system-ui,sans-serif;color:#142848}",
      ".kp-kvhead{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 0 12px}",
      ".kp-ktitle{font-size:19px;font-weight:700;color:#142848;line-height:1.5}",
      ".kp-kgear{width:40px;height:40px;flex:0 0 auto;border-radius:13px;border:1px solid rgba(20,40,72,.18);",
      "background:#fff;color:#142848;display:grid;place-items:center;cursor:pointer;padding:0}",
      ".kp-kgear svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}",
      ".kp-kbadge{display:inline-flex;align-items:center;gap:7px;font-size:11.5px;color:#142848;",
      "background:rgba(224,176,36,.16);border:1px solid rgba(224,176,36,.55);border-radius:99px;padding:6px 12px;margin-bottom:14px}",
      ".kp-kbadge i{width:7px;height:7px;border-radius:50%;background:#E0B024}",
      ".kp-kgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}",
      ".kp-ktile{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:114px;",
      "padding:16px 10px;border-radius:20px;border:1px solid rgba(20,40,72,.12);background:#fff;color:#142848;",
      "font-family:inherit;cursor:pointer;box-shadow:0 8px 20px -18px rgba(20,40,72,.5)}",
      ".kp-ktile:active{transform:scale(.985)}",
      ".kp-kic{width:46px;height:46px;border-radius:15px;display:grid;place-items:center;",
      "background:rgba(224,176,36,.16);border:1px solid rgba(224,176,36,.5);color:#142848}",
      ".kp-kic svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}",
      ".kp-klb{font-size:13px;font-weight:600;color:#142848;text-align:center;line-height:1.5}",
      ".kp-kexit{margin-top:14px;width:100%;min-height:52px;border-radius:16px;border:1px solid #142848;background:#142848;",
      "color:#F4F0E8;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer;",
      "display:flex;align-items:center;justify-content:center;gap:8px}",
      ".kp-kexit svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}",
      ".kp-knote{font-size:11.5px;line-height:1.9;color:rgba(20,40,72,.62);margin:10px 4px 0}",
      ".kp-kempty{font-size:12.5px;line-height:1.9;color:rgba(20,40,72,.7);background:#fff;",
      "border:1px dashed rgba(20,40,72,.25);border-radius:16px;padding:16px;margin-top:10px}",
      /* داخل وضع الأطفال: التنقل المسموح فقط */
      "html.kp-kids .nav button[data-view='quran'],html.kp-kids .nav button[data-view='more']{display:none!important}",
      "html.kp-kids.kp-off-tilawa .nav button[data-view='radio']{display:none!important}",
      "html.kp-kids.kp-off-adhkar .nav button[data-view='adhkar']{display:none!important}",
      "html.kp-kids #kidsBar{display:none!important}",
      "@media(min-width:600px){.kp-back{align-items:center;padding:24px}",
      ".kp-sheet{border-radius:22px;padding-bottom:16px}}",
      "@media(prefers-reduced-motion:no-preference){.kp-back{animation:kpFade .16s ease-out}",
      ".kp-sheet{animation:kpUp .2s cubic-bezier(.2,.7,.3,1)}}",
      "@keyframes kpFade{from{opacity:0}to{opacity:1}}",
      "@keyframes kpUp{from{transform:translateY(14px);opacity:.6}to{transform:none;opacity:1}}"
    ].join("\n");
    var st = el("style", null, "");
    st.id = "kpCss";
    st.textContent = css;
    document.head.appendChild(st);
    var vs = el("style", null, "");
    vs.id = "kpViewsCss";
    document.head.appendChild(vs);
  }

  /* ------------------------------------------------------------- النوافذ */
  var sheet = null;
  var sheetTick = null;
  function closeSheet() {
    if (sheetTick) { clearInterval(sheetTick); sheetTick = null; }
    if (!sheet) { return; }
    var s = sheet;
    sheet = null;
    if (s.parentNode) { s.parentNode.removeChild(s); }
  }
  function openSheet(title, build, onClose) {
    closeSheet();
    var back = el("div", "kp-back");
    back.setAttribute("role", "dialog");
    back.setAttribute("aria-modal", "true");
    back.setAttribute("aria-label", title);
    var box = el("div", "kp-sheet");
    var head = el("div", "kp-shead");
    var t = el("b", "kp-title", title);
    t.id = "kpTitle";
    back.setAttribute("aria-labelledby", "kpTitle");
    var x = el("button", "kp-x");
    x.type = "button";
    x.setAttribute("aria-label", "إغلاق");
    x.innerHTML = svg("close");
    head.appendChild(t);
    head.appendChild(x);
    box.appendChild(head);
    var body = el("div", "kp-body");
    box.appendChild(body);
    back.appendChild(box);
    document.body.appendChild(back);
    sheet = back;
    x.addEventListener("click", function () { closeSheet(); if (onClose) { onClose(); } });
    back.addEventListener("click", function (e) {
      if (e.target === back) { closeSheet(); if (onClose) { onClose(); } }
    });
    back.addEventListener("click", function (e) { e.stopPropagation(); });
    build(body);
    return body;
  }
  function kpEsc(e) {
    if (e.key === "Escape" && sheet) { closeSheet(); }
  }
  function p(text, cls) { var n = el("p", cls || "kp-p"); n.textContent = text; return n; }
  function btn(label, cls) {
    var b = el("button", "kp-btn" + (cls ? " " + cls : ""));
    b.type = "button";
    b.innerHTML = label;
    return b;
  }
  function pinInput(label) {
    var wrap = document.createDocumentFragment();
    if (label) {
      var l = el("label", "kp-lbl");
      l.textContent = label;
      wrap.appendChild(l);
    }
    var inp = el("input", "kp-in");
    inp.type = "password";
    inp.setAttribute("inputmode", "numeric");
    inp.setAttribute("pattern", "[0-9]*");
    inp.setAttribute("maxlength", "4");
    inp.setAttribute("autocomplete", "off");
    inp.setAttribute("aria-label", label || "الرقم السري");
    inp.addEventListener("input", function () {
      inp.value = inp.value.replace(/[^0-9]/g, "").slice(0, 4);
    });
    wrap.appendChild(inp);
    return { wrap: wrap, input: inp };
  }

  /* ---------------------------------------------------- شاشة الأطفال */
  function byKey(k) {
    for (var i = 0; i < CATS.length; i++) { if (CATS[i].k === k) { return CATS[i]; } }
    return null;
  }
  function allowedViews() {
    var a = ["kids"];
    CATS.forEach(function (c) { if (state.cats[c.k]) { a = a.concat(VIEWS[c.k]); } });
    return a;
  }
  function kidsSig() {
    return (state.on ? "1" : "0") + "|" + CATS.map(function (c) { return state.cats[c.k] ? 1 : 0; }).join("");
  }
  function kidsHTML() {
    var tiles = CATS.filter(function (c) { return state.cats[c.k]; }).map(function (c) {
      return '<button type="button" class="kp-ktile" data-kp-go="' + c.k + '" aria-label="' + c.label + '">' +
        '<span class="kp-kic">' + svg(c.ic) + "</span>" +
        '<span class="kp-klb">' + c.label + "</span></button>";
    }).join("");
    if (!tiles) {
      tiles = '<div class="kp-kempty" style="grid-column:1/-1">لم يُختر أي قسم بعد. افتح إعدادات وضع الأطفال واختر ما يظهر للطفل.</div>';
    }
    return '<div class="kp-kv">' +
      '<div class="kp-kvhead"><span class="kp-ktitle">وضع الأطفال</span>' +
      '<button type="button" class="kp-kgear" data-kp="settings" aria-label="إعدادات وضع الأطفال">' + svg("gear") + "</button></div>" +
      '<div class="kp-kbadge"><i></i>الأقسام المختارة فقط ظاهرة الآن</div>' +
      '<div class="kp-kgrid">' + tiles + "</div>" +
      '<button type="button" class="kp-kexit" data-kp="exit">' + svg("lock") +
      "<span>الخروج من وضع الأطفال</span></button>" +
      '<p class="kp-knote">الخروج وتغيير الأقسام يحتاجان الرقم السري. الرقم محفوظ على هذا الجهاز بصيغة غير مقروءة، لا كنص صريح.</p>' +
      "</div>";
  }
  function renderKids(force) {
    var v = document.getElementById("view-kids");
    if (!v) { return; }
    var sig = kidsSig();
    if (!force && v.getAttribute("data-kp-sig") === sig) { return; }
    v.setAttribute("data-kp-sig", sig);
    v.innerHTML = kidsHTML();
    if (!v.__kpBound) {
      v.__kpBound = 1;
      v.addEventListener("click", function (e) {
        var t = e.target.closest ? e.target.closest("[data-kp-go],[data-kp]") : null;
        if (!t) { return; }
        e.preventDefault();
        var go = t.getAttribute("data-kp-go");
        if (go) { openCat(go); return; }
        var act = t.getAttribute("data-kp");
        if (act === "exit") { pinPrompt("exit"); }
        else if (act === "settings") { pinPrompt("settings"); }
      });
    }
  }
  function openCat(k) {
    var c = byKey(k);
    if (!c) { return; }
    if (c.row) {
      var row = $(c.row);
      if (row) { try { row.click(); return; } catch (e) { } }
    }
    showView(c.view);
  }

  /* --------------------------------------------------- تطبيق الاختيار */
  function applyCats() {
    var html = document.documentElement;
    html.classList.toggle("kp-kids", !!state.on);
    CATS.forEach(function (c) { html.classList.toggle("kp-off-" + c.k, !state.cats[c.k]); });
    var vs = document.getElementById("kpViewsCss");
    if (vs) {
      if (!state.on) { if (vs.textContent !== "") { vs.textContent = ""; } }
      else {
        var allow = allowedViews(), hidden = [];
        $$(".view").forEach(function (v) {
          var id = v.id.replace(/^view-/, "");
          if (allow.indexOf(id) < 0) { hidden.push("#" + v.id); }
        });
        var css = hidden.length ? "html.kp-kids " + hidden.join(",") + "{display:none!important}" : "";
        if (vs.textContent !== css) { vs.textContent = css; }
      }
    }
    if (state.on) { renderKids(false); }
  }
  function guard() {
    if (!state.on) { return; }
    var act = document.querySelector(".view.active");
    if (!act) { return; }
    var id = act.id.replace(/^view-/, "");
    if (allowedViews().indexOf(id) < 0) { showView("kids"); }
  }

  /* ------------------------------------------------------ اختيار الأقسام */
  function countCats(cats) {
    var n = 0;
    CATS.forEach(function (c) { if (cats[c.k]) { n++; } });
    return n;
  }
  function summaryText() {
    var on = CATS.filter(function (c) { return state.cats[c.k]; }).map(function (c) { return c.label; });
    return on.length ? "ظاهر الآن: " + on.join("، ") + "." : "لم يُختر أي قسم بعد.";
  }
  function catSwitches(cats, onChange) {
    var wrap = el("div", "kp-rows");
    CATS.forEach(function (c) {
      var row = el("div", "kp-srow");
      var lab = el("div");
      lab.innerHTML = "<b>" + c.label + "</b>";
      var sw = el("span", "kp-sw");
      sw.setAttribute("role", "switch");
      sw.setAttribute("tabindex", "0");
      sw.setAttribute("aria-label", c.label);
      sw.innerHTML = "<i></i>";
      function paint() { sw.setAttribute("aria-checked", cats[c.k] ? "true" : "false"); }
      paint();
      function toggle() {
        if (cats[c.k] && countCats(cats) === 1) {
          toast("لا بد من إبقاء قسم واحد ظاهرًا على الأقل.");
          return;
        }
        cats[c.k] = cats[c.k] ? 0 : 1;
        paint();
        if (onChange) { onChange(); }
      }
      sw.addEventListener("click", toggle);
      sw.addEventListener("keydown", function (e) {
        if (e.key === " " || e.key === "Enter" || e.key === "Spacebar") { e.preventDefault(); toggle(); }
      });
      row.appendChild(lab);
      row.appendChild(sw);
      wrap.appendChild(row);
    });
    return wrap;
  }

  /* ------------------------------------------------------ إعدادات الوضع */
  function openSettings() {
    openSheet(state.on ? "إعدادات وضع الأطفال" : "وضع الأطفال", function (box) {
      box.appendChild(p("ما تختاره يظهر للطفل، وما لا تختاره يُخفى فورًا من الواجهة."));
      var sum = el("p", "kp-note");
      sum.textContent = summaryText();
      box.appendChild(catSwitches(state.cats, function () {
        save();
        applyCats();
        syncOn();
        sum.textContent = summaryText();
        toast("تم تحديث المحتوى");
      }));
      box.appendChild(sum);
      var row = el("div", "kp-row");
      if (state.on) {
        var chg = btn("تغيير الرقم السري", "ghost");
        chg.addEventListener("click", openChangePin);
        var off = btn("إيقاف وضع الأطفال", "gold");
        off.addEventListener("click", openDisable);
        row.appendChild(chg);
        row.appendChild(off);
        box.appendChild(row);
        box.appendChild(p("الرقم السري محفوظ على هذا الجهاز بصيغة غير مقروءة، لا كنص صريح. وعند نسيانه لا يُستعاد إلا برقم الاسترداد أو بإعادة تعيين الجهاز.", "kp-note"));
      } else {
        var act = btn("تفعيل وضع الأطفال", "main");
        act.addEventListener("click", function () { closeSheet(); activateNow(); });
        row.appendChild(act);
        box.appendChild(row);
        box.appendChild(p("بعد التفعيل لا يمكن الخروج ولا تغيير الأقسام إلا بالرقم السري.", "kp-note"));
      }
    });
  }
  function activateNow() {
    if (!state.pin) { openWizard(); return; }
    state.on = true;
    save();
    syncOn();
    applyCats();
    showView("kids");
    renderKids(true);
    toast("تم تفعيل وضع الأطفال");
  }

  /* ------------------------------------------------ التفعيل أول مرة */
  var AB = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  function genCode() {
    var s = "", i;
    try {
      var buf = new Uint8Array(8);
      (window.crypto || window.msCrypto).getRandomValues(buf);
      for (i = 0; i < 8; i++) { s += AB[buf[i] % 32]; }
    } catch (e) {
      for (i = 0; i < 8; i++) { s += AB[Math.floor(Math.random() * 32)]; }
    }
    return s.slice(0, 4) + "-" + s.slice(4);
  }
  function copyText(txt) {
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = txt;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        toast("تم نسخ رقم الاسترداد");
      } catch (e) { toast("تعذّر النسخ. حدّد الرقم وانسخه يدويًا."); }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { toast("تم نسخ رقم الاسترداد"); }, fallback);
        return;
      }
    } catch (e) { }
    fallback();
  }
  function openWizard() {
    var draft = {
      tilawa: state.cats.tilawa, stories: state.cats.stories, adhkar: state.cats.adhkar,
      quiz: state.cats.quiz, names: state.cats.names
    };
    var pin1 = "";
    function step1() {
      openSheet("وضع الأطفال", function (box) {
        box.appendChild(p("اختر ما يظهر للطفل. وما لا تختاره يُخفى من الواجهة."));
        box.appendChild(catSwitches(draft, null));
        box.appendChild(p("بعد التفعيل، لا يمكن الخروج ولا تغيير الأقسام إلا برقم سري من أربعة أرقام.", "kp-note"));
        var row = el("div", "kp-row");
        var c = btn("إلغاء", "ghost");
        c.addEventListener("click", closeSheet);
        var n = btn("متابعة", "main");
        n.addEventListener("click", step2);
        row.appendChild(c);
        row.appendChild(n);
        box.appendChild(row);
      });
    }
    function step2() {
      openSheet("الرقم السري", function (box) {
        box.appendChild(p("اختر رقمًا سريًا من أربعة أرقام. ستحتاجه للخروج من وضع الأطفال ولتغيير إعداداته."));
        var a = pinInput("الرقم السري");
        var b = pinInput("تأكيد الرقم السري");
        box.appendChild(a.wrap);
        box.appendChild(b.wrap);
        var msg = el("div", "kp-msg");
        msg.setAttribute("aria-live", "polite");
        box.appendChild(msg);
        var row = el("div", "kp-row");
        var back = btn("رجوع", "ghost");
        back.addEventListener("click", step1);
        var next = btn("متابعة", "main");
        next.addEventListener("click", function () {
          var v1 = a.input.value, v2 = b.input.value;
          if (v1.length !== 4) { msg.textContent = "الرقم السري أربعة أرقام."; a.input.focus(); return; }
          if (v1 !== v2) { msg.textContent = "الرقمان غير متطابقين."; b.input.value = ""; b.input.focus(); return; }
          pin1 = v1;
          step3();
        });
        row.appendChild(back);
        row.appendChild(next);
        box.appendChild(row);
        setTimeout(function () { a.input.focus(); }, 180);
      });
    }
    function step3() {
      var code = genCode();
      openSheet("رقم الاسترداد", function (box) {
        box.appendChild(p("هذا رقم الاسترداد. يُعرض مرة واحدة فقط، ولا يمكن استخراجه بعد ذلك. احفظه في مكان آمن."));
        var cd = el("div", "kp-code");
        var cb = el("b", null, code);
        cd.appendChild(cb);
        box.appendChild(cd);
        var row = el("div", "kp-row");
        var cp = btn("نسخ الرقم", "ghost");
        cp.addEventListener("click", function () { copyText(code.replace("-", "")); });
        var done = btn("حفظته، فعّل وضع الأطفال", "main");
        done.addEventListener("click", function () {
          state.pin = makeRecord(pin1);
          state.rec = makeRecord(code.replace("-", ""));
          state.cats = draft;
          state.on = true;
          state.fails = 0;
          state.lock = 0;
          save();
          syncOn();
          applyCats();
          closeSheet();
          showView("kids");
          renderKids(true);
          toast("تم تفعيل وضع الأطفال");
        });
        row.appendChild(cp);
        row.appendChild(done);
        box.appendChild(row);
        box.appendChild(p("إن فقدت هذا الرقم ونسيت الرقم السري، فالطريق الوحيد هو إعادة تعيين الجهاز أو مسح بيانات التطبيق من المتصفح، ويُفقد معه كل ما في التطبيق.", "kp-note"));
      });
    }
    step1();
  }

  /* -------------------------------------------------------- شاشة الخروج */
  var lastPurpose = "exit";
  function lockLeft() { return Math.max(0, (state.lock || 0) - Date.now()); }
  function afterUnlock(purpose) {
    if (purpose === "settings") { openSettings(); return; }
    if (purpose === "changepin") { openChangePin(); return; }
    setOff("تم إيقاف وضع الأطفال");
  }
  function setOff(msg) {
    state.on = false;
    state.fails = 0;
    state.lock = 0;
    save();
    syncOn();
    applyCats();
    closeSheet();
    showView("more");
    toast(msg);
  }
  function pinPrompt(purpose) {
    if (!state.pin) { openWizard(); return; }
    lastPurpose = purpose;
    var title = purpose === "exit" ? "الخروج من وضع الأطفال"
      : purpose === "changepin" ? "تغيير الرقم السري" : "إعدادات وضع الأطفال";
    openSheet(title, function (box) {
      box.appendChild(p(purpose === "exit"
        ? "أدخل الرقم السري للخروج من وضع الأطفال."
        : "أدخل الرقم السري للمتابعة."));
      var f = pinInput("الرقم السري");
      box.appendChild(f.wrap);
      var msg = el("div", "kp-msg");
      msg.setAttribute("aria-live", "polite");
      box.appendChild(msg);
      var row = el("div", "kp-row");
      var cancel = btn("إلغاء", "ghost");
      cancel.addEventListener("click", closeSheet);
      var ok = btn("تأكيد", "main");
      row.appendChild(cancel);
      row.appendChild(ok);
      box.appendChild(row);
      var forgot = el("button", "kp-link", "نسيت الرقم السري؟");
      forgot.type = "button";
      forgot.addEventListener("click", openForgot);
      box.appendChild(forgot);

      function paintLock() {
        var left = lockLeft();
        if (left <= 0) { return; }
        f.input.disabled = true;
        ok.disabled = true;
        msg.textContent = "محاولات كثيرة خاطئة. أعد المحاولة بعد " + Math.ceil(left / 1000) + " ثانية.";
        if (!sheetTick) {
          sheetTick = setInterval(function () {
            if (!sheet) { clearInterval(sheetTick); sheetTick = null; return; }
            if (lockLeft() <= 0) {
              clearInterval(sheetTick);
              sheetTick = null;
              f.input.disabled = false;
              ok.disabled = false;
              msg.textContent = "";
              msg.className = "kp-msg";
              f.input.focus();
            } else {
              paintLock();
            }
          }, 500);
        }
      }
      function submit() {
        if (lockLeft() > 0) { paintLock(); return; }
        var v = f.input.value;
        if (v.length !== 4) { msg.textContent = "أدخل أربعة أرقام."; return; }
        if (matchRecord(state.pin, v)) {
          state.fails = 0;
          state.lock = 0;
          save();
          closeSheet();
          afterUnlock(purpose);
          return;
        }
        state.fails = (state.fails || 0) + 1;
        if (state.fails >= MAX_FAILS) {
          state.fails = 0;
          state.lock = Date.now() + LOCK_MS;
          save();
          f.input.value = "";
          buzz(80);
          paintLock();
        } else {
          save();
          msg.textContent = "الرقم غير صحيح. المحاولات المتبقية: " + (MAX_FAILS - state.fails) + ".";
          f.input.value = "";
          f.input.focus();
          buzz(30);
        }
      }
      ok.addEventListener("click", submit);
      f.input.addEventListener("keydown", function (e) { if (e.key === "Enter") { submit(); } });
      paintLock();
      if (lockLeft() <= 0) { setTimeout(function () { f.input.focus(); }, 180); }
    });
  }

  /* ------------------------------------------------------ نسيت الرقم */
  function openForgot() {
    openSheet("نسيت الرقم السري", function (box) {
      box.appendChild(p("لا يمكن استعادة الرقم السري: لا يُحفظ كنص، ولا يُرسل إلى أي جهة، ولا يخرج من هذا الجهاز."));
      box.appendChild(p("أمامك طريقان: رقم الاسترداد الذي ظهر مرة واحدة عند التفعيل، أو إعادة تعيين الجهاز أو مسح بيانات التطبيق من المتصفح، ويُفقد معه كل ما في التطبيق: المفضلة والإحصائيات والنسخة المحفوظة."));
      var msg = el("div", "kp-msg");
      msg.setAttribute("aria-live", "polite");
      if (state.rec) {
        var lab = el("label", "kp-lbl");
        lab.textContent = "رقم الاسترداد";
        var inp = el("input", "kp-in code");
        inp.type = "text";
        inp.setAttribute("maxlength", "9");
        inp.setAttribute("autocomplete", "off");
        inp.setAttribute("placeholder", "XXXX-XXXX");
        inp.setAttribute("aria-label", "رقم الاسترداد");
        inp.addEventListener("input", function () {
          var v = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
          inp.value = v.length > 4 ? v.slice(0, 4) + "-" + v.slice(4) : v;
        });
        box.appendChild(lab);
        box.appendChild(inp);
        box.appendChild(msg);
        var row = el("div", "kp-row");
        var back = btn("رجوع", "ghost");
        back.addEventListener("click", function () { pinPrompt(lastPurpose); });
        var ok = btn("تأكيد رقم الاسترداد", "main");
        ok.addEventListener("click", function () {
          if (lockLeft() > 0) {
            msg.textContent = "محاولات كثيرة خاطئة. أعد المحاولة بعد " + Math.ceil(lockLeft() / 1000) + " ثانية.";
            return;
          }
          var v = inp.value.replace(/[^A-Z0-9]/g, "");
          if (v.length !== 8) { msg.textContent = "رقم الاسترداد ثمانية أحرف."; return; }
          if (matchRecord(state.rec, v)) { resetWithRecovery(); return; }
          state.fails = (state.fails || 0) + 1;
          if (state.fails >= MAX_FAILS) {
            state.fails = 0;
            state.lock = Date.now() + LOCK_MS;
            save();
            inp.value = "";
            msg.textContent = "محاولات كثيرة خاطئة. أعد المحاولة بعد 60 ثانية.";
            buzz(80);
          } else {
            save();
            msg.textContent = "رقم الاسترداد غير صحيح. المحاولات المتبقية: " + (MAX_FAILS - state.fails) + ".";
            inp.value = "";
          }
        });
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { ok.click(); } });
        row.appendChild(back);
        row.appendChild(ok);
        box.appendChild(row);
        setTimeout(function () { inp.focus(); }, 180);
      } else {
        box.appendChild(p("لا يوجد رقم استرداد محفوظ على هذا الجهاز."));
        var row2 = el("div", "kp-row");
        var back2 = btn("رجوع", "ghost");
        back2.addEventListener("click", function () { pinPrompt(lastPurpose); });
        row2.appendChild(back2);
        box.appendChild(row2);
      }
      box.appendChild(p("كل محاولة خاطئة تُحسب مع محاولات الرقم السري.", "kp-note"));
    });
  }
  function resetWithRecovery() {
    state.on = false;
    state.pin = null;
    state.rec = null;
    state.fails = 0;
    state.lock = 0;
    save();
    syncOn();
    applyCats();
    closeSheet();
    showView("more");
    toast("تم إيقاف وضع الأطفال برقم الاسترداد. حدّد رقمًا سريًا جديدًا عند التفعيل القادم.");
  }

  /* ------------------------------------------------- تغيير الرقم والإيقاف */
  function openChangePin() {
    openSheet("تغيير الرقم السري", function (box) {
      box.appendChild(p("اختر رقمًا سريًا جديدًا من أربعة أرقام."));
      var a = pinInput("الرقم السري الجديد");
      var b = pinInput("تأكيد الرقم الجديد");
      box.appendChild(a.wrap);
      box.appendChild(b.wrap);
      var msg = el("div", "kp-msg");
      box.appendChild(msg);
      var row = el("div", "kp-row");
      var c = btn("إلغاء", "ghost");
      c.addEventListener("click", closeSheet);
      var ok = btn("حفظ", "main");
      ok.addEventListener("click", function () {
        var v1 = a.input.value, v2 = b.input.value;
        if (v1.length !== 4) { msg.textContent = "الرقم السري أربعة أرقام."; a.input.focus(); return; }
        if (v1 !== v2) { msg.textContent = "الرقمان غير متطابقين."; b.input.value = ""; b.input.focus(); return; }
        state.pin = makeRecord(v1);
        state.fails = 0;
        state.lock = 0;
        save();
        syncOn();
        closeSheet();
        toast("تم تغيير الرقم السري");
      });
      row.appendChild(c);
      row.appendChild(ok);
      box.appendChild(row);
      box.appendChild(p("رقم الاسترداد يبقى صالحًا كما هو.", "kp-note"));
      setTimeout(function () { a.input.focus(); }, 180);
    });
  }
  function openDisable() {
    openSheet("إيقاف وضع الأطفال", function (box) {
      box.appendChild(p("سيعود التطبيق كاملًا كما كان. ويبقى الرقم السري محفوظًا للتفعيل القادم."));
      var row = el("div", "kp-row");
      var c = btn("إلغاء", "ghost");
      c.addEventListener("click", closeSheet);
      var ok = btn("إيقاف وضع الأطفال", "gold");
      ok.addEventListener("click", function () { setOff("تم إيقاف وضع الأطفال"); });
      row.appendChild(c);
      row.appendChild(ok);
      box.appendChild(row);
    });
  }

  /* ------------------------------------------------------ الدخول والحماية */
  function entryFlow() {
    if (state.on) { pinPrompt("exit"); return; }
    if (!state.pin) { openWizard(); return; }
    openSettings();
  }
  function intercept(e) {
    var t = e.target && e.target.closest
      ? e.target.closest('[data-sx="kids"],#sxKidsSw,#sxKidsPinBtn,#kidsOff') : null;
    if (!t) { return; }
    if (t.id === "kidsOff" && !state.on) { return; }
    e.preventDefault();
    e.stopPropagation();
    if (t.id === "sxKidsSw") {
      if (state.on) { pinPrompt("exit"); } else { entryFlow(); }
      return;
    }
    if (t.id === "sxKidsPinBtn") {
      if (state.pin) { pinPrompt("changepin"); } else { openWizard(); }
      return;
    }
    if (t.id === "kidsOff") { pinPrompt("exit"); return; }
    entryFlow();
  }

  /* ترحيل الرقم القديم من حالة التطبيق (كان نصًا صريحًا) إلى تلبيد، ثم محوه */
  function migrate() {
    var legacy = null;
    try { legacy = JSON.parse(localStorage.getItem(LEGACY) || "null"); } catch (e) { }
    if (!legacy) { return; }
    if (!state.pin && legacy.pin && /^[0-9]{4}$/.test(String(legacy.pin))) {
      state.pin = makeRecord(String(legacy.pin));
      state.fails = 0;
      state.lock = 0;
    }
    if (legacy.on && !state.on) { state.on = true; }
    save();
    try { localStorage.setItem(LEGACY, JSON.stringify({ on: !!state.on, pin: "" })); } catch (e) { }
  }

  /* ------------------------------------------------------------- التشغيل */
  var pending = false;
  var lastCss = "";
  function schedule() {
    if (pending) { return; }
    pending = true;
    setTimeout(function () {
      pending = false;
      if (!state.on) { return; }
      renderKids(false);
      applyCats();
    }, 120);
  }
  function boot() {
    injectCss();
    migrate();
    syncOn();
    applyCats();
    document.addEventListener("click", intercept, true);
    document.addEventListener("keydown", kpEsc);
    if (state.on) { showView("kids"); renderKids(true); }
    try {
      new MutationObserver(function () {
        if (!state.on) { return; }
        guard();
        schedule();
      }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class"], childList: true });
    } catch (e) { }
    setInterval(function () {
      var k = sxKids();
      if (k && !!k.on !== !!state.on) {
        k.on = !!state.on;
        k.pin = "";
        try { localStorage.setItem(LEGACY, JSON.stringify({ on: !!state.on, pin: "" })); } catch (e) { }
        try { if (window.SX && SX.kidsApply) { SX.kidsApply(); } } catch (e) { }
      }
      if (state.on) { guard(); renderKids(false); }
    }, 1500);
    setTimeout(function () { applyCats(); if (state.on) { renderKids(true); } }, 900);
    setTimeout(function () { applyCats(); if (state.on) { renderKids(true); } }, 2600);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();


/* ===== tools-plus.js ===== */
/* ============================================================================
   tools-plus.js — إضافة مستقلة لتطبيق «بَصَائِر»  (v1.0.0)

   ملف واحد مكتفٍ بذاته. لا يعدّل أي ملف آخر، ولا يضيف أي طلب شبكة.
   يركّب نفسه على الأدوات الموجودة في الصفحة الحيّة:
     • المسبحة        #view-tasbih   (#sxTap · #sxCount · #sxArc · #sxTasMeta)
     • آخر خمس آيات    #view-last5    (#sxLastList)
     • الختمة الجماعية  #view-khatma   (#q24KhShare · #q24KhMain)
   ويضيف الناقص فيها فقط، ويحفظ ما يضيفه في localStorage.

   التركيب:  <script src="./tools-plus.js" defer></script>
   ============================================================================ */
(function () {
  "use strict";

  var VERSION = "1.0.0";
  if (window.__BASAIR_TOOLS_PLUS__) return;
  window.__BASAIR_TOOLS_PLUS__ = VERSION;

  /* ------------------------------ مفاتيح التخزين ------------------------------ */
  var K_TAS = "qr_x_tasbih";      /* {n,target,total,dhikr} — عدّاد المسبحة */
  var K_LAST = "qr_x_last5";      /* [{s,a,t,x}] — آخر خمس آيات */
  var K_KH = "qr24_kh";           /* حالة الختمة الجماعية */
  var K_ME = "qr24_me";           /* اسمي في الختمة */
  var K_TARGET = "qr_tp_target";  /* هدف مخصص للمسبحة */
  var K_CLEAR = "qr_tp_clear_at"; /* وقت آخر مسح لقائمة الآيات */
  var K_OWNER = "qr_tp_owner";    /* صاحب رابط الختمة */
  var SELF = "__self__";

  /* ------------------------------ أدوات صغيرة ------------------------------ */
  function $(id) { return document.getElementById(id); }
  function q(sel, root) { return (root || document).querySelector(sel); }
  function qa(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }
  function el(tag, cls, text) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    if (text != null) d.textContent = text;
    return d;
  }
  function lsGet(k, dflt) {
    try { var v = localStorage.getItem(k); return v == null ? dflt : v; } catch (e) { return dflt; }
  }
  function lsSet(k, v) {
    try { localStorage.setItem(k, String(v)); return true; } catch (e) { return false; }
  }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function jget(k, dflt) {
    try { var raw = lsGet(k, ""); if (!raw) return dflt; var v = JSON.parse(raw); return v == null ? dflt : v; }
    catch (e) { return dflt; }
  }
  function digits(v) {
    var s = String(v == null ? "" : v).replace(/[^\d]/g, "");
    var n = parseInt(s, 10);
    return isFinite(n) ? n : 0;
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  /* ------------------------------ التنبيه ------------------------------ */
  var toastT = 0;
  function fallbackToast(msg) {
    var box = $("tpToast");
    if (!box) {
      box = el("div", "");
      box.id = "tpToast";
      box.setAttribute("role", "status");
      box.setAttribute("aria-live", "polite");
      (document.body || document.documentElement).appendChild(box);
    }
    box.textContent = msg;
    box.classList.add("on");
    if (toastT) clearTimeout(toastT);
    toastT = setTimeout(function () { box.classList.remove("on"); }, 2400);
  }
  function toast(msg) {
    try { if (window.QR && typeof QR.toast === "function") { QR.toast(msg); return; } } catch (e) {}
    fallbackToast(msg);
  }

  /* ------------------------------ أيقونات SVG ------------------------------ */
  function svg(inner) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + inner + "</svg>";
  }
  var IC_BOOK = svg('<path d="M4 5.6c3-1 6-1 8 .8 2-1.8 5-1.8 8-.8V19c-3-1-6-1-8 .8-2-1.8-5-1.8-8-.8z"/><path d="M12 6.4v13.4"/>');
  var IC_COPY = svg('<rect x="9" y="9" width="11" height="11" rx="2.4"/><path d="M15.4 6.4V5.4A2.4 2.4 0 0 0 13 3H5.4A2.4 2.4 0 0 0 3 5.4V13a2.4 2.4 0 0 0 2.4 2.4h1"/>');
  var IC_SHARE = svg('<circle cx="18" cy="5" r="2.4"/><circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="19" r="2.4"/><path d="M8.2 10.9 15.8 6.2M8.2 13.1l7.6 4.7"/>');

  /* ------------------------------ تنسيق ------------------------------ */
  function injectCss() {
    if ($("tpCss")) return;
    var css = "" +
      /* خط الهوية */
      "#view-tasbih .tp-prog,#view-last5 .tp-item,#view-last5 .tp-clear-row," +
      "#view-khatma .tp-owner,#view-khatma .tp-khrow,#view-khatma .tp-linkbox," +
      "#tpToast,#view-tasbih .tp-panel{font-family:\"ElMessiri\",\"El Messiri\",\"Cairo\",sans-serif}" +

      /* المسبحة: شريط التقدم — ترتيبه قبل دائرة العدّ */
      "#view-tasbih .tp-prog{order:8;margin:8px 2px 2px}" +
      "#view-tasbih .tp-prog .tp-lab{display:flex;align-items:baseline;justify-content:space-between;" +
      "gap:10px;font-size:11.5px;line-height:1.7;margin:0 2px 7px}" +
      "#view-tasbih .tp-prog .tp-lab-p{font-variant-numeric:tabular-nums;font-weight:600}" +
      "#view-tasbih .tp-prog .q24-bar{margin:0}" +
      "#view-tasbih .tp-prog .q24-bar i{transition:width .25s ease}" +
      "@media (prefers-reduced-motion:reduce){#view-tasbih .tp-prog .q24-bar i{transition:none}}" +

      /* المسبحة: لوحة الهدف المخصص */
      "#view-tasbih .tp-panel{order:7;display:none;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px;" +
      "padding:12px;border:1px solid rgba(20,40,72,.16);border-radius:16px;background:rgba(224,176,36,.10)}" +
      "#view-tasbih .tp-panel.on{display:flex}" +
      "#view-tasbih .tp-panel .tp-panel-l{flex:0 0 100%;font-size:12px;font-weight:600;margin-bottom:2px}" +
      "#view-tasbih .tp-panel .tp-in{flex:1 1 110px;min-width:0;margin:0;text-align:center;" +
      "font-variant-numeric:tabular-nums;font-family:inherit}" +
      "#view-tasbih .tp-panel .btn{width:auto;flex:0 0 auto;margin:0;padding:10px 16px;min-height:42px}" +
      "#view-tasbih .tp-panel .tp-in::placeholder{color:rgba(20,40,72,.45);opacity:1}" +
      "#view-tasbih .tp-panel .tp-in::-webkit-outer-spin-button," +
      "#view-tasbih .tp-panel .tp-in::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}" +
      "#view-tasbih .tp-panel .tp-in{-moz-appearance:textfield;appearance:textfield}" +
      "#view-tasbih .tp-chip[aria-pressed=\"true\"]{font-weight:700;box-shadow:inset 0 0 0 1px #E0B024}" +

      /* آخر خمس آيات: كل آية + زر الفتح */
      "#view-last5 .tp-item{display:flex;flex-direction:column;gap:7px}" +
      "#view-last5 .tp-item .sx-l5i{cursor:pointer}" +
      "#view-last5 .tp-open{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;" +
      "padding:7px 12px;min-height:36px;border-radius:99px;border:1px solid rgba(20,40,72,.18);" +
      "background:transparent;color:inherit;font-family:inherit;font-size:11.5px;font-weight:600;" +
      "cursor:pointer;line-height:1}" +
      "#view-last5 .tp-open svg{width:14px;height:14px}" +
      "#view-last5 .tp-open:active{transform:scale(.98)}" +
      "#view-last5 .tp-clear-row{margin-top:12px}" +
      "#view-last5 .tp-clear-row .btn{margin-top:0}" +

      /* الختمة: صاحب الرابط + أزرار الرابط */
      "#view-khatma .tp-owner{margin:2px 0 10px}" +
      "#view-khatma .tp-khrow{display:flex;gap:8px;margin-top:10px}" +
      "#view-khatma .tp-khrow .btn{margin-top:0;display:inline-flex;align-items:center;justify-content:center;gap:7px}" +
      "#view-khatma .tp-khrow .btn svg{width:16px;height:16px;flex:0 0 auto}" +
      "#view-khatma .tp-khrow .btn.tp-half{flex:1 1 0;width:auto;min-width:0}" +
      "#view-khatma .tp-linkbox{margin-top:8px}" +
      "#view-khatma .tp-linkbox input{width:100%;box-sizing:border-box}" +

      /* الوضع الليلي: كل ما أضفناه يبقى مقروءًا (كحلي على كحلي أو كريمي على فاتح ممنوع) */
      "html[data-dark] #view-tasbih .tp-panel,body.mfx-night #view-tasbih .tp-panel{" +
      "background:rgba(224,176,36,.14);border-color:rgba(244,240,232,.18)}" +
      "html[data-dark] #view-tasbih .tp-panel .tp-panel-l,body.mfx-night #view-tasbih .tp-panel .tp-panel-l{color:#F4F0E8}" +
      "html[data-dark] #view-tasbih .tp-panel .tp-in,body.mfx-night #view-tasbih .tp-panel .tp-in{" +
      "background:#FBF6EC;color:#142848;border-color:rgba(20,40,72,.22)}" +
      "html[data-dark] #view-tasbih .tp-panel .btn,body.mfx-night #view-tasbih .tp-panel .btn," +
      "html[data-dark] #view-last5 .tp-clear-row .btn,body.mfx-night #view-last5 .tp-clear-row .btn," +
      "html[data-dark] #view-khatma .tp-khrow .btn,body.mfx-night #view-khatma .tp-khrow .btn{" +
      "background:#1B2F4F;color:#F4F0E8;border-color:rgba(244,240,232,.24)}" +
      "html[data-dark] #view-khatma .tp-khrow .btn.gold,body.mfx-night #view-khatma .tp-khrow .btn.gold{" +
      "background:rgba(224,176,36,.20);color:#F4F0E8;border-color:#E0B024}" +
      "html[data-dark] #view-tasbih .tp-chip,body.mfx-night #view-tasbih .tp-chip{" +
      "background:#1B2F4F;color:#F4F0E8;border-color:rgba(244,240,232,.22)}" +
      "html[data-dark] #view-tasbih .tp-chip[aria-pressed=\"true\"]," +
      "body.mfx-night #view-tasbih .tp-chip[aria-pressed=\"true\"]{" +
      "background:rgba(224,176,36,.24);color:#F4F0E8;border-color:#E0B024;box-shadow:none}" +
      "html[data-dark] #view-tasbih .tp-prog .tp-lab,body.mfx-night #view-tasbih .tp-prog .tp-lab{color:#F4F0E8}" +
      "html[data-dark] #view-last5 .tp-open,body.mfx-night #view-last5 .tp-open{color:#F4F0E8;border-color:rgba(244,240,232,.24)}" +

      /* التنبيه البديل */
      "#tpToast{position:fixed;inset-inline:16px;bottom:calc(env(safe-area-inset-bottom,0px) + 92px);" +
      "z-index:9999;padding:12px 16px;border-radius:14px;background:#142848;color:#F4F0E8;" +
      "font-size:13px;text-align:center;opacity:0;transform:translateY(8px);pointer-events:none;" +
      "transition:opacity .2s,transform .2s}" +
      "#tpToast.on{opacity:1;transform:none}";

    var st = el("style");
    st.id = "tpCss";
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  /* =========================================================================
     ١) المسبحة — هدف مخصص + شريط تقدم
     ========================================================================= */
  var tasWired = false;
  var tasBusy = false;

  function tasObj() {
    try {
      if (window.SX && typeof SX.tasbih === "function") {
        var t = SX.tasbih();
        if (t && typeof t === "object") return t;
      }
    } catch (e) {}
    return null;
  }

  function tasState() {
    var st = jget(K_TAS, {}) || {};
    var t = tasObj();
    var countEl = $("sxCount");
    var n = t ? Number(t.n || 0) : (countEl ? digits(countEl.textContent) : 0);
    var custom = Number(lsGet(K_TARGET, "0")) || 0;
    var their = Number((t ? t.target : st.target) || 0) || 0;
    return {
      n: n,
      total: Number((t ? t.total : st.total) || 0) || 0,
      custom: custom,
      target: custom > 0 ? custom : their
    };
  }

  /* نضع الهدف في حالة التطبيق نفسها (SX.tasbih) ليتبعه القوس والوصف والحفظ */
  function tasSetTarget(v) {
    var t = tasObj();
    if (t) t.target = v;
    var st = jget(K_TAS, {}) || {};
    if (t) { st.n = t.n; st.total = t.total; st.dhikr = t.dhikr; }
    st.target = v;
    try { localStorage.setItem(K_TAS, JSON.stringify(st)); } catch (e) {}
  }

  function tasPaint() {
    if (tasBusy) return;
    tasBusy = true;
    try {
      var bar = $("tpBar"), lab = $("tpLab"), pctEl = $("tpPct"), box = $("tpBarBox");
      if (!bar || !lab) return;
      var d = tasState();
      var pct = d.target > 0 ? clamp((d.n / d.target) * 100, 0, 100) : 0;
      var w = (Math.round(pct * 10) / 10) + "%";
      if (bar.style.width !== w) bar.style.width = w;

      var main, extra;
      if (d.target > 0) {
        main = d.n + " من " + d.target;
        extra = Math.floor(pct) + "%";
      } else {
        main = "بدون هدف";
        extra = "الإجمالي " + d.total;
      }
      if (lab.textContent !== main) lab.textContent = main;
      if (pctEl && pctEl.textContent !== extra) pctEl.textContent = extra;

      if (box) {
        box.setAttribute("aria-valuemin", "0");
        box.setAttribute("aria-valuemax", String(d.target > 0 ? d.target : Math.max(d.n, 1)));
        box.setAttribute("aria-valuenow", String(d.n));
        box.setAttribute("aria-valuetext", d.target > 0
          ? (d.n + " من " + d.target + (d.n >= d.target ? " — تم بلوغ الهدف" : ""))
          : ("بدون هدف محدد، والعدد " + d.n));
      }

      /* لو الهدف مخصص: نزامن القوس والوصف مع الهدف الحقيقي */
      if (d.custom > 0) {
        var arc = $("sxArc");
        if (arc) {
          var off = String(Math.round(295.3 * (1 - clamp(d.n / d.custom, 0, 1)) * 10) / 10);
          if (arc.getAttribute("stroke-dashoffset") !== off) arc.setAttribute("stroke-dashoffset", off);
        }
        var meta = $("sxTasMeta");
        if (meta) {
          var txt = "من " + d.custom + " · إجمالي " + d.total;
          if (meta.textContent !== txt) meta.textContent = txt;
        }
        qa("#view-tasbih .sx-chips .chip[data-t]").forEach(function (c) {
          if (c.classList.contains("sel")) c.classList.remove("sel");
        });
      }

      var chip = $("tpChip");
      if (chip) {
        var on = d.custom > 0;
        var label = on ? ("مخصص · " + d.custom) : "مخصص";
        if (chip.textContent !== label) chip.textContent = label;
        chip.setAttribute("aria-pressed", on ? "true" : "false");
        if (on && !chip.classList.contains("sel")) chip.classList.add("sel");
        if (!on && chip.classList.contains("sel")) chip.classList.remove("sel");
      }
    } finally {
      tasBusy = false;
    }
  }

  function tasApplyTarget(raw) {
    var v = digits(raw);
    if (!(v >= 1 && v <= 99999)) {
      toast("أدخل عددًا صحيحًا بين 1 و99999");
      var inp = $("tpInput");
      if (inp) { inp.focus(); inp.select(); }
      return false;
    }
    if (!lsSet(K_TARGET, v)) { toast("تعذّر حفظ الهدف على هذا الجهاز"); return false; }
    tasSetTarget(v);
    tasClosePanel();
    tasPaint();
    toast("تم ضبط الهدف على " + v);
    return true;
  }

  function tasOpenPanel() {
    var p = $("tpPanel");
    if (!p) return;
    p.classList.add("on");
    var inp = $("tpInput");
    var d = tasState();
    if (inp) {
      if (!inp.value) inp.value = d.custom > 0 ? String(d.custom) : "";
      try { inp.focus(); } catch (e) {}
    }
  }
  function tasClosePanel() {
    var p = $("tpPanel");
    if (p) p.classList.remove("on");
  }

  function tasBuild() {
    var view = $("view-tasbih");
    if (!view || tasWired || $("tpProg")) return;
    var card = q(".card", view);
    var tapwrap = q(".sx-tapwrap", view);
    if (!card || !tapwrap) return;
    /* لازم نلاقي صف أهداف التطبيق قبل أي إضافة، وإلا يبقى ناقص */
    var chipsRow = qa(".sx-chips", view).filter(function (r) { return q(".chip[data-t]", r); })[0];
    if (!chipsRow) return;

    /* ---- شريط التقدم ---- */
    var prog = el("div", "tp-prog");
    prog.id = "tpProg";
    var head = el("div", "tp-lab");
    var lab = el("span", "tp-lab-t");
    lab.id = "tpLab";
    var pctEl = el("span", "tp-lab-p");
    pctEl.id = "tpPct";
    head.appendChild(lab);
    head.appendChild(pctEl);
    var box = el("div", "q24-bar");
    box.id = "tpBarBox";
    box.setAttribute("role", "progressbar");
    box.setAttribute("aria-label", "تقدم العدّاد");
    var fill = el("i");
    fill.id = "tpBar";
    box.appendChild(fill);
    prog.appendChild(head);
    prog.appendChild(box);
    card.insertBefore(prog, tapwrap);

    /* ---- زر الهدف المخصص ---- */
    var chip = el("button", "chip tp-chip", "مخصص");
    chip.id = "tpChip";
    chip.type = "button";
    chip.setAttribute("aria-label", "هدف مخصص");
    chip.setAttribute("aria-pressed", "false");
    chipsRow.appendChild(chip);

    /* ---- لوحة إدخال الهدف ---- */
    var panel = el("div", "tp-panel");
    panel.id = "tpPanel";
    var pl = el("label", "tp-panel-l", "هدف مخصص");
    pl.setAttribute("for", "tpInput");
    var inp = el("input", "q24-in tp-in");
    inp.id = "tpInput";
    inp.type = "number";
    inp.setAttribute("inputmode", "numeric");
    inp.min = "1";
    inp.max = "99999";
    inp.step = "1";
    inp.setAttribute("placeholder", "مثال: 500");
    inp.setAttribute("aria-label", "عدد مرات الهدف المخصص");
    var ok = el("button", "btn", "تطبيق");
    ok.type = "button";
    var cancel = el("button", "btn", "إلغاء");
    cancel.type = "button";
    cancel.setAttribute("aria-label", "إلغاء الهدف المخصص");
    panel.appendChild(pl);
    panel.appendChild(inp);
    panel.appendChild(ok);
    panel.appendChild(cancel);
    card.insertBefore(panel, chipsRow.nextSibling);

    /* ---- الربط ---- */
    chip.addEventListener("click", function () {
      var p = $("tpPanel");
      if (p && p.classList.contains("on")) tasClosePanel(); else tasOpenPanel();
    });
    ok.addEventListener("click", function () { tasApplyTarget($("tpInput") ? $("tpInput").value : ""); });
    cancel.addEventListener("click", function () {
      tasClosePanel();
      if ($("tpChip")) { try { $("tpChip").focus(); } catch (e) {} }
    });
    inp.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); tasApplyTarget(inp.value); }
      if (e.key === "Escape") { e.preventDefault(); tasClosePanel(); }
    });

    /* اختيار هدف جاهز أو ذكر آخر يلغي الهدف المخصص */
    [chipsRow, $("sxDhikrChips")].forEach(function (row) {
      if (!row) return;
      row.addEventListener("click", function (e) {
        var t = e.target && e.target.closest ? e.target.closest(".chip") : null;
        if (!t || t.id === "tpChip") return;   /* زر الهدف المخصص له شغله */
        lsDel(K_TARGET);
        tasClosePanel();
        setTimeout(tasPaint, 0);
        setTimeout(tasPaint, 120);
      });
    });

    /* هدف مخصص محفوظ من زيارة سابقة: نضعه في حالة التطبيق قبل أول رسم */
    var savedTarget = Number(lsGet(K_TARGET, "0")) || 0;
    if (savedTarget > 0) tasSetTarget(savedTarget);

    tasWired = true;
    tasPaint();

    /* ---- متابعة أي تغيير في العدّاد أو الوصف ---- */
    var mo = new MutationObserver(function () { tasPaint(); });
    mo.observe(view, { childList: true, subtree: true, characterData: true });
  }

  /* =========================================================================
     ٢) آخر خمس آيات — مسح الكل + فتح في المصحف
     ========================================================================= */
  var lastWired = false;
  var lastBusy = false;
  var namesTimer = 0;
  var namesTries = 0;
  var clearArmed = 0;
  var clearTimer = 0;

  function lastArr() {
    try {
      if (window.SX && typeof SX.last === "function") {
        var l = SX.last();
        if (Array.isArray(l)) return l;
      }
    } catch (e) {}
    var arr = jget(K_LAST, []);
    return Array.isArray(arr) ? arr : [];
  }

  function lastItems() {
    var arr = lastArr();
    var cleared = Number(lsGet(K_CLEAR, "0")) || 0;
    var out = [];
    for (var i = 0; i < arr.length && out.length < 5; i++) {
      var x = arr[i];
      if (!x || !x.s) continue;
      if (Number(x.t || 0) <= cleared) continue;
      out.push(x);
    }
    return out;
  }

  var namesPending = 0;
  function surahName(n) {
    var num = Number(n) || 0;
    try {
      if (window.QR && typeof QR.surahName === "function") {
        var nm = QR.surahName(num);
        if (nm && String(nm) !== ("سورة " + num)) return String(nm);
        if (nm) namesPending = 1;              /* أسماء السور لم تُحمَّل بعد */
      }
    } catch (e) {}
    return "سورة " + num;
  }

  function agoText(ts) {
    var d = Math.max(0, Date.now() - Number(ts || 0));
    var mn = Math.floor(d / 60000);
    if (mn < 1) return "الآن";
    if (mn < 60) return "من " + mn + " د";
    var h = Math.floor(mn / 60);
    if (h < 24) return "من " + h + " س";
    return "من " + Math.floor(h / 24) + " ي";
  }

  function openInMushaf(s, a) {
    var surah = Number(s) || 0, ayah = Number(a) || 1;
    if (!surah) { toast("تعذّر فتح الآية"); return; }
    try {
      if (window.QR && typeof QR.openSurah === "function") { QR.openSurah(surah, ayah); return; }
    } catch (e) {}
    try {
      if (window.QR && typeof QR.showView === "function") { QR.showView("quran"); return; }
    } catch (e) {}
    toast("تعذّر فتح الآية");
  }

  function lastRender(force) {
    if (lastBusy) return;
    var host = $("sxLastList");
    if (!host) return;
    var items = lastItems();
    var sig = items.map(function (x) { return x.s + ":" + x.a + ":" + x.t; }).join("|");
    /* نتأكد أن الرسم الحالي هو رسمنا، لا رسم التطبيق الذي عاد بعده */
    var mine = host.getAttribute("data-tp") === "1" &&
      (items.length ? !!q(".tp-item", host) : !!q(".sx-empty", host));
    if (!force && mine && host.getAttribute("data-tp-sig") === sig) {
      lastClearButton(items.length);
      return;
    }
    lastBusy = true;
    try {
      host.innerHTML = "";
      if (!items.length) {
        host.appendChild(el("div", "sx-empty", "لا توجد آيات محفوظة الآن. تُسجَّل هنا أول آية تفتحها في المصحف."));
      } else {
        items.forEach(function (x, i) {
          var ay = Number(x.a) || 1;
          var nmText = surahName(x.s) + " · آية " + ay;
          var wrap = el("div", "tp-item");
          var row = el("div", "sx-l5i");
          var numEl = el("span", "num", String(i + 1));
          var mid = el("span", "m");
          mid.appendChild(el("span", "nm", nmText));
          if (x.x) mid.appendChild(el("span", "tx", String(x.x)));
          var tm = el("span", "tm", agoText(x.t));
          row.appendChild(numEl);
          row.appendChild(mid);
          row.appendChild(tm);
          row.addEventListener("click", function () { openInMushaf(x.s, ay); });

          var open = el("button", "tp-open");
          open.type = "button";
          open.innerHTML = IC_BOOK + "<span>فتح في المصحف</span>";
          open.setAttribute("aria-label", "فتح " + surahName(x.s) + " الآية " + ay + " في المصحف");
          open.addEventListener("click", function () { openInMushaf(x.s, ay); });

          wrap.appendChild(row);
          wrap.appendChild(open);
          host.appendChild(wrap);
        });
      }
      host.setAttribute("data-tp", "1");
      host.setAttribute("data-tp-sig", sig);
      if (namesPending && namesTries < 4) {
        namesPending = 0;
        namesTries++;
        clearTimeout(namesTimer);
        namesTimer = setTimeout(function () { lastRender(true); }, 2000);
      }
    } finally {
      lastBusy = false;
    }
    lastClearButton(items.length);
  }

  function lastClearButton(count) {
    var row = $("tpClearRow");
    if (!row) return;
    row.style.display = count > 0 ? "block" : "none";
    if (count === 0) lastDisarm();
  }

  function lastDisarm() {
    clearArmed = 0;
    if (clearTimer) { clearTimeout(clearTimer); clearTimer = 0; }
    var b = $("tpClear");
    if (b) {
      b.textContent = "مسح الكل";
      b.setAttribute("aria-label", "مسح كل الآيات المحفوظة");
    }
  }

  function lastClear() {
    var now = Date.now();
    lsSet(K_CLEAR, now);
    try {
      if (window.SX && typeof SX.last === "function") {
        var l = SX.last();
        if (Array.isArray(l)) l.length = 0;
      }
    } catch (e) {}
    try { localStorage.setItem(K_LAST, "[]"); } catch (e) {}
    lastDisarm();
    lastRender(true);
    toast("تم مسح القائمة");
  }

  function lastBuild() {
    var view = $("view-last5");
    if (!view || lastWired) return;
    var host = $("sxLastList");
    if (!host) return;

    var row = el("div", "tp-clear-row");
    row.id = "tpClearRow";
    row.style.display = "none";
    var btn = el("button", "btn", "مسح الكل");
    btn.id = "tpClear";
    btn.type = "button";
    btn.setAttribute("aria-label", "مسح كل الآيات المحفوظة");
    row.appendChild(btn);

    var note = q(".noterow", view);
    if (note && note.parentNode) note.parentNode.insertBefore(row, note);
    else host.parentNode.appendChild(row);

    btn.addEventListener("click", function () {
      if (clearArmed && Date.now() - clearArmed < 6000) { lastClear(); return; }
      clearArmed = Date.now();
      btn.textContent = "تأكيد المسح";
      btn.setAttribute("aria-label", "تأكيد مسح كل الآيات المحفوظة");
      toast("اضغط مرة أخرى لتأكيد المسح");
      if (clearTimer) clearTimeout(clearTimer);
      clearTimer = setTimeout(lastDisarm, 6000);
    });

    lastWired = true;
    lastRender(true);

    var mo = new MutationObserver(function () { lastRender(false); });
    mo.observe(host, { childList: true, subtree: true });
  }

  /* =========================================================================
     ٣) الختمة الجماعية — نسخ الرابط + مشاركة + صاحب الرابط
     ========================================================================= */
  var khWired = false;
  var khOriginalShare = null;

  function cleanName(v) {
    return String(v == null ? "" : v)
      .replace(/[-\u0000-\u001f<>]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 22);
  }
  function myName() {
    var v = jget(K_ME, "");
    return typeof v === "string" ? cleanName(v) : cleanName(v && v.name);
  }
  function khState() {
    var s = jget(K_KH, null);
    if (!s || typeof s !== "object" || !s.juz || typeof s.juz !== "object") return null;
    return s;
  }
  function b64e(str) {
    var bytes = new TextEncoder().encode(str), bin = "", i;
    for (i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function khPack(s) {
    var out = { v: 1, i: s.id, n: s.name, a: s.at, j: {} };
    Object.keys(s.juz || {}).forEach(function (k) {
      var p = s.juz[k];
      if (!p || !p.n) return;
      out.j[k] = [p.n, p.s || "", p.d || ""];
    });
    return b64e(JSON.stringify(out));
  }
  function ownerStored() { return cleanName(lsGet(K_OWNER, "")); }
  function ownerIsSelf() { return lsGet(K_OWNER, "") === SELF; }
  function ownerNameForLink() {
    if (ownerIsSelf()) return myName();
    var v = ownerStored();
    return v && v !== SELF ? v : "";
  }
  function khLink() {
    var s = khState();
    if (!s) return "";
    var base = location.origin + location.pathname + "#khatma=" + khPack(s);
    var own = ownerNameForLink();
    return own ? base + "&ow=" + encodeURIComponent(own) : base;
  }

  function copyText(text, okMsg, failMsg) {
    function done() { toast(okMsg); }
    function fallback() {
      var ta = el("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "readonly");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      if (ok) { done(); return; }
      showLinkBox(text, failMsg);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
      fallback();
    }
  }

  function showLinkBox(text, msg) {
    var view = $("view-khatma");
    if (!view) return;
    var box = $("tpLinkBox");
    if (!box) {
      box = el("div", "tp-linkbox");
      box.id = "tpLinkBox";
      var inp = el("input", "q24-in");
      inp.id = "tpLinkIn";
      inp.type = "text";
      inp.setAttribute("readonly", "readonly");
      inp.setAttribute("aria-label", "رابط الختمة");
      box.appendChild(inp);
      var row = $("tpKhRow");
      if (row && row.parentNode) row.parentNode.insertBefore(box, row.nextSibling);
      else view.appendChild(box);
    }
    var input = $("tpLinkIn");
    if (input) {
      input.value = text;
      try { input.focus(); input.select(); } catch (e) {}
    }
    toast(msg || "تعذّر النسخ — الرابط ظاهر أدناه ويمكن تحديده");
  }

  function khCopy() {
    var link = khLink();
    if (!link) {
      if (khOriginalShare) { khOriginalShare.click(); return; }
      toast("لا توجد ختمة على هذا الجهاز بعد");
      return;
    }
    copyText(link, "تم نسخ رابط الختمة", "تعذّر النسخ — الرابط ظاهر أدناه ويمكن تحديده");
  }

  function khShare() {
    var link = khLink();
    if (!link) {
      if (khOriginalShare) { khOriginalShare.click(); return; }
      toast("لا توجد ختمة على هذا الجهاز بعد");
      return;
    }
    var s = khState();
    var title = (s && s.name) ? String(s.name) : "ختمة جماعية";
    if (navigator.share) {
      try {
        navigator.share({ title: title, text: title + " — ختمة جماعية", url: link })
          .then(function () { toast("تم فتح المشاركة"); })
          .catch(function (err) {
            if (err && err.name === "AbortError") return;
            copyText(link, "تم نسخ رابط الختمة", "تعذّر النسخ — الرابط ظاهر أدناه ويمكن تحديده");
          });
        return;
      } catch (e) {}
    }
    copyText(link, "المشاركة غير متاحة على هذا الجهاز — نُسخ الرابط",
      "تعذّر النسخ — الرابط ظاهر أدناه ويمكن تحديده");
  }

  function khPaintOwner() {
    var line = $("tpOwner");
    if (!line) return;
    var txt = "";
    if (khState()) {
      if (ownerIsSelf()) {
        txt = "صاحب الرابط: أنت";
      } else {
        var nm = ownerStored();
        if (nm && nm !== SELF) txt = "صاحب الرابط: " + nm;
      }
    }
    if (line.textContent !== txt) line.textContent = txt;
    var want = txt ? "block" : "none";
    if (line.style.display !== want) line.style.display = want;
  }

  function khBuild() {
    var view = $("view-khatma");
    if (!view || khWired) return;
    var main = $("q24KhMain");
    if (!main) return;
    var card = q(".card", main);
    if (!card) return;

    /* ---- سطر صاحب الرابط ---- */
    var line = el("div", "smeta tp-owner");
    line.id = "tpOwner";
    line.style.display = "none";
    var shead = q(".shead", card);
    if (shead && shead.nextSibling) card.insertBefore(line, shead.nextSibling);
    else if (shead) card.appendChild(line);
    else card.insertBefore(line, card.firstChild);

    /* ---- أزرار الرابط ---- */
    var row = el("div", "tp-khrow");
    row.id = "tpKhRow";
    var copyBtn = el("button", "btn gold tp-half");
    copyBtn.id = "tpKhCopy";
    copyBtn.type = "button";
    copyBtn.innerHTML = IC_COPY + "<span>نسخ الرابط</span>";
    copyBtn.setAttribute("aria-label", "نسخ رابط الختمة");
    var shareBtn = el("button", "btn tp-half");
    shareBtn.id = "tpKhShare2";
    shareBtn.type = "button";
    shareBtn.innerHTML = IC_SHARE + "<span>مشاركة</span>";
    shareBtn.setAttribute("aria-label", "مشاركة رابط الختمة");
    row.appendChild(copyBtn);
    row.appendChild(shareBtn);

    var orig = $("q24KhShare");
    if (orig && orig.parentNode) {
      khOriginalShare = orig;
      orig.parentNode.insertBefore(row, orig);
      /* الزر الأصلي «أرسل رابط الدعوة» يعمل نفس عمل «مشاركة»، فنخفيه بدل تكراره */
      orig.style.display = "none";
      orig.setAttribute("aria-hidden", "true");
      orig.setAttribute("tabindex", "-1");
    } else {
      card.appendChild(row);
    }

    copyBtn.addEventListener("click", khCopy);
    shareBtn.addEventListener("click", khShare);

    /* ---- متابعة صاحب الرابط ---- */
    var newBtn = $("q24KhNew");
    if (newBtn) newBtn.addEventListener("click", function () {
      lsSet(K_OWNER, SELF);
      setTimeout(khPaintOwner, 0);
      setTimeout(khPaintOwner, 200);
    });
    var resetBtn = $("q24KhReset");
    if (resetBtn) resetBtn.addEventListener("click", function () {
      lsDel(K_OWNER);
      setTimeout(khPaintOwner, 0);
      setTimeout(khPaintOwner, 200);
    });

    /* ---- رابط يُلصق في «لديك رابط من صديقك؟» ---- */
    var impIn = $("q24KhImpIn");
    if (impIn) impIn.addEventListener("input", function () {
      var nm = ownerFromText(impIn.value);
      if (nm) { lsSet(K_OWNER, nm); setTimeout(khPaintOwner, 0); }
    });
    var impGo = $("q24KhImpGo");
    if (impGo) impGo.addEventListener("click", function () {
      setTimeout(function () { khPaintOwner(); khRefreshBox(); }, 60);
    });

    khWired = true;
    khPaintOwner();

    var mo = new MutationObserver(function () { khPaintOwner(); });
    mo.observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ["style"] });
  }

  function khRefreshBox() {
    var box = $("tpLinkBox");
    if (box && !khState()) box.style.display = "none";
  }

  function ownerFromText(text) {
    var m = String(text || "").match(/[#&?]ow=([^&\s]+)/);
    if (!m) return "";
    var v = m[1];
    try { v = decodeURIComponent(v); } catch (e) {}
    return cleanName(v.replace(/\+/g, " "));
  }

  /* ------------------------------ التشغيل ------------------------------ */
  var HASH_AT_LOAD = String(location.hash || "");
  var OWN_FROM_URL = ownerFromText(HASH_AT_LOAD);

  var ownerAdopted = false;
  function adoptUrlOwner() {
    if (ownerAdopted || !OWN_FROM_URL) return;
    if (!khState()) return;              /* الرابط لم يُفتح كختمة — لا نكتب شيئًا */
    ownerAdopted = true;
    if (lsGet(K_OWNER, "") === OWN_FROM_URL) return;
    lsSet(K_OWNER, OWN_FROM_URL);
    khPaintOwner();
  }

  var scanning = false;
  function scan() {
    if (scanning) return;
    scanning = true;
    try {
      try { tasBuild(); } catch (e) {}
      try { lastBuild(); } catch (e) {}
      try { khBuild(); } catch (e) {}
      try { adoptUrlOwner(); } catch (e) {}
    } finally {
      scanning = false;
    }
  }

  var queue = false;
  function queueScan() {
    if (queue) return;
    queue = true;
    setTimeout(function () { queue = false; scan(); }, 120);
  }

  function boot() {
    injectCss();
    scan();
    try {
      var mo = new MutationObserver(queueScan);
      mo.observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
    window.addEventListener("hashchange", function () {
      var nm = ownerFromText(location.hash);
      if (nm) { OWN_FROM_URL = nm; ownerAdopted = false; adoptUrlOwner(); }
      khPaintOwner();
    });
    window.addEventListener("storage", function (e) {
      if (!e || !e.key) return;
      if (e.key === K_TARGET || e.key === K_TAS) { try { tasPaint(); } catch (x) {} }
      if (e.key === K_LAST || e.key === K_CLEAR) { try { lastRender(true); } catch (x) {} }
      if (e.key === K_KH || e.key === K_OWNER) { try { khPaintOwner(); } catch (x) {} }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();


/* ===== qibla-plus.js ===== */
/* ============================================================================
   qibla-plus.js — إضافة مستقلة لشاشة القبلة في تطبيق «بَصَائِر»
   ----------------------------------------------------------------------------
   ملف واحد مكتفٍ بذاته، ولا يعدّل أي ملف آخر. يتركّب بسطر واحد قبل </body>:
       <script src="./qibla-plus.js?v=1" defer></script>

   ما يضيفه داخل بطاقة القبلة (view-qibla):
   • «تشغيل الكاميرا»: يفتح الكاميرا الخلفية (facingMode environment) خلف واجهة
     قبلبة شفافة، وفيها وردة بوصلة تدور مع الجهاز وسهم يشير إلى القبلة.
   • «معايرة»: تشرح للمستخدم تحريك الهاتف على شكل رقم 8، ثم قياس دورة كاملة،
     وتُحفظ درجة التصحيح في localStorage (المفتاح qp_cal_v1) وتُطبَّق على القراءة.
   • «الدرجة»: قراءة رقمية حيّة لاتجاه الهاتف واتجاه القبلة والفرق بينهما.
   • عند رفض الكاميرا أو غيابها أو انشغالها: رسالة عربية واضحة، وتظل البوصلة
     العادية في البطاقة تعمل كما هي. لا تُفتح شاشة فارغة في أي حال.

   المصادر الحيّة التي يقرأها من الصفحة (موجودة فعلًا في التطبيق):
   #view-qibla  #compassBtn  #qiblaDeg  #qiblaFrom  (ومعه اختياريًا QR.state()).

   ملاحظة توافق: بعض نسخ التطبيق الأقدم تحمّل p28-qibla-ar.js الذي يضيف مدخل
   كاميرا آخر. هذه الوحدة تخفي مدخله (p28Open / p28Wrap) إن وُجد حتى لا يظهر
   مدخلان للكاميرا في الشاشة نفسها؛ وإن لم يكن محمّلًا تعمل الوحدة وحدها بلا تغيير.
   ============================================================================ */
(function () {
  "use strict";

  if (window.__QIBLA_PLUS__) return;
  window.__QIBLA_PLUS__ = true;

  /* ---------------- ثوابت الهوية ---------------- */
  var GOLD = "#E0B024";
  var CREAM = "#F4F0E8";
  var KAABA = { lat: 21.4225, lon: 39.8262 };
  var LS_KEY = "qp_cal_v1";
  var ALIGN_DEG = 3;
  var SMOOTH = 0.25;
  var CAL_MAX_OFFSET = 25;

  /* مدن التطبيق — نسخة محلية تُستخدم فقط إن تعذّرت قراءة الرقم من الشاشة */
  var CITIES = {
    benisuef: { name: "بني سويف", lat: 29.0661, lon: 31.0994 },
    cairo: { name: "القاهرة", lat: 30.0444, lon: 31.2357 },
    giza: { name: "الجيزة", lat: 30.0131, lon: 31.2089 },
    alex: { name: "الإسكندرية", lat: 31.2001, lon: 29.9187 },
    mansoura: { name: "المنصورة", lat: 31.0409, lon: 31.3785 },
    tanta: { name: "طنطا", lat: 30.7865, lon: 31.0004 },
    minya: { name: "المنيا", lat: 28.1099, lon: 30.7503 },
    assiut: { name: "أسيوط", lat: 27.1809, lon: 31.1837 },
    sohag: { name: "سوهاج", lat: 26.5591, lon: 31.6957 },
    luxor: { name: "الأقصر", lat: 25.6872, lon: 32.6396 },
    aswan: { name: "أسوان", lat: 24.0889, lon: 32.8998 },
    kuwait: { name: "الكويت", lat: 29.3759, lon: 47.9774 },
    riyadh: { name: "الرياض", lat: 24.7136, lon: 46.6753 },
    jeddah: { name: "جدة", lat: 21.4858, lon: 39.1925 },
    makkah: { name: "مكة المكرمة", lat: 21.4225, lon: 39.8262 },
    madinah: { name: "المدينة المنورة", lat: 24.5247, lon: 39.5692 },
    dubai: { name: "دبي", lat: 25.2048, lon: 55.2708 },
    doha: { name: "الدوحة", lat: 25.2854, lon: 51.531 }
  };

  /* ---------------- أنماط الوحدة ---------------- */
  var CSS = [
    '.qp-panel{margin-top:12px;font-family:"ElMessiri","Segoe UI",Tahoma,sans-serif;color:#142848}',
    '.qp-row{display:flex;gap:8px;align-items:stretch}',
    '.qp-row #qpCam{flex:1.45 1 0}',
    '.qp-row #qpCam span{white-space:nowrap}',
    '.qp-btn{flex:1 1 0;min-width:0;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 8px;border-radius:13px;border:1px solid rgba(20,40,72,.26);background:transparent;color:#142848;font:inherit;font-size:12.5px;font-weight:700;line-height:1.2;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.qp-btn svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:0 0 auto}',
    '.qp-btn.qp-gold{background:#E0B024;border-color:#E0B024;color:#142848}',
    '.qp-btn.qp-on{background:#142848;border-color:#142848;color:#F4F0E8}',
    '.qp-btn:active{transform:translateY(1px)}',
    '.qp-btn:focus-visible{outline:2px solid #E0B024;outline-offset:2px}',
    '.qp-status{margin-top:9px;font-size:11.5px;line-height:1.85;color:rgba(20,40,72,.76)}',
    '.qp-deg{margin-top:10px;border:1px solid rgba(20,40,72,.16);border-radius:14px;padding:10px 10px 8px}',
    '.qp-deg[hidden]{display:none}',
    '.qp-cells{display:flex;gap:8px}',
    '.qp-cell{flex:1 1 0;text-align:center;min-width:0}',
    '.qp-cell span{display:block;font-size:11px;line-height:1.6;color:rgba(20,40,72,.68)}',
    '.qp-cell b{display:block;margin-top:2px;font-size:17px;font-weight:700;color:#142848}',
    '.qp-hint{margin-top:8px;font-size:11.5px;line-height:1.8;color:rgba(20,40,72,.76);text-align:center}',
    '.qp-hint.qp-ok{color:#142848;font-weight:700}',
    'html[data-dark] .qp-panel{color:#F4F0E8}',
    'html[data-dark] .qp-btn{border-color:rgba(244,240,232,.34);color:#F4F0E8}',
    'html[data-dark] .qp-btn.qp-gold{background:#E0B024;border-color:#E0B024;color:#142848}',
    'html[data-dark] .qp-btn.qp-on{background:#F4F0E8;border-color:#F4F0E8;color:#142848}',
    'html[data-dark] .qp-status,html[data-dark] .qp-hint{color:rgba(244,240,232,.76)}',
    'html[data-dark] .qp-hint.qp-ok{color:#E0B024}',
    'html[data-dark] .qp-deg{border-color:rgba(224,176,36,.32);background:rgba(244,240,232,.05)}',
    'html[data-dark] .qp-cell span{color:rgba(244,240,232,.7)}',
    'html[data-dark] .qp-cell b{color:#F4F0E8}',
    '.qp-ov{position:fixed;inset:0;z-index:9000;display:none;background:#142848;color:#F4F0E8;font-family:"ElMessiri","Segoe UI",Tahoma,sans-serif;overflow:hidden}',
    '.qp-ov.show{display:block}',
    '.qp-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#142848;display:block}',
    '.qp-scrim{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(20,40,72,.86) 0%,rgba(20,40,72,.14) 24%,rgba(20,40,72,.18) 58%,rgba(20,40,72,.92) 100%)}',
    '.qp-top{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 16px 0}',
    '.qp-title{font-size:14px;font-weight:700;color:#F4F0E8}',
    '.qp-x{width:38px;height:38px;flex:0 0 auto;border-radius:50%;border:1px solid rgba(244,240,232,.42);background:rgba(20,40,72,.52);color:#F4F0E8;display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.qp-x svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round}',
    '.qp-x:active{transform:translateY(1px)}',
    '.qp-ar{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none}',
    '.qp-rose,.qp-aim{position:absolute;width:min(76vw,308px);height:min(76vw,308px)}',
    '.qp-rose svg,.qp-aim svg{width:100%;height:100%;display:block}',
    '.qp-aim{will-change:transform}',
    '.qp-reticle{position:absolute;width:46px;height:46px;border-radius:50%;border:1px solid rgba(244,240,232,.62);display:flex;align-items:center;justify-content:center}',
    '.qp-reticle span{width:5px;height:5px;border-radius:50%;background:#E0B024;display:block}',
    '.qp-ov.qp-aligned .qp-reticle{border-color:#E0B024;box-shadow:0 0 0 6px rgba(224,176,36,.22)}',
    '.qp-bottom{position:absolute;left:0;right:0;bottom:0;padding:14px 16px calc(16px + env(safe-area-inset-bottom))}',
    '.qp-ov-alert{text-align:center;font-size:13.5px;font-weight:700;line-height:1.7;color:#F4F0E8;min-height:22px}',
    '.qp-ov-alert.qp-ok{color:#E0B024}',
    '.qp-cells-ov{margin-top:10px;padding:10px 8px;border-radius:14px;background:rgba(20,40,72,.58);border:1px solid rgba(244,240,232,.18)}',
    '.qp-cells-ov .qp-cell span{color:rgba(244,240,232,.74)}',
    '.qp-cells-ov .qp-cell b{color:#F4F0E8}',
    '.qp-ov-actions{display:flex;gap:8px;margin-top:12px}',
    '.qp-ov .qp-btn,.qp-cal .qp-btn{border-color:rgba(244,240,232,.42);color:#F4F0E8}',
    '.qp-ov .qp-btn.qp-gold,.qp-cal .qp-btn.qp-gold{background:#E0B024;border-color:#E0B024;color:#142848}',
    '.qp-cal{position:fixed;inset:0;z-index:9100;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(20,40,72,.74);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);font-family:"ElMessiri","Segoe UI",Tahoma,sans-serif}',
    '.qp-cal.show{display:flex}',
    '.qp-cal-box{width:100%;max-width:430px;background:#142848;color:#F4F0E8;border:1px solid rgba(224,176,36,.5);border-radius:20px;padding:16px}',
    '.qp-cal-top{display:flex;align-items:center;justify-content:space-between;gap:10px}',
    '.qp-cal-title{font-size:15px;font-weight:700}',
    '.qp-cal-p{margin:10px 0 0;font-size:12.5px;line-height:1.95;color:rgba(244,240,232,.86)}',
    '.qp-fig8{width:190px;margin:12px auto 4px}',
    '.qp-fig8 svg{width:100%;height:auto;display:block}',
    '.qp-fig8-path{animation:qpDash 2.4s linear infinite}',
    '@keyframes qpDash{to{stroke-dashoffset:-48}}',
    '.qp-fig8-dot{animation:qpDot 2.8s ease-in-out infinite}',
    '@keyframes qpDot{0%{transform:translate(0,0)}25%{transform:translate(24px,0)}50%{transform:translate(0,0)}75%{transform:translate(-24px,0)}100%{transform:translate(0,0)}}',
    '.qp-cal-bar{height:6px;border-radius:99px;background:rgba(244,240,232,.2);overflow:hidden;margin:12px 0 9px}',
    '.qp-cal-bar span{display:block;height:100%;width:0;background:#E0B024;border-radius:99px;transition:width .18s linear}',
    '.qp-cal-msg{font-size:12px;line-height:1.9;color:rgba(244,240,232,.86);min-height:36px}',
    '.qp-cal-actions{display:flex;gap:8px;margin-top:12px}',
    '.qp-cal-clear{display:block;width:100%;margin-top:10px;padding:6px 0;background:none;border:0;color:rgba(244,240,232,.74);font:inherit;font-size:11.5px;text-decoration:underline;text-underline-offset:3px;cursor:pointer}',
    '.qp-cal-clear[hidden]{display:none}',
    'html.qp-on .p28-entry{display:none!important}',
    'html.qp-on #p28Wrap{display:none!important}',
    'html.qp-lock,html.qp-lock body{overflow:hidden}',
    '@media (prefers-reduced-motion:reduce){.qp-fig8-path,.qp-fig8-dot{animation:none}.qp-cal-bar span{transition:none}}'
  ].join("\n");

  function injectCss() {
    if (document.getElementById("qp-css")) return;
    var s = document.createElement("style");
    s.id = "qp-css";
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ---------------- أدوات صغيرة ---------------- */
  function $(id) { return document.getElementById(id); }
  function isNum(v) { return typeof v === "number" && isFinite(v); }
  function norm(d) { d = Number(d) % 360; return d < 0 ? d + 360 : d; }
  function short(a, b) { return ((b - a + 540) % 360) - 180; }
  function degTxt(v) { return Math.round(norm(v)) + "°"; }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  /* أرقام عربية-هندية إلى لاتينية، لأن أرقام التطبيق قد تُعرض بالشكلين */
  function toLatin(s) {
    return String(s == null ? "" : s)
      .replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); });
  }

  function bearingTo(lat1, lon1, lat2, lon2) {
    var R = Math.PI / 180, D = 180 / Math.PI;
    var dLon = (lon2 - lon1) * R;
    var y = Math.sin(dLon) * Math.cos(lat2 * R);
    var x = Math.cos(lat1 * R) * Math.sin(lat2 * R) - Math.sin(lat1 * R) * Math.cos(lat2 * R) * Math.cos(dLon);
    return norm(Math.atan2(y, x) * D);
  }

  function darkMode() {
    var html = document.documentElement;
    if (html.hasAttribute("data-dark")) return true;
    var t = (html.getAttribute("data-theme") || "").toLowerCase();
    if (t === "navy" || t === "green") return true;
    return false;
  }

  /* ---------------- الحالة ---------------- */
  var st = {
    booted: false,
    wired: false,
    built: false,
    card: null,
    bearing: null,
    raw: null,
    heading: null,
    hasHeading: false,
    listen: false,
    denied: false,
    unsupported: false,
    headingTimer: 0,
    camOpen: false,
    camBusy: false,
    camTimer: 0,
    stream: null,
    degOpen: false,
    calOpen: false,
    calRun: false,
    calAcc: 0,
    calStart: null,
    calPrev: null,
    calTimer: 0,
    offset: 0,
    dirty: false,
    raf: 0
  };

  /* ---------------- التصحيح المحفوظ ---------------- */
  function loadOffset() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (!raw) return;
      var o = JSON.parse(raw);
      if (o && isNum(o.offset)) st.offset = clamp(Number(o.offset), -CAL_MAX_OFFSET, CAL_MAX_OFFSET);
    } catch (e) { /* تخزين غير متاح؟ نكمل بلا تصحيح */ }
  }
  function saveOffset(v) {
    try {
      if (v === null) localStorage.removeItem(LS_KEY);
      else localStorage.setItem(LS_KEY, JSON.stringify({ offset: Math.round(v * 10) / 10, at: Date.now() }));
    } catch (e) { /* الوضع الخاص قد يمنع الحفظ؛ التصحيح يظل في الذاكرة */ }
  }

  /* ---------------- اتجاه القبلة ---------------- */
  function cityFromApp() {
    var id = null;
    try {
      if (window.QR && typeof window.QR.state === "function") {
        var s = window.QR.state();
        if (s && s.S && s.S.settings && s.S.settings.city) id = s.S.settings.city;
      }
    } catch (e) { /* جسر التطبيق غير متاح */ }
    if (id && CITIES[id]) return CITIES[id];
    var shown = ($("qiblaFrom") && $("qiblaFrom").textContent || "").replace(/[—\s]+/g, " ").trim();
    if (shown) {
      for (var k in CITIES) {
        if (Object.prototype.hasOwnProperty.call(CITIES, k) && CITIES[k].name === shown) return CITIES[k];
      }
    }
    return CITIES.benisuef;
  }

  function readBearing() {
    var el = $("qiblaDeg");
    if (el) {
      var n = parseFloat(toLatin(el.textContent).replace(/[^0-9.]/g, ""));
      if (isFinite(n)) { st.bearing = norm(n); return st.bearing; }
    }
    var c = cityFromApp();
    st.bearing = bearingTo(c.lat, c.lon, KAABA.lat, KAABA.lon);
    return st.bearing;
  }

  /* ---------------- قراءة البوصلة ---------------- */
  function screenAngle() {
    var a = 0;
    try {
      if (window.screen && window.screen.orientation && isNum(window.screen.orientation.angle)) a = window.screen.orientation.angle;
      else if (isNum(window.orientation)) a = window.orientation;
    } catch (e) { a = 0; }
    return norm(a) % 360;
  }

  function readHeading(e) {
    if (!e) return null;
    if (isNum(e.webkitCompassHeading)) return norm(e.webkitCompassHeading);
    if (e.absolute === true && isNum(e.alpha)) return norm(360 - e.alpha + screenAngle());
    return null;
  }

  function onOrientation(e) {
    var h = readHeading(e);
    if (h === null) return;
    if (!st.hasHeading) {
      st.hasHeading = true;
      clearTimeout(st.headingTimer);
      status("البوصلة تعمل الآن.");
    }
    st.raw = h;
    var corrected = norm(h - st.offset);
    if (st.heading === null) st.heading = corrected;
    else st.heading = norm(st.heading + short(st.heading, corrected) * SMOOTH);

    if (st.calRun) calStep(h);
    schedule();
  }

  function startListen() {
    if (st.listen) return;
    st.listen = true;
    window.addEventListener("deviceorientationabsolute", onOrientation, true);
    window.addEventListener("deviceorientation", onOrientation, true);
    watchHeading();
  }

  function stopListen() {
    if (!st.listen) return;
    st.listen = false;
    window.removeEventListener("deviceorientationabsolute", onOrientation, true);
    window.removeEventListener("deviceorientation", onOrientation, true);
  }

  function watchHeading() {
    clearTimeout(st.headingTimer);
    if (st.hasHeading) return;
    st.headingTimer = setTimeout(function () {
      if (st.hasHeading) return;
      if (st.unsupported) status("هذا الجهاز لا يوفّر بوصلة. استخدم الرقم الظاهر مع بوصلة عادية.");
      else if (st.denied) status("لم يُسمح بالوصول إلى حركة الجهاز. البوصلة العادية تعمل، ويمكنك متابعة الرقم مع بوصلة عادية.");
      else status("في انتظار إشارة البوصلة. أبعد الهاتف عن أي معدن، وتأكد من السماح بالوصول إلى حركة الجهاز.");
      render();
    }, 2600);
  }

  function hasOrientationAPI() {
    return typeof window.DeviceOrientationEvent !== "undefined" && window.DeviceOrientationEvent !== null;
  }

  /* يجب أن تُنادى داخل ضغطة المستخدم على iOS */
  function askOrientation() {
    if (!hasOrientationAPI()) {
      st.unsupported = true;
      return Promise.resolve("unsupported");
    }
    var D = window.DeviceOrientationEvent;
    if (typeof D.requestPermission === "function") {
      try {
        return Promise.resolve(D.requestPermission()).then(function (r) {
          if (r === "granted") { st.denied = false; return "granted"; }
          st.denied = true;
          return "denied";
        }).catch(function () { st.denied = true; return "denied"; });
      } catch (e) {
        st.denied = true;
        return Promise.resolve("denied");
      }
    }
    return Promise.resolve("granted");
  }

  /* ---------------- رسم مُجمَّع ---------------- */
  function schedule() {
    if (st.dirty) return;
    st.dirty = true;
    var raf = window.requestAnimationFrame || function (fn) { return setTimeout(fn, 16); };
    st.raf = raf(function () {
      st.dirty = false;
      render();
    });
  }

  function render() {
    var h = st.heading;
    var q = st.bearing;
    var off = (h === null || q === null) ? null : short(h, q);
    var aligned = off !== null && Math.abs(off) <= ALIGN_DEG;

    /* لوحة الدرجة */
    if (st.degOpen) {
      var dHead = $("qpDegHead"), dQib = $("qpDegQibla"), dDiff = $("qpDegDiff"), dHint = $("qpDegHint");
      if (dHead) dHead.textContent = h === null ? "—" : degTxt(h);
      if (dQib) dQib.textContent = q === null ? "—" : degTxt(q);
      if (dDiff) dDiff.textContent = off === null ? "—" : Math.abs(Math.round(off)) + "°";
      if (dHint) {
        if (off === null) dHint.textContent = "القراءة الرقمية تحتاج البوصلة. اضغط «تشغيل الكاميرا» أو امنح الإذن من المتصفح.";
        else if (aligned) dHint.textContent = "أنت في اتجاه القبلة.";
        else dHint.textContent = "أدر الهاتف إلى " + (off > 0 ? "اليمين" : "اليسار") + " بمقدار " + Math.abs(Math.round(off)) + "°.";
        dHint.classList.toggle("qp-ok", aligned);
      }
    }

    /* شاشة الكاميرا */
    if (st.camOpen) {
      var rose = $("qpRose"), aim = $("qpAim");
      var ovH = $("qpOvHead"), ovQ = $("qpOvQibla"), ovD = $("qpOvDiff"), ovA = $("qpOvAlert");
      if (rose) rose.style.transform = "rotate(" + (h === null ? 0 : -h).toFixed(1) + "deg)";
      if (aim) aim.style.transform = "rotate(" + (h === null ? (q === null ? 0 : q) : norm(q - h)).toFixed(1) + "deg)";
      if (ovH) ovH.textContent = h === null ? "—" : degTxt(h);
      if (ovQ) ovQ.textContent = q === null ? "—" : degTxt(q);
      if (ovD) ovD.textContent = off === null ? "—" : Math.abs(Math.round(off)) + "°";
      if (ovA) {
        if (h === null) {
          ovA.textContent = (Date.now() - st.openedAt < 2500)
            ? "جارٍ قراءة البوصلة…"
            : "لا تصل إشارة البوصلة؛ السهم يشير إلى القبلة من الشمال.";
          ovA.classList.remove("qp-ok");
        } else if (aligned) {
          ovA.textContent = "أنت في اتجاه القبلة.";
          ovA.classList.add("qp-ok");
        } else {
          ovA.textContent = "أدر الهاتف إلى " + (off > 0 ? "اليمين" : "اليسار") + " بمقدار " + Math.abs(Math.round(off)) + "°.";
          ovA.classList.remove("qp-ok");
        }
      }
      var ov = $("qpOv");
      if (ov) ov.classList.toggle("qp-aligned", aligned);
    }
  }

  /* ---------------- رسائل ---------------- */
  function status(msg) {
    var el = $("qpStatus");
    if (el) el.textContent = msg;
  }

  /* ---------------- بناء البطاقة ---------------- */
  var ICON = {
    cam: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 8.4h3.1L9 6h6l1.9 2.4H20a1.6 1.6 0 0 1 1.6 1.6v8A1.6 1.6 0 0 1 20 19.6H4A1.6 1.6 0 0 1 2.4 18v-8A1.6 1.6 0 0 1 4 8.4Z"/><circle cx="12" cy="13.6" r="3.3"/></svg>',
    cal: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="2.4"/><path d="M12 1.8v3.2M12 19v3.2M1.8 12h3.2M19 12h3.2"/></svg>',
    deg: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.6 17.2a8.4 8.4 0 1 1 16.8 0"/><path d="M12 17.2 16.2 11"/><circle cx="12" cy="17.2" r="1.2"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  function build() {
    if (st.built) return true;
    injectCss();
    var view = $("view-qibla");
    var anchor = $("compassBtn");
    if (!view || !anchor || !anchor.parentNode) return false;
    var card = anchor.parentNode;
    st.card = card;

    var panel = document.createElement("div");
    panel.className = "qp-panel";
    panel.id = "qpPanel";
    panel.setAttribute("dir", "rtl");
    panel.innerHTML =
      '<div class="qp-row">' +
        '<button type="button" class="qp-btn qp-gold" id="qpCam" aria-pressed="false">' +
          ICON.cam + '<span id="qpCamTxt">تشغيل الكاميرا</span></button>' +
        '<button type="button" class="qp-btn" id="qpCal" aria-haspopup="dialog">' +
          ICON.cal + '<span>معايرة</span></button>' +
        '<button type="button" class="qp-btn" id="qpDeg" aria-expanded="false" aria-controls="qpDegPanel">' +
          ICON.deg + '<span>الدرجة</span></button>' +
      '</div>' +
      '<div class="qp-status" id="qpStatus" role="status" aria-live="polite">' +
        "الكاميرا تُظهر ما أمامك، والسهم يدلّ على القبلة." +
      "</div>" +
      '<div class="qp-deg" id="qpDegPanel" hidden>' +
        '<div class="qp-cells">' +
          '<div class="qp-cell"><span>اتجاه الهاتف</span><b id="qpDegHead">—</b></div>' +
          '<div class="qp-cell"><span>اتجاه القبلة</span><b id="qpDegQibla">—</b></div>' +
          '<div class="qp-cell"><span>الفرق</span><b id="qpDegDiff">—</b></div>' +
        "</div>" +
        '<div class="qp-hint" id="qpDegHint">أدر الهاتف حتى يقترب الفرق من الصفر.</div>' +
      "</div>";

    card.insertBefore(panel, anchor.nextSibling);
    st.built = true;

    $("qpCam").addEventListener("click", onCamClick);
    $("qpCal").addEventListener("click", function () { openCal(); });
    $("qpDeg").addEventListener("click", onDegClick);

    /* إخفاء مدخل الكاميرا القديم إن كان الملف p28-qibla-ar.js محمّلًا */
    var oldEntry = $("p28Open");
    if (oldEntry && oldEntry.parentNode) oldEntry.parentNode.style.display = "none";
    if (window.MutationObserver) {
      try {
        new MutationObserver(function () {
          var e2 = document.querySelector(".p28-entry");
          if (e2) e2.style.display = "none";
        }).observe(card, { childList: true });
      } catch (e) {}
    }
    var oldWrap = $("p28Wrap");
    if (oldWrap) oldWrap.style.display = "none";

    readBearing();
    loadOffset();
    return true;
  }

  /* ---------------- الكاميرا ---------------- */
  var CAM_MSG = {
    denied: "لم يُسمح بالكاميرا. البوصلة العادية تعمل، ويمكنك متابعة الاتجاه من الرقم في الشاشة.",
    nocamera: "لا توجد كاميرا خلفية متاحة على هذا الجهاز. البوصلة العادية تعمل.",
    busy: "الكاميرا مشغولة بتطبيق آخر. أغلق التطبيق الآخر ثم أعد المحاولة، والبوصلة العادية تعمل الآن.",
    unsupported: "هذا المتصفح لا يوفّر الكاميرا. البوصلة العادية تعمل.",
    insecure: "الكاميرا تحتاج اتصالًا آمنًا. البوصلة العادية تعمل.",
    slow: "تأخّر تشغيل الكاميرا فأُغلقت. البوصلة العادية تعمل.",
    ended: "انقطع بث الكاميرا. البوصلة العادية تعمل.",
    error: "تعذّر تشغيل الكاميرا. البوصلة العادية تعمل."
  };

  function camReason(err) {
    var n = (err && err.name) || "";
    if (n === "NotAllowedError" || n === "SecurityError" || n === "PermissionDeniedError") return "denied";
    if (n === "NotFoundError" || n === "DevicesNotFoundError" || n === "OverconstrainedError") return "nocamera";
    if (n === "NotReadableError" || n === "TrackStartError" || n === "AbortError") return "busy";
    return "error";
  }

  function stopTracks(stream) {
    if (!stream) return;
    try {
      var t = stream.getTracks ? stream.getTracks() : [];
      for (var i = 0; i < t.length; i++) { try { t[i].stop(); } catch (e) {} }
    } catch (e) {}
  }

  function camBtnState() {
    var b = $("qpCam"), t = $("qpCamTxt");
    if (b) {
      b.setAttribute("aria-pressed", st.camOpen ? "true" : "false");
      b.classList.toggle("qp-on", st.camOpen);
    }
    if (t) t.textContent = st.camOpen ? "إيقاف الكاميرا" : "تشغيل الكاميرا";
  }

  function onCamClick() {
    if (st.camOpen) { closeCamera(); return; }
    /* إذن الحركة يُطلب داخل الضغطة نفسها (شرط iOS) */
    var p = askOrientation();
    p.then(function (r) { if (r === "granted") startListen(); });
    openCamera();
  }

  function openCamera() {
    if (st.camBusy) return;
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
      status(CAM_MSG.unsupported);
      return;
    }
    if (window.isSecureContext === false) { status(CAM_MSG.insecure); return; }

    st.camBusy = true;
    status("جارٍ تشغيل الكاميرا…");
    var md = navigator.mediaDevices;
    var want = { audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 960 } } };

    var done = function (stream) {
      st.camBusy = false;
      attachStream(stream);
    };
    var fail = function (reason) {
      st.camBusy = false;
      status(CAM_MSG[reason] || CAM_MSG.error);
      camBtnState();
    };

    var req;
    try { req = md.getUserMedia(want); } catch (e) { fail("error"); return; }
    req.then(done).catch(function (err) {
      var r = camReason(err);
      if (r === "nocamera" || r === "error") {
        try {
          md.getUserMedia({ audio: false, video: true }).then(done).catch(function (e2) { fail(camReason(e2)); });
        } catch (e3) { fail("error"); }
        return;
      }
      fail(r);
    });
  }

  function attachStream(stream) {
    stopTracks(st.stream);
    st.stream = stream;
    buildOverlay();
    var v = $("qpVideo");
    if (!v) { stopTracks(stream); st.stream = null; status(CAM_MSG.error); return; }

    try {
      v.muted = true;
      v.setAttribute("muted", "");
      v.setAttribute("playsinline", "");
      v.setAttribute("autoplay", "");
      v.srcObject = stream;
      var p = v.play();
      if (p && typeof p.catch === "function") p.catch(function () {});
    } catch (e) { /* التشغيل التلقائي ممنوع؟ الصورة تظهر عند أول إطار متاح */ }

    try {
      var tracks = stream.getVideoTracks ? stream.getVideoTracks() : [];
      for (var i = 0; i < tracks.length; i++) {
        tracks[i].addEventListener("ended", function () {
          if (st.camOpen) { closeCamera(); status(CAM_MSG.ended); }
        });
      }
    } catch (e) {}

    openOverlay();

    /* لو لم يصل أي إطار في ثماني ثوانٍ: لا نترك شاشة سوداء */
    clearTimeout(st.camTimer);
    st.camTimer = setTimeout(function () {
      var vv = $("qpVideo");
      if (!st.camOpen) return;
      if (!vv || vv.readyState < 2) {
        closeCamera();
        status(CAM_MSG.slow);
      }
    }, 8000);
    if (v) {
      v.addEventListener("loadeddata", function () {
        clearTimeout(st.camTimer);
      }, { once: true });
    }
  }

  function roseSvg() {
    var out = '';
    for (var i = 0; i < 24; i++) {
      var a = i * 15;
      var big = (i % 6 === 0);
      var r1 = big ? 82 : 88;
      var r2 = 94;
      var rad = (a - 90) * Math.PI / 180;
      var x1 = 100 + Math.cos(rad) * r1, y1 = 100 + Math.sin(rad) * r1;
      var x2 = 100 + Math.cos(rad) * r2, y2 = 100 + Math.sin(rad) * r2;
      out += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) +
        '" stroke="' + GOLD + '" stroke-width="' + (big ? 2 : 1) + '" opacity="' + (big ? '.8' : '.42') + '"/>';
    }
    var card = '<g fill="' + CREAM + '" font-size="13" font-family="ElMessiri,Tahoma,sans-serif" opacity=".92" text-anchor="middle">' +
      '<text x="100" y="28">N</text><text x="174" y="105">E</text>' +
      '<text x="100" y="182">S</text><text x="26" y="105">W</text></g>';
    return '<svg viewBox="0 0 200 200" focusable="false" aria-hidden="true">' +
      '<circle cx="100" cy="100" r="94" fill="none" stroke="' + GOLD + '" stroke-width="1" opacity=".45"/>' +
      out + card + '</svg>';
  }

  function buildOverlay() {
    if ($("qpOv")) return;
    var ov = document.createElement("div");
    ov.className = "qp-ov";
    ov.id = "qpOv";
    ov.setAttribute("dir", "rtl");
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-label", "القبلة بالكاميرا");

    var ticks = "";

    ov.innerHTML =
      '<video class="qp-video" id="qpVideo" playsinline muted autoplay aria-hidden="true"></video>' +
      '<div class="qp-scrim" aria-hidden="true"></div>' +
      '<div class="qp-top">' +
        '<div class="qp-title">القبلة بالكاميرا</div>' +
        '<button type="button" class="qp-x" id="qpOvClose" aria-label="إغلاق الكاميرا">' + ICON.x + "</button>" +
      "</div>" +
      '<div class="qp-ar" aria-hidden="true">' +
        '<div class="qp-rose" id="qpRose">' + roseSvg() + '</div>' +
        '<div class="qp-aim" id="qpAim">' +
          '<svg viewBox="0 0 200 200" focusable="false" aria-hidden="true">' +
            '<path d="M100 12 L114 58 L100 48 L86 58 Z" fill="' + GOLD + '"/>' +
            '<line x1="100" y1="50" x2="100" y2="100" stroke="' + GOLD + '" stroke-width="2" stroke-dasharray="6 8" opacity=".6"/>' +
            '<circle cx="100" cy="100" r="3.4" fill="' + GOLD + '"/>' +
          "</svg>" +
        "</div>" +
        '<div class="qp-reticle"><span></span></div>' +
      "</div>" +
      '<div class="qp-bottom">' +
        '<div class="qp-ov-alert" id="qpOvAlert" role="status" aria-live="polite">جارٍ قراءة البوصلة…</div>' +
        '<div class="qp-cells qp-cells-ov">' +
          '<div class="qp-cell"><span>اتجاه الهاتف</span><b id="qpOvHead">—</b></div>' +
          '<div class="qp-cell"><span>اتجاه القبلة</span><b id="qpOvQibla">—</b></div>' +
          '<div class="qp-cell"><span>الفرق</span><b id="qpOvDiff">—</b></div>' +
        "</div>" +
        '<div class="qp-ov-actions">' +
          '<button type="button" class="qp-btn qp-gold" id="qpOvCal">' + ICON.cal + "<span>معايرة</span></button>" +
          '<button type="button" class="qp-btn qp-ghost" id="qpOvStop">إيقاف الكاميرا</button>' +
        "</div>" +
      "</div>";

    document.body.appendChild(ov);
    $("qpOvClose").addEventListener("click", closeCamera);
    $("qpOvStop").addEventListener("click", closeCamera);
    $("qpOvCal").addEventListener("click", function () { openCal(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (st.calOpen) closeCal();
        else if (st.camOpen) closeCamera();
      }
    });
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden" && st.camOpen) closeCamera();
    });
  }

  function openOverlay() {
    buildOverlay();
    var ov = $("qpOv");
    if (!ov) return;
    st.camOpen = true;
    st.openedAt = Date.now();
    ov.classList.add("show");
    document.documentElement.classList.add("qp-lock");
    camBtnState();
    status("الكاميرا تعمل. أدر الهاتف حتى يصبح الفرق قريبًا من الصفر.");
    readBearing();
    render();
  }

  function closeCamera() {
    clearTimeout(st.camTimer);
    stopTracks(st.stream);
    st.stream = null;
    st.camOpen = false;
    var ov = $("qpOv");
    if (ov) {
      ov.classList.remove("show");
      ov.classList.remove("qp-aligned");
    }
    document.documentElement.classList.remove("qp-lock");
    camBtnState();
    if (!st.degOpen && !st.calOpen) stopListen();
    status("أُوقفت الكاميرا. البوصلة العادية تعمل.");
  }

  /* ---------------- لوحة الدرجة ---------------- */
  function onDegClick() {
    st.degOpen = !st.degOpen;
    var panel = $("qpDegPanel"), btn = $("qpDeg");
    if (panel) panel.hidden = !st.degOpen;
    if (btn) btn.setAttribute("aria-expanded", st.degOpen ? "true" : "false");

    if (st.degOpen) {
      readBearing();
      var p = askOrientation();
      p.then(function (r) {
        if (r === "granted") startListen();
        else if (r === "denied") status(CAM_MSG_DENIED_HEADING);
        else if (r === "unsupported") status(CAM_MSG_NO_HEADING);
        render();
      });
      status("القراءة الرقمية مباشرة. أدر الهاتف حتى يقترب الفرق من الصفر.");
      render();
    } else {
      if (!st.camOpen && !st.calOpen) stopListen();
      status("الكاميرا تُظهر ما أمامك، والسهم يدلّ على القبلة.");
    }
  }

  var CAM_MSG_DENIED_HEADING = "لم يُسمح بالوصول إلى حركة الجهاز، فلا تعمل القراءة الرقمية. البوصلة العادية تعمل، ويمكنك متابعة الرقم مع بوصلة عادية.";
  var CAM_MSG_NO_HEADING = "هذا الجهاز لا يوفّر بوصلة، فلا تعمل القراءة الرقمية. استخدم الرقم الظاهر مع بوصلة عادية.";

  /* ---------------- المعايرة ---------------- */
  function openCal() {
    buildCal();
    st.calOpen = true;
    var c = $qp("qpCalSheet");
    if (c) c.classList.add("show");
    document.documentElement.classList.add("qp-lock");
    calMsg(st.offset ? "التصحيح المحفوظ: " + Math.round(st.offset) + "°" : "لا يوجد تصحيح محفوظ.");
    var clear = $qp("qpCalClear");
    if (clear) clear.hidden = !st.offset;
    calReset();
    readBearing();
    var p = askOrientation();
    p.then(function (r) { if (r === "granted") startListen(); });
  }

  function $qp(id) { return document.getElementById(id); }

  function closeCal() {
    st.calOpen = false;
    st.calRun = false;
    clearTimeout(st.calTimer);
    var c = $qp("qpCalSheet");
    if (c) c.classList.remove("show");
    if (!st.camOpen) document.documentElement.classList.remove("qp-lock");
    if (!st.camOpen && !st.degOpen) stopListen();
  }

  function buildCal() {
    if ($qp("qpCalSheet")) return;
    var c = document.createElement("div");
    c.className = "qp-cal";
    c.id = "qpCalSheet";
    c.setAttribute("dir", "rtl");
    c.setAttribute("role", "dialog");
    c.setAttribute("aria-modal", "true");
    c.setAttribute("aria-label", "معايرة البوصلة");
    c.innerHTML =
      '<div class="qp-cal-box">' +
        '<div class="qp-cal-top">' +
          '<div class="qp-cal-title">معايرة البوصلة</div>' +
          '<button type="button" class="qp-x" id="qpCalX" aria-label="إغلاق المعايرة">' + ICON.x + "</button>" +
        "</div>" +
        '<p class="qp-cal-p">حرّك الهاتف في الهواء على شكل رقم 8 ثلاث مرات، وأبعده عن أي معدن أو مغناطيس.</p>' +
        '<div class="qp-fig8" aria-hidden="true">' +
          '<svg viewBox="0 0 120 60" focusable="false">' +
            '<path d="M60 30 C60 12 84 12 84 30 C84 48 60 48 60 30 C60 12 36 12 36 30 C36 48 60 48 60 30" ' +
              'fill="none" stroke="' + GOLD + '" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="6 8" class="qp-fig8-path"/>' +
            '<circle class="qp-fig8-dot" cx="60" cy="30" r="5.4" fill="' + CREAM + '"/>' +
          "</svg>" +
        "</div>" +
        '<p class="qp-cal-p">ثم أدر الهاتف دورة كاملة حتى يعود إلى الاتجاه الذي بدأت منه.</p>' +
        '<div class="qp-cal-bar"><span id="qpCalFill"></span></div>' +
        '<div class="qp-cal-msg" id="qpCalMsg" role="status" aria-live="polite">لا يوجد تصحيح محفوظ.</div>' +
        '<div class="qp-cal-actions">' +
          '<button type="button" class="qp-btn qp-gold" id="qpCalGo">ابدأ المعايرة</button>' +
          '<button type="button" class="qp-btn qp-ghost" id="qpCalClose">إغلاق</button>' +
        "</div>" +
        '<button type="button" class="qp-cal-clear" id="qpCalClear" hidden>إزالة التصحيح المحفوظ</button>' +
      "</div>";
    document.body.appendChild(c);
    $qp("qpCalX").addEventListener("click", closeCal);
    $qp("qpCalClose").addEventListener("click", closeCal);
    $qp("qpCalGo").addEventListener("click", calStart);
    $qp("qpCalClear").addEventListener("click", function () {
      st.offset = 0;
      st.heading = st.raw === null ? null : norm(st.raw);
      saveOffset(null);
      calMsg("أُزيل التصحيح المحفوظ.");
      var clear = $qp("qpCalClear");
      if (clear) clear.hidden = true;
      var go = $qp("qpCalGo");
      if (go) go.textContent = "ابدأ المعايرة";
      render();
    });
    c.addEventListener("click", function (e) {
      if (e.target === c) closeCal();
    });
  }

  function calMsg(msg) {
    var m = $qp("qpCalMsg");
    if (m) m.textContent = msg;
  }

  function calFill(p) {
    var f = $qp("qpCalFill");
    if (f) f.style.width = Math.round(clamp(p, 0, 1) * 100) + "%";
  }

  function calReset() {
    st.calRun = false;
    st.calAcc = 0;
    st.calStart = null;
    st.calPrev = null;
    clearTimeout(st.calTimer);
    calFill(0);
    var go = $qp("qpCalGo");
    if (go) go.textContent = "ابدأ المعايرة";
  }

  function calStart() {
    if (st.calRun) return;
    st.calRun = true;
    st.calAcc = 0;
    st.calStart = null;
    st.calPrev = null;
    calFill(0);
    var go = $qp("qpCalGo");
    if (go) go.textContent = "جارٍ المعايرة…";
    if (!st.hasHeading) {
      calMsg("في انتظار إشارة البوصلة… حرّك الهاتف على شكل رقم 8.");
      startListen();
    } else {
      calMsg("أدر الهاتف دورة كاملة ببطء حتى يعود إلى الاتجاه الذي بدأت منه.");
    }
    clearTimeout(st.calTimer);
    st.calTimer = setTimeout(function () {
      if (!st.calRun) return;
      calReset();
      calMsg("لم تكتمل الدورة. أعد المحاولة وأدر الهاتف دورة كاملة ببطء.");
    }, 45000);
  }

  function calStep(raw) {
    if (st.calStart === null) {
      st.calStart = raw;
      st.calPrev = raw;
      calMsg("أدر الهاتف دورة كاملة ببطء حتى يعود إلى الاتجاه الذي بدأت منه.");
      return;
    }
    st.calAcc += Math.abs(short(st.calPrev, raw));
    st.calPrev = raw;
    calFill(st.calAcc / 360);
    if (st.calAcc < 355) return;

    /* اكتملت الدورة: الخطأ المتبقي هو فرق القراءة بين البداية والنهاية */
    var err = short(st.calStart, raw);
    clearTimeout(st.calTimer);
    st.calRun = false;
    st.calAcc = 0;
    calFill(1);
    var go = $qp("qpCalGo");
    if (go) go.textContent = "أعد المعايرة";

    if (Math.abs(err) > CAL_MAX_OFFSET) {
      calMsg("الدورة كانت غير منتظمة، فلم يُحفظ تصحيح. أعد المعايرة وأدر الهاتف ببطء وثبات.");
      return;
    }
    st.offset = Math.round(err * 10) / 10;
    st.heading = norm(raw - st.offset);
    saveOffset(st.offset);
    calMsg("تم حفظ تصحيح الاتجاه: " + Math.round(st.offset) + "°. المعايرة تقديرية وتعتمد على حركة الهاتف.");
    var clear = $qp("qpCalClear");
    if (clear) clear.hidden = false;
    render();
  }

  /* ---------------- التشغيل ---------------- */
  function boot() {
    if (st.booted) return;
    st.booted = true;
    injectCss();
    document.documentElement.classList.add("qp-on");
    if (build()) { wire(); return; }
    retry(0);
  }

  /* التوصيل مرة واحدة بعد نجاح البناء */
  function wire() {
    if (st.wired) return;
    st.wired = true;
    readBearing();
    loadOffset();
    /* إن غُيّر بلد/مدينة القبلة في التطبيق، نعيد قراءة الاتجاه */
    var qd = $("qiblaDeg");
    if (qd && window.MutationObserver) {
      try {
        var mo = new MutationObserver(function () {
          readBearing();
          render();
        });
        mo.observe(qd, { childList: true, characterData: true, subtree: true });
      } catch (e) {}
    }
    /* إن أُعيد بناء الشاشة من التطبيق، نعيد تركيب اللوحة */
    if (window.MutationObserver) {
      try {
        var mo2 = new MutationObserver(function () {
          if (!document.getElementById("qpPanel") && document.getElementById("view-qibla")) {
            st.built = false;
            build();
          }
        });
        mo2.observe(document.getElementById("view-qibla") || document.body, { childList: true });
      } catch (e) {}
    }
    window.addEventListener("orientationchange", function () { render(); });

    /* حارس خفيف: إن أعاد التطبيق بناء الشاشة، تُعاد اللوحة مكانها */
    setInterval(function () {
      if (document.getElementById("qpPanel")) return;
      if (!document.getElementById("compassBtn")) return;
      st.built = false;
      build();
    }, 2500);
  }

  /* الشاشة قد تُبنى بعد تحميل هذا الملف: نعيد المحاولة بهدوء */
  function retry(n) {
    if (st.wired) return;
    if (n > 24) return;
    setTimeout(function () {
      if (st.wired) return;
      if (build()) { wire(); return; }
      retry(n + 1);
    }, n < 8 ? 250 : 1000);
  }

  /* يُشغَّل الآن، ثم يُعاد نداؤه عند جاهزية المستند كشبكة أمان (النداء آمن ومكرر) */
  boot();
  document.addEventListener("DOMContentLoaded", boot);
  window.addEventListener("load", boot);
  setTimeout(boot, 1500);
})();


/* ===== stories-sync.js ===== */
/* stories-sync.js — تظليل الكلمة اللي بتتقال مع صوت حلقة القصة.
   مستقل تمامًا: بيقرأ audio/stories/<id>.times.json ويلوّن الكلمة المطابقة جوه #storyBody.
   لو مفيش ملف توقيتات للحلقة، مبيعملش أي حاجة. */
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
      /* مش متطابقين: نجرّب نتخطى كلمة من النص المكتوب الأول */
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
  /* Cloudflare Pages بيرجّع 206 لكن من غير Accept-Ranges، وكروم بيعتبر الملف غير قابل للسحب.
     الحل: نحمّل الملف blob محلي ونبدّل src — الـblob دايمًا قابل للسحب. */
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


/* ===== fajr-ink.js ===== */
/* contrast-ink.js (fajr-ink.js) — حرس التباين:
   أي نص نِسْبته أقل من ٤٫٥:١ ضد الخلفية الفعلية بيتقلب لكريمي على الغامق أو كحلي على الفاتح.
   بيشتغل على كل الثيمات، وبيتابع الشاشات اللي بتترسم بعد التحميل بـMutationObserver. */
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
  /* الخلفية الفعلية: أول سطح معتم في السلسلة؛ الجراديانت بنحسب متوسط وقفاته. */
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


/* ===== toTop643.js ===== */
/* 643: زر «فوق» يظهر بس بعد ٤٠٠ بكسل سكرول — في أعلى الصفحة مش موجود خالص (display:none) */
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


/* ===== radio-err644.js ===== */
/* 644: لو التشغيل فشل أو play() اترفض، تظهر رسالة واضحة + زرار إعادة محاولة.
   مفيش رجوع صامت للقايمة. */
(function () {
  function el(id) { return document.getElementById(id); }
  function showErr(msg) {
    var st = el("status"), lt = el("liveText"), rb = el("retryBtn");
    if (lt) lt.textContent = "تعذّر الاتصال";
    if (st) { st.textContent = msg || "تعذر الاتصال بالمحطة، جرب تاني"; st.style.display = "block"; st.classList.add("err"); }
    if (rb) rb.classList.add("show");
  }
  var origPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    var p = origPlay.apply(this, arguments);
    if (p && p.catch) {
      p.catch(function (e) {
        var n = e && e.name;
        if (n === "AbortError") return;           /* إيقاف/تبديل مصدر — مش خطأ */
        if (n === "NotAllowedError") showErr("المتصفح منع التشغيل — دوس تشغيل تاني");
        else showErr("تعذر الاتصال بالمحطة، جرب تاني");
      });
    }
    return p;
  };
  function bind() {
    var a = document.querySelector("audio");
    if (!a) return setTimeout(bind, 600);
    a.addEventListener("error", function () {
      if (a.error) showErr("تعذر الاتصال بالمحطة، جرب تاني");
    });
    a.addEventListener("stalled", function () { /* مش خطأ بالضرورة */ });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();


/* ===== hls-radio.js ===== */
/* 646: دعم HLS. سفاري بيشغّلها أصلاً؛ كروم/أندرويد محتاجين hls.js.
   لو الاتنين لأ → رسالة واضحة. */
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
              if (data && data.fatal) say("تعذر الاتصال بالمحطة، جرب تاني");
            });
            this.__hls = h;
            return;
          } catch (e) { say("تعذر الاتصال بالمحطة، جرب تاني"); return; }
        }
        say("المحطة غير مدعومة على المتصفح ده");
        return;
      }
      if (this.__hls) { try { this.__hls.destroy(); } catch (e) {} this.__hls = null; }
      d.set.call(this, v);
    }
  });
})();


/* ===== more653.js ===== */
/* 648: «وضع الأطفال» ياخد أيقونة وشرح زي باقي الكروت + زر «فوق» يتحسب على الحاوية الصح */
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

  /* 652: المربع الكحلي الفاضي — :empty مش بيمسك لو فيه مسافات، فبنشيله بالكود */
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

  /* زر «فوق»: يتحسب على حاوية السكرول الفعلية، مش على window بس */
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


/* ===== m656.js ===== */
/* v656 — اسم السورة بدل الرقم في شريط المشغل (#mini و#axMini) */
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


/* ===== p658.js ===== */
/* v658 â ÙØ³Ø¨Ø© Ø§ÙØªÙØ¯Ù Ù¡Ù£Ùª Ø¬ÙÙ Ø´Ø±ÙØ· Ø§ÙØªÙØ¯Ù */
(function(){
  "use strict";
  var CSS='html body #view-home .hm-bar{height:15px!important;border-radius:8px!important;position:relative!important;overflow:hidden!important}'+
  'html body #view-home .hm-bar #hmQpct{position:absolute!important;top:0!important;bottom:0!important;left:0!important;right:auto!important;height:15px!important;line-height:15px!important;padding:0 7px!important;margin:0!important;font-size:10px!important;font-weight:700!important;z-index:4!important;pointer-events:none!important;display:block!important}'+
  'html body #view-home .hm-cf{gap:8px!important}';
  function inject(){ if(document.getElementById('p658css'))return; var s=document.createElement('style'); s.id='p658css'; s.textContent=CSS; document.head.appendChild(s); }
  function col(){ return document.body.classList.contains('mfx-night')?'#F4F0E8':'#142848'; }
  function move(){
    var bar=document.querySelector('#view-home .hm-bar');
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


/* ===== v664.js ===== */
/* v664 — المزيد: وضع الأطفال سطر واحد + آخر خمس آيات/اسأل عرض عمود واحد (أتريبيوت + CSS ثابت) */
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


/* ===== v670.js ===== */
/* v670 — أذكار: كارت التقدم مضغوط · أيقونات «أذكار أخرى» ذهبي · شيل العنوان المكرر */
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


/* ===== v715.js ===== */
/* build 714 - quran (cards/toTop/borders/rail) + radio live sheet + fajr contrast */
(function(){
  var css=[
   /* ---- quran ---- */
   'html body .qcard{background:#142848!important;border:1px solid rgba(224,176,36,.28)!important}',
   'html body .qcard .qt b{color:#F4F0E8!important}',
   'html body .qcard .qt span{color:rgba(244,240,232,.72)!important}',
   'html body .qcard .qplay{background:transparent!important;border:0!important}',
   'html body .qcard .qplay svg{fill:#E0B024!important;stroke:none!important}',
   'html body .qseg{border:1.5px solid rgba(20,40,72,.30)!important}',
   'html body .qseg button:not(.on){border:1.5px solid rgba(20,40,72,.30)!important}',
   'html body .searchbox{border:1.5px solid rgba(20,40,72,.30)!important}',
   'html body .qrail{border:1.5px solid rgba(20,40,72,.30)!important}',
   'html body .qrail button{border:1.5px solid rgba(20,40,72,.30)!important}',
   'html body.mfx-night .qseg{border:1.5px solid rgba(244,240,232,.30)!important}',
   'html body.mfx-night .qseg button:not(.on){border:1.5px solid rgba(244,240,232,.30)!important}',
   'html body.mfx-night .searchbox{border:1.5px solid rgba(244,240,232,.30)!important}',
   'html body.mfx-night .qrail{border:1.5px solid rgba(244,240,232,.30)!important}',
   'html body.mfx-night .qrail button{border:1.5px solid rgba(244,240,232,.30)!important}',
   'html body .qrail{background:rgba(244,240,232,.10)!important;border-radius:14px!important;padding:6px!important;overflow-y:auto!important;overflow-x:hidden!important;scrollbar-width:thin!important;box-sizing:border-box!important}',
   'html body:not(.mfx-night) .qrail{background:rgba(20,40,72,.05)!important}',
   'html body #toTop{background:#F4F0E8!important;border:1.5px solid #E0B024!important;color:#142848!important;border-radius:14px!important;position:fixed!important;top:auto!important;left:auto!important;right:calc(12px + env(safe-area-inset-right,0px))!important;bottom:calc(93px + env(safe-area-inset-bottom,0px))!important;z-index:60!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:0!important;line-height:0!important}',
   'html body #toTop svg{stroke:#142848!important;fill:none!important;display:block!important;width:18px!important;height:18px!important;margin:0!important;flex:0 0 auto!important}',
   'html body .seg button:not(.on){border:1.5px solid rgba(20,40,72,.30)!important;background:#F4F0E8!important;color:#142848!important}',
   'html body.mfx-night .seg button:not(.on){border:1.5px solid rgba(244,240,232,.45)!important;background:transparent!important;color:#F4F0E8!important}',
   /* ---- radio live sheet ---- */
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
   'html body input,html body textarea,html body select{color:#142848!important;background:#F4F0E8!important;border:1.5px solid rgba(20,40,72,.30)!important;caret-color:#142848!important}',
   'html body input::placeholder,html body textarea::placeholder{color:rgba(20,40,72,.75)!important;opacity:1!important}',
   'html[data-theme="navy"] body input,html[data-theme="navy"] body textarea,html[data-theme="navy"] body select,html body.mfx-night input,html body.mfx-night textarea,html body.mfx-night select{color:#F4F0E8!important;background:rgba(244,240,232,.08)!important;border-color:rgba(244,240,232,.30)!important;caret-color:#F4F0E8!important}',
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
   /* ---- fajr contrast ---- */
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
        e.style.setProperty('border','1.5px solid rgba(244,240,232,.30)','important');
        e.style.setProperty('caret-color','#F4F0E8','important');
      }else{
        e.style.setProperty('color','#142848','important');
        e.style.setProperty('background','#F4F0E8','important');
        e.style.setProperty('border','1.5px solid rgba(20,40,72,.30)','important');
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



/* ===== build 718 ===== */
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
   var tx='طريقة حساب المواقيت: '+n;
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

/* ===== build 719 ===== */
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

/* ===== build 720 ===== */
(function(){
 var css='html body #b718hij{display:none!important}';
 function apply(){ var s=document.getElementById('b720'); if(!s){s=document.createElement('style');s.id='b720';document.head.appendChild(s);} if(s.textContent!==css)s.textContent=css; var h=document.getElementById('b718hij'); if(h&&h.parentNode)h.parentNode.removeChild(h); }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply); else apply();
 window.addEventListener('pageshow',apply);
 document.addEventListener('click',function(){setTimeout(apply,600);},true);
 setTimeout(apply,800); setTimeout(apply,2200);
 try{ var mo=new MutationObserver(function(){ try{mo.disconnect();}catch(e){} try{apply();}catch(e){} try{mo.observe(document.body,{childList:true,subtree:false});}catch(e){} }); mo.observe(document.body,{childList:true,subtree:false}); }catch(e){}
})();

/* ===== build 721 ===== */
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

/* ===== build 722 ===== */
(function(){
 var css='html body .top .brand #hijri{display:none!important}';
 function apply(){ var s=document.getElementById('b722'); if(!s){s=document.createElement('style');s.id='b722';document.head.appendChild(s);} if(s.textContent!==css)s.textContent=css; }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply); else apply();
 window.addEventListener('pageshow',apply);
 document.addEventListener('click',function(){setTimeout(apply,600);},true);
 setTimeout(apply,800); setTimeout(apply,2200);
})();

/* ===== build 723 ===== */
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
   var bd=n?'1.5px solid rgba(244,240,232,.30)':'1.5px solid rgba(20,40,72,.30)';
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

/* ===== build 724 ===== */
(function(){
 var css='html[data-mt="fajr"] nav.nav>button.cfab.on>span.lbl{color:#142848!important}'
 +'html[data-mt="fajr"] .p26-tile.sel small{color:#142848!important}';
 function apply(){ var s=document.getElementById('b724'); if(!s){s=document.createElement('style');s.id='b724';document.head.appendChild(s);} if(s.textContent!==css)s.textContent=css; }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply); else apply();
 window.addEventListener('pageshow',apply);
 document.addEventListener('click',function(){setTimeout(apply,500);},true);
 setTimeout(apply,700); setTimeout(apply,1800);
})();

/* ===== build 725 ===== */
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

/* ===== build 726 ===== */
/* 726: إرجاع نظام ٢٤ ساعة زي ما الكابتن شافه — وإلغاء إعادة كتابة نصوص الأوقات (كانت بتكتب وقت الصلاة الغلط في صف الشروق) */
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

/* ===== build 727 ===== */
/* 727: ٢٤ ساعة بس. مفيش retime() ومفيش إعادة كتابة نصوص — الاتنين كانوا بيزحزحوا وقت الشروق */
(function(){
 function apply(){ try{ if(window.QR12&&QR12.set24) QR12.set24(true); }catch(e){} }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply); else apply();
 setTimeout(apply,900); setTimeout(apply,2500);
})();

/* ===== build 728 ===== */
/* 728: مصدر الحقيقة لأوقات شاشة المواقيت = timings الرسمية، مش النص المعروض */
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
