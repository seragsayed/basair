/* ==== design-system.js ==== */
/* ============================================================================
   design-system.js — مسار ١: الجزء الحيّ من نظام التصميم
   شغلته حاجتين بس:
     ١) بيستبدل الرموز النصية (۩ ◉ ✧ ⚙ ★ ❁ ⌂ ⌕ ♥ ✕) بأيقونات SVG inline
        بتاخد اللون من العنصر نفسه (currentColor). بيشتغل مرة عند التحميل
        وبعد كده بيراقب أي HTML جديد (قوايم بتترسم من JS) من غير ما يلمس
        صفحة المصحف ولا التفسير.
     ٢) حالات التحميل: DS.loading(zorar, true/false) بتحط سبينر جوّه الزرار،
        ومربوطة تلقائيًا بمشغّلات الصوت (بفرّغ/بيحمّل).

   مفيش أي وظيفة قديمة اتغيّرت: الأيقونات بصرية بس، والكلاسات القديمة شغالة.
   ============================================================================ */
(function(){
  "use strict";

  var ICONS = {
    "mushaf": {d:"<path d=\"M4 5.6c3-1 6-1 8 .8 2-1.8 5-1.8 8-.8V19c-3-1-6-1-8 .8-2-1.8-5-1.8-8-.8z\"/><path d=\"M12 6.4v13.4\"/>", f:false},
    "radio": {d:"<circle cx=\"12\" cy=\"12\" r=\"2.6\"/><path d=\"M7.4 7.4a6.5 6.5 0 0 0 0 9.2M16.6 7.4a6.5 6.5 0 0 1 0 9.2\"/><path d=\"M4.6 4.6a10.4 10.4 0 0 0 0 14.8M19.4 4.6a10.4 10.4 0 0 1 0 14.8\"/>", f:false},
    "adhkar": {d:"<path d=\"M12 2.8v2.4\"/><circle cx=\"12\" cy=\"8\" r=\"2.1\"/><circle cx=\"12\" cy=\"13.4\" r=\"2.1\"/><circle cx=\"12\" cy=\"18.8\" r=\"2.1\"/><path d=\"M9.9 21.4h4.2\"/>", f:false},
    "prayer": {d:"<circle cx=\"12\" cy=\"12\" r=\"8.2\"/><path d=\"M12 7.4V12l3.1 1.9\"/>", f:false},
    "search": {d:"<circle cx=\"11\" cy=\"11\" r=\"6.4\"/><path d=\"M15.8 15.8 20.4 20.4\"/>", f:false},
    "play": {d:"<path d=\"M8 5.14v13.72c0 .8.87 1.3 1.56.9l11-6.86a1.05 1.05 0 0 0 0-1.8l-11-6.86A1.05 1.05 0 0 0 8 5.14z\"/>", f:true},
    "pause": {d:"<path d=\"M7 5h3.2v14H7zM13.8 5H17v14h-3.2z\"/>", f:true},
    "next": {d:"<path d=\"M15 5l-7 7 7 7\"/>", f:false},
    "prev": {d:"<path d=\"M9 5l7 7-7 7\"/>", f:false},
    "star": {d:"<path d=\"M12 3.4 13.9 9h5.7l-4.6 3.4 1.8 5.6L12 14.6 7.2 18l1.8-5.6L4.4 9h5.7z\"/>", f:false},
    "star-fill": {d:"<path d=\"M12 3.4 13.9 9h5.7l-4.6 3.4 1.8 5.6L12 14.6 7.2 18l1.8-5.6L4.4 9h5.7z\"/>", f:true},
    "heart": {d:"<path d=\"M12 20.5S4 15 4 9.6A4.4 4.4 0 0 1 12 6.9a4.4 4.4 0 0 1 8 2.7c0 5.4-8 10.9-8 10.9z\"/>", f:false},
    "share": {d:"<circle cx=\"18\" cy=\"5\" r=\"2.4\"/><circle cx=\"6\" cy=\"12\" r=\"2.4\"/><circle cx=\"18\" cy=\"19\" r=\"2.4\"/><path d=\"M8.2 10.9 15.8 6.2M8.2 13.1l7.6 4.7\"/>", f:false},
    "qibla": {d:"<circle cx=\"12\" cy=\"12\" r=\"8.2\"/><path d=\"M15.2 8.8 10 10.6 8.8 15.2 14 13.4z\"/>", f:false},
    "settings": {d:"<circle cx=\"12\" cy=\"12\" r=\"3.1\"/><path d=\"M19.3 14.2a7.7 7.7 0 0 0 0-4.4l1.6-1.2-1.6-2.8-1.9.8a7.7 7.7 0 0 0-3.8-2.2L13.2 2.4h-2.4l-.4 2a7.7 7.7 0 0 0-3.8 2.2l-1.9-.8L3.1 8.6l1.6 1.2a7.7 7.7 0 0 0 0 4.4l-1.6 1.2 1.6 2.8 1.9-.8a7.7 7.7 0 0 0 3.8 2.2l.4 2h2.4l.4-2a7.7 7.7 0 0 0 3.8-2.2l1.9.8 1.6-2.8z\"/>", f:false},
    "mic": {d:"<rect x=\"9.2\" y=\"2.8\" width=\"5.6\" height=\"10.4\" rx=\"2.8\"/><path d=\"M5.8 11.4a6.2 6.2 0 0 0 12.4 0M12 17.6V21M9 21h6\"/>", f:false},
    "story": {d:"<path d=\"M4.4 4.6h6.2a3 3 0 0 1 3 3V20a2.4 2.4 0 0 0-2.4-2.4H4.4z\"/><path d=\"M19.6 4.6h-3.2a3 3 0 0 0-3 3V20a2.4 2.4 0 0 1 2.4-2.4h3.8z\"/>", f:false},
    "home": {d:"<path d=\"M12 3.4 3.1 11.3h2.6v9.3h5.1v-5.3h2.4v5.3h5.1v-9.3h2.6z\"/>", f:false},
    "alert": {d:"<circle cx=\"12\" cy=\"12\" r=\"8.4\"/><path d=\"M12 7.8v5.2\"/><path d=\"M12 16.4v.1\"/>", f:false},
    "check": {d:"<path d=\"M4.8 12.6l4.4 4.4 10-10.2\"/>", f:false},
    "info": {d:"<circle cx=\"12\" cy=\"12\" r=\"8.4\"/><path d=\"M12 11v5.2\"/><path d=\"M12 7.8v.1\"/>", f:false},
    "queue": {d:"<path d=\"M4 7h10M4 12h10M4 17h6\"/><path d=\"M17.6 10.4v6.2\"/><path d=\"M15.2 14.4l2.4 2.4 2.4-2.4\"/>", f:false},
    "chevron": {d:"<path d=\"M15 5l-7 7 7 7\"/>", f:false},
    "close": {d:"<path d=\"M6 6l12 12M18 6L6 18\"/>", f:false},
  };

  /* ---------- ١) الأيقونات ---------- */
  function svg(name){
    var it = ICONS[name] || ICONS.chevron;
    var ns = "http://www.w3.org/2000/svg";
    var el = document.createElementNS(ns, "svg");
    el.setAttribute("viewBox", "0 0 24 24");
    el.setAttribute("class", "ds-svg");
    el.setAttribute("aria-hidden", "true");
    el.setAttribute("focusable", "false");
    if(it.f) el.setAttribute("data-fill", "1");
    el.innerHTML = it.d;
    return el;
  }

  /* الرمز النصي → اسم الأيقونة */
  var GLYPHS = {
    "\u06E9": "mushaf",      /* ۩ */
    "\u25C9": "radio",       /* ◉ */
    "\u2727": "qibla",       /* ✧ */
    "\u2699": "settings",    /* ⚙ */
    "\u2605": "star",        /* ★ */
    "\u2606": "star",        /* ☆ */
    "\u2741": "adhkar",      /* ❁ */
    "\u2302": "home",        /* ⌂ */
    "\u2315": "search",      /* ⌕ */
    "\u2665": "heart",       /* ♥ */
    "\u2715": "close",       /* ✕ */
    "\u00D7": "close"        /* × — بس لو كانت لوحدها في الزرار */
  };

  /* حاجات ليها أيقونة من CSS (mask) — منلمسهاش هنا، وكمان صفحة المصحف والتفسير */
  var SKIP = ".splogo,.vhglyph,.star,#readerView,.qtext,.tafpanel,#tafPanel,#tafBody,#tafAyah," +
             ".m22-sheet,.m22-back,.mushaf-page,.spchip,.speedrow";

  function replaceIn(node){
    if(!node || node.nodeType !== 3) return false;
    var raw = node.nodeValue;
    if(!raw) return false;
    var t = raw.trim();
    if(!t) return false;
    var name = GLYPHS[t];
    var cut = 0;
    if(name){ cut = raw.indexOf(t) + t.length; }               /* الرمز لوحده في العنصر */
    else if(t.charAt(0) === "\u2605" && t.charAt(1) === " "){   /* ★ في أول نص زي «★ للمفضلة» */
      name = "star"; cut = raw.indexOf("\u2605") + 1;
    }
    if(!name) return false;
    var parent = node.parentNode;
    if(!parent || (parent.closest && parent.closest(SKIP))) return false;
    var frag = document.createDocumentFragment();
    var start = raw.indexOf(t) >= 0 ? raw.indexOf(t) : 0;
    if(start > 0) frag.appendChild(document.createTextNode(raw.slice(0, start)));
    frag.appendChild(svg(name));
    var rest = raw.slice(cut).replace(/^\s+/, "");
    if(rest) frag.appendChild(document.createTextNode(" " + rest));
    parent.replaceChild(frag, node);
    return true;
  }

  function scan(root){
    if(!root || root.nodeType !== 1 || !root.isConnected) return;
    if(root.closest && root.closest(SKIP)) return;
    var kids = root.childNodes;
    for(var i = kids.length - 1; i >= 0; i--){
      if(kids[i].nodeType === 3) replaceIn(kids[i]);
    }
    if(!root.querySelectorAll) return;
    var all = root.querySelectorAll("*");
    for(var j = 0; j < all.length; j++){
      var el = all[j];
      if(el.closest && el.closest(SKIP)) continue;
      var ch = el.childNodes;
      for(var k = ch.length - 1; k >= 0; k--){
        if(ch[k].nodeType === 3) replaceIn(ch[k]);
      }
    }
  }

  var queued = [];
  var raf = 0;
  function flush(){
    raf = 0;
    var list = queued; queued = [];
    for(var i = 0; i < list.length; i++){ scan(list[i]); emptyIcons(list[i]); }
  }
  function enqueue(el){
    if(!el) return;
    if(queued.indexOf(el) > -1) return;
    queued.push(el);
    if(!raf) raf = requestAnimationFrame(flush);
  }

  function startObserver(){
    if(!window.MutationObserver) return;
    var mo = new MutationObserver(function(muts){
      for(var i = 0; i < muts.length; i++){
        var add = muts[i].addedNodes;
        for(var j = 0; j < add.length; j++){
          if(add[j].nodeType === 1) enqueue(add[j]);
        }
      }
    });
    mo.observe(document.body, {childList: true, subtree: true});
  }

  /* ---------- ٢) حالات التحميل ---------- */
  function loading(target, on){
    var list = !target ? [] : (target.nodeType === 1 ? [target] : Array.prototype.slice.call(target));
    for(var i = 0; i < list.length; i++){
      var el = list[i];
      if(!el || !el.classList) continue;
      if(on){ el.classList.add("ds-loading"); el.setAttribute("aria-busy", "true"); }
      else { el.classList.remove("ds-loading"); el.removeAttribute("aria-busy"); }
    }
  }

  /* المشغّلات: أول ما الصوت يفرّغ أو يحمّل، الزرار بيلفّ — وأول ما يشتغل بيرجع */
  function bindAudio(){
    var pairs = [
      ["audio", ["playBtn", "homePlayBtn", "miniBtn"]],
      ["qAudio", ["qPlayBtn"]]
    ];
    pairs.forEach(function(pair){
      var a = document.getElementById(pair[0]);
      if(!a) return;
      var btns = pair[1].map(function(id){ return document.getElementById(id); }).filter(Boolean);
      if(!btns.length) return;
      var timer = 0;
      function on(){ loading(btns, true); clearTimeout(timer); timer = setTimeout(function(){ loading(btns, false); }, 12000); }
      function off(){ clearTimeout(timer); loading(btns, false); }
      a.addEventListener("waiting", on);
      a.addEventListener("loadstart", on);
      a.addEventListener("playing", off);
      a.addEventListener("canplay", off);
      a.addEventListener("pause", off);
      a.addEventListener("ended", off);
      a.addEventListener("error", off);
    });
  }

  /* ---------- ٣) الحالات والرسائل ---------- */
  function mk(tag, cls, txt){
    var e = document.createElement(tag);
    if(cls) e.className = cls;
    if(txt != null) e.textContent = txt;
    return e;
  }

  /* توست موحّد: نجاح (✓) / خطأ (!) / معلومة (i) — بيستخدم #toast الموجود */
  var toastTimer = 0;
  function toast(text, type){
    var el = document.getElementById("toast");
    if(!el) return;
    el.textContent = text || "";
    if(type) el.setAttribute("data-type", type); else el.removeAttribute("data-type");
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ el.classList.remove("show"); }, 2400);
  }

  /* تصنيف توستات التطبيق القديمة من نصها — نجاح / خطأ — عشان تاخد أيقونة */
  var OK_WORDS = ["اتضافت","اتشالت","اتمسح","اتنقل","اتنسخ","اتصدّر","تم النسخ","تم الحفظ","تم","أُضيف","تمت الإضافة","تم الحذف","حُذف","نُقل","نُسخ","حُفظ"];
  var ERR_WORDS = ["فشل", "تعذّر", "لا يوجد اتصال", "خطأ", "حدثت مشكلة"];
  function classifyToast(){
    var el = document.getElementById("toast");
    if(!el || el.hasAttribute("data-type")) return;
    var t = el.textContent || "";
    for(var i = 0; i < ERR_WORDS.length; i++) if(t.indexOf(ERR_WORDS[i]) > -1){ el.setAttribute("data-type", "err"); return; }
    for(var j = 0; j < OK_WORDS.length; j++) if(t.indexOf(OK_WORDS[j]) > -1){ el.setAttribute("data-type", "ok"); return; }
  }

  /* تأكيد قبل الحذف — شيت من تحت، بيرجّع Promise<boolean> */
  function confirmSheet(opt){
    opt = opt || {};
    return new Promise(function(resolve){
      var back = mk("div", "ds-confirm-back");
      var box = mk("div", "ds-confirm");
      box.setAttribute("role", "alertdialog");
      box.setAttribute("aria-modal", "true");
      box.setAttribute("aria-label", opt.title || "تأكيد");
      var cancel = mk("button", null, opt.cancel || "إلغاء");
      var ok = mk("button", "ds-ok", opt.ok || "تأكيد");
      var row = mk("div", "ds-confirm-btns");
      row.appendChild(cancel);
      row.appendChild(ok);
      box.appendChild(mk("h3", null, opt.title || "متأكد؟"));
      if(opt.text) box.appendChild(mk("p", null, opt.text));
      box.appendChild(row);
      back.appendChild(box);
      document.body.appendChild(back);
      cancel.focus();
      function done(v){
        document.removeEventListener("keydown", onKey);
        if(back.parentNode) back.parentNode.removeChild(back);
        resolve(v);
      }
      function onKey(e){ if(e.key === "Escape" || e.keyCode === 27){ e.preventDefault(); done(false); } }
      cancel.addEventListener("click", function(){ done(false); });
      ok.addEventListener("click", function(){ done(true); });
      back.addEventListener("click", function(e){ if(e.target === back) done(false); });
      document.addEventListener("keydown", onKey);
    });
  }

  /* الأزرار اللي بتمسح حاجة: تأكيد قبل التنفيذ */
  var CONFIRMS = {
    resetBtn: {title: "تصفير كل البيانات", text: "سيُمسح كل شيء: المفضلة، وآخر موضع قراءة، والإحصائيات والإعدادات. لا يمكن التراجع.", ok: "امسح"},
    resetStatsBtn: {title: "تصفير الإحصائيات", text: "عدد الصفحات والآيات والأيام المتتابعة سيعود صفرًا.", ok: "صفّر"},
    clearPosBtn: {title: "مسح آخر موضع قراءة", text: "لن يظهر «أكمل من حيث توقفت» مرة أخرى حتى تفتح صفحة جديدة.", ok: "امسح"},
    axQClear: {title: "مسح قائمة الاستماع", text: "سيُحذف كل ما في القائمة.", ok: "امسح"}
  };
  var CONFIRM_SEL = "#resetBtn,#resetStatsBtn,#clearPosBtn,#axQClear,[data-ds-confirm]";
  var bypass = null;
  function bindConfirms(){
    document.addEventListener("click", function(e){
      var t = e.target && e.target.closest ? e.target.closest(CONFIRM_SEL) : null;
      if(!t) return;
      if(bypass === t){ bypass = null; return; }
      e.preventDefault();
      e.stopImmediatePropagation();
      var cfg = CONFIRMS[t.id] || {
        title: t.getAttribute("data-ds-title") || "متأكد؟",
        text: t.getAttribute("data-ds-text") || "",
        ok: t.getAttribute("data-ds-ok") || "تأكيد"
      };
      confirmSheet(cfg).then(function(ok){
        if(!ok) return;
        bypass = t;
        t.dispatchEvent(new MouseEvent("click", {bubbles: true, cancelable: true, view: window}));
        bypass = null;
      });
    }, true);
  }

  /* Skeleton للقوايم */
  function skeleton(host, rows){
    if(!host) return;
    var old = host.querySelector(".ds-skel");
    if(old) old.parentNode.removeChild(old);
    var n = rows | 0;
    if(!n){ host.removeAttribute("aria-busy"); host.classList.remove("ds-skel-host"); return; }
    var wrap = mk("div", "ds-skel");
    wrap.setAttribute("aria-hidden", "true");
    for(var i = 0; i < n; i++){
      var r = mk("div", "ds-skel-row");
      r.appendChild(mk("i", "ds-sk-av"));
      var lines = mk("div", "ds-sk-lines");
      lines.appendChild(mk("i", "ds-sk-l1"));
      lines.appendChild(mk("i", "ds-sk-l2"));
      r.appendChild(lines);
      wrap.appendChild(r);
    }
    host.classList.add("ds-skel-host");
    host.setAttribute("aria-busy", "true");
    host.appendChild(wrap);
  }

  /* حالة فاضية موحّدة: أيقونة + سطر + زرار واحد */
  function empty(host, opt){
    if(!host) return;
    opt = opt || {};
    host.innerHTML = "";
    var wrap = mk("div", "ds-empty");
    if(opt.icon) wrap.setAttribute("data-ds-empty", opt.icon);
    if(opt.text) wrap.appendChild(mk("div", null, opt.text));
    if(opt.action && opt.action.label){
      var b = mk("button", "ds-empty-btn", opt.action.label);
      if(opt.action.onClick) b.addEventListener("click", opt.action.onClick);
      wrap.appendChild(b);
    }
    host.appendChild(wrap);
  }

  /* ---------- ٤) إمكانية الوصول ---------- */
  var LABELS = {
    homePlayBtn: "تشغيل أو إيقاف البث", homeShare: "مشاركة التطبيق", homeBell: "تنبيه الأذان",
    playBtn: "تشغيل أو إيقاف البث", miniBtn: "تشغيل أو إيقاف", miniOpen: "فتح المشغل",
    shareAyah: "مشاركة الآية", uniClear: "مسح البحث", compClose: "إغلاق",
    qPlayBtn: "تشغيل التلاوة", readerBack: "رجوع", qExit: "خروج من وضع القراءة"
  };
  function a11y(root){
    Object.keys(LABELS).forEach(function(id){
      var el = document.getElementById(id);
      if(el && !el.getAttribute("aria-label")) el.setAttribute("aria-label", LABELS[id]);
    });
    var t = document.getElementById("toast");
    if(t && !t.getAttribute("aria-live")){ t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); }
    var live = document.querySelectorAll(".status,.sleepnote,.ds-msg");
    for(var i = 0; i < live.length; i++){
      if(!live[i].getAttribute("aria-live")) live[i].setAttribute("aria-live", "polite");
    }
    if(!root || !root.querySelectorAll) return;
    var btns = root.querySelectorAll("button");
    for(var j = 0; j < btns.length; j++){
      var b = btns[j];
      if(b.getAttribute("aria-label") || b.getAttribute("title")) continue;
      if((b.textContent || "").trim()) continue;
      var lbl = b.getAttribute("data-ds-label");
      if(lbl) b.setAttribute("aria-label", lbl);
    }
  }

  /* أيقونة الحالة الفاضية حسب النص */
  function emptyIcons(root){
    var list = [];
    if(root && root.nodeType === 1 && root.classList && root.classList.contains("dempty")) list.push(root);
    if(root && root.querySelectorAll) list = list.concat(Array.prototype.slice.call(root.querySelectorAll(".dempty")));
    list.forEach(function(d){
      if(d.hasAttribute("data-ds-empty")) return;
      var t = d.textContent || "";
      var k = /مفضل/.test(t) ? "star" : (/قائمة|انتظار|استمع/.test(t) ? "queue" : (/إذاع|بث|راديو/.test(t) ? "radio" : "search"));
      d.setAttribute("data-ds-empty", k);
    });
  }

  /* ---------- ٥) التشغيل ---------- */
  function boot(){
    scan(document.body);
    startObserver();
    bindAudio();
    bindConfirms();
    a11y(document.body);
    emptyIcons(document.body);
    var t = document.getElementById("toast");
    if(t && window.MutationObserver){
      new MutationObserver(classifyToast).observe(t, {childList: true, characterData: true, subtree: true});
    }
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.DS = {
    icon: svg,
    html: function(name){ return svg(name).outerHTML; },
    loading: loading,
    toast: toast,
    confirm: confirmSheet,
    skeleton: skeleton,
    empty: empty,
    a11y: a11y,
    scan: scan,
    names: Object.keys(ICONS)
  };
})();

