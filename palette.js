/* لوحة «المداد» الجديدة: كحلي #142848 · ذهبي #E0B024 · ورق #F4F0E8
   بتستبدل كل لون قديم في أي ستايل (ملفات أو ستايل محقون) مرة واحدة. */
(function(){
  var MAP=[
    [/#0E2133/gi,'#142848'],[/#D9A85C/gi,'#E0B024'],[/#FAF5EC/gi,'#F4F0E8'],
    [/#0a5c61/gi,'#142848'],[/#0A5C61/gi,'#142848'],[/#0b3d3a/gi,'#142848'],[/#0B3D3A/gi,'#142848'],
    [/#14706a/gi,'#142848'],[/#12302f/gi,'#142848'],[/#2e9a90/gi,'#142848'],[/#0b1524/gi,'#142848'],
    [/#1c1a17/gi,'#142848'],[/#faf5ec/gi,'#F4F0E8'],
    [/#000(?![0-9a-f])/gi,'#142848'],
    [/rgb\(\s*14\s*,\s*33\s*,\s*51\s*\)/gi,'rgb(20,40,72)'],
    [/rgb\(\s*217\s*,\s*168\s*,\s*92\s*\)/gi,'rgb(224,176,36)'],
    [/rgb\(\s*250\s*,\s*245\s*,\s*236\s*\)/gi,'rgb(244,240,232)'],
    [/rgb\(\s*28\s*,\s*26\s*,\s*23\s*\)/gi,'rgb(20,40,72)'],
    [/rgb\(\s*10\s*,\s*92\s*,\s*97\s*\)/gi,'rgb(20,40,72)'],
    [/rgb\(\s*18\s*,\s*48\s*,\s*47\s*\)/gi,'rgb(20,40,72)'],
    [/rgb\(\s*20\s*,\s*112\s*,\s*106\s*\)/gi,'rgb(20,40,72)'],
    [/rgb\(\s*46\s*,\s*154\s*,\s*144\s*\)/gi,'rgb(20,40,72)'],
    [/rgb\(\s*0\s*,\s*0\s*,\s*0\s*\)/gi,'rgb(20,40,72)']
  ];
  function fix(t){
    if(!t) return t;
    for(var i=0;i<MAP.length;i++) t=t.replace(MAP[i][0],MAP[i][1]);
    return t;
  }
  function walk(rules){
    for(var i=0;i<rules.length;i++){
      var r=rules[i];
      try{
        if(r.cssRules&&r.cssRules.length){ walk(r.cssRules); continue; }
        if(r.style&&r.style.cssText){
          var s=r.style.cssText, f=fix(s);
          if(f!==s) r.style.cssText=f;
        }
      }catch(e){}
    }
  }
  function doSheets(){
    for(var i=0;i<document.styleSheets.length;i++){
      var sh=document.styleSheets[i], rules;
      try{ rules=sh.cssRules; }catch(e){ continue; }
      if(rules) walk(rules);
    }
  }
  function doInline(){
    var els=document.querySelectorAll('[style]');
    for(var i=0;i<els.length;i++){
      var st=els[i].getAttribute('style');
      if(!st) continue;
      var f=fix(st);
      if(f!==st) els[i].setAttribute('style',f);
    }
  }
  function all(){ doSheets(); doInline(); }
  function boot(){
    all();
    setTimeout(all,400); setTimeout(all,1500); setTimeout(all,3500);
    [5000,8000,12000,20000].forEach(function(t){ setTimeout(all,t); });
    try{
      var mo=new MutationObserver(function(muts){
        for(var i=0;i<muts.length;i++){
          var m=muts[i];
          if(m.type==='childList'){
            for(var j=0;j<m.addedNodes.length;j++){
              var n=m.addedNodes[j];
              if(n.nodeType!==1) continue;
              if(n.tagName==='STYLE'&&n.textContent){ var f=fix(n.textContent); if(f!==n.textContent) n.textContent=f; }
              else if(n.tagName==='LINK'){ n.addEventListener('load',function(){ setTimeout(all,60); }); }
              else { var sub=n.querySelectorAll?n.querySelectorAll('[style]'):[]; for(var k=0;k<sub.length;k++){ var st=sub[k].getAttribute('style'); var g=fix(st); if(g!==st) sub[k].setAttribute('style',g); } }
            }
          } else if(m.type==='attributes'&&m.attributeName==='style'){
            var el=m.target, s2=el.getAttribute('style');
            if(s2){ var g2=fix(s2); if(g2!==s2) el.setAttribute('style',g2); }
          }
        }
      });
      mo.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['style']});
    }catch(e){}
    window.__palette=all;
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
