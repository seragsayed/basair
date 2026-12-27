/* v304: البحث بأسماء السور — وحدة مستقلة بتقرا surahs.json وبتضيف نتائج «سور»
   قبل نتائج البحث الموحّد، من غير ما تلمس منطق البحث الأصلي. */
(function(){
  "use strict";
  var LIST = null, PENDING = false;
  var ARD = "٠١٢٣٤٥٦٧٨٩";
  function ar(n){ return String(n).replace(/\d/g, function(d){ return ARD[+d]; }); }
  function norm(s){
    s = String(s == null ? "" : s);
    s = s.replace(/[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED\u0640]/g, "");
    s = s.replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627").replace(/\u0649/g, "\u064A").replace(/\u0629/g, "\u0647");
    s = s.replace(/[^\u0621-\u064A0-9\s]/g, " ").replace(/\s+/g, " ").trim();
    return s;
  }
  function bare(s){ return norm(s).replace(/^ال/, ""); }

  function load(cb){
    if(LIST){ cb(LIST); return; }
    var done = function(j){ if(j && j.length === 114){ LIST = j; cb(j); } else cb(null); };
    try{
      var c = JSON.parse(localStorage.getItem("qr_surah_list_v2") || "null");
      if(c && c.length === 114){ LIST = c; cb(c); return; }
    }catch(e){}
    if(PENDING) return;
    PENDING = true;
    fetch("quran/surahs.json").then(function(r){ return r.json(); }).then(function(j){
      PENDING = false;
      try{ if(j && j.length === 114) localStorage.setItem("qr_surah_list_v2", JSON.stringify(j)); }catch(e){}
      done(j);
    }).catch(function(){ PENDING = false; cb(null); });
  }

  function matches(list, q){
    var nq = norm(q), bq = bare(q), out = [];
    if(!nq) return out;
    for(var i=0;i<list.length;i++){
      var s = list[i], nm = norm(s.name), bn = bare(s.name);
      var hit = nm.indexOf(nq) > -1 || bn.indexOf(bq) > -1 || String(s.number) === nq;
      if(!hit && (s.englishName||"").toLowerCase().indexOf(nq.toLowerCase()) > -1) hit = true;
      if(hit) out.push(s);
      if(out.length >= 6) break;
    }
    return out;
  }

  function box(){
    var host = document.getElementById("uniResults");
    if(!host) return null;
    var b = document.getElementById("surahQuick");
    if(!b){ b = document.createElement("div"); b.id = "surahQuick"; }
    if(b.parentNode !== host) host.insertBefore(b, host.firstChild);
    return b;
  }

  function render(q){
    load(function(list){
      var b = box();
      if(!b) return;
      if(!list){ b.innerHTML = ""; return; }
      var hits = matches(list, q);
      if(!hits.length){ b.innerHTML = ""; return; }
      var html = '<div class="uni-grp">سور</div>';
      hits.forEach(function(s){
        html += '<button type="button" class="uni-res" data-s="' + s.number + '" data-quick="1">' +
          '<span class="uni-k">سورة</span>' +
          '<span class="uni-t">' + s.name + '</span>' +
          '<span class="uni-s">رقم ' + ar(s.number) + ' · ' + ar(s.numberOfAyahs) + ' آية</span></button>';
      });
      b.innerHTML = html;
    });
  }

  var tmr = null;
  document.addEventListener("input", function(e){
    var el = e.target;
    if(!el || el.id !== "uniSearch") return;
    var q = el.value || "";
    clearTimeout(tmr);
    if(!q.trim()){ var b = document.getElementById("surahQuick"); if(b) b.innerHTML = ""; return; }
    tmr = setTimeout(function(){ render(q); }, 120);
  }, true);
  load(function(){});

  /* إعادة الإدراج لو البحث الأصلي مسح المحتوى أو أعاد الرسم */
  var guard = false;
  function ensure(){
    if(guard) return;
    var host = document.getElementById("uniResults");
    if(!host) return;
    var inp = document.getElementById("uniSearch");
    var q = inp ? (inp.value || "") : "";
    if(!q.trim()) return;
    var b = document.getElementById("surahQuick");
    if(b && b.parentNode === host && host.firstChild === b) return;
    guard = true;
    render(q);
    setTimeout(function(){ guard = false; }, 40);
  }
  var mo = new MutationObserver(function(){ ensure(); });
  function startObs(){ var host = document.getElementById("uniResults"); if(host) mo.observe(host, { childList: true }); }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", startObs); else startObs();
})();