;
/* ==== home-extra.js ==== */
/* ============================================================================
   home-extra.js — مسار ٢: الرئيسية والتنقل (وظيفة ومنطق فقط)

   مفيش أي ستايل جديد في الملف ده. كل عنصر بيستخدم أصناف موجودة في التطبيق:
     .v2-strip / .hero / .hsearch / .contcard + .crow / .duo + .dcard + .ditem
     .s-home-verse (كارت آية اليوم) / .nav + .lbl / .morelist

   اللي بيعمله:
     1) ترتيب الرئيسية: المواقيت → الصلاة الجاية → «استكمل آخر حاجة» → البث المباشر → الباقي
     2) «استكمل آخر حاجة»: بيعيد استخدام كارت #contCard بتاع التطبيق (صفحة/سورة/إذاعة)
        وبيضيف عليه صف «قصة» من localStorage — والكارت بيختفي لو مفيش حاجة.
     3) «الأكثر استماعاً»: عدّاد تشغيل محلي (localStorage) تحت «مؤخرًا».
     4) «ذكر اليوم»: بيقرا نص الذكر من ملف الأذكار اللي جوه app.js نفسه (مفيش نص مكتوب هنا).
     5) التنقل السفلي: البث · المصحف · الأذكار · المواقيت · المزيد
     6) «المزيد» مرتب حسب الاستخدام المحلي، والإعدادات آخر حاجة دايماً.
     7) مدخل بحث فوق كل الشاشات الرئيسية (بصفحة البحث الموحّد الموجودة).

   الربط: window.QR (حالة/تنقّل/فتح سورة) و window.QRA (عناصر الصوت) — قراءة وتسجيل عدّاد بس.
   ============================================================================ */
