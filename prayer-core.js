
/* prayer-core.js — المصدر الوحيد لمواقيت الصلاة في التطبيق.
   حساب محلي على إحداثيات المدينة: مفيش شبكة، مفيش كاش قديم، مفيش تعديل توقيت.
   كل الواجهة (قايمة المواقيت، العدّاد، الشريط، التنبيهات، الأذكار) بتقرا من QRTimes.today. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.QRTimes = api;
})(typeof window !== "undefined" ? window : null, function () {
  "use strict";
  var D2R = Math.PI / 180, R2D = 180 / Math.PI;
  function dsin(d) { return Math.sin(d * D2R); }
  function dcos(d) { return Math.cos(d * D2R); }
  function dtan(d) { return Math.tan(d * D2R); }
  function darcsin(x) { return Math.asin(x) * R2D; }
  function darccos(x) { return Math.acos(x) * R2D; }
  function darctan2(y, x) { return Math.atan2(y, x) * R2D; }
  function darccot(x) { return Math.atan(1 / x) * R2D; }
  function fix(a, b) { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; }
  function fixAngle(a) { return fix(a, 360); }
  function fixHour(a) { return fix(a, 24); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  var METHODS = {
    1: { fajr: 18, isha: 18 },
    2: { fajr: 15, isha: 15 },
    3: { fajr: 18, isha: 17 },
    4: { fajr: 18.5, ishaMin: 90 },
    5: { fajr: 19.5, isha: 17.5 },
    8: { fajr: 19.5, ishaMin: 90 },
    9: { fajr: 18, isha: 17.5 }
  };

  var TZ_BY_CITY = {
    benisuef: "Africa/Cairo", cairo: "Africa/Cairo", giza: "Africa/Cairo", alex: "Africa/Cairo",
    mansoura: "Africa/Cairo", tanta: "Africa/Cairo", minya: "Africa/Cairo", assiut: "Africa/Cairo",
    sohag: "Africa/Cairo", luxor: "Africa/Cairo", aswan: "Africa/Cairo",
    kuwait: "Asia/Kuwait", riyadh: "Asia/Riyadh", jeddah: "Asia/Riyadh", makkah: "Asia/Riyadh",
    madinah: "Asia/Riyadh", dubai: "Asia/Dubai", doha: "Asia/Qatar"
  };

  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }
  function sunPosition(jd) {
    var D = jd - 2451545.0;
    var g = fixAngle(357.529 + 0.98560028 * D);
    var q = fixAngle(280.459 + 0.98564736 * D);
    var L = fixAngle(q + 1.915 * dsin(g) + 0.020 * dsin(2 * g));
    var e = 23.439 - 0.00000036 * D;
    var RA = fixHour(darctan2(dcos(e) * dsin(L), dcos(L)) / 15);
    var decl = darcsin(dsin(e) * dsin(L));
    return [decl, q / 15 - RA];
  }
  function midDay(jd, t) { return fixHour(12 - sunPosition(jd + t)[1]); }
  function sunAngleTime(lat, angle, jd, t, ccw) {
    var decl = sunPosition(jd + t)[0];
    var noon = midDay(jd, t);
    var cosH = (-dsin(angle) - dsin(decl) * dsin(lat)) / (dcos(decl) * dcos(lat));
    if (cosH > 1 || cosH < -1) return NaN;
    var t2 = darccos(cosH) / 15;
    return noon + (ccw ? -t2 : t2);
  }
  function asrTime(lat, factor, jd, t) {
    var decl = sunPosition(jd + t)[0];
    return sunAngleTime(lat, -darccot(factor + dtan(Math.abs(lat - decl))), jd, t);
  }
  function zoneInfo(tz, date) {
    try {
      var p = {}, parts = new Intl.DateTimeFormat("en-US", {
        timeZone: tz, hour12: false, year: "numeric", month: "2-digit",
        day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit"
      }).formatToParts(date);
      for (var i = 0; i < parts.length; i++) p[parts[i].type] = parts[i].value;
      var y = Number(p.year), mo = Number(p.month), d = Number(p.day);
      var hh = Number(p.hour === "24" ? "0" : p.hour), mi = Number(p.minute), ss = Number(p.second);
      var off = (Date.UTC(y, mo - 1, d, hh, mi, ss) - Math.floor(date.getTime() / 1000) * 1000) / 3600000;
      return { y: y, m: mo, d: d, offsetH: Math.round(off * 100) / 100 };
    } catch (e) {
      return { y: date.getFullYear(), m: date.getMonth() + 1, d: date.getDate(), offsetH: -date.getTimezoneOffset() / 60 };
    }
  }
  function computeAt(date, lat, lon, tz, opts) {
    opts = opts || {};
    var m = METHODS[Number(opts.method)] || METHODS[5];
    var factor = Number(opts.school) === 1 ? 2 : 1;
    var tzName = opts.tz || tz || "Africa/Cairo";
    var z = zoneInfo(tzName, date);
    var jd = julian(z.y, z.m, z.d) - lon / (15 * 24);
    var shift = z.offsetH - lon / 15;
    function t24(h) { return h + shift; }
    function hhmm(h) {
      if (!isFinite(h)) return null;
      var total = Math.round(fixHour(h) * 60);
      return pad(Math.floor(total / 60) % 24) + ":" + pad(total % 60);
    }
    var fajrRaw = sunAngleTime(lat, m.fajr, jd, 5 / 24, true);
    var sunrise = sunAngleTime(lat, 0.833, jd, 6 / 24, true);
    var dhuhr = midDay(jd, 6 / 24);
    var asr = asrTime(lat, factor, jd, 6 / 24);
    var sunset = sunAngleTime(lat, 0.833, jd, 6 / 24, false);
    var maghrib = sunset + (m.maghribMin || 0) / 60;
    var ishaRaw = m.isha != null ? sunAngleTime(lat, m.isha, jd, 7 / 24, false) : NaN;
    if (!isFinite(fajrRaw) || !isFinite(ishaRaw)) {
      var night = 24 - (fixHour(sunset) - fixHour(sunrise));
      if (!isFinite(fajrRaw)) fajrRaw = sunrise - night / 7;
      if (!isFinite(ishaRaw)) ishaRaw = sunset + night / 7;
    }
    var isha = (m.isha != null && isFinite(ishaRaw)) ? ishaRaw : maghrib + (m.ishaMin || 90) / 60;
    return {
      day: z.y + "-" + pad(z.m) + "-" + pad(z.d),
      tz: tzName, offsetH: z.offsetH, method: Number(opts.method), school: factor === 2 ? 1 : 0,
      timings: {
        Fajr: hhmm(t24(fajrRaw)), Sunrise: hhmm(t24(sunrise)), Dhuhr: hhmm(t24(dhuhr)),
        Asr: hhmm(t24(asr)), Maghrib: hhmm(t24(maghrib)), Isha: hhmm(t24(isha))
      }
    };
  }

  var HM_EN = ["Muharram", "Safar", "Rabi al-awwal", "Rabi al-thani", "Jumada al-awwal",
    "Jumada al-thani", "Rajab", "Shaban", "Ramadan", "Shawwal", "Dhu al-Qidah", "Dhu al-Hijjah"];
  var HM_AR = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة",
    "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];
  var HF = null;
  try {
    HF = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura",
      { day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC" });
  } catch (e) { HF = null; }
  function hijri(date) {
    if (!HF) return null;
    try {
      var p = HF.formatToParts(date), o = {};
      for (var i = 0; i < p.length; i++) o[p[i].type] = p[i].value;
      var mn = Number(o.month);
      return {
        day: String(Number(o.day)),
        year: String(Number(String(o.year).replace(/[^0-9]/g, ""))),
        month: { en: HM_EN[mn - 1], ar: HM_AR[mn - 1], number: mn }
      };
    } catch (e) { return null; }
  }

  var today = null;
  function setToday(city, settings, date) {
    date = date || new Date();
    var tz = (settings && settings.tz) || TZ_BY_CITY[city && city.id] || "Africa/Cairo";
    var r = computeAt(date, Number(city.lat), Number(city.lon), tz, settings || {});
    r.city = city && city.id;
    r.hijri = hijri(date);
    r.source = "local";
    today = r;
    try { localStorage.setItem("qr_x_timings", JSON.stringify({ day: r.day, t: r.timings, src: "local" })); } catch (e) { }
    return r;
  }
  function getToday(city, settings, date) {
    var tz = (settings && settings.tz) || TZ_BY_CITY[city && city.id] || "Africa/Cairo";
    var z = zoneInfo(tz, date || new Date());
    var key = z.y + "-" + pad(z.m) + "-" + pad(z.d);
    if (today && today.day === key && today.city === (city && city.id) &&
      String(today.method) === String((settings && settings.method) != null ? settings.method : 5) &&
      String(today.school) === String((settings && settings.school) || 0)) return today;
    return setToday(city, settings, date);
  }
  function at(timings, key, base) {
    var v = timings && timings[key];
    if (!v) return null;
    var p = String(v).split(":"), d = new Date(base || new Date());
    d.setHours(Number(p[0]), Number(p[1]), 0, 0);
    return d;
  }
  return {
    METHODS: METHODS, TZ_BY_CITY: TZ_BY_CITY, computeAt: computeAt, hijri: hijri,
    zoneInfo: zoneInfo, setToday: setToday, getToday: getToday, at: at,
    get today() { return today; }
  };
});
