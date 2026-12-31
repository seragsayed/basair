/* بصائر — «المزيد» على الموك المعتمد (عمودين، خمس مجموعات) v1 */
(function(){
  'use strict';
  var ICONS={'book': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.6c3-1 6-1 8 .8 2-1.8 5-1.8 8-.8V19c-3-1-6-1-8 .8-2-1.8-5-1.8-8-.8z"/><path d="M12 6.4V19.8"/></svg>', 'play': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.4v13.2l11.2-6.6z"/></svg>', 'drop': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6c3.2 3.6 5.4 6.4 5.4 9.1a5.4 5.4 0 0 1-10.8 0c0-2.7 2.2-5.5 5.4-9.1z"/></svg>', 'home': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.4 3.1 11.3h2.6v9.3h5.1v-5.3h2.4v5.3h5.1v-9.3h2.6z"/></svg>', 'more': '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18" cy="12" r="1.7"/></svg>', 'scale': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.2v14.3"/><path d="M7.6 18.5h8.8"/><path d="M4.4 8.4h15.2"/><path d="M12 4.2 10.6 6.2h2.8z"/><path d="M4.4 8.4 2.6 12.6h3.6z"/><path d="M19.6 8.4 17.8 12.6h3.6z"/></svg>', 'ask': '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.2"/><path d="M9.5 9.6a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7"/><circle cx="12" cy="16.1" r=".8"/></svg>', 'dates': '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="5.2" width="11.4" height="11" rx="2"/><path d="M3.2 8.6h11.4"/><path d="M6.4 3.4v3"/><path d="M11.4 3.4v3"/><circle cx="17.4" cy="16.6" r="3.6"/><path d="M17.4 14.9v1.8l1.3.8"/></svg>', 'kids': '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="9.3" cy="10.4" r=".6"/><circle cx="14.7" cy="10.4" r=".6"/><path d="M8.9 14.1a4.1 4.1 0 0 0 6.2 0"/></svg>', 'beads': '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11.4" cy="10.4" r="6.2" stroke-dasharray="1.1 2.3" stroke-linecap="round"/><path d="M14.2 15.2l1.4 2.1"/><circle cx="16.6" cy="19.4" r="1.4"/></svg>', 'heart': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.2s-7.1-4.4-7.1-9.1a4.1 4.1 0 0 1 7.1-2.7 4.1 4.1 0 0 1 7.1 2.7c0 4.7-7.1 9.1-7.1 9.1z"/></svg>', 'sparkle': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.2c.75 4.1 2.4 5.75 6.5 6.5-4.1.75-5.75 2.4-6.5 6.5-.75-4.1-2.4-5.75-6.5-6.5 4.1-.75 5.75-2.4 6.5-6.5z"/></svg>', 'arch': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.6c-2.5 1.9-3.7 3.8-3.7 5.9v7.1h7.4v-7.1c0-2.1-1.2-4-3.7-5.9z"/><path d="M6.7 17.6V12"/><path d="M17.3 17.6V12"/><path d="M4.4 19.4h15.2"/></svg>', 'gear': '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 3.4v2.2M12 18.4v2.2M3.4 12h2.2M18.4 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18"/></svg>', 'cal': '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.6" y="5.4" width="16.8" height="15" rx="2.2"/><path d="M3.6 10h16.8"/><path d="M8.2 3.4v3.4"/><path d="M15.8 3.4v3.4"/><path d="M7.6 14h2.4M14 14h2.4"/></svg>', 'swapcal': '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.4" y="6.4" width="12" height="13.2" rx="2"/><path d="M3.4 10.4h12"/><path d="M7 4.2v3"/><path d="M11.8 4.2v3"/><path d="M16.4 9.6h3.2M18 8l1.6 1.6L18 11.2"/><path d="M19.6 15.2h-3.2M18 13.6l-1.6 1.6L18 16.8"/></svg>'};
  var ICONOF={'قرّاء القرآن': 'book', 'قارن القرّاء': 'book', 'تنزيل التلاوات الكاملة': 'book', 'تلاوة بكلمة مظللة': 'book', 'المفضلة': 'book', 'آية اليوم': 'book', 'آخر خمس آيات': 'book', 'قصص الأنبياء': 'book', 'سيرة النبي': 'book', 'قصص الصحابة': 'book', 'أحاديث مختارة': 'book', 'فضائل السور': 'book', 'قصص للأطفال': 'book', 'مسابقة تفاعلية': 'book', 'الشارات': 'book', 'ختمة جماعية': 'book', 'رواد الإذاعة': 'play', 'اسمع وأنت مشغول': 'play', 'تواشيح وابتهالات': 'play', 'تحدي 30 يوم': 'play', 'شارك تقدمك': 'play', 'الأذكار': 'beads', 'أدعية مختارة': 'heart', 'أسماء الله الحسنى': 'sparkle', 'العبادات': 'arch', 'الوضوء والصلاة': 'drop', 'درس تجويد': 'book', 'الإعدادات': 'gear', 'التقويم الهجري': 'cal', 'تحويل التاريخ': 'swapcal', 'اسأل': 'ask', 'وضع الأطفال': 'kids', 'تواريخ المحتوى': 'dates', 'المساعدة والدعم': 'more', 'الإبلاغ عن مشكلة': 'more', 'مشاركة التطبيق': 'more', 'حول التطبيق': 'more', 'فتاوى': 'scale'};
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
