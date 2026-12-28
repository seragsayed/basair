/* ============================================================================
   kids.js — بند ١١٦: «قصص للأطفال»
   عرض مكبّر ومبسّط لقصص الأنبياء الموجودة أصلًا في التطبيق.
   مفيش أي نص جديد: نفس القصص بنفس الأسماء والصوت، بس بخط أكبر وكروت أوسع
   وأزرار تشغيل واضحة، وتشغيل القصص ورا بعض بضغطة.
   ========================================================================== */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var K_ON = "qr_kids_v1";

  function kidsOn() { try { return localStorage.getItem(K_ON) === "1"; } catch (e) { return false; } }
  function setKids(v) { try { localStorage.setItem(K_ON, v ? "1" : "0"); } catch (e) { } }

  function rows() {
    var v = $("view-stories");
    if (!v) return [];
    return Array.prototype.slice.call(v.querySelectorAll(".trow"));
  }

  function toast(m) { try { if (window.QR && QR.toast) QR.toast(m); } catch (e) { } }

  function playAll() {
    var list = rows().filter(function (r) { return /صوت/.test(r.textContent || ""); });
    if (!list.length) { toast("مفيش قصص صوتية ظاهرة دلوقتي"); return; }
    var clicked = 0;
    list.forEach(function (r) {
      var bs = r.querySelectorAll("button");
      for (var i = 0; i < bs.length; i++) {
        if ((bs[i].textContent || "").trim() === "＋") { bs[i].click(); clicked++; break; }
      }
    });
    toast(clicked ? ("جهزنا " + clicked + " قصة للسمع") : "مقدرناش نجهز القصص");
    setTimeout(function () {
      try { QR.showView("queue"); } catch (e) { }
      setTimeout(function () { var p = $("axQPlay"); if (p) p.click(); }, 500);
    }, 600);
  }

  function css() {
    if ($("kidsCss")) return;
    var st = document.createElement("style");
    st.id = "kidsCss";
    st.textContent =
      "body.qr-kids #view-stories .trow{min-height:96px;padding:14px 16px}" +
      "body.qr-kids #view-stories .trow .tt,body.qr-kids #view-stories .trow b{font-size:18px}" +
      "body.qr-kids #view-stories .trow .td,body.qr-kids #view-stories .trow span{font-size:14px}" +
      "body.qr-kids #view-stories .trow .ax-add{width:44px;height:44px;font-size:22px}" +
      "body.qr-kids #kidsBar{display:flex;gap:8px;margin:10px 14px 2px}" +
      "body.qr-kids #kidsBar button{flex:1;padding:12px;border-radius:14px;border:1px solid rgba(10,92,97,.35);" +
      "background:rgba(10,92,97,.10);font:inherit;font-size:14px;font-weight:700}" +
      "body.qr-kids #kidsBar button.main{background:#0a5c61;color:#fff;border-color:#0a5c61}";
    (document.head || document.documentElement).appendChild(st);
  }

  function bar() {
    var v = $("view-stories");
    if (!v || $("kidsBar")) return;
    var b = document.createElement("div");
    b.id = "kidsBar";
    b.innerHTML = '<button class="main" id="kidsPlayAll">شغّل القصص ورا بعض</button>' +
                  '<button id="kidsOff">قفل وضع الأطفال</button>';
    var first = v.querySelector(".trow") || v.firstChild;
    v.insertBefore(b, first);
    $("kidsPlayAll").addEventListener("click", playAll);
    $("kidsOff").addEventListener("click", function () {
      setKids(false);
      document.body.classList.remove("qr-kids");
      var bb = $("kidsBar"); if (bb) bb.remove();
      toast("وضع الأطفال مقفول");
    });
  }

  function apply() {
    css();
    var on = kidsOn();
    document.body.classList.toggle("qr-kids", on);
    if (on) { bar(); } else { var bb = $("kidsBar"); if (bb) bb.remove(); }
  }

  function entry() {
    var more = document.querySelector("#view-more .morelist");
    if (!more || more.querySelector("[data-qr-kids]")) return;
    var btn = document.createElement("button");
    btn.setAttribute("data-qr-kids", "1");
    btn.innerHTML = 'قصص للأطفال<span class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></span>';
    btn.addEventListener("click", function () {
      setKids(true);
      try { QR.showView("stories"); } catch (e) { }
      setTimeout(apply, 400);
    });
    var cp = more.querySelector("[data-qr-companions]");
    if (cp && cp.parentNode) cp.parentNode.insertBefore(btn, cp.nextSibling);
    else more.appendChild(btn);
  }

  function boot() { entry(); apply(); }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 1200);
  setInterval(function () { if (kidsOn()) bar(); }, 2500);
})();
