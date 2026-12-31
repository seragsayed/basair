/* v377 — تحديد الموقع: المواقيت والقبلة على إحداثيات الجهاز، ومدينة يدوية عند الرفض.
   مفيش سيرفر للتطبيق: المواقيت تُحسب محليًا من نفس محرك QRTimes، والاسم من Nominatim (مجاني).
   Aladhan استُخدم للتحقق من الأرقام (مطابقة بالظبط) — مش لازم في التشغيل. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var BTN_ID = "geoBtn", ST_ID = "geoState";

  function setState(txt, ok) {
    var s = $(ST_ID);
    if (!s) return;
    s.textContent = txt;
    s.className = "geo-state" + (ok ? " ok" : "");
  }

  function placeName(lat, lon, cb) {
    try {
      var u = "https://nominatim.openstreetmap.org/reverse?format=json&zoom=10&accept-language=ar&lat=" + lat + "&lon=" + lon;
      fetch(u, { headers: { "Accept": "application/json" } }).then(function (r) { return r.json(); }).then(function (j) {
        var a = (j && j.address) || {};
        var nm = a.city || a.town || a.village || a.state || a.county || "";
        cb(nm || "", (a.country_code || "").toUpperCase(), a.country || "");
      }).catch(function () { cb("", "", ""); });
    } catch (e) { cb("", "", ""); }
  }

  function tz() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { return ""; }
  }

  function apply(lat, lon) {
    if (!window.QR || !window.QR.setGeo) { setState("التطبيق ما زال يفتح — أعد المحاولة بعد ثانية"); return; }
    setState("جارٍ تحديد المدينة…");
    placeName(lat, lon, function (nm, cc, cname) {
      var ok = window.QR.setGeo(lat, lon, nm || "موقعي", tz());
      if (!ok) { setState("تعذّر استخدام الموقع — المدينة اليدوية تعمل"); return; }
      var line = "المواقيت والقبلة على موقعك" + (nm ? " — " + nm : "");
      var hint = radioHint(cc, cname);
      setState(line + (hint ? " · " + hint : ""), true);
      var b = $(BTN_ID);
      if (b) b.textContent = "تحديث موقعي";
    });
  }

  /* محطات التطبيق مربوطة ببلدها؛ ممنوع نختار محطة مش من بلد المستخدم ونسكت */
  var BY_COUNTRY = { EG: "cairo", AE: "sharjah", LB: "lebanon", SA: "makkahradio", YE: "sanaa" };
  function radioHint(cc, cname) {
    try {
      if (!cc || !window.QR || !window.QR.stations) return "";
      var list = window.QR.stations();
      var want = BY_COUNTRY[cc];
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === want) return "توجد إذاعة من " + (cname || "بلدك") + ": " + list[i].name;
      }
      return "لا توجد إذاعة من " + (cname || "بلدك") + " في التطبيق — نعرض المتاح فقط ولا نخترع محطات";
    } catch (e) { return ""; }
  }

  function ask() {
    if (!navigator.geolocation) {
      setState("المتصفح لا يدعم تحديد الموقع — القبلة محسوبة من المدينة المختارة.");
      return;
    }
    setState("جارٍ طلب إذن الموقع…");
    navigator.geolocation.getCurrentPosition(function (p) {
      apply(p.coords.latitude, p.coords.longitude);
    }, function (err) {
      var m = err && err.code === 1
        ? "رفضت إذن الموقع — سنستخدم المدينة المختارة يدويًا."
        : "تعذّر تحديد موقعك — سنستخدم المدينة المختارة يدويًا.";
      setState(m);
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 600000 });
  }

  function mount() {
    var sel = $("citySel");
    if (!sel || !sel.parentNode || $(BTN_ID)) return;
    var box = document.createElement("div");
    box.className = "geo-box";
    var b = document.createElement("button");
    b.type = "button"; b.id = BTN_ID; b.className = "geo-btn";
    b.textContent = (window.QR && window.QR.hasGeo && window.QR.hasGeo()) ? "تحديث موقعي" : "استخدم موقعي الآن";
    b.addEventListener("click", ask);
    var s = document.createElement("div");
    s.id = ST_ID; s.className = "geo-state";
    s.textContent = (window.QR && window.QR.hasGeo && window.QR.hasGeo())
      ? "المواقيت والقبلة على موقعك المحفوظ." : "إذا رفضت الإذن، تبقى المواقيت على المدينة المختارة.";
    box.appendChild(b); box.appendChild(s);
    sel.parentNode.insertBefore(box, sel.nextSibling);
  }

  function boot() {
    mount();
    var t = setInterval(function () { mount(); if ($(BTN_ID)) clearInterval(t); }, 700);
    setTimeout(function () { clearInterval(t); }, 15000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  window.GEOLOC = { ask: ask, mount: mount, apply: apply };
})();
