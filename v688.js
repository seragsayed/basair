/* build 688 - label fix: "عداد وصوت" -> "عداد" */
(function(){
  function fix(){
    var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null,false),n,hit=0;
    while((n=w.nextNode())&&hit<200){
      var v=n.nodeValue;
      if(v&&v.indexOf('عداد وصوت')>-1){n.nodeValue=v.split('عداد وصوت').join('عداد');hit++;}
    }
    return hit;
  }
  function boot(){fix();setTimeout(fix,1200);setTimeout(fix,3000);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
  window.addEventListener('pageshow',boot);
  document.addEventListener('click',function(){setTimeout(fix,700);},true);
})();
