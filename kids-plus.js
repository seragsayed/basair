/* ============================================================================
   kids-plus.js — وحدة مستقلة تُحسّن «وضع الأطفال» في تطبيق بَصَائِر.
   ملف واحد، لا يعتمد على أي ملف آخر، ولا يعدّل أي ملف في المستودع.

   ما تضيفه:
   ١) رقم سري من ٤ أرقام، يُحفظ كتلبيد (hash) مع ملح وتكرار في localStorage.
   ٢) شاشة خروج تطلب الرقم السري: ٣ محاولات خاطئة = قفل ٦٠ ثانية (يبقى بعد إعادة التحميل).
   ٣) تخصيص المحتوى: تلاوات · قصص الأنبياء · أذكار · مسابقة · أسماء الله، وما عداها يُخفى فورًا.
   ٤) شاشة «نسيت الرقم السري»: لا استعادة، إلا رقم استرداد يُعرض مرة واحدة عند التفعيل،
      أو إعادة تعيين الجهاز / مسح بيانات التطبيق.
   ٥) كل تغيير في الإعدادات يظهر في الواجهة في الحال.

   التركيب: سطر واحد قبل </body>، بعد بقية سكربتات التطبيق:
   <script src="./kids-plus.js" defer></script>
   ========================================================================== */
