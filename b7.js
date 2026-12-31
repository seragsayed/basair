/* ==== v177.js ==== */
/* ============================================================================
   v177 — تلات أدوات مستقلة (مفيش لمس لمنطق التطبيق غير سطر واحد في app.js)
   ١) تكرار الآية/السورة في مشغل المصحف  ٢) مقارنة قارئين A/B على نفس الآية
   ٣) اختصارات الكيبورد للويب + شاشة مساعدة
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

  /* بينادي عليه app.js عند نهاية الآية — لو رجّع true يبقى التطبيق ميكمّلش */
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
    /* السورة: لو دي آخر آية في السورة نرجّعها من أول آية ونكمّل */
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
     ٣) اختصارات الكيبورد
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
      back.innerHTML = '<div class="kbd-card" role="dialog" aria-modal="true" aria-label="اختصارات الكيبورد">' +
        '<button class="kbd-x" id="kbdX" aria-label="إغلاق">✕</button>' +
        '<div class="kbd-h">اختصارات الكيبورد</div>' +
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
      row.innerHTML = '<span>اختصارات الكيبورد</span><b>؟</b>';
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

;
/* ==== mfx.js ==== */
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
  var PITCH = FS * LH;          /* ٤٩٫٤٥px بين السطر واللي بعده */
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

;
/* ==== timings.js ==== */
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

;
/* ==== busy-listen.js ==== */
/* =========================================================================
   busy-listen.js — بند ٦٤: «اسمع وأنت مشغول»
   بياخد أقصر القصص الصوتية الظاهرة، يضيفها لقائمة «استمع لاحقاً»، ويشغّل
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

  function start() {
    var list = rows().filter(function (r) { return /صوت/.test(r.textContent || ""); });
    if (!list.length) { toast("لا توجد قصص صوتية ظاهرة الآن"); return; }
    list.sort(function (a, b) { return durOf(a.textContent) - durOf(b.textContent); });

    var before = qLen(), added = 0;
    list.slice(0, TRY).forEach(function (r) {
      if (added >= MAX) return;
      var b = addOf(r);
      if (!b) return;
      b.click();
      added = qLen() - before;
    });

    toast(added ? ("أُضيفت " + added + " قصة — نشغّل القائمة") : "القائمة ممتلئة أو لا يوجد ما يُضاف");
    if (!added) return;

    setTimeout(function () {
      try { QR.showView("queue"); } catch (e) { }
      setTimeout(function () {
        var p = $("axQPlay");
        if (p) p.click();
      }, 500);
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
    b.innerHTML = "اسمع وأنت مشغول<small>أقصر 8 قصص صوتية متتابعة — للمشي أو القيادة</small>";
    b.addEventListener("click", start);
    v.insertBefore(b, v.firstChild);
  }

  setInterval(build, 2000);
  setTimeout(build, 1200);
  window.QR_BUSY = { start: start, durOf: durOf };
})();

;
/* ==== qfont-extra.js ==== */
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
      '<p class="smeta" style="margin:8px 2px 0;line-height:1.7">الخطوط الثلاثة بترخيص SIL Open Font License 1.1. الاختيار يؤثر على نص القرآن في القراءة والتلاوة والتفاسير، مش على صفحات المصحف.</p>';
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

;
/* ==== qword.js ==== */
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

;
/* ==== dateconv.js ==== */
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

;
/* ==== surah-search.js ==== */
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
