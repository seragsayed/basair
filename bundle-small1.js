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
