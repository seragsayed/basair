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
