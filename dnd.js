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
