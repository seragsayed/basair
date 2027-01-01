/* 648: «وضع الأطفال» ياخد أيقونة وشرح زي باقي الكروت + زر «فوق» يتحسب على الحاوية الصح */
(function () {
  function childCard() {
    var cards = document.querySelectorAll('#view-more .m2-card');
    for (var i = 0; i < cards.length; i++) {
      var t = (cards[i].textContent || '').trim();
      if (t.indexOf('وضع الأطفال') === 0 && !cards[i].querySelector('.m2-ic')) {
        var ic = document.createElement('div');
        ic.className = 'm2-ic';
        ic.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3z"/><path d="M9.5 12l1.8 1.8L15 10"/></svg>';
        cards[i].insertBefore(ic, cards[i].firstChild);
        var meta = cards[i].querySelector('.meta') || cards[i];
        if (!cards[i].querySelector('.m2-desc')) {
          var d = document.createElement('div');
          d.className = 'm2-desc';
          d.textContent = 'قفل المحتوى المخصص للأطفال';
          meta.appendChild(d);
        }
      }
    }
  }

  /* 652: المربع الكحلي الفاضي — :empty مش بيمسك لو فيه مسافات، فبنشيله بالكود */
  function killEmptyBar() {
    var bars = document.querySelectorAll('#view-more .m2-bar');
    for (var i = 0; i < bars.length; i++) {
      if (!(bars[i].textContent || '').trim() && bars[i].children.length === 0) bars[i].style.setProperty('display','none','important');
    }
  }
  setInterval(killEmptyBar, 1200);
  document.addEventListener('click', function () { setTimeout(killEmptyBar, 300); }, true);

  var t = null;
  function tick() { clearTimeout(t); t = setTimeout(childCard, 250); }
  document.addEventListener('click', tick, true);
  setInterval(childCard, 1500);

  /* زر «فوق»: يتحسب على حاوية السكرول الفعلية، مش على window بس */
  function scroller() {
    var v = document.querySelector('.view.active');
    if (v) {
      var n = v;
      while (n && n !== document.body) {
        var s = getComputedStyle(n);
        if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 20) return n;
        n = n.parentElement;
      }
    }
    return document.scrollingElement || document.documentElement;
  }
  function upd() {
    var b = document.getElementById('toTop');
    if (!b) return;
    var el = scroller();
    var y = el === document.scrollingElement || el === document.documentElement ? (window.pageYOffset || el.scrollTop) : el.scrollTop;
    if (y >= 400) {
      b.style.setProperty('display', 'flex', 'important');
      b.style.setProperty('opacity', '1', 'important');
      b.classList.remove('tt-off'); b.classList.add('on');
    } else {
      b.style.setProperty('display', 'none', 'important');
      b.classList.add('tt-off'); b.classList.remove('on');
    }
  }
  window.addEventListener('scroll', upd, true);
  window.addEventListener('resize', upd);
  document.addEventListener('click', function () { setTimeout(upd, 400); }, true);
  setInterval(upd, 900);
  setTimeout(upd, 300);
})();
