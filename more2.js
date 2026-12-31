/* بصائر — «المزيد» على الموك المعتمد (عمودين، خمس مجموعات) v1 */
(function(){
  'use strict';
  var GROUPS=[
    {t:'القرآن والاستماع', skin:'navy', items:['قرّاء القرآن','قارن القرّاء','رواد الإذاعة','تنزيل التلاوات الكاملة','تلاوة بكلمة مظللة','المفضلة','اسمع وأنت مشغول']},
    {t:'وردك اليومي', skin:'cream', items:['آية اليوم','الأذكار','أدعية مختارة','أسماء الله الحسنى','ختمة جماعية','تحدي 30 يوم','الشارات','شارك تقدمك','آخر خمس آيات']},
    {t:'المعرفة', skin:'cream', items:['قصص الأنبياء','سيرة النبي','قصص الصحابة','أحاديث مختارة','فتاوى','تواشيح وابتهالات','درس تجويد','مسابقة تفاعلية','فضائل السور','قصص للأطفال']},
    {t:'أدوات', skin:'cream', items:['التقويم الهجري','تحويل التاريخ','العبادات','الوضوء والصلاة','اسأل']},
    {t:'التطبيق', skin:'cream', items:['الإعدادات','المساعدة والدعم','الإبلاغ عن مشكلة','مشاركة التطبيق','تواريخ المحتوى','وضع الأطفال','حول التطبيق']}
  ];
  function norm(s){ return (s||'').replace(/\s+/g,' ').trim(); }
  function label(b){ var t=norm(b.textContent); return t; }
  function build(){
    var list=document.querySelector('#view-more .morelist');
    if(!list || list.getAttribute('data-m2')==='1') return;
    var btns=[].slice.call(list.querySelectorAll('button, a')).filter(function(b){ return !b.closest('.m2-grid'); });
    if(btns.length<20) return;
    list.setAttribute('data-m2','1');
    var pool=btns.slice();
    function take(name){
      for(var i=0;i<pool.length;i++){
        if(norm(pool[i].textContent).indexOf(name)===0 || norm(pool[i].textContent).indexOf(name)>-1){ return pool.splice(i,1)[0]; }
      }
      return null;
    }
    var frag=document.createElement('div');
    frag.className='m2-wrap';
    GROUPS.forEach(function(g){
      var sec=document.createElement('section');
      sec.className='m2-sec';
      var h=document.createElement('div');
      h.className='m2-h';
      var t=document.createElement('span'); t.textContent=g.t;
      h.appendChild(t);
      sec.appendChild(h);
      var grid=document.createElement('div');
      grid.className='m2-grid m2-'+g.skin;
      g.items.forEach(function(name){
        var b=take(name);
        if(!b) return;
        b.classList.add('m2-card');
        if(/اسمع وأنت مشغول|حول التطبيق/.test(norm(b.textContent))) b.classList.add('m2-wide');
        grid.appendChild(b);
      });
      sec.appendChild(grid);
      frag.appendChild(sec);
    });
    if(pool.length){
      var sec=document.createElement('section'); sec.className='m2-sec';
      var h=document.createElement('div'); h.className='m2-h';
      var t=document.createElement('span'); t.textContent='المزيد';
      h.appendChild(t); sec.appendChild(h);
      var grid=document.createElement('div'); grid.className='m2-grid m2-cream';
      pool.forEach(function(b){ b.classList.add('m2-card'); grid.appendChild(b); });
      sec.appendChild(grid); frag.appendChild(sec);
    }
    list.innerHTML='';
    list.appendChild(frag);
    list.classList.add('m2-done');
  }
  var tries=0;
  var iv=setInterval(function(){ tries++; build(); if(tries>40) clearInterval(iv); },400);
  document.addEventListener('click',function(){ setTimeout(build,300); },true);
})();
