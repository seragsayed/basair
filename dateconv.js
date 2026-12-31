/* dateconv.js — محوّل التاريخ الهجري/الميلادي (بند ٤٩) */
(function(){
  "use strict";
  if (window.__dateconv) return;
  window.__dateconv = 1;

  var HM = ["محرم","صفر","ربيع الأول","ربيع الآخر","جمادى الأولى","جمادى الآخرة","رجب","شعبان","رمضان","شوال","ذو القعدة","ذو الحجة"];
  var GM = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  var AR = "0123456789";

  function ar(n){ return String(n).replace(/[0-9]/g, function(d){ return AR[+d]; }); }
  function lat(s){ return String(s).replace(/[٠-٩]/g, function(d){ return String(AR.indexOf(d)); }).replace(/[^\d]/g,""); }

  function hijriOf(date){
    var f = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {day:"numeric", month:"numeric", year:"numeric", timeZone:"UTC"});
    var p = f.formatToParts(date), o = {};
    p.forEach(function(x){ o[x.type] = x.value; });
    return {y:+o.year, m:+o.month, d:+o.day};
  }
  function gregOfHijri(hy, hm, hd){
    var gy = Math.round(hy * 0.970224 + 621.57);
    var guess = new Date(Date.UTC(gy, 0, 1));
    var base = guess.getTime();
    for (var k = -420; k <= 460; k++){
      var d = new Date(base + k*86400000);
      var h = hijriOf(d);
      if (h.y === hy && h.m === hm && h.d === hd) return d;
    }
    return null;
  }

  var CSS_ADDED = false;
  function ensureCss(){
    if (CSS_ADDED) return;
    CSS_ADDED = true;
    var st = document.createElement("style");
    st.textContent = [
      "#dcOv{position:fixed;inset:0;background:rgba(0,0,0,.55);display:none;z-index:2147482000;align-items:flex-end;justify-content:center}",
      "#dcOv.on{display:flex}",
      "#dcCard{width:100%;max-width:520px;background:var(--card,#0b2b21);color:var(--txt,#f1f6ef);border:1px solid var(--line,rgba(46,154,144,.22));border-radius:20px 20px 0 0;padding:16px 16px 22px;box-sizing:border-box;font-family:inherit}",
      "@media(min-width:560px){#dcOv{align-items:center}#dcCard{border-radius:20px}}",
      "#dcCard h3{margin:0 0 4px;font-size:16px;font-weight:800}",
      "#dcCard .dcsub{font-size:12px;opacity:.72;margin-bottom:12px}",
      "#dcDir{display:flex;gap:8px;margin-bottom:12px}",
      "#dcDir button{flex:1;padding:9px 6px;border-radius:12px;border:1px solid var(--line,rgba(46,154,144,.22));background:transparent;color:inherit;font:inherit;font-size:12.5px;cursor:pointer}",
      "#dcDir button.on{background:var(--gold,#142848);color:#04231d;font-weight:800;border-color:transparent}",
      "#dcRow{display:flex;gap:8px;margin-bottom:12px}",
      "#dcRow .fld{flex:1;min-width:0}",
      "#dcRow label{display:block;font-size:11px;opacity:.7;margin-bottom:4px}",
      "#dcRow input,#dcRow select{width:100%;box-sizing:border-box;padding:10px 8px;border-radius:12px;border:1px solid var(--line,rgba(46,154,144,.22));background:var(--card2,#0f3529);color:inherit;font:inherit;font-size:14px}",
      "#dcOut{background:var(--card2,#0f3529);border:1px solid var(--line,rgba(46,154,144,.22));border-radius:14px;padding:12px;font-size:14px;line-height:1.7;min-height:22px}",
      "#dcOut b{color:var(--gold,#142848)}",
      "#dcErr{color:#ff9a8a;font-size:12.5px;margin-top:8px;min-height:16px}",
      "#dcClose{margin-top:12px;width:100%;padding:12px;border-radius:14px;border:0;background:var(--gold,#142848);color:#04231d;font:inherit;font-weight:800;font-size:14px;cursor:pointer}"
    ].join("\n");
    document.head.appendChild(st);
  }

  var DIR = "h2g";
  function build(){
    ensureCss();
    var ov = document.createElement("div"); ov.id = "dcOv";
    ov.innerHTML =
      '<div id="dcCard" role="dialog" aria-modal="true" aria-label="محوّل التاريخ">' +
        '<h3>محوّل التاريخ</h3>' +
        '<div class="dcsub" id="dcToday"></div>' +
        '<div id="dcDir">' +
          '<button type="button" data-dir="h2g" class="on">هجري ← ميلادي</button>' +
          '<button type="button" data-dir="g2h">ميلادي ← هجري</button>' +
        '</div>' +
        '<div id="dcRow">' +
          '<div class="fld"><label>اليوم</label><input id="dcD" inputmode="numeric" maxlength="2" value=""></div>' +
          '<div class="fld"><label>الشهر</label><select id="dcM"></select></div>' +
          '<div class="fld"><label>السنة</label><input id="dcY" inputmode="numeric" maxlength="4" value=""></div>' +
        '</div>' +
        '<div id="dcOut"></div>' +
        '<div id="dcErr"></div>' +
        '<button type="button" id="dcClose">حسنًا</button>' +
      '</div>';
    document.body.appendChild(ov);

    ov.addEventListener("click", function(e){ if (e.target === ov) close(); });
    ov.querySelector("#dcClose").addEventListener("click", close);
    ov.querySelectorAll("#dcDir button").forEach(function(b){
      b.addEventListener("click", function(){
        DIR = b.getAttribute("data-dir");
        ov.querySelectorAll("#dcDir button").forEach(function(x){ x.classList.toggle("on", x === b); });
        fillMonths(); prefill(); calc();
      });
    });
    ["dcD","dcY"].forEach(function(id){
      var el = ov.querySelector("#"+id);
      el.addEventListener("input", function(){
        var v = ar(lat(el.value));
        if (el.value !== v){ el.value = v; }
        calc();
      });
    });
    ov.querySelector("#dcM").addEventListener("change", calc);
  }

  function fillMonths(){
    var sel = document.getElementById("dcM");
    var names = DIR === "h2g" ? HM : GM;
    sel.innerHTML = "";
    names.forEach(function(n, i){
      var o = document.createElement("option");
      o.value = String(i+1); o.textContent = n; sel.appendChild(o);
    });
  }
  function prefill(){
    var now = new Date();
    if (DIR === "h2g"){
      var h = hijriOf(now);
      document.getElementById("dcD").value = ar(h.d);
      document.getElementById("dcM").value = String(h.m);
      document.getElementById("dcY").value = ar(h.y);
    } else {
      document.getElementById("dcD").value = ar(now.getUTCDate());
      document.getElementById("dcM").value = String(now.getUTCMonth()+1);
      document.getElementById("dcY").value = ar(now.getUTCFullYear());
    }
  }
  function todayLine(){
    var now = new Date();
    var h = hijriOf(now);
    var g = {d:now.getUTCDate(), m:now.getUTCMonth()+1, y:now.getUTCFullYear()};
    return "اليوم: " + ar(h.d) + " " + HM[h.m-1] + " " + ar(h.y) + " هـ · " + ar(g.d) + " " + GM[g.m-1] + " " + ar(g.y) + " م";
  }
  function calc(){
    var err = document.getElementById("dcErr"), out = document.getElementById("dcOut");
    err.textContent = ""; out.textContent = "";
    var d = +lat(document.getElementById("dcD").value);
    var m = +document.getElementById("dcM").value;
    var y = +lat(document.getElementById("dcY").value);
    if (!d || !m || !y){ out.textContent = "اكتب اليوم والشهر والسنة."; return; }
    if (DIR === "h2g"){
      if (y < 1200 || y > 1600){ err.textContent = "يجب أن تكون السنة الهجرية بين 1200 و1600."; return; }
      if (d < 1 || d > 30){ err.textContent = "يجب أن يكون اليوم من 1 إلى 30."; return; }
      var g = gregOfHijri(y, m, d);
      if (!g){ err.textContent = "هذا التاريخ غير موجود في تقويم أم القرى."; return; }
      out.innerHTML = "<b>" + ar(d) + " " + HM[m-1] + " " + ar(y) + " هـ</b> = " +
        ar(g.getUTCDate()) + " " + GM[g.getUTCMonth()] + " " + ar(g.getUTCFullYear()) + " م";
    } else {
      if (y < 1900 || y > 2200){ err.textContent = "يجب أن تكون السنة الميلادية بين 1900 و2200."; return; }
      if (d < 1 || d > 31){ err.textContent = "يجب أن يكون اليوم من 1 إلى 31."; return; }
      var dt = new Date(Date.UTC(y, m-1, d, 12));
      if (dt.getUTCMonth() !== m-1){ err.textContent = "هذا الشهر لا يتضمن " + ar(d) + " يوم."; return; }
      var hh = hijriOf(dt);
      out.innerHTML = "<b>" + ar(d) + " " + GM[m-1] + " " + ar(y) + " م</b> = " +
        ar(hh.d) + " " + HM[hh.m-1] + " " + ar(hh.y) + " هـ";
    }
  }

  function open(){
    if (!document.getElementById("dcOv")) build();
    document.getElementById("dcToday").textContent = todayLine();
    fillMonths(); prefill(); calc();
    document.getElementById("dcOv").classList.add("on");
  }
  function close(){ var o = document.getElementById("dcOv"); if (o) o.classList.remove("on"); }
  window.DATECONV = {open:open, close:close};

  function addCard(){
    var more = document.getElementById("view-more");
    if (!more || document.getElementById("dcCardBtn")) return;
    var anchor = null;
    var btns = more.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++){ if ((btns[i].textContent||"").indexOf("أدعية مختارة") === 0) anchor = btns[i]; }
    if (!anchor) anchor = btns[btns.length-1];
    var b = document.createElement("button");
    b.type = "button"; b.id = "dcCardBtn";
    b.innerHTML = 'محوّل التاريخ<span class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"></path></svg></span>';
    b.addEventListener("click", open);
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(b, anchor.nextSibling);
    else more.appendChild(b);
  }
  function boot(){ addCard(); setTimeout(addCard, 1500); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
