/* 646: دعم HLS. سفاري بيشغّلها أصلاً؛ كروم/أندرويد محتاجين hls.js.
   لو الاتنين لأ → رسالة واضحة. */
(function () {
  var probe = document.createElement("audio");
  var nativeHls = !!probe.canPlayType("application/vnd.apple.mpegurl");
  function isHls(u) { return typeof u === "string" && /\.m3u8(\?|$)/i.test(u); }
  function say(msg) {
    var st = document.getElementById("status"), lt = document.getElementById("liveText"), rb = document.getElementById("retryBtn");
    if (lt) lt.textContent = "تعذّر الاتصال";
    if (st) { st.textContent = msg; st.style.display = "block"; st.classList.add("err"); }
    if (rb) rb.classList.add("show");
  }
  var d = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "src");
  if (!d || !d.set) return;
  Object.defineProperty(HTMLMediaElement.prototype, "src", {
    configurable: true,
    get: function () { return d.get.call(this); },
    set: function (v) {
      if (isHls(v) && !nativeHls) {
        if (window.Hls && window.Hls.isSupported()) {
          try {
            if (this.__hls) { try { this.__hls.destroy(); } catch (e) {} }
            var h = new window.Hls({ enableWorker: true });
            h.loadSource(v);
            h.attachMedia(this);
            h.on(window.Hls.Events.ERROR, function (ev, data) {
              if (data && data.fatal) say("تعذر الاتصال بالمحطة، جرب تاني");
            });
            this.__hls = h;
            return;
          } catch (e) { say("تعذر الاتصال بالمحطة، جرب تاني"); return; }
        }
        say("المحطة غير مدعومة على المتصفح ده");
        return;
      }
      if (this.__hls) { try { this.__hls.destroy(); } catch (e) {} this.__hls = null; }
      d.set.call(this, v);
    }
  });
})();
