/* بصائر 560 — مشغل واحد بس: مصدر حالة واحد لكل الشاشات + الصوت يقف لما الميك يشتغل */
(function(){
  'use strict';
  var IDS=['audio','qAudio','axAudio','storyAudio'];
  function els(){ var out=[]; for(var i=0;i<IDS.length;i++){ var e=document.getElementById(IDS[i]); if(e) out.push(e); } return out; }
  function pauseOthers(keep){ els().forEach(function(a){ if(a!==keep && !a.paused){ try{ a.pause(); }catch(e){} } }); }
  function active(){ var l=els(); for(var i=0;i<l.length;i++){ if(!l[i].paused && l[i].currentSrc) return l[i]; } return null; }
  function curName(){ var e=document.getElementById('stationName'); var t=e?(e.textContent||'').trim():''; return t; }
  function setText(el,txt){ if(el && el.textContent!==txt) el.textContent=txt; }
  function syncNow(){
    var a=active(), playing=!!a, name=curName();
    var nm=document.querySelectorAll('#rxsName,#stationName');
    for(var i=0;i<nm.length;i++){ if(name && nm[i].textContent.trim()!==name) nm[i].textContent=name; }
    var st=document.querySelector('.rxs-status');
    if(st){ for(var j=0;j<st.childNodes.length;j++){ var n=st.childNodes[j]; if(n.nodeType===3 && n.nodeValue.trim().length>1){ n.nodeValue=(playing?'يعمل الآن':'متوقف')+' '; break; } } }
    var hd=document.querySelector('.rxs-head');
    if(hd){ for(var k=hd.childNodes.length-1;k>=0;k--){ var m=hd.childNodes[k]; if(m.nodeType===3 && m.nodeValue.trim().length>1){ m.nodeValue=(playing?'يعمل':'متوقف'); break; } } }
    var mini=document.querySelector('.mini');
    if(mini && name){
      var t=mini.querySelector('b,strong,span');
      if(t){ var want=name+(playing?' · بث مباشر':' · متوقف'); setText(t,want); }
    }
    var badge=document.querySelector('.rxs-live,.rxs-dot');
    if(badge) badge.classList.toggle('on',playing);
  }
  function hook(){
    els().forEach(function(a){
      if(a.__onePlayer) return; a.__onePlayer=1;
      a.addEventListener('play',function(){ pauseOthers(a); setTimeout(syncNow,30); },true);
      a.addEventListener('pause',function(){ setTimeout(syncNow,30); },true);
      a.addEventListener('ended',function(){ setTimeout(syncNow,30); },true);
    });
  }
  var ducked=null;
  function duck(){ var a=active(); if(a){ ducked=a; try{ a.pause(); }catch(e){} } }
  function unduck(){ if(ducked){ var a=ducked; ducked=null; try{ a.play(); }catch(e){} } }
  if(navigator.mediaDevices && navigator.mediaDevices.getUserMedia){
    var orig=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia=function(c){
      return orig(c).then(function(stream){
        duck();
        var tr=stream.getTracks?stream.getTracks():[];
        for(var i=0;i<tr.length;i++){ tr[i].addEventListener('ended',unduck); }
        return stream;
      });
    };
  }
  window.__onePlayer={sync:syncNow,active:active,duck:duck,unduck:unduck};
  hook(); syncNow();
  setInterval(function(){ hook(); syncNow(); },900);
})();
