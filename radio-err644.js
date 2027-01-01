/* 644: لو التشغيل فشل أو play() اترفض، تظهر رسالة واضحة + زرار إعادة محاولة.
   مفيش رجوع صامت للقايمة. */
(function () {
  function el(id) { return document.getElementById(id); }
  function showErr(msg) {
    var st = el("status"), lt = el("liveText"), rb = el("retryBtn");
    if (lt) lt.textContent = "تعذّر الاتصال";
    if (st) { st.textContent = msg || "تعذر الاتصال بالمحطة، جرب تاني"; st.style.display = "block"; st.classList.add("err"); }
    if (rb) rb.classList.add("show");
  }
  var origPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    var p = origPlay.apply(this, arguments);
    if (p && p.catch) {
      p.catch(function (e) {
        var n = e && e.name;
        if (n === "AbortError") return;           /* إيقاف/تبديل مصدر — مش خطأ */
        if (n === "NotAllowedError") showErr("المتصفح منع التشغيل — دوس تشغيل تاني");
        else showErr("تعذر الاتصال بالمحطة، جرب تاني");
      });
    }
    return p;
  };
  function bind() {
    var a = document.querySelector("audio");
    if (!a) return setTimeout(bind, 600);
    a.addEventListener("error", function () {
      if (a.error) showErr("تعذر الاتصال بالمحطة، جرب تاني");
    });
    a.addEventListener("stalled", function () { /* مش خطأ بالضرورة */ });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
