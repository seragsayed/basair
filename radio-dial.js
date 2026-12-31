/* radio-dial.js — لوحة راديو كلاسيك: شريط ترددات بمؤشر ذهبي، رقم كبير،
   قرص محطة كبير (يلف للمحطة)، وقرص صوت صغير. البالِت: كحلي/ذهبي/كريمي بس. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var FREQ = { cairo: 93.6, lebanon: 93.3, sharjah: 97.2, makkahradio: 100.4, sanaa: 102.8, tarateel: 105.1 };
  var MIN = 88, MAX = 108;
  var dial, needle, num, state, volDial, volTxt;

  function stations() {
    var rows = document.querySelectorAll("#stationList [data-station]");
    var out = [];
    Array.prototype.forEach.call(rows, function (r) {
      out.push({ id: r.getAttribute("data-station"), row: r, name: (r.textContent || "").trim() });
    });
    return out;
  }
  function curIdx(list) {
    var cur = null;
    try { cur = JSON.parse(localStorage.getItem("qr_state_v1") || "{}").station; } catch (e) { }
    if (!cur) { try { cur = JSON.parse(localStorage.getItem("qr_v1") || "{}").station; } catch (e) { } }
    for (var i = 0; i < list.length; i++) if (list[i].id === cur) return i;
    return 0;
  }
  function freqOf(id, i) {
    if (FREQ[id]) return FREQ[id];
    return Math.round((90 + (i * 2.4)) * 10) / 10;
  }
  function paint() {
    var list = stations();
    if (!list.length) return;
    var i = curIdx(list);
    var f = freqOf(list[i].id, i);
    var pct = Math.max(0, Math.min(100, (f - MIN) / (MAX - MIN) * 100));
    if (needle) needle.style.left = pct + "%";
    if (num) num.textContent = f.toFixed(1);
    if (dial) {
      var ang = -130 + (pct / 100) * 260;
      var knob = dial.querySelector(".rd-knob");
      if (knob) knob.style.transform = "rotate(" + ang + "deg)";
    }
    var live = $("liveText");
    if (state) state.textContent = live ? live.textContent : "بث مباشر";
    var v = $("vol");
    if (volTxt && v) volTxt.textContent = v.value;
  }
  function switchBy(step) {
    var list = stations();
    if (!list.length) return;
    var i = (curIdx(list) + step + list.length) % list.length;
    list[i].row.click();
    setTimeout(paint, 250);
  }
  function build() {
    var card = document.querySelector("#view-radio .card.player");
    if (!card || $("rdPanel")) return;
    var wrap = document.createElement("div");
    wrap.id = "rdPanel";
    wrap.className = "rd";
    var scale = "";
    for (var k = 0; k <= 10; k++) scale += '<i style="left:' + (k * 10) + '%"></i>';
    wrap.innerHTML =
      '<div class="rd-strip"><div class="rd-scale">' + scale + '</div><div class="rd-needle" id="rdNeedle"></div></div>' +
      '<div class="rd-main">' +
        '<button class="rd-vol" id="rdVol" type="button" aria-label="مستوى الصوت"><span class="rd-vring"></span><b id="rdVolTxt">80</b></button>' +
        '<div class="rd-freq"><b id="rdNum">93.6</b><span>MHz</span><i id="rdState">بث مباشر</i></div>' +
        '<div class="rd-dial" id="rdDial" role="button" tabindex="0" aria-label="قرص المحطة">' +
          '<span class="rd-ticks"></span><span class="rd-knob"><i></i></span>' +
        '</div>' +
      '</div>';
    card.insertBefore(wrap, card.firstChild);
    needle = $("rdNeedle"); num = $("rdNum"); state = $("rdState"); dial = $("rdDial"); volDial = $("rdVol"); volTxt = $("rdVolTxt");

    dial.addEventListener("click", function (e) {
      var r = dial.getBoundingClientRect();
      switchBy(e.clientX < r.left + r.width / 2 ? -1 : 1);
    });
    dial.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { switchBy(-1); e.preventDefault(); }
      if (e.key === "ArrowRight") { switchBy(1); e.preventDefault(); }
    });
    volDial.addEventListener("click", function () {
      var v = $("vol"); if (!v) return;
      var next = Number(v.value) >= 80 ? 30 : (Number(v.value) >= 30 ? 0 : 80);
      v.value = String(next);
      v.dispatchEvent(new Event("input", { bubbles: true }));
      volTxt.textContent = v.value;
    });
    paint();
  }
  setInterval(build, 1500);
  setInterval(paint, 1200);
  document.addEventListener("DOMContentLoaded", build);
  setTimeout(build, 600);
  window.QR_RADIO_DIAL = { paint: paint, switchBy: switchBy, freqOf: freqOf };
})();
