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
