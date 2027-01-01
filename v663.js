/* v663 â Ø§ÙÙØ²ÙØ¯: Ø¥Ø¹Ø§Ø¯Ø© ØªØ·Ø¨ÙÙ Ø«Ø§Ø¨ØªØ© (Ø¨Ø¯ÙÙ ÙÙØ§Ø¬) + Ø¹Ø±Ø¶ Ø¹ÙÙØ¯ ÙØ§Ø­Ø¯ ÙØ¢Ø®Ø± Ø®ÙØ³ Ø¢ÙØ§Øª ÙØ§Ø³Ø£Ù */
(function(){
  "use strict";
  var CREAM='#F4F0E8', NAVY='#142848';
  function isNavy(c){var b=getComputedStyle(c).backgroundColor||'';return b.indexOf('20, 40, 72')>-1||b.indexOf('13, 27, 42')>-1;}
  function fix(){
    var v=document.getElementById('view-more'); if(!v)return;
    var cards=v.querySelectorAll('.m2-card');
    for(var i=0;i<cards.length;i++){
      var c=cards[i], t=(c.textContent||'');
      if(isNavy(c)){
        c.style.setProperty('background',CREAM,'important');
        c.style.setProperty('background-color',CREAM,'important');
        c.style.setProperty('color',NAVY,'important');
        c.style.setProperty('border-color','rgba(20,40,72,.14)','important');
        var kids=c.querySelectorAll('*');
        for(var k=0;k<kids.length;k++){kids[k].style.setProperty('color',NAVY,'important');kids[k].style.setProperty('-webkit-text-fill-color',NAVY,'important');}
      }
      if(t.indexOf('Ø¢Ø®Ø± Ø®ÙØ³ Ø¢ÙØ§Øª')>-1){
        if(c.style.getPropertyValue('grid-column')!=='span 1') c.style.setProperty('grid-column','span 1','important');
      }
      if(t.indexOf('ÙØ¶Ø¹ Ø§ÙØ£Ø·ÙØ§Ù')>-1 && t.indexOf('ÙÙÙ Ø§ÙÙØ­ØªÙÙ')>-1){
        var off=/ÙÙØ¹Ø·ÙÙÙ|ÙØ¹Ø·Ù/.test(t);
        c.innerHTML='<b style="display:block;font-size:14px;font-weight:700;line-height:1.5">ÙØ¶Ø¹ Ø§ÙØ£Ø·ÙØ§Ù</b>'+
                    '<span style="display:block;font-size:11px;opacity:.72;margin-top:2px">'+(off?'ÙÙØ¹Ø·ÙÙÙ':'ÙÙÙØ¹ÙÙÙ')+'</span>';
      }
    }
    var all=v.querySelectorAll('.m2-card,button,a');
    for(var j=0;j<all.length;j++){
      var el=all[j], tx=(el.textContent||'').trim();
      if(tx.indexOf('Ø§Ø³Ø£Ù')===0||tx.indexOf('Ø¢Ø®Ø± Ø®ÙØ³ Ø¢ÙØ§Øª')===0){
        if(getComputedStyle(el).gridColumn.indexOf('/')>-1) el.style.setProperty('grid-column','span 1','important');
      }
    }
  }
  function boot(){
    fix();
    try{new MutationObserver(fix).observe(document.body,{childList:true,subtree:true,characterData:true});}catch(e){}
    setInterval(fix,700);
    setTimeout(fix,1200);setTimeout(fix,3000);setTimeout(fix,6000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
