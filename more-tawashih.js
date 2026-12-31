/* more-tawashih.js — مدخل «تواشيح وابتهالات» في «المزيد».
   المحتوى موجود في التطبيق (29 مادة) بس مكنش ليه أي مدخل بعد ما الرئيسية اتغيّرت. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  function build() {
    var host = $("sxMoreList") || document.querySelector("#view-more .morelist");
    if (!host || $("moreTawashihTile")) return;
    var anchor = null;
    Array.prototype.forEach.call(host.querySelectorAll("button"), function (b) {
      if (/رواد الإذاعة/.test(b.textContent || "")) anchor = b;
    });
    var b = document.createElement("button");
    b.type = "button";
    b.id = "moreTawashihTile";
    b.textContent = "تواشيح وابتهالات";
    b.addEventListener("click", function () {
      var v = document.getElementById("view-tawashih");
      if (v) v.style.display = "";          /* tawashih.js بيقفل الشاشة بـ display:none */
      try { QR.showView("tawashih"); } catch (e) { }
      try { window.scrollTo(0, 0); } catch (e) { }
    });
    if (anchor && anchor.parentNode === host) host.insertBefore(b, anchor.nextSibling);
    else host.appendChild(b);
  }
  setInterval(build, 1500);
  document.addEventListener("DOMContentLoaded", build);
  setTimeout(build, 700);
})();
