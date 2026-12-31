(function(){
var KEY='mt_theme';
function mtApply(t){
  document.documentElement.setAttribute('data-mt',t);
  var l=document.getElementById('mtCss');
  if(l){ var want='./bundle-'+t+'.css?v=1'; if(l.getAttribute('href')!==want) l.setAttribute('href',want); }
  try{ localStorage.setItem(KEY,t); }catch(e){}
  var box=document.getElementById('mtSwitchBox');
  if(box){ [].forEach.call(box.querySelectorAll('button[data-mt]'),function(b){ b.classList.toggle('on', b.getAttribute('data-mt')===t); }); }
}
window.__mt=mtApply;
function mtBuild(){
  var v=document.getElementById('view-more');
  if(!v||document.getElementById('mtSwitchBox')) return;
  var d=document.createElement('div'); d.className='mt-switch'; d.id='mtSwitchBox';
  d.innerHTML='<div class="mt-lbl">الشكل</div><button type="button" data-mt="teal">تيل + فيروزي</button><button type="button" data-mt="fajr">الفجر</button>';
  v.insertBefore(d, v.firstChild);
  [].forEach.call(d.querySelectorAll('button[data-mt]'),function(b){ b.addEventListener('click',function(){ mtApply(b.getAttribute('data-mt')); }); });
  mtApply(document.documentElement.getAttribute('data-mt')||'teal');
}
mtBuild(); setTimeout(mtBuild,1500); setInterval(mtBuild,5000);
})();
