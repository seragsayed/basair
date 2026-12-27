/* =========================================================================
   onboarding.js — بند ٥٠: شرح أول مرة (٣ شاشات، مرة واحدة بس)
   بيظهر بعد الـsplash لأي حد لسه ما شافهوش، وبيتقفل بـ«ابدأ» أو «تخطي».
   مفيش أي نص ديني هنا — كلام عن مميزات التطبيق بس.
   ========================================================================= */
(function () {
  "use strict";
  var K = "qr_onb_v1";

  function seen() { try { return localStorage.getItem(K) === "1"; } catch (e) { return true; } }
  function markSeen() { try { localStorage.setItem(K, "1"); } catch (e) { } }

  var SLIDES = [
    { t: "المصحف والتلاوات", d: "صفحة مصحف كاملة، ووضع نصي تقدر تظلل فيه الآية وهي بتتقرأ، و١٦ قارئ للاستماع.", i: "م" },
    { t: "الأذكار والورد", d: "أذكار الصباح والمساء والنوم، ومسبحة، ووِرد يومي بتقدر تتابعه.", i: "ذ" },
    { t: "المواقيت والتذكير", d: "مواقيت الصلاة لمدينتك، وتنبيه قبل الصلاة، وتقويم هجري.", i: "و" }
  ];

  function css() {
    if (document.getElementById("onbCss")) return;
    var st = document.createElement("style");
    st.id = "onbCss";
    st.textContent =
      "#onb{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;" +
      "align-items:center;justify-content:center;padding:20px;direction:rtl}" +
      "#onbBox{width:100%;max-width:360px;border-radius:18px;padding:22px 20px 16px;background:var(--onbBg);" +
      "color:var(--onbFg);box-shadow:0 18px 50px rgba(0,0,0,.35);text-align:center}" +
      "#onbIcon{width:64px;height:64px;border-radius:50%;margin:0 auto 14px;display:flex;align-items:center;" +
      "justify-content:center;font-size:26px;font-weight:700;background:var(--onbAcc);color:var(--onbAccFg)}" +
      "#onbTitle{font-size:19px;font-weight:700;margin:0 0 8px}" +
      "#onbDesc{font-size:14px;line-height:1.9;opacity:.85;margin:0 0 18px;min-height:56px}" +
      "#onbDots{display:flex;gap:6px;justify-content:center;margin-bottom:16px}" +
      "#onbDots i{width:7px;height:7px;border-radius:50%;background:currentColor;opacity:.25}" +
      "#onbDots i.on{opacity:.9;width:18px;border-radius:4px}" +
      "#onbRow{display:flex;align-items:center;justify-content:space-between;gap:10px}" +
      "#onbSkip{background:none;border:0;color:inherit;opacity:.6;font:inherit;font-size:13px;padding:8px}" +
      "#onbNext{flex:1;max-width:180px;border:0;border-radius:12px;padding:12px;font:inherit;font-size:15px;" +
      "font-weight:700;background:var(--onbAcc);color:var(--onbAccFg)}";
    (document.head || document.documentElement).appendChild(st);
  }

  function theme() {
    var cs = getComputedStyle(document.documentElement);
    var pick = function () {
      for (var i = 0; i < arguments.length; i++) {
        var v = (cs.getPropertyValue(arguments[i]) || "").trim();
        if (v) return v;
      }
      return "";
    };
    var bg = pick("--card", "--bg2", "--bg") || "#12212a";
    var fg = pick("--ink", "--fg", "--text") || "#e9e3d6";
    var acc = pick("--acc", "--accent", "--brand") || "#2E9A90";
    var r = document.documentElement.style;
    r.setProperty("--onbBg", bg);
    r.setProperty("--onbFg", fg);
    r.setProperty("--onbAcc", acc);
    r.setProperty("--onbAccFg", "#08120f");
  }

  var idx = 0, box = null;

  function paint() {
    var s = SLIDES[idx];
    box.querySelector("#onbIcon").textContent = s.i;
    box.querySelector("#onbTitle").textContent = s.t;
    box.querySelector("#onbDesc").textContent = s.d;
    var dots = box.querySelector("#onbDots");
    dots.innerHTML = "";
    for (var i = 0; i < SLIDES.length; i++) {
      var d = document.createElement("i");
      if (i === idx) d.className = "on";
      dots.appendChild(d);
    }
    box.querySelector("#onbNext").textContent = idx === SLIDES.length - 1 ? "ابدأ" : "التالي";
    box.querySelector("#onbSkip").style.visibility = idx === SLIDES.length - 1 ? "hidden" : "visible";
  }

  function close() {
    markSeen();
    var el = document.getElementById("onb");
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function open() {
    if (document.getElementById("onb")) return;
    css(); theme();
    var wrap = document.createElement("div");
    wrap.id = "onb";
    wrap.innerHTML =
      '<div id="onbBox">' +
        '<div id="onbIcon">م</div>' +
        '<h2 id="onbTitle"></h2>' +
        '<p id="onbDesc"></p>' +
        '<div id="onbDots"></div>' +
        '<div id="onbRow">' +
          '<button id="onbSkip" type="button">تخطي</button>' +
          '<button id="onbNext" type="button">التالي</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    box = wrap.querySelector("#onbBox");
    wrap.querySelector("#onbSkip").addEventListener("click", close);
    wrap.querySelector("#onbNext").addEventListener("click", function () {
      if (idx >= SLIDES.length - 1) { close(); return; }
      idx++; paint();
    });
    paint();
  }

  function boot() {
    if (seen()) return;
    var tries = 0;
    (function waitSplash() {
      var sp = document.getElementById("splash");
      if (sp && tries < 24) { tries++; setTimeout(waitSplash, 250); return; }
      open();
    })();
  }

  window.QR_ONB = { open: open, close: close, reset: function () { try { localStorage.removeItem(K); } catch (e) { } } };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else setTimeout(boot, 300);
})();
