/* ==== whatsnew.js ==== */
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
    vReady = fetch("version.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
      var b = j && (j.build || j.version || j.v);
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
      "المسابقة التفاعلية وقوائم التشغيل: جاوب وكمّل من حيث ما وقفت.",
      "سيرة النبي ﷺ ودروس التجويد أصبحت في «المزيد».",
      "كل زر وشريحة مساحة لمسها 44px على الأقل — أسهل في الاستخدام بيد واحدة.",
      "أصبح البحث يحتوي على حالة فارغة ترشدك إلى ما تكتبه، واقتراحات جاهزة تضغط عليها فيبحث فورًا."
    ]
  };

  /* آخر التحديثات — الأحدث الأول. تاريخ واحد لكل يوم، وسطر لكل تغيير. */
  var LOG = [
    {
      d: "2026-12-26", v: "237", items: [
        "تلاوة بكلمة مظللة: 6 قرّاء × 114 سورة، والكلمة التي تُقرأ تتظلل مع الصوت، والتوقيتات من mp3quran.",
        "أذكار الصباح والمساء والنوم من «حصن المسلم» (38 ذكرًا) بتخريج كل ذكر، وفتاوى مختارة (10) وأحاديث (29) بمصادرها.",
        "مصحف بمحاذاة أسطر المطبوع، وقائمة قرّاء بالبحث، وزخرفة بمقاسات الصفحة.",
        "ألوان أوضح للقرّاء، وزر رجوع في كل شاشة، وزر «فوق» ذهبي — ولا تظليل لآية دون ضغطة."
      ]
    },
    {
      d: "2026-12-26", v: "178", items: [
        "المصحف: تلوين التجويد ودليل ألوانه، وتفسير مسموع بصوت الجهاز، وترجمة إنجليزية، ووقفات، ووضع قراءة ليلي.",
        "أدوات العبادة: الصيام والقيام والدعاء والزكاة والمواريث، وأذكار الحج والعمرة.",
        "القبلة بكاميرا الهاتف، وعدّاد مباشر للصلاة الجاية.",
        "إعدادات أعمق: وضع بسيط، تخصيص الرئيسية، تنزيل التلاوات، ونسخة احتياطية.",
        "الشارات: 12 شارة في 3 مجموعات، وكل شارة من أرقامك أنت، ودون شارات مكرّرة.",
        "تحميل تدريجي للصور وWebP: تحمّل الصفحات الصور التي تراها فقط.",
        "المسابقة التفاعلية وقوائم التشغيل.",
        "سيرة النبي ﷺ ودروس التجويد في «المزيد».",
        "كل الأزرار والشرائح مساحة لمسها 44px على الأقل، ولا نص مقطوع على شاشة 320px.",
        "preload للخط وخلفية الهيرو — أول ثانيتين بقوا أسرع.",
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
        "اختصارات كيبورد للويب (مسافة · ← → · + − · F · M · Esc) وشاشة مساعدة من الإعدادات."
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

    /* الشاشة بعد تحميل الصفحة، وبعد ما الـsplash يمشي — مش قبله */
    setTimeout(function () {
      if (readSeen() === VERSION) return;
      var tries = 0;
      (function waitSplash() {
        if (isOpen()) return;
        var sp = $("splash");
        if (sp && tries < 20) { tries++; setTimeout(waitSplash, 250); return; }
        openOverlay();
      })();
    }, 700);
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

;
/* ==== lock.js ==== */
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

;
/* ==== badges.js ==== */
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
    { id: "streak_7", g: 1, name: "7 أيام مواظبة", unit: "يوم", goal: 7, icon: "flame", val: streakNow },
    { id: "streak_30", g: 1, name: "٣٠ يوم", unit: "يوم", goal: 30, icon: "star", val: streakNow },
    { id: "chal_10", g: 1, name: "١٠ أيام من التحدي", unit: "يوم", goal: 10, icon: "cal", val: chalDone },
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

;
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
  var CSS = "/* هوية واحدة: تيل #142848 + عاجي + ذهبي. الذهبي للحالة النشطة والأرقام بس */\n.stitle,.secttl,.vhtitle,.px-wcalhead b{color:#142848 !important}\nhtml[data-dark] .stitle,html[data-dark] .secttl,html[data-dark] .vhtitle,html[data-dark] .px-wcalhead b,html[data-theme=\"navy\"] .stitle,html[data-theme=\"navy\"] .secttl,html[data-theme=\"navy\"] .vhtitle,html[data-theme=\"navy\"] .px-wcalhead b{color:#F4EEDF !important}\n/* كارت «استكمل آخر حاجة» بنفس لون باقي الكروت */\n#contCard{background:linear-gradient(180deg,var(--card2),var(--card)) !important}\n/* «صفحة +» و«صفحة −» نفس النوع فبنفس الحدود */\n.wbtn,.wbtn.primary{border:1px solid rgba(20,40,72,.5) !important;background-image:none !important}\nhtml[data-dark] .wbtn,html[data-dark] .wbtn.primary,html[data-theme=\"navy\"] .wbtn,html[data-theme=\"navy\"] .wbtn.primary{border-color:rgba(143,216,207,.35) !important}\n/* حدود كروت القصص أرفع وأهدى */\n.story{border-color:rgba(20,40,72,.18) !important}\nhtml[data-dark] .story,html[data-theme=\"navy\"] .story{border-color:rgba(244,238,223,.14) !important}\n/* زر «فوق»: مش ذهبي، ومش قاعد فوق نص */\n#toTop,html[data-dark] #toTop,html[data-theme=\"navy\"] #toTop{background:var(--card) !important;border:1px solid var(--line) !important;color:var(--gold) !important;\n  width:38px !important;height:38px !important;\n  bottom:calc(var(--nav-h) + var(--mini-h) + 64px + env(safe-area-inset-bottom)) !important}\n#toTop svg,html[data-dark] #toTop svg,html[data-theme=\"navy\"] #toTop svg{stroke:currentColor !important}\n/* نفس الزر بمحدّد أقوى من vf.css (اللي فيه #FCB215 !important) */\nhtml body #toTop,html[data-dark] body #toTop,html[data-theme=\"navy\"] body #toTop{background:var(--card) !important;background-image:none !important}\nhtml body #toTop:hover,html[data-dark] body #toTop:hover,html[data-theme=\"navy\"] body #toTop:hover{background:var(--card) !important;background-image:none !important}\n/* الليلي الحقيقي في التطبيق = data-theme=\"navy\" (مش data-dark) */\nhtml[data-theme=\"navy\"] body #toTop,html[data-theme=\"navy\"] body #toTop:hover{background:var(--card) !important;background-image:none !important}\n/* النصوص الصغيرة الذهبية على الكحلي تبقى كريمي */\nhtml[data-dark] .smeta,html[data-dark] .noterow,html[data-dark] .note,/* النصوص الصغيرة الذهبية على الكحلي تبقى كريمي */\nhtml[data-theme=\"navy\"] .smeta,html[data-theme=\"navy\"] .noterow,html[data-theme=\"navy\"] .note{color:#EDE4D2 !important;opacity:.86 !important}\n/* مفيش أي مدخل لتغيير الثيم */\n#themeRow{display:none !important}\n/* النصوص الصغيرة الذهبية على الكحلي تبقى كريمي — الذهبي للأرقام والحالة النشطة بس */\nhtml[data-dark] .grouphead,html[data-dark] .sleepnote,html[data-dark] .station-mode,\nhtml[data-dark] .comphead,html[data-dark] .hijri,html[data-dark] .srow.now .nm,\nhtml[data-dark] .pitem.now .n,html[data-dark] .pitem.now .t,html[data-dark] .readerbar .back,\nhtml[data-dark] .m22-hd b,/* النصوص الصغيرة الذهبية على الكحلي تبقى كريمي — الذهبي للأرقام والحالة النشطة بس */\nhtml[data-theme=\"navy\"] .grouphead,html[data-theme=\"navy\"] .sleepnote,html[data-theme=\"navy\"] .station-mode,html[data-theme=\"navy\"] .comphead,html[data-theme=\"navy\"] .hijri,html[data-theme=\"navy\"] .srow.now .nm,html[data-theme=\"navy\"] .pitem.now .n,html[data-theme=\"navy\"] .pitem.now .t,html[data-theme=\"navy\"] .readerbar .back,html[data-theme=\"navy\"] .m22-hd b{color:#EDE4D2 !important}\n";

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
