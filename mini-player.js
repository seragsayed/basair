/* v377 — المشغل المصغّر الموحّد فوق الشريط السفلي.
   بيعكس المشغل النشط الواحد بس (إذاعة / تلاوة / قصة) من mediaSession نفسها،
   فمستحيل يبقى فيه صوتين في نفس الوقت. شريط التقدم بيتسحب، وفيه إغلاق وفتح للمشغل الكامل. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var dismissed = false, lastPlaying = false, seeking = false;

  function audioEls() {
    return { radio: $("audio"), quran: $("qAudio"), story: $("storyAudio") };
  }
  function active() {
    var e = audioEls();
    var order = ["story", "quran", "radio"];
    for (var i = 0; i < order.length; i++) {
      var a = e[order[i]];
      if (a && a.getAttribute("src") && !a.paused) return { k: order[i], a: a };
    }
    for (var j = 0; j < order.length; j++) {
      var b = e[order[j]];
      if (b && b.getAttribute("src")) return { k: order[j], a: b };
    }
    return null;
  }

  function build() {
    var mini = $("mini");
    if (!mini || $("mpArt")) return;
    var art = document.createElement("span");
    art.id = "mpArt"; art.className = "mp-art";
    art.textContent = "۩";
    mini.insertBefore(art, mini.firstChild);

    var seek = document.createElement("input");
    seek.id = "mpSeek"; seek.className = "mp-seek"; seek.type = "range";
    seek.min = "0"; seek.max = "1000"; seek.value = "0";
    seek.setAttribute("aria-label", "شريط التقدم");
    mini.appendChild(seek);

    var close = document.createElement("button");
    close.id = "mpClose"; close.className = "mp-close";
    close.setAttribute("aria-label", "إغلاق المشغل");
    close.innerHTML = '<svg viewBox="0 0 24 24"><path d="M18.3 5.7 12 12l6.3 6.3-1.4 1.4L10.6 13.4 4.3 19.7 2.9 18.3 9.2 12 2.9 5.7 4.3 4.3 10.6 10.6 16.9 4.3z"/></svg>';
    mini.appendChild(close);

    seek.addEventListener("input", function () {
      var cur = active(); if (!cur || !isFinite(cur.a.duration) || cur.a.duration <= 0) return;
      seeking = true;
      cur.a.currentTime = (Number(seek.value) / 1000) * cur.a.duration;
    });
    seek.addEventListener("change", function () { seeking = false; });

    close.addEventListener("click", function () {
      var cur = active();
      if (cur) { try { cur.a.pause(); } catch (e) { } }
      dismissed = true;
      mini.classList.remove("show");
    });

    var mm = mini.querySelector(".mm");
    if (mm) {
      mm.style.cursor = "pointer";
      mm.addEventListener("click", function () {
        var cur = active(); if (!cur) return;
        var view = cur.k === "radio" ? "radio" : (cur.k === "quran" ? "quran" : "stories");
        if (window.QR && window.QR.showView) { try { window.QR.showView(view); } catch (e) { } }
      });
    }

    /* زر التشغيل/الإيقاف: للقصص والتلاوة نتولّاه إحنا، وللإذاعة نسيب app.js زي ما هو */
    mini.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("#miniBtn");
      if (!b) return;
      var cur = active();
      if (!cur || cur.k === "radio") return;
      e.stopPropagation(); e.preventDefault();
      if (cur.a.paused) { var p = cur.a.play(); if (p && p.catch) p.catch(function () { }); }
      else { try { cur.a.pause(); } catch (err) { } }
      dismissed = false;
      setTimeout(tick, 200);
    }, true);
  }

  function tick() {
    var mini = $("mini"); if (!mini) return;
    var cur = active();
    var ms = navigator.mediaSession;
    var md = ms && ms.metadata;
    var playing = !!(ms && ms.playbackState === "playing");
    if (playing && !lastPlaying) dismissed = false;
    lastPlaying = playing;

    if (!cur || (!playing && !md)) { mini.classList.remove("show"); return; }

    var name = $("miniName"), state = $("miniState");
    if (md) {
      if (name) name.textContent = md.title || "بصائر";
      if (state) state.textContent = (md.artist || "") + (playing ? " · يعمل الآن" : " · متوقف");
    }
    var ic = $("miniIcon"), pa = $("miniPause");
    if (ic) ic.style.display = playing ? "none" : "block";
    if (pa) pa.style.display = playing ? "block" : "none";

    var seek = $("mpSeek");
    if (seek && !seeking) {
      var d = cur.a.duration;
      if (isFinite(d) && d > 0) {
        seek.style.visibility = "visible";
        seek.value = String(Math.round((cur.a.currentTime / d) * 1000));
      } else {
        seek.style.visibility = "hidden";
      }
    }
    if (dismissed) { mini.classList.remove("show"); return; }
    mini.classList.add("show");
  }

  function boot() {
    build();
    setInterval(tick, 600);
    document.addEventListener("visibilitychange", tick);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  window.MP = { tick: tick };
})();
