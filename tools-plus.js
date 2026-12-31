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
