/* ==== layout.js ==== */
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

  /* ---------------- 6) الإعدادات: اختصارات الكيبورد مش للموبايل ---------------- */
  function fixSettings() {
    var v = document.getElementById("view-settings");
    if (!v || window.innerWidth > 820) return;
    all(".card", v).forEach(function (c) { if (/اختصارات الكيبورد/.test(T(c))) hide(c); });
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

;
/* ==== home3.js ==== */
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
  if(l){var w='./bundle-'+t+'.css?v=1'; if(l.getAttribute('href')!==w) l.setAttribute('href',w);}
  try{localStorage.setItem(KEY,t);}catch(e){}
  var b=$('mtSwitchBox');
  if(b){[].forEach.call(b.querySelectorAll('button[data-mt]'),function(x){x.classList.toggle('on',x.getAttribute('data-mt')===t);});}
}
window.__mt=mtApply;
function mtBuild(){
  var v=$('view-more'); if(!v||$('mtSwitchBox')) return;
  var d=document.createElement('div'); d.className='mt-switch'; d.id='mtSwitchBox';
  d.innerHTML='<div class="mt-lbl">الشكل</div><button type="button" data-mt="teal">كحلي + ذهبي</button><button type="button" data-mt="fajr">الفجر</button>';
  v.insertBefore(d,v.firstChild);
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
+'</svg><div class="hm-rt"><b id="hmCount">—</b><span>باقي على الأذان</span></div><div class="hm-dots" id="hmDots"></div></div>'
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
function t12(v){var m=String(v||'').match(/(\d{1,2}):(\d{2})/); if(!m) return String(v||''); var H=+m[1],M=m[2]; var h=H%12; if(h===0)h=12; var mer=(H<12?'\u0635':'\u0645'); return h+':'+M+' '+mer;}
function t24(v){var m=String(v||'').match(/(\d{1,2}):(\d{2})/); if(!m) return String(v||''); var H=+m[1]; return (H<10?'0':'')+H+':'+m[2];}
function t12b(v){var m=String(v||'').match(/(\d{1,2}):(\d{2})/); if(!m) return String(v||''); var H=+m[1],M=m[2]; var h=H%12; if(h===0)h=12; return h+':'+M;}
function toMin(v){var m=String(v||'').match(/(\d{1,2}):(\d{2})/);return m?(Number(m[1])*60+Number(m[2])):null;}
var NAMES=['فجر','شروق','ظهر','عصر','مغرب','عشاء'];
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
      h+='<div class="hm-pc'+(j===next?' on':'')+'" data-k="'+IDS[j]+'"><div class="ic">'+ICONS[j]+'</div><div class="n">'+NAMES[j]+'</div><div class="v">'+t24(t[IDS[j]])+'</div></div>';
    }
    pr.innerHTML=h; pr.setAttribute('data-sig',sig); fitRow(pr);
  } else if(pr){
    [].forEach.call(pr.children,function(c,idx){ c.classList.toggle('on', idx===next); });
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

;
/* ==== radio-sheet.js ==== */
/* راديو بصائر — شاشة منبثقة من تحت بشكل المرجع، وقرصين بيتلفّوا بالصبع (الصوت/المحطة). */
(function(){
  var NAVY='#142848', GOLD='#E0B024', CREAM='#F4F0E8', HAIR='rgba(14,33,51,.14)';
  var CSS=[
  '#rxs{position:fixed;inset:0;z-index:99990;display:none;direction:rtl}',
  '#rxs.on{display:block}',
  '#rxs .rxs-bd{position:absolute;inset:0;background:rgba(6,16,26,.5);opacity:0;transition:opacity .25s}',
  '#rxs.on .rxs-bd{opacity:1}',
  '#rxs .rxs-sheet{position:absolute;left:0;right:0;bottom:0;margin:0 auto;max-width:470px;background:'+CREAM+';',
  '  border-radius:24px 24px 0 0;padding:12px 14px calc(12px + env(safe-area-inset-bottom));',
  '  box-shadow:0 -20px 44px -22px rgba(6,16,26,.65);transform:translateY(103%);',
  '  transition:transform .3s cubic-bezier(.22,.8,.24,1);font-family:"El Messiri","Segoe UI",Tahoma,sans-serif;color:'+NAVY+'}',
  '#rxs.on .rxs-sheet{transform:translateY(0)}',
  '#rxs .rxs-grab{width:44px;height:4px;border-radius:3px;background:rgba(14,33,51,.18);margin:2px auto 8px}',
  '#rxs .rxs-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}',
  '#rxs .rxs-title{font-size:15px;font-weight:700}',
  '#rxs .rxs-chip{display:inline-flex;align-items:center;gap:6px;background:rgba(14,33,51,.07);',
  '  border-radius:999px;padding:5px 10px;font-size:11px;color:#3c4a58;max-width:46%}',
  '#rxs .rxs-chip i{width:6px;height:6px;border-radius:50%;background:#9aa5ae;flex:none}',
  '#rxs .rxs-chip.ok i{background:#1f8a5b}#rxs .rxs-chip.warn i{background:#b4762a}#rxs .rxs-chip.bad i{background:#a8322a}',
  '#rxs .rxs-x{width:30px;height:30px;border-radius:50%;border:1px solid '+HAIR+';background:#fff;color:'+NAVY+';',
  '  font-size:13px;line-height:1;display:flex;align-items:center;justify-content:center;padding:0}',
  '#rxs .rxs-fm{background:'+NAVY+';border-radius:16px;padding:10px 12px 12px;position:relative;overflow:hidden}',
  '#rxs .rxs-dial{direction:ltr;position:relative}',
  '#rxs .rxs-scale{display:flex;justify-content:space-between;font-size:9.5px;color:rgba(244,238,223,.62);padding:0 2px}',
  '#rxs .rxs-ticks{position:relative;height:16px;margin:3px 0 6px}',
  '#rxs .rxs-ticks i{position:absolute;top:0;width:1px;height:8px;background:rgba(244,238,223,.42)}',
  '#rxs .rxs-ticks i.b{height:13px;background:rgba(244,238,223,.7)}',
  '#rxs .rxs-needle{position:absolute;top:22px;width:2px;height:26px;background:'+GOLD+';border-radius:2px;',
  '  box-shadow:0 0 8px rgba(217,168,92,.9);transform:translateX(-50%);transition:left .2s}',
  '#rxs .rxs-fmrow{display:flex;align-items:center;gap:10px;margin-top:6px}',
  '#rxs .rxs-freq{font-size:15px;font-weight:700;color:'+GOLD+';font-variant-numeric:tabular-nums;flex:none}',
  '#rxs .rxs-nm{font-size:14px;font-weight:600;color:#F4EEDF;line-height:1.3}',
  '#rxs .rxs-sub{font-size:10.5px;color:rgba(244,238,223,.6);margin-top:2px}',
  '#rxs .rxs-grille{height:38px;margin:12px 2px 4px;border-radius:6px;',
  '  background-image:radial-gradient(rgba(14,33,51,.42) 1.1px,transparent 1.2px);background-size:9px 9px;background-position:2px 2px}',
  '#rxs .rxs-knobs{direction:rtl;display:flex;align-items:center;justify-content:space-between;gap:6px;margin:4px 6px 0}',
  '#rxs .rxs-knob{width:64px;height:64px;border-radius:50%;border:0;padding:0;position:relative;flex:none;',
  '  display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 38% 32%,#22405f,'+NAVY+' 72%);',
  '  box-shadow:0 8px 16px -10px rgba(14,33,51,.9),inset 0 1px 2px rgba(255,255,255,.18);touch-action:none;',
  '  cursor:grab}',
  '#rxs .rxs-knob i{position:absolute;left:50%;top:4px;width:2px;height:9px;border-radius:2px;background:'+GOLD+';',
  '  transform-origin:50% 28px;transform:translate(-50%,0) rotate(0deg);box-shadow:0 0 6px rgba(224,176,36,.8)}',
  '#rxs .rxs-kw{display:flex;flex-direction:column;align-items:center;gap:7px;flex:none}',
  '#rxs .rxs-kw>span{font-size:11px;color:'+NAVY+';white-space:nowrap}',
  '#rxs .rxs-knob svg{width:24px;height:24px;fill:none;stroke:'+GOLD+';stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
  '#rxs .rxs-play{width:74px;height:74px;border-radius:50%;border:0;padding:0;flex:none;background:'+GOLD+';',
  '  display:flex;align-items:center;justify-content:center;box-shadow:0 12px 22px -12px rgba(217,168,92,.95)}',
  '#rxs .rxs-play svg{width:26px;height:26px;fill:'+NAVY+';display:block}',
  '#rxs .rxs-foot{direction:ltr;display:flex;align-items:center;justify-content:space-between;margin:30px 4px 0;font-size:11px;color:'+NAVY+'}',
  '#rxs .rxs-star{width:30px;height:30px;border-radius:50%;border:1px solid '+HAIR+';background:#fff;color:'+NAVY+';font-size:14px;line-height:1;padding:0}',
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
    ['playing','pause','waiting','error','loadedmetadata'].forEach(function(ev){
      var a=audio(); if(a) a.addEventListener(ev,function(){ if(isOpen) sync(); });
    });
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
    var deg=-135+v*270;
    var k=document.querySelector('#rxsVol i'); if(k) k.style.transform='translate(-50%,0) rotate('+deg+'deg)';
    var p=document.querySelector('#rxsPct'); if(p) p.textContent=Math.round(v*100)+'%';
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
    var eF=document.getElementById('rxsFreq'); if(eF) eF.textContent=freqFor(i,n);
    var nd=document.getElementById('rxsNeedle'); if(nd) nd.style.left=(n>1?(i/(n-1))*100:28).toFixed(1)+'%';
    var kk=document.querySelector('#rxsSt i'); if(kk) kk.style.transform='translate(-50%,0) rotate('+(-135+(n>1?i/(n-1):0)*270)+'deg)';
    var chip=document.getElementById('rxsChip'), ct=document.getElementById('rxsChipT');
    if(chip&&ct){
      var cls='', txt='متوقف';
      var pb=document.getElementById('playBtn');
      if(pb&&pb.classList.contains('loading')){cls='warn';txt='يتصل…';}
      else if(a&&!a.paused){cls='ok';txt='يعمل';}
      else if(document.getElementById('retryBtn')&&document.getElementById('retryBtn').classList.contains('show')){cls='bad';txt='تعذّر التشغيل';}
      chip.className='rxs-chip '+cls; ct.textContent=txt;
    }
    var pp=document.getElementById('rxsPlayPath');
    if(pp) pp.setAttribute('d', (a&&!a.paused)?'M7 5h3.2v14H7zM13.8 5H17v14h-3.2z':'M8 5.4v13.2l11.2-6.6z');
    var st=document.getElementById('rxsStar');
    if(st&&rows[i]) st.classList.toggle('on', !!rows[i].querySelector('.star.on'));
    var v=document.querySelector('#rxsVol i'); if(v&&a) v.style.transform='translate(-50%,0) rotate('+(-135+a.volume*270)+'deg)';
    var pc=document.getElementById('rxsPct'); if(pc&&a) pc.textContent=Math.round(a.volume*100)+'%';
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
    injectCSS(); build(); stationRows();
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

;
/* ==== radio-hls.js ==== */
/* راديو بصائر — HLS رسمي لمحطة القاهرة مع fallback لـradiojar.
   hls.js كسول. على iOS التشغيل أصلي. أي كتابة داخلية على src متعديش الـoverride. */
(function(){
  var HLS_URL='https://service.webvideocore.net/CL1olYogIrDWvwqiIKK7eCxOS4PStqG9DuEjAr2ZjZQtvS3d4y9r0cvRhvS17SGN/a_7a4vuubc6mo8.m3u8';
  var CDN='https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';
  var LIVE=/(radiojar|itworkscdn|osina|streamerr|mp3quran)/i;
  var loading=false, hls=null, original=null, usingHls=false, internal=false;

  function audio(){ return document.getElementById('audio'); }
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
  function startHls(a, mp3){
    original=mp3;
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
          if(v && LIVE.test(v) && isCairo()){ startHls(a,v); return; }
          d.set.call(a,v);
        }
      });
    }catch(e){}
    a.addEventListener('stalled',function(){ retry(a); });
    a.addEventListener('error',function(){ if(usingHls) fallback(a); });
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
    window.__radioHls={usingHls:function(){ return usingHls; },url:function(){ return HLS_URL; },fallback:function(){ fallback(a); }};
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
