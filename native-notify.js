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
