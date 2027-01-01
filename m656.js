/* v656 — اسم السورة بدل الرقم في شريط المشغل (#mini و#axMini) */
(function(){
  "use strict";
  var AR="٠١٢٣٤٥٦٧٨٩";
  function toNum(s){var n=0;for(var i=0;i<s.length;i++){var d=AR.indexOf(s[i]);if(d<0)return null;n=n*10+d;}return n;}
  function nameOf(n){try{if(window.QR&&QR.surahName){var v=QR.surahName(n);if(v)return v;}}catch(e){}return null;}
  function fixOne(el){
    if(!el||el.children.length)return;
    var t=(el.textContent||"").trim();
    if(t.indexOf("سورة ")!==0)return;
    var m=t.match(/^سورة\s+([0-9٠-٩]+)/);if(!m)return;
    var num=/[0-9]/.test(m[1])?parseInt(m[1],10):toNum(m[1]);
    if(!num)return;
    var nm=nameOf(num);if(!nm)return;
    if(t.indexOf(nm)>-1)return;
    el.textContent=t.replace(m[0],"سورة "+nm);
  }
  function fix(){
    var roots=["mini","axMini"];
    for(var r=0;r<roots.length;r++){
      var box=document.getElementById(roots[r]);if(!box)continue;
      var els=box.querySelectorAll("*");
      for(var i=0;i<els.length;i++)fixOne(els[i]);
    }
  }
  var t=null;
  function later(){clearTimeout(t);t=setTimeout(fix,80);}
  function boot(){
    fix();
    if(!document.body)return setTimeout(boot,500);
    try{new MutationObserver(later).observe(document.body,{childList:true,subtree:true,characterData:true});}catch(e){}
    setTimeout(fix,1200);setTimeout(fix,3000);setTimeout(fix,6000);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
