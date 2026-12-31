/* بصائر — راديو 548: بناء عناصر الموك (رقم كبير + كارت الحالة + شريط الأزرار) */
(function(){
  function build(){
    var s=document.getElementById('rxs'); if(!s) return;
    var fm=s.querySelector('.rxs-fm'); if(!fm) return;
    if(!fm.querySelector('.rxs-bigfreq')){
      var big=document.createElement('div'); big.className='rxs-bigfreq'; big.textContent='93.6';
      var u=document.createElement('div'); u.className='rxs-fmunit'; u.textContent='FM';
      var rg=document.createElement('div'); rg.className='rxs-range'; rg.textContent='88 – 108';
      var dv=document.createElement('div'); dv.className='rxs-div';
      fm.appendChild(big); fm.appendChild(u); fm.appendChild(rg); fm.appendChild(dv);
    }
    var knobs=s.querySelector('.rxs-knobs');
    if(knobs && !s.querySelector('.rxs-status')){
      var st=document.createElement('div'); st.className='rxs-status';
      var b=document.createElement('b'); b.className='rxs-st-state'; b.textContent='متوقف';
      var sp=document.createElement('span'); sp.className='rxs-st-net'; sp.textContent='الاتصال متوسط · بث إنترنت · 24 ساعة';
      st.appendChild(b); st.appendChild(sp);
      knobs.parentNode.insertBefore(st, knobs.nextSibling);
    }
    if(!s.querySelector('.rxs-actions')){
      var names=[['المفضلة','♥'],['القائمة','☰'],['عشوائي','⤢'],['مشاركة','⤴'],['استمع لاحقًا','⏱']];
      var bar=document.createElement('div'); bar.className='rxs-actions';
      names.forEach(function(p){
        var bt=document.createElement('button'); bt.type='button';
        bt.innerHTML='<span style="font-size:15px">'+p[1]+'</span><span>'+p[0]+'</span>';
        bar.appendChild(bt);
      });
      (s.querySelector('.rxs-sheet')||s).appendChild(bar);
    }
  }
  function sync(){
    var s=document.getElementById('rxs'); if(!s) return;
    var au=document.getElementById('audio');
    var st=s.querySelector('.rxs-st-state');
    if(st && au) st.textContent = au.paused ? 'متوقف' : 'يعمل الآن';
    var ti=s.querySelector('.rxs-title'); if(ti && ti.textContent.trim()!=='الإذاعة') ti.textContent='الإذاعة';
    var sb=document.getElementById('rxsSub'); if(sb && sb.textContent.indexOf('FM')<0) sb.textContent='FM · بث مباشر';
    var chip=document.getElementById('rxsChip'); if(chip && au) chip.textContent = au.paused ? 'متوقف' : 'يعمل الآن';
    if(!s.__hid){
      s.querySelectorAll('*').forEach(function(e){
        var t=(e.textContent||'').trim();
        if(/^d{1,3}%$/.test(t) && e.children.length===0){ var row=e.parentElement; if(row && row!==s) row.style.display='none'; s.__hid=1; }
      });
      s.querySelectorAll('[class*=star],[class*=batt]').forEach(function(e){ e.style.display='none'; });
    }
  }
  var n=0;
  var iv=setInterval(function(){ build(); sync(); if(++n>2400) clearInterval(iv); }, 1000);
  document.addEventListener('DOMContentLoaded', build);
})();
