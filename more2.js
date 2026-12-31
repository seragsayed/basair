/* بصائر — «المزيد» على الموك المعتمد (عمودين، خمس مجموعات) v1 */
(function(){
  'use strict';
  var ICONS={'book': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.6c3-1 6-1 8 .8 2-1.8 5-1.8 8-.8V19c-3-1-6-1-8 .8-2-1.8-5-1.8-8-.8z"/><path d="M12 6.4V19.8"/></svg>', 'play': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.4v13.2l11.2-6.6z"/></svg>', 'drop': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6c3.2 3.6 5.4 6.4 5.4 9.1a5.4 5.4 0 0 1-10.8 0c0-2.7 2.2-5.5 5.4-9.1z"/></svg>', 'home': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.4 3.1 11.3h2.6v9.3h5.1v-5.3h2.4v5.3h5.1v-9.3h2.6z"/></svg>', 'more': '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18" cy="12" r="1.7"/></svg>'};
  var ICONOF={'قرّاء القرآن': 'book', 'قارن القرّاء': 'book', 'تنزيل التلاوات الكاملة': 'book', 'تلاوة بكلمة مظللة': 'book', 'المفضلة': 'book', 'آية اليوم': 'book', 'آخر خمس آيات': 'book', 'قصص الأنبياء': 'book', 'سيرة النبي': 'book', 'قصص الصحابة': 'book', 'أحاديث مختارة': 'book', 'فضائل السور': 'book', 'قصص للأطفال': 'book', 'مسابقة تفاعلية': 'book', 'الشارات': 'book', 'ختمة جماعية': 'book', 'رواد الإذاعة': 'play', 'اسمع وأنت مشغول': 'play', 'تواشيح وابتهالات': 'play', 'تحدي 30 يوم': 'play', 'شارك تقدمك': 'play', 'الأذكار': 'drop', 'أدعية مختارة': 'drop', 'أسماء الله الحسنى': 'drop', 'العبادات': 'drop', 'الوضوء والصلاة': 'drop', 'درس تجويد': 'drop', 'الإعدادات': 'home', 'التقويم الهجري': 'home', 'تحويل التاريخ': 'home', 'اسأل': 'home', 'وضع الأطفال': 'home', 'تواريخ المحتوى': 'home', 'المساعدة والدعم': 'more', 'الإبلاغ عن مشكلة': 'more', 'مشاركة التطبيق': 'more', 'حول التطبيق': 'more', 'فتاوى': 'more'};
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
        var key=ICONOF[norm(b.textContent).slice(0,24)];
        if(key && !b.querySelector('.m2-ic')){
          var sp=document.createElement('span'); sp.className='m2-ic'; sp.innerHTML=ICONS[key];
          b.insertBefore(sp,b.firstChild);
        }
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
    var head=document.createElement('div');
    head.className='m2-lead';
    head.textContent='كل أدوات بصائر في مكان واحد';
    list.innerHTML='';
    list.appendChild(head);
    list.appendChild(frag);
    var bar=document.createElement('div');
    bar.className='m2-bar'; bar.id='m2Bar'; bar.style.display='none';
    list.appendChild(bar);
    list.classList.add('m2-done');
  }
  function paintBar(){
    var bar=document.getElementById('m2Bar'); if(!bar) return;
    var au=[].slice.call(document.querySelectorAll('audio')).filter(function(a){return !a.paused && !a.ended && a.currentTime>0;})[0];
    if(!au){ bar.style.display='none'; return; }
    var name=document.getElementById('stationName')||document.getElementById('rxsName');
    var t=name?name.textContent.trim():'';
    if(!t){ var act=document.querySelector('.rxs-head b, #miniName'); t=act?act.textContent.trim():''; }
    if(!t) t='قيد التشغيل';
    bar.innerHTML='';
    var sp=document.createElement('span'); sp.className='m2-bar-t'; sp.textContent=t;
    var st=document.createElement('span'); st.className='m2-bar-s'; st.textContent='بث مباشر · يعمل الآن';
    var b=document.createElement('button'); b.className='m2-bar-b'; b.type='button'; b.setAttribute('aria-label','إيقاف');
    b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="6" width="3" height="12" rx="1"/><rect x="13" y="6" width="3" height="12" rx="1"/></svg>';
    b.onclick=function(){ try{ au.pause(); }catch(e){} paintBar(); };
    bar.appendChild(b); bar.appendChild(st); bar.appendChild(sp);
    bar.style.display='flex';
  }
  setInterval(paintBar,1200);
  var tries=0;
  var iv=setInterval(function(){ tries++; build(); if(tries>40) clearInterval(iv); },400);
  document.addEventListener('click',function(){ setTimeout(build,300); },true);
})();
