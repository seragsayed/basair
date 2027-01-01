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