(function () {
  "use strict";
  if (window.__KIDS_PLUS__) { return; }
  window.__KIDS_PLUS__ = 1;

  /* ---------------------------------------------------------------- ثوابت */
  var KEY = "qr_kids_plus_v1";     /* حالة الوحدة */
  var LEGACY = "qr_x_kids";        /* حالة وضع الأطفال القديمة في التطبيق */
  var ITER = 4000;                 /* تكرار التلبيد: يُبطئ تخمين الرقم */
  var MAX_FAILS = 3;
  var LOCK_MS = 60000;

  var CATS = [
    { k: "tilawa",  label: "تلاوات",        view: "radio",   ic: "wave" },
    { k: "stories", label: "قصص الأنبياء",  view: "stories", ic: "book" },
    { k: "adhkar",  label: "أذكار",         view: "adhkar",  ic: "beads" },
    { k: "quiz",    label: "مسابقة",        view: "quiz",    ic: "quiz",  row: "#qzMoreRow" },
    { k: "names",   label: "أسماء الله",    view: "names",   ic: "names", row: "[data-px-names]" }
  ];
  /* الشاشات المسموحة داخل وضع الأطفال لكل قسم */
  var VIEWS = {
    tilawa:  ["radio", "reciters", "reciter", "recitations", "queue"],
    stories: ["stories"],
    adhkar:  ["adhkar"],
    quiz:    ["quiz"],
    names:   ["names"]
  };

  var ICONS = {
    lock: '<rect x="4.6" y="10.4" width="14.8" height="10" rx="2.6"/><path d="M8.2 10.4V7.8a3.8 3.8 0 0 1 7.6 0v2.6"/><path d="M12 14.4v2.2"/>',
    gear: '<circle cx="12" cy="12" r="3.1"/><path d="M19.3 14.2a7.7 7.7 0 0 0 0-4.4l1.6-1.2-1.6-2.8-1.9.8a7.7 7.7 0 0 0-3.8-2.2L13.2 2.4h-2.4l-.4 2a7.7 7.7 0 0 0-3.8 2.2l-1.9-.8L3.1 8.6l1.6 1.2a7.7 7.7 0 0 0 0 4.4l-1.6 1.2 1.6 2.8 1.9-.8a7.7 7.7 0 0 0 3.8 2.2l.4 2h2.4l.4-2a7.7 7.7 0 0 0 3.8-2.2l1.9.8 1.6-2.8z"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    copy: '<rect x="8.6" y="8.6" width="11" height="11" rx="2.2"/><path d="M15.4 8.6V6.8a2.2 2.2 0 0 0-2.2-2.2H6.8a2.2 2.2 0 0 0-2.2 2.2v6.4a2.2 2.2 0 0 0 2.2 2.2h1.8"/>',
    check: '<path d="M4.8 12.6l4.4 4.4 10-10.2"/>',
    wave: '<path d="M4.4 12v-1.6M7.6 15V9M10.8 17.4V6.6M14 15V9M17.2 13.2v-2.4"/>',
    book: '<path d="M5 4.6h8.6a3 3 0 0 1 3 3V19.4H8a3 3 0 0 1-3-3z"/><path d="M8 19.4a3 3 0 0 1 0-6h8.6"/>',
    beads: '<circle cx="12" cy="12.4" r="6.4" stroke-dasharray="1.2 2.6"/><circle cx="12" cy="3.8" r="1.5"/>',
    quiz: '<circle cx="12" cy="12" r="8.2"/><path d="M9.6 9.7a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1.1 1-1.1 1.7"/><circle cx="12" cy="16.4" r=".9"/>',
    names: '<path d="M12 4.2c.8 4.1 2.4 5.8 6.5 6.5-4.1.8-5.8 2.4-6.5 6.5-.8-4.1-2.4-5.8-6.5-6.5 4.1-.7 5.8-2.4 6.5-6.5z"/>',
    back: '<path d="M15 5l-7 7 7 7"/>'
  };

  /* -------------------------------------------------------------- أدوات */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (html != null) { n.innerHTML = html; }
    return n;
  }
  function svg(name) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[name] || "") + "</svg>";
  }
  function toast(m) {
    try { if (window.QR && QR.toast) { QR.toast(m); return; } } catch (e) { }
    var t = document.getElementById("toast");
    if (t) { t.textContent = m; t.classList.add("show"); setTimeout(function () { t.classList.remove("show"); }, 2200); }
  }
  function buzz(ms) { try { if (navigator.vibrate) { navigator.vibrate(ms); } } catch (e) { } }
  function showView(v) { try { if (window.QR && QR.showView) { QR.showView(v); } } catch (e) { } }

  /* --------------------------------------------------------- SHA-256 */
  function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
  function sha256(msg) {
    var K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var bytes = [], i, c, c2, cp;
    for (i = 0; i < msg.length; i++) {
      c = msg.charCodeAt(i);
      if (c < 0x80) { bytes.push(c); }
      else if (c < 0x800) { bytes.push(0xc0 | (c >> 6), 0x80 | (c & 63)); }
      else if (c < 0xd800 || c >= 0xe000) { bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); }
      else {
        i++; c2 = msg.charCodeAt(i); cp = 0x10000 + (((c & 0x3ff) << 10) | (c2 & 0x3ff));
        bytes.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
      }
    }
    var bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) { bytes.push(0); }
    var hi = Math.floor(bitLen / 0x100000000), lo = bitLen >>> 0;
    bytes.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255,
      (lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
    var w = new Array(64), t, off, s0, s1, a, b, cc, d, e, f, g, h, S0, S1, ch, maj, t1, t2;
    for (off = 0; off < bytes.length; off += 64) {
      for (t = 0; t < 16; t++) {
        w[t] = ((bytes[off + t * 4] << 24) | (bytes[off + t * 4 + 1] << 16) | (bytes[off + t * 4 + 2] << 8) | bytes[off + t * 4 + 3]) | 0;
      }
      for (t = 16; t < 64; t++) {
        s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      a = H[0]; b = H[1]; cc = H[2]; d = H[3]; e = H[4]; f = H[5]; g = H[6]; h = H[7];
      for (t = 0; t < 64; t++) {
        S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        ch = (e & f) ^ (~e & g);
        t1 = (h + S1 + ch + K[t] + w[t]) | 0;
        S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        maj = (a & b) ^ (a & cc) ^ (b & cc);
        t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = cc; cc = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + cc) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(function (x) { return ("00000000" + (x >>> 0).toString(16)).slice(-8); }).join("");
  }
  function randHex(n) {
    var out = "", a = "0123456789abcdef", i;
    try {
      var buf = new Uint8Array(n);
      (window.crypto || window.msCrypto).getRandomValues(buf);
      for (i = 0; i < n; i++) { out += a[buf[i] & 15]; }
      return out;
    } catch (e) { }
    for (i = 0; i < n; i++) { out += a[Math.floor(Math.random() * 16)]; }
    return out;
  }
  /* تلبيد بطيء: sha256 متكرر على الملح والقيمة */
  function hashValue(salt, value) {
    var h = sha256(salt + "|" + value + "|basair-kids");
    for (var i = 0; i < ITER; i++) { h = sha256(h + salt); }
    return h;
  }
  function makeRecord(value) {
    var salt = randHex(16);
    return { s: salt, h: hashValue(salt, value) };
  }
  function matchRecord(rec, value) {
    if (!rec || !rec.s || !rec.h) { return false; }
    return hashValue(rec.s, value) === rec.h;
  }

  /* --------------------------------------------------------------- الحالة */
  function defaults() {
    return {
      v: 1, on: false,
      cats: { tilawa: 1, stories: 1, adhkar: 1, quiz: 0, names: 0 },
      pin: null, rec: null, fails: 0, lock: 0
    };
  }
  function load() {
    var d = defaults();
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) { return d; }
      var o = JSON.parse(raw);
      if (!o || typeof o !== "object") { return d; }
      d.on = !!o.on;
      d.pin = o.pin && o.pin.s && o.pin.h ? { s: String(o.pin.s), h: String(o.pin.h) } : null;
      d.rec = o.rec && o.rec.s && o.rec.h ? { s: String(o.rec.s), h: String(o.rec.h) } : null;
      d.fails = Number(o.fails) || 0;
      d.lock = Number(o.lock) || 0;
      if (o.cats) {
        CATS.forEach(function (c) { d.cats[c.k] = o.cats[c.k] ? 1 : 0; });
      }
    } catch (e) { }
    return d;
  }
  var state = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { }
  }
  function onCount() {
    var n = 0;
    CATS.forEach(function (c) { if (state.cats[c.k]) { n++; } });
    return n;
  }

  /* مزامنة الحالة مع وضع الأطفال الأصلي في التطبيق (html.kids-on و qr_x_kids) */
  function sxKids() {
    try { return (window.SX && SX.kids) ? SX.kids() : null; } catch (e) { return null; }
  }
  function syncOn() {
    var k = sxKids();
    if (k) { k.on = !!state.on; k.pin = ""; }
    try { localStorage.setItem(LEGACY, JSON.stringify({ on: !!state.on, pin: "" })); } catch (e) { }
    try { if (window.SX && SX.kidsApply) { SX.kidsApply(); } } catch (e) { }
    document.documentElement.classList.toggle("kids-on", !!state.on);
    var btn = document.getElementById("sxKidsPinBtn");
    if (btn) {
      var want = state.pin ? "تغيير الرقم السري" : "تحديد رقم سري";
      if (btn.textContent !== want) { btn.textContent = want; }
    }
    var note = $("#sxKidsCard .noterow");
    if (note) {
      var txt = "يُظهر الأقسام التي تختارها فقط، ويخفي ما عداها، ويقفل الخروج برقم سري من أربعة أرقام.";
      if (note.textContent !== txt) { note.textContent = txt; }
    }
  }

  /* ------------------------------------------------------------- الأنماط */
  function injectCss() {
    if (document.getElementById("kpCss")) { return; }
    var css = [
      /* لوحة الألوان: كحلي ‎#142848‎ · ذهبي ‎#E0B024‎ · كريمي ‎#F4F0E8‎ */
      ".kp-back{position:fixed;inset:0;z-index:900;display:flex;align-items:flex-end;justify-content:center;",
      "background:rgba(20,40,72,.52);font-family:'ElMessiri','El Messiri','Cairo',system-ui,sans-serif}",
      ".kp-sheet{width:100%;max-width:440px;background:#F4F0E8;color:#142848;border-radius:22px 22px 0 0;",
      "padding:16px 16px calc(16px + env(safe-area-inset-bottom));max-height:88vh;overflow:auto;box-sizing:border-box;",
      "box-shadow:0 -18px 48px -22px rgba(20,40,72,.55)}",
      ".kp-shead{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px}",
      ".kp-title{font-size:17px;font-weight:700;color:#142848;line-height:1.5}",
      ".kp-x{width:34px;height:34px;flex:0 0 auto;border:0;border-radius:10px;background:transparent;color:#142848;",
      "display:grid;place-items:center;cursor:pointer;padding:0}",
      ".kp-x svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round}",
      ".kp-p{font-size:13px;line-height:1.95;color:rgba(20,40,72,.78);margin:8px 0}",
      ".kp-note{font-size:11.5px;line-height:1.9;color:rgba(20,40,72,.62);margin:10px 0 0}",
      ".kp-lbl{display:block;font-size:12px;color:rgba(20,40,72,.7);margin:12px 0 6px}",
      ".kp-in{width:100%;box-sizing:border-box;background:#fff;border:1px solid rgba(20,40,72,.22);border-radius:13px;",
      "color:#142848;padding:13px 12px;font-size:15px;font-family:inherit;letter-spacing:.28em;",
      "font-variant-numeric:tabular-nums;direction:ltr;text-align:center!important}",
      ".kp-in::placeholder{color:rgba(20,40,72,.34);letter-spacing:.2em}",
      ".kp-in:focus{outline:none;border-color:#E0B024;box-shadow:0 0 0 3px rgba(224,176,36,.28)}",
      ".kp-in[disabled]{opacity:.55}",
      ".kp-in.code{letter-spacing:.16em;direction:ltr;text-transform:uppercase}",
      ".kp-msg{font-size:12.5px;line-height:1.8;color:#8a1c1c;min-height:20px;margin:8px 0 0}",
      ".kp-msg.ok{color:#0a5c61}",
      ".kp-row{display:flex;gap:8px;margin-top:14px}",
      ".kp-btn{flex:1;min-height:46px;border-radius:14px;border:1px solid rgba(20,40,72,.26);background:transparent;",
      "color:#142848;font-family:inherit;font-size:13.5px;font-weight:600;cursor:pointer;padding:10px 12px;",
      "display:flex;align-items:center;justify-content:center;gap:7px}",
      ".kp-btn:active{transform:scale(.99)}",
      ".kp-btn.main{background:#142848;border-color:#142848;color:#F4F0E8;font-weight:700}",
      ".kp-btn.gold{background:#E0B024;border-color:#E0B024;color:#142848;font-weight:700}",
      ".kp-btn.ghost{background:transparent}",
      ".kp-btn svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}",
      ".kp-btn[disabled]{opacity:.5;cursor:default}",
      ".kp-link{display:block;margin:14px auto 2px;background:none;border:0;padding:6px 4px;color:#142848;",
      "font-family:inherit;font-size:12.5px;font-weight:600;text-decoration:underline;text-underline-offset:4px;cursor:pointer}",
      ".kp-rows{margin-top:6px;border-top:1px solid rgba(20,40,72,.12)}",
      ".kp-srow{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 2px;",
      "border-bottom:1px solid rgba(20,40,72,.12)}",
      ".kp-srow b{font-size:13.5px;font-weight:600;color:#142848}",
      ".kp-srow small{display:block;font-size:11px;color:rgba(20,40,72,.6);margin-top:3px;font-weight:400}",
      ".kp-sw{display:inline-block;width:48px;height:28px;flex:0 0 auto;border-radius:99px;box-sizing:border-box;",
      "border:1px solid rgba(20,40,72,.26);background:#fff;position:relative;cursor:pointer;padding:0;",
      "transition:background .15s,border-color .15s;outline-offset:3px}",
      ".kp-sw i{position:absolute;top:3px;inset-inline-start:3px;width:20px;height:20px;border-radius:50%;",
      "background:#142848;transition:transform .16s,background .16s}",
      ".kp-sw[aria-checked='true']{background:#142848;border-color:#142848}",
      ".kp-sw[aria-checked='true'] i{background:#E0B024;transform:translateX(-20px)}",
      ".kp-code{display:flex;align-items:center;justify-content:center;gap:10px;background:#fff;border:1px dashed rgba(20,40,72,.3);",
      "border-radius:14px;padding:16px 10px;margin:12px 0 6px}",
      ".kp-code b{font-size:24px;letter-spacing:.18em;direction:ltr;font-variant-numeric:tabular-nums;color:#142848}",
      /* شاشة الأطفال */
      "#view-kids{padding-bottom:26px}",
      ".kp-kv{font-family:'ElMessiri','El Messiri','Cairo',system-ui,sans-serif;color:#142848}",
      ".kp-kvhead{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 0 12px}",
      ".kp-ktitle{font-size:19px;font-weight:700;color:#142848;line-height:1.5}",
      ".kp-kgear{width:40px;height:40px;flex:0 0 auto;border-radius:13px;border:1px solid rgba(20,40,72,.18);",
      "background:#fff;color:#142848;display:grid;place-items:center;cursor:pointer;padding:0}",
      ".kp-kgear svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}",
      ".kp-kbadge{display:inline-flex;align-items:center;gap:7px;font-size:11.5px;color:#142848;",
      "background:rgba(224,176,36,.16);border:1px solid rgba(224,176,36,.55);border-radius:99px;padding:6px 12px;margin-bottom:14px}",
      ".kp-kbadge i{width:7px;height:7px;border-radius:50%;background:#E0B024}",
      ".kp-kgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}",
      ".kp-ktile{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:114px;",
      "padding:16px 10px;border-radius:20px;border:1px solid rgba(20,40,72,.12);background:#fff;color:#142848;",
      "font-family:inherit;cursor:pointer;box-shadow:0 8px 20px -18px rgba(20,40,72,.5)}",
      ".kp-ktile:active{transform:scale(.985)}",
      ".kp-kic{width:46px;height:46px;border-radius:15px;display:grid;place-items:center;",
      "background:rgba(224,176,36,.16);border:1px solid rgba(224,176,36,.5);color:#142848}",
      ".kp-kic svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}",
      ".kp-klb{font-size:13px;font-weight:600;color:#142848;text-align:center;line-height:1.5}",
      ".kp-kexit{margin-top:14px;width:100%;min-height:52px;border-radius:16px;border:1px solid #142848;background:#142848;",
      "color:#F4F0E8;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer;",
      "display:flex;align-items:center;justify-content:center;gap:8px}",
      ".kp-kexit svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}",
      ".kp-knote{font-size:11.5px;line-height:1.9;color:rgba(20,40,72,.62);margin:10px 4px 0}",
      ".kp-kempty{font-size:12.5px;line-height:1.9;color:rgba(20,40,72,.7);background:#fff;",
      "border:1px dashed rgba(20,40,72,.25);border-radius:16px;padding:16px;margin-top:10px}",
      /* داخل وضع الأطفال: التنقل المسموح فقط */
      "html.kp-kids .nav button[data-view='quran'],html.kp-kids .nav button[data-view='more']{display:none!important}",
      "html.kp-kids.kp-off-tilawa .nav button[data-view='radio']{display:none!important}",
      "html.kp-kids.kp-off-adhkar .nav button[data-view='adhkar']{display:none!important}",
      "html.kp-kids #kidsBar{display:none!important}",
      "@media(min-width:600px){.kp-back{align-items:center;padding:24px}",
      ".kp-sheet{border-radius:22px;padding-bottom:16px}}",
      "@media(prefers-reduced-motion:no-preference){.kp-back{animation:kpFade .16s ease-out}",
      ".kp-sheet{animation:kpUp .2s cubic-bezier(.2,.7,.3,1)}}",
      "@keyframes kpFade{from{opacity:0}to{opacity:1}}",
      "@keyframes kpUp{from{transform:translateY(14px);opacity:.6}to{transform:none;opacity:1}}"
    ].join("\n");
    var st = el("style", null, "");
    st.id = "kpCss";
    st.textContent = css;
    document.head.appendChild(st);
    var vs = el("style", null, "");
    vs.id = "kpViewsCss";
    document.head.appendChild(vs);
  }

  /* ------------------------------------------------------------- النوافذ */
  var sheet = null;
  var sheetTick = null;
  function closeSheet() {
    if (sheetTick) { clearInterval(sheetTick); sheetTick = null; }
    if (!sheet) { return; }
    var s = sheet;
    sheet = null;
    if (s.parentNode) { s.parentNode.removeChild(s); }
  }
  function openSheet(title, build, onClose) {
    closeSheet();
    var back = el("div", "kp-back");
    back.setAttribute("role", "dialog");
    back.setAttribute("aria-modal", "true");
    back.setAttribute("aria-label", title);
    var box = el("div", "kp-sheet");
    var head = el("div", "kp-shead");
    var t = el("b", "kp-title", title);
    t.id = "kpTitle";
    back.setAttribute("aria-labelledby", "kpTitle");
    var x = el("button", "kp-x");
    x.type = "button";
    x.setAttribute("aria-label", "إغلاق");
    x.innerHTML = svg("close");
    head.appendChild(t);
    head.appendChild(x);
    box.appendChild(head);
    var body = el("div", "kp-body");
    box.appendChild(body);
    back.appendChild(box);
    document.body.appendChild(back);
    sheet = back;
    x.addEventListener("click", function () { closeSheet(); if (onClose) { onClose(); } });
    back.addEventListener("click", function (e) {
      if (e.target === back) { closeSheet(); if (onClose) { onClose(); } }
    });
    back.addEventListener("click", function (e) { e.stopPropagation(); });
    build(body);
    return body;
  }
  function kpEsc(e) {
    if (e.key === "Escape" && sheet) { closeSheet(); }
  }
  function p(text, cls) { var n = el("p", cls || "kp-p"); n.textContent = text; return n; }
  function btn(label, cls) {
    var b = el("button", "kp-btn" + (cls ? " " + cls : ""));
    b.type = "button";
    b.innerHTML = label;
    return b;
  }
  function pinInput(label) {
    var wrap = document.createDocumentFragment();
    if (label) {
      var l = el("label", "kp-lbl");
      l.textContent = label;
      wrap.appendChild(l);
    }
    var inp = el("input", "kp-in");
    inp.type = "password";
    inp.setAttribute("inputmode", "numeric");
    inp.setAttribute("pattern", "[0-9]*");
    inp.setAttribute("maxlength", "4");
    inp.setAttribute("autocomplete", "off");
    inp.setAttribute("aria-label", label || "الرقم السري");
    inp.addEventListener("input", function () {
      inp.value = inp.value.replace(/[^0-9]/g, "").slice(0, 4);
    });
    wrap.appendChild(inp);
    return { wrap: wrap, input: inp };
  }

  /* ---------------------------------------------------- شاشة الأطفال */
  function byKey(k) {
    for (var i = 0; i < CATS.length; i++) { if (CATS[i].k === k) { return CATS[i]; } }
    return null;
  }
  function allowedViews() {
    var a = ["kids"];
    CATS.forEach(function (c) { if (state.cats[c.k]) { a = a.concat(VIEWS[c.k]); } });
    return a;
  }
  function kidsSig() {
    return (state.on ? "1" : "0") + "|" + CATS.map(function (c) { return state.cats[c.k] ? 1 : 0; }).join("");
  }
  function kidsHTML() {
    var tiles = CATS.filter(function (c) { return state.cats[c.k]; }).map(function (c) {
      return '<button type="button" class="kp-ktile" data-kp-go="' + c.k + '" aria-label="' + c.label + '">' +
        '<span class="kp-kic">' + svg(c.ic) + "</span>" +
        '<span class="kp-klb">' + c.label + "</span></button>";
    }).join("");
    if (!tiles) {
      tiles = '<div class="kp-kempty" style="grid-column:1/-1">لم يُختر أي قسم بعد. افتح إعدادات وضع الأطفال واختر ما يظهر للطفل.</div>';
    }
    return '<div class="kp-kv">' +
      '<div class="kp-kvhead"><span class="kp-ktitle">وضع الأطفال</span>' +
      '<button type="button" class="kp-kgear" data-kp="settings" aria-label="إعدادات وضع الأطفال">' + svg("gear") + "</button></div>" +
      '<div class="kp-kbadge"><i></i>الأقسام المختارة فقط ظاهرة الآن</div>' +
      '<div class="kp-kgrid">' + tiles + "</div>" +
      '<button type="button" class="kp-kexit" data-kp="exit">' + svg("lock") +
      "<span>الخروج من وضع الأطفال</span></button>" +
      '<p class="kp-knote">الخروج وتغيير الأقسام يحتاجان الرقم السري. الرقم محفوظ على هذا الجهاز بصيغة غير مقروءة، لا كنص صريح.</p>' +
      "</div>";
  }
  function renderKids(force) {
    var v = document.getElementById("view-kids");
    if (!v) { return; }
    var sig = kidsSig();
    if (!force && v.getAttribute("data-kp-sig") === sig) { return; }
    v.setAttribute("data-kp-sig", sig);
    v.innerHTML = kidsHTML();
    if (!v.__kpBound) {
      v.__kpBound = 1;
      v.addEventListener("click", function (e) {
        var t = e.target.closest ? e.target.closest("[data-kp-go],[data-kp]") : null;
        if (!t) { return; }
        e.preventDefault();
        var go = t.getAttribute("data-kp-go");
        if (go) { openCat(go); return; }
        var act = t.getAttribute("data-kp");
        if (act === "exit") { pinPrompt("exit"); }
        else if (act === "settings") { pinPrompt("settings"); }
      });
    }
  }
  function openCat(k) {
    var c = byKey(k);
    if (!c) { return; }
    if (c.row) {
      var row = $(c.row);
      if (row) { try { row.click(); return; } catch (e) { } }
    }
    showView(c.view);
  }

  /* --------------------------------------------------- تطبيق الاختيار */
  function applyCats() {
    var html = document.documentElement;
    html.classList.toggle("kp-kids", !!state.on);
    CATS.forEach(function (c) { html.classList.toggle("kp-off-" + c.k, !state.cats[c.k]); });
    var vs = document.getElementById("kpViewsCss");
    if (vs) {
      if (!state.on) { if (vs.textContent !== "") { vs.textContent = ""; } }
      else {
        var allow = allowedViews(), hidden = [];
        $$(".view").forEach(function (v) {
          var id = v.id.replace(/^view-/, "");
          if (allow.indexOf(id) < 0) { hidden.push("#" + v.id); }
        });
        var css = hidden.length ? "html.kp-kids " + hidden.join(",") + "{display:none!important}" : "";
        if (vs.textContent !== css) { vs.textContent = css; }
      }
    }
    if (state.on) { renderKids(false); }
  }
  function guard() {
    if (!state.on) { return; }
    var act = document.querySelector(".view.active");
    if (!act) { return; }
    var id = act.id.replace(/^view-/, "");
    if (allowedViews().indexOf(id) < 0) { showView("kids"); }
  }

  /* ------------------------------------------------------ اختيار الأقسام */
  function countCats(cats) {
    var n = 0;
    CATS.forEach(function (c) { if (cats[c.k]) { n++; } });
    return n;
  }
  function summaryText() {
    var on = CATS.filter(function (c) { return state.cats[c.k]; }).map(function (c) { return c.label; });
    return on.length ? "ظاهر الآن: " + on.join("، ") + "." : "لم يُختر أي قسم بعد.";
  }
  function catSwitches(cats, onChange) {
    var wrap = el("div", "kp-rows");
    CATS.forEach(function (c) {
      var row = el("div", "kp-srow");
      var lab = el("div");
      lab.innerHTML = "<b>" + c.label + "</b>";
      var sw = el("span", "kp-sw");
      sw.setAttribute("role", "switch");
      sw.setAttribute("tabindex", "0");
      sw.setAttribute("aria-label", c.label);
      sw.innerHTML = "<i></i>";
      function paint() { sw.setAttribute("aria-checked", cats[c.k] ? "true" : "false"); }
      paint();
      function toggle() {
        if (cats[c.k] && countCats(cats) === 1) {
          toast("لا بد من إبقاء قسم واحد ظاهرًا على الأقل.");
          return;
        }
        cats[c.k] = cats[c.k] ? 0 : 1;
        paint();
        if (onChange) { onChange(); }
      }
      sw.addEventListener("click", toggle);
      sw.addEventListener("keydown", function (e) {
        if (e.key === " " || e.key === "Enter" || e.key === "Spacebar") { e.preventDefault(); toggle(); }
      });
      row.appendChild(lab);
      row.appendChild(sw);
      wrap.appendChild(row);
    });
    return wrap;
  }

  /* ------------------------------------------------------ إعدادات الوضع */
  function openSettings() {
    openSheet(state.on ? "إعدادات وضع الأطفال" : "وضع الأطفال", function (box) {
      box.appendChild(p("ما تختاره يظهر للطفل، وما لا تختاره يُخفى فورًا من الواجهة."));
      var sum = el("p", "kp-note");
      sum.textContent = summaryText();
      box.appendChild(catSwitches(state.cats, function () {
        save();
        applyCats();
        syncOn();
        sum.textContent = summaryText();
        toast("تم تحديث المحتوى");
      }));
      box.appendChild(sum);
      var row = el("div", "kp-row");
      if (state.on) {
        var chg = btn("تغيير الرقم السري", "ghost");
        chg.addEventListener("click", openChangePin);
        var off = btn("إيقاف وضع الأطفال", "gold");
        off.addEventListener("click", openDisable);
        row.appendChild(chg);
        row.appendChild(off);
        box.appendChild(row);
        box.appendChild(p("الرقم السري محفوظ على هذا الجهاز بصيغة غير مقروءة، لا كنص صريح. وعند نسيانه لا يُستعاد إلا برقم الاسترداد أو بإعادة تعيين الجهاز.", "kp-note"));
      } else {
        var act = btn("تفعيل وضع الأطفال", "main");
        act.addEventListener("click", function () { closeSheet(); activateNow(); });
        row.appendChild(act);
        box.appendChild(row);
        box.appendChild(p("بعد التفعيل لا يمكن الخروج ولا تغيير الأقسام إلا بالرقم السري.", "kp-note"));
      }
    });
  }
  function activateNow() {
    if (!state.pin) { openWizard(); return; }
    state.on = true;
    save();
    syncOn();
    applyCats();
    showView("kids");
    renderKids(true);
    toast("تم تفعيل وضع الأطفال");
  }

  /* ------------------------------------------------ التفعيل أول مرة */
  var AB = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  function genCode() {
    var s = "", i;
    try {
      var buf = new Uint8Array(8);
      (window.crypto || window.msCrypto).getRandomValues(buf);
      for (i = 0; i < 8; i++) { s += AB[buf[i] % 32]; }
    } catch (e) {
      for (i = 0; i < 8; i++) { s += AB[Math.floor(Math.random() * 32)]; }
    }
    return s.slice(0, 4) + "-" + s.slice(4);
  }
  function copyText(txt) {
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = txt;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        toast("تم نسخ رقم الاسترداد");
      } catch (e) { toast("تعذّر النسخ. حدّد الرقم وانسخه يدويًا."); }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { toast("تم نسخ رقم الاسترداد"); }, fallback);
        return;
      }
    } catch (e) { }
    fallback();
  }
  function openWizard() {
    var draft = {
      tilawa: state.cats.tilawa, stories: state.cats.stories, adhkar: state.cats.adhkar,
      quiz: state.cats.quiz, names: state.cats.names
    };
    var pin1 = "";
    function step1() {
      openSheet("وضع الأطفال", function (box) {
        box.appendChild(p("اختر ما يظهر للطفل. وما لا تختاره يُخفى من الواجهة."));
        box.appendChild(catSwitches(draft, null));
        box.appendChild(p("بعد التفعيل، لا يمكن الخروج ولا تغيير الأقسام إلا برقم سري من أربعة أرقام.", "kp-note"));
        var row = el("div", "kp-row");
        var c = btn("إلغاء", "ghost");
        c.addEventListener("click", closeSheet);
        var n = btn("متابعة", "main");
        n.addEventListener("click", step2);
        row.appendChild(c);
        row.appendChild(n);
        box.appendChild(row);
      });
    }
    function step2() {
      openSheet("الرقم السري", function (box) {
        box.appendChild(p("اختر رقمًا سريًا من أربعة أرقام. ستحتاجه للخروج من وضع الأطفال ولتغيير إعداداته."));
        var a = pinInput("الرقم السري");
        var b = pinInput("تأكيد الرقم السري");
        box.appendChild(a.wrap);
        box.appendChild(b.wrap);
        var msg = el("div", "kp-msg");
        msg.setAttribute("aria-live", "polite");
        box.appendChild(msg);
        var row = el("div", "kp-row");
        var back = btn("رجوع", "ghost");
        back.addEventListener("click", step1);
        var next = btn("متابعة", "main");
        next.addEventListener("click", function () {
          var v1 = a.input.value, v2 = b.input.value;
          if (v1.length !== 4) { msg.textContent = "الرقم السري أربعة أرقام."; a.input.focus(); return; }
          if (v1 !== v2) { msg.textContent = "الرقمان غير متطابقين."; b.input.value = ""; b.input.focus(); return; }
          pin1 = v1;
          step3();
        });
        row.appendChild(back);
        row.appendChild(next);
        box.appendChild(row);
        setTimeout(function () { a.input.focus(); }, 180);
      });
    }
    function step3() {
      var code = genCode();
      openSheet("رقم الاسترداد", function (box) {
        box.appendChild(p("هذا رقم الاسترداد. يُعرض مرة واحدة فقط، ولا يمكن استخراجه بعد ذلك. احفظه في مكان آمن."));
        var cd = el("div", "kp-code");
        var cb = el("b", null, code);
        cd.appendChild(cb);
        box.appendChild(cd);
        var row = el("div", "kp-row");
        var cp = btn("نسخ الرقم", "ghost");
        cp.addEventListener("click", function () { copyText(code.replace("-", "")); });
        var done = btn("حفظته، فعّل وضع الأطفال", "main");
        done.addEventListener("click", function () {
          state.pin = makeRecord(pin1);
          state.rec = makeRecord(code.replace("-", ""));
          state.cats = draft;
          state.on = true;
          state.fails = 0;
          state.lock = 0;
          save();
          syncOn();
          applyCats();
          closeSheet();
          showView("kids");
          renderKids(true);
          toast("تم تفعيل وضع الأطفال");
        });
        row.appendChild(cp);
        row.appendChild(done);
        box.appendChild(row);
        box.appendChild(p("إن فقدت هذا الرقم ونسيت الرقم السري، فالطريق الوحيد هو إعادة تعيين الجهاز أو مسح بيانات التطبيق من المتصفح، ويُفقد معه كل ما في التطبيق.", "kp-note"));
      });
    }
    step1();
  }

  /* -------------------------------------------------------- شاشة الخروج */
  var lastPurpose = "exit";
  function lockLeft() { return Math.max(0, (state.lock || 0) - Date.now()); }
  function afterUnlock(purpose) {
    if (purpose === "settings") { openSettings(); return; }
    if (purpose === "changepin") { openChangePin(); return; }
    setOff("تم إيقاف وضع الأطفال");
  }
  function setOff(msg) {
    state.on = false;
    state.fails = 0;
    state.lock = 0;
    save();
    syncOn();
    applyCats();
    closeSheet();
    showView("more");
    toast(msg);
  }
  function pinPrompt(purpose) {
    if (!state.pin) { openWizard(); return; }
    lastPurpose = purpose;
    var title = purpose === "exit" ? "الخروج من وضع الأطفال"
      : purpose === "changepin" ? "تغيير الرقم السري" : "إعدادات وضع الأطفال";
    openSheet(title, function (box) {
      box.appendChild(p(purpose === "exit"
        ? "أدخل الرقم السري للخروج من وضع الأطفال."
        : "أدخل الرقم السري للمتابعة."));
      var f = pinInput("الرقم السري");
      box.appendChild(f.wrap);
      var msg = el("div", "kp-msg");
      msg.setAttribute("aria-live", "polite");
      box.appendChild(msg);
      var row = el("div", "kp-row");
      var cancel = btn("إلغاء", "ghost");
      cancel.addEventListener("click", closeSheet);
      var ok = btn("تأكيد", "main");
      row.appendChild(cancel);
      row.appendChild(ok);
      box.appendChild(row);
      var forgot = el("button", "kp-link", "نسيت الرقم السري؟");
      forgot.type = "button";
      forgot.addEventListener("click", openForgot);
      box.appendChild(forgot);

      function paintLock() {
        var left = lockLeft();
        if (left <= 0) { return; }
        f.input.disabled = true;
        ok.disabled = true;
        msg.textContent = "محاولات كثيرة خاطئة. أعد المحاولة بعد " + Math.ceil(left / 1000) + " ثانية.";
        if (!sheetTick) {
          sheetTick = setInterval(function () {
            if (!sheet) { clearInterval(sheetTick); sheetTick = null; return; }
            if (lockLeft() <= 0) {
              clearInterval(sheetTick);
              sheetTick = null;
              f.input.disabled = false;
              ok.disabled = false;
              msg.textContent = "";
              msg.className = "kp-msg";
              f.input.focus();
            } else {
              paintLock();
            }
          }, 500);
        }
      }
      function submit() {
        if (lockLeft() > 0) { paintLock(); return; }
        var v = f.input.value;
        if (v.length !== 4) { msg.textContent = "أدخل أربعة أرقام."; return; }
        if (matchRecord(state.pin, v)) {
          state.fails = 0;
          state.lock = 0;
          save();
          closeSheet();
          afterUnlock(purpose);
          return;
        }
        state.fails = (state.fails || 0) + 1;
        if (state.fails >= MAX_FAILS) {
          state.fails = 0;
          state.lock = Date.now() + LOCK_MS;
          save();
          f.input.value = "";
          buzz(80);
          paintLock();
        } else {
          save();
          msg.textContent = "الرقم غير صحيح. المحاولات المتبقية: " + (MAX_FAILS - state.fails) + ".";
          f.input.value = "";
          f.input.focus();
          buzz(30);
        }
      }
      ok.addEventListener("click", submit);
      f.input.addEventListener("keydown", function (e) { if (e.key === "Enter") { submit(); } });
      paintLock();
      if (lockLeft() <= 0) { setTimeout(function () { f.input.focus(); }, 180); }
    });
  }

  /* ------------------------------------------------------ نسيت الرقم */
  function openForgot() {
    openSheet("نسيت الرقم السري", function (box) {
      box.appendChild(p("لا يمكن استعادة الرقم السري: لا يُحفظ كنص، ولا يُرسل إلى أي جهة، ولا يخرج من هذا الجهاز."));
      box.appendChild(p("أمامك طريقان: رقم الاسترداد الذي ظهر مرة واحدة عند التفعيل، أو إعادة تعيين الجهاز أو مسح بيانات التطبيق من المتصفح، ويُفقد معه كل ما في التطبيق: المفضلة والإحصائيات والنسخة المحفوظة."));
      var msg = el("div", "kp-msg");
      msg.setAttribute("aria-live", "polite");
      if (state.rec) {
        var lab = el("label", "kp-lbl");
        lab.textContent = "رقم الاسترداد";
        var inp = el("input", "kp-in code");
        inp.type = "text";
        inp.setAttribute("maxlength", "9");
        inp.setAttribute("autocomplete", "off");
        inp.setAttribute("placeholder", "XXXX-XXXX");
        inp.setAttribute("aria-label", "رقم الاسترداد");
        inp.addEventListener("input", function () {
          var v = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
          inp.value = v.length > 4 ? v.slice(0, 4) + "-" + v.slice(4) : v;
        });
        box.appendChild(lab);
        box.appendChild(inp);
        box.appendChild(msg);
        var row = el("div", "kp-row");
        var back = btn("رجوع", "ghost");
        back.addEventListener("click", function () { pinPrompt(lastPurpose); });
        var ok = btn("تأكيد رقم الاسترداد", "main");
        ok.addEventListener("click", function () {
          if (lockLeft() > 0) {
            msg.textContent = "محاولات كثيرة خاطئة. أعد المحاولة بعد " + Math.ceil(lockLeft() / 1000) + " ثانية.";
            return;
          }
          var v = inp.value.replace(/[^A-Z0-9]/g, "");
          if (v.length !== 8) { msg.textContent = "رقم الاسترداد ثمانية أحرف."; return; }
          if (matchRecord(state.rec, v)) { resetWithRecovery(); return; }
          state.fails = (state.fails || 0) + 1;
          if (state.fails >= MAX_FAILS) {
            state.fails = 0;
            state.lock = Date.now() + LOCK_MS;
            save();
            inp.value = "";
            msg.textContent = "محاولات كثيرة خاطئة. أعد المحاولة بعد 60 ثانية.";
            buzz(80);
          } else {
            save();
            msg.textContent = "رقم الاسترداد غير صحيح. المحاولات المتبقية: " + (MAX_FAILS - state.fails) + ".";
            inp.value = "";
          }
        });
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { ok.click(); } });
        row.appendChild(back);
        row.appendChild(ok);
        box.appendChild(row);
        setTimeout(function () { inp.focus(); }, 180);
      } else {
        box.appendChild(p("لا يوجد رقم استرداد محفوظ على هذا الجهاز."));
        var row2 = el("div", "kp-row");
        var back2 = btn("رجوع", "ghost");
        back2.addEventListener("click", function () { pinPrompt(lastPurpose); });
        row2.appendChild(back2);
        box.appendChild(row2);
      }
      box.appendChild(p("كل محاولة خاطئة تُحسب مع محاولات الرقم السري.", "kp-note"));
    });
  }
  function resetWithRecovery() {
    state.on = false;
    state.pin = null;
    state.rec = null;
    state.fails = 0;
    state.lock = 0;
    save();
    syncOn();
    applyCats();
    closeSheet();
    showView("more");
    toast("تم إيقاف وضع الأطفال برقم الاسترداد. حدّد رقمًا سريًا جديدًا عند التفعيل القادم.");
  }

  /* ------------------------------------------------- تغيير الرقم والإيقاف */
  function openChangePin() {
    openSheet("تغيير الرقم السري", function (box) {
      box.appendChild(p("اختر رقمًا سريًا جديدًا من أربعة أرقام."));
      var a = pinInput("الرقم السري الجديد");
      var b = pinInput("تأكيد الرقم الجديد");
      box.appendChild(a.wrap);
      box.appendChild(b.wrap);
      var msg = el("div", "kp-msg");
      box.appendChild(msg);
      var row = el("div", "kp-row");
      var c = btn("إلغاء", "ghost");
      c.addEventListener("click", closeSheet);
      var ok = btn("حفظ", "main");
      ok.addEventListener("click", function () {
        var v1 = a.input.value, v2 = b.input.value;
        if (v1.length !== 4) { msg.textContent = "الرقم السري أربعة أرقام."; a.input.focus(); return; }
        if (v1 !== v2) { msg.textContent = "الرقمان غير متطابقين."; b.input.value = ""; b.input.focus(); return; }
        state.pin = makeRecord(v1);
        state.fails = 0;
        state.lock = 0;
        save();
        syncOn();
        closeSheet();
        toast("تم تغيير الرقم السري");
      });
      row.appendChild(c);
      row.appendChild(ok);
      box.appendChild(row);
      box.appendChild(p("رقم الاسترداد يبقى صالحًا كما هو.", "kp-note"));
      setTimeout(function () { a.input.focus(); }, 180);
    });
  }
  function openDisable() {
    openSheet("إيقاف وضع الأطفال", function (box) {
      box.appendChild(p("سيعود التطبيق كاملًا كما كان. ويبقى الرقم السري محفوظًا للتفعيل القادم."));
      var row = el("div", "kp-row");
      var c = btn("إلغاء", "ghost");
      c.addEventListener("click", closeSheet);
      var ok = btn("إيقاف وضع الأطفال", "gold");
      ok.addEventListener("click", function () { setOff("تم إيقاف وضع الأطفال"); });
      row.appendChild(c);
      row.appendChild(ok);
      box.appendChild(row);
    });
  }

  /* ------------------------------------------------------ الدخول والحماية */
  function entryFlow() {
    if (state.on) { pinPrompt("exit"); return; }
    if (!state.pin) { openWizard(); return; }
    openSettings();
  }
  function intercept(e) {
    var t = e.target && e.target.closest
      ? e.target.closest('[data-sx="kids"],#sxKidsSw,#sxKidsPinBtn,#kidsOff') : null;
    if (!t) { return; }
    if (t.id === "kidsOff" && !state.on) { return; }
    e.preventDefault();
    e.stopPropagation();
    if (t.id === "sxKidsSw") {
      if (state.on) { pinPrompt("exit"); } else { entryFlow(); }
      return;
    }
    if (t.id === "sxKidsPinBtn") {
      if (state.pin) { pinPrompt("changepin"); } else { openWizard(); }
      return;
    }
    if (t.id === "kidsOff") { pinPrompt("exit"); return; }
    entryFlow();
  }

  /* ترحيل الرقم القديم من حالة التطبيق (كان نصًا صريحًا) إلى تلبيد، ثم محوه */
  function migrate() {
    var legacy = null;
    try { legacy = JSON.parse(localStorage.getItem(LEGACY) || "null"); } catch (e) { }
    if (!legacy) { return; }
    if (!state.pin && legacy.pin && /^[0-9]{4}$/.test(String(legacy.pin))) {
      state.pin = makeRecord(String(legacy.pin));
      state.fails = 0;
      state.lock = 0;
    }
    if (legacy.on && !state.on) { state.on = true; }
    save();
    try { localStorage.setItem(LEGACY, JSON.stringify({ on: !!state.on, pin: "" })); } catch (e) { }
  }

  /* ------------------------------------------------------------- التشغيل */
  var pending = false;
  var lastCss = "";
  function schedule() {
    if (pending) { return; }
    pending = true;
    setTimeout(function () {
      pending = false;
      if (!state.on) { return; }
      renderKids(false);
      applyCats();
    }, 120);
  }
  function boot() {
    injectCss();
    migrate();
    syncOn();
    applyCats();
    document.addEventListener("click", intercept, true);
    document.addEventListener("keydown", kpEsc);
    if (state.on) { showView("kids"); renderKids(true); }
    try {
      new MutationObserver(function () {
        if (!state.on) { return; }
        guard();
        schedule();
      }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class"], childList: true });
    } catch (e) { }
    setInterval(function () {
      var k = sxKids();
      if (k && !!k.on !== !!state.on) {
        k.on = !!state.on;
        k.pin = "";
        try { localStorage.setItem(LEGACY, JSON.stringify({ on: !!state.on, pin: "" })); } catch (e) { }
        try { if (window.SX && SX.kidsApply) { SX.kidsApply(); } } catch (e) { }
      }
      if (state.on) { guard(); renderKids(false); }
    }, 1500);
    setTimeout(function () { applyCats(); if (state.on) { renderKids(true); } }, 900);
    setTimeout(function () { applyCats(); if (state.on) { renderKids(true); } }, 2600);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