(function () {
  "use strict";
  if (window.__hn) return;
  window.__hn = 1;

  var W = window;
  var QR = W.QR || {};
  var QRA = W.QRA || {};

  function $(id) { return document.getElementById(id); }
  function all(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }
  function mk(tag, cls, html) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    if (html != null) d.innerHTML = html;
    return d;
  }
  function on(el, ev, fn, opt) { if (el) el.addEventListener(ev, fn, opt); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function n2(x) { return String(x == null ? "" : x).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }); }

  /* ---------------- جسور app.js ---------------- */
  function stateObj() { try { return QR.state ? QR.state() : null; } catch (e) { return null; } }
  function S() { var s = stateObj(); return s && s.S ? s.S : null; }
  function saveS() { try { if (QR.save) QR.save(); } catch (e) { } }
  function showView(v, k) { try { return QR.showView ? QR.showView(v, k) : null; } catch (e) { } }
  function surahNo(v) {
    if (v && typeof v === "object") return v.number || v.num || v.n || v.id || v.surah || 1;
    var k = parseInt(v, 10);
    return isFinite(k) && k > 0 ? k : 1;
  }
  function surahName(n) {
    var k = surahNo(n);
    try { var v = QR.surahName ? QR.surahName(k) : String(k); return String(v == null ? k : v); } catch (e) { return String(k); }
  }
  function openSurah(n, a) { try { if (QR.openSurah) return QR.openSurah(n, a); } catch (e) { } }
  function stations() { try { return (QRA.stations && QRA.stations()) || []; } catch (e) { return []; } }
  function stationById(id) {
    var arr = stations();
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  }
  function activeView() {
    var v = document.querySelector(".view.active");
    return v ? v.id.replace("view-", "") : "home";
  }

  /* ---------------- تخزين محلي ---------------- */
  var KEY = "qr_hn_v1";
  var D = (function () {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { }
    if (!d || typeof d !== "object") d = {};
    if (!d.plays || typeof d.plays !== "object") d.plays = {};
    if (!d.more || typeof d.more !== "object") d.more = {};
    var bad = [];
    for (var k in d.plays) {
      var p = d.plays[k];
      if (!p || k.indexOf("[object") > -1 || String(p.name || "").indexOf("[object") > -1) bad.push(k);
    }
    for (var i = 0; i < bad.length; i++) delete d.plays[bad[i]];
    return d;
  })();
  function saveD() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { } }

  function dayKey(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }
  function times(n) {
    if (n === 1) return "مرة واحدة";
    if (n === 2) return "مرتين";
    if (n >= 3 && n <= 10) return n + " مرات";
    return n + " مرة";
  }
  function relTime(ts) {
    if (!ts) return "";
    var m = Math.floor((Date.now() - ts) / 60000);
    if (m < 1) return " · الآن";
    if (m < 60) return " · من " + m + " دقيقة";
    var h = Math.floor(m / 60);
    if (h < 24) return " · من " + h + " ساعة";
    var d = Math.floor(h / 24);
    if (d === 1) return " · أمس";
    if (d < 30) return " · من " + d + " يوم";
    return "";
  }

  var IC = {
    play: '<svg viewBox="0 0 24 24"><path d="M8 5.6v12.8L19 12z"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M4 5.6c3-1 6-1 8 .8 2-1.8 5-1.8 8-.8V19c-3-1-6-1-8 .8-2-1.8-5-1.8-8-.8z"/><path d="M12 6.4v13.4"/></svg>',
    radio: '<svg viewBox="0 0 24 24"><path d="M8 5.4v13.2l11.2-6.6z"/></svg>',
    story: '<svg viewBox="0 0 24 24"><path d="M4 6.4h16v9.2H13l-4 3.4v-3.4H4z"/></svg>'
  };

  /* ==========================================================================
     ١) ترتيب الرئيسية
     ========================================================================== */
  function isBefore(a, b) {
    var n = a.nextSibling;
    while (n) { if (n === b) return true; n = n.nextSibling; }
    return false;
  }
  function orderHome() {
    var home = $("view-home");
    if (!home) return;
    var strip = home.querySelector(".v2-strip");
    var cont = $("contCard");
    var hero = home.querySelector("section.hero");
    var search = $("homeSearchBtn");
    var verse = $("sHomeVerse");
    var dhikr = $("hnDhikr");
    var duo = home.querySelector(".duo");
    var most = $("hnMost");
    var tiles = home.querySelector(".v2-tiles");
    var secttl = home.querySelector(".secttl");
    var stlist = home.querySelector(".stlist");

    /* لو حاجة منهم مش موجودة (عنصر مقفول/متشال) بنكمل بالباقي من غير فراغ */
    var seq = [strip, cont, hero, search, verse, dhikr, duo, most, tiles, secttl, stlist].filter(function (x) {
      return !!x;
    });
    for (var i = 0; i < seq.length - 1; i++) {
      var a = seq[i], b = seq[i + 1];
      if (!a || !b || a === b || a.parentNode !== home || b.parentNode !== home) continue;
      if (!isBefore(a, b)) home.insertBefore(a, b);
    }
    /* أي حاجة معروفة اتشالت من الصفحة (زي آية اليوم لو النص مش موجود) */
    [verse, dhikr].forEach(function (el) {
      if (el && !el.parentNode) el.style.display = "none";
    });
  }

  /* ==========================================================================
     ٢) «استكمل آخر حاجة» — بيعيد استخدام #contCard + صف القصة
     ========================================================================== */
  var syncing = false;
  function storyRow() {
    var box = $("contCard"), host = $("contRows");
    if (!box || !host) return;
    var wrap = $("hnStoryRow");
    if (!wrap) {
      wrap = mk("div");
      wrap.id = "hnStoryRow";
      if (host.nextSibling) host.parentNode.insertBefore(wrap, host.nextSibling);
      else host.parentNode.appendChild(wrap);
    }
    var s = S(), l = (s && s.last) || {};
    if (!l.story || !l.storyTs) { wrap.innerHTML = ""; syncResume(); return; }
    wrap.innerHTML =
      '<button class="crow" id="hnStoryBtn" type="button">' +
      '<span class="cic">' + IC.story + '</span>' +
      '<span class="ctxt"><b>' + esc(l.storyName || "قصة") + '</b>' +
      '<span>قصة' + relTime(l.storyTs) + '</span></span>' +
      '<span class="cgo">كمّل</span>' +
      '</button>';
    on($("hnStoryBtn"), "click", function () { openStoryById(l.story, l.storySeries); });
    syncResume();
  }
  function syncResume() {
    if (syncing) return;
    var box = $("contCard"), host = $("contRows"), wrap = $("hnStoryRow");
    if (!box) return;
    var appRows = host ? host.children.length : 0;
    var myRows = wrap ? wrap.children.length : 0;
    var want = (appRows + myRows) ? "block" : "none";
    if (box.style.display !== want) {
      syncing = true;
      box.style.display = want;
      syncing = false;
    }
  }
  function bindResumeWatch() {
    var box = $("contCard"), host = $("contRows");
    if (!box) return;
    if (window.MutationObserver) {
      new MutationObserver(syncResume).observe(box, { attributes: true, attributeFilter: ["style"] });
      if (host) new MutationObserver(function () { storyRow(); labelContinue(); }).observe(host, { childList: true });
    }
    var head = box.querySelector(".conthd span");
    if (head) head.textContent = "استكمل آخر شيء";
    storyRow();
    labelContinue();
  }
  /* صفوف التطبيق (صفحة/سورة/إذاعة) تاخد نفس زرار «كمّل» بتاع صف القصة */
  function labelContinue() {
    var host = $("contRows");
    if (!host) return;
    all(".crow .cgo", host).forEach(function (c) {
      if (c.textContent !== "كمّل") c.textContent = "كمّل";
    });
  }

  function openStoryById(id, series) {
    if (!id) return;
    showView("stories");
    setTimeout(function () {
      var key = series || String(id).replace(/-\d+$/, "");
      /* القصص بترسم على دفعات (بند ١٣٣): نرسم لحد الصف المطلوب قبل ما ندوس عليه */
      if (window.QRLazy) QRLazy.ensureKey($("storyList"), key);
      var el = document.querySelector('#storyList [data-story="' + key + '"]');
      if (el) { el.click(); return; }
      if (window.QRLazy) QRLazy.ensureKey($("storyList"), id);
      el = document.querySelector('#storyList [data-story="' + id + '"]');
      if (el) el.click();
    }, 140);
  }

  /* ==========================================================================
     ٣) «الأكثر استماعاً» — عدّاد تشغيل محلي
     ========================================================================== */
  function playKey(p) { return p.kind + ":" + p.id + (p.sub ? ":" + p.sub : ""); }
  function countPlay(info) {
    if (!info || !info.id) return;
    var k = playKey(info);
    var p = D.plays[k];
    if (!p) p = D.plays[k] = { n: 0 };
    p.n = (p.n || 0) + 1;
    p.ts = Date.now();
    p.name = info.name;
    p.kind = info.kind;
    p.id = info.id;
    if (info.sub) p.sub = info.sub;
    if (info.series) p.series = info.series;
    saveD();
    renderMost();
  }
  var lastPlayed = {};
  function hookAudio(audioEl, slot, resolve) {
    if (!audioEl || audioEl.__hnHooked) return;
    audioEl.__hnHooked = 1;
    on(audioEl, "play", function () {
      var info = null;
      try { info = resolve(); } catch (e) { info = null; }
      if (!info) return;
      var k = playKey(info);
      if (lastPlayed[slot] === k) return;   /* نفس العنصر شغال بالفعل — مش تشغيل جديد */
      lastPlayed[slot] = k;
      countPlay(info);
    });
  }
  function radioInfo() {
    var s = S();
    if (!s || !s.station) return null;
    var st = stationById(s.station);
    if (!st) return null;
    if (st.type === "reciter") {
      var stt = stateObj();
      var sn = surahNo(stt && stt.surah);
      return { kind: "reciter", id: st.id, sub: String(sn), name: st.name + " — سورة " + surahName(sn) };
    }
    return { kind: "radio", id: st.id, name: st.name };
  }
  function quranInfo() {
    var stt = stateObj();
    if (!stt || !stt.surah) return null;
    var sn = surahNo(stt.surah);
    return { kind: "quran", id: String(sn), name: "سورة " + surahName(sn) };
  }
  function storyInfo() {
    var box = $("storyText");
    var id = box ? box.getAttribute("data-story") : "";
    if (!id) return null;
    var t = box.querySelector(".stitle");
    var name = t ? t.textContent.replace(/\s+/g, " ").trim() : "";
    return { kind: "story", id: id, series: String(id).replace(/-\d+$/, ""), name: name || "قصة" };
  }
  function hookPlays() {
    try { hookAudio(QRA.audio, "radio", radioInfo); } catch (e) { }
    try { hookAudio(QRA.qAudio, "quran", quranInfo); } catch (e) { }
    try { hookAudio(QRA.storyAudio && QRA.storyAudio(), "story", storyInfo); } catch (e) { }

    /* «آخر قصة» لكارت استكمل آخر حاجة */
    var sa = null;
    try { sa = QRA.storyAudio && QRA.storyAudio(); } catch (e) { }
    if (sa && !sa.__hnStoryLast) {
      sa.__hnStoryLast = 1;
      on(sa, "play", function () {
        var info = storyInfo();
        var s = S();
        if (!info || !s) return;
        if (!s.last) s.last = {};
        s.last.story = info.id;
        s.last.storySeries = info.series;
        s.last.storyName = info.name;
        s.last.storyTs = Date.now();
        saveS();
        storyRow();
      });
    }
  }

  function kindWord(p) {
    if (p.kind === "radio") return "إذاعة";
    if (p.kind === "reciter") return "تلاوة";
    if (p.kind === "quran") return "مصحف";
    if (p.kind === "story") return "قصة";
    return "تشغيل";
  }
  function renderMost() {
    var home = $("view-home");
    var duo = home ? home.querySelector(".duo") : null;
    if (!home || !duo) return;
    var host = $("hnMost");
    if (!host) {
      host = mk("div", "dcard");
      host.id = "hnMost";
      host.innerHTML = '<div class="dh"><b>الأكثر استماعاً</b><span></span></div><div id="hnMostRows"></div>';
      duo.parentNode.insertBefore(host, duo.nextSibling);
    }
    var rows = $("hnMostRows");
    if (!rows) return;
    var arr = [];
    for (var k in D.plays) {
      var p = D.plays[k];
      if (p && p.n > 0 && p.name) arr.push(p);
    }
    arr.sort(function (a, b) { return (b.n - a.n) || ((b.ts || 0) - (a.ts || 0)); });
    var seen = {}, uniq = [];
    arr.forEach(function (p) {
      var id = p.kind === "story" ? "story:" + (p.series || p.name) : p.kind + ":" + p.name;
      if (seen[id]) return;
      seen[id] = 1;
      uniq.push(p);
    });
    arr = uniq.slice(0, 4);
    if (!arr.length) {
      host.style.display = "none";
      rows.innerHTML = "";
      return;
    }
    host.style.display = "";
    var html = "";
    arr.forEach(function (p) {
      html += '<div class="ditem" data-hn="' + esc(playKey(p)) + '">' +
        '<div class="dt"><b>' + esc(p.name) + '</b>' +
        '<span>' + kindWord(p) + ' · اتشغّلت ' + times(p.n) + '</span></div></div>';
    });
    rows.innerHTML = html;
    all("[data-hn]", rows).forEach(function (el) {
      on(el, "click", function () { openPlayed(el.getAttribute("data-hn")); });
    });
    orderHome();
  }
  function openPlayed(key) {
    var p = D.plays[key];
    if (!p) return;
    if (p.kind === "radio" || p.kind === "reciter") { openStation(p.id); return; }
    if (p.kind === "quran") {
      showView("quran");
      setTimeout(function () { openSurah(Number(p.id) || 1); }, 120);
      return;
    }
    if (p.kind === "story") { openStoryById(p.id, p.series); return; }
  }
  function openStation(id) {
    var st = stationById(id);
    showView("radio");
    setTimeout(function () {
      var playing = QRA.audio && !QRA.audio.paused;
      var s = S();
      if (s && s.station === id && playing) return;   /* شغال بالفعل — مانقلبش التشغيل */
      var rows = all("#stationList .srow");
      for (var i = 0; i < rows.length; i++) {
        var nm = rows[i].querySelector(".nm");
        if (nm && st && nm.textContent.trim() === st.name) {
          var grp = rows[i].closest(".stgroup");
          var head = grp ? grp.querySelector(".compseasonshead") : null;
          var body = grp ? grp.querySelector(".compbody") : null;
          if (head && body && body.style.display === "none") head.click();
          rows[i].click();
          return;
        }
      }
    }, 120);
  }

  /* ==========================================================================
     ٤) «ذكر اليوم» — النص بيتقرا من أذكار التطبيق نفسها (app.js)
     ========================================================================== */
  var ADH = null;
  function parseAdhkar(src) {
    var i = src.indexOf("var ADHKAR");
    if (i < 0) return null;
    var s = src.indexOf("{", i), depth = 0, q = 0, end = -1;
    for (var k = s; k < src.length; k++) {
      var c = src.charAt(k);
      if (q) {
        if (c === "\\") { k++; continue; }
        if (c === q) q = 0;
        continue;
      }
      if (c === '"' || c === "'") { q = c; continue; }
      if (c === "{") depth++;
      else if (c === "}") { depth--; if (!depth) { end = k; break; } }
    }
    if (end < 0) return null;
    var obj = null;
    try { obj = (new Function("return (" + src.slice(s, end + 1) + ");"))(); } catch (e) { return null; }
    if (!obj || !obj.morning || !obj.evening) return null;
    return obj;
  }
  function loadAdhkar(cb) {
    var tag = document.querySelector('script[src*="app.js"]');
    var url = tag ? tag.getAttribute("src") : "./app.js";
    fetch(url).then(function (r) { return r.text(); }).then(function (t) {
      var obj = parseAdhkar(t);
      if (obj) cb(obj);
    }).catch(function () { });
  }
  function dhikrPeriod() {
    var h = new Date().getHours();
    return (h >= 16 || h < 4) ? "evening" : "morning";
  }
  function pickDhikr(list, seed) {
    var h = 0;
    for (var i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 1000003;
    return list[h % list.length];
  }
  function renderDhikr() {
    if (!ADH) return;
    var per = dhikrPeriod();
    var list = ADH[per] || [];
    if (!list.length) return;
    var item = pickDhikr(list, dayKey());
    var home = $("view-home");
    if (!home) return;
    var host = $("hnDhikr");
    if (!host) {
      host = mk("button", "s-home-verse");
      host.id = "hnDhikr";
      host.type = "button";
      host.innerHTML = '<div class="s-hv-top"><b>ذكر اليوم</b><span id="hnDhikrTag"></span></div>' +
        '<div class="s-hv-txt" id="hnDhikrTxt"></div>' +
        '<div class="s-hv-ref" id="hnDhikrRef"></div>';
      on(host, "click", function () { showView("adhkar"); });
      var verse = $("sHomeVerse"), search = $("homeSearchBtn");
      var anchor = verse || search;
      if (anchor && anchor.parentNode === home) home.insertBefore(host, anchor.nextSibling);
      else home.appendChild(host);
    }
    var txt = $("hnDhikrTxt");
    if (txt) txt.textContent = item.t;
    var tag = $("hnDhikrTag");
    if (tag) tag.textContent = (per === "morning" ? "الصباح" : "المساء");
    var ref = $("hnDhikrRef");
    if (ref) ref.textContent = (item.n > 1 ? "×" + n2(item.n) : "مرة واحدة") + " · من أذكار التطبيق";
    orderHome();
  }

  /* ==========================================================================
     ٥) التنقل السفلي
     ========================================================================== */
  var NAV = [
    { key: "home", label: "الرئيسية", attr: 'data-view="home"', svg: '<path d="M12 3.4 3.1 11.3h2.6v9.3h5.1v-5.3h2.4v5.3h5.1v-9.3h2.6z"/>' },
    { key: "quran", label: "المصحف", attr: 'data-view="quran"', svg: '<path d="M4 5.6c3-1 6-1 8 .8 2-1.8 5-1.8 8-.8V19c-3-1-6-1-8 .8-2-1.8-5-1.8-8-.8z"/><path d="M12 6.4v13.4"/>' },
    { key: "radio", label: "الاستماع", attr: 'data-view="radio"', fab: true, svg: '<circle cx="12" cy="12" r="2.9"/><path d="M8 5.4v13.2l11.2-6.6z"/>' },
    { key: "adhkar", label: "الأذكار", attr: 'data-view="adhkar"', svg: '<path d="M12 3.6c3.2 3.6 5.4 6.4 5.4 9.1a5.4 5.4 0 0 1-10.8 0c0-2.7 2.2-5.5 5.4-9.1z"/>' },
    { key: "more", label: "المزيد", attr: 'data-view="more"', svg: '<circle cx="6" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18" cy="12" r="1.7"/>' }
  ];

  var pinnedNav = null;

  function buildNav() {
    var nav = document.querySelector("nav.nav");
    if (!nav) return;
    var html = "";
    NAV.forEach(function (it) {
      var inner = it.fab
        ? '<span class="cfc"><svg viewBox="0 0 24 24" aria-hidden="true">' + it.svg + '</svg></span>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true">' + it.svg + '</svg>';
      html += '<button ' + it.attr + (it.fab ? ' class="cfab"' : '') + ' aria-label="' + it.label + '">' +
        inner + '<span class="lbl">' + it.label + '</span></button>';
    });
    nav.innerHTML = html;
    all("button", nav).forEach(function (b) {
      on(b, "click", function () {
        var v = b.getAttribute("data-view");
        if (v === "prayer") { pinnedNav = "prayer"; gotoPrayer(); return; }
        pinnedNav = null;
        showView(v, b.getAttribute("data-nav"));
        syncNav(v);
      });
    });
  }
  /* مدخل «الرئيسية» — التنقل السفلي بقى بالترتيب المطلوب من غير زرار رئيسية،
     فاسم التطبيق فوق بيرجّع للرئيسية (من غير أي ستايل جديد). */
  function bindHomeBrand() {
    var brand = document.querySelector(".top .brand");
    if (!brand || brand.getAttribute("data-hn-home")) return;
    brand.setAttribute("data-hn-home", "1");
    brand.setAttribute("role", "button");
    brand.setAttribute("aria-label", "الرئيسية");
    brand.style.cursor = "pointer";
    on(brand, "click", function () { showView("home"); });
  }
  function bindHomePrayer() {
    var row = document.getElementById("homePrayers");
    var card = row && row.parentNode;
    if (!card || card.getAttribute("data-hn-pr")) return;
    card.setAttribute("data-hn-pr", "1");
    card.style.cursor = "pointer";
    on(card, "click", function () { gotoPrayer(); });
  }
  function bindPrayerBack() {
    var v = document.getElementById("view-prayer");
    if (!v || v.querySelector(".vhback")) return;
    var host = v.querySelector(".viewhead") || v;
    var b = document.createElement("button");
    b.className = "vhback";
    b.type = "button";
    b.setAttribute("aria-label", "رجوع");
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
    b.addEventListener("click", function () { showView("home"); syncNav("home"); });
    if (host === v) v.insertBefore(b, v.firstChild); else host.appendChild(b);
  }
  function gotoPrayer() {
    showView("prayer", "home");
    syncNav("home");
    window.scrollTo(0, 0);
  }
  var lastNav = "";
  function syncNav(force) {
    var nav = document.querySelector("nav.nav");
    if (!nav) return;
    var active = activeView();
    var key = force || active;
    if (!force) {
      if (active === "radio" && pinnedNav) key = pinnedNav;
      else if (active !== "radio") pinnedNav = null;
    }
    var sig = key + "|" + active;
    if (sig === lastNav) return;
    lastNav = sig;
    all("button", nav).forEach(function (b) {
      var k = b.getAttribute("data-nav") || b.getAttribute("data-view");
      b.classList.toggle("on", k === key);
    });
    paintSearch();
  }
  function watchViews() {
    if (!window.MutationObserver) return;
    var wrap = document.querySelector(".wrap") || document.body;
    var obs = new MutationObserver(function () { syncNav(); });
    obs.observe(wrap, { subtree: true, attributes: true, attributeFilter: ["class"] });
    syncNav();
  }

  /* ==========================================================================
     ٦) «المزيد» مرتب حسب الاستخدام
     ========================================================================== */
  var moreGuard = false;
  function moreKey(b) {
    var v = b.getAttribute("data-view"); if (v) return "v:" + v;
    var g = b.getAttribute("data-sgo"); if (g) return "sgo:" + g;
    var a = b.getAttribute("data-axgo"); if (a) return "ax:" + a;
    if (b.hasAttribute("data-px-cal")) return "cal";
    if (b.hasAttribute("data-px-names")) return "names";
    var sx = b.getAttribute("data-sx"); if (sx && sx !== "1") return "sx:" + sx;
    return "t:" + (b.textContent || "").replace(/\s+/g, " ").trim().slice(0, 24);
  }
  function sortMore() {
    var list = document.querySelector("#view-more .morelist");
    if (!list) return;
    /* «المزيد» متقسّم أقسام من settings-extra.js (مسار ٢٣): عناوين .secttl
       مربوطة بسطورها. ترتيب الأزرار هنا بيكسرها، فبنسيبه لأصحابه. */
    if (list.querySelector(".secttl[data-sx-sec]")) return;
    var btns = all("button", list);
    if (btns.length < 2) return;
    var arr = btns.map(function (b, i) {
      var k = moreKey(b);
      return { b: b, i: i, n: (D.more[k] && D.more[k].n) || 0, set: b.getAttribute("data-view") === "settings" ? 1 : 0 };
    });
    arr.sort(function (a, b) {
      if (a.set !== b.set) return a.set - b.set;
      if (b.n !== a.n) return b.n - a.n;
      return a.i - b.i;
    });
    var same = true;
    for (var j = 0; j < arr.length; j++) if (arr[j].i !== j) { same = false; break; }
    if (same) return;
    moreGuard = true;
    arr.forEach(function (x) { list.appendChild(x.b); });
    setTimeout(function () { moreGuard = false; }, 0);
  }
  function bindMore() {
    var list = document.querySelector("#view-more .morelist");
    if (!list) return;
    on(list, "click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("button") : null;
      if (!b || !list.contains(b)) return;
      var k = moreKey(b);
      if (!D.more[k]) D.more[k] = { n: 0 };
      D.more[k].n = (D.more[k].n || 0) + 1;
      D.more[k].ts = Date.now();
      saveD();
      setTimeout(sortMore, 260);
    }, true);
    if (window.MutationObserver) {
      new MutationObserver(function () { if (!moreGuard) sortMore(); }).observe(list, { childList: true });
    }
    sortMore();
  }

  /* ==========================================================================
     ٧) البحث فوق الشاشات الرئيسية
     ========================================================================== */
  var SEARCH_HTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 20.4 20.4"/></svg>' +
    '<span>دوّر على سورة، آية، قارئ، ذكر أو قصة…</span>';
  var SEARCH_HOSTS = [
    { view: "view-radio", after: ".viewhead" },
    { view: "view-quran", after: ".viewhead" },
    { view: "view-adhkar", after: ".v2-phead" },
    { view: "view-more", after: ".vhead" }
  ];
  function addSearchBars() {
    SEARCH_HOSTS.forEach(function (h) {
      var view = $(h.view);
      if (!view) return;
      if (view.querySelector("[data-hn-search]")) return;
      var b = mk("button", "hsearch hsearch-stick", SEARCH_HTML);
      b.setAttribute("data-hn-search", "1");
      b.type = "button";
      b.setAttribute("aria-label", "بحث");
      on(b, "click", function () { showView("search"); });
      var anchor = h.after ? view.querySelector(h.after) : null;
      if (anchor && anchor.parentNode === view) view.insertBefore(b, anchor.nextSibling);
      else view.insertBefore(b, view.firstChild);
    });
  }
  function quranReading() {
    var rd = $("readerView");
    var v = $("view-quran");
    return !!((rd && rd.style.display !== "none") || (v && v.classList.contains("reading")));
  }
  /* البحث ثابت فوق — الكلاس جاي من مسار ١ (design-system.css)، ولو لسه مش موجود مش بيحصل حاجة */
  function stickyHome() {
    var bars = all("[data-hn-search]");
    var home = $("homeSearchBtn");
    if (home && bars.indexOf(home) < 0) bars.push(home);
    bars.forEach(function (b) {
      if (b.className.indexOf("hsearch-stick") < 0) b.className += " hsearch-stick";
    });
    guardTopEdge(bars);
  }
  /* شريط «مفيش نت» (#offbar) قاعد فوق بـ z-index 95 وظلّه بينزل على أول ~34px من الصفحة حتى
     وهو مسحوب بره الشاشة، فبيتقصّ على شريط البحث لما يلتصق. البار مش قادر يغطّيه برفع z-index
     لأن #view-home عليها transform (stacking context)، فبنخفي الشريط وظلّه وقت ما بار البحث
     لاصق فوق بس، وأول ما الشريط يظهر (.on) أو البار يرجع مكانه بنرجّع كل حاجة زي ما كانت. */
  function guardTopEdge(bars) {
    var off = $("offbar");
    if (!off || !bars.length) return;
    var sync = function () {
      var shown = !!(off.classList && off.classList.contains("on"));
      var stuck = false;
      for (var i = 0; i < bars.length; i++) {
        var r = bars[i].getBoundingClientRect();
        if (r.height > 0 && r.top <= 0.5 && r.bottom > 0) { stuck = true; break; }
      }
      var v = (!shown && stuck) ? "hidden" : "";
      if (off.style.visibility !== v) off.style.visibility = v;
    };
    sync();
    on(window, "scroll", sync, { passive: true });
    if (window.MutationObserver) {
      new MutationObserver(sync).observe(off, { attributes: true, attributeFilter: ["class"] });
    }
  }
  function paintSearch() {
    var kids = document.documentElement.classList.contains("kids-on");
    var focus = document.body.classList.contains("m22-focus");
    var reading = quranReading();
    all("[data-hn-search]").forEach(function (b) {
      var inQuran = b.closest ? !!b.closest("#view-quran") : false;
      var hide = kids || focus || (inQuran && reading);
      var want = hide ? "none" : "";
      if (b.style.display !== want) b.style.display = want;
    });
  }
  function watchSearch() {
    if (!window.MutationObserver) return;
    var obs = new MutationObserver(paintSearch);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    obs.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    var rd = $("readerView");
    if (rd) obs.observe(rd, { attributes: true, attributeFilter: ["style", "class"] });
    paintSearch();
  }

  /* ==========================================================================
     تشغيل
     ========================================================================== */
  function init() {
    buildNav();
    bindHomeBrand();
    bindHomePrayer();
    bindPrayerBack();
    orderHome();
    bindResumeWatch();
    hookPlays();
    renderMost();
    addSearchBars();
    stickyHome();
    watchSearch();
    bindMore();
    watchViews();
    loadAdhkar(function (obj) { ADH = obj; renderDhikr(); });
    /* إعادة ترتيب بعد أي كارت بيتحط متأخر (زي آية اليوم) */
    var tries = 0;
    var t = setInterval(function () {
      orderHome();
      if (++tries > 12) clearInterval(t);
    }, 500);
    orderHome();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

;
/* ==== duas-data.js ==== */
/* duas-data.js — نصوص الأدعية. مولّد آليًا من ملفات التطبيق ومن حصن المسلم (hisnmuslim.com).
   مفيش نص ديني مكتوب بإيد. */
window.Q24_DUAS = {
 "quran": [
  {
   "t": "وَمِنْهُم مَّن يَقُولُ رَبَّنَآ ءَاتِنَا فِى ٱلدُّنْيَا حَسَنَةً وَفِى ٱلْـَٔاخِرَةِ حَسَنَةً وَقِنَا عَذَابَ ٱلنَّارِ",
   "s": "سورة البقرة — 201",
   "k": "quran"
  },
  {
   "t": "وَإِذْ يَرْفَعُ إِبْرَٰهِـۧمُ ٱلْقَوَاعِدَ مِنَ ٱلْبَيْتِ وَإِسْمَـٰعِيلُ رَبَّنَا تَقَبَّلْ مِنَّآ ۖ إِنَّكَ أَنتَ ٱلسَّمِيعُ ٱلْعَلِيمُ",
   "s": "سورة البقرة — 127",
   "k": "quran"
  },
  {
   "t": "لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا ٱكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَآ إِن نَّسِينَآ أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَآ إِصْرًا كَمَا حَمَلْتَهُۥ عَلَى ٱلَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِۦ ۖ وَٱعْفُ عَنَّا وَٱغْفِرْ لَنَا وَٱرْحَمْنَآ ۚ أَنتَ مَوْلَىٰنَا فَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَـٰفِرِينَ",
   "s": "سورة البقرة — 286",
   "k": "quran"
  },
  {
   "t": "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ ٱلْوَهَّابُ",
   "s": "سورة آل عمران — 8",
   "k": "quran"
  },
  {
   "t": "هُنَالِكَ دَعَا زَكَرِيَّا رَبَّهُۥ ۖ قَالَ رَبِّ هَبْ لِى مِن لَّدُنكَ ذُرِّيَّةً طَيِّبَةً ۖ إِنَّكَ سَمِيعُ ٱلدُّعَآءِ",
   "s": "سورة آل عمران — 38",
   "k": "quran"
  },
  {
   "t": "وَمَا كَانَ قَوْلَهُمْ إِلَّآ أَن قَالُوا۟ رَبَّنَا ٱغْفِرْ لَنَا ذُنُوبَنَا وَإِسْرَافَنَا فِىٓ أَمْرِنَا وَثَبِّتْ أَقْدَامَنَا وَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَـٰفِرِينَ",
   "s": "سورة آل عمران — 147",
   "k": "quran"
  },
  {
   "t": "قَالَا رَبَّنَا ظَلَمْنَآ أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ ٱلْخَـٰسِرِينَ",
   "s": "سورة الأعراف — 23",
   "k": "quran"
  },
  {
   "t": "رَبَّنَا ٱغْفِرْ لِى وَلِوَٰلِدَىَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ ٱلْحِسَابُ",
   "s": "سورة ابراهيم — 41",
   "k": "quran"
  },
  {
   "t": "إِذْ أَوَى ٱلْفِتْيَةُ إِلَى ٱلْكَهْفِ فَقَالُوا۟ رَبَّنَآ ءَاتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا",
   "s": "سورة الكهف — 10",
   "k": "quran"
  },
  {
   "t": "قَالَ رَبِّ ٱشْرَحْ لِى صَدْرِى وَيَسِّرْ لِىٓ أَمْرِى وَٱحْلُلْ عُقْدَةً مِّن لِّسَانِى يَفْقَهُوا۟ قَوْلِى",
   "s": "سورة طه — 25-28",
   "k": "quran"
  },
  {
   "t": "۞ وَأَيُّوبَ إِذْ نَادَىٰ رَبَّهُۥٓ أَنِّى مَسَّنِىَ ٱلضُّرُّ وَأَنتَ أَرْحَمُ ٱلرَّٰحِمِينَ",
   "s": "سورة الأنبياء — 83",
   "k": "quran"
  },
  {
   "t": "وَقُل رَّبِّ ٱغْفِرْ وَٱرْحَمْ وَأَنتَ خَيْرُ ٱلرَّٰحِمِينَ",
   "s": "سورة المؤمنون — 118",
   "k": "quran"
  },
  {
   "t": "وَٱلَّذِينَ يَقُولُونَ رَبَّنَا هَبْ لَنَا مِنْ أَزْوَٰجِنَا وَذُرِّيَّـٰتِنَا قُرَّةَ أَعْيُنٍ وَٱجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا",
   "s": "سورة الفرقان — 74",
   "k": "quran"
  },
  {
   "t": "فَتَبَسَّمَ ضَاحِكًا مِّن قَوْلِهَا وَقَالَ رَبِّ أَوْزِعْنِىٓ أَنْ أَشْكُرَ نِعْمَتَكَ ٱلَّتِىٓ أَنْعَمْتَ عَلَىَّ وَعَلَىٰ وَٰلِدَىَّ وَأَنْ أَعْمَلَ صَـٰلِحًا تَرْضَىٰهُ وَأَدْخِلْنِى بِرَحْمَتِكَ فِى عِبَادِكَ ٱلصَّـٰلِحِينَ",
   "s": "سورة النمل — 19",
   "k": "quran"
  },
  {
   "t": "فَسَقَىٰ لَهُمَا ثُمَّ تَوَلَّىٰٓ إِلَى ٱلظِّلِّ فَقَالَ رَبِّ إِنِّى لِمَآ أَنزَلْتَ إِلَىَّ مِنْ خَيْرٍ فَقِيرٌ",
   "s": "سورة القصص — 24",
   "k": "quran"
  },
  {
   "t": "وَوَصَّيْنَا ٱلْإِنسَـٰنَ بِوَٰلِدَيْهِ إِحْسَـٰنًا ۖ حَمَلَتْهُ أُمُّهُۥ كُرْهًا وَوَضَعَتْهُ كُرْهًا ۖ وَحَمْلُهُۥ وَفِصَـٰلُهُۥ ثَلَـٰثُونَ شَهْرًا ۚ حَتَّىٰٓ إِذَا بَلَغَ أَشُدَّهُۥ وَبَلَغَ أَرْبَعِينَ سَنَةً قَالَ رَبِّ أَوْزِعْنِىٓ أَنْ أَشْكُرَ نِعْمَتَكَ ٱلَّتِىٓ أَنْعَمْتَ عَلَىَّ وَعَلَىٰ وَٰلِدَىَّ وَأَنْ أَعْمَلَ صَـٰلِحًا تَرْضَىٰهُ وَأَصْلِحْ لِى فِى ذُرِّيَّتِىٓ ۖ إِنِّى تُبْتُ إِلَيْكَ وَإِنِّى مِنَ ٱلْمُسْلِمِينَ",
   "s": "سورة الأحقاف — 15",
   "k": "quran"
  },
  {
   "t": "وَٱلَّذِينَ جَآءُو مِنۢ بَعْدِهِمْ يَقُولُونَ رَبَّنَا ٱغْفِرْ لَنَا وَلِإِخْوَٰنِنَا ٱلَّذِينَ سَبَقُونَا بِٱلْإِيمَـٰنِ وَلَا تَجْعَلْ فِى قُلُوبِنَا غِلًّا لِّلَّذِينَ ءَامَنُوا۟ رَبَّنَآ إِنَّكَ رَءُوفٌ رَّحِيمٌ",
   "s": "سورة الحشر — 10",
   "k": "quran"
  },
  {
   "t": "فَتَعَـٰلَى ٱللَّهُ ٱلْمَلِكُ ٱلْحَقُّ ۗ وَلَا تَعْجَلْ بِٱلْقُرْءَانِ مِن قَبْلِ أَن يُقْضَىٰٓ إِلَيْكَ وَحْيُهُۥ ۖ وَقُل رَّبِّ زِدْنِى عِلْمًا",
   "s": "سورة طه — 114",
   "k": "quran"
  }
 ],
 "groups": [
  {
   "g": "همّ وكرب وفرج",
   "items": [
    {
     "t": "اللَّهُمَّ إِنِّي عَبْدُكَ، ابْنُ عَبْدِكَ، ابْنُ أَمَتِكَ، نَاصِيَتِي بِيَدِكَ، مَاضٍ فِيَّ حُكْمُكَ، عَدْلٌ فِيَّ قَضَاؤُكَ، أَسْأَلُكَ بِكُــــلِّ اسْمٍ هُوَ لَكَ، سَمَّيْتَ بِهِ نَفْسَكَ، أَوْ أَنْزَلْتَهُ فِي كِتَابِكَ، أَوْ عَلَّمْتَهُ أَحَداً مِنْ خَلْقِكَ، أَوِ اسْتَأْثَرْتَ بِهِ فِي عِلْمِ الغَيْبِ عِنْدَكَ، أَنْ تَجْعَلَ القُرْآنَ رَبِيعَ قَلْبِي، وَنُورَ صَدْرِي، وَجَلاَءَ حُزْنِي، وَذَهَابَ هَمِّي",
     "s": "حصن المسلم — دعاء الهم والحزن",
     "k": "hisn"
    },
    {
     "t": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ",
     "s": "حصن المسلم — دعاء الهم والحزن",
     "k": "hisn"
    },
    {
     "t": "لاَ إِلَهَ إِلاَّ اللَّهُ الْعَظِيمُ الْحَلِيمُ، لاَ إِلَهَ إِلاَّ اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لاَ إِلَهَ إِلاَّ اللَّهُ رَبُّ السَّمَوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ",
     "s": "حصن المسلم — دعاء الكرب",
     "k": "hisn"
    },
    {
     "t": "اللَّهُمَّ رَحْمَتَكَ أَرْجُو، فَلاَ تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ، وَأَصْلِحْ لِي شَأْنِي كُلَّهُ، لاَ إِلَهَ إِلاَّ أَنْتَ",
     "s": "حصن المسلم — دعاء الكرب",
     "k": "hisn"
    },
    {
     "t": "لاَ إِلَهَ إِلاَّ أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظّالِمِينَ",
     "s": "حصن المسلم — دعاء الكرب",
     "k": "hisn"
    },
    {
     "t": "اللَّهُ اللَّهُ رَبِّي لاَ أُشْرِكُ بِهِ شَيْئاً",
     "s": "حصن المسلم — دعاء الكرب",
     "k": "hisn"
    },
    {
     "t": "اللَّهُمَّ لاَ سَهْلَ إِلاَّ مَا جَعَلْتَهُ سَهْلاً، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلاً",
     "s": "حصن المسلم — دعاء من استصعب عليه أمر",
     "k": "hisn"
    },
    {
     "t": "قَدَرُ اللَّهُ وَمَا شَاءَ فَعَلَ",
     "s": "حصن المسلم — الدعاء حينما يقع ما لا يرضاه أو ُ غلب على أمره",
     "k": "hisn"
    }
   ]
  },
  {
   "g": "حاجات ودَين واستخارة",
   "items": [
    {
     "t": "اللَّهُمَّ اكْفِنِي بِحَلاَلِكَ عَنْ حَرَامِكَ، وَأَغْنِنِي بِفَضْلِكِ عَمَّنْ سِوَاكَ",
     "s": "حصن المسلم — دعاء قضاء الدين",
     "k": "hisn"
    },
    {
     "t": "قَالَ جَابرُ بْنُ عَبْدِ اللَّهِ رَضِيَ اللَّهُ عَنْهُمَا: كَانَ رسُولُ اللَّهِ صلى الله عليه وسلم يُعَلِّمُنَا الْاسْتِخَارَةَ فِي الْأُمُورِ كُلِّهَا كَمَا يُعَلِّمُنَا السُّورَةَ مِنَ الْقُرْآنِ، يَقُولُ: ((إِذَا هَمَّ أَحَدُكُمْ بِالْأَمْرِ فَلْيَرْكَعْ رَكْعَتَيْنِ مِنْ غَيْرِ الْفَرِيضَةِ، ثُمَّ لْيَقُلْ: اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ العَظِيمِ؛ فَإِنَّكَ تَقْدِرُ وَلاَ أَقْدِرُ، وَتَعْلَمُ وَلاَ أَعْلَمُ، وَأَنْتَ عَلاَّمُ الغُيُوبِ، اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الأمْرَ - وَيُسَمِّي حَاجَتَهُ - خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي – أَوْ قَالَ: عَاجِلِهِ وَآجِلِهِ - فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثمَّ بَارِكْ لِي فِيهِ، وَإِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي – أَوْ قَالَ: عَاجِلِهِ وَآجِلِهِ – فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ وَاقْدُرْ لِيَ الْخَيْرَ حَيْثُ كَانَ، ثُمَّ أَرْضِنِي بِهِ)).وَمَا نَدِمَ مَنِ اسْتَخَارَ الْخَالِقَ، وَشَاوَرَ الْمَخْلُوقِينَ الْمُؤْمِنِينَ وَتَثَبَّتَ فِي أَمْرِهِ، فَقَدْ قَالَ اللَّه تعالى: ﴿وَشاوِرْهُمْ فِي الْأَمْرِ فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ﴾ ",
     "s": "حصن المسلم — دعاء صلاة الاستخارة",
     "k": "hisn"
    }
   ]
  },
  {
   "g": "يومك وليلتك",
   "items": [
    {
     "t": "بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَاَ حَوْلَ وَلَا قُوَّةَ إِلاَّ بِاللَّهِ",
     "s": "حصن المسلم — الذكر عند الخروج من المنزل",
     "k": "hisn"
    },
    {
     "t": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ أَنْ أَضِلَّ، أَوْ أُضَلَّ، أَوْ أَزِلَّ، أَوْ أُزَلَّ، أَوْ أَظْلِمَ، أَوْ أُظْلَمَ، أَوْ أَجْهَلَ، أَوْ يُجْهَلَ عَلَيَّ",
     "s": "حصن المسلم — الذكر عند الخروج من المنزل",
     "k": "hisn"
    },
    {
     "t": "لاَ بأْسَ طَهُورٌ إِنْ شَاءَ اللَّهُ",
     "s": "حصن المسلم — الدعاء للمريض في عيادته",
     "k": "hisn"
    },
    {
     "t": "((أَسْأَلُ اللَّهَ الْعَظيمَ رَبَّ الْعَرْشِ الْعَظِيمِ أَنْ يَشْفيَكَ)) (سبع مرات)",
     "s": "حصن المسلم — الدعاء للمريض في عيادته",
     "k": "hisn"
    },
    {
     "t": "إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ، اللَّهُمَّ أْجُرْنِي فِي مُصِيبَتِي، وَأَخْلِفْ لِي خَيْرَاً مِنْهَا",
     "s": "حصن المسلم — دعاء من أصيب بمصيبة",
     "k": "hisn"
    }
   ]
  },
  {
   "g": "رمضان والصيام",
   "items": [
    {
     "t": "اللَّهُ أَكْبَرُ، اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالْأَمْنِ وَالْإِيمَانِ، وَالسَّلاَمَةِ وَالْإِسْلاَمِ، وَالتَّوْفِيقِ لِمَا تُحِبُّ رَبَّنَا وَتَرْضَى، رَبُّنَا وَرَبُّكَ اللَّهُ",
     "s": "حصن المسلم — دعاء رؤية الهلال",
     "k": "hisn"
    },
    {
     "t": "ذَهَبَ الظَّمَأُ وَابْتَلَّتِ العُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ",
     "s": "حصن المسلم — الدعاء عند إفطار الصائم",
     "k": "hisn"
    },
    {
     "t": "اللَّهُمَّ إِنِّي أَسْأَلُكَ بِرَحْمَتِكَ الَّتِي وَسِعَتْ كُلَّ شَيْءٍ أَنْ تَغْفِرَ لِي",
     "s": "حصن المسلم — الدعاء عند إفطار الصائم",
     "k": "hisn"
    }
   ]
  }
 ],
 "sources": {
  "quran": {
   "name": "Tanzil Quran Text (Uthmani)",
   "url": "https://tanzil.net/",
   "note": "النص من ملف المصحف جوّه التطبيق"
  },
  "hisn": {
   "name": "حصن المسلم — سعيد بن علي بن وهف القحطاني",
   "url": "https://www.hisnmuslim.com/",
   "note": "النصوص من واجهة الموقع الرسمي"
  }
 }
};

;
/* ==== path24.js ==== */
/* ============================================================================
   path24.js — المسار ٢٤
   ١) شارة الأيام المتتالية جوّه كارت إحصائيات القراءة (+ لينك تحدي ٣٠ يوم)
   ٢) ختمة جماعية: قسم مستقل، من غير أي سيرفر — الحالة بتتنقل في رابط
   ٣) الأدعية: social-extra.js فيه «أدعية مختارة» أصلًا (آيات بس) — ضفنا
      عليه الأدعية النبوية من حصن المسلم من duas-data.js. مفيش قسم تاني.
   ٤) مناسبات التقويم: في prayer-extra.js (ملف extra، مش هنا)

   قواعد الملف: مفيش أي لمس لـ app.js أو vf.js. الجسر الوحيد window.QR
   (state / toast / showView / save). مفيش نص ديني مكتوب بإيد — النصوص
   كلها من duas-data.js (مولّد من quran/text/uthmani.json ومن hisnmuslim.com).
   ========================================================================== */
(function () {
  "use strict";

  var Q = window.Q24 = window.Q24 || { version: 24 };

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
  function showView(v) { try { if (window.QR && QR.showView) QR.showView(v); } catch (e) { } }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dayKey(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function addDays(d, n) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12, 0, 0, 0);
  }
  function read(k, dflt) {
    try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? dflt : v; }
    catch (e) { return dflt; }
  }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }

  /* ======================= ١) تحدي ٣٠ يوم ======================= */
  var CH = 30;

  function daysMap() {
    try {
      var s = window.QR && QR.state ? QR.state() : null;
      var d = s && s.S && s.S.stats && s.S.stats.days;
      return (d && typeof d === "object") ? d : {};
    } catch (e) { return {}; }
  }
  function readOn(map, key) {
    var v = map[key];
    if (!v || typeof v !== "object") return false;
    return !!((v.pages && v.pages.length) || (v.ayahs || 0));
  }
  function streakNow(map) {
    var t = new Date(), n = 0, i;
    if (!readOn(map, dayKey(t))) t = addDays(t, -1);
    for (i = 0; i < 400; i++) {
      if (!readOn(map, dayKey(t))) break;
      n++;
      t = addDays(t, -1);
    }
    return n;
  }
  function streakBest(map) {
    var keys = Object.keys(map).filter(function (k) { return readOn(map, k); }).sort();
    var best = 0, run = 0, prev = null;
    keys.forEach(function (k) {
      var d = new Date(k + "T12:00:00");
      if (isNaN(d.getTime())) return;
      if (prev && Math.round((d - prev) / 86400000) === 1) run++;
      else run = 1;
      if (run > best) best = run;
      prev = d;
    });
    return best;
  }

  function chalHTML() {
    var map = daysMap(), streak = streakNow(map), best = streakBest(map);
    var badge = streak >= CH ? "ختمت التحدي" :
      streak ? (streak + " يوم من " + CH) : "لم تبدأ بعد";
    var ms = [7, 14, 30].map(function (n) {
      return '<span class="' + (streak >= n ? "on" : "") + '">' + n + " يوم</span>";
    }).join("");
    var foot = streak >= CH ? "٣٠ يوم ورا بعض — ثبتهم بورد كل يوم." :
      streak ? ("فاضل " + (CH - streak) + " يوم وتوصل ٣٠ يوم متتابع. أطول سلسلة عندك: " + best + " يوم.") :
      "افتح صفحة من المصحف النهاردة، وأول مربّع هيولّع.";
    return '<div class="q24-chal-h"><div class="q24-chal-t">أيام متتابعة</div>' +
      '<div class="q24-chal-b' + (streak >= CH ? " win" : "") + '">' + esc(badge) + "</div></div>" +
      '<div class="q24-ms">' + ms + "</div>" +
      '<div class="q24-chal-f">' + esc(foot) + "</div>" +
      '<button class="q24-chal-go" id="q24ChalGo" type="button">افتح تحدي 30 يوم</button>';
  }

  function chalRender() {
    var box = $("q24Chal");
    if (!box) return;
    box.innerHTML = chalHTML();
  }

  function chalMount() {
    if ($("q24Chal")) return;
    var st = $("statStreak");
    var card = st && st.closest ? st.closest(".card") : null;
    if (!card) return;
    var box = el("div", "q24-chal");
    box.id = "q24Chal";
    box.innerHTML = chalHTML();
    card.appendChild(box);
    box.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target.closest("#q24ChalGo") : null;
      if (!t) return;
      var entry = document.querySelector('#view-more .morelist [data-sgo="challenge"]');
      if (entry) entry.click();
      else showView("challenge");
    });
    /* إعادة الرسم كل ما app.js يحدّث أرقام الإحصائيات (renderStats).
       بنراقب أرقام الكارت بس — مش الكارت كله، عشان الرسم نفسه ميعملش لوب. */
    if (window.MutationObserver) {
      var busy = false;
      var tick = function () {
        if (busy) return;
        busy = true;
        setTimeout(function () { busy = false; chalRender(); }, 60);
      };
      var mo = new MutationObserver(tick);
      ["statStreak", "statPagesToday", "statPagesTotal", "statAyahs", "statsMeta", "statFoot"].forEach(function (id) {
        var n = $(id);
        if (n) mo.observe(n, { childList: true, characterData: true, subtree: true });
      });
    }
  }

  Q.chalRender = chalRender;

  /* ======================= ٢) ختمة جماعية ======================= */
  var KH_KEY = "qr24_kh", ME_KEY = "qr24_me", KH_PARTS = 30;

  function b64e(str) {
    var bytes = new TextEncoder().encode(str), bin = "", i;
    for (i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function b64d(s) {
    s = String(s || "").replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    var bin = atob(s), bytes = new Uint8Array(bin.length), i;
    for (i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function cleanName(n) {
    return String(n == null ? "" : n).replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 22);
  }
  function cleanDate(s) {
    s = String(s == null ? "" : s);
    return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : "";
  }
  function newId() {
    return Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 5);
  }
  function khGet() {
    var s = read(KH_KEY, null);
    if (!s || typeof s !== "object" || !s.juz || typeof s.juz !== "object") return null;
    return s;
  }
  function khSet(s) { write(KH_KEY, s); }
  function khMe() { return cleanName(read(ME_KEY, "")); }

  /* الحالة اللي بتتنقل في الرابط — أسماء وأرقام أجزاء وتواريخ بس */
  function khPack(s) {
    var out = { v: 1, i: s.id, n: s.name, a: s.at, j: {} };
    Object.keys(s.juz).forEach(function (k) {
      var p = s.juz[k];
      if (!p || !p.n) return;
      out.j[k] = [p.n, p.s || "", p.d || ""];
    });
    return b64e(JSON.stringify(out));
  }
  function khUnpack(txt) {
    var raw = String(txt || "").trim();
    var m = raw.match(/khatma=([A-Za-z0-9_-]+)/);
    if (m) raw = m[1];
    var o;
    try { o = JSON.parse(b64d(raw)); } catch (e) { return null; }
    if (!o || typeof o !== "object" || !o.i) return null;
    var s = { v: 1, id: String(o.i).slice(0, 12), name: cleanName(o.n) || "ختمة", at: cleanDate(o.a) || dayKey(), juz: {} };
    var j = o.j || {};
    Object.keys(j).forEach(function (k) {
      var n = parseInt(k, 10);
      if (!(n >= 1 && n <= KH_PARTS)) return;
      var v = j[k];
      if (!Array.isArray(v)) return;
      var nm = cleanName(v[0]);
      if (!nm) return;
      s.juz[n] = { n: nm, s: cleanDate(v[1]), d: cleanDate(v[2]) };
    });
    return s;
  }
  /* دمج رابط جاي مع اللي على الجهاز: الأحدث في التاريخ بيكسب */
  function khMerge(a, b) {
    if (!a) return b;
    if (!b) return a;
    if (a.id !== b.id) return b;
    var out = { v: 1, id: a.id, name: b.name || a.name, at: a.at, juz: {} };
    var keys = Object.keys(a.juz).concat(Object.keys(b.juz));
    keys.forEach(function (k) {
      var x = a.juz[k], y = b.juz[k];
      if (!x) { out.juz[k] = y; return; }
      if (!y) { out.juz[k] = x; return; }
      var dx = x.d || x.s || "", dy = y.d || y.s || "";
      out.juz[k] = dy >= dx ? y : x;
    });
    return out;
  }
  function khDone(s) {
    return Object.keys(s.juz).filter(function (k) { return !!s.juz[k].d; }).length;
  }
  function khPeople(s) {
    var m = {};
    Object.keys(s.juz).forEach(function (k) {
      var p = s.juz[k];
      if (!m[p.n]) m[p.n] = { t: 0, d: 0 };
      m[p.n].t++;
      if (p.d) m[p.n].d++;
    });
    return m;
  }
  function khLink(s) {
    return location.origin + location.pathname + "#khatma=" + khPack(s);
  }

  function khRender() {
    var s = khGet();
    var empty = $("q24KhEmpty"), main = $("q24KhMain");
    if (!empty || !main) return;
    empty.style.display = s ? "none" : "block";
    main.style.display = s ? "block" : "none";
    if (!s) return;

    var done = khDone(s), pct = Math.round(done / KH_PARTS * 100);
    var ppl = Object.keys(khPeople(s)).length;
    if ($("q24KhTitle")) $("q24KhTitle").textContent = s.name;
    if ($("q24KhCnt")) $("q24KhCnt").textContent = ppl + (ppl === 1 ? " شخص" : " أشخاص");
    if ($("q24KhBig")) $("q24KhBig").innerHTML = done + "<small>من " + KH_PARTS + " جزء</small>";
    if ($("q24KhBar")) $("q24KhBar").style.width = pct + "%";

    var me = khMe(), grid = $("q24KhGrid"), html = "", i, p;
    for (i = 1; i <= KH_PARTS; i++) {
      p = s.juz[i];
      var cls = "q24-jz";
      if (p && p.d) cls += " done";
      else if (p) cls += " taken";
      if (p && me && p.n === me) cls += " mine";
      html += '<div class="' + cls + '" data-j="' + i + '" role="button" aria-label="الجزء ' + i + '">' +
        '<b>' + i + "</b>" +
        "<small>" + (p ? esc(p.n) : "فاضي") + "</small>" +
        (p && p.d ? '<span class="ok">✓</span>' : "") + "</div>";
    }
    grid.innerHTML = html;

    var mem = khPeople(s), rows = "";
    Object.keys(mem).sort(function (a, b) { return mem[b].d - mem[a].d; }).forEach(function (n) {
      rows += '<div class="q24-mem-r"><span>' + esc(n) + "</span><em>" +
        "خلّص " + mem[n].d + " من " + mem[n].t + "</em></div>";
    });
    $("q24KhMem").innerHTML = rows || "";
  }

  function khClaim(j) {
    var s = khGet();
    if (!s) return;
    var me = khMe();
    if (!me) { toast("اكتب اسمك تحت الأول"); khFocusMe(); return; }
    var p = s.juz[j], today = dayKey();
    if (!p) {
      s.juz[j] = { n: me, s: today, d: "" };
      toast("الجزء " + j + " أصبح لديك");
    } else if (p.n !== me) {
      toast("الجزء " + j + " مع " + p.n);
      return;
    } else if (!p.d) {
      p.d = today;
      toast("تسلم — الجزء " + j + " خلص");
    } else {
      delete s.juz[j];
      toast("الجزء " + j + " رجع فاضي");
    }
    khSet(s);
    khRender();
  }

  function khFocusMe() {
    var inp = $("q24KhMe");
    if (inp) { inp.focus(); inp.scrollIntoView({ block: "center" }); }
  }

  function khCopy(s) {
    var link = khLink(s);
    if (navigator.share) {
      navigator.share({ title: s.name, text: s.name + " — ختمة جماعية", url: link }).catch(function () { khCopyPlain(link); });
      return;
    }
    khCopyPlain(link);
  }
  function khCopyPlain(link) {
    function ok() { toast("الرابط اتنسخ — ابعته للي معاك"); }
    function fb() {
      var ta = el("textarea");
      ta.value = link;
      ta.style.position = "fixed"; ta.style.top = "-1000px";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); ok(); } catch (e) { toast("تعذّر النسخ — الصندوق أدناه يحتوي على الرابط"); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(ok).catch(fb);
    } else fb();
  }

  function khImport(txt) {
    var s = khUnpack(txt);
    if (!s) { toast("الرابط غير مفهوم"); return false; }
    var cur = khGet();
    var merged = khMerge(cur, s);
    khSet(merged);
    khRender();
    var msg = "اتفتحت ختمة: " + merged.name;
    if (cur && cur.id === merged.id) msg += " — " + khDone(merged) + " جزء خلص";
    toast(msg);
    return true;
  }

  function khFromHash() {
    var h = location.hash || "";
    if (h.indexOf("khatma=") === -1) return;
    if (khImport(h)) {
      try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { }
    }
  }

  function khBuildView() {
    if ($("view-khatma")) return;
    var more = $("view-more");
    if (!more || !more.parentNode) return;
    var v = el("div", "view");
    v.id = "view-khatma";
    v.innerHTML =
      '<div class="vhead"><button class="vback" id="q24KhBack" aria-label="رجوع">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>' +
        '<b>ختمة جماعية</b><span class="vsp"></span></div>' +
      '<div class="card" id="q24KhEmpty" style="display:none">' +
        '<div class="shead"><div class="stitle">ابدأ ختمة</div></div>' +
        '<div class="q24-note">المصحف 30 جزءًا. اقسمها على من معك، وليعلّم كل واحد جزأه بمجرد أن ينتهي. لا خادم ولا حساب — والحالة تنتقل في رابط.</div>' +
        '<div class="srow2"><label>اسم الختمة</label><input class="q24-in" id="q24KhNewName" placeholder="ختمة العيلة"></div>' +
        '<div class="srow2"><label>اسمك</label><input class="q24-in" id="q24KhNewMe" placeholder="اسمك"></div>' +
        '<button class="btn gold" id="q24KhNew">ابدأ الختمة</button>' +
      "</div>" +
      '<div id="q24KhMain" style="display:none">' +
        '<div class="card">' +
          '<div class="shead"><div class="stitle" id="q24KhTitle">—</div><div class="smeta" id="q24KhCnt">—</div></div>' +
          '<div class="q24-bar"><i id="q24KhBar"></i></div>' +
          '<div class="q24-top"><div class="q24-big" id="q24KhBig">0</div><div class="q24-sub">اضغط على جزئك، وبعد أن تنتهي اضغطه مرة أخرى</div></div>' +
          '<div class="q24-juz" id="q24KhGrid"></div>' +
          '<div class="q24-mem" id="q24KhMem"></div>' +
          '<button class="btn gold" id="q24KhShare">أرسل رابط الدعوة</button>' +
          '<button class="btn" id="q24KhImp">لديك رابط من صديقك؟</button>' +
          '<div class="q24-imp" id="q24KhImpRow" style="display:none">' +
            '<input class="q24-in" id="q24KhImpIn" placeholder="الصق الرابط هنا">' +
            '<button class="btn" id="q24KhImpGo">افتح</button>' +
          "</div>" +
          '<div class="noterow">يحمل الرابط حالة الختمة عند نسخه. ومن يفتحه يرى الأجزاء ويأخذ جزأه، ويعيد إليك رابطًا محدّثًا — انسخه منه وأكمل به. إذا أخذتم روابط في الوقت نفسه، فآخر تحديث هو المعتمد.</div>' +
        "</div>" +
        '<div class="card">' +
          '<div class="shead"><div class="stitle">اسمك في الختمة</div></div>' +
          '<div class="srow2"><label>الاسم</label><input class="q24-in" id="q24KhMe"></div>' +
          '<button class="btn" id="q24KhReset">مسح الختمة من الجهاز</button>' +
          '<div class="noterow">هذا الاسم هو ما يُكتب على الأجزاء التي تأخذها، وينتقل مع الرابط.</div>' +
        "</div>" +
      "</div>";
    more.parentNode.insertBefore(v, more.nextSibling);

    $("q24KhBack").addEventListener("click", function () { showView("more"); });
    $("q24KhGrid").addEventListener("click", function (e) {
      var t = e.target.closest ? e.target.closest("[data-j]") : null;
      if (t) khClaim(parseInt(t.getAttribute("data-j"), 10));
    });
    $("q24KhNew").addEventListener("click", function () {
      var nm = cleanName($("q24KhNewName").value) || "ختمة";
      var me = cleanName($("q24KhNewMe").value);
      if (!me) { toast("اكتب اسمك"); $("q24KhNewMe").focus(); return; }
      write(ME_KEY, me);
      khSet({ v: 1, id: newId(), name: nm, at: dayKey(), juz: {} });
      khRender();
      toast("الختمة بدأت — ابعت الرابط للي معاك");
    });
    $("q24KhShare").addEventListener("click", function () {
      var s = khGet();
      if (s) khCopy(s);
    });
    $("q24KhImp").addEventListener("click", function () {
      var r = $("q24KhImpRow");
      r.style.display = r.style.display === "none" ? "flex" : "none";
      if (r.style.display === "flex") $("q24KhImpIn").focus();
    });
    $("q24KhImpGo").addEventListener("click", function () {
      var inp = $("q24KhImpIn");
      if (khImport(inp.value)) { inp.value = ""; $("q24KhImpRow").style.display = "none"; }
    });
    $("q24KhMe").addEventListener("change", function () {
      var v2 = cleanName(this.value);
      write(ME_KEY, v2);
      khRender();
    });
    $("q24KhReset").addEventListener("click", function () {
      if (!window.confirm("تمسح الختمة من الجهاز؟")) return;
      try { localStorage.removeItem(KH_KEY); } catch (e) { }
      khRender();
      toast("اتمسحت");
    });
  }

  /* ======================= تركيب الأقسام ======================= */
  function moreButton(label, viewId, before) {
    var more = document.querySelector("#view-more .morelist");
    if (!more || more.querySelector('[data-q24="' + viewId + '"]')) return;
    var b = el("button");
    b.setAttribute("data-q24", viewId);
    b.innerHTML = esc(label) + '<span class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></span>';
    b.addEventListener("click", function () { showView(viewId); });
    var anchor = before ? more.querySelector(before) : null;
    if (anchor) more.insertBefore(b, anchor); else more.appendChild(b);
  }

  function init() {
    chalMount();
    khBuildView();
    moreButton("ختمة جماعية", "khatma", '[data-view="settings"]');
    khRender();
    var me = $("q24KhMe");
    if (me) me.value = khMe();
    khFromHash();
  }

  Q.refresh = function () { chalRender(); khRender(); };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

;
/* ==== playlists.js ==== */
/* ============================================================================
   playlists.js — بند ١٥٨: قوائم التشغيل في المشغل
   ----------------------------------------------------------------------------
   ملف مستقل. مفيش أي تعديل على app.js ولا player-extra.js ولا audio-extra.js.
   الجسر الوحيد: window.QR (state / save / stations / surahName / toast / stopRadio).

   اللي بيعمله:
     • تبويب «قوائم التشغيل» جوه شاشة المشغل، جنب المشغل نفسه.
     • المستخدم يعمل قوائم، يضيف تلاوات (قارئ + سورة)، يرتّبها (فوق/تحت)،
       يشغّلها بالترتيب، يحذف بند أو قائمة كاملة.
     • كله محلي في localStorage (qr_pl_v1) ويفضل بعد ما التطبيق يتقفل.
     • التشغيل نفسه بنفس زرار المحطة الموجود في «اختر مصدر» — يعني كل منطق
       التطبيق (إيقاف التلاوة عند تشغيل الإذاعة، مؤقت النوم، mediaSession)
       شغال زي ما هو، مفيش مشغل تاني.
     • آخر السورة: بنكمّل على البند اللي بعدها في القائمة. لو خلصت القائمة
       بنوقف ونقول للمستخدم، بدل ما التطبيق يقلب على السورة اللي بعدها لوحده.

   ملاحظة ترتيب التحميل: الملف ده بيتحمّل قبل player-extra.js في index.html،
   عشان مستمع «ended» بتاعنا يبقى الأول. لو القائمة شغالة، هو اللي بيقرر
   اللي بعدها وبيوقف الباقي (stopImmediatePropagation) — عشان مايتشغّلش
   مصدرين ورا بعض.
   ========================================================================== */
(function () {
  "use strict";

  var Q = window.QR;          /* showView / toast (جسر app.js) */
  var A = window.QRA;         /* audio / stations / state (جسر المشغل) */
  if (!Q || !A || !A.audio) { return; }

  var K = "qr_pl_v1";
  var K_RESUME = "qr_ar_resume_v1";

  var $ = function (id) { return document.getElementById(id); };
  function mk(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (txt != null) { e.textContent = txt; }
    return e;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function toast(m) { try { if (Q.toast) { Q.toast(m); } else if (A.toast) { A.toast(m); } } catch (e) { } }
  function read(k, d) {
    try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; }
    catch (e) { return d; }
  }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }

  /* ------------------------------ البيانات ------------------------------ */
  var D = read(K, null);
  if (!D || typeof D !== "object") { D = {}; }
  if (!D.lists || !D.lists.length || Object.prototype.toString.call(D.lists) !== "[object Array]") { D.lists = []; }
  if (!D.active || typeof D.active !== "object") { D.active = null; }
  if (typeof D.seq !== "number") { D.seq = D.lists.length; }
  if (!D.open || typeof D.open !== "string") { D.open = D.lists.length ? D.lists[0].id : ""; }
  if (!D.tab) { D.tab = "lists"; }
  D.v = 1;

  function saveD() { write(K, D); }
  function listById(id) {
    for (var i = 0; i < D.lists.length; i++) { if (D.lists[i].id === id) { return D.lists[i]; } }
    return null;
  }
  function newId() { D.seq += 1; return "l" + D.seq.toString(36) + Math.floor(Math.random() * 900 + 100).toString(36); }

  /* ------------------------------ السور ------------------------------ */
  var SURAHS = null;
  function loadSurahs(cb) {
    if (SURAHS) { cb(); return; }
    fetch("./quran/surahs.json").then(function (r) {
      if (!r.ok) { throw new Error("http"); }
      return r.json();
    }).then(function (j) {
      SURAHS = (j || []).map(function (s) {
        return { n: +s.number, name: String(s.name), ayahs: +s.numberOfAyahs };
      }).filter(function (s) { return s.n && s.name; });
      cb();
    }).catch(function () {
      SURAHS = [];
      cb();
    });
  }
  function surahName(n) {
    n = +n;
    if (SURAHS) {
      for (var i = 0; i < SURAHS.length; i++) { if (SURAHS[i].n === n) { return SURAHS[i].name; } }
    }
    try { var t = A.surahName(n); if (t) { return t; } } catch (e) { }
    return "سورة " + n;
  }

  /* ------------------------------ المصادر ------------------------------ */
  function stations() { try { return A.stations() || []; } catch (e) { return []; } }
  function reciters() {
    return stations().filter(function (s) { return s.type === "reciter"; });
  }
  function stationById(id) {
    var L = stations();
    for (var i = 0; i < L.length; i++) { if (L[i].id === id) { return L[i]; } }
    return null;
  }
  function appState() { try { return A.state || {}; } catch (e) { return {}; } }
  function rowFor(s) {
    if (!s) { return null; }
    var rows = document.querySelectorAll("#stationList .srow");
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].getAttribute("aria-label") === s.name) { return rows[i]; }
    }
    return null;
  }
  function countTxt(n) {
    if (n === 1) { return "تلاوة واحدة"; }
    if (n === 2) { return "تلاوتين"; }
    if (n >= 3 && n <= 10) { return n + " تلاوات"; }
    return n + " تلاوة";
  }
  function surahTitle(n) { return "سورة " + surahName(n); }
  function isRecPlaying() {
    var st = appState();
    var s = stationById(st.station);
    return !!(s && s.type === "reciter");
  }
  function curItem() {
    var st = appState();
    var s = stationById(st.station);
    if (!s || s.type !== "reciter") { return null; }
    return { id: s.id, s: Number(st.reciterSurah) || 1 };
  }

  /* ------------------------------ التشغيل ------------------------------ */
  /* بنشغّل بنفس زرار المحطة الموجود، زي player-extra.js بالظبط: نحط محطة
     مؤقتة عشان الزرار يبقى «محطة جديدة» وميعملش toggle ويوقف الصوت. */
  function playItem(it) {
    if (!it) { return false; }
    var s = stationById(it.id);
    var row = rowFor(s);
    if (!row) { return false; }
    var st = appState();
    st.station = "__qpl";
    st.reciterSurah = Number(it.s) || 1;
    try { A.save(); } catch (e) { }
    row.click();
    return true;
  }

  function activeInfo() {
    if (!D.active) { return null; }
    var list = listById(D.active.lid);
    if (!list || !list.items.length) { return null; }
    var i = Math.max(0, Math.min(Number(D.active.i) || 0, list.items.length - 1));
    return { list: list, i: i, item: list.items[i] };
  }
  /* هل اللي شغال دلوقتي هو بند القائمة فعلًا؟ (لو المستخدم غيّر المحطة بنفسه
     بنسيب القائمة، ما بنخطفش الصوت) */
  function stillOnItem() {
    var a = activeInfo();
    if (!a) { return false; }
    var c = curItem();
    return !!(c && c.id === a.item.id && c.s === Number(a.item.s));
  }

  function playList(lid, from) {
    var list = listById(lid);
    if (!list || !list.items.length) { toast("القائمة فاضية — ضيف تلاوة الأول"); return; }
    var i = Math.max(0, Math.min(Number(from) || 0, list.items.length - 1));
    D.active = { lid: lid, i: i };
    saveD();
    if (playItem(list.items[i])) {
      var s = stationById(list.items[i].id);
      toast("بيشغّل «" + list.name + "» — " + surahTitle(list.items[i].s) + (s ? " · " + s.name : ""));
    } else {
      D.active = null;
      saveD();
      toast("تعذّر التشغيل الآن — جرّب مرة أخرى");
    }
    render();
  }

  function clearActive() {
    if (!D.active) { return; }
    D.active = null;
    saveD();
  }

  /* نفس اللي audio-resilience.js بيعمله في ended: بنشيل موضع الاستئناف
     للسورة اللي خلصت، عشان «كمّل من حيث ما وقفت» مايفضلش عند آخرها */
  function dropResume(id, s) {
    try {
      var rec = read(K_RESUME, {}) || {};
      var key = id + "|" + s;
      if (rec[key]) { delete rec[key]; write(K_RESUME, rec); }
    } catch (e) { }
  }

  /* ------------------------------ آخر السورة ------------------------------ */
  document.addEventListener("ended", function (e) {
    if (!e.target || e.target !== A.audio) { return; }
    var a = activeInfo();
    if (!a) { return; }
    if (!stillOnItem()) { clearActive(); return; }
    e.stopImmediatePropagation();

    dropResume(a.item.id, a.item.s);
    var nxt = a.i + 1;
    if (nxt < a.list.items.length) {
      D.active = { lid: a.list.id, i: nxt };
      saveD();
      var ok = playItem(a.list.items[nxt]);
      if (!ok) { clearActive(); }
      render();
      return;
    }
    clearActive();
    try { if (A.stopRadio) { A.stopRadio(); } } catch (err) { }
    toast("خلصت «" + a.list.name + "»");
    render();
  }, true);

  /* ============================== الواجهة ============================== */
  var card = null, body = null, nameRow = null;

  function buildCard() {
    if (card || $("qplCard")) { card = $("qplCard"); body = $("qplBody"); return; }
    var player = document.querySelector("#view-radio .card.player");
    if (!player || !player.parentNode) { return; }
    card = mk("div", "card qpl");
    card.id = "qplCard";
    card.innerHTML =
      '<div class="qpl-seg" role="tablist" aria-label="المشغل وقوائم التشغيل">' +
      '<button type="button" class="on" role="tab" aria-selected="true" data-qpl-tab="lists">قوائم التشغيل</button>' +
      '<button type="button" role="tab" aria-selected="false" data-qpl-tab="add">إضافة تلاوة</button>' +
      '</div>' +
      '<div id="qplBody"></div>';
    player.parentNode.insertBefore(card, player.nextSibling);
    body = $("qplBody");

    Array.prototype.forEach.call(card.querySelectorAll("[data-qpl-tab]"), function (b) {
      b.addEventListener("click", function () { setTab(b.getAttribute("data-qpl-tab")); });
    });
    body.addEventListener("click", onBodyClick);
    body.addEventListener("change", onBodyChange);
  }

  function setTab(t) {
    D.tab = (t === "add") ? "add" : "lists";
    saveD();
    Array.prototype.forEach.call(card.querySelectorAll("[data-qpl-tab]"), function (b) {
      var on = b.getAttribute("data-qpl-tab") === D.tab;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    render();
  }

  /* ---------- تبويب القوائم ---------- */
  function renderLists() {
    var a = activeInfo();
    var html = '<div class="qpl-head">' +
      '<div class="qpl-h"><b>قوائمي</b><span>' + D.lists.length + '</span></div>' +
      '<button type="button" class="qpl-new" id="qplNew">+ قائمة جديدة</button>' +
      '</div>' +
      '<div class="qpl-name" id="qplNameRow" hidden>' +
      '<input id="qplNameInp" type="text" maxlength="40" placeholder="اسم القائمة" aria-label="اسم القائمة">' +
      '<button type="button" class="qpl-ok" id="qplNameOk">حفظ</button>' +
      '<button type="button" class="qpl-cancel" id="qplNameCancel">إلغاء</button>' +
      '</div>';

    if (!D.lists.length) {
      html += '<div class="qpl-empty"><b>لا توجد قوائم بعد.</b><span>أنشئ قائمة، وأضف فيها تلاوات، وشغّلها بالترتيب.</span></div>';
      return html;
    }

    html += '<div class="qpl-lists">';
    D.lists.forEach(function (list) {
      var on = !!(a && a.list.id === list.id);
      var open = D.open === list.id;
      var first = list.items.length ? (surahName(list.items[0].s)) : "";
      var sub = list.items.length
        ? (countTxt(list.items.length) + (on ? " · يعمل الآن" : "") + (first ? " · يبدأ بـ" + first : ""))
        : "فاضية — ضيف تلاوة";
      html += '<div class="qpl-row' + (on ? " on" : "") + '">' +
        '<button type="button" class="qpl-play" data-play="' + esc(list.id) + '" aria-label="شغّل ' + esc(list.name) + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.14v13.72c0 .8.87 1.3 1.56.9l11-6.86a1.05 1.05 0 0 0 0-1.8l-11-6.86A1.05 1.05 0 0 0 8 5.14z"/></svg></button>' +
        '<button type="button" class="qpl-meta" data-open="' + esc(list.id) + '" aria-expanded="' + (open ? "true" : "false") + '">' +
        '<b>' + esc(list.name) + '</b><span>' + esc(sub) + '</span></button>' +
        '<button type="button" class="qpl-ren" data-ren="' + esc(list.id) + '" aria-label="تغيير الاسم">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.6 19.4l.9-3.6 9.1-9.1 2.7 2.7-9.1 9.1z"/><path d="M14 5.3l1.6-1.6a1.4 1.4 0 0 1 2 0l1.7 1.7a1.4 1.4 0 0 1 0 2L17.7 9z"/></svg></button>' +
        '<button type="button" class="qpl-x" data-del="' + esc(list.id) + '" aria-label="حذف القائمة">✕</button>' +
        '</div>';
      if (open) {
        html += '<div class="qpl-open">';
        if (!list.items.length) {
          html += '<div class="qpl-open-empty">لا توجد تلاوات في هذه القائمة. افتح تبويب «إضافة تلاوة».</div>';
        } else {
          list.items.forEach(function (it, i) {
            var st = stationById(it.id);
            var now = !!(a && a.list.id === list.id && a.i === i);
            html += '<div class="qpl-t' + (now ? " now" : "") + '">' +
              '<span class="qpl-n">' + (i + 1) + '</span>' +
              '<button type="button" class="qpl-go" data-go="' + esc(list.id) + ":" + i + '">' +
              '<b>' + esc(surahName(it.s)) + '</b><span>' + esc(st ? st.name : it.id) + '</span></button>' +
              '<span class="qpl-mv">' +
              '<button type="button" data-up="' + esc(list.id) + ":" + i + '" aria-label="فوق"' + (i === 0 ? " disabled" : "") + '>▲</button>' +
              '<button type="button" data-dn="' + esc(list.id) + ":" + i + '" aria-label="تحت"' + (i === list.items.length - 1 ? " disabled" : "") + '>▼</button>' +
              '</span>' +
              '<button type="button" class="qpl-rm" data-rm="' + esc(list.id) + ":" + i + '" aria-label="حذف">✕</button>' +
              '</div>';
          });
        }
        html += '</div>';
      }
    });
    html += '</div>';
    return html;
  }

  /* ---------- تبويب الإضافة ---------- */
  function renderAdd() {
    var recs = reciters();
    if (!recs.length) { return '<div class="qpl-empty"><b>لا يوجد قرّاء متاحون الآن.</b></div>'; }
    var cur = curItem();
    var html = '<div class="qpl-add">' +
      '<label class="qpl-lb" for="qplRec">القارئ</label>' +
      '<select id="qplRec" class="qpl-sel">' +
      recs.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.name) + '</option>'; }).join("") +
      '</select>' +
      '<label class="qpl-lb" for="qplSur">السورة</label>' +
      '<select id="qplSur" class="qpl-sel">' +
      (SURAHS && SURAHS.length
        ? SURAHS.map(function (s) { return '<option value="' + s.n + '">' + s.n + " — " + esc(s.name) + '</option>'; }).join("")
        : '<option value="1">1 — الفاتحة</option>') +
      '</select>' +
      '<label class="qpl-lb" for="qplList">القائمة</label>' +
      '<select id="qplList" class="qpl-sel">' +
      (D.lists.length
        ? D.lists.map(function (l) { return '<option value="' + esc(l.id) + '"' + (D.open === l.id ? " selected" : "") + '>' + esc(l.name) + '</option>'; }).join("")
        : '<option value="">قائمة جديدة</option>') +
      '</select>' +
      '<div class="qpl-name" id="qplNewRow"' + (D.lists.length ? " hidden" : "") + '>' +
      '<input id="qplNewName" type="text" maxlength="40" placeholder="اسم القائمة الجديدة" aria-label="اسم القائمة الجديدة">' +
      '</div>' +
      '<button type="button" class="qpl-btn qpl-primary" id="qplAddBtn">أضف للقائمة</button>' +
      (cur ? '<button type="button" class="qpl-btn" id="qplAddNow">أضف ما يعمل الآن (' + esc(surahTitle(cur.s)) + ')</button>' : "") +
      '<div class="qpl-hint">التلاوات محفوظة على جهازك فقط، وتبقى بعد إغلاق التطبيق.</div>' +
      '</div>';
    return html;
  }

  function render() {
    if (!body) { return; }
    if (D.tab === "add") {
      if (!SURAHS) {
        body.innerHTML = '<div class="qpl-empty"><b>جارٍ تجهيز السور…</b></div>';
        loadSurahs(function () { render(); });
        return;
      }
      body.innerHTML = renderAdd();
      return;
    }
    body.innerHTML = renderLists();
  }

  /* ---------- الأحداث ---------- */
  function splitKey(v) {
    var p = String(v || "").split(":");
    return { id: p[0], i: Number(p[1]) || 0 };
  }

  function hitOf(node) {
    var t = node;
    while (t && t !== body) {
      if (t.nodeType === 1) {
        if (t.id === "qplNew" || t.id === "qplNameOk" || t.id === "qplNameCancel" ||
            t.id === "qplAddBtn" || t.id === "qplAddNow") { return t; }
        if (t.getAttribute("data-play") || t.getAttribute("data-open") || t.getAttribute("data-ren") ||
            t.getAttribute("data-del") || t.getAttribute("data-go") || t.getAttribute("data-up") ||
            t.getAttribute("data-dn") || t.getAttribute("data-rm")) { return t; }
      }
      t = t.parentNode;
    }
    return null;
  }

  function onBodyClick(e) {
    var t = hitOf(e.target);
    if (!t) { return; }
    var g = function (a) { return t.getAttribute(a); };

    if (t.id === "qplNew") { showNameEditor("", true); return; }
    if (t.id === "qplNameOk") { commitName(); return; }
    if (t.id === "qplNameCancel") { hideNameEditor(); return; }

    if (g("data-play")) { playList(g("data-play"), 0); return; }
    if (g("data-open")) {
      var oid = g("data-open");
      D.open = (D.open === oid) ? "" : oid;
      saveD();
      render();
      return;
    }
    if (g("data-ren")) { showNameEditor(g("data-ren"), false); return; }
    if (g("data-del")) { askDelete(g("data-del")); return; }
    if (g("data-go")) { var k1 = splitKey(g("data-go")); playList(k1.id, k1.i); return; }
    if (g("data-up")) { move(splitKey(g("data-up")), -1); return; }
    if (g("data-dn")) { move(splitKey(g("data-dn")), 1); return; }
    if (g("data-rm")) { removeItem(splitKey(g("data-rm"))); return; }
    if (t.id === "qplAddBtn") { addItem(); return; }
    if (t.id === "qplAddNow") { addNow(); return; }
  }

  function onBodyChange(e) {
    if (e.target && e.target.id === "qplList") {
      var row = $("qplNewRow");
      if (row) { row.hidden = !!e.target.value; }
    }
  }

  /* ---------- إنشاء / تسمية ---------- */
  var editing = "";

  function showNameEditor(lid, isNew) {
    editing = isNew ? "__new" : lid;
    var row = $("qplNameRow");
    if (!row) { return; }
    var inp = $("qplNameInp");
    row.hidden = false;
    if (inp) {
      var l = lid ? listById(lid) : null;
      inp.value = l ? l.name : "";
      inp.placeholder = l ? "اسم القائمة" : "اسم القائمة الجديدة";
      try { inp.focus(); } catch (e) { }
    }
  }
  function hideNameEditor() {
    editing = "";
    var row = $("qplNameRow");
    if (row) { row.hidden = true; }
  }
  function commitName() {
    var inp = $("qplNameInp");
    var name = inp ? String(inp.value || "").trim() : "";
    if (!name) { toast("اكتب اسم للقائمة"); return; }
    if (editing === "__new") {
      var l = { id: newId(), name: name, items: [], at: Date.now() };
      D.lists.push(l);
      D.open = l.id;
      toast("اتعملت «" + name + "»");
    } else if (editing) {
      var old = listById(editing);
      if (old) { old.name = name; toast("اتغيّر الاسم"); }
    }
    saveD();
    hideNameEditor();
    render();
  }

  /* ---------- حذف ---------- */
  var delArm = "", delTimer = null;

  function askDelete(lid) {
    var list = listById(lid);
    if (!list) { return; }
    if (delArm !== lid) {
      delArm = lid;
      toast("اضغط ✕ مرة أخرى لحذف «" + list.name + "»");
      clearTimeout(delTimer);
      delTimer = setTimeout(function () { delArm = ""; }, 4000);
      return;
    }
    delArm = "";
    clearTimeout(delTimer);
    var a = activeInfo();
    if (a && a.list.id === lid) { clearActive(); }
    for (var i = 0; i < D.lists.length; i++) {
      if (D.lists[i].id === lid) { D.lists.splice(i, 1); break; }
    }
    if (D.open === lid) { D.open = D.lists.length ? D.lists[0].id : ""; }
    saveD();
    toast("اتحذفت «" + list.name + "»");
    render();
  }

  /* ---------- ترتيب / حذف بند ---------- */
  function move(key, d) {
    var list = listById(key.id);
    if (!list) { return; }
    var i = key.i, j = i + d;
    if (j < 0 || j >= list.items.length) { return; }
    var t = list.items[i];
    list.items[i] = list.items[j];
    list.items[j] = t;
    if (D.active && D.active.lid === list.id) {
      if (D.active.i === i) { D.active.i = j; }
      else if (D.active.i === j) { D.active.i = i; }
    }
    saveD();
    render();
  }

  function removeItem(key) {
    var list = listById(key.id);
    if (!list) { return; }
    var it = list.items[key.i];
    if (!it) { return; }
    list.items.splice(key.i, 1);
    if (D.active && D.active.lid === list.id) {
      if (!list.items.length) { D.active = null; }
      else if (D.active.i > key.i) { D.active.i -= 1; }
      else if (D.active.i === key.i) { D.active.i = Math.min(D.active.i, list.items.length - 1); }
    }
    saveD();
    toast("اتشالت " + surahTitle(it.s) + " من «" + list.name + "»");
    render();
  }

  /* ---------- إضافة ---------- */
  function targetList() {
    var sel = $("qplList");
    var lid = sel ? String(sel.value || "") : "";
    if (lid) { return listById(lid); }
    var inp = $("qplNewName");
    var name = inp ? String(inp.value || "").trim() : "";
    if (!name) { name = "قائمتي " + (D.lists.length + 1); }
    var l = { id: newId(), name: name, items: [], at: Date.now() };
    D.lists.push(l);
    D.open = l.id;
    return l;
  }

  function push(list, item) {
    var last = list.items[list.items.length - 1];
    if (last && last.id === item.id && Number(last.s) === Number(item.s)) {
      toast("هذا آخر عنصر في القائمة أصلًا");
      return false;
    }
    list.items.push(item);
    saveD();
    toast("اتضافت " + surahTitle(item.s) + " لـ«" + list.name + "»");
    return true;
  }

  function addItem() {
    var rec = $("qplRec"), sur = $("qplSur");
    if (!rec || !sur) { return; }
    var list = targetList();
    if (push(list, { id: String(rec.value), s: Number(sur.value) || 1 })) {
      D.tab = "lists";
      saveD();
      setTab("lists");
    } else {
      render();
    }
  }

  function addNow() {
    var c = curItem();
    if (!c) { toast("لا توجد تلاوة تعمل الآن"); return; }
    var list = targetList();
    if (push(list, c)) {
      D.tab = "lists";
      saveD();
      setTab("lists");
    } else {
      render();
    }
  }

  /* ============================== التركيب ============================== */
  function boot() {
    buildCard();
    if (!card) { return; }
    /* التاب الافتراضي = قوائم التشغيل */
    Array.prototype.forEach.call(card.querySelectorAll("[data-qpl-tab]"), function (b) {
      var on = b.getAttribute("data-qpl-tab") === D.tab;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    render();
    loadSurahs(function () { if (D.tab === "add") { render(); } });

    /* لو المستخدم غيّر المصدر بنفسه، القائمة بتتوقف عن التحكم في اللي بعدها */
    document.addEventListener("click", function (e) {
      var t = e.target, hit = null;
      while (t && t !== document) {
        if (t.nodeType === 1 && t.classList && t.classList.contains("srow")) { hit = t; break; }
        t = t.parentNode;
      }
      if (!hit) { return; }
      setTimeout(function () { if (D.active && !stillOnItem()) { clearActive(); render(); } }, 80);
    }, true);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

;
/* ==== player-extra.js ==== */
/* ============================================================================
   player-extra.js — المسار ٣: المشغل
   تطبيق إذاعة القرآن الكريم — ملف مستقل بيتحمّل من index.html بعد app.js

   الوظيفة بس — مفيش أي ستايل جديد هنا ولا ملف CSS.
   كل عنصر واخد كلاس موجود في التطبيق أصلًا:
     • صف التحكم: .skiprow + .skipbtn (نفس أزرار السابق/التالي في المشغل)
     • زرار التشغيل الكبير: #playBtn الأصلي زي ما هو (104px)
     • صف الأدوات: .sleeprow + .chip  (ونشاط المفضلة بـ .chip.sel)
     • الشيت: .m22-back / .m22-sheet / .m22-hd / .m22-body / .m22-tool / .m22-x
       (نفس مكوّن شيت «أدوات» المصحف — نفس الفتح والقفل والأنيميشن)
   الكلاسات الجديدة اللي محتاجة ستايل من مسار ١ مكتوبة في التقرير.

   اللي بيعمله:
   ١) شريط التقدم = نفس شريط المشغل الموجود (#elapsed / #scrub)، والوقت
      المتبقي بيتكتب في #totalTime بصيغة mm:ss. البث المباشر مالوش شريط
      أصلًا (scrubBlock مخفي) وعلامة «على الهواء» الموجودة هي اللي بتبان.
   ٢) أزرار: السابق / 10 ث / (تشغيل-إيقاف) / 10 ث / التالي.
   ٣) قائمة انتظار في شيت: حذف + إعادة ترتيب، وبتشتغل مع «استمع لاحقاً».
   ٤) التالي/السابق بيمشوا في القائمة بترتيبها، وآخر السورة بيكمّل عليها.
   ٥) عشوائي من نفس القسم (نفس القائمة).
   ٦) مفضلة: بيضغط زرار ★ الموجود في صف المحطة — نفس التخزين والسلوك.
   ٧) مشاركة اللي شغال: الاسم + لينك التطبيق.

   الجسر الوحيد: window.QRA (من app.js) و window.AX (من audio-extra.js).
   مفيش أي تعديل في منطق التشغيل: التشغيل نفسه بيتم بنفس زرار المحطة الموجود،
   فالـseek والتلاوات والإذاعات وإيقاف التلاوة عند تشغيل الإذاعة زي ما هم،
   ومؤقت النوم بيفضل شغال على أي حاجة بتتشغل من هنا.
   ============================================================================ */
(function () {
  "use strict";

  var B = window.QRA;
  if (!B || !B.audio) { return; }

  var $ = function (id) { return document.getElementById(id); };
  var $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  var APP_URL = location.href.split("?")[0];
  var KQ = "qr_p3q_v1";

  /* ---------------- أدوات صغيرة ---------------- */
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function toast(m) { try { B.toast(m); } catch (e) { } }
  function state() { try { return B.state || {}; } catch (e) { return {}; } }
  function saveState() { try { B.save(); } catch (e) { } }
  function stations() { try { return B.stations() || []; } catch (e) { return []; } }
  function byId(id) { var L = stations(); for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
  function curStation() { return byId(state().station) || stations()[0] || null; }
  function isRec(s) { return !!(s && s.type === "reciter"); }
  function surahNo() { return Number(state().reciterSurah) || 1; }
  function surahName(n) { try { var t = B.surahName(+n); if (t) { return t; } } catch (e) { } return "سورة " + n; }
  function surahTitle(n) { var nm = surahName(n); return nm.indexOf("سورة") === 0 ? nm : "سورة " + nm; }
  function mmss(sec) {
    if (!isFinite(sec) || sec < 0) { sec = 0; }
    sec = Math.floor(sec);
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }
  function sleepRemain() {
    var e = Number(state().sleepEnd) || 0;
    if (!e) { return 0; }
    var r = e - Date.now();
    return r > 0 ? r : 0;
  }
  function mk(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (txt != null) { e.textContent = txt; }
    return e;
  }
  function icon(paths, w) {
    return '<svg viewBox="0 0 24 24" width="' + (w || 18) + '" height="' + (w || 18) +
      '" aria-hidden="true" fill="currentColor">' + paths + '</svg>';
  }
  var IC = {
    prev: icon('<path d="M7.4 5.4h2.3v13.2H7.4zM18.6 5.9v12.2L9.6 12z"/>'),
    next: icon('<path d="M14.3 5.4h2.3v13.2h-2.3zM5.4 5.9v12.2L14.4 12z"/>'),
    back10: '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 5.6a6.6 6.6 0 1 1-6.5 5.4"/><path d="M12.3 3.2 8.6 5.7l3.7 2.5" fill="currentColor" stroke="none"/></svg>',
    fwd10: '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 5.6a6.6 6.6 0 1 0 6.5 5.4"/><path d="M11.7 3.2l3.7 2.5-3.7 2.5" fill="currentColor" stroke="none"/></svg>',
    shuffle: icon('<path d="M4 6.6h3.1c1.7 0 2.7.9 3.7 2.4l2.4 3.7c1 1.5 2 2.4 3.7 2.4H20v2.2h-3.1c-1.7 0-2.7-.9-3.7-2.4l-2.4-3.7c-1-1.5-2-2.4-3.7-2.4H4z"/><path d="M15.9 3.3 20 6.6l-4.1 3.3z"/><path d="M15.9 14.2 20 17.5l-4.1 3.3z"/>', 16),
    list: icon('<path d="M4.6 6.4h14.8v1.9H4.6zM4.6 11.1h14.8v1.9H4.6zM4.6 15.8h9.4v1.9H4.6z"/>', 16),
    heart: icon('<path d="M12 20.1S4.2 15 4.2 9.9A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.8 2.7c0 5.1-7.8 10.2-7.8 10.2z"/>', 16),
    plus: icon('<path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/>', 16),
    share: icon('<path d="M17.7 3.1a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM6.3 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM17.7 15.9a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM8.6 11.1l6.8-3.5 1 1.9-6.8 3.5zM8.6 12.9l6.8 3.5 1-1.9-6.8-3.5z"/>', 16),
    up: icon('<path d="M12 7.4 19 14.4l-1.4 1.4L12 10.2l-5.6 5.6L5 14.4z"/>', 16),
    down: icon('<path d="M12 16.6 5 9.6l1.4-1.4L12 13.8l5.6-5.6L19 9.6z"/>', 16),
    x: icon('<path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4z"/>', 15)
  };

  /* ================================================================
     قائمة الانتظار
     القائمة بتتبني لوحدها من القسم اللي شغال:
       الإذاعات → الإذاعات المباشرة بالترتيب
       قارئ    → سوره الـ114 بالترتيب
     وأي حذف أو إعادة ترتيب بيعمله المستخدم بيفضل محفوظ.
     ================================================================ */
  var Q = lsGet(KQ, null);
  if (!Q || !Q.list || !Q.list.length || typeof Q.i !== "number") { Q = { kind: "", list: [], i: 0 }; }
  function saveQ() { lsSet(KQ, { kind: Q.kind, list: Q.list, i: Q.i }); }
  function liveStations() { return stations().filter(function (s) { return s.type === "live"; }); }
  function currentItem() {
    var s = curStation();
    if (!s) { return null; }
    return isRec(s) ? { id: s.id, surah: surahNo() } : { id: s.id };
  }
  function clampI() {
    if (Q.i < 0) { Q.i = 0; }
    if (Q.i > Q.list.length - 1) { Q.i = Q.list.length - 1; }
  }
  function syncQueue() {
    var s = curStation();
    if (!s) { return; }
    var kind = isRec(s) ? ("surah:" + s.id) : "live";
    if (Q.kind !== kind) {
      Q.kind = kind;
      if (isRec(s)) {
        Q.list = [];
        for (var n = 1; n <= 114; n++) { Q.list.push({ id: s.id, surah: n }); }
        Q.i = surahNo() - 1;
      } else {
        Q.list = liveStations().map(function (x) { return { id: x.id }; });
        Q.i = 0;
        for (var j = 0; j < Q.list.length; j++) { if (Q.list[j].id === s.id) { Q.i = j; } }
      }
      clampI();
      saveQ();
      return;
    }
    var k = -1, m, it;
    for (m = 0; m < Q.list.length; m++) {
      it = Q.list[m];
      if (isRec(s)) { if (it.id === s.id && it.surah === surahNo()) { k = m; break; } }
      else if (it.id === s.id) { k = m; break; }
    }
    if (k > -1) { Q.i = k; return; }
    var c = currentItem();
    if (c) { Q.list.splice(Math.min(Q.i, Q.list.length), 0, c); saveQ(); }
  }

  function rowFor(s) {
    if (!s) { return null; }
    var rows = $$("#stationList .srow");
    for (var i = 0; i < rows.length; i++) { if (rows[i].getAttribute("aria-label") === s.name) { return rows[i]; } }
    return null;
  }
  /* التشغيل بيتم بنفس زرار المحطة الموجود في القائمة، عشان كل منطق التطبيق
     (إيقاف التلاوة، markStation، بدائل البث، mediaSession، مؤقت النوم) يشتغل
     زي ما هو. زرار المحطة بيعمل toggle لو نفس المحطة، فبنحط محطة مؤقتة الأول
     عشان المسار يبقى «محطة جديدة» ويبدأ من الأول. */
  function playItem(it) {
    if (!it) { return false; }
    var s = byId(it.id);
    var row = rowFor(s);
    if (!row) { return false; }
    state().station = "__p3";
    if (it.surah) { state().reciterSurah = it.surah; }
    saveState();
    row.click();
    return true;
  }

  function step(d) {
    syncQueue();
    var n = Q.list.length;
    if (!n) { return; }
    var wrap = (Q.kind === "live");
    var j = Q.i + d;
    if (j < 0) { if (!wrap) { toast("هذا أول عنصر في القائمة"); return; } j = n - 1; }
    if (j > n - 1) { if (!wrap) { toast("هذا آخر عنصر في القائمة"); return; } j = 0; }
    var it = Q.list[j];
    if (!it) { return; }
    Q.i = j;
    saveQ();
    if (playItem(it)) { paint(); }
  }

  function shuffleNow() {
    syncQueue();
    var n = Q.list.length;
    if (n < 2) { toast("لا يوجد سوى مصدر واحد في هذا القسم"); return; }
    var j = -1, k, t;
    for (t = 0; t < 40; t++) { k = Math.floor(Math.random() * n); if (k !== Q.i) { j = k; break; } }
    if (j < 0) { j = (Q.i + 1) % n; }
    var it = Q.list[j];
    Q.i = j;
    saveQ();
    if (!playItem(it)) { return; }
    var s = byId(it.id);
    toast("عشوائي: " + (it.surah ? surahTitle(it.surah) : (s ? s.name : "")));
    paint();
  }

  /* ---------------- مفضلة (نفس زرار ★ الموجود) ---------------- */
  function favOn() {
    var s = curStation();
    return !!(s && (state().favs || []).indexOf(s.id) > -1);
  }
  function favToggle() {
    var row = rowFor(curStation());
    var star = row ? row.querySelector(".star") : null;
    if (!star) { return; }
    star.click();
    paint();
  }

  /* ---------------- مشاركة اللي شغال ---------------- */
  function shareNow() {
    var s = curStation();
    if (!s) { return; }
    var what = isRec(s) ? (surahTitle(surahNo()) + " بصوت " + s.name) : (s.name + " — بث مباشر");
    var txt = "أستمع إلى " + what + "\nمن تطبيق إذاعة القرآن الكريم\n" + APP_URL;
    if (navigator.share) {
      try { navigator.share({ title: "إذاعة القرآن الكريم", text: txt }).catch(function () { }); return; } catch (e) { }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { toast("تم النسخ — ألصقه في أي مكان"); }, function () { toast("تعذّرت المشاركة الآن"); });
      return;
    }
    toast("تعذّرت المشاركة الآن");
  }

  /* ---------------- «استمع لاحقاً» (audio-extra.js) ---------------- */
  function AXapi() { return window.AX || null; }
  function laterAdd() {
    var s = curStation();
    if (!s) { return; }
    var A = AXapi();
    if (!A || !A.add) { toast("«استمع لاحقًا» غير متاح الآن"); return; }
    A.add(isRec(s) ? { k: "surah", rid: s.id, s: surahNo() } : { k: "live", id: s.id });
  }

  /* ================================================================
     واجهة المشغل
     ================================================================ */
  var deck = null, badge = null, chipFav = null, btnPrev = null, btnNext = null, sheetOn = false;

  function buildDeck() {
    var card = document.querySelector("#view-radio .card.player");
    if (!card || deck) { return; }

    deck = mk("div", "p3-deck");
    deck.id = "p3deck";
    deck.innerHTML =
      '<div class="skiprow p3-ctl">' +
        '<button type="button" class="skipbtn" id="p3prev" aria-label="السابق">' + IC.prev + '</button>' +
        '<button type="button" class="skipbtn" id="p3back" aria-label="رجوع 10 ثوان">' + IC.back10 + '<span>10</span></button>' +
        '<button type="button" class="skipbtn" id="p3fwd" aria-label="تقديم 10 ثوان"><span>10</span>' + IC.fwd10 + '</button>' +
        '<button type="button" class="skipbtn" id="p3next" aria-label="التالي">' + IC.next + '</button>' +
      '</div>' +
      '<div class="sleeprow p3-acts">' +
        '<button type="button" class="chip" id="p3shuffle">' + IC.shuffle + ' عشوائي</button>' +
        '<button type="button" class="chip" id="p3queue">' + IC.list + ' القائمة <b class="p3-badge" id="p3badge">0</b></button>' +
        '<button type="button" class="chip" id="p3fav" aria-pressed="false">' + IC.heart + ' <span id="p3favTxt">مفضلة</span></button>' +
        '<button type="button" class="chip" id="p3later">' + IC.plus + ' استمع لاحقًا</button>' +
        '<button type="button" class="chip" id="p3share">' + IC.share + ' مشاركة</button>' +
      '</div>';

    var anchor = $("retryBtn");
    if (anchor && anchor.parentNode === card) { card.insertBefore(deck, anchor.nextSibling); }
    else { card.appendChild(deck); }

    /* صف الأزرار القديم (10 ث / السابقة / التالية / 10 ث) بقى مكرر:
       نفس الوظايف موجودة في صف التحكم الجديد. بنشيله من الشاشة، وبنحتفظ
       بزرارَي الـ10 ث عشان نضغطهم برمجيًا (نفس المنطق بالظبط). */
    var oldBack = $("skipBack"), oldFwd = $("skipFwd");
    var oldRow = document.querySelector("#view-radio .card.player .skiprow:not(.p3-ctl)");
    if (oldRow && oldRow.parentNode) { oldRow.parentNode.removeChild(oldRow); }

    badge = $("p3badge");
    chipFav = $("p3fav");
    btnPrev = $("p3prev");
    btnNext = $("p3next");

    $("p3prev").addEventListener("click", function () { step(-1); });
    $("p3next").addEventListener("click", function () { step(1); });
    $("p3back").addEventListener("click", function () { if (oldBack) { oldBack.click(); } });
    $("p3fwd").addEventListener("click", function () { if (oldFwd) { oldFwd.click(); } });
    $("p3shuffle").addEventListener("click", shuffleNow);
    $("p3queue").addEventListener("click", openSheet);
    $("p3fav").addEventListener("click", favToggle);
    $("p3later").addEventListener("click", laterAdd);
    $("p3share").addEventListener("click", shareNow);
  }

  /* ---------------- الشيت ---------------- */
  var sBack = null, sSheet = null;

  function sheetEls() {
    if (sSheet) { return; }
    sBack = mk("div", "m22-back");
    sBack.addEventListener("click", closeSheet);
    sSheet = mk("div", "m22-sheet");
    sSheet.id = "p3sheet";
    sSheet.setAttribute("role", "dialog");
    sSheet.setAttribute("aria-modal", "true");
    sSheet.setAttribute("aria-label", "قائمة الانتظار");
    document.body.appendChild(sBack);
    document.body.appendChild(sSheet);
  }

  function openSheet() {
    sheetEls();
    syncQueue();
    sSheet.innerHTML = "";

    var hd = mk("div", "m22-hd");
    hd.appendChild(mk("b", null, "قائمة الانتظار"));
    var x = mk("button", "m22-x");
    x.type = "button";
    x.innerHTML = IC.x;
    x.setAttribute("aria-label", "إغلاق");
    x.addEventListener("click", closeSheet);
    hd.appendChild(x);
    sSheet.appendChild(hd);

    var body = mk("div", "m22-body");
    sSheet.appendChild(body);

    var s = curStation();
    body.appendChild(mk("div", "m22-note",
      (isRec(s) ? ("سور " + s.name) : "الإذاعات") + " — الترتيب هو ترتيب التشغيل، و«التالي» يسير عليه"));

    if (!Q.list.length) { body.appendChild(mk("div", "m22-note", "القائمة فارغة.")); }

    Q.list.slice(Q.i).forEach(function (it, n) {
      var i = Q.i + n;
      var st = byId(it.id);
      if (!st) { return; }
      var isNow = (i === Q.i);
      var row = mk("div", "m22-tool p3-row" + (isNow ? " p3-now" : ""));
      row.appendChild(mk("span", "p3-n", String(i + 1)));

      var tx = mk("div", "p3-tx");
      var l1 = mk("div");
      l1.appendChild(mk("b", null, it.surah ? surahTitle(it.surah) : st.name));
      var l2 = mk("div");
      l2.appendChild(mk("span", "smeta", it.surah ? ("بصوت " + st.name) : (st.tag || "بث مباشر")));
      tx.appendChild(l1);
      tx.appendChild(l2);
      row.appendChild(tx);

      if (isNow) {
        row.appendChild(mk("span", "smeta", "يعمل الآن"));
      } else {
        if (n > 1) {
          var up = mk("button", "rshare");
          up.type = "button";
          up.innerHTML = IC.up;
          up.setAttribute("aria-label", "أعلى");
          up.addEventListener("click", function () { moveItem(i, -1); });
          row.appendChild(up);
        }
        if (i < Q.list.length - 1) {
          var dn = mk("button", "rshare");
          dn.type = "button";
          dn.innerHTML = IC.down;
          dn.setAttribute("aria-label", "أسفل");
          dn.addEventListener("click", function () { moveItem(i, 1); });
          row.appendChild(dn);
        }
        var del = mk("button", "rshare");
        del.type = "button";
        del.innerHTML = IC.x;
        del.setAttribute("aria-label", "أزل من القائمة");
        del.addEventListener("click", function () { removeItem(i); });
        row.appendChild(del);
      }
      body.appendChild(row);
    });

    laterSection(body);

    var rem = sleepRemain();
    if (rem > 0) {
      body.appendChild(mk("div", "m22-note", "مؤقت النوم يعمل — المتبقي " + mmss(rem / 1000) + "، وسيتوقف الصوت تلقائيًا"));
    }
    body.appendChild(mk("div", "m22-note", "الترتيب أعلاه هو ترتيب التشغيل. «السابق» يعود في القائمة نفسها."));

    sBack.classList.add("on");
    sSheet.classList.add("on");
    sheetOn = true;
    paint();

    /* أسماء السور بتيجي بعد التحميل — لو لسه، نعيد الرسم مرة بعد شوية */
    if (isRec(s) && namesPending() && (openSheet.tries = (openSheet.tries || 0) + 1) <= 6) {
      setTimeout(function () { if (sheetOn) { openSheet(); } }, 600);
    } else { openSheet.tries = 0; }
  }

  /* قسم «استمع لاحقاً» — نفس القائمة اللي في التطبيق، من غير نسخة تانية */
  function laterSection(body) {
    var A = AXapi();
    if (!A || !A.state) { return; }
    var stt = A.state() || {};
    var list = stt.queue || [];
    var now = stt.now || null;

    var head = mk("div", "shead");
    head.appendChild(mk("div", "stitle", "استمع لاحقًا"));
    head.appendChild(mk("div", "smeta", list.length ? (list.length + " في القائمة") : "فارغة"));
    body.appendChild(head);

    if (now) {
      var r0 = mk("div", "m22-tool p3-row");
      var t0 = mk("div", "p3-tx");
      var q1 = mk("div"); q1.appendChild(mk("b", null, laterTitle(A, now)));
      var q2 = mk("div"); q2.appendChild(mk("span", "smeta", "يعمل من «استمع لاحقًا»"));
      t0.appendChild(q1); t0.appendChild(q2);
      r0.appendChild(t0);
      body.appendChild(r0);
    }

    list.slice(0, 4).forEach(function (it, i) {
      var r = mk("div", "m22-tool p3-row");
      r.appendChild(mk("span", "p3-n", String(i + 1)));
      var t = mk("div", "p3-tx");
      var s1 = mk("div"); s1.appendChild(mk("b", null, laterTitle(A, it)));
      var s2 = mk("div"); s2.appendChild(mk("span", "smeta", laterSub(A, it)));
      t.appendChild(s1); t.appendChild(s2);
      r.appendChild(t);
      body.appendChild(r);
    });
    if (list.length > 4) { body.appendChild(mk("div", "m22-note", "و" + (list.length - 4) + " أيضًا في القائمة")); }

    var acts = mk("div", "sleeprow");
    if (list.length) {
      var play = mk("button", "chip", "شغّل «استمع لاحقًا»");
      play.type = "button";
      play.addEventListener("click", function () {
        try { A.play(list[0]); closeSheet(); } catch (e) { toast("تعذّر التشغيل"); }
      });
      acts.appendChild(play);
    }
    var open = mk("button", "chip", "افتح «استمع لاحقاً»");
    open.type = "button";
    open.addEventListener("click", function () {
      try { closeSheet(); A.go("queue"); } catch (e) { }
    });
    acts.appendChild(open);
    body.appendChild(acts);

    if (!list.length && !now) {
      body.appendChild(mk("div", "m22-note", "زر «استمع لاحقًا» بجوار التحكم يضيف ما يعمل الآن هنا."));
    }
  }

  /* أسماء عناصر «استمع لاحقاً» من غير ما نعيد بناء منطقها */
  function laterTitle(A, it) {
    if (!it) { return ""; }
    if (it.k === "surah") { return surahTitle(it.s); }
    if (it.k === "live") { var st = byId(it.id); return st ? st.name : "بث مباشر"; }
    if (it.k === "story") { return "قصة"; }
    if (it.k === "ayah") { return surahTitle(it.s) + " — آية " + it.a; }
    return "عنصر";
  }
  function laterSub(A, it) {
    if (!it) { return ""; }
    if (it.k === "surah") { var st = byId(it.rid); return st ? ("بصوت " + st.name) : "تلاوة"; }
    if (it.k === "live") { return "بث مباشر"; }
    if (it.k === "story") { return "قصص الأنبياء"; }
    if (it.k === "ayah") { return "آية"; }
    return "";
  }

  /* أسماء السور لسه بتتحمّل؟ (التطبيق بيرجّع «سورة 1» لحد ما القائمة توصل) */
  function namesPending() {
    return surahName(1) === "سورة 1" || surahName(2) === "سورة 2";
  }

  function closeSheet() {
    if (sBack) { sBack.classList.remove("on"); }
    if (sSheet) { sSheet.classList.remove("on"); }
    sheetOn = false;
  }

  function moveItem(i, d) {
    var j = i + d;
    if (j < 0 || j > Q.list.length - 1) { return; }
    var t = Q.list[i];
    Q.list[i] = Q.list[j];
    Q.list[j] = t;
    if (Q.i === i) { Q.i = j; }
    else if (Q.i === j) { Q.i = i; }
    saveQ();
    openSheet();
  }

  function removeItem(i) {
    if (i === Q.i) { return; }               /* اللي شغال مش بيتشال */
    Q.list.splice(i, 1);
    if (i < Q.i) { Q.i -= 1; }
    clampI();
    saveQ();
    openSheet();
    toast("أُزيل من القائمة");
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && sheetOn) { closeSheet(); }
  });

  /* ================================================================
     الرسم والمزامنة
     ================================================================ */
  /* الوقت المتبقي بيتكتب في #totalTime نفسه (بعد ما app.js بيكتب الإجمالي)،
     فمافيش عنصر جديد ولا ستايل جديد، والشريط هو شريط المشغل الأصلي. */
  function paintTime() {
    if (!deck) { return; }
    var s = curStation();
    if (!s || !isRec(s)) { return; }
    var a = B.audio;
    var d = isFinite(a.duration) ? a.duration : 0;
    var c = a.currentTime || 0;
    var tot = $("totalTime");
    if (tot && d > 0) {
      if (tot.getAttribute("dir") !== "ltr") { tot.setAttribute("dir", "ltr"); }
      tot.textContent = "-" + mmss(Math.max(0, d - c));
    }
  }

  function paint() {
    if (!deck) { return; }
    var s = curStation();
    if (!s) { return; }
    syncQueue();
    var rec = isRec(s);

    var up = Math.max(0, Q.list.length - 1 - Q.i);
    if (badge) {
      badge.textContent = String(up);
      badge.style.display = up ? "" : "none";
    }
    var on = favOn();
    if (chipFav) {
      chipFav.classList.toggle("sel", on);
      chipFav.setAttribute("aria-pressed", on ? "true" : "false");
      var t = $("p3favTxt");
      if (t) { t.textContent = on ? "في المفضلة" : "مفضلة"; }
    }
    /* أزرار السابق/التالي بتتقفل عند آخر القائمة (سور)، والإذاعات بتلف */
    if (btnPrev && btnNext) {
      if (rec) {
        btnPrev.disabled = (Q.i <= 0);
        btnNext.disabled = (Q.i >= Q.list.length - 1);
      } else {
        btnPrev.disabled = false;
        btnNext.disabled = false;
      }
    }
    /* الـ10 ث مالهاش معنى في البث المباشر */
    var b10 = $("p3back"), f10 = $("p3fwd");
    if (b10) { b10.style.display = rec ? "" : "none"; }
    if (f10) { f10.style.display = rec ? "" : "none"; }

    if (rec) { paintTime(); }
    if (sheetOn) { markNow(); }
  }

  function markNow() {
    if (!sSheet) { return; }
    var rows = sSheet.querySelectorAll(".p3-row");
    for (var i = 0; i < rows.length; i++) { rows[i].classList.toggle("p3-now", i === Q.i); }
  }

  /* ================================================================
     آخر سورة: التطبيق بيروح للسورة اللي بعدها لوحده — بنخليها تمشي على
     القائمة بالترتيب (عشان الحذف والترتيب يبقى له معنى)، ولو مفيش جاي
     بنسيبه يتصرف زي ما هو.
     ================================================================ */
  document.addEventListener("ended", function (e) {
    if (e.target !== B.audio) { return; }
    try {
      var s = curStation();
      if (!isRec(s)) { return; }
      if (sleepRemain() === 0 && Number(state().sleepEnd) > 0) { return; }  /* المؤقت قافل */
      syncQueue();
      var j = Q.i + 1;
      if (j > Q.list.length - 1) { return; }
      var it = Q.list[j];
      if (!it || it.id !== s.id || it.surah === surahNo()) { return; }
      if (!rowFor(byId(it.id))) { return; }
      e.stopPropagation();                 /* من غير ما app.js يقلب على السورة اللي بعدها */
      Q.i = j;
      saveQ();
      playItem(it);
      paint();
    } catch (err) { }
  }, true);

  /* ================================================================
     التشغيل
     ================================================================ */
  function init() {
    buildDeck();
    if (!deck) { return; }
    var a = B.audio;
    a.addEventListener("timeupdate", paintTime);
    a.addEventListener("loadedmetadata", paint);
    a.addEventListener("durationchange", paint);
    a.addEventListener("playing", paint);
    a.addEventListener("pause", paint);
    var nm = $("stationName");
    if (nm && window.MutationObserver) {
      new MutationObserver(function () { paint(); }).observe(nm, { childList: true, characterData: true, subtree: true });
    }
    var pick = $("surahPick");
    if (pick) { pick.addEventListener("change", function () { setTimeout(paint, 60); }); }
    syncQueue();
    paint();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

;
/* ==== aqsa-theme.js ==== */
/* ============================================================================
   aqsa-theme.js — ستايل «مصحف المسجد الأقصى» لصفحة المصحف

   بيعمل تلات حاجات بس:
   ١) بيحفظ اختيار الستايل (تنزيل / الأقصى) ويحطه على <html data-mushaf-style>.
   ٢) بيرسم البرواز الزخرفي كطبقة SVG مطلقة جوه صفحة المصحف — مقاسات الصفحة
      والنص والخط ما بيتلمسوش خالص.
   ٣) بيضيف كارت «صفحة المصحف» في الإعدادات.

   مفيش أي حرف أو رقم بيتكتب هنا: اسم السورة وأرقام الآيات ورقم الصفحة كلهم
   من ملفات التطبيق نفسه زي ما هم.
   ============================================================================ */
(function () {
  'use strict';

  var KEY = 'qr_aqsa_style';
  var root = document.documentElement;
  var style = 'tanzil';
  try { if (localStorage.getItem(KEY) === 'aqsa') style = 'aqsa'; } catch (e) { }

  function $(id) { return document.getElementById(id); }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) { } }

  /* ---------- الصفحة ---------- */
  function page() {
    var host = $('qtext');
    if (!host) return null;
    return host.querySelector('.mpage.mlines');
  }

  function metrics(pg) {
    var r = pg.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    var W = Math.round(r.width), H = Math.round(r.height);
    var head = pg.querySelector('.mhead');
    var T = 0;
    if (head) T = Math.round(head.getBoundingClientRect().bottom - r.top);
    if (!T || T < 14 || T > H * 0.2) T = Math.round(H * 0.066);
    var cs = getComputedStyle(pg);
    var padX = parseFloat(cs.paddingLeft) || 15;
    var t = Math.round(Math.min(15, Math.max(9, padX - 3)));
    return { W: W, H: H, T: T, t: t };
  }

  /* ---------- البرواز ---------- */
  function patterns() {
    return '' +
      '<pattern id="aqBand" width="9" height="9" patternUnits="userSpaceOnUse">' +
        '<rect width="9" height="9" style="fill:var(--aq-pink)"/>' +
        '<path d="M4.5 1.15c1.05 1.35 1.05 2.55 0 3.9-1.05-1.35-1.05-2.55 0-3.9z" style="fill:var(--aq-pink-l);stroke:var(--aq-green);stroke-width:.42"/>' +
        '<path d="M4.5 7.85c1.05-1.35 1.05-2.55 0-3.9-1.05 1.35-1.05 2.55 0 3.9z" style="fill:var(--aq-pink-l);stroke:var(--aq-green);stroke-width:.42"/>' +
        '<circle cx="4.5" cy="4.5" r=".75" style="fill:var(--aq-red)"/>' +
      '</pattern>' +
      '<pattern id="aqTop" width="13" height="13" patternUnits="userSpaceOnUse">' +
        '<rect width="13" height="13" style="fill:var(--aq-paper-hi)"/>' +
        '<path d="M6.5 2.1c1.7 1.5 1.7 4.2 0 5.7-1.7-1.5-1.7-4.2 0-5.7z" style="fill:var(--aq-pink);stroke:var(--aq-green);stroke-width:.38;opacity:.55"/>' +
        '<path d="M2.4 9.9c.8-.6 1.6-.6 2.4 0" style="fill:none;stroke:var(--aq-green-l);stroke-width:.42;opacity:.5"/>' +
        '<circle cx="10.2" cy="10.3" r=".6" style="fill:var(--aq-red);opacity:.4"/>' +
      '</pattern>';
  }

  function cornerBlock(x, y, c) {
    var m = c / 2, d = c * 0.30, e = c * 0.215;
    return '<g>' +
      '<rect x="' + x + '" y="' + y + '" width="' + c + '" height="' + c + '" rx="1.2" style="fill:var(--aq-paper-hi);stroke:var(--aq-green);stroke-width:1"/>' +
      '<rect x="' + (x + 1.6) + '" y="' + (y + 1.6) + '" width="' + (c - 3.2) + '" height="' + (c - 3.2) + '" rx=".8" style="fill:none;stroke:var(--aq-gold);stroke-width:.55"/>' +
      /* نجمة تمانية: مربع + مربع مايل ٤٥° */
      '<rect x="' + (x + m - d) + '" y="' + (y + m - d) + '" width="' + (2 * d) + '" height="' + (2 * d) + '" style="fill:var(--aq-pink-l);stroke:var(--aq-green);stroke-width:.6"/>' +
      '<rect x="' + (x + m - d) + '" y="' + (y + m - d) + '" width="' + (2 * d) + '" height="' + (2 * d) + '" transform="rotate(45 ' + (x + m) + ' ' + (y + m) + ')" style="fill:none;stroke:var(--aq-green);stroke-width:.6"/>' +
      '<circle cx="' + (x + m) + '" cy="' + (y + m) + '" r="' + e + '" style="fill:var(--aq-red)"/>' +
      '</g>';
  }

  function svgFor(m) {
    var W = m.W, H = m.H, T = m.T, t = m.t;
    var a = 1.6;                       /* بداية البرواز من حد الورقة */
    var b0 = a, b1 = a + t;            /* الحد الخارجي والداخلي للشريط */
    var c = t + 3;                     /* مربع الركن */
    var hb = Math.max(6, Math.round(t * 0.52));   /* سمك شريط الترويسة */
    var p = [];
    p.push('<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" preserveAspectRatio="none" aria-hidden="true">');
    p.push('<defs>' + patterns() + '</defs>');

    /* --- الترويسة: شريط زخرفي فوق وتحت، والوسط كريمي لاسم الجزء --- */
    p.push('<rect x="' + b0 + '" y="' + b0 + '" width="' + (W - 2 * b0) + '" height="' + hb + '" style="fill:url(#aqBand)"/>');
    p.push('<rect x="' + b0 + '" y="' + (T - hb - 1) + '" width="' + (W - 2 * b0) + '" height="' + hb + '" style="fill:url(#aqBand)"/>');

    /* --- الشرائط الجانبية والسفلية --- */
    p.push('<rect x="' + b0 + '" y="' + T + '" width="' + t + '" height="' + (H - b0 - T) + '" style="fill:url(#aqBand)"/>');
    p.push('<rect x="' + (W - b1) + '" y="' + T + '" width="' + t + '" height="' + (H - b0 - T) + '" style="fill:url(#aqBand)"/>');
    p.push('<rect x="' + b0 + '" y="' + (H - b1) + '" width="' + (W - 2 * b0) + '" height="' + t + '" style="fill:url(#aqBand)"/>');

    /* --- الحدود: أخضر خارجي، ثم أخضر داخلي وشعرة ذهبية على التلات جهات --- */
    p.push('<rect x="' + (b0 + 0.45) + '" y="' + (b0 + 0.45) + '" width="' + (W - 2 * b0 - 0.9) + '" height="' + (H - 2 * b0 - 0.9) + '" style="fill:none;stroke:var(--aq-green-d);stroke-width:.9"/>');
    p.push('<path d="M' + (b1 - 0.45) + ' ' + T + ' V' + (H - b1 + 0.45) + ' H' + (W - b1 + 0.45) + ' V' + T + '" style="fill:none;stroke:var(--aq-green);stroke-width:1"/>');
    p.push('<path d="M' + (b1 + 1.3) + ' ' + T + ' V' + (H - b1 - 1.3) + ' H' + (W - b1 - 1.3) + ' V' + T + '" style="fill:none;stroke:var(--aq-gold-l);stroke-width:.55;opacity:.9"/>');

    /* --- خطوط تحت الترويسة --- */
    p.push('<path d="M' + b0 + ' ' + (T - 0.5) + ' H' + (W - b0) + '" style="stroke:var(--aq-green);stroke-width:1"/>');
    p.push('<path d="M' + (b0 + 1.4) + ' ' + (T - 1.9) + ' H' + (W - b0 - 1.4) + '" style="stroke:var(--aq-gold);stroke-width:.55;opacity:.85"/>');
    p.push('<path d="M' + b0 + ' ' + (b0 + hb + 0.4) + ' H' + (W - b0) + '" style="stroke:var(--aq-green);stroke-width:.8;opacity:.9"/>');
    p.push('<path d="M' + b0 + ' ' + (T - hb - 1.6) + ' H' + (W - b0) + '" style="stroke:var(--aq-green);stroke-width:.8;opacity:.9"/>');

    /* --- مربعات الأركان --- */
    p.push(cornerBlock(b0, b0, c));
    p.push(cornerBlock(W - b0 - c, b0, c));
    p.push(cornerBlock(b0, H - b0 - c, c));
    p.push(cornerBlock(W - b0 - c, H - b0 - c, c));

    p.push('</svg>');
    return p.join('');
  }

  function frameEl(pg, make) {
    var f = pg.querySelector('.aqsa-frame');
    if (!f && make) {
      f = document.createElement('div');
      f.className = 'aqsa-frame';
      f.setAttribute('aria-hidden', 'true');
      pg.insertBefore(f, pg.firstChild);
    }
    return f;
  }

  function draw() {
    var pg = page();
    if (!pg) return;
    if (style !== 'aqsa') { var old = pg.querySelector('.aqsa-frame'); if (old) old.remove(); return; }
    if (!pg.getClientRects().length) return;
    var m = metrics(pg);
    if (!m) return;
    var f = frameEl(pg, true);
    if (!f) return;
    var key = m.W + 'x' + m.H + 'x' + m.T + 'x' + m.t;
    if (f.getAttribute('data-k') === key) return;
    f.setAttribute('data-k', key);
    f.innerHTML = svgFor(m);
  }

  var tDraw = 0;
  function drawSoon() { clearTimeout(tDraw); tDraw = setTimeout(draw, 40); }

  /* ---------- تفعيل الستايل ---------- */
  function apply() {
    if (style === 'aqsa') root.setAttribute('data-mushaf-style', 'aqsa');
    else root.removeAttribute('data-mushaf-style');
    var opts = document.querySelectorAll('[data-aqsa]');
    for (var i = 0; i < opts.length; i++) {
      var on = opts[i].getAttribute('data-aqsa') === style;
      opts[i].classList.toggle('on', on);
      opts[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var now = $('aqsaNow');
    if (now) now.textContent = style === 'aqsa' ? 'الأقصى' : 'تنزيل';
    if (style === 'aqsa') drawSoon();
  }

  function setStyle(v) {
    style = v === 'aqsa' ? 'aqsa' : 'tanzil';
    save(style);
    apply();
    if (style === 'aqsa') { setTimeout(draw, 60); setTimeout(draw, 400); }
  }

  /* ---------- كارت الإعدادات ---------- */
  function mountCard() {
    var view = $('view-settings');
    if (!view || $('aqsaCard')) return;
    var cards = view.querySelectorAll('.card');
    var anchor = null;
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].querySelector('#darkRow')) { anchor = cards[i]; break; }
    }
    var card = document.createElement('div');
    card.className = 'card';
    card.id = 'aqsaCard';
    card.innerHTML = '<div class="shead"><div class="stitle">صفحة المصحف</div>' +
                     '<div class="smeta" id="aqsaNow">\u062a\u0646\u0632\u064a\u0644</div></div>' +
                     '<div class="darkrow" id="aqsaRow" role="group" aria-label="\u0633\u062a\u0627\u064a\u0644 \u0635\u0641\u062d\u0629 \u0627\u0644\u0645\u0635\u062d\u0641">' +
                     '<button type="button" data-aqsa="tanzil">\u062a\u0646\u0632\u064a\u0644</button>' +
                     '<button type="button" data-aqsa="aqsa">\u0627\u0644\u0623\u0642\u0635\u0649</button></div>' +
                     '<div class="noterow">\u00ab\u0627\u0644\u0623\u0642\u0635\u0649\u00bb \u0628\u064a\u062d\u0627\u0643\u064a \u0645\u0635\u062d\u0641 \u0627\u0644\u0645\u0633\u062c\u062f \u0627\u0644\u0623\u0642\u0635\u0649 \u0627\u0644\u0645\u0637\u0628\u0648\u0639: \u0648\u0631\u0642 \u0643\u0631\u064a\u0645\u064a\u060c \u0628\u0631\u0648\u0627\u0632 \u0623\u062e\u0636\u0631 \u0648\u0648\u0631\u062f\u064a\u060c \u0648\u0643\u0627\u0631\u062a\u0648\u0646\u0629 \u0627\u0633\u0645 \u0627\u0644\u0633\u0648\u0631\u0629. \u0645\u0642\u0627\u0633 \u0627\u0644\u0635\u0641\u062d\u0629 \u0648\u0627\u0644\u062e\u0637 \u0632\u064a \u0645\u0627 \u0647\u0645\u0627 \u0628\u0627\u0644\u0638\u0628\u0637.</div>';
    var btns = card.querySelectorAll('[data-aqsa]');
    for (var b = 0; b < btns.length; b++) {
      (function (btn) {
        btn.addEventListener('click', function () { setStyle(btn.getAttribute('data-aqsa')); });
      })(btns[b]);
    }
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(card, anchor.nextSibling);
    else view.insertBefore(card, view.firstChild);
  }

  /* ---------- التشغيل ---------- */
  function boot() {
    apply();
    mountCard();
    apply();
    draw();

    var host = $('qtext');
    if (host && window.MutationObserver) {
      new MutationObserver(function () { if (style === 'aqsa') drawSoon(); }).observe(host, { childList: true });
    }
    if (host && window.ResizeObserver) {
      var ro = new ResizeObserver(function () { if (style === 'aqsa') drawSoon(); });
      var pg = page(); if (pg) ro.observe(pg);
      new MutationObserver(function () { var p2 = page(); if (p2) ro.observe(p2); })
        .observe(host, { childList: true });
    }
    window.addEventListener('resize', function () { if (style === 'aqsa') setTimeout(draw, 200); });
    window.addEventListener('orientationchange', function () { if (style === 'aqsa') setTimeout(draw, 400); });
    [200, 600, 1400, 2600].forEach(function (t) { setTimeout(function () { if (style === 'aqsa') draw(); }, t); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

;
/* ==== p28-qibla-ar.js ==== */
/* ============================================================================
   p28-qibla-ar.js — مسار ٢٨: اتجاه القبلة من الكاميرا (AR)
   ----------------------------------------------------------------------------
   ملف جديد بالكامل. مفيش أي تعديل على أي ملف موجود.

   اللي بيعمله:
   • زرار «القبلة بالكاميرا» جوّه كارت القبلة.
   • لما المستخدم يدوسه: بيطلب إذن البوصلة وإذن الكاميرا الخلفية في نفس الضغطة
     (شرط سفاري على iOS: DeviceOrientationEvent.requestPermission لازم تتنادى
     من ضغطة مستخدم — مش لوحدها).
   • الكاميرا شغالة كخلفية، وفوقها سهم بيدور مع حركة الموبايل ويشاور على القبلة.
   • مفيش دعم / إذن مرفوض / كاميرا مشغولة: الشاشة بتبقى بوصلة عادية (بدون كاميرا)
     وفيها رسالة بتقول السبب ومسار بديل شغال. مفيش شاشة فاضية ومفيش تعليق.
   • القبلة بتتحسب بحساب الدايرة العظمى (great-circle initial bearing) من إحداثيات
     المستخدم لمكة (21.4225, 39.8262) — مش تقريب مستوي.
   • مفيش تسجيل ولا حفظ لأي صورة: الستريم بيتقفل بالكامل عند الإغلاق.
   ============================================================================ */
(function () {
  "use strict";

  var KAABA = { lat: 21.4225, lon: 39.8262 };
  var EARTH_KM = 6371.0088;

  /* نفس إحداثيات قائمة المدن في app.js (CITIES) — نسخة محلية عشان الملف
     يشتغل من غير ما نلمس app.js. لو التطبيق ضاف مدينة جديدة، بتتقرا من
     النص اللي على الشاشة، ولو مش معروفة بنستخدم بني سويف ونقول إنها تقديرية. */
  var CITIES = {
    benisuef: { name: "بني سويف", lat: 29.0661, lon: 31.0994 },
    cairo:    { name: "القاهرة", lat: 30.0444, lon: 31.2357 },
    giza:     { name: "الجيزة", lat: 30.0131, lon: 31.2089 },
    alex:     { name: "الإسكندرية", lat: 31.2001, lon: 29.9187 },
    mansoura: { name: "المنصورة", lat: 31.0409, lon: 31.3785 },
    tanta:    { name: "طنطا", lat: 30.7865, lon: 31.0004 },
    minya:    { name: "المنيا", lat: 28.1099, lon: 30.7503 },
    assiut:   { name: "أسيوط", lat: 27.1809, lon: 31.1837 },
    sohag:    { name: "سوهاج", lat: 26.5591, lon: 31.6957 },
    luxor:    { name: "الأقصر", lat: 25.6872, lon: 32.6396 },
    aswan:    { name: "أسوان", lat: 24.0889, lon: 32.8998 },
    kuwait:   { name: "الكويت", lat: 29.3759, lon: 47.9774 },
    riyadh:   { name: "الرياض", lat: 24.7136, lon: 46.6753 },
    jeddah:   { name: "جدة", lat: 21.4858, lon: 39.1925 },
    makkah:   { name: "مكة المكرمة", lat: 21.4225, lon: 39.8262 },
    madinah:  { name: "المدينة المنورة", lat: 24.5247, lon: 39.5692 },
    dubai:    { name: "دبي", lat: 25.2048, lon: 55.2708 },
    doha:     { name: "الدوحة", lat: 25.2854, lon: 51.5310 }
  };

  /* ---------------- أدوات ---------------- */
  function $(id) { return document.getElementById(id); }
  function norm(d) { d = Number(d) % 360; return d < 0 ? d + 360 : d; }
  function short(a, b) { return ((b - a + 540) % 360) - 180; }
  function fmtDeg(v) { return (Math.round(norm(v)) % 360) + "°"; }  /* أرقام لاتينية */
  function isNum(v) { return typeof v === "number" && isFinite(v); }

  /* القبلة: الانحراف الابتدائي على سطح الكرة */
  function qiblaBearing(lat, lon) {
    var toRad = Math.PI / 180, toDeg = 180 / Math.PI;
    var p1 = lat * toRad, p2 = KAABA.lat * toRad;
    var dl = (KAABA.lon - lon) * toRad;
    var y = Math.sin(dl) * Math.cos(p2);
    var x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
    return norm(Math.atan2(y, x) * toDeg);
  }
  /* المسافة على الكرة (هافرساين) */
  function distanceKm(lat, lon) {
    var toRad = Math.PI / 180;
    var dp = (KAABA.lat - lat) * toRad, dl = (KAABA.lon - lon) * toRad;
    var a = Math.sin(dp / 2) * Math.sin(dp / 2) +
            Math.cos(lat * toRad) * Math.cos(KAABA.lat * toRad) * Math.sin(dl / 2) * Math.sin(dl / 2);
    return 2 * EARTH_KM * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  /* ---------------- حالة ---------------- */
  var st = {
    built: false,
    open: false,
    mode: "plain",        /* camera | plain */
    reason: "idle",       /* idle | denied | unsupported | nocamera | busy | noheading */
    camReady: false,
    oriReady: false,
    heading: null,
    place: null,
    approx: true,
    qibla: null,
    dist: null,
    stream: null,
    listening: false,
    gotHeading: false,
    aligned: false,
    watchdog: null,
    watchdog2: null
  };

  /* ---------------- قراءة موقع المستخدم من التطبيق ----------------
     app.js بيفتح جسر window.QR؛ بنقرا منه المدينة المختارة. مفيش أي طلب
     موقع هنا — الطلب بيحصل بس لو المستخدم داس «استخدم موقعي». */
  function appCity() {
    var id = null, shownName = "";
    try {
      if (window.QR && typeof window.QR.state === "function") {
        var s = window.QR.state();
        if (s && s.S && s.S.settings) id = s.S.settings.city;
      }
    } catch (e) { /* الجسر مش موجود؟ مفيش مشكلة */ }
    var el = $("qiblaFrom");
    if (el && el.textContent) shownName = el.textContent.replace(/[—\s]+/g, " ").trim();

    var c = id && CITIES[id] ? CITIES[id] : null;
    if (!c && shownName) {
      for (var k in CITIES) {
        if (Object.prototype.hasOwnProperty.call(CITIES, k) && CITIES[k].name === shownName) { c = CITIES[k]; break; }
      }
    }
    if (!c) {
      c = CITIES.benisuef;
      return { name: c.name, lat: c.lat, lon: c.lon, approx: true, guessed: true };
    }
    return { name: c.name, lat: c.lat, lon: c.lon, approx: true, guessed: false };
  }

  function setPlace(p) {
    st.place = p.name;
    st.approx = !!p.approx;
    st.qibla = qiblaBearing(p.lat, p.lon);
    st.dist = distanceKm(p.lat, p.lon);
  }

  /* ---------------- بناء الواجهة (مرة واحدة) ---------------- */
  function build() {
    if (st.built) return;
    var card = null;
    var anchor = $("compassBtn");
    if (anchor && anchor.parentNode) card = anchor.parentNode;
    if (!card || !$("view-qibla")) return;

    /* زرار الدخول جوّه كارت القبلة */
    var entry = document.createElement("div");
    entry.className = "p28-entry";
    entry.innerHTML =
      '<button type="button" class="p28-open" id="p28Open">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.4h3.1L9 6h6l1.9 2.4H20a1.6 1.6 0 0 1 1.6 1.6v8A1.6 1.6 0 0 1 20 19.6H4A1.6 1.6 0 0 1 2.4 18v-8A1.6 1.6 0 0 1 4 8.4Z"/><circle cx="12" cy="13.6" r="3.3"/></svg>' +
        '<span>القبلة بالكاميرا</span>' +
      '</button>' +
      '<div class="p28-note">الكاميرا الخلفية وفوقها سهم يشير إلى القبلة. إذا لم تكن الكاميرا أو البوصلة متاحة، تُفتح بوصلة عادية.</div>';
    card.appendChild(entry);

    /* الشاشة الكاملة */
    var wrap = document.createElement("div");
    wrap.className = "p28-wrap";
    wrap.id = "p28Wrap";
    wrap.setAttribute("dir", "rtl");
    wrap.innerHTML =
      '<div class="p28-stage">' +
        '<video class="p28-video" id="p28Video" playsinline muted autoplay></video>' +
        '<div class="p28-plainbg" id="p28PlainBg"></div>' +

        '<div class="p28-top">' +
          '<div class="p28-title" id="p28Title">القبلة بالكاميرا</div>' +
          '<button type="button" class="p28-x" id="p28Close" aria-label="إغلاق">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
          '</button>' +
        '</div>' +

        '<div class="p28-reticle" id="p28Reticle">' +
          '<div class="p28-arrow" id="p28Arrow">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6 19.2 20 12 15.4 4.8 20Z"/></svg>' +
          '</div>' +
          '<div class="p28-dial" id="p28Dial">' +
            '<div class="p28-rose" id="p28Rose">' +
              '<span class="p28-rose-n">N</span><span class="p28-rose-e">E</span>' +
              '<span class="p28-rose-s">S</span><span class="p28-rose-w">W</span>' +
            '</div>' +
            '<div class="p28-needle" id="p28Needle">' +
              '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6 19.2 20 12 15.4 4.8 20Z"/></svg>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="p28-panel" id="p28Panel">' +
          '<div class="p28-grid">' +
            '<div class="p28-cell"><span class="p28-k">اتجاه القبلة</span><b class="p28-v" id="p28Qibla">—</b></div>' +
            '<div class="p28-cell"><span class="p28-k">اتجاه الهاتف</span><b class="p28-v" id="p28Head">—</b></div>' +
          '</div>' +
          '<div class="p28-where" id="p28Where">—</div>' +
          '<div class="p28-status" id="p28Status" role="status" aria-live="polite">—</div>' +
          '<div class="p28-actions">' +
            '<button type="button" class="p28-btn" id="p28Cam">تشغيل الكاميرا</button>' +
            '<button type="button" class="p28-btn ghost" id="p28Loc">استخدم موقعي</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);

    st.built = true;

    $("p28Open").addEventListener("click", openAll);
    $("p28Close").addEventListener("click", closeAll);
    $("p28Cam").addEventListener("click", function () { retryCamera(); });
    $("p28Loc").addEventListener("click", useMyLocation);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && st.open) closeAll();
    });
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden" && st.open) stopCamera("hidden");
    });
  }

  /* ---------------- الإذونات ---------------- */
  function hasOrientationAPI() {
    return typeof window.DeviceOrientationEvent !== "undefined" && window.DeviceOrientationEvent !== null;
  }

  /* لازم تتنادى جوّه ضغطة المستخدم على iOS */
  function askOrientation() {
    if (!hasOrientationAPI()) return Promise.resolve("unsupported");
    var DOE = window.DeviceOrientationEvent;
    if (typeof DOE.requestPermission === "function") {
      try {
        return Promise.resolve(DOE.requestPermission()).then(function (r) {
          return r === "granted" ? "granted" : "denied";
        }).catch(function () { return "denied"; });
      } catch (e) { return Promise.resolve("denied"); }
    }
    return Promise.resolve("granted");
  }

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
    /* iOS: زاوية بوصلة حقيقية جاهزة (بتعوّض وضع الشاشة) */
    if (isNum(e.webkitCompassHeading)) return norm(e.webkitCompassHeading);
    /* أندرويد: لازم الحدث المطلق */
    if (e.absolute === true && isNum(e.alpha)) return norm(360 - e.alpha + screenAngle());
    return null;
  }

  function onOrientation(e) {
    var h = readHeading(e);
    if (h === null) return;
    st.gotHeading = true;
    st.oriReady = true;
    if (st.heading === null) st.heading = h;
    else {
      var d = short(st.heading, h);
      st.heading = norm(st.heading + d * 0.28);   /* تنعيم دايرة كاملة */
    }
    render();
  }

  function startListening() {
    if (st.listening) return;
    st.listening = true;
    window.addEventListener("deviceorientationabsolute", onOrientation, true);
    window.addEventListener("deviceorientation", onOrientation, true);
  }

  function stopListening() {
    if (!st.listening) return;
    st.listening = false;
    window.removeEventListener("deviceorientationabsolute", onOrientation, true);
    window.removeEventListener("deviceorientation", onOrientation, true);
  }

  /* ---------------- الكاميرا ---------------- */
  function camReason(err) {
    var n = (err && err.name) || "";
    if (n === "NotAllowedError" || n === "SecurityError" || n === "PermissionDeniedError") return "denied";
    if (n === "NotFoundError" || n === "DevicesNotFoundError" || n === "OverconstrainedError") return "nocamera";
    if (n === "NotReadableError" || n === "TrackStartError" || n === "AbortError") return "busy";
    return "error";
  }

  function attachStream(stream) {
    var v = $("p28Video");
    if (!v) { stopTracks(stream); return; }
    stopTracks(st.stream);
    st.stream = stream;
    try {
      v.muted = true;
      v.setAttribute("muted", "");
      v.setAttribute("playsinline", "");
      v.setAttribute("autoplay", "");
      v.srcObject = stream;
      var p = v.play();
      if (p && typeof p.catch === "function") p.catch(function () {});
    } catch (e) { /* مشكلة في التشغيل؟ الشاشة البديلة شغالة */ }
    st.camReady = true;
  }

  function stopTracks(stream) {
    if (!stream) return;
    try {
      var tracks = stream.getTracks ? stream.getTracks() : [];
      for (var i = 0; i < tracks.length; i++) { try { tracks[i].stop(); } catch (e) {} }
    } catch (e) {}
  }

  function startCamera() {
    var md = navigator.mediaDevices;
    if (!md || typeof md.getUserMedia !== "function") return Promise.resolve({ ok: false, reason: "unsupported" });
    var want = { audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 960 } } };
    return Promise.resolve(md.getUserMedia(want)).then(function (stream) {
      attachStream(stream);
      return { ok: true };
    }).catch(function (err) {
      var r = camReason(err);
      if (r === "nocamera" || r === "error") {
        return Promise.resolve(md.getUserMedia({ audio: false, video: true })).then(function (stream) {
          attachStream(stream);
          return { ok: true };
        }).catch(function (e2) { return { ok: false, reason: camReason(e2) }; });
      }
      return { ok: false, reason: r };
    });
  }

  function stopCamera(why) {
    stopTracks(st.stream);
    st.stream = null;
    st.camReady = false;
    var v = $("p28Video");
    if (v) { try { v.pause(); v.srcObject = null; } catch (e) {} }
    if (why === "hidden") {
      st.mode = "plain";
      st.reason = "hidden";
      render();
    }
  }

  /* ---------------- الدورة الكاملة ---------------- */
  function openAll() {
    build();
    if (!st.built) return;
    var wrap = $("p28Wrap");
    if (!wrap) return;

    setPlace(appCity());
    st.open = true;
    st.heading = null;
    st.gotHeading = false;
    st.oriReady = false;
    st.camReady = false;
    st.mode = "plain";
    st.reason = "idle";
    wrap.classList.add("show");
    document.documentElement.classList.add("p28-lock");
    $("p28Open").setAttribute("aria-expanded", "true");
    render();

    /* الطلبين بيتنادوا هنا جوّه الضغطة نفسها (شرط iOS) */
    var pOri = askOrientation();
    var pCam = startCamera();

    /* الكاميرا لو اتأخرت أكتر من 7 ثواني: بنكمل ببوصلة عادية بدل ما نعلّق */
    var camSettled = false;
    var camTimer = setTimeout(function () {
      if (!st.open || camSettled) return;
      camSettled = true;
      st.mode = "plain";
      st.reason = "camslow";
      stopCamera();
      render();
    }, 7000);

    pOri.then(function (oriRes) {
      var oriOk = oriRes === "granted";
      if (!st.open) { stopCamera(); return; }
      if (oriOk) {
        /* البوصلة جاهزة: بنعرضها فورًا، والكاميرا بتلحق */
        startListening();
        armWatchdog();
        st.mode = "plain";
        st.reason = "camwait";
      } else {
        st.mode = "plain";
        st.reason = oriRes === "denied" ? "ori-denied" : "ori-unsupported";
      }
      render();

      return pCam.then(function (camRes) {
        camSettled = true;
        clearTimeout(camTimer);
        if (!st.open) { stopTracks(st.stream); st.stream = null; return; }
        var camOk = !!(camRes && camRes.ok);
        if (oriOk && camOk) {
          st.mode = "camera";
          st.reason = "ok";
        } else {
          st.mode = "plain";
          st.reason = oriOk ? ((camRes && camRes.reason) || "error")
                            : (oriRes === "denied" ? "ori-denied" : "ori-unsupported");
          stopCamera();
        }
        render();
      });
    }).catch(function () {
      camSettled = true;
      clearTimeout(camTimer);
      st.mode = "plain";
      st.reason = "error";
      render();
    });
  }

  function retryCamera() {
    if (!st.open) return;
    $("p28Status").textContent = "جارٍ فتح الكاميرا…";
    var p = startCamera();
    p.then(function (r) {
      if (!st.open) return;
      if (r.ok && st.gotHeading) { st.mode = "camera"; st.reason = "ok"; }
      else if (r.ok) { st.mode = "plain"; st.reason = "noheading"; stopCamera(); }
      else { st.mode = "plain"; st.reason = r.reason || "error"; }
      render();
    });
  }

  function useMyLocation() {
    if (!navigator.geolocation || typeof navigator.geolocation.getCurrentPosition !== "function") {
      setStatus("المتصفح لا يدعم تحديد الموقع — القبلة محسوبة من المدينة المختارة.");
      return;
    }
    setStatus("جارٍ تحديد موقعك…");
    navigator.geolocation.getCurrentPosition(function (pos) {
      if (!st.open) return;
      var c = pos && pos.coords;
      if (!c || !isNum(c.latitude) || !isNum(c.longitude)) { render(); return; }
      st.place = "موقعك الحالي";
      st.approx = false;
      st.qibla = qiblaBearing(c.latitude, c.longitude);
      st.dist = distanceKm(c.latitude, c.longitude);
      render();
    }, function () {
      if (!st.open) return;
      st.approx = true;
      render("إذن الموقع مرفوض — القبلة من المدينة المختارة، تقديرية.");
    }, { enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 });
  }

  function armWatchdog() {
    clearTimeout(st.watchdog); clearTimeout(st.watchdog2);
    st.watchdog = setTimeout(function () {
      if (!st.open || st.gotHeading) return;
      setStatus("في انتظار إشارة البوصلة… إذا لم تصل، سننتقل إلى البوصلة العادية.");
    }, 1800);
    st.watchdog2 = setTimeout(function () {
      if (!st.open || st.gotHeading) return;
      st.reason = "noheading";
      st.mode = "plain";
      stopCamera();
      render();
    }, 4500);
  }

  function closeAll() {
    st.open = false;
    clearTimeout(st.watchdog); clearTimeout(st.watchdog2);
    stopListening();
    stopCamera();
    var wrap = $("p28Wrap");
    if (wrap) wrap.classList.remove("show");
    document.documentElement.classList.remove("p28-lock");
    var ob = $("p28Open");
    if (ob) ob.setAttribute("aria-expanded", "false");
  }

  /* ---------------- الرسم ---------------- */
  function setStatus(msg) {
    var el = $("p28Status");
    if (el) el.textContent = msg;
  }

  function render(override) {
    var wrap = $("p28Wrap");
    if (!wrap) return;
    var isCam = st.mode === "camera" && st.camReady;

    wrap.classList.toggle("p28-cam", isCam);
    wrap.classList.toggle("p28-plain", !isCam);

    var off = st.heading === null || st.qibla === null ? null : short(st.heading, st.qibla);
    var aligned = off !== null && Math.abs(off) <= 3;
    st.aligned = aligned;
    wrap.classList.toggle("p28-aligned", aligned);

    /* السهم: بيتحرك مع الموبايل. البوصلة العادية: وردة بتلف عكس الاتجاه + إبرة ثابتة على القبلة */
    var arrow = $("p28Arrow");
    if (arrow) {
      var rot = st.qibla === null ? 0 : (st.heading === null ? 0 : norm(st.qibla - st.heading));
      arrow.style.transform = "rotate(" + rot.toFixed(1) + "deg)";
    }
    /* البوصلة العادية: الوردة ثابتة (الشمال لفوق) والإبرة بتشاور على القبلة من الشمال،
       عشان الحروف تفضل مقروءة. التعليمات فوق بتقول للمستخدم يلف الموبايل قد إيه. */
    var needle = $("p28Needle");
    if (needle) needle.style.transform = "rotate(" + (st.qibla === null ? 0 : st.qibla).toFixed(1) + "deg)";

    var qEl = $("p28Qibla");
    if (qEl) qEl.textContent = st.qibla === null ? "—" : fmtDeg(st.qibla);
    var hEl = $("p28Head");
    if (hEl) hEl.textContent = st.heading === null ? "—" : fmtDeg(st.heading);

    var wEl = $("p28Where");
    if (wEl) {
      var txt = (st.place || "—");
      if (st.approx) txt += " · تقديري";
      if (isNum(st.dist)) txt += " · " + Math.round(st.dist).toLocaleString("en-US") + " كم لمكة";
      wEl.textContent = txt;
    }

    var tEl = $("p28Title");
    if (tEl) tEl.textContent = isCam ? "القبلة بالكاميرا" : "القبلة — بوصلة";

    /* الزرارين */
    var camBtn = $("p28Cam");
    if (camBtn) {
      var showCamBtn = !isCam && (st.reason === "denied" || st.reason === "busy" || st.reason === "error" ||
                                  st.reason === "hidden" || st.reason === "nocamera" || st.reason === "noheading" ||
                                  st.reason === "camslow");
      camBtn.style.display = showCamBtn ? "" : "none";
      camBtn.textContent = st.reason === "hidden" ? "أعد تشغيل الكاميرا" : "تشغيل الكاميرا";
    }

    /* الرسالة */
    var msg;
    if (override) msg = override;
    else if (isCam) {
      msg = aligned ? "أنت في اتجاه القبلة ✓" :
        (st.heading === null ? "في انتظار إشارة البوصلة…" : "أدر الهاتف حتى يصبح السهم إلى أعلى");
    } else {
      var head = st.heading === null
        ? "القبلة على " + (st.qibla === null ? "—" : fmtDeg(st.qibla)) + " من الشمال — استخدم بوصلة عادية بهذا الرقم."
        : (aligned ? "أنت في اتجاه القبلة ✓" : "لفّ الهاتف " + (short(st.heading, st.qibla) > 0 ? "يمين" : "شمال") +
           " " + fmtDeg(Math.abs(short(st.heading, st.qibla))));
      switch (st.reason) {
        case "ori-denied":
          msg = "إذن البوصلة مرفوض، فالكاميرا مغلقة. القبلة على " + fmtDeg(st.qibla || 0) +
                " من الشمال — يمكنك السماح بالبوصلة من إعدادات سفاري والمحاولة مرة أخرى."; break;
        case "ori-unsupported":
          msg = "هذا المتصفح لا يتضمن بوصلة. القبلة على " + fmtDeg(st.qibla || 0) + " من الشمال — استخدم بوصلة عادية."; break;
        case "noheading":
          msg = "الجهاز لا يرسل اتجاه بوصلة حقيقي، فالكاميرا مغلقة. القبلة على " + fmtDeg(st.qibla || 0) + " من الشمال."; break;
        case "denied":
          msg = "إذن الكاميرا مرفوض — هذه بوصلة عادية. " + head; break;
        case "unsupported":
          msg = "المتصفح لا يدعم الكاميرا هنا — هذه بوصلة عادية. " + head; break;
        case "nocamera":
          msg = "لا توجد كاميرا متاحة على الجهاز — هذه بوصلة عادية. " + head; break;
        case "busy":
          msg = "الكاميرا مشغولة بتطبيق آخر — هذه بوصلة عادية. " + head; break;
        case "camwait":
          msg = "البوصلة تعمل — جارٍ فتح الكاميرا…"; break;
        case "camslow":
          msg = "تأخرت الكاميرا — هذه بوصلة عادية. اضغط «تشغيل الكاميرا» مرة أخرى. " + head; break;
        case "hidden":
          msg = "أُغلقت الكاميرا عندما انتقل التطبيق إلى الخلفية. اضغط «أعد تشغيل الكاميرا»."; break;
        case "idle":
          msg = "جارٍ التجهيز…"; break;
        default:
          msg = head;
      }
    }
    setStatus(msg);
  }

  /* ---------------- التشغيل ---------------- */
  function boot() { build(); render(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  /* بعض الصفحات بتفتح القبلة بعد التحميل — بنبني تاني لو الكارت لسه مش موجود */
  window.addEventListener("load", function () { build(); });

  /* واجهة صغيرة للاختبار والتشخيص */
  window.P28 = {
    open: function () { openAll(); },
    close: function () { closeAll(); },
    state: function () {
      return { open: st.open, mode: st.mode, reason: st.reason, heading: st.heading,
               qibla: st.qibla, place: st.place, approx: st.approx, camReady: st.camReady,
               aligned: st.aligned, listening: st.listening, stream: !!st.stream };
    },
    bearing: qiblaBearing,
    distance: distanceKm
  };
})();
