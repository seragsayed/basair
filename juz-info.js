/* juz-info.js — الجزء والحزب والربع للصفحة الحالية في المصحف.
   البيانات من ملفات التطبيق نفسها: quran/pagejuz.json (صفحة→جزء) ·
   quran/pages.json (starts = أول آية في كل صفحة) · quran/quarters.json (٢٤٠ ربع).
   الحزب = ٤ أرباع. مفيش أي نص ديني هنا — أرقام بس. */
(function(){
"use strict";
var JUZ = null, STARTS = null, Q = null, ok = false, last = -1;
var AR = "0123456789";
function ar(v){ return String(v).replace(/[0-9]/g, function(c){ return AR[Number(c)]; }); }
function $(id){ return document.getElementById(id); }
function get(u){ return fetch(u).then(function(r){ return r.json(); }); }

function calc(page){
  if(!ok || !page || page < 1 || page > 604) return null;
  var juz = JUZ[String(page)];
  var e = STARTS[page - 1];
  if(!e) return null;
  var s = Number(e[0]), a = Number(e[1]);
  var rub = 1;
  for(var i = 0; i < Q.length; i++){
    var q = Q[i];
    if(q.s < s || (q.s === s && q.a <= a)) rub = q.q;
    else break;
  }
  var hizb = Math.ceil(rub / 4);
  if(!juz) return null;
  return { juz: Number(juz), hizb: hizb, rub: rub };
}

function css(){
  if($("pxJuzCss")) return;
  var st = document.createElement("style");
  st.id = "pxJuzCss";
  st.textContent = [
    ".px-juz{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;",
    "  margin:0 0 8px;padding:7px 10px;border-radius:12px;border:1px solid var(--line);",
    "  background:var(--fieldbg);font-size:11.5px;color:var(--muted)}",
    ".px-juz b{color:var(--gold-soft);font-weight:700;font-size:12.5px;",
    "  font-variant-numeric:tabular-nums;margin-inline-start:3px}",
    ".px-juz i{font-style:normal;color:var(--line2)}"
  ].join("\n");
  document.head.appendChild(st);
}

function paint(page){
  var v = $("view-quran");
  if(!v) return;
  var d = calc(page);
  if(!d) return;
  var bar = $("pxJuzBar");
  if(!bar){
    bar = document.createElement("div");
    bar.id = "pxJuzBar";
    bar.className = "px-juz";
    v.insertBefore(bar, v.firstChild);
  }
  bar.innerHTML = "الجزء <b>" + ar(d.juz) + "</b>" +
                  "<i>·</i>الحزب <b>" + ar(d.hizb) + "</b>" +
                  "<i>·</i>الربع <b>" + ar(d.rub) + "</b>";
}

function tick(){
  try{
    var st = window.QR && window.QR.state ? window.QR.state() : null;
    if(!st || !st.page) return;
    if(st.page === last) return;
    last = st.page;
    paint(st.page);
  }catch(e){}
}

function boot(){
  Promise.all([get("quran/pagejuz.json"), get("quran/pages.json"), get("quran/quarters.json")])
    .then(function(r){
      JUZ = r[0]; STARTS = r[1].starts; Q = r[2];
      ok = !!(JUZ && STARTS && Q && Q.length);
      css(); tick();
    }).catch(function(){});
  setInterval(tick, 700);
  document.addEventListener("visibilitychange", function(){ if(document.visibilityState === "visible") tick(); });
}

if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
})();
