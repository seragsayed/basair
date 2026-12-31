/* lock-ui.js — صف «قفل التطبيق» في الإعدادات (يربط lock.js بالواجهة) */
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  function mk(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  function state() {
    try { return window.QLOCK && QLOCK.isOn(); } catch (e) { return false; }
  }

  function build() {
    var host = $("view-settings");
    if (!host || $("pinCard")) return;
    var card = mk("div", "card");
    card.id = "pinCard";
    var head = mk("div", "shead");
    head.appendChild(mk("div", "stitle", "قفل التطبيق"));
    var meta = mk("div", "smeta");
    meta.id = "pinMeta";
    meta.textContent = state() ? "مفعّل" : "مُعطَّل";
    head.appendChild(meta);
    card.appendChild(head);

    var btn = mk("button", "btn");
    btn.type = "button";
    btn.id = "pinBtn";
    btn.textContent = state() ? "إيقاف القفل" : "تعيين رقم سري";
    card.appendChild(btn);

    var note = mk("div", "noterow", "رقم سري من ٤ أرقام، محفوظ على جهازك فقط. التطبيق يسأله عند كل تشغيل، وبعد الرجوع من الخلفية بمدة تحددها.");
    card.appendChild(note);

    var f = host.querySelector("footer");
    if (f) host.insertBefore(card, f); else host.appendChild(card);

    btn.addEventListener("click", function () {
      if (!window.QLOCK) return;
      if (state()) {
        QLOCK.disable();
        meta.textContent = "مُعطَّل";
        btn.textContent = "تعيين رقم سري";
        return;
      }
      QLOCK.setup(function () {
        meta.textContent = state() ? "مفعّل" : "مُعطَّل";
        btn.textContent = state() ? "إيقاف القفل" : "تعيين رقم سري";
      });
    });
  }

  function boot() {
    build();
    setInterval(build, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else setTimeout(boot, 0);
})();
