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
