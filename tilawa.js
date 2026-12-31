/* v230: تلاوة بكلمة مظللة
   الصوت والتوقيتات: mp3quran.net (api.mp3quran.net/v4) — التوقيتات مولّدة آليًا من المصدر
   النص: مشروع تنزيل (Tanzil) — quran/text/uthmani.json
   التوقيتات بتوصل مضغوطة لكل قارئ (data/timings/<reciter>.json.gz) وبتتفك في المتصفح. */
(function(){
  "use strict";
  var ARD = "0123456789";
  function ar(n){ return String(n).replace(/[0-9]/g, function(c){ return ARD[+c]; }); }
  function $(id){ return document.getElementById(id); }
  function pad3(n){ return ("00" + n).slice(-3); }

  var IDX = null, TXT = null, wired = false, rendered = false;
  var cur = { rec: 0, surah: 1 };
  var nodes = {}, timed = [], ayahs = {}, a = null, lastKey = "", basm = null;
  var bundles = {};

  function fmt(ms){
    if(!ms || ms < 0) ms = 0;
    var s = Math.floor(ms/1000), m = Math.floor(s/60);
    s = s % 60;
    return ar(m) + ":" + (s < 10 ? "0" : "") + ar(s);
  }

  function loadIdx(cb){
    if(IDX) return cb(IDX);
    fetch("data/timings/index.json").then(function(r){ return r.json(); }).then(function(j){ IDX = j; cb(j); }).catch(function(){ cb(null); });
  }
  function loadTxt(cb){
    if(TXT) return cb(TXT);
    fetch("quran/text/uthmani.json").then(function(r){ return r.json(); }).then(function(j){ TXT = j; cb(j); }).catch(function(){ cb(null); });
  }

  function surahName(n){
    try{
      if(typeof surahMeta === "function"){
        var m = surahMeta(n);
        if(m && m.name) return m.name;
      }
    }catch(e){}
    return "سورة " + ar(n);
  }

  /* ---- فك الضغط في المتصفح ---- */
  function loadBundle(i, cb){
    if(bundles[i]) return cb(bundles[i]);
    var r = IDX.reciters[i];
    var m = (IDX.map || {})[r.id];
    if(!m){ return cb(null); }
    var url = m.file;
    if(!window.DecompressionStream){
      fetch(url).then(function(x){ return x.json(); }).then(function(j){ bundles[i] = j; cb(j); }).catch(function(){ cb(null); });
      return;
    }
    fetch(url).then(function(x){
      if(!x.ok) throw new Error("no bundle");
      var ds = x.body.pipeThrough(new DecompressionStream("gzip"));
      return new Response(ds).json();
    }).then(function(j){ bundles[i] = j; cb(j); }).catch(function(){ cb(null); });
  }

  function chips(){
    var recBox = $("tlRecs"), surBox = $("tlSurahs");
    if(!recBox || !surBox || !IDX) return;
    recBox.innerHTML = ""; surBox.innerHTML = "";
    IDX.reciters.forEach(function(r, i){
      var b = document.createElement("button");
      b.className = "tlchip" + (i === cur.rec ? " on" : "");
      b.type = "button";
      b.textContent = r.name + " · " + r.variant;
      b.addEventListener("click", function(){ cur.rec = i; chips(); stop(); clearHi(); loadAudio(); });
      recBox.appendChild(b);
    });
    var list = IDX.surahs;
    if(list.indexOf(cur.surah) < 0) cur.surah = list[0] || 1;
    list.forEach(function(s){
      var b = document.createElement("button");
      b.className = "tlchip" + (s === cur.surah ? " on" : "");
      b.type = "button";
      b.textContent = surahName(s);
      b.addEventListener("click", function(){ cur.surah = s; chips(); stop(); clearHi(); renderText(); loadAudio(); });
      surBox.appendChild(b);
    });
    var chip = $("tlChip");
    if(chip) chip.textContent = surahName(cur.surah);
  }

  function renderText(){
    var host = $("tlText");
    if(!host || !TXT || !TXT.surahs) return;
    var data = TXT.surahs[String(cur.surah)];
    if(!data){ host.textContent = "النص غير متاح"; return; }
    host.innerHTML = "";
    nodes = {}; ayahs = {}; lastKey = ""; rendered = true;
    if(cur.surah !== 1 && TXT.basmala){
      var b = document.createElement("div");
      b.className = "tlBasmala"; b.id = "tlBasmala"; b.textContent = TXT.basmala;
      host.appendChild(b);
    }
    var flow = document.createElement("div");
    flow.className = "tlFlow";
    data.verses.forEach(function(v){
      var ay = +v.verse_key.split(":")[1], wi = 0;
      var box = document.createElement("span");
      box.className = "tlAyah"; box.setAttribute("data-a", ay);
      ayahs[ay] = box;
      String(v.text_uthmani).split(/\s+/).forEach(function(tok){
        if(!tok) return;
        if(!/[\u0621-\u064A\u0671-\u06D3\u06D5\u0640]/.test(tok)){
          var mk = document.createElement("span");
          mk.className = "tlMark"; mk.textContent = tok;
          box.appendChild(mk); return;
        }
        wi++;
        var s = document.createElement("span");
        s.className = "tlW";
        s.setAttribute("data-a", ay);
        s.setAttribute("data-w", wi);
        s.textContent = tok;
        nodes[ay + ":" + wi] = s;
        box.appendChild(s);
        box.appendChild(document.createTextNode(" "));
      });
      var num = document.createElement("span");
      num.className = "tlNum"; num.textContent = ar(ay);
      box.appendChild(num);
      flow.appendChild(box);
      flow.appendChild(document.createTextNode(" "));
    });
    host.appendChild(flow);
    var sub = $("tlSub");
    if(sub) sub.textContent = ar(data.verses.length) + " آية";
  }

  function loadAudio(){
    if(!IDX) return;
    if(!a){
      a = document.createElement("audio");
      a.preload = "none";
      a.addEventListener("timeupdate", tick);
      a.addEventListener("ended", function(){ stop(); });
      a.addEventListener("error", function(){ setStatus("تعذّر تشغيل الصوت — جرّب قارئًا آخر"); });
    }
    var r = IDX.reciters[cur.rec];
    a.src = r.base + pad3(cur.surah) + ".mp3";
    a.load();
    setStatus("");
    setBtn(false);
    setTime(0, 0);
    clearHi();
  }

  function setStatus(t){ var e = $("tlStatus"); if(e) e.textContent = t || ""; }
  function setBtn(playing){
    var b = $("tlPlay");
    if(!b) return;
    b.classList.toggle("on", !!playing);
    b.textContent = playing ? "إيقاف" : "تشغيل";
  }
  function setTime(t, d){
    var lb = $("tlTime");
    if(lb) lb.textContent = fmt(t) + " / " + (d ? fmt(d) : "—");
    var bar = $("tlBar");
    if(bar) bar.style.width = (d ? Math.min(100, (t / d) * 100) : 0) + "%";
  }

  function clearHi(){
    var old = document.querySelectorAll(".tlW.cur, .tlBasmala.cur, .tlAyah.curA");
    for(var k = 0; k < old.length; k++) old[k].classList.remove("cur", "curA");
    lastKey = "";
  }

  function tick(){
    if(!a) return;
    var t = a.currentTime * 1000;
    setTime(t, (a.duration || 0) * 1000);
    paintAt(t);
  }

  /* التداخل في mp3quran مقصود (إدغام ومدّ): أكتر من كلمة بتطابق نفس اللحظة.
     القاعدة: الكلمة اللي بدايتها الأحدث هي اللي بتتقرا فعلاً. */
  function paintAt(t){
    if(basm && t >= basm[0] && t < basm[1]){
      var b = $("tlBasmala");
      if(b && lastKey !== "basmala"){ clearHi(); b.classList.add("cur"); lastKey = "basmala"; }
      return;
    }
    var hit = null;
    for(var i = 0; i < timed.length; i++){
      var w = timed[i];
      if(w[2] > t) break;
      if(t < w[3] && (!hit || w[2] >= hit[2])) hit = w;
    }
    if(hit){
      var key = hit[0] + ":" + hit[1];
      if(key === lastKey) return;
      clearHi();
      var el = nodes[key];
      if(el){
        el.classList.add("cur");
        lastKey = key;
        scrollTo(el);
      }
      return;
    }
    /* مفيش كلمة مطابقة (آية ناقصة عند المصدر): نعلّم الآية بس */
    for(var ay in ayahs){
      var box = ayahs[ay];
      var r = box.__t;
      if(!r) continue;
      if(t >= r[0] && t < r[1]){
        if(lastKey === "a" + ay) return;
        clearHi();
        box.classList.add("curA");
        lastKey = "a" + ay;
        return;
      }
    }
    if(lastKey) clearHi();
  }

  function scrollTo(el){
    var r = el.getBoundingClientRect();
    if(r.top < 90 || r.bottom > (window.innerHeight - 90)){
      try{ el.scrollIntoView({block: "center", behavior: "smooth"}); }catch(e){ el.scrollIntoView(); }
    }
  }

  function buildTimings(bundle){
    timed = []; basm = null;
    if(!bundle) return;
    var box = bundle.surahs || bundle;
    var s = box[String(cur.surah)];
    if(!s) return;
    timed = (s.words || []).map(function(w){ return [w.a, w.w, w.s, w.e]; }).sort(function(x, y){ return x[2] - y[2]; });
    var bm = s.meta && s.meta.basmalah;
    basm = bm && bm.start != null ? [bm.start, bm.end] : null;
    (s.ayahs || []).forEach(function(x){
      if(ayahs[x.n]) ayahs[x.n].__t = [x.start, x.end];
    });
  }

  function play(){
    if(!a) return;
    if(!IDX) return;
    loadBundle(cur.rec, function(bundle){
      buildTimings(bundle);
      if(!bundle || !bundle[String(cur.surah)]){ setStatus("توقيتات هذه السورة غير متاحة لهذا القارئ"); }
      else setStatus("");
      a.play().then(function(){ setBtn(true); }).catch(function(){ setStatus("تعذّر تشغيل الصوت — جرّب قارئًا آخر"); });
    });
  }
  function stop(){ if(a){ try{ a.pause(); }catch(e){} } setBtn(false); }

  function wire(){
    if(wired) return;
    wired = true;
    var b = $("tlPlay");
    if(b) b.addEventListener("click", function(){
      if(!a) loadAudio();
      if(a && !a.paused) stop(); else play();
    });
    var prog = $("tlProg");
    if(prog) prog.addEventListener("click", function(ev){
      if(!a || !a.duration) return;
      var r = prog.getBoundingClientRect();
      var frac = (ev.clientX - r.left) / r.width;
      if(frac < 0 || frac > 1) return;
      a.currentTime = frac * a.duration;
      tick();
    });
  }

  function init(){
    wire();
    loadIdx(function(j){
      if(!j){ setStatus("بيانات التلاوة غير متاحة"); return; }
      if(!j.reciters){
        var NAMES = {afasy:"مشاري العفاسي",basit:"عبد الباسط عبد الصمد",husary:"محمود خليل الحصري",
          minshawi:"محمد صديق المنشاوي",maher:"ماهر المعيقلي",sudais:"عبد الرحمن السديس"};
        var BASES = {afasy:"https://server8.mp3quran.net/afs/",basit:"https://server7.mp3quran.net/basit/",
          husary:"https://server13.mp3quran.net/husr/",minshawi:"https://server10.mp3quran.net/minsh/",
          maher:"https://server12.mp3quran.net/maher/",sudais:"https://server11.mp3quran.net/sds/"};
        j.reciters = Object.keys(j.map || {}).map(function(k){
          return {id:k, name:NAMES[k] || k, base:BASES[k] || "", variant:"مرتل"};
        });
        var su = []; for(var n = 1; n <= 114; n++) su.push(n);
        j.surahs = su;
      }
      loadTxt(function(t){
        if(!t){ setStatus("النص غير متاح"); return; }
        if(!rendered || !$("tlText").firstChild){
          cur.surah = j.surahs[0] || 1;
          renderText();
        }
        chips();
        if(!a || !a.src) loadAudio();
        var src = $("tlSrc");
        if(src && !src.textContent){
          src.textContent = "المصدر: توقيتات الكلمات والصوت من mp3quran.net — النص العثماني من مشروع تنزيل (Tanzil). التوقيتات مولّدة آليًا من المصدر.";
        }
      });
    });
  }

  window.TILAWA = {
    init: init,
    pause: stop,
    seek: function(ms){ if(a){ try{ a.currentTime = ms/1000; }catch(e){} } tick(); },
    _testAt: function(ms){ loadBundle(cur.rec, function(b){ buildTimings(b); setTime(ms, 0); paintAt(ms); }); },
    _state: function(){ return { rec: cur.rec, surah: cur.surah, words: Object.keys(nodes).length, timed: timed.length, key: lastKey }; }
  };
})();
