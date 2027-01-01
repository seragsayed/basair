/* 643: زر «فوق» يظهر بس بعد ٤٠٠ بكسل سكرول — في أعلى الصفحة مش موجود خالص (display:none) */
(function(){
  function upd(){
    var t=document.getElementById('toTop'); if(!t) return;
    var y=window.pageYOffset||document.documentElement.scrollTop||document.body.scrollTop||0;
    if(y>=400){
      t.style.setProperty('display','flex','important');
      t.style.setProperty('opacity','1','important');
      t.classList.remove('tt-off'); t.classList.add('on');
    } else {
      t.style.setProperty('display','none','important');
      t.classList.add('tt-off'); t.classList.remove('on');
    }
  }
  window.addEventListener('scroll',upd,{passive:true});
  window.addEventListener('resize',upd);
  document.addEventListener('DOMContentLoaded',upd);
  setTimeout(upd,200); setTimeout(upd,1200); setTimeout(upd,3000); upd();
})();
