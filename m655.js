/* v655 — اسم السورة في شريط المشغل بدل الرقم */
(function(){
  "use strict";
  var AR="٠١٢٣٤٥٦٧٨٩";
  function toNum(s){var n=0;for(var i=0;i<s.length;i++){var d=AR.indexOf(s[i]);if(d<0)return null;n=n*10+d;}return n;}
  function nameOf(n){try{if(window.QR&&QR.surahName){var v=QR.surahName(n);if(v)return v;}}catch(e){}return null;}
  function fix(){
    var mini=document.getElementById("mini");if(!mini)return;
    var els=mini.querySelectorAll("span,div,b,small,p");
    for(var i=0;i<els.length;i++){
      var el=els[i];if(el.children.length)continue;
      var t=(el.textContent||"").trim();
      if(t.indexOf("سورة ")!==0)continue;
      var m=t.match(/^سورة\s+([0-9٠-٩]+)/);if(!m)continue;
      var num=/[0-9]/.test(m[1])?parseInt(m[1],10):toNum(m[1]);
      if(!num)continue;
      var nm=nameOf(num);if(!nm)continue;
      if(t.indexOf(nm)>-1)continue;
      el.textContent=t.replace(m[0],"سورة "+nm);
    }
  }
  function boot(){
    fix();
    var mini=document.getElementById("mini");
    if(!mini)return setTimeout(boot,800);
    new MutationObserver(function(){setTimeout(fix,60);}).observe(mini,{childList:true,subtree:true,characterData:true});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
  document.addEventListener("click",function(){setTimeout(fix,300);},true);
})();
