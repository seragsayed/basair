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
/* ---- سطر رفيق ---- */
function txt(id){ var e=document.getElementById(id); return e?(e.textContent||'').trim():''; }
function rfLine(){
  var now=new Date(), h=now.getHours();
  var nm=txt('homeNextName'), af=txt('homeAfter');
  var cands=[];
  if(nm&&af&&nm!=='—') cands.push('باقي '+af.replace(/^بعد\s*/,'')+' على '+nm);
  var page=0;
  try{ var st=JSON.parse(localStorage.getItem('qr_v2')||'null'); page=st&&st.quran&&Number(st.quran.page)||0; }catch(e){}
  if(page) cands.push('وقفت عند صفحة '+page+' — كمّل من حيث ما سبت');
  if(h>=4&&h<12) cands.push('صباحك أهدأ بصفحة واحدة');
  else if(h>=12&&h<17) cands.push('نص ساعة مع المصحف تكفي');
  else if(h>=17&&h<21) cands.push('قبل ما اليوم يخلص، صفحة صغيرة');
  else cands.push('الليل أهدأ — صفحة واحدة وبس');
  var pick=cands[(now.getDate()+h)%cands.length];
  return pick;
}
function rfDraw(){
  var b=document.querySelector('.brand');
  if(!b||document.getElementById('rfLine')) return;
  var d=document.createElement('div');
  d.id='rfLine'; d.className='rf-line'; d.textContent=rfLine();
  if(b.parentNode) b.parentNode.appendChild(d);
}
/* ---- دايرة اليوم ---- */
function ringMarks(){
  var svg=document.querySelector('#ring') || document.querySelector('.ring svg');
  if(!svg||svg.getAttribute('data-marks')==='1') return;
  var c=svg.querySelector('circle');
  if(!c) return;
  var cx=Number(c.getAttribute('cx')||0), cy=Number(c.getAttribute('cy')||0), r=Number(c.getAttribute('r')||0);
  if(!r) return;
  var t=null;
  try{
    var keys=Object.keys(localStorage).filter(function(k){return k.indexOf('qr_prayer_')===0;});
    if(keys.length) t=JSON.parse(localStorage.getItem(keys[0])).timings;
  }catch(e){}
  if(!t) return;
  var order=['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'];
  var now=new Date(), nowMin=now.getHours()*60+now.getMinutes(), passed=0, nextIdx=-1;
  var mins=[];
  for(var i=0;i<order.length;i++){
    var v=String(t[order[i]]||'');
    var m=v.match(/(\d{1,2}):(\d{2})/);
    mins.push(m?(Number(m[1])*60+Number(m[2])):null);
  }
  for(var j=0;j<mins.length;j++){ if(mins[j]!==null&&mins[j]<=nowMin) passed=j+1; }
  nextIdx=passed<order.length?passed:0;
  var NS='http://www.w3.org/2000/svg';
  for(var k=0;k<mins.length;k++){
    if(mins[k]===null) continue;
    var ang=(mins[k]/1440)*360-90, rad=ang*Math.PI/180;
    var x=cx+r*Math.cos(rad), y=cy+r*Math.sin(rad);
    var dot=document.createElementNS(NS,'circle');
    dot.setAttribute('cx',x.toFixed(2)); dot.setAttribute('cy',y.toFixed(2));
    dot.setAttribute('r', k===nextIdx?'3.2':'2.2');
    dot.setAttribute('class','rf-dot'+(k<passed?' done':'')+(k===nextIdx?' next':''));
    dot.setAttribute('fill', k<passed?'var(--mt-acc,#2FA39B)':(k===nextIdx?'#ffffff':'rgba(255,255,255,.35)'));
    if(k===nextIdx){ dot.setAttribute('stroke','var(--mt-acc,#2FA39B)'); dot.setAttribute('stroke-width','1.6'); }
    svg.appendChild(dot);
  }
  svg.setAttribute('data-marks','1');
}
function all(){ mtBuild(); rfDraw(); ringMarks(); }
all(); setTimeout(all,1200); setTimeout(all,3000); setInterval(all,5000);
})();
