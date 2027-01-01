/* v662 â Ø§ÙÙØ²ÙØ¯: ÙØ¶Ø¹ Ø§ÙØ£Ø·ÙØ§Ù Ø³Ø·Ø± ÙØ§Ø­Ø¯ Â· Ø¢Ø®Ø± Ø®ÙØ³ Ø¢ÙØ§Øª/Ø§Ø³Ø£Ù Ø¹Ø±Ø¶ Ø¹ÙÙØ¯ ÙØ§Ø­Ø¯ Â· ØªÙØ­ÙØ¯ Ø§ÙØ£Ø²Ø±Ø§Ø± Ø§ÙÙØ­ÙÙ ÙÙØ±ÙÙÙ */
(function(){
  "use strict";
  var CREAM='#F4F0E8', NAVY='#142848';
  function isNavy(c){var b=getComputedStyle(c).backgroundColor||'';return b.indexOf('20, 40, 72')>-1||b.indexOf('13, 27, 42')>-1;}
  function fixCards(){
    var v=document.getElementById('view-more'); if(!v)return;
    var cards=v.querySelectorAll('.m2-card');
    for(var i=0;i<cards.length;i++){
      var c=cards[i], t=(c.textContent||'').trim();
      if(isNavy(c)){
        c.style.setProperty('background',CREAM,'important');
        c.style.setProperty('background-color',CREAM,'important');
        c.style.setProperty('color',NAVY,'important');
        c.style.setProperty('border-color','rgba(20,40,72,.14)','important');
        var kids=c.querySelectorAll('*');
        for(var k=0;k<kids.length;k++){kids[k].style.setProperty('color',NAVY,'important');kids[k].style.setProperty('-webkit-text-fill-color',NAVY,'important');}
      }
      if(t.indexOf('Ø¢Ø®Ø± Ø®ÙØ³ Ø¢ÙØ§Øª')>-1||t.indexOf('Ø¢Ø®Ø± Ù¥ Ø¢ÙØ§Øª')>-1){
        c.style.setProperty('grid-column','span 1','important');
      }
      if(t.indexOf('ÙØ¶Ø¹ Ø§ÙØ£Ø·ÙØ§Ù')>-1){
        if(c.getAttribute('data-v662')!=='1'){
          c.setAttribute('data-v662','1');
          var off=/ÙÙØ¹Ø·ÙÙÙ|ÙØ¹Ø·Ù/.test(t);
          c.innerHTML='<b style="display:block;font-size:14px;font-weight:700">ÙØ¶Ø¹ Ø§ÙØ£Ø·ÙØ§Ù</b>'+
                      '<span style="display:block;font-size:11px;opacity:.72;margin-top:2px">'+(off?'ÙÙØ¹Ø·ÙÙÙ':'ÙÙÙØ¹ÙÙÙ')+'</span>';
        }
      }
    }
    var others=v.querySelectorAll('button,a');
    for(var j=0;j<others.length;j++){
      var el=others[j], tx=(el.textContent||'').trim();
      if(tx==='Ø§Ø³Ø£Ù'||tx.indexOf('Ø§Ø³Ø£Ù')===0){
        var gc=getComputedStyle(el).gridColumn;
        if(gc&&gc.indexOf('/')>-1){el.style.setProperty('grid-column','span 1','important');}
      }
    }
  }
  function boot(){
    fixCards();
    try{new MutationObserver(function(){fixCards();}).observe(document.body,{childList:true,subtree:true});}catch(e){}
    setInterval(fixCards,1200);
    setTimeout(fixCards,1500);setTimeout(fixCards,4000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
