/* ==== vf.js ==== */
/* ============================================================================
   vf.js — طبقة الوفاء البصري (branch: visual-fidelity)
   ١) محاذاة الأسطر: الصفحة بتاخد نسبة المصحف المطبوع (١.٦٢)، وحجم الخط بيتظبط
      على أكبر سطر بالظبط، وكل سطر بيتمدّد letter-spacing بالمليمتر عشان يملأ
      الحدين — زي صفحة المصحف المطبوعة.
   ٢) الفراغ اللي تحت رقم الصفحة بيتقفل (vf.css) + الصفحة بتاخد الارتفاع المتاح.
   ٣) إطار وزخرفة بمقاسات صفحة تنزيل، مرسومين من الصفر (مفيش أي أرت محمي الحقوق).
   ٤) قايمة القراء الكبيرة بالبحث بالاسم.
   متلمسش كود التقليب التفاعلي ولا أي دالة من app.js — بس بنلفّ حول sizePage/fitPage.
   ============================================================================ */
(function () {
  'use strict';

  var RATIO = 1.62;                 /* ارتفاع صفحة المصحف ÷ عرضها */
  var GOLD = '#c2ad78';
  var GOLD2 = '#e3d3a6';
  var TEAL = '#0e797f';
  var INK = '#0b3f42';

  function $(id) { return document.getElementById(id); }
  function px(n) { return (Math.round(n * 100) / 100) + 'px'; }
  function natW(el) {
    var r = document.createRange();
    r.selectNodeContents(el);
    var b = r.getBoundingClientRect();
    return b.width;
  }

  /* عرض السطر الحقيقي: بنخلي الصندوق max-content لحظة القياس، فالحشو اللي جوه
     عناصر الأرقام بيتحسب — Range كان بيقصّ حشو أول/آخر عنصر وده اللي كان
     بيخلي السطر يطلع ٢–٣px أوسع من الصفحة ووردة الرقم تتقص. */
  function lineW(el) {
    var ow = el.style.width;
    el.style.width = 'max-content';
    var w = el.getBoundingClientRect().width;
    el.style.width = ow;
    return w;
  }

  /* ---------- ١) محاذاة وتوزيع صفحة المصحف ---------- */

  function pageParts() {
    var host = $('qtext');
    if (!host) return null;
    var pg = host.querySelector('.mpage.mlines.qcf');
    if (!pg) return null;
    return { host: host, pg: pg };
  }

  /* زخرفة الزاوية: معيّن صغير + نقطتين، مرسومة بالمسارات */
  function cornerMark(x, y, sx, sy, s) {
    var p = '';
    p += '<path d="M' + x + ' ' + (y + sy * s) + ' l' + (sx * s) + ' ' + (-sy * s) + ' l' + (sx * s) + ' ' + (sy * s) + ' l' + (-sx * s) + ' ' + (sy * s) + ' z" fill="' + GOLD2 + '" stroke="' + GOLD + '" stroke-width=".9"/>';
    p += '<circle cx="' + (x + sx * s * 1.9) + '" cy="' + y + '" r="' + (s * 0.22) + '" fill="' + GOLD + '"/>';
    p += '<circle cx="' + x + '" cy="' + (y + sy * s * 1.9) + '" r="' + (s * 0.22) + '" fill="' + GOLD + '"/>';
    return p;
  }

  function frameSVG(W, H, padX, bandY) {
    /* مفيش برواز: صفحة تنزيل نضيفة على خلفية الورق — بس خط رفيع جدًا تحت الترويسة */
    if (!bandY) return '';
    var inset = Math.max(6, Math.round(W * 0.03));
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M' + inset + ' ' + bandY + ' H' + (W - inset) + '" stroke="' + GOLD + '" stroke-opacity=".28" stroke-width=".6"/></svg>';
  }

  /* وردة: دايرة + ٨ أوراق، مرسومة بالمسارات */
  function rosette(cx, cy, r) {
    var p = '<g fill="#fbf7ee" stroke="' + GOLD + '" stroke-width=".85">';
    p += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>';
    for (var i = 0; i < 8; i++) {
      var a = (Math.PI * 2 / 8) * i;
      var px2 = cx + Math.cos(a) * r * 0.62, py2 = cy + Math.sin(a) * r * 0.62;
      p += '<circle cx="' + px2.toFixed(2) + '" cy="' + py2.toFixed(2) + '" r="' + (r * 0.22).toFixed(2) + '" fill="' + GOLD2 + '" stroke="none"/>';
    }
    p += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.28).toFixed(2) + '" fill="' + GOLD + '" stroke="none"/></g>';
    return p;
  }

  function diamond(cx, cy, r) {
    return '<path d="M' + cx + ' ' + (cy - r) + ' L' + (cx + r) + ' ' + cy + ' L' + cx + ' ' + (cy + r) + ' L' + (cx - r) + ' ' + cy + ' Z" fill="#fbf7ee" stroke="' + GOLD + '" stroke-width=".85"/>';
  }

  function corner(x, y, sx, sy, s) {
    var p = '';
    /* مربع الزاوية */
    p += '<path d="M' + x + ' ' + y + ' h' + (sx * s * 1.7) + ' v' + (sy * s * 1.7) + ' h' + (-sx * s * 1.7) + ' z" fill="#fbf7ee" stroke="' + GOLD + '" stroke-width=".9"/>';
    /* وردة صغيرة جوّاه */
    p += rosette(x + sx * s * 0.85, y + sy * s * 0.85, s * 0.5);
    /* خط رفيع مكمّل على الضلعين */
    p += '<path d="M' + (x + sx * s * 2.4) + ' ' + y + ' h' + (sx * s * 2.2) + '" stroke="' + GOLD2 + '" stroke-width=".8"/>';
    p += '<path d="M' + x + ' ' + (y + sy * s * 2.4) + ' v' + (sy * s * 2.2) + '" stroke="' + GOLD2 + '" stroke-width=".8"/>';
    return p;
  }

  function ensureFrame(pg) {
    var f = pg.querySelector('.vf-frame');
    if (!f) {
      f = document.createElement('div');
      f.className = 'vf-frame';
      pg.appendChild(f);
    }
    return f;
  }

  function moveHead(pg, host) {
    var h = host.querySelector('.mhead') || pg.querySelector('.mhead');
    if (!h) return null;
    if (h.parentNode !== pg) pg.insertBefore(h, pg.firstChild);
    return h;
  }

  function fit() {
    var o = pageParts();
    if (!o) return;
    var host = o.host, pg = o.pg;
    if (!pg.getClientRects().length) return;          /* مخفية */
    if (pg.getAttribute('data-vf') === '1') return;    /* بنشتغل خلاص */
    pg.setAttribute('data-vf', '1');
    try {
      var bar = document.querySelector('.qbar.fixedbar');
      var mini = document.querySelector('.mini.show');
      var rail = window.matchMedia('(orientation:landscape) and (max-height:620px)').matches;
      var limit = rail ? (window.innerHeight - 6) : window.innerHeight;
      /* أقرب شريط سفلي (المشغّل الصغير أو شريط الأدوات) هو حد الصفحة — عشان رقم الصفحة ميتغطاش */
      [bar, mini].forEach(function (el) {
        if (!el) return;
        var r = el.getBoundingClientRect();
        if (r.height > 4 && r.top > 60 && r.top < limit) limit = r.top;
      });
      var hostTop = host.getBoundingClientRect().top;
      var avail = limit - hostTop - (rail ? 26 : 40);   /* ٤٠ = رقم الصفحة + هامشه */
      if (avail < 240) avail = 240;
      var availW = host.clientWidth || 340;
      var W = Math.min(availW, Math.floor(avail / RATIO));
      if (W < 180) W = 180;
      var H = Math.round(W * RATIO);

      var padX = Math.max(8, Math.round(W * 0.048));
      var padT = Math.max(5, Math.round(H * 0.016));
      var bandH = Math.max(20, Math.round(H * 0.052));
      var padB = Math.max(6, Math.round(H * 0.024));

      pg.style.width = W + 'px';
      pg.style.height = H + 'px';
      pg.style.setProperty('--vf-pt', px(padT + bandH));
      pg.style.setProperty('--vf-px', px(padX));
      pg.style.setProperty('--vf-pb', px(padB));
      pg.style.padding = px(padT + bandH) + ' ' + px(padX) + ' ' + px(padB);
      pg.style.marginLeft = 'auto';
      pg.style.marginRight = 'auto';

      var cw = W - padX * 2;
      var ch = H - (padT + bandH) - padB;
      /* هامش تنفّس جوه السطر: وردة رقم الآية مرسومة أوسع من صندوقها،
         فبنحجز ٤px على كل طرف عشان الوردة متتقصّش على حد الصفحة */
      var LPAD = 4, lw = cw - LPAD * 2;
      var lines0 = pg.querySelectorAll('.mline').length || 15;
      var rows = Math.min(15, Math.max(1, lines0));
      var pitch = ch / 15;                              /* إيقاع السطر الأساسي */
      if (rows < 15) pitch = Math.min(ch / rows, pitch * 2);   /* صفحة قصيرة: السطور تتوزّع على الصفحة */
      pg.style.gridTemplateRows = 'repeat(' + rows + ',' + px(pitch) + ')';
      pg.style.setProperty('--mpitch', px(pitch));
      pg.style.alignContent = 'start';

      /* حجم الخط: أكبر سطر يملأ عرض الصفحة بالظبط */
      var lines = [].slice.call(pg.querySelectorAll('.mline'));
      lines.forEach(function (l) {
        l.style.letterSpacing = '0px'; l.style.wordSpacing = '0px';
        l.style.boxSizing = 'border-box';
        if (l.classList.contains('hdr') || l.classList.contains('band')) {
          l.style.paddingLeft = '0px'; l.style.paddingRight = '0px';
        } else {
          l.style.paddingLeft = px(LPAD); l.style.paddingRight = px(LPAD);
        }
      });
      void pg.offsetWidth;
      host.style.setProperty('--qsize', '24px');
      void pg.offsetWidth;
      var maxNat = 0;
      lines.forEach(function (l) {
        if (l.classList.contains('hdr') || l.classList.contains('band')) return;
        var w = lineW(l);
        if (w > maxNat) maxNat = w;
      });
      var vfFs = 24;
      if (maxNat > 0) {
        vfFs = 24 * (cw - 2) / maxNat;   /* ٢px أمان: أوسع سطر ميتعدّاش عرض الصفحة */
        var byPitch = pitch * 0.96 / 1.35;             /* ارتفاع السطر جوّه خانته */
        if (vfFs > byPitch) vfFs = byPitch;
        vfFs = Math.floor(vfFs * 4) / 4;
        if (vfFs < 9) vfFs = 9;
        host.style.setProperty('--qsize', vfFs + 'px');
      }

      /* تبرير كل سطر: بنقيس ونعدّل لحد ما السطر يلمس الحدين.
         ls بيوصل لسالب بحد أقصى -0.4px عشان السطر اللي عرضه الطبيعي
         أكبر من الصندوق بشويّة يدخل بدل ما يتجاوز. */
      function vfJustify() {
        lines.forEach(function (l) {
          if (l.classList.contains('hdr') || l.classList.contains('band')) {
            l.style.letterSpacing = '';
            l.style.wordSpacing = '';
            return;
          }
          var n = (l.textContent || '').length;
          l.style.letterSpacing = '0px';
          l.style.wordSpacing = '0px';
          void l.offsetWidth;
          if (n < 2) return;
          var ls = 0, LSMAX = 2.6, LSMIN = -0.4;
          for (var k = 0; k < 8; k++) {
            var w = lineW(l), d = (cw - 1) - w;
            if (Math.abs(d) < 0.4) break;
            ls = Math.max(LSMIN, Math.min(LSMAX, ls + d / n));
            l.style.letterSpacing = ls.toFixed(3) + 'px';
            void l.offsetWidth;
            if (ls === LSMIN || ls === LSMAX) break;
          }
        });
      }
      function vfOver() {
        for (var i = 0; i < lines.length; i++) {
          var l = lines[i];
          if (l.classList.contains('hdr') || l.classList.contains('band')) continue;
          if (l.scrollWidth > l.clientWidth + 1) return true;
        }
        return false;
      }
      vfJustify();
      /* لو لسه فيه سطر مش داخل: ننزّل مقاس الخط ربع درجة للصفحة دي بس */
      var vfGuard = 0;
      while (vfOver() && vfFs > 9 && vfGuard < 12) {
        vfFs = Math.max(9, Math.round((vfFs - 0.25) * 4) / 4);
        host.style.setProperty('--qsize', vfFs + 'px');
        void pg.offsetWidth;
        vfJustify();
        vfGuard++;
      }

      /* الإطار + الترويسة */
      var f = ensureFrame(pg);
      f.innerHTML = frameSVG(W, H, padX, padT + bandH);
      var h = moveHead(pg, host);
      if (h) {
        h.style.position = 'absolute';
        h.style.left = px(padX);
        h.style.right = px(padX);
        h.style.top = px(padT);
        h.style.height = px(bandH);
        h.style.width = 'auto';
      }
      fixPageNo(pg);
      fixSub(pg);
    } finally {
      pg.removeAttribute('data-vf');
    }
  }

  /* عدد الآيات اللي على الصفحة فعلاً: بنعدّ مفاتيح الآيات المرسومة نفسها،
     مش معادلة على بيانات السورة. */
  function ayahCount(pg) {
    var seen = {}, n = 0, els = pg.querySelectorAll('[data-ayah]');
    for (var i = 0; i < els.length; i++) {
      var k = els[i].getAttribute('data-ayah');
      if (k && k.indexOf(':') > 0 && !seen[k]) { seen[k] = 1; n++; }
    }
    return n;
  }
  function toAr(s) {
    return String(s == null ? '' : s).replace(/[0-9]/g, function (d) { return '0123456789'[d]; });
  }
  /* رقم الصفحة اللي جوه الصفحة عربي زي المطبوع — بره الصفحة (سطر البطاقة) لاتيني */
  function fixPageNo(pg) {
    /* رقم الصفحة شقيق للـ.mpage جوه #qtext — مش جوّاه */
    var pn = (pg.parentNode && pg.parentNode.querySelector('.mpageno')) || pg.querySelector('.mpageno');
    if (!pn) return;
    var ar = toAr(pn.textContent.trim());
    if (ar && pn.textContent !== ar) pn.textContent = ar;
  }
  function fixSub(pg) {
    var sub = $('readerSub');
    if (!sub) return;
    var m = /(\d+)/.exec(sub.textContent || '');
    if (!m) return;
    var c = ayahCount(pg);
    var tail = '';
    if (c === 1) tail = ' · آية واحدة';
    else if (c === 2) tail = ' · آيتان';
    else if (c >= 3 && c <= 10) tail = ' · ' + c + ' آيات';
    else if (c > 10) tail = ' · ' + c + ' آية';
    var want = 'صفحة ' + m[1] + tail;
    if (sub.textContent !== want) sub.textContent = want;
  }

  /* ---------- لفّ دوال app.js عشان التخطيط بتاعنا يشتغل بعدها ---------- */

  function wrap(name) {
    var fn = window[name];
    if (typeof fn !== 'function' || fn.__vf) return;
    var w = function () {
      var r = fn.apply(this, arguments);
      try { fit(); } catch (e) { }
      return r;
    };
    w.__vf = 1;
    window[name] = w;
  }

  /* شبكة أمان: الصفحة ممكن تترسم في لحظة تكون فيها الحاوية لسه مش مقاسة،
     فبنعيد الضبط لحد ما تاخد مقاساتها (من غير ما نلمس أي حاجة في app.js). */
  function ensure() {
    var o = pageParts();
    if (!o) return;
    if (!o.pg.style.getPropertyValue('--vf-pt')) { fit(); return; }
    fixPageNo(o.pg);
    fixSub(o.pg);
  }

  function boot() {
    wrap('sizePage');
    wrap('fitPage');
    fit();
    watchSub();
    ensure();
    setInterval(ensure, 400);
    var host = $('qtext');
    if (host && window.MutationObserver) {
      var t = 0;
      new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(function () { fit(); fixSubSafe(); }, 120);
      }).observe(host, { childList: true, subtree: false });
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { fit(); });
    }
    [60, 250, 600, 1200, 2400].forEach(function (t) { setTimeout(fit, t); });
  }

  function fixSubSafe() {
    var o = pageParts();
    if (o) { fixPageNo(o.pg); fixSub(o.pg); }
  }
  function watchSub() {
    var sub = $('readerSub');
    if (!sub || sub.__vfw) return;
    sub.__vfw = 1;
    var o = pageParts();
    if (!o) return;
    var pg = o.pg;
    var sync = function () { fixPageNo(pg); fixSub(pg); };
    if (window.MutationObserver) new MutationObserver(sync).observe(sub, { childList: true, characterData: true, subtree: true });
    setInterval(sync, 1500);
  }

  window.addEventListener('resize', function () { setTimeout(fit, 120); });
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener('loadingdone', function () {
      [80, 260, 700].forEach(function (t) { setTimeout(function () { fit(); }, t); });
    });
  }
  window.addEventListener('orientationchange', function () { setTimeout(fit, 300); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* صفحة جديدة = إعادة تخطيط */
  var mo = new MutationObserver(function () {
    clearTimeout(mo._t);
    mo._t = setTimeout(fit, 30);
  });
  function watch() {
    var host = $('qtext');
    if (host) mo.observe(host, { childList: true, subtree: false });
  }
  setTimeout(watch, 400);

  /* ---------- ٤) قايمة القراء الكبيرة بالبحث ---------- */

  var MORE = [
    { id: 'ar.hudhaify', name: 'علي الحذيفي' },
    { id: 'ar.muhammadayyoub', name: 'محمد أيوب' },
    { id: 'ar.shaatree', name: 'أبو بكر الشاطري' },
    { id: 'ar.ahmedajamy', name: 'أحمد بن علي العجمي' },
    { id: 'ar.husarymujawwad', name: 'الحصري (مجوّد)' }
  ];

  /* قايمة العرض: الستة الأساسيين + الزيادة (كلها ١٢٨kbps عشان الصوت يشتغل) */
  var BASE = [
    { id: 'ar.alafasy', name: 'مشاري العفاسي' },
    { id: 'ar.husary', name: 'محمود خليل الحصري' },
    { id: 'ar.minshawi', name: 'محمد صديق المنشاوي' },
    { id: 'ar.mahermuaiqly', name: 'ماهر المعيقلي' },
    { id: 'ar.abdulbasitmurattal', name: 'عبد الباسط عبد الصمد' },
    { id: 'ar.abdurrahmaansudais', name: 'عبد الرحمن السديس' }
  ];

  function addReciters() {
    var sel = $('reciterSel');
    if (!sel || sel.getAttribute('data-vf') === '1') return;
    sel.setAttribute('data-vf', '1');
    var list = ALL();
    MORE.forEach(function (r) {
      var known = list.some(function (x) { return x.id === r.id; });
      if (!known) list.push(r);
      if (!sel.querySelector('option[value="' + r.id + '"]')) {
        var o = document.createElement('option');
        o.value = r.id;
        o.textContent = r.name;
        sel.appendChild(o);
      }
    });
    window.RECITERS = list;
  }

  function ALL() { return BASE.concat(MORE); }

  function reciterName(id) {
    var list = ALL();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].name;
    return 'القارئ';
  }

  function buildPicker() {
    var sel = $('reciterSel');
    if (!sel || $('vfRecBtn')) return;
    addReciters();

    var btn = document.createElement('button');
    btn.id = 'vfRecBtn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'قائمة القراء');
    btn.innerHTML = '<span class="nm"></span><span class="cv">▾</span>';
    sel.parentNode.insertBefore(btn, sel.nextSibling);
    sel.classList.add('vf-hidden');

    var sheet = document.createElement('div');
    sheet.className = 'vf-sheet';
    sheet.innerHTML = '<div class="bd"></div><div class="pn">' +
      '<div class="hd"><b>القُرّاء</b><button type="button" data-x="1">إغلاق</button></div>' +
      '<div class="sr"><input type="search" placeholder="ابحث باسم القارئ…" aria-label="بحث باسم القارئ"></div>' +
      '<div class="ls"></div></div>';
    document.body.appendChild(sheet);

    var input = sheet.querySelector('input');
    var listEl = sheet.querySelector('.ls');

    function label() {
      btn.querySelector('.nm').textContent = reciterName(sel.value);
    }

    function paint() {
      var q = (input.value || '').trim();
      var list = ALL();
      var rows = list.filter(function (r) {
        if (!q) return true;
        return norm(r.name).indexOf(norm(q)) > -1;
      });
      listEl.innerHTML = '';
      if (!rows.length) {
        listEl.innerHTML = '<div class="empty">لا يوجد قارئ بهذا الاسم</div>';
        return;
      }
      rows.forEach(function (r) {
        var it = document.createElement('div');
        it.className = 'it' + (r.id === sel.value ? ' on' : '');
        it.setAttribute('role', 'button');
        it.innerHTML = '<span>' + r.name + '</span><span class="br"><span class="tick">✓</span></span>';
        it.addEventListener('click', function () {
          sel.value = r.id;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
          label();
          close();
        });
        listEl.appendChild(it);
      });
    }

    function norm(s) {
      return String(s || '')
        .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
        .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function open() {
      sheet.classList.add('on');
      input.value = '';
      paint();
      setTimeout(function () { try { input.focus(); } catch (e) { } }, 60);
    }
    function close() { sheet.classList.remove('on'); }

    btn.addEventListener('click', open);
    sheet.querySelector('[data-x]').addEventListener('click', close);
    sheet.querySelector('.bd').addEventListener('click', close);
    input.addEventListener('input', paint);
    sel.addEventListener('change', label);
    label();
  }


  /* ---------- ١٦) وضع السيارة ---------- */

  var CAR = null;

  /* v254: وضع السيارة لازم يشتغل على اللي شغّال فعلاً — تلاوة/قصة/إذاعة (ax) أو المصحف */
  function carAxPlaying() {
    try { return !!(window.AX && window.AX.audio && !window.AX.audio.paused); } catch (e) { return false; }
  }
  function carAxItem() {
    try { var st = window.AX && window.AX.state && window.AX.state(); return !!(st && st.now); } catch (e) { return false; }
  }
  function carState() {
    if (carAxPlaying()) return true;
    var p = $('qPauseIcon');
    return !!(p && getComputedStyle(p).display !== 'none');
  }

  function isDash(s) { s = String(s || '').trim(); return !s || s === '—' || s === '-' || s === '–'; }

  function carRefresh() {
    if (!CAR || !CAR.classList.contains('on')) return;
    var t = $('readerTitle'), sub = $('readerSub');
    var t1 = t ? t.textContent : '', s1 = sub ? sub.textContent : '';
    if (carAxItem()) {
      try {
        var n = window.AX.state().now, mt = $('axMiniTitle'), ms = $('axMiniSub');
        if (mt && mt.textContent.trim()) t1 = mt.textContent.trim();
        if (ms && ms.textContent.trim()) s1 = ms.textContent.trim();
      } catch (e) {}
    }
    /* العنوان ما يطلعش شرطة: لو المصحف لسه ما رسمش صفحة بناخد اسم اللي شغال، وإلا «المصحف» */
    if (isDash(t1)) {
      var alt = $('miniName') || $('homeNowName') || $('qName');
      t1 = (alt && !isDash(alt.textContent)) ? alt.textContent.trim() : 'المصحف';
    }
    if (isDash(s1)) s1 = '';
    CAR.querySelector('.t1').textContent = t1;
    CAR.querySelector('.t2').textContent = s1;
    var playing = carState();
    CAR.querySelector('.play svg').innerHTML = playing
      ? '<path d="M7 5h3.2v14H7zM13.8 5H17v14h-3.2z"/>'
      : '<path d="M8 5.14v13.72c0 .8.87 1.3 1.56.9l11-6.86a1.05 1.05 0 0 0 0-1.8l-11-6.86A1.05 1.05 0 0 0 8 5.14z"/>';
    var v = $('vol');
    CAR.querySelector('.lvl').textContent = v ? String(Math.round(v.value)) : '—';
  }

  function buildCar() {
    if ($('vfCar')) return;
    var rb = document.querySelector('.readerbar');
    if (!rb) return;

    var btn = document.createElement('button');
    btn.id = 'vfCarBtn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'وضع السيارة');
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11h1a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-1a2 2 0 0 1-4 0H9a2 2 0 0 1-4 0H4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h1zm2.2 0h9.6l-1-3H8.2l-1 3z"/></svg>';
    var share = $('shareAyah');
    if (share) rb.insertBefore(btn, share); else rb.appendChild(btn);

    var el = document.createElement('div');
    el.className = 'vf-car';
    el.id = 'vfCar';
    el.innerHTML =
      '<div class="ct"><div><b class="t1">—</b><span class="t2"></span></div>' +
      '<button class="cx" type="button" data-a="exit">خروج</button></div>' +
      '<div class="cm">' +
      '<button class="cb" type="button" data-a="prev" aria-label="السابق"><svg viewBox="0 0 24 24"><path d="M17 5v14L8 12l9-7zM6 5h2.4v14H6z"/></svg></button>' +
      '<button class="cb play" type="button" data-a="play" aria-label="تشغيل"><svg viewBox="0 0 24 24"></svg></button>' +
      '<button class="cb" type="button" data-a="next" aria-label="التالي"><svg viewBox="0 0 24 24"><path d="M7 5v14l9-7-9-7zM15.6 5H18v14h-2.4z"/></svg></button>' +
      '</div>' +
      '<div class="cv"><button type="button" data-a="vdown" aria-label="صوت أقل">−</button>' +
      '<span class="lvl">—</span><span class="lb">الصوت</span>' +
      '<button type="button" data-a="vup" aria-label="صوت أعلى">+</button></div>';
    document.body.appendChild(el);
    CAR = el;

    function vol(d) {
      var v = $('vol');
      if (!v) return;
      var n = Math.max(0, Math.min(100, (Number(v.value) || 0) + d));
      v.value = n;
      v.dispatchEvent(new Event('input', { bubbles: true }));
      v.dispatchEvent(new Event('change', { bubbles: true }));
      carRefresh();
    }

    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-a]');
      if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'exit') { closeCar(); return; }
      if (a === 'prev') { var p = carAxItem() ? $('axPrevBtn') : $('qPrev'); if (p) p.click(); }
      if (a === 'next') { var n = carAxItem() ? $('axNextBtn') : $('qNext'); if (n) n.click(); }
      if (a === 'play') { var q = carAxItem() ? $('axPlayBtn') : $('qPlayBtn'); if (q) q.click(); }
      if (a === 'vup') vol(10);
      if (a === 'vdown') vol(-10);
      setTimeout(carRefresh, 350);
    });

    btn.addEventListener('click', openCar);
    /* v254: مدخل تاني لوضع السيارة من كارت المشغّل (تلاوة/قصة/إذاعة) مش بس من المصحف */
    (function carBtn2(tries) {
      var nctl = document.querySelector('#axMini .ax-mctl') || document.querySelector('#axMini') || document.querySelector('.ax-nctl');
      if (nctl) {
        if (!$('vfCarBtn2')) {
          var b2 = btn.cloneNode(true);
          b2.id = 'vfCarBtn2';
          b2.className = 'ax-mb vf-car2';
          b2.style.cssText = 'width:34px;height:34px;border-radius:50%;border:1px solid var(--line);background:none;color:var(--muted);display:grid;place-items:center;padding:0';
          b2.querySelector('svg').style.width = '15px';
          b2.querySelector('svg').style.height = '15px';
          b2.addEventListener('click', openCar);
          nctl.appendChild(b2);
        }
        return;
      }
      if (tries > 0) setTimeout(function () { carBtn2(tries - 1); }, 800);
    })(8);
    setInterval(carRefresh, 1500);
  }

  function openCar() {
    if (!CAR) return;
    document.body.classList.add('vf-car-on');
    CAR.classList.add('on');
    carRefresh();
  }
  function closeCar() {
    if (!CAR) return;
    document.body.classList.remove('vf-car-on');
    CAR.classList.remove('on');
  }

  /* v256: المصحف في الوضع الأفقي — الصفحة كانت بتفضل عمود ضيق ٣٠٨px في نص الشاشة.
     بنكبّرها على قد المساحة المتاحة (عرض/طول) من غير ما نلمس تنسيق الصفحة نفسه. */
  (function mushafLandscape(){
    var lastK = 0;
    function fit(){
      var host = document.getElementById('qtext');
      if(!host) return;
      var pg = host.querySelector('.mpage.mlines');
      if(!pg){ return; }
      var land = window.innerWidth > window.innerHeight;
      if(!land || window.innerWidth < 820){
        if(lastK){ pg.style.transform = ''; pg.style.marginBottom = ''; lastK = 0; }
        return;
      }
      var pw = pg.offsetWidth || 308, ph = pg.offsetHeight || 574;
      if(pw < 60 || ph < 60) return;
      var availW = Math.min(window.innerWidth - 48, 940);
      var availH = Math.max(260, window.innerHeight - 180);
      var k = Math.min(availW / pw, availH / ph, 2.2);
      if(!(k > 1.02)){ if(lastK){ pg.style.transform = ''; pg.style.marginBottom = ''; lastK = 0; } return; }
      if(Math.abs(k - lastK) < 0.02) return;
      lastK = k;
      pg.style.transformOrigin = 'top center';
      pg.style.transform = 'scale(' + k.toFixed(3) + ')';
      pg.style.marginBottom = Math.round(ph * (k - 1)) + 'px';
    }
    setInterval(fit, 1200);
    window.addEventListener('resize', fit);
    document.addEventListener('click', function(){ setTimeout(fit, 400); }, true);
  })();

  (function tryBuild(n) {
    var rb = document.querySelector('.readerbar');
    if (rb) { buildCar(); return; }
    if (n > 0) setTimeout(function () { tryBuild(n - 1); }, 1200);
  })(12);


  /* ================= مسار ٤: ثيمات · خطوط · إحصائيات · خلفيات ================= */

  var VFK = 'vf_prefs_v1';
  function prefs() { try { return JSON.parse(localStorage.getItem(VFK) || '{}') || {}; } catch (e) { return {}; } }
  function setPref(k, v) { var p = prefs(); p[k] = v; try { localStorage.setItem(VFK, JSON.stringify(p)); } catch (e) { } }

  var TINTS = [
    { id: 'ramadan', name: 'رمضان', base: 'navy', dark: 1, sw: 'linear-gradient(135deg,#221741 55%,#e9c96b 55%)' },
    { id: 'night', name: 'ليل', base: 'navy', dark: 1, sw: 'linear-gradient(135deg,#04060b 55%,#9fb4c7 55%)' },
    { id: 'day', name: 'نهاري', base: 'teal', dark: 0, sw: 'linear-gradient(135deg,#fbf7ee 55%,#0e797f 55%)' }
  ];

  function applyTint(id) {
    var t = null;
    for (var i = 0; i < TINTS.length; i++) if (TINTS[i].id === id) t = TINTS[i];
    if (!t) { document.documentElement.removeAttribute('data-vf-tint'); setPref('tint', ''); paintTintRow(); return; }
    document.documentElement.setAttribute('data-theme', t.base);
    if (t.dark) document.documentElement.setAttribute('data-dark', '');
    else document.documentElement.removeAttribute('data-dark');
    document.documentElement.setAttribute('data-vf-tint', t.id);
    setPref('tint', t.id);
    paintTintRow();
  }

  function paintTintRow() {
    var row = $('vfTintRow');
    if (!row) return;
    var cur = document.documentElement.getAttribute('data-vf-tint') || '';
    [].slice.call(row.querySelectorAll('button')).forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-t') === cur);
    });
  }

  function applyFont(id) {
    if (id === 'uthmani') document.documentElement.removeAttribute('data-vf-font');
    else document.documentElement.setAttribute('data-vf-font', id);
    setPref('font', id);
    paintFontRow();
  }
  function paintFontRow() {
    var row = $('vfFontRow');
    if (!row) return;
    var cur = document.documentElement.getAttribute('data-vf-font') || 'uthmani';
    [].slice.call(row.querySelectorAll('button')).forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-f') === cur);
    });
  }

  function applyBg(on) {
    if (on) document.documentElement.setAttribute('data-vf-bg', 'on');
    else document.documentElement.removeAttribute('data-vf-bg');
    setPref('bg', on ? 'on' : 'off');
    paintBgRow();
  }
  function paintBgRow() {
    var row = $('vfBgRow');
    if (!row) return;
    var on = document.documentElement.getAttribute('data-vf-bg') === 'on';
    [].slice.call(row.querySelectorAll('button')).forEach(function (b) {
      b.classList.toggle('on', (b.getAttribute('data-b') === 'on') === on);
    });
  }

  function dayKey(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function daysMap() {
    try { var s = JSON.parse(localStorage.getItem('qr_v2') || '{}'); return (s.stats && s.stats.days) || {}; } catch (e) { return {}; }
  }
  function totals(d) {
    var pages = 0, ayahs = 0, days = 0;
    for (var k in d) {
      var v = d[k] || {}, p = (v.pages || []).length, a = v.ayahs || 0;
      pages += p; ayahs += a; if (p || a) days++;
    }
    return { pages: pages, ayahs: ayahs, days: days };
  }
  function streak(d) {
    var t = new Date(), n = 0;
    function used(dt) { var v = d[dayKey(dt)]; return !!(v && (((v.pages || []).length) || (v.ayahs || 0))); }
    if (!used(t)) t.setDate(t.getDate() - 1);
    for (var i = 0; i < 400; i++) { if (!used(t)) break; n++; t.setDate(t.getDate() - 1); }
    return n;
  }

  var ARD = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function ar(n) { return String(n).replace(/\d/g, function (x) { return ARD[+x]; }); }

  var statsRange = 7;

  function paintStats() {
    var chart = $('vfChart');
    if (!chart) return;
    var d = daysMap(), now = new Date(), arr = [];
    for (var i = statsRange - 1; i >= 0; i--) {
      var dt = new Date(now); dt.setDate(dt.getDate() - i);
      var v = d[dayKey(dt)] || {};
      arr.push({ n: (v.pages || []).length, a: v.ayahs || 0, dt: dt });
    }
    var max = 1;
    arr.forEach(function (x) { if (x.n > max) max = x.n; });
    var W = ['أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'];
    var html = '';
    arr.forEach(function (x, i) {
      var h = Math.max(4, Math.round((x.n / max) * 66));
      var today = i === arr.length - 1;
      var lb = statsRange <= 7 ? W[x.dt.getDay()] : (x.dt.getDate() % 5 === 0 || i === arr.length - 1 ? ar(x.dt.getDate()) : '');
      html += '<div class="b' + (today ? ' today' : '') + '"><div class="bar" style="height:' + h + 'px" title="' + ar(x.n) + ' صفحة"></div><div class="lb">' + lb + '</div></div>';
    });
    chart.innerHTML = html;

    
  }

  function buildDesign() {
    var themeRow = $('themeRow');
    if (themeRow && !$('vfTintCard')) {
      var card = themeRow.closest('.card');
      var box = document.createElement('div');
      box.className = 'card';
      box.id = 'vfTintCard';
      box.innerHTML = '<div class="shead"><div class="stitle">سمات إضافية</div><div class="smeta">رمضان · ليل · نهاري</div></div>' +
        '<div class="vf-row" id="vfTintRow"></div>' +
        '<div class="vf-note">هذه السمات تغيّر ألوان التطبيق كله. أما صفحة المصحف نفسها فتبقى بلون الورق المطبوع لأجل القراءة.</div>';
      card.parentNode.insertBefore(box, card.nextSibling);
      var row = box.querySelector('#vfTintRow');
      var off = document.createElement('button');
      off.type = 'button'; off.setAttribute('data-t', ''); off.textContent = 'افتراضي';
      off.addEventListener('click', function () { applyTint(''); });
      row.appendChild(off);
      TINTS.forEach(function (t) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-t', t.id);
        b.innerHTML = '<i class="sw" style="background:' + t.sw + '"></i>' + t.name;
        b.addEventListener('click', function () { applyTint(t.id); });
        row.appendChild(b);
      });

      var fbox = document.createElement('div');
      fbox.className = 'card';
      fbox.innerHTML = '<div class="shead"><div class="stitle">خط المصحف</div><div class="smeta" id="vfFontName">عثماني</div></div>' +
        '<div class="vf-row" id="vfFontRow"></div>' +
        '<div class="vf-note">«عثماني» هو خط صفحة المصحف المطبوعة (الحروف مرسومة صفحة صفحة). «أميري» و«نيروز» يغيّرون خط الترويسة والتفسير والأذكار والنصوص — صفحة المصحف نفسها تبقى بالخط العثماني لأن حروفها مرسومة لا مكتوبة.</div>';
      box.parentNode.insertBefore(fbox, box.nextSibling);
      var frow = fbox.querySelector('#vfFontRow');
      [['uthmani', 'عثماني'], ['amiri', 'أميري'], ['nirooz', 'نيروز']].forEach(function (f) {
        var b = document.createElement('button');
        b.type = 'button'; b.setAttribute('data-f', f[0]); b.textContent = f[1];
        b.addEventListener('click', function () {
          applyFont(f[0]);
          var nm = $('vfFontName'); if (nm) nm.textContent = f[1];
        });
        frow.appendChild(b);
      });

      var bbox = document.createElement('div');
      bbox.className = 'card';
      bbox.innerHTML = '<div class="shead"><div class="stitle">خلفية زخرفية</div><div class="smeta">خفيفة واختيارية</div></div>' +
        '<div class="vf-row" id="vfBgRow"></div>' +
        '<div class="vf-note">زخرفة نجوم إسلامية خفيفة خلف الكروت. مغلقة افتراضيًا ولا تمس صفحة المصحف.</div>';
      fbox.parentNode.insertBefore(bbox, fbox.nextSibling);
      var brow = bbox.querySelector('#vfBgRow');
      [['off', 'مغلقة'], ['on', 'مفعّلة']].forEach(function (x) {
        var b = document.createElement('button');
        b.type = 'button'; b.setAttribute('data-b', x[0]); b.textContent = x[1];
        b.addEventListener('click', function () { applyBg(x[0] === 'on'); });
        brow.appendChild(b);
      });

      /* ---- إعدادات المصحف النصي: الحجم · التجويد · علامات الوقف ---- */
      var tbox = document.createElement('div');
      tbox.className = 'card';
      tbox.id = 'vfTpCard';
      tbox.innerHTML = '<div class="shead"><div class="stitle">المصحف النصي</div><div class="smeta" id="vfTpSizeLbl">100%</div></div>' +
        '<div class="vf-row" id="vfTpSizeRow"></div>' +
        '<div class="vf-row" id="vfTajRow"></div>' +
        '<div class="vf-row" id="vfWaqfRow"></div>' +
        '<div class="vf-note">هذه إعدادات وضع «نصي» في صفحة المصحف. الحجم يزيد أو يقل عن مقاس الصفحة، وإذا كبر النص أكثر من الصفحة تمرّر بدل أن تُقص. ' +
        'التلوين <b>تقريبي</b> على ٤ قواعد: <b class="tj tj-md">مدّ</b> · <b class="tj tj-gn">غنّة</b> · <b class="tj tj-ql">قلقلة</b> · <b class="tj tj-wq">وقف</b> — لا بدقة مصحف تجويد مطبوع، ويُلوَّن موضع واحد في الكلمة كحد أقصى.</div>';
      bbox.parentNode.insertBefore(tbox, bbox.nextSibling);

      var srow = tbox.querySelector('#vfTpSizeRow');
      [['−', -0.1, 'أصغر'], ['+', 0.1, 'أكبر'], ['', 0, 'مقاس الصفحة']].forEach(function (x) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-s', String(x[1]));
        b.textContent = x[1] === 0 ? x[2] : (x[2] + ' ' + x[0]);
        b.addEventListener('click', function () {
          if (x[1] === 0) setPref('tpsize', 1);
          else {
            var v = tpScale() + x[1];
            v = Math.min(1.5, Math.max(0.75, Math.round(v * 100) / 100));
            setPref('tpsize', v);
          }
          paintTpRows(); tpRender();
        });
        srow.appendChild(b);
      });

      var jrow = tbox.querySelector('#vfTajRow');
      [['off', 'تجويد مُعطَّل'], ['on', 'تجويد مفعّل']].forEach(function (x) {
        var b = document.createElement('button');
        b.type = 'button'; b.setAttribute('data-j', x[0]); b.textContent = x[1];
        b.addEventListener('click', function () { setPref('tajweed', x[0]); paintTpRows(); tpRender(); });
        jrow.appendChild(b);
      });

      var wrow = tbox.querySelector('#vfWaqfRow');
      [['on', 'علامات الوقف ظاهرة'], ['off', 'مخفية']].forEach(function (x) {
        var b = document.createElement('button');
        b.type = 'button'; b.setAttribute('data-w', x[0]); b.textContent = x[1];
        b.addEventListener('click', function () { setPref('waqf', x[0]); paintTpRows(); tpRender(); });
        wrow.appendChild(b);
      });
    }

    var foot = $('statFoot');
    if (foot && !$('vfStats')) {
      var st = document.createElement('div');
      st.className = 'vf-stats';
      st.id = 'vfStats';
      st.innerHTML = '<div class="hd"><b>القراءة على مدار الأيام</b>' +
        '<div class="seg"><button type="button" data-r="7" class="on">أسبوع</button><button type="button" data-r="30">شهر</button></div></div>' +
        '<div class="vf-chart" id="vfChart"></div>';
      foot.parentNode.appendChild(st);
      st.querySelector('.seg').addEventListener('click', function (e) {
        var b = e.target.closest('[data-r]');
        if (!b) return;
        statsRange = Number(b.getAttribute('data-r')) || 7;
        [].slice.call(st.querySelectorAll('.seg button')).forEach(function (x) { x.classList.toggle('on', x === b); });
        paintStats();
      });
      paintStats();
    }

    paintTintRow(); paintFontRow(); paintBgRow(); paintTpRows();
  }

  function paintTpRows() {
    var p = prefs();
    var lbl = $('vfTpSizeLbl');
    if (lbl) lbl.textContent = ar(Math.round(tpScale() * 100)) + '%';
    var srow = $('vfTpSizeRow');
    if (srow) [].slice.call(srow.querySelectorAll('button')).forEach(function (b) {
      b.classList.toggle('on', Number(b.getAttribute('data-s')) === 0 && tpScale() === 1);
    });
    var jrow = $('vfTajRow');
    if (jrow) [].slice.call(jrow.querySelectorAll('button')).forEach(function (b) {
      b.classList.toggle('on', (b.getAttribute('data-j') === 'on') === (p.tajweed === 'on'));
    });
    var wrow = $('vfWaqfRow');
    if (wrow) [].slice.call(wrow.querySelectorAll('button')).forEach(function (b) {
      b.classList.toggle('on', (b.getAttribute('data-w') === 'on') === (p.waqf !== 'off'));
    });
  }

  function restoreDesign() {
    var p = prefs();
    if (p.tint) applyTint(p.tint);
    if (p.font && p.font !== 'uthmani') applyFont(p.font);
    if (p.bg === 'on') applyBg(true);
  }

  setTimeout(function () { buildDesign(); restoreDesign(); }, 1200);
  setTimeout(buildDesign, 2500);
  setInterval(function () {
    if (document.getElementById('themeRow') && !document.getElementById('vfTintCard')) buildDesign();
    if (document.getElementById('vfChart')) paintStats();
  }, 3000);


  /* ================= مسار ٥: بيانات وخصوصية ================= */

  var APP_KEY = 'qr_v2';
  function appState() { try { return JSON.parse(localStorage.getItem(APP_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function setAppState(o) { try { localStorage.setItem(APP_KEY, JSON.stringify(o)); return true; } catch (e) { return false; } }

  /* ---- نافذة تأكيد ---- */
  function ask(title, body, okText, onOk, danger) {
    var back = document.createElement('div');
    back.className = 'vf-sheet on';
    back.innerHTML = '<div class="bd"></div><div class="pn" style="max-height:70vh">' +
      '<div class="hd"><b>' + title + '</b><button type="button" data-x="1">إلغاء</button></div>' +
      '<div style="padding:14px;font-family:Cairo,sans-serif;font-size:13px;line-height:1.8;color:var(--text)">' + body + '</div>' +
      '<div style="padding:0 14px 16px;display:flex;gap:10px">' +
      '<button type="button" data-ok="1" style="flex:1;height:46px;border-radius:12px;border:0;background:' + (danger ? '#b3261e' : '#c2ad78') + ';color:' + (danger ? '#fff' : '#0b1a1d') + ';font-family:Cairo,sans-serif;font-weight:700;font-size:14px">' + okText + '</button>' +
      '<button type="button" data-x="1" style="flex:1;height:46px;border-radius:12px;border:1px solid var(--line);background:transparent;color:var(--text);font-family:Cairo,sans-serif;font-weight:700;font-size:14px">إلغاء</button>' +
      '</div></div>';
    document.body.appendChild(back);
    back.addEventListener('click', function (e) {
      if (e.target.closest('[data-x]') || e.target.classList.contains('bd')) { back.remove(); return; }
      if (e.target.closest('[data-ok]')) { back.remove(); if (onOk) onOk(); }
    });
    return back;
  }

  /* ---- ٢٢) نسخ احتياطي ---- */
  function doExport() {
    var st = appState();
    var payload = { app: 'quran-radio', kind: 'backup', version: 1, exportedAt: new Date().toISOString(), data: st };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'quran-radio-backup-' + dayKey(new Date()) + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) { } a.remove(); }, 800);
  }

  function validateBackup(o) {
    if (!o || typeof o !== 'object') return 'الملف ليس JSON صالحًا.';
    if (o.app !== 'quran-radio') return 'هذا الملف ليس نسخة احتياطية من التطبيق.';
    var d = o.data;
    if (!d || typeof d !== 'object' || Array.isArray(d)) return 'الملف ناقص البيانات.';
    if (d.stats != null && (typeof d.stats !== 'object' || Array.isArray(d.stats))) return 'الإحصائيات في الملف تالفة.';
    if (d.stats && d.stats.days != null && (typeof d.stats.days !== 'object' || Array.isArray(d.stats.days))) return 'أيام الإحصائيات تالفة.';
    if (d.favs != null && !Array.isArray(d.favs)) return 'المفضلة في الملف تالفة.';
    if (d.quran != null && (typeof d.quran !== 'object' || Array.isArray(d.quran))) return 'آخر موضع في الملف تالف.';
    if (d.quran && d.quran.page != null && !(typeof d.quran.page === 'number' || typeof d.quran.page === 'string')) return 'رقم الصفحة تالف.';
    return '';
  }

  function doImport(file) {
    var fr = new FileReader();
    fr.onload = function () {
      var obj = null;
      try { obj = JSON.parse(String(fr.result || '')); } catch (e) { obj = null; }
      var err = validateBackup(obj);
      if (err) { ask('الملف مرفوض', '<span class="vf-warn">' + err + '</span><br>لم يتغيّر شيء في التطبيق.', 'حسنًا', null); return; }
      var d = obj.data;
      var pages = 0, days = 0, k;
      if (d.stats && d.stats.days) { for (k in d.stats.days) { days++; pages += (((d.stats.days[k] || {}).pages) || []).length; } }
      var favs = (d.favs || []).length;
      var pos = (d.quran && d.quran.page) ? ('صفحة ' + d.quran.page) : 'غير محدد';
      ask('استرجاع النسخة', 'سيُستبدل الإعدادات والإحصائيات والمفضلة وآخر موضع بما في الملف:<br>' +
        '• إحصائيات: ' + days + ' يوم · ' + pages + ' صفحة<br>' +
        '• المفضلة: ' + favs + '<br>• آخر موضع: ' + pos +
        '<br><br>لن يتغيّر شيء إلا بعد الضغط على «استرجاع».', 'استرجاع', function () {
          if (setAppState(d)) location.reload();
          else ask('تعذّر', 'التخزين ممتلئ أو مقفل في المتصفح. لم يتغيّر شيء.', 'حسنًا', null);
        });
    };
    fr.onerror = function () { ask('تعذّرت قراءة الملف', 'جرّب اختيار الملف مرة أخرى.', 'تمام', null); };
    fr.readAsText(file);
  }

  /* ---- ٢٣) قفل PIN ---- */
  var PIN_KEY = 'pinHash';
  function pinHash(pin) {
    var txt = 'vf|' + pin;
    if (window.crypto && crypto.subtle && crypto.subtle.digest) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      });
    }
    var h = 5381;
    for (var i = 0; i < txt.length; i++) h = ((h << 5) + h + txt.charCodeAt(i)) >>> 0;
    return Promise.resolve('djb2-' + h.toString(16));
  }
  function getPin() { return prefs()[PIN_KEY] || ''; }
  function setPin(h) { setPref(PIN_KEY, h); }

  var pinBuf = '';
  function buildLock() {
    if ($('vfLock')) return;
    var el = document.createElement('div');
    el.className = 'vf-lock';
    el.id = 'vfLock';
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];
    var pad = '';
    for (var i = 0; i < keys.length; i++) {
      if (i === 9) { pad += '<span></span>'; continue; }
      var val = (i === 11) ? 'del' : String(i === 10 ? 0 : i + 1);
      pad += '<button type="button" data-k="' + val + '">' + keys[i] + '</button>';
    }
    el.innerHTML = '<div class="ttl">قفل التطبيق</div><div class="sub">اكتب الرقم السري</div>' +
      '<div class="dots"><i></i><i></i><i></i><i></i></div>' +
      '<div class="pad">' + pad + '</div><div class="err" id="vfPinErr"></div>';
    document.body.appendChild(el);
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-k]');
      if (!b) return;
      var k = b.getAttribute('data-k');
      if (k === 'del') pinBuf = pinBuf.slice(0, -1);
      else if (pinBuf.length < 4) pinBuf += k;
      paintDots();
      if (pinBuf.length === 4) checkPin();
    });
  }
  function paintDots() {
    var el = $('vfLock');
    if (!el) return;
    var ds = el.querySelectorAll('.dots i');
    for (var i = 0; i < ds.length; i++) ds[i].classList.toggle('f', i < pinBuf.length);
  }
  function checkPin() {
    var entered = pinBuf;
    pinHash(entered).then(function (h) {
      if (h === getPin()) {
        $('vfLock').classList.remove('on');
        pinBuf = '';
        paintDots();
      } else {
        var e = $('vfPinErr');
        if (e) e.textContent = 'الرقم غير صحيح — جرّب مرة أخرى';
        pinBuf = '';
        paintDots();
      }
    });
  }
  function lockApp() {
    buildLock();
    pinBuf = '';
    paintDots();
    var e = $('vfPinErr');
    if (e) e.textContent = '';
    $('vfLock').classList.add('on');
  }

  function promptPin() {
    var back = document.createElement('div');
    back.className = 'vf-sheet on';
    back.innerHTML = '<div class="bd"></div><div class="pn" style="max-height:70vh"><div class="hd"><b>رقم سري من 4 أرقام</b><button type="button" data-x="1">إلغاء</button></div>' +
      '<div style="padding:14px"><input id="vfPinIn" type="tel" inputmode="numeric" maxlength="4" placeholder="••••" style="width:100%;height:48px;border-radius:12px;border:1px solid var(--line);background:var(--fieldbg);color:var(--text);text-align:center;font-size:22px;letter-spacing:10px"></div>' +
      '<div style="padding:0 14px 16px"><button type="button" data-ok="1" style="width:100%;height:46px;border-radius:12px;border:0;background:#c2ad78;color:#0b1a1d;font-family:Cairo,sans-serif;font-weight:700;font-size:14px">حفظ الرقم</button></div></div>';
    document.body.appendChild(back);
    var inp = back.querySelector('#vfPinIn');
    setTimeout(function () { try { inp.focus(); } catch (e) { } }, 80);
    back.addEventListener('click', function (e) {
      if (e.target.closest('[data-x]') || e.target.classList.contains('bd')) { back.remove(); return; }
      if (e.target.closest('[data-ok]')) {
        var v = (inp.value || '').replace(/\D/g, '');
        if (v.length !== 4) { inp.style.borderColor = '#b3261e'; return; }
        pinHash(v).then(function (h) { setPin(h); back.remove(); paintLockRow(); lockApp(); });
      }
    });
  }
  function changePinFlow() {
    if (getPin()) {
      ask('قفل التطبيق', 'القفل مفعّل. يمكنك تغيير الرقم.', 'تغيير الرقم', function () { promptPin(); });
      return;
    }
    promptPin();
  }
  function removePin() {
    ask('قفل التطبيق', 'سيُزال القفل، وأي شخص يفتح التطبيق يدخله مباشرة.', 'شيل القفل', function () {
      var p = prefs();
      delete p[PIN_KEY];
      try { localStorage.setItem(VFK, JSON.stringify(p)); } catch (e) { }
      paintLockRow();
    }, true);
  }
  function paintLockRow() {
    var nm = $('vfLockName');
    if (nm) nm.textContent = getPin() ? 'مقفول برقم سري' : 'مفتوح';
    var row = $('vfLockRow');
    if (row) {
      [].slice.call(row.querySelectorAll('button')).forEach(function (b) {
        var on = (b.getAttribute('data-l') === 'on') === !!getPin();
        b.classList.toggle('on', on);
      });
    }
  }

  /* ---- ٢٤) وضع الخصوصية ---- */
  function applyPrivacy(on) {
    if (on) document.documentElement.setAttribute('data-vf-privacy', 'on');
    else document.documentElement.removeAttribute('data-vf-privacy');
    setPref('privacy', on ? 'on' : 'off');
    paintPrivRow();
  }
  function paintPrivRow() {
    var row = $('vfPrivRow');
    if (!row) return;
    var on = document.documentElement.getAttribute('data-vf-privacy') === 'on';
    [].slice.call(row.querySelectorAll('button')).forEach(function (b) {
      b.classList.toggle('on', (b.getAttribute('data-p') === 'on') === on);
    });
  }
  function buildVeil() {
    if ($('vfVeil')) return;
    var v = document.createElement('div');
    v.className = 'vf-priv-veil';
    v.id = 'vfVeil';
    v.textContent = 'وضع الخصوصية مفعّل — المحتوى مخفي حتى تعود إلى التطبيق.';
    document.body.appendChild(v);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) document.body.classList.add('vf-hidden');
      else setTimeout(function () { document.body.classList.remove('vf-hidden'); }, 120);
    });
  }

  /* ---- ٢٥) مسح ---- */
  function clearStats() {
    ask('تصفير الإحصائيات', 'سيُمسح كل سجل القراءة (الصفحات والآيات والأيام). والمفضلة وآخر موضع لن يتأثرا.<br><br>لا يمكن التراجع بعد ذلك.', 'صفّر', function () {
      var st = appState();
      st.stats = { days: {} };
      if (setAppState(st)) location.reload(); else ask('تعذّر', 'التخزين ممتلئ أو مغلق.', 'حسنًا', null);
    }, true);
  }
  function clearPos() {
    ask('مسح آخر موضع', 'سيرجع المصحف إلى أول صفحة، ولن يفتح على آخر صفحة كنت فيها.<br><br>لن تتأثر الإحصائيات والمفضلة.', 'امسح', function () {
      var st = appState();
      if (!st.quran || typeof st.quran !== 'object') st.quran = {};
      st.quran.page = 1; st.quran.ayah = 0;
      if (setAppState(st)) location.reload(); else ask('تعذّر', 'التخزين ممتلئ أو مغلق.', 'حسنًا', null);
    }, true);
  }

  function buildDataCards() {
    var anchor = $('vfBgRow') ? $('vfBgRow').closest('.card') : $('vfTintCard');
    if (!anchor || $('vfBackupCard')) return;

    var c1 = document.createElement('div');
    c1.className = 'card vf-card';
    c1.id = 'vfBackupCard';
    c1.innerHTML = '<div class="shead"><div class="stitle">نسخة احتياطية</div><div class="smeta">ملف على جهازك</div></div>' +
      '<div class="vf-row"><button type="button" id="vfExp">تصدير نسخة</button><button type="button" id="vfImp">استيراد نسخة</button></div>' +
      '<input type="file" id="vfImpFile" accept="application/json,.json" style="display:none">' +
      '<div class="vf-mini">الملف يحتوي على الإعدادات والإحصائيات والمفضلة وآخر موضع. ينزل على جهازك فقط — ولا يُرفع أي شيء إلى الإنترنت.</div>';

    var c2 = document.createElement('div');
    c2.className = 'card vf-card';
    c2.innerHTML = '<div class="shead"><div class="stitle">قفل التطبيق</div><div class="smeta" id="vfLockName">—</div></div>' +
      '<div class="vf-row" id="vfLockRow"><button type="button" data-l="on">قفل برقم سري</button><button type="button" data-l="off">مفتوح</button></div>' +
      '<div class="vf-mini">الرقم يُخزَّن كتجزئة (SHA-256) لا كنص. وهذا قفل بسيط للتطبيق، لا تشفير للبيانات.</div>';

    var c3 = document.createElement('div');
    c3.className = 'card vf-card';
    c3.innerHTML = '<div class="shead"><div class="stitle">وضع الخصوصية</div><div class="smeta">إخفاء عند الخروج</div></div>' +
      '<div class="vf-row" id="vfPrivRow"><button type="button" data-p="off">مُعطَّل</button><button type="button" data-p="on">مفعّل</button></div>' +
      '<div class="vf-mini">يخفي المحتوى عند مغادرة التطبيق (معاينة التطبيقات). <b>بصراحة:</b> على الويب لا توجد طريقة لمنع لقطة الشاشة نفسها — المتصفح غير قادر على منعها. وما نقوم به هو الإخفاء عند الخروج.</div>';

    var c4 = document.createElement('div');
    c4.className = 'card vf-card';
    c4.innerHTML = '<div class="shead"><div class="stitle">مسح البيانات</div><div class="smeta">بحذر</div></div>' +
      '<div class="vf-row"><button type="button" id="vfClrStats">تصفير الإحصائيات</button><button type="button" id="vfClrPos">مسح آخر موضع</button></div>' +
      '<div class="vf-mini">كل زر يطلب تأكيدًا أولًا، ولا يمسح شيئًا آخر غيره.</div>';

    var wrap = document.createElement('div');
    wrap.appendChild(c1); wrap.appendChild(c2); wrap.appendChild(c3); wrap.appendChild(c4);
    anchor.parentNode.insertBefore(wrap, anchor.nextSibling);

    c1.querySelector('#vfExp').addEventListener('click', doExport);
    c1.querySelector('#vfImp').addEventListener('click', function () { c1.querySelector('#vfImpFile').click(); });
    c1.querySelector('#vfImpFile').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (f) doImport(f);
      e.target.value = '';
    });
    c2.querySelector('#vfLockRow').addEventListener('click', function (e) {
      var b = e.target.closest('[data-l]');
      if (!b) return;
      if (b.getAttribute('data-l') === 'on') changePinFlow();
      else if (getPin()) removePin();
    });
    c3.querySelector('#vfPrivRow').addEventListener('click', function (e) {
      var b = e.target.closest('[data-p]');
      if (!b) return;
      applyPrivacy(b.getAttribute('data-p') === 'on');
    });
    c4.querySelector('#vfClrStats').addEventListener('click', clearStats);
    c4.querySelector('#vfClrPos').addEventListener('click', clearPos);

    paintLockRow();
    paintPrivRow();
  }

  function bootPrivacy() {
    buildVeil();
    if (prefs().privacy === 'on') applyPrivacy(true);
    if (getPin()) setTimeout(lockApp, 60);
  }

  setTimeout(function () { buildDataCards(); bootPrivacy(); }, 1400);
  setInterval(function () { if ($('vfBgRow') && !$('vfBackupCard')) buildDataCards(); }, 3000);


  /* ======================================================================
     ٣٧) شريط «مفيش نت» ما يغطيش المشغل ولا التنقل السفلي ولا الترويسة
     الارتفاع بيتقاس من الشريط نفسه (مش رقم ثابت) والمحتوى بيتزق بمقداره.
     ====================================================================== */
  function offMeasure() {
    var b = $('offbar');
    if (!b) return;
    var h = Math.round(b.offsetHeight || 0);
    if (h > 0) document.documentElement.style.setProperty('--vf-offh', h + 'px');
  }
  function offSync() {
    offMeasure();
    setTimeout(function () { offMeasure(); try { fit(); } catch (e) { } }, 280);
  }
  ['online', 'offline'].forEach(function (ev) { window.addEventListener(ev, offSync); });
  window.addEventListener('resize', offMeasure);
  offMeasure();
  setTimeout(offMeasure, 900);
  setTimeout(offMeasure, 2600);

  /* ======================================================================
     ٣٦) البحث الموحّد: تحميل نص المصحف قبل أول بحث + «مفيش نتائج» واضحة
     ====================================================================== */
  var uniPre = false;
  function preloadAyah() {
    if (uniPre) return;
    uniPre = true;
    try { fetch('quran/text/uthmani.json', { cache: 'force-cache' }); } catch (e) { }
  }
  setTimeout(preloadAyah, 3000);
  if (window.requestIdleCallback) { try { requestIdleCallback(preloadAyah, { timeout: 6000 }); } catch (e) { } }
  var uniIn = $('uniSearch');
  if (uniIn) uniIn.addEventListener('focus', preloadAyah, { once: true });
  if ($('homeSearchBtn')) $('homeSearchBtn').addEventListener('click', preloadAyah, { once: true });

  var uniHost = $('uniResults');
  var uniT = null, uniTries = 0;
  function uniState() {
    if (!uniHost || !uniIn) return;
    var q = (uniIn.value || '').trim();
    if (!q || q.length < 3) return;
    if (uniHost.querySelector('.ures')) return;                 /* فيه نتائج — مفيش شغل */
    var busy = uniHost.textContent.indexOf('جارٍ البحث') > -1;
    if (busy && uniTries < 20) { uniTries++; uniT = setTimeout(uniState, 200); return; }
    if (busy) return;                                           /* لسه بيدوّر — نسيبه */
    if (uniHost.querySelector('.vf-uni-empty')) return;
    var chips = ['الصلاة', 'الجنة', 'الكهف', 'يس'];
    var h = '<div class="vf-uni-empty">' +
      '<b>لا توجد نتائج لـ «' + q.replace(/[<>&]/g, '') + '»</b>' +
      '<span>جرّب كلمة أقصر، أو دون تشكيل، أو ابحث بجذر الكلمة (مثال: «صلا» بدل «الصلاة»).</span>' +
      '<div class="vf-uni-chips">';
    for (var i = 0; i < chips.length; i++) h += '<button data-q="' + chips[i] + '">' + chips[i] + '</button>';
    h += '</div></div>';
    uniHost.innerHTML = h;
  }
  if (uniHost) {
    new MutationObserver(function () {
      clearTimeout(uniT);
      uniTries = 0;
      uniT = setTimeout(uniState, 240);
    }).observe(uniHost, { childList: true, subtree: true });
  }

  /* ======================================================================
     ٣٥) تحديث تلقائي للمحتوى: مواقيت الصلاة والأذكار
     المواقيت بتتجاب من aladhan وبتتخزن لكل يوم — لو التطبيق فاتح بعد نص الليل
     كانت بتفضل قديمة. بنعيد نفس اللي التطبيق بيعمله لما تغيّر المدينة (نفس القيمة)
     فمفيش أي تغيير في الحالة، وبنكتم التوست بتاعه وبنقول رسالتنا.
     ====================================================================== */
  function dayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  var vfDay = dayKey();

  function vfToast(msg) {
    var t = $('vfToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'vfToast';
      t.className = 'vf-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.classList.remove('on'); }, 3200);
  }

  function refreshPrayer(msg) {
    var sel = $('citySel');
    if (!sel) return false;
    document.body.classList.add('vf-quiet');
    try { sel.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) { }
    setTimeout(function () { document.body.classList.remove('vf-quiet'); }, 1400);
    setTimeout(function () {
      var pl = $('plist');
      var ok = pl && pl.children.length > 0 && pl.textContent.indexOf('—') === -1;
      paintPrayerStamp(ok);
      if (msg) vfToast(ok ? msg : 'لا يوجد اتصال بعد — سنحاول مرة أخرى فور رجوع الشبكة');
    }, 2200);
    return true;
  }

  function paintPrayerStamp(ok) {
    var stamp = $('vfPrayerStamp');
    if (!stamp) return;
    var d = new Date();
    var hh = d.getHours(), mm = d.getMinutes();
    var ap = hh < 12 ? 'ص' : 'م';
    var h12 = hh % 12 || 12;
    stamp.querySelector('span').textContent = ok === false ? 'يحتاج اتصالًا للتحديث'
      : 'آخر تحديث ' + h12 + ':' + ('0' + mm).slice(-2) + ' ' + ap;
  }

  function buildPrayerStamp() {
    var pl = $('plist');
    if (!pl || $('vfPrayerStamp')) return;
    var row = document.createElement('div');
    row.id = 'vfPrayerStamp';
    row.className = 'vf-prayer-stamp';
    row.innerHTML = '<span>آخر تحديث —</span><button type="button">تحديث المواقيت</button>';
    row.querySelector('button').addEventListener('click', function () {
      var b = this;
      b.disabled = true;
      b.textContent = 'جارٍ التحديث…';
      refreshPrayer('تم تحديث المواقيت');
      setTimeout(function () { b.disabled = false; b.textContent = 'تحديث المواقيت'; }, 2600);
    });
    pl.parentNode.insertBefore(row, pl.nextSibling);
    paintPrayerStamp(true);
  }
  setTimeout(buildPrayerStamp, 2200);
  setInterval(function () { if (!$('vfPrayerStamp')) buildPrayerStamp(); }, 4000);

  window.addEventListener('online', function () {
    var cd = $('countdown');
    if (cd && cd.textContent.indexOf('تعذّر') > -1) refreshPrayer('عادت الشبكة — تم تحديث المواقيت');
  });

  setInterval(function () {
    var k = dayKey();
    if (k === vfDay) return;
    vfDay = k;
    refreshPrayer('يوم جديد — تم تحديث مواقيت اليوم');
    var seg = document.querySelector('#view-adhkar .seg button.on');
    if (seg && document.querySelector('#view-adhkar').classList.contains('active')) {
      try { seg.click(); } catch (e) { }
    }
    offMeasure();
  }, 20000);


  /* ======================================================================
     وضع نصي للمصحف — الصفحة بتترسم من النص العثماني بخط الويب
     ====================================================================== */
  var TP = { on: false, ready: false, busy: false, text: null, pages: null, names: null, flat: null, idx: null };

  function tpPage() {
    var sub = $('readerSub');
    if (!sub) return 0;
    var m = String(sub.textContent || '').match(/[\d\u0660-\u0669]+/);
    if (!m) return 0;
    var d = m[0].replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); });
    return Number(d) || 0;
  }
  function tpAr(n) {
    return String(n).replace(/\d/g, function (c) { return '0123456789'[Number(c)]; });
  }
  function tpLoad(cb) {
    if (TP.ready) { cb(); return; }
    if (TP.busy) { setTimeout(function () { tpLoad(cb); }, 250); return; }
    TP.busy = true;
    var left = 3;
    function done() { if (--left > 0) return; TP.ready = true; TP.busy = false; cb(); }
    fetch('quran/pages.json').then(function (r) { return r.json(); }).then(function (j) { TP.pages = j; done(); }).catch(done);
    fetch('quran/surahs.json').then(function (r) { return r.json(); }).then(function (j) { TP.names = j; done(); }).catch(done);
    fetch('quran/text/uthmani.json').then(function (r) { return r.json(); }).then(function (j) { TP.text = j; done(); }).catch(done);
  }
  function tpFlat() {
    if (TP.flat) return TP.flat;
    var out = [], su = (TP.text && TP.text.surahs) || {};
    for (var s = 1; s <= 114; s++) {
      var vs = (su[s] || su[String(s)] || {}).verses || [];
      for (var i = 0; i < vs.length; i++) out.push({ s: s, a: i + 1, t: vs[i].text_uthmani || '' });
    }
    TP.flat = out;
    TP.idx = {};
    for (var j = 0; j < out.length; j++) TP.idx[out[j].s + ':' + out[j].a] = j;
    return out;
  }
  function tpName(s) {
    var list = TP.names || [];
    for (var i = 0; i < list.length; i++) if (Number(list[i].number) === Number(s)) return list[i].name;
    return 'سورة ' + s;
  }
  function tpAyahs(page) {
    var flat = tpFlat(), st = (TP.pages && TP.pages.starts) || [];
    var from = st[page - 1], to = st[page] || null;
    if (!from) return [];
    var i0 = TP.idx[from[0] + ':' + from[1]];
    var i1 = to ? TP.idx[to[0] + ':' + to[1]] - 1 : flat.length - 1;
    if (i0 == null || i1 == null || i1 < i0) return [];
    return flat.slice(i0, i1 + 1);
  }
  /* --- علامات الوقف والتجويد ---
     التجويد هنا قائم على قواعد محلية من نص المصحف نفسه (مش بيانات تجويد لكل حرف):
     مدّ (آ / ـٓ / الألف الخنجرية ۥ ۦ)، غنّة (نّ / مّ)، قلقلة (قطبجد + سكون)،
     وعلامات الوقف (ۖ ۗ ۘ ۙ ۚ ۛ ۜ). */
  var TP_WAQF = '\u06D6\u06D7\u06D8\u06D9\u06DA\u06DB\u06DC';
  var TP_COMB = '\u064B\u064C\u064D\u064E\u064F\u0650\u0651\u0652\u0653\u0654\u0655\u0656\u0657\u0658\u0659\u065A\u065B\u0670\u06E5\u06E6\u06E7\u06E2\u06E0\u06EA\u06EB\u06EC\u06ED';
  function tpTokens(txt) {
    var toks = [], cur = '';
    for (var i = 0; i < txt.length; i++) {
      var ch = txt.charAt(i);
      if (cur && TP_COMB.indexOf(ch) > -1) { cur += ch; continue; }
      if (cur) toks.push(cur);
      cur = ch;
    }
    if (cur) toks.push(cur);
    return toks;
  }
  function tpClass(tok, prev) {
    var base = tok.charAt(0), marks = tok.slice(1);
    if (TP_WAQF.indexOf(base) > -1) return 'wq';
    /* مدّ: ألف بمدّة، أو حرف مدّ ساكن (ا / و / ي) بعد حركة من جنسه */
    if (base === '\u0622' || marks.indexOf('\u0653') > -1) return 'md';
    if (!marks && prev) {
      var pm = prev.slice(1), last = pm.charAt(pm.length - 1);
      if ((base === '\u0627' && last === '\u064E') ||
          (base === '\u0648' && last === '\u064F') ||
          (base === '\u064A' && last === '\u0650')) return 'md';
    }
    if ((base === '\u0646' || base === '\u0645') && marks.indexOf('\u0651') > -1) return 'gn';
    if ('\u0642\u0637\u0628\u062C\u062F'.indexOf(base) > -1 && marks.indexOf('\u0652') > -1) return 'ql';
    return '';
  }
  function tpFmt(txt) {
    var p = prefs(), taj = p.tajweed === 'on', showW = p.waqf !== 'off';
    if (!taj && showW) return txt;
    /* اللون على الحرف وحركاته كوحدة واحدة، وموضع واحد ملوّن في الكلمة كحد أقصى —
       عشان الكلمة ما تتقسّمش بصريًا. */
    var words = txt.split(' '), out = [];
    for (var w = 0; w < words.length; w++) {
      var toks = tpTokens(words[w]), html = '', hit = -1, i;
      if (!showW) {
        var keep = [];
        for (i = 0; i < toks.length; i++) if (TP_WAQF.indexOf(toks[i].charAt(0)) === -1) keep.push(toks[i]);
        toks = keep;
      }
      if (taj) for (i = 0; i < toks.length; i++) {
        if (tpClass(toks[i], toks[i - 1])) { hit = i; break; }
      }
      for (i = 0; i < toks.length; i++) {
        if (i === hit) html += '<span class="tj tj-' + tpClass(toks[i], toks[i - 1]) + '">' + toks[i] + '</span>';
        else html += toks[i];
      }
      out.push(html);
    }
    return out.join(' ');
  }

  function tpScale() {
    var v = Number(prefs().tpsize);
    return (v >= 0.7 && v <= 1.6) ? v : 1;
  }
  function tpFit(box) {
    var avail = box.clientHeight;
    if (avail < 80) return;
    /* الصندوق مثبت بـ top/bottom، فـ scrollHeight بيقفل عند clientHeight لما المحتوى يبقى جوه.
       بنبدأ من كبير وبننزل نص درجة لحد ما يدخل — ده «مقاس الصفحة». */
    var fs = 23;
    box.style.paddingTop = '';
    box.style.fontSize = fs + 'px';
    for (var k = 0; k < 26 && fs > 10.5; k++) {
      if (box.scrollHeight <= avail + 1) break;
      fs -= 0.5;
      box.style.fontSize = fs + 'px';
    }
    box.__vfbase = fs;
    /* مقاس المستخدم فوق مقاس الصفحة — لو كبر أكتر من الصفحة بنسمح بالتمرير بدل القص */
    var f = Math.round(fs * tpScale() * 4) / 4;
    box.style.fontSize = f + 'px';
    box.classList.toggle('scroll', box.scrollHeight > avail + 1);
    /* صفحة قصيرة (آخر سورة مثلًا): نقسّم الفراغ فوق وتحت بدل ما يبان فاضي من تحت */
    if (!box.classList.contains('scroll')) {
      var gap = avail - box.scrollHeight;
      if (gap > 28) box.style.paddingTop = Math.round(gap * 0.42) + 'px';
    }
    /* لو ارتفع الصندوق بعد كده (شريط علوي أطول مثلًا) نعيد الضبط */
    if (window.ResizeObserver && !box.__vfro) {
      var ro = new ResizeObserver(function () {
        if (!TP.on || !box.isConnected || box.__vfrq) return;
        box.__vfrq = 1;
        setTimeout(function () { box.__vfrq = 0; tpFit(box); }, 60);
      });
      box.__vfro = ro;
      ro.observe(box);
    }
  }
  function tpRender() {
    /* v332: لما صفحة النص نفسها بترسم، مفيش داعي لطبقة النص فوقها */
    if (window.__mfxTextPage) {
      var oldTp = document.querySelector('.vf-tp');
      if (oldTp) oldTp.remove();
      document.body.classList.remove('vf-tp-mode');
      return;
    }
    var o = pageParts();
    if (!o) return;
    var pg = o.pg;
    var box = pg.querySelector('.vf-tp');
    pg.classList.toggle('vf-tp-on', !!TP.on);
    document.body.classList.toggle('vf-tp-mode', !!TP.on);
    if (!TP.on) { if (box) box.remove(); return; }
    tpLoad(function () {
      var page = tpPage();
      if (!page) return;
      var list = tpAyahs(page);
      if (!list.length) return;
      box = pg.querySelector('.vf-tp');
      if (!box) { box = document.createElement('div'); box.className = 'vf-tp'; pg.appendChild(box); }
      var html = '';
      for (var i = 0; i < list.length; i++) {
        var it = list[i];
        if (it.a === 1) {
          html += '<div class="vf-tp-sura">سُورَةُ ' + tpName(it.s) + '</div>';
          if (it.s !== 1 && it.s !== 9) html += '<div class="vf-tp-bsm">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>';
        }
        html += '<span class="vf-tp-aya" data-ayah="' + it.s + ':' + it.a + '">' + tpFmt(it.t) + ' <span class="vf-tp-num">﴿' + tpAr(it.a) + '﴾</span></span> ';
      }
      box.innerHTML = html;
      tpFit(box, pg);
    });
  }
  function paintTpBtn() {
    var b = $('vfTpBtn');
    if (!b) return;
    b.classList.toggle('on', !!TP.on);
    b.textContent = TP.on ? 'مصحف' : 'نصي';
    b.setAttribute('aria-label', TP.on ? 'الرجوع لصفحة المصحف' : 'وضع نصي للصفحة');
  }
  function buildTpBtn() {
    var qb = document.querySelector('#view-quran .qbar.fixedbar');
    if (!qb || $('vfTpBtn')) return;
    var b = document.createElement('button');
    b.id = 'vfTpBtn';
    b.type = 'button';
    b.textContent = 'نصي';
    b.addEventListener('click', function () {
      TP.on = !TP.on;
      setPref('textmode', TP.on ? 'on' : 'off');
      tpTextPage(TP.on);
      paintTpBtn();
      tpRender();
    });
    var taf = $('qTaf');
    if (taf) qb.insertBefore(b, taf); else qb.appendChild(b);
    paintTpBtn();
  }
  /* ===== v336 · بند ٣٩: وضع «قراءة الليل» — خلفية داكنة دافئة ونص مش أبيض حاد ===== */
  var NIGHT_K = 'qrvf_night';
  function nightIsOn() { return document.body.classList.contains('mfx-night'); }
  function nightCss() {
    if ($('vfNightCss')) return;
    var st = document.createElement('style');
    st.id = 'vfNightCss';
    st.textContent =
      'body.mfx-night{background:#100e0b!important}' +
      'body.mfx-night #view-quran.reading{background:#100e0b!important}' +
      'body.mfx-night #view-quran .readerbar,body.mfx-night #view-quran .qbar,' +
      'body.mfx-night #view-quran #pxJuzBar{background:#16130f!important;color:#e3d7c2!important;border-color:rgba(227,215,194,.14)!important}' +
      'body.mfx-night #qtext{background:#100e0b!important}' +
      'body.mfx-night #qtext .mpage.mlines{background:#1a1611!important;border-color:rgba(227,215,194,.16)!important;box-shadow:none!important}' +
      'body.mfx-night #qtext .mpage.mlines *{color:#e6dac4!important}' +
      'body.mfx-night #qtext .mpage.mlines .qcfnum,body.mfx-night #qtext .mpage.mlines .num{color:#c9b895!important}' +
      'body.mfx-night #qrPageImg{background:#100e0b!important}' +
      'body.mfx-night #qrPageImg img.mpageimg{filter:sepia(.22) brightness(.80) contrast(.96)}' +
      'body.mfx-night #view-quran [data-ayah].qtn{background:rgba(20,40,72,.34)!important;' +
      'box-shadow:inset 0 0 0 2px rgba(20,40,72,.70)!important}';
    (document.head || document.documentElement).appendChild(st);
  }
  function applyNight(on) {
    nightCss();
    document.body.classList.toggle('mfx-night', !!on);
    var b = $('vfNightBtn');
    if (b) { b.classList.toggle('on', !!on); b.textContent = on ? 'نهاري' : 'ليلي'; }
    try { localStorage.setItem(NIGHT_K, on ? '1' : '0'); } catch (e) { }
  }
  function buildNightBtn() {
    var qb = document.querySelector('#view-quran .qbar.fixedbar');
    if (!qb || $('vfNightBtn')) return;
    var b = document.createElement('button');
    b.id = 'vfNightBtn'; b.type = 'button';
    b.textContent = nightIsOn() ? 'نهاري' : 'ليلي';
    b.setAttribute('aria-label', 'وضع القراءة الليلية');
    b.addEventListener('click', function () { applyNight(!nightIsOn()); });
    var tp = $('vfTpBtn');
    if (tp && tp.parentNode) tp.parentNode.insertBefore(b, tp); else qb.appendChild(b);
    b.classList.toggle('on', nightIsOn());
  }
  setTimeout(buildNightBtn, 1700);
  setInterval(function () { if (!$('vfNightBtn')) buildNightBtn(); }, 3000);
  try { if (localStorage.getItem(NIGHT_K) === '1') setTimeout(function () { applyNight(true); }, 900); } catch (e) { }

  setTimeout(buildTpBtn, 1600);
  setInterval(function () { if (!$('vfTpBtn')) buildTpBtn(); }, 3000);

  /* v332: «نصي» بيحوّل صفحة المصحف من الصورة لصفحة النص الحقيقية (الافتراضي صورة) */
  function tpTextPage(on) {
    window.__mfxTextPage = !!on;
    try { document.body.classList.toggle('mfx-text-page', !!on); } catch (e) { }
    try {
      var st = (window.QR && QR.state) ? QR.state() : null;
      var sn = st && st.surah;
      if (sn && typeof sn === 'object') sn = sn.number;
      if (!sn || isNaN(sn)) sn = st && st.S && st.S.quran && st.S.quran.surah;
      if (!sn || isNaN(sn)) sn = 1;
      setTimeout(function () { try { QR.openSurah(Number(sn)); } catch (e) { } }, 60);
    } catch (e) { }
  }
  window.__vfTextPage = tpTextPage;

  if (prefs().textmode === 'on') {
    TP.on = true; window.__mfxTextPage = true;
    setTimeout(function () { try { document.body.classList.add('mfx-text-page'); } catch (e) { } }, 0);
  }
  var tpLast = 0;
  setInterval(function () {
    if (!TP.on) { tpLast = 0; return; }
    var p = tpPage();
    if (p && p !== tpLast) { tpLast = p; tpRender(); }
  }, 700);
  setTimeout(function () { if (TP.on) tpRender(); }, 2600);

  setTimeout(buildPicker, 300);
  setTimeout(function () { addReciters(); }, 1500);

})();

;
/* ==== social-extra.js ==== */
/* ================================================================
   social-extra.js — المسار ٦: اجتماعي ومحتوى إضافي
   تطبيق إذاعة القرآن الكريم — ملف مستقل بيتحمّل من index.html بعد app.js
   الجسور مع app.js: window.QR (state / toast / save / surahName)،
   showView()، wirdAdd()، wirdRender()، openStory()، ADHKAR، STORIES.
   مفيش أي تعديل في app.js.

   البنود:
    ٢٦ — مشاركة التقدم كصورة
    ٢٧ — آية اليوم + إشعار يومي
    ٢٨ — تحدي ٣٠ يوم
    ٢٩ — أدعية مختارة
    ٣٠ — اسأل (قاعدة offline من سلسلة القصص)
   ================================================================ */
(function () {
  "use strict";

  var QR = window.QR || {};

  /* ---------------- أدوات ---------------- */
  function $(id) { return document.getElementById(id); }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function mk(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function num(n) { return String(n); }
  function readJSON(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return (v === null || v === undefined) ? d : v; } catch (e) { return d; } }
  function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function toast(m) { try { if (QR.toast) QR.toast(m); } catch (e) { } }
  function appS() { try { var st = QR.state(); return st && st.S ? st.S : null; } catch (e) { return null; } }
  function saveApp() { try { if (QR.save) QR.save(); } catch (e) { } }
  function dateKey(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function dayIndex(d) {
    d = d || new Date();
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  var AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  function arDate(d) {
    d = d || new Date();
    return num(d.getDate()) + " " + AR_MONTHS[d.getMonth()] + " " + num(d.getFullYear());
  }

  /* ---------------- أسماء السور ---------------- */
  var SURAH = null, SURAH_WAIT = [], SURAH_ASKED = false;
  function loadSurahs(cb) {
    if (SURAH) { cb(SURAH); return; }
    SURAH_WAIT.push(cb);
    if (SURAH_ASKED) return;
    SURAH_ASKED = true;
    fetch("quran/surahs.json").then(function (r) { return r.json(); }).then(function (j) {
      var m = {};
      (j || []).forEach(function (s) { m[+s.number] = s.name; });
      SURAH = m; SURAH_ASKED = false;
      var w = SURAH_WAIT; SURAH_WAIT = [];
      w.forEach(function (f) { try { f(SURAH); } catch (e) { } });
    }).catch(function () {
      SURAH_ASKED = false;
      var w = SURAH_WAIT; SURAH_WAIT = [];
      w.forEach(function (f) { try { f(null); } catch (e) { } });
    });
  }
  function sName(n) {
    var nm = SURAH && SURAH[+n];
    if (nm) return "سورة " + nm;
    try { var t = QR.surahName(+n); if (t) return t.indexOf("سورة") === 0 ? t : "سورة " + t; } catch (e) { }
    return "سورة " + num(n);
  }

  /* ---------------- نص المصحف (نفس ملف التطبيق) ---------------- */
  var TEXT = null, TEXT_WAIT = [], TEXT_ASKED = false;
  function loadText(cb) {
    if (TEXT) { cb(TEXT); return; }
    TEXT_WAIT.push(cb);
    if (TEXT_ASKED) return;
    TEXT_ASKED = true;
    fetch("quran/text/uthmani.json").then(function (r) { return r.json(); }).then(function (j) {
      TEXT = (j && j.surahs) ? j.surahs : {}; TEXT_ASKED = false;
      var w = TEXT_WAIT; TEXT_WAIT = [];
      w.forEach(function (f) { try { f(TEXT); } catch (e) { } });
    }).catch(function () {
      TEXT_ASKED = false;
      var w = TEXT_WAIT; TEXT_WAIT = [];
      w.forEach(function (f) { try { f(null); } catch (e) { } });
    });
  }
  function verseOf(key, t) {
    var p = String(key || "0:0").split(":"), s = +p[0], a = +p[1];
    var vs = t && t[s] && t[s].verses;
    if (!vs) return "";
    for (var i = 0; i < vs.length; i++) {
      var n = +String(vs[i].verse_key || "").split(":")[1] || (i + 1);
      if (n === a) return String(vs[i].text_uthmani || "").replace(/^\uFEFF/, "");
    }
    return "";
  }
  function verseText(keys, cb) {
    var list = Array.isArray(keys) ? keys : [keys];
    loadText(function (t) {
      var out = [];
      for (var i = 0; i < list.length; i++) out.push(verseOf(list[i], t));
      cb(out.join(" ").trim(), t);
    });
  }

  /* ---------------- التفسير الميسر ---------------- */
  var TAF = null, TAF_WAIT = [], TAF_ASKED = false;
  function loadTafsir(cb) {
    if (TAF) { cb(TAF); return; }
    TAF_WAIT.push(cb);
    if (TAF_ASKED) return;
    TAF_ASKED = true;
    function plain() { return fetch("./tafsir.json").then(function (r) { if (!r.ok) throw new Error("http"); return r.json(); }); }
    function gz() {
      if (typeof DecompressionStream === "undefined") return Promise.reject(new Error("no-ds"));
      return fetch("./tafsir.json.gz").then(function (r) {
        if (!r.ok) throw new Error("http");
        return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).json();
      });
    }
    gz().catch(plain).then(function (j) {
      TAF = j || {}; TAF_ASKED = false;
      var w = TAF_WAIT; TAF_WAIT = [];
      w.forEach(function (f) { try { f(TAF); } catch (e) { } });
    }).catch(function () {
      TAF_ASKED = false;
      var w = TAF_WAIT; TAF_WAIT = [];
      w.forEach(function (f) { try { f(null); } catch (e) { } });
    });
  }
  function tafsirOf(keys, cb) {
    var list = Array.isArray(keys) ? keys : [keys];
    loadTafsir(function (t) {
      if (!t) { cb(""); return; }
      var out = [];
      for (var i = 0; i < list.length; i++) { var x = t[list[i]]; if (x) out.push(x); }
      cb(out.join(" ").trim());
    });
  }

  /* ================================================================
     بيانات ٢٧ — آيات اليوم (المفاتيح بس؛ النص بيتقرا من ملف المصحف نفسه)
     ================================================================ */
  var VERSES = [
    { k: ["2:152"], t: "ذكر" },
    { k: ["2:153"], t: "صبر" },
    { k: ["2:186"], t: "دعاء" },
    { k: ["2:201"], t: "دعاء" },
    { k: ["3:8"], t: "ثبات" },
    { k: ["3:139"], t: "رجاء" },
    { k: ["3:147"], t: "ثبات" },
    { k: ["3:173"], t: "توكل" },
    { k: ["3:194"], t: "رجاء" },
    { k: ["7:23"], t: "توبة" },
    { k: ["7:56"], t: "رجاء" },
    { k: ["12:87"], t: "رجاء" },
    { k: ["13:28"], t: "طمأنينة" },
    { k: ["14:7"], t: "شكر" },
    { k: ["14:40"], t: "صلاة" },
    { k: ["14:41"], t: "دعاء" },
    { k: ["16:97"], t: "عمل" },
    { k: ["17:24"], t: "الوالدين" },
    { k: ["17:82"], t: "شفاء" },
    { k: ["18:10"], t: "دعاء" },
    { k: ["20:25", "20:26"], t: "دعاء" },
    { k: ["20:114"], t: "علم" },
    { k: ["21:83"], t: "شفاء" },
    { k: ["21:87"], t: "كرب" },
    { k: ["23:118"], t: "دعاء" },
    { k: ["25:63"], t: "أخلاق" },
    { k: ["25:74"], t: "ذرية" },
    { k: ["26:80"], t: "شفاء" },
    { k: ["28:24"], t: "دعاء" },
    { k: ["29:69"], t: "مجاهدة" },
    { k: ["33:41"], t: "ذكر" },
    { k: ["37:100"], t: "ذرية" },
    { k: ["39:53"], t: "رجاء" },
    { k: ["40:60"], t: "دعاء" },
    { k: ["41:34"], t: "أخلاق" },
    { k: ["51:56"], t: "عبادة" },
    { k: ["55:13"], t: "شكر" },
    { k: ["65:3"], t: "توكل" },
    { k: ["93:5"], t: "رجاء" },
    { k: ["94:5"], t: "رجاء" },
    { k: ["94:6"], t: "رجاء" },
    { k: ["1:6"], t: "دعاء" },
    { k: ["2:45"], t: "صبر" },
    { k: ["3:16"], t: "مغفرة" },
    { k: ["2:250"], t: "ثبات" }
  ];
  function verseEntryFor(dayOff) {
    var i = ((dayIndex() + (dayOff || 0)) % VERSES.length + VERSES.length) % VERSES.length;
    return { item: VERSES[i], idx: i, off: dayOff || 0 };
  }
  function verseLabel(keys) {
    var p = String(keys[0]).split(":"), s = +p[0], a = +p[1];
    if (keys.length > 1) {
      var p2 = String(keys[keys.length - 1]).split(":");
      return sName(s) + " · الآيات " + num(a) + "–" + num(+p2[1]);
    }
    return sName(s) + " · آية " + num(a);
  }

  /* نسخة حرفية من أذكار التطبيق (ADHKAR في app.js) — نفس النصوص بالحرف،
     عشان الشاشة تقراها من غير ما تلمس app.js. */
  var ADH = {
    morning: [
      { id: "m1", n: 1, t: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ." },
      { id: "m2", n: 1, t: "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ." },
      { id: "m3", n: 1, t: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي، فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ." },
      { id: "m4", n: 3, t: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ، وَهُوَ السَّمِيعُ الْعَلِيمُ." },
      { id: "m5", n: 3, t: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا." },
      { id: "m6", n: 3, t: "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ." },
      { id: "m7", n: 7, t: "حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ، وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ." },
      { id: "m8", n: 100, t: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ." },
      { id: "m9", n: 100, t: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ." },
      { id: "m10", n: 10, t: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ." },
    ],
    evening: [
      { id: "e1", n: 1, t: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ." },
      { id: "e2", n: 1, t: "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ." },
      { id: "e3", n: 1, t: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي، فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ." },
      { id: "e4", n: 3, t: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ، وَهُوَ السَّمِيعُ الْعَلِيمُ." },
      { id: "e5", n: 3, t: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ." },
      { id: "e6", n: 3, t: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا." },
      { id: "e7", n: 7, t: "حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ، وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ." },
      { id: "e8", n: 100, t: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ." },
      { id: "e9", n: 100, t: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ." },
      { id: "e10", n: 10, t: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ." },
    ],
  };

  /* ================================================================
     بيانات ٢٩ — أدعية مختارة
     كل دعاء قرآني بيتعرض بنص الآية كامل من ملف المصحف (لا نص مكتوب بإيد)
     والأذكار بتتقرا من ADHKAR اللي جوه التطبيق.
     ================================================================ */
  var DUA_CATS = [
    {
      id: "rizq", name: "الرزق", items: [
        { k: "2:201" }, { k: "5:114" }, { k: "28:24" }, { k: "14:7" }
      ]
    },
    {
      id: "shifa", name: "الشفاء", items: [
        { k: "26:80" }, { k: "21:83" }, { k: "17:82" }
      ]
    },
    {
      id: "karb", name: "الهم والكرب", items: [
        { k: "21:87" }, { k: "3:173" }, { k: ["20:25", "20:26"] }, { k: "13:28" }
      ]
    },
    {
      id: "walidayn", name: "الوالدين", items: [
        { k: "17:24" }, { k: "14:41" }
      ]
    },
    {
      id: "dhurriya", name: "الذرية", items: [
        { k: "25:74" }, { k: "3:38" }, { k: "37:100" }, { k: "14:40" }
      ]
    },
    {
      id: "thabat", name: "الثبات", items: [
        { k: "3:8" }, { k: "2:250" }, { k: "3:147" }
      ]
    },
    {
      id: "maghfira", name: "المغفرة", items: [
        { k: "7:23" }, { k: "23:118" }, { k: "3:16" }, { k: "3:193" }
      ]
    },
    {
      id: "janna", name: "الجنة", items: [
        { k: "3:194" }, { k: "18:10" }, { k: "3:8" }
      ]
    },
    {
      id: "adhkar", name: "من الأذكار", items: [
        { adh: "m3" }, { adh: "m4" }, { adh: "m5" }, { adh: "m7" }, { adh: "m9" }
      ]
    },
    {
      id: "sabah", name: "الصباح والمساء", items: [
        { adh: "m1" }, { adh: "m2" }, { adh: "e1" }, { adh: "e2" }
      ]
    }
  ];
  function adhById(id) {
    var src = (ADH.morning || []).concat(ADH.evening || []);
    for (var i = 0; i < src.length; i++) if (src[i].id === id) return src[i];
    return null;
  }

  /* ================================================================
     ٢٦ — مشاركة التقدم كصورة
     ================================================================ */
  function progressData() {
    var S = appS() || {};
    var w = (S && S.wird) || {};
    var days = w.days || {};
    var target = +w.target || 20;
    var today = dateKey();
    var todayN = +days[today] || 0;
    var dayKeys = Object.keys(days).filter(function (k) { return +days[k] > 0; });
    var streak = 0, d = new Date();
    if ((+days[dateKey(d)] || 0) < target) d = addDays(d, -1);
    while (true) {
      var k = dateKey(d);
      if ((+days[k] || 0) >= target) { streak++; d = addDays(d, -1); } else break;
    }
    var memo = readJSON("qr_f_memo", {});
    var memoN = memo && typeof memo === "object" ? Object.keys(memo).length : 0;
    var favN = (S && S.favs ? S.favs.length : 0);
    var adhDone = 0, adhTotal = 0;
    try {
      var ad = S && S.adhkar;
      var sameDay = !!(ad && ad.date === today);
      ["morning", "evening"].forEach(function (p) {
        var list = ADH[p] || [];
        var c = sameDay ? (ad[p] || {}) : {};
        list.forEach(function (it) {
          adhTotal++;
          if ((+c[it.id] || 0) >= (it.n || 1)) adhDone++;
        });
      });
    } catch (e) { }
    var hijri = "";
    try { var h = $("hijri"); if (h && h.textContent && h.textContent !== "—") hijri = h.textContent.trim().replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 1632); }); } catch (e) { }
    return {
      today: todayN, target: target, streak: streak, days: dayKeys.length,
      memo: memoN, favs: favN, adhDone: adhDone, adhTotal: adhTotal,
      date: arDate(new Date()), hijri: hijri
    };
  }

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function wrapLines(ctx, text, maxW) {
    var words = String(text || "").split(" "), lines = [], cur = "";
    for (var i = 0; i < words.length; i++) {
      var test = cur ? cur + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = words[i]; }
      else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function drawShare(canvas, d, verse) {
    var W = 1080, H = 1350;
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext("2d");
    // خلفية
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#0b1626"); g.addColorStop(.55, "#122135"); g.addColorStop(1, "#0a1421");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // هالة ذهبية
    var rg = ctx.createRadialGradient(W * .5, -120, 40, W * .5, -120, 720);
    rg.addColorStop(0, "rgba(201,168,106,.30)"); rg.addColorStop(1, "rgba(201,168,106,0)");
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    var rg2 = ctx.createRadialGradient(W * .5, H + 120, 60, W * .5, H + 120, 620);
    rg2.addColorStop(0, "rgba(30,120,120,.20)"); rg2.addColorStop(1, "rgba(30,120,120,0)");
    ctx.fillStyle = rg2; ctx.fillRect(0, 0, W, H);
    // إطار
    ctx.strokeStyle = "rgba(201,168,106,.34)"; ctx.lineWidth = 3;
    rr(ctx, 44, 44, W - 88, H - 88, 40); ctx.stroke();
    ctx.strokeStyle = "rgba(201,168,106,.14)"; ctx.lineWidth = 1.5;
    rr(ctx, 60, 60, W - 120, H - 120, 32); ctx.stroke();

    ctx.textAlign = "center"; ctx.direction = "rtl";

    // هلال (على كانفس لوحده عشان الإطار يفضل شفاف صح)
    var cx = W / 2, cy = 168;
    try {
      var mcv = document.createElement("canvas");
      mcv.width = 120; mcv.height = 120;
      var mc = mcv.getContext("2d");
      mc.fillStyle = "#c9a86a";
      mc.beginPath(); mc.arc(60, 60, 34, 0, Math.PI * 2); mc.fill();
      mc.globalCompositeOperation = "destination-out";
      mc.beginPath(); mc.arc(45, 51, 30, 0, Math.PI * 2); mc.fill();
      ctx.drawImage(mcv, cx - 60, cy - 60);
    } catch (e) {
      ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2); ctx.fillStyle = "#c9a86a"; ctx.fill();
    }

    ctx.fillStyle = "#e3d3ae";
    ctx.font = '700 44px Cairo, "Segoe UI", Tahoma, sans-serif';
    ctx.fillText("إذاعة القرآن الكريم", cx, 268);
    ctx.fillStyle = "rgba(242,236,224,.72)";
    ctx.font = '600 26px Cairo, "Segoe UI", Tahoma, sans-serif';
    ctx.fillText("حصيلة الورد", cx, 312);

    // دايرة الورد
    var rx = cx, ry = 512, R = 152;
    ctx.beginPath(); ctx.arc(rx, ry, R, 0, Math.PI * 2);
    ctx.lineWidth = 20; ctx.strokeStyle = "rgba(201,168,106,.16)"; ctx.stroke();
    var pct = d.target ? Math.max(0, Math.min(1, d.today / d.target)) : 0;
    if (pct > 0) {
      ctx.beginPath(); ctx.arc(rx, ry, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      ctx.lineWidth = 20; ctx.strokeStyle = "#c9a86a"; ctx.lineCap = "round"; ctx.stroke(); ctx.lineCap = "butt";
    }
    ctx.fillStyle = "#f2ece0";
    ctx.font = '700 96px Cairo, "Segoe UI", Tahoma, sans-serif';
    ctx.fillText(num(d.today), rx, ry + 18);
    ctx.fillStyle = "rgba(242,236,224,.66)";
    ctx.font = '600 27px Cairo, "Segoe UI", Tahoma, sans-serif';
    ctx.fillText("من " + num(d.target) + " صفحة اليوم", rx, ry + 68);
    ctx.fillStyle = "#e3d3ae";
    ctx.font = '700 24px Cairo, "Segoe UI", Tahoma, sans-serif';
    ctx.fillText(num(Math.round(pct * 100)) + "%", rx, ry - 70);

    // أربع خانات
    var stats = [
      { v: num(d.streak), l: "يوم متواصل" },
      { v: num(d.days), l: "يوم فيه ورد" },
      { v: num(d.memo), l: "آية محفوظة" },
      { v: num(d.adhDone) + "/" + num(d.adhTotal || 0), l: "أذكار اليوم" }
    ];
    var bw = 226, bh = 132, gap = 18, startX = (W - (bw * 2 + gap)) / 2, startY = 736;
    for (var i = 0; i < stats.length; i++) {
      var col = i % 2, row = Math.floor(i / 2);
      var x = startX + col * (bw + gap), y = startY + row * (bh + gap);
      ctx.fillStyle = "rgba(255,255,255,.05)"; rr(ctx, x, y, bw, bh, 22); ctx.fill();
      ctx.strokeStyle = "rgba(201,168,106,.20)"; ctx.lineWidth = 1.5; rr(ctx, x, y, bw, bh, 22); ctx.stroke();
      ctx.fillStyle = "#e3d3ae";
      ctx.font = '700 44px Cairo, "Segoe UI", Tahoma, sans-serif';
      ctx.fillText(stats[i].v, x + bw / 2, y + 62);
      ctx.fillStyle = "rgba(242,236,224,.62)";
      ctx.font = '600 22px Cairo, "Segoe UI", Tahoma, sans-serif';
      ctx.fillText(stats[i].l, x + bw / 2, y + 100);
    }

    // آية اليوم (لو النص اتحمّل)
    if (verse && verse.text) {
      ctx.fillStyle = "rgba(201,168,106,.22)";
      ctx.fillRect(200, 1046, W - 400, 1.5);
      ctx.fillStyle = "#f2ece0";
      ctx.font = '400 33px "Amiri Quran", "Amiri", serif';
      var lines = wrapLines(ctx, verse.text, W - 240).slice(0, 3);
      var yy = 1108;
      for (var j = 0; j < lines.length; j++) { ctx.fillText(lines[j], cx, yy); yy += 54; }
      ctx.fillStyle = "#c9a86a";
      ctx.font = '600 24px Cairo, "Segoe UI", Tahoma, sans-serif';
      ctx.fillText(verse.ref || "", cx, yy + 6);
    }

    // التاريخ
    ctx.fillStyle = "rgba(242,236,224,.55)";
    ctx.font = '600 24px Cairo, "Segoe UI", Tahoma, sans-serif';
    ctx.fillText(d.date + (d.hijri ? "  ·  " + d.hijri : ""), cx, H - 108);
    ctx.fillStyle = "rgba(201,168,106,.85)";
    ctx.font = '700 22px Cairo, "Segoe UI", Tahoma, sans-serif';
    ctx.fillText("إذاعة القرآن الكريم — على شاشتك", cx, H - 72);
    return canvas;
  }

  function fontsReady(cb) {
    var jobs = [];
    try {
      jobs.push(document.fonts.load('700 44px Cairo', 'إذاعة القرآن الكريم حصيلة الورد 0123'));
      jobs.push(document.fonts.load('600 24px Cairo', 'من صفحة النهاردة يوم متواصل آية محفوظة أذكار'));
      jobs.push(document.fonts.load('400 33px "Amiri Quran"', 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ'));
    } catch (e) { }
    Promise.all(jobs).then(function () { cb(); }).catch(function () { cb(); });
  }

  function buildShareView() {
    var v = mk("div", "view"); v.id = "view-share";
    var head = mk("div", "vhead");
    head.innerHTML = '<button class="vback" data-sback="home" aria-label="رجوع"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button><b>شارك تقدمك</b><span class="vsp"></span>';
    v.appendChild(head);

    var hero = mk("div", "s-hero");
    hero.innerHTML = '<h2>صورة حصيلتك</h2><p>صورة جاهزة فيها ورد اليوم والمواظبة وعدد الأيام وآياتك المحفوظة — تنزلها أو ترسلها دون فتح أي برنامج آخر.</p>';
    v.appendChild(hero);

    var wrap = mk("div", "s-canvas-wrap");
    var cv = mk("canvas"); cv.id = "sShareCanvas";
    wrap.appendChild(cv); v.appendChild(wrap);

    var row = mk("div", "s-row"); row.style.marginBottom = "12px";
    var bShare = mk("button", "s-btn gold"); bShare.id = "sShareSend";
    bShare.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.4 10.8 15.6 6.3M8.4 13.2l7.2 4.5"/></svg>مشاركة';
    var bDown = mk("button", "s-btn"); bDown.id = "sShareDown";
    bDown.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 4v11M7.5 11l4.5 4.5L16.5 11M5 20h14"/></svg>تنزيل';
    row.appendChild(bShare); row.appendChild(bDown); v.appendChild(row);

    var stats = mk("div", "s-stats"); stats.id = "sShareStats";
    v.appendChild(stats);

    var note = mk("div", "s-note");
    note.innerHTML = "هذه الأرقام <b>هي نفسها</b> التي في الرئيسية: ورد اليوم، وعدد الأيام، وآيات الحفظ من المصحف. إذا كان الاتصال مقطوعًا فالصورة تُنتج عاديًا — كلها من بيانات جهازك.";
    v.appendChild(note);

    var refresh = mk("button", "s-btn"); refresh.id = "sShareRefresh";
    refresh.textContent = "حدّث الصورة";
    v.appendChild(refresh);

    document.querySelector(".wrap").appendChild(v);

    var lastVerse = null, hijriTries = 0;
    function paint() {
      var d = progressData();
      fontsReady(function () {
        drawShare(cv, d, lastVerse);
        var st = $("sShareStats");
        if (st) {
          st.innerHTML = "";
          [
            { v: num(d.today) + " / " + num(d.target), l: "ورد اليوم" },
            { v: num(d.streak) + " يوم", l: "مواظبة متواصلة" },
            { v: num(d.days), l: "يوم فيه ورد" },
            { v: num(d.memo), l: "آية محفوظة" }
          ].forEach(function (s) {
            var e = mk("div", "s-stat");
            e.appendChild(mk("b", null, s.v));
            e.appendChild(mk("span", null, s.l));
            st.appendChild(e);
          });
        }
      });
      var ent = verseEntryFor(0);
      verseText(ent.item.k, function (txt) {
        if (!txt) return;
        loadSurahs(function () {
          lastVerse = { text: txt, ref: verseLabel(ent.item.k) };
          fontsReady(function () { drawShare(cv, d, lastVerse); });
        });
      });
      /* التاريخ الهجري بيوصل بعد مواقيت الصلاة — نعيد الرسم لما يوصل */
      if (!d.hijri && hijriTries < 3) {
        hijriTries++;
        setTimeout(function () { if (document.body.contains(cv)) paint(); }, 3000);
      }
    }
    function fileName() { return "ورد-" + dateKey() + ".png"; }
    function blobOf(cb) { try { cv.toBlob(function (b) { cb(b); }, "image/png"); } catch (e) { cb(null); } }
    function download() {
      blobOf(function (b) {
        if (!b) { toast("تعذّر إنشاء الصورة على هذا المتصفح"); return; }
        var url = URL.createObjectURL(b);
        var a = mk("a"); a.href = url; a.download = fileName();
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
        toast("تم تنزيل الصورة");
      });
    }
    bDown.addEventListener("click", download);
    bShare.addEventListener("click", function () {
      blobOf(function (b) {
        if (!b) { download(); return; }
        var f = null;
        try { f = new File([b], fileName(), { type: "image/png" }); } catch (e) { f = null; }
        if (f && navigator.canShare && navigator.canShare({ files: [f] })) {
          navigator.share({ files: [f], title: "حصيلة الورد", text: "حصيلة وردي في تطبيق إذاعة القرآن الكريم" })
            .catch(function () { download(); });
        } else if (navigator.share) {
          download();
          toast("تم تنزيل الصورة — أرسلها من معرض الصور");
        } else {
          download();
        }
      });
    });
    refresh.addEventListener("click", function () { paint(); toast("تم التحديث"); });
    /* التاريخ الهجري بيوصل بعد مواقيت الصلاة — أول ما يوصل نعيد رسم الصورة */
    try {
      var hijriEl = $("hijri");
      if (hijriEl && window.MutationObserver) {
        var mo = new MutationObserver(function () { paint(); });
        mo.observe(hijriEl, { childList: true, characterData: true, subtree: true });
      }
    } catch (e) { }
    paint();

    return v;
  }

  /* ================================================================
     ٢٧ — آية اليوم + إشعار يومي
     ================================================================ */
  var VST = readJSON("qr_s_verse", { on: false, time: "08:00", last: "" });
  if (!VST || typeof VST !== "object") VST = { on: false, time: "08:00", last: "" };
  if (!VST.time) VST.time = "08:00";
  function saveVST() { writeJSON("qr_s_verse", VST); }

  var verseOff = 0;

  function notifSupported() { return ("Notification" in window); }
  function notifGranted() { return notifSupported() && Notification.permission === "granted"; }

  function showVerseNotif(item, text, ref) {
    var body = text ? text.slice(0, 150) + (text.length > 150 ? "…" : "") : "افتح التطبيق لترى آية اليوم وتفسيرها.";
    var opts = {
      body: body + "\n" + (ref || ""),
      icon: "./icon-192.png",
      badge: "./icon-192.png",
      tag: "qr-verse-of-day",
      renotify: false,
      data: { url: "./#verse" }
    };
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready.then(function (reg) {
          try { reg.showNotification("آية اليوم", opts); } catch (e) { fallback(); }
        }).catch(fallback);
      } else fallback();
    } catch (e) { fallback(); }
    function fallback() {
      try { new Notification("آية اليوم", opts); } catch (e) { }
    }
  }

  function verseNotifTick(force) {
    if (!VST.on) return;
    if (!notifGranted()) return;
    var now = new Date(), today = dateKey();
    if (!force && VST.last === today) return;
    var parts = String(VST.time || "08:00").split(":");
    var hh = +parts[0] || 0, mm = +parts[1] || 0;
    var due = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0);
    if (!force && now < due) return;
    var ent = verseEntryFor(0);
    verseText(ent.item.k, function (txt) {
      showVerseNotif(ent.item, txt, verseLabel(ent.item.k));
      if (!force) { VST.last = today; saveVST(); }
    });
  }

  function buildVerseView() {
    var v = mk("div", "view"); v.id = "view-verse";
    var head = mk("div", "vhead");
    head.innerHTML = '<button class="vback" data-sback="home" aria-label="رجوع"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button><b>آية اليوم</b><span class="vsp"></span>';
    v.appendChild(head);

    var card = mk("div", "s-verse-card"); card.id = "sVerseCard";
    card.innerHTML =
      '<div class="s-vtop"><b id="sVerseKicker">آية اليوم</b><span class="s-tag" id="sVerseTag">—</span></div>' +
      '<div class="s-verse-text" id="sVerseText">…</div>' +
      '<div class="s-verse-ref" id="sVerseRef">—</div>' +
      '<div class="s-taf" id="sVerseTaf" style="display:none"><h4>التفسير الميسر</h4><p id="sTafText"></p><button class="s-more" id="sTafMore" style="display:none">اقرأ التفسير كامل</button></div>';
    v.appendChild(card);

    var nav = mk("div", "s-row"); nav.style.marginBottom = "12px";
    var bPrev = mk("button", "s-btn ghost"); bPrev.innerHTML = "آية أمس";
    var bToday = mk("button", "s-btn gold"); bToday.innerHTML = "اليوم";
    var bNext = mk("button", "s-btn ghost"); bNext.innerHTML = "آية الغد";
    nav.appendChild(bPrev); nav.appendChild(bToday); nav.appendChild(bNext);
    v.appendChild(nav);

    var row = mk("div", "s-row"); row.style.marginBottom = "14px";
    var bCopy = mk("button", "s-btn"); bCopy.innerHTML = '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2.4"/><path d="M15 5.5H6.5A1.5 1.5 0 0 0 5 7v8.5"/></svg>نسخ';
    var bShare = mk("button", "s-btn"); bShare.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.4 10.8 15.6 6.3M8.4 13.2l7.2 4.5"/></svg>مشاركة';
    row.appendChild(bCopy); row.appendChild(bShare);
    v.appendChild(row);

    var setCard = mk("div", "card");
    setCard.innerHTML =
      '<div class="shead"><div class="stitle">إشعار يومي</div></div>' +
      '<div class="s-toggle"><div class="s-tl"><b>آية الصبح</b><span>إشعار فيه آية النهاردة مع مصدرها</span></div><div class="s-sw" id="sVerseSw" role="switch" aria-checked="false" tabindex="0"><i></i></div></div>' +
      '<div class="s-toggle"><div class="s-tl"><b>وقت الإشعار</b><span>يظهر وأنت فاتح التطبيق (مثل تنبيه الأذان)</span></div><input class="s-time" id="sVerseTime" type="time" value="08:00" aria-label="وقت إشعار آية اليوم"></div>' +
      '<div class="s-note" id="sVersePerm" style="margin-top:10px"></div>' +
      '<button class="s-btn" id="sVerseTry" style="margin-top:2px">جرّب الإشعار الآن</button>';
    v.appendChild(setCard);

    document.querySelector(".wrap").appendChild(v);

    var cur = null, tafFull = "";
    function paint(off) {
      verseOff = off;
      var ent = verseEntryFor(off);
      var kicker = $("sVerseKicker"), tag = $("sVerseTag"), vt = $("sVerseText"), vr = $("sVerseRef"), taf = $("sVerseTaf");
      if (kicker) kicker.textContent = off === 0 ? "آية اليوم" : (off < 0 ? "آية أمس" : "آية الغد");
      if (tag) tag.textContent = ent.item.t;
      if (vt) vt.textContent = "…";
      if (vr) vr.textContent = "…";
      if (taf) taf.style.display = "none";
      loadSurahs(function () {
        var lbl = verseLabel(ent.item.k);
        if (vr) vr.textContent = lbl;
        if (cur) cur.ref = lbl;
      });
      verseText(ent.item.k, function (txt) {
        cur = { text: txt, ref: verseLabel(ent.item.k), k: ent.item.k };
        if (vt) vt.textContent = txt || "تعذّر تحميل نص المصحف — جرّب مرة واحدة وأنت متصل بالإنترنت.";
      });
      tafsirOf(ent.item.k, function (tx) {
        tafFull = tx || "";
        var body = $("sTafText"), more = $("sTafMore");
        if (!tx) { if (taf) taf.style.display = "none"; return; }
        if (taf) taf.style.display = "block";
        if (body) body.textContent = tx.length > 260 ? tx.slice(0, 260) + "…" : tx;
        if (more) more.style.display = tx.length > 260 ? "inline-block" : "none";
      });
    }
    bPrev.addEventListener("click", function () { paint(verseOff - 1); });
    bNext.addEventListener("click", function () { paint(verseOff + 1); });
    bToday.addEventListener("click", function () { paint(0); });
    var more = $("sTafMore");
    if (more) more.addEventListener("click", function () {
      var body = $("sTafText");
      if (body) body.textContent = tafFull;
      more.style.display = "none";
    });
    bCopy.addEventListener("click", function () {
      if (!cur) return;
      var txt = cur.text + " — " + cur.ref;
      try {
        navigator.clipboard.writeText(txt).then(function () { toast("تم النسخ"); }, function () { toast("تعذّر النسخ"); });
      } catch (e) { toast("تعذّر النسخ"); }
    });
    bShare.addEventListener("click", function () {
      if (!cur) return;
      var txt = cur.text + "\n— " + cur.ref + "\nمن تطبيق إذاعة القرآن الكريم";
      if (navigator.share) navigator.share({ text: txt }).catch(function () { });
      else { try { navigator.clipboard.writeText(txt); toast("تم النسخ — الصقها في أي مكان"); } catch (e) { } }
    });

    function syncSet() {
      var sw = $("sVerseSw"), tm = $("sVerseTime"), perm = $("sVersePerm");
      if (sw) { sw.classList.toggle("on", !!VST.on); sw.setAttribute("aria-checked", VST.on ? "true" : "false"); }
      if (tm) tm.value = VST.time || "08:00";
      if (perm) {
        if (!notifSupported()) perm.innerHTML = "هذا المتصفح لا يدعم الإشعارات. أما الشاشة والآية فتعملان بشكل طبيعي.";
        else if (Notification.permission === "denied") perm.innerHTML = "الإشعارات مرفوضة من إعدادات المتصفح — افتحها من إعدادات الموقع.";
        else if (Notification.permission === "granted") perm.innerHTML = "الإشعارات مسموحة ✓ — <b>يظهر وأنت فاتح التطبيق</b>. على الآيفون يجب أن يكون التطبيق مضافًا إلى الشاشة الرئيسية.";
        else perm.innerHTML = "ما زال إذن الإشعارات مطلوبًا — سيُطلب عند تشغيل الزر.";
      }
    }
    var sw = $("sVerseSw");
    if (sw) {
      var toggle = function () {
        if (!VST.on) {
          if (!notifSupported()) { toast("المتصفح لا يدعم الإشعارات"); return; }
          if (Notification.permission === "default") {
            Notification.requestPermission().then(function (p) {
              if (p === "granted") { VST.on = true; saveVST(); syncSet(); toast("تم التفعيل — آية كل يوم"); }
              else { VST.on = false; saveVST(); syncSet(); toast("بدون إذن الإشعارات لن يظهر"); }
            }).catch(function () { });
            return;
          }
          if (Notification.permission !== "granted") { toast("الإشعارات مرفوضة من المتصفح"); return; }
        }
        VST.on = !VST.on; saveVST(); syncSet();
        toast(VST.on ? "تم تفعيل الإشعار اليومي" : "تم إيقاف الإشعار اليومي");
      };
      sw.addEventListener("click", toggle);
      sw.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
    }
    var tm = $("sVerseTime");
    if (tm) tm.addEventListener("change", function () {
      VST.time = tm.value || "08:00"; saveVST(); toast("تم ضبط الوقت على " + num(VST.time));
    });
    var tryBtn = $("sVerseTry");
    if (tryBtn) tryBtn.addEventListener("click", function () {
      if (!notifSupported()) { toast("المتصفح لا يدعم الإشعارات"); return; }
      if (Notification.permission === "default") {
        Notification.requestPermission().then(function (p) {
          syncSet();
          if (p === "granted") verseNotifTick(true);
        }).catch(function () { });
        return;
      }
      if (Notification.permission !== "granted") { toast("الإشعارات مرفوضة من المتصفح"); return; }
      verseNotifTick(true);
    });
    syncSet();
    paint(0);
    return v;
  }

  /* ================================================================
     ٢٨ — تحدي ٣٠ يوم
     ================================================================ */
  var CH = readJSON("qr_s_chal", { start: "" });
  if (!CH || typeof CH !== "object") CH = { start: "" };
  function saveCH() { writeJSON("qr_s_chal", CH); }
  function chalTarget() {
    var S = appS();
    var t = S && S.wird ? +S.wird.target : 0;
    return t > 0 ? t : 20;
  }
  function wirdDays() {
    var S = appS();
    return (S && S.wird && S.wird.days) ? S.wird.days : {};
  }
  function chalModel() {
    var start = CH.start ? new Date(CH.start + "T00:00:00") : null;
    var days = wirdDays(), target = chalTarget();
    var today = dateKey(), cells = [], done = 0, part = 0;
    for (var i = 0; i < 30; i++) {
      var dt = start ? addDays(start, i) : null;
      var k = dt ? dateKey(dt) : "";
      var pages = k ? (+days[k] || 0) : 0;
      var st = "future";
      if (start) {
        if (pages >= target) { st = "done"; done++; }
        else if (k === today) st = "today";
        else if (k < today) st = pages > 0 ? "part" : "miss";
        else st = "future";
        if (pages > 0 && pages < target) part++;
      } else st = "future";
      cells.push({ i: i + 1, k: k, pages: pages, st: st, isToday: k === today });
    }
    var dayNo = 0;
    if (start) dayNo = Math.max(0, Math.min(30, dayIndex(new Date()) - dayIndex(start) + 1));
    return { start: start, target: target, cells: cells, done: done, part: part, dayNo: dayNo, today: today, todayPages: (+days[today] || 0) };
  }

  function buildChallengeView() {
    var v = mk("div", "view"); v.id = "view-challenge";
    var head = mk("div", "vhead");
    head.innerHTML = '<button class="vback" data-sback="home" aria-label="رجوع"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button><b>تحدي 30 يوم</b><span class="vsp"></span>';
    v.appendChild(head);

    var hero = mk("div", "s-hero");
    hero.innerHTML = '<h2>ثلاثون يومًا على الورد</h2><p>كل يوم تسجّل وردك، وتتعلم الشبكة تلقائيًا. ويقرأ التحدي من «ورد اليوم» الذي في الرئيسية — نفس الرقم، وليس حسابًا آخر.</p>';
    v.appendChild(hero);

    var prog = mk("div", "card");
    prog.innerHTML =
      '<div class="s-chal-top">' +
      '<div class="s-ring" id="sChalRing"><b id="sChalPct">0%<small>من التحدي</small></b></div>' +
      '<div class="s-chal-info"><b id="sChalTitle">—</b><span id="sChalSub">—</span></div>' +
      '</div>' +
      '<div class="s-bar"><i id="sChalBar"></i></div>' +
      '<div class="s-note" id="sChalFoot" style="margin:8px 0 0"></div>';
    v.appendChild(prog);

    var todayCard = mk("div", "s-today-card"); todayCard.id = "sChalToday";
    todayCard.innerHTML =
      '<div class="s-tc-hd"><b id="sChalTodayTitle">ورد اليوم</b><span class="s-tag" id="sChalTodayTag">—</span></div>' +
      '<div class="s-big" id="sChalTodayNum">0<small>صفحة</small></div>' +
      '<div class="s-bar"><i id="sChalTodayBar"></i></div>' +
      '<div class="s-pages" id="sChalTodayPages"></div>' +
      '<div class="s-row" style="margin-top:10px">' +
      '<button class="s-btn gold" id="sChalPlus">+ صفحة</button>' +
      '<button class="s-btn" id="sChalMinus">− صفحة</button>' +
      '</div>';
    v.appendChild(todayCard);

    var gridCard = mk("div", "card");
    gridCard.innerHTML = '<div class="shead"><div class="stitle">الشبكة</div><span class="s-tag" id="sChalGridTag">—</span></div><div class="s-grid30" id="sChalGrid"></div>';
    v.appendChild(gridCard);

    var tgtCard = mk("div", "card");
    tgtCard.innerHTML = '<div class="shead"><div class="stitle">هدف اليوم</div><span class="s-tag" id="sChalTgtTag">—</span></div>' +
      '<div class="s-chips" id="sChalTargets" style="padding-bottom:2px"></div>' +
      '<div class="s-note" style="margin:0">الهدف هو نفس هدف «ورد اليوم» في الرئيسية — تغييره هنا يغيّره هناك.</div>';
    v.appendChild(tgtCard);

    var actions = mk("div", "s-row");
    var bStart = mk("button", "s-btn gold"); bStart.id = "sChalStart"; bStart.textContent = "ابدأ التحدي";
    var bReset = mk("button", "s-btn"); bReset.id = "sChalReset"; bReset.textContent = "ابدأ من جديد";
    actions.appendChild(bStart); actions.appendChild(bReset);
    v.appendChild(actions);

    document.querySelector(".wrap").appendChild(v);

    function render() {
      var m = chalModel();
      var pct = Math.round(m.done / 30 * 100);
      var ring = $("sChalRing");
      if (ring) ring.style.setProperty("--p", pct);
      if ($("sChalPct")) $("sChalPct").innerHTML = num(pct) + "%<small>من التحدي</small>";
      if ($("sChalTitle")) $("sChalTitle").textContent = m.start ? ("يوم " + num(Math.max(1, m.dayNo)) + " من 30") : "لم يبدأ التحدي بعد";
      var sub = "";
      if (!m.start) sub = "اضغط «ابدأ التحدي» والعدّاد يبدأ من اليوم.";
      else sub = " أكملت " + num(m.done) + " يوم · المتبقي " + num(Math.max(0, 30 - m.done)) + " يوم" + (m.part ? " · " + num(m.part) + " يوم فيه ورد ناقص" : "");
      if ($("sChalSub")) $("sChalSub").textContent = sub;
      if ($("sChalBar")) $("sChalBar").style.width = pct + "%";
      if ($("sChalFoot")) {
        $("sChalFoot").innerHTML = m.start
          ? ("بدأت في <b>" + arDate(m.start) + "</b> · الهدف <b>" + num(m.target) + "</b> صفحة في اليوم")
          : "التحدي 30 يومًا متتالية، ويُحسب كل يوم عندما يبلغ وردك الهدف.";
      }

      var tp = m.todayPages;
      if ($("sChalTodayNum")) $("sChalTodayNum").innerHTML = num(tp) + "<small>من " + num(m.target) + " صفحة</small>";
      if ($("sChalTodayBar")) $("sChalTodayBar").style.width = Math.min(100, Math.round(tp / m.target * 100)) + "%";
      if ($("sChalTodayTag")) {
        var doneToday = tp >= m.target;
        $("sChalTodayTag").textContent = doneToday ? "أكملت وردك ✓" : (tp > 0 ? "أكمل" : "لم يكتمل");
      }
      if ($("sChalTodayPages")) {
        var dIdx = m.dayNo > 0 ? m.dayNo - 1 : 0;
        var pFrom = Math.floor(dIdx * 600 / 30) + 1, pTo = Math.floor((dIdx + 1) * 600 / 30);
        $("sChalTodayPages").textContent = m.start
          ? ("إذا كنت تسير على ختمة في 30 يوم: صفحة " + num(pFrom) + " إلى " + num(pTo) + " من المصحف.")
          : "بعد أن تبدأ، هنا يظهر لك اقتراح صفحات المصحف لليوم.";
      }

      var grid = $("sChalGrid");
      if (grid) {
        grid.innerHTML = "";
        m.cells.forEach(function (c) {
          var b = mk("button", "s-day " + c.st + (c.isToday ? " today" : ""));
          b.type = "button";
          b.textContent = num(c.i);
          b.title = c.k ? (c.k + " · " + num(c.pages) + " صفحة") : "";
          b.addEventListener("click", function () {
            if (!m.start) { toast("ابدأ التحدي الأول"); return; }
            toast("يوم " + num(c.i) + (c.k ? (" — " + num(c.pages) + " من " + num(m.target) + " صفحة") : ""));
          });
          grid.appendChild(b);
        });
      }
      if ($("sChalGridTag")) $("sChalGridTag").textContent = num(m.done) + "/30";
      if ($("sChalTgtTag")) $("sChalTgtTag").textContent = num(m.target) + " صفحة";

      var tgt = $("sChalTargets");
      if (tgt) {
        tgt.innerHTML = "";
        [5, 10, 15, 20, 25, 30, 40, 60].forEach(function (n) {
          var b = mk("button", "s-chip" + (n === m.target ? " on" : ""), num(n) + " صفحة");
          b.type = "button";
          b.addEventListener("click", function () {
            var S = appS();
            if (!S || !S.wird) return;
            S.wird.target = n; saveApp();
            var wt = $("wirdTarget"); if (wt) wt.textContent = String(n);
            render(); toast("أصبح هدف اليوم " + num(n) + " صفحة");
          });
          tgt.appendChild(b);
        });
      }
      if ($("sChalStart")) $("sChalStart").style.display = m.start ? "none" : "flex";
      if ($("sChalReset")) $("sChalReset").style.display = m.start ? "flex" : "none";
    }

    function bumpWird(delta) {
      var b = delta > 0 ? $("wirdPlus") : $("wirdMinus");
      if (b) { b.click(); return; }
      var S = appS();
      if (!S || !S.wird) return;
      S.wird.days = S.wird.days || {};
      var k = dateKey(), n = (+S.wird.days[k] || 0) + delta;
      S.wird.days[k] = n < 0 ? 0 : n;
      saveApp();
    }
    if ($("sChalPlus")) $("sChalPlus").addEventListener("click", function () {
      if (!CH.start) { toast("ابدأ التحدي الأول"); return; }
      bumpWird(1);
      render();
    });
    if ($("sChalMinus")) $("sChalMinus").addEventListener("click", function () {
      if (!CH.start) { toast("ابدأ التحدي الأول"); return; }
      bumpWird(-1);
      render();
    });
    if ($("sChalStart")) $("sChalStart").addEventListener("click", function () {
      CH.start = dateKey(); saveCH(); render(); toast("التحدي بدأ — بالتوفيق");
    });
    if ($("sChalReset")) $("sChalReset").addEventListener("click", function () {
      if (!confirm("هل نبدأ التحدي من جديد؟ ستُحذف الأيام السابقة من التحدي (وردك نفسه لن يتغير).")) return;
      CH.start = dateKey(); saveCH(); render(); toast("تحدي جديد من اليوم");
    });
    render();
    v.__render = render;
    return v;
  }

  /* ================================================================
     ٢٩ — أدعية مختارة
     ================================================================ */
  var DUA_CACHE = {};

  /* أدعية نبوية من حصن المسلم — النصوص بتيجي من duas-data.js (مولّدة من
     hisnmuslim.com، مفيش حرف مكتوب بإيد). بتتضاف لنفس القسم، مش قسم تاني. */
  var DUA_EXTRA_DONE = false;
  function addHisnDuas() {
    var D = window.Q24_DUAS;
    if (DUA_EXTRA_DONE || !D || !D.groups) return;
    DUA_EXTRA_DONE = true;
    D.groups.forEach(function (g, i) {
      if (!g || !g.items || !g.items.length) return;
      DUA_CATS.push({
        id: "hisn" + i,
        name: g.g,
        items: g.items.map(function (it) { return { t: it.t, s: it.s }; })
      });
    });
  }

  function buildDuasView() {
    var v = mk("div", "view"); v.id = "view-duas";
    var head = mk("div", "vhead");
    head.innerHTML = '<button class="vback" data-sback="home" aria-label="رجوع"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button><b>أدعية مختارة</b><span class="vsp"></span>';
    v.appendChild(head);

    var hero = mk("div", "s-hero");
    hero.innerHTML = '<h2>أدعية مصنّفة</h2><p>كل دعاء هنا مصدره مكتوب أسفله: آية من المصحف بنصها الكامل، أو ذكر من أذكار التطبيق، أو دعاء نبوي من حصن المسلم. لا نص مكتوب بالتقريب.</p>';
    v.appendChild(hero);

    var chips = mk("div", "s-chips"); chips.id = "sDuaChips";
    v.appendChild(chips);
    var list = mk("div"); list.id = "sDuaList";
    v.appendChild(list);

    document.querySelector(".wrap").appendChild(v);

    addHisnDuas();
    var curCat = DUA_CATS[0].id;
    function render() {
      chips.innerHTML = "";
      DUA_CATS.forEach(function (c) {
        var b = mk("button", "s-chip" + (c.id === curCat ? " on" : ""), c.name);
        b.type = "button";
        b.addEventListener("click", function () { curCat = c.id; render(); });
        chips.appendChild(b);
      });
      list.innerHTML = "";
      var cat = DUA_CATS.filter(function (c) { return c.id === curCat; })[0];
      if (!cat) return;
      cat.items.forEach(function (it, idx) {
        var card = mk("div", "s-dua");
        var top = mk("div", "s-dtop");
        var title = mk("div", "s-dt", cat.name + " · " + num(idx + 1));
        top.appendChild(title);
        if (it.adh) {
          var a = adhById(it.adh);
          if (a && a.n > 1) top.appendChild(mk("span", "s-cnt", "× " + num(a.n)));
        }
        card.appendChild(top);
        var txt = mk("div", "s-dtxt", "…");
        card.appendChild(txt);
        var foot = mk("div", "s-dfoot");
        var src = mk("span", "s-src", "");
        foot.appendChild(src);
        var bCopy = mk("button", "s-mini", "نسخ");
        foot.appendChild(bCopy);
        card.appendChild(foot);
        list.appendChild(card);

        if (it.adh) {
          var ad = adhById(it.adh);
          if (ad) {
            txt.textContent = ad.t;
            src.textContent = "من أذكار التطبيق";
            bCopy.addEventListener("click", function () {
              try { navigator.clipboard.writeText(ad.t); toast("تم النسخ"); } catch (e) { }
            });
          } else { txt.textContent = "—"; }
          return;
        }
        if (it.t) {
          txt.textContent = it.t;
          src.textContent = it.s || "";
          bCopy.addEventListener("click", function () {
            try {
              navigator.clipboard.writeText(it.t + (it.s ? "\n— " + it.s : ""));
              toast("تم النسخ");
            } catch (e) { }
          });
          return;
        }
        var key = Array.isArray(it.k) ? it.k.join(",") : it.k;
        if (DUA_CACHE[key]) { txt.textContent = DUA_CACHE[key].t; src.textContent = DUA_CACHE[key].s; }
        else {
          verseText(it.k, function (t) {
            loadSurahs(function () {
              var label = verseLabel(Array.isArray(it.k) ? it.k : [it.k]);
              DUA_CACHE[key] = { t: t, s: label };
              txt.textContent = t || "—";
              src.textContent = label;
            });
          });
        }
        bCopy.addEventListener("click", function () {
          var t = DUA_CACHE[key] ? DUA_CACHE[key].t : "";
          if (!t) return;
          var label = DUA_CACHE[key].s;
          try { navigator.clipboard.writeText(t + "\n— " + label); toast("تم النسخ"); } catch (e) { }
        });
      });
    }
    v.__setCat = function (id) {
      if (DUA_CATS.some(function (c) { return c.id === id; })) { curCat = id; render(); }
    };
    render();
    return v;
  }

  /* ================================================================
     ٣٠ — اسأل (قاعدة offline من سلسلة قصص الأنبياء)
     ================================================================ */
  var ASK_INDEX = null;
  var STOP = {};
  ("من في هو هي هم عن علي الي الى ايه ايش ما ماذا ليه لماذا ازاي كيف امتي متي فين اين مين هل كان كانت قد لقد ان هذا هذه ذلك التي الذي وكان مع بعد قبل كل شي شيء يا ثم ولا او لو ايضا يعني قولي قول لي احكي حكايه قصه حكايات عني عنه عنها اذكر اذكرلي عايز اعرف").split(" ").forEach(function (w) { STOP[QNorm(w)] = 1; });

  function QNorm(s) {
    return String(s || "")
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
      .replace(/[^\u0621-\u064Aa-zA-Z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }
  function tokens(q) {
    return QNorm(q).split(" ").filter(function (t) { return t.length > 1 && !STOP[t]; });
  }

  function buildAskIndex() {
    if (ASK_INDEX) return ASK_INDEX;
    var idx = [];
    var stories = [];
    try { stories = (window.STORIES || []).filter(function (s) { return !/-\d+$/.test(s.id); }); } catch (e) { stories = []; }
    stories.forEach(function (s) {
      var blocks = s.blocks || [];
      var head = "";
      blocks.forEach(function (b, i) {
        if (b.t === "h") { head = b.x || ""; return; }
        var x = String(b.x || "").trim();
        if (!x) return;
        idx.push({
          id: s.id, name: s.name, epithet: s.epithet || "", head: head,
          i: i, t: b.t, x: x, r: b.r || "", n: QNorm(x)
        });
      });
    });
    var df = {};
    idx.forEach(function (e) {
      var seen = {};
      e.n.split(" ").forEach(function (w) { if (!seen[w]) { seen[w] = 1; df[w] = (df[w] || 0) + 1; } });
    });
    ASK_INDEX = { rows: idx, df: df, n: idx.length };
    return ASK_INDEX;
  }

  function scoreRow(row, toks, df, total) {
    var sc = 0;
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      if (row.n.indexOf(t) < 0) continue;
      var d = df[t] || 1;
      sc += Math.log(1 + total / d);
    }
    if (sc > 0) {
      /* ترجيح بسيط للأول (التعريف) وبالنصوص المتوسطة */
      sc += Math.max(0, 0.5 - row.i / 400);
      var len = row.x.length;
      if (len > 520) sc -= 0.35;
    }
    return sc;
  }

  function askAnswer(q, pinned) {
    var A = buildAskIndex();
    var toks = tokens(q);
    var byStory = {};
    A.rows.forEach(function (r) {
      if (pinned && r.id !== pinned) return;
      var sc = scoreRow(r, toks, A.df, A.n);
      if (!byStory[r.id]) byStory[r.id] = { id: r.id, name: r.name, epithet: r.epithet, score: 0, rows: [] };
      var st = byStory[r.id];
      if (sc > 0) { st.rows.push({ r: r, sc: sc }); st.score += sc; }
    });
    var list = Object.keys(byStory).map(function (k) { return byStory[k]; });
    // ترجيح باسم النبي لو السؤال فيه اسمه
    list.forEach(function (st) {
      var nm = QNorm(st.name + " " + st.epithet);
      toks.forEach(function (t) { if (nm.indexOf(t) >= 0) st.score += 4; });
    });
    list = list.filter(function (st) { return st.rows.length || st.score > 0; });
    list.sort(function (a, b) { return b.score - a.score; });
    var best = list[0];
    if (!best) return { story: null, blocks: [], toks: toks };
    best.rows.sort(function (a, b) { return b.sc - a.sc; });
    /* نجمّع النتيحة حسب القسم ونختار القسم الأقوى، عشان الإجابة تبقى من مكان واحد مفهوم */
    var secScore = {};
    best.rows.forEach(function (x) {
      var k = x.r.head || "_";
      secScore[k] = (secScore[k] || 0) + x.sc;
    });
    var bestSec = null, bestSecScore = -1;
    Object.keys(secScore).forEach(function (k) {
      var v = secScore[k];
      if (k.indexOf("خاتمة") >= 0 || k.indexOf("الدرس") >= 0) v *= 0.55;
      if (v > bestSecScore) { bestSecScore = v; bestSec = k; }
    });
    var secRows = best.rows.filter(function (x) { return (x.r.head || "_") === bestSec; });
    var pSec = secRows.filter(function (x) { return x.r.t === "p"; });
    var pAll = best.rows.filter(function (x) { return x.r.t === "p"; });
    var vAll = best.rows.filter(function (x) { return x.r.t === "v"; });
    var chosen = pSec.length ? pSec.slice(0, 2) : pAll.slice(0, 2);
    if (!chosen.length) chosen = best.rows.slice(0, 2);
    /* نضيف آية واحدة كدليل لو مكانها */
    if (vAll.length && chosen.length < 3) {
      var vid = {};
      chosen.forEach(function (x) { vid[x.r.i] = 1; });
      var add = vAll.filter(function (x) { return !vid[x.r.i]; })[0];
      if (add) chosen.push(add);
    }
    var picked = chosen.map(function (x) { return x.r; });
    picked.sort(function (a, b) { return a.i - b.i; });
    return { story: best, blocks: picked, toks: toks };
  }

  function askSection(storyId, headText) {
    var A = buildAskIndex();
    var rows = A.rows.filter(function (r) { return r.id === storyId; });
    if (!rows.length) return [];
    var startIdx = -1;
    if (headText) {
      for (var i = 0; i < rows.length; i++) {
        if (QNorm(rows[i].head) === QNorm(headText)) { startIdx = i; break; }
      }
      if (startIdx < 0) {
        for (var j = 0; j < rows.length; j++) {
          if (QNorm(rows[j].head).indexOf(QNorm(headText)) >= 0) { startIdx = j; break; }
        }
      }
    }
    if (startIdx < 0) return rows.slice(0, 3);
    var head = rows[startIdx].head, out = [];
    for (var k = startIdx; k < rows.length; k++) {
      if (k > startIdx && rows[k].head !== head) break;
      out.push(rows[k]);
      if (out.length >= 4) break;
    }
    return out;
  }

  var ASK_Q = [
    { q: "من آدم؟", id: "adam", h: "مقدمة" },
    { q: "لماذا رفض إبليس السجود لآدم؟", id: "adam", h: "٤ — إبليس" },
    { q: "ما حكاية الشجرة والوسوسة؟", id: "adam", h: "٥ — الجنة والشجرة" },
    { q: "كيف تاب آدم؟", id: "adam", h: "٨ — التوبة" },
    { q: "من إدريس؟", id: "idris", h: "مقدمة" },
    { q: "قصة نوح والطوفان", id: "nuh", h: "٧ — القرار" },
    { q: "كم سنة دعا نوح قومه؟", id: "nuh", h: "١ — ألف سنة إلا خمسين" },
    { q: "لماذا أغرق الله قوم نوح؟", id: "nuh", h: "٣ — الرد" },
    { q: "من هود وقومه عاد؟", id: "hud", h: "مقدمة" },
    { q: "كيف كانت نهاية قوم عاد؟", id: "hud", h: "٨ — النجاة والهلاك" },
    { q: "قصة صالح والناقة", id: "salih", h: "٢ — التكبر" },
    { q: "ماذا حدث في قوم ثمود؟", id: "salih", h: "٦ — العاقبة" },
    { q: "من إبراهيم عليه السلام؟", id: "ibrahim", h: "مقدمة" },
    { q: "إبراهيم والمواجهة مع أبيه", id: "ibrahim", h: "٣ — المواجهة مع الأب" },
    { q: "إبراهيم والقمر والشمس", id: "ibrahim", h: "٤ — القمر والشمس" },
    { q: "قصة قوم لوط", id: "lut", h: "٢ — الفاحشة" },
    { q: "من شعيب وأهل مدين؟", id: "shuaib", h: "١ — اعبُدوا الله وأوفوا الكيل" },
    { q: "إسماعيل في وادي غير زرع", id: "ismail", h: "١ — وادٍ بغير زرع" },
    { q: "قصة الذبيح والفداء", id: "ismail", h: "٤ — الفداء" },
    { q: "بشرى إسحاق", id: "ishaq", h: "١ — الضيف" },
    { q: "قصة يعقوب والقميص", id: "yaqub", h: "٣ — القميص" },
    { q: "من إلياس؟", id: "ilyas", h: "مقدمة" },
    { q: "من اليسع؟", id: "alyasa", h: "مقدمة" },
    { q: "دعاء زكريا في المحراب", id: "zakariya", h: "٢ — الدعاء الخفي" },
    { q: "قصة يحيى واسمه", id: "yahya", h: "١ — الاسم من الله" },
    { q: "معجزات عيسى عليه السلام", id: "isa", h: "٢ — الرسالة" },
    { q: "كلام عيسى في المهد", id: "isa", h: "٥ — الكلام في المهد" },
    { q: "قصة النبي محمد ﷺ", id: "muhammad", h: "مقدمة" },
    { q: "أخلاق النبي ﷺ", id: "muhammad", h: "٣ — الخلق" },
    { q: "خاتم النبيين والرحمة", id: "muhammad", h: "٥ — خاتم النبيين ورحمة" }
  ];

  function buildAskView() {
    var v = mk("div", "view"); v.id = "view-ask";
    var head = mk("div", "vhead");
    head.innerHTML = '<button class="vback" data-sback="home" aria-label="رجوع"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button><b>اسأل</b><span class="vsp"></span>';
    v.appendChild(head);

    var hero = mk("div", "s-hero");
    hero.innerHTML = '<h2>اسأل عن القصص</h2><p>قاعدة تعمل دون اتصال، مبنية على سلسلة «قصص الأنبياء» داخل التطبيق — آيات من المصحف وتفسير الميسر. لا إجابة من الخارج.</p>';
    v.appendChild(hero);

    var box = mk("div", "s-askbox");
    var inp = mk("input"); inp.id = "sAskInput"; inp.type = "search"; inp.setAttribute("placeholder", "اسأل: من نوح؟ / قصة الطوفان / أخلاق النبي"); inp.setAttribute("aria-label", "سؤال عن القصص");
    var bGo = mk("button"); bGo.id = "sAskGo"; bGo.setAttribute("aria-label", "اسأل");
    bGo.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 20.4 20.4"/></svg>';
    box.appendChild(inp); box.appendChild(bGo);
    v.appendChild(box);

    var chips = mk("div", "s-chips"); chips.id = "sAskChips";
    v.appendChild(chips);

    var ans = mk("div"); ans.id = "sAskAns";
    v.appendChild(ans);

    var note = mk("div", "s-note");
    note.innerHTML = "تُجمَّع الإجابات من نص الحلقات نفسها. وإن لم يكن السؤال موجودًا في السلسلة، فسأخبرك صريحًا بأنه غير موجود وأقترح عليك أقرب شيء.";
    v.appendChild(note);

    document.querySelector(".wrap").appendChild(v);

    function renderChips() {
      chips.innerHTML = "";
      ASK_Q.slice(0, 12).forEach(function (item) {
        var b = mk("button", "s-chip", item.q);
        b.type = "button";
        b.addEventListener("click", function () { inp.value = item.q; run(item); });
        chips.appendChild(b);
      });
    }

    function blockEl(r) {
      if (r.t === "v") {
        var d = mk("div", "s-v", r.x);
        var i = mk("i", null, r.r || "");
        d.appendChild(i);
        return d;
      }
      if (r.t === "n") {
        var p = mk("p", null, r.x);
        p.style.color = "var(--muted)";
        return p;
      }
      return mk("p", null, r.x);
    }

    function run(item) {
      var q = item && item.q ? item.q : (inp.value || "").trim();
      if (!q) { toast("اكتب سؤالك الأول"); return; }
      var res;
      if (item && item.id) {
        var rows = askSection(item.id, item.h);
        var nm = "";
        try {
          (window.STORIES || []).forEach(function (s) { if (s.id === item.id) nm = s.name; });
        } catch (e) { }
        res = { story: { id: item.id, name: nm || "", epithet: "" }, blocks: rows, toks: tokens(q) };
        if (!rows.length) res = askAnswer(q, item.id);
      } else {
        res = askAnswer(q, null);
      }
      ans.innerHTML = "";
      var card = mk("div", "s-ans");
      var headRow = mk("div", "s-ahead");
      headRow.innerHTML = '<svg viewBox="0 0 24 24" style="width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2"><circle cx="12" cy="12" r="8.4"/><path d="M12 8.2v4.4l3 1.8"/></svg>';
      headRow.appendChild(mk("span", null, "سؤالك:"));
      card.appendChild(headRow);
      var qline = mk("p", null, q);
      qline.style.fontWeight = "700";
      card.appendChild(qline);

      if (!res.blocks.length) {
        card.appendChild(mk("div", "s-none", "لا توجد إجابة لهذا السؤال في سلسلة القصص داخل التطبيق. جرّب أن تسأل باسم نبي أو بحدث: «قصة نوح»، «الطوفان»، «إبراهيم والنار»، «أخلاق النبي»."));
        ans.appendChild(card);
        return;
      }
      var nmRow = mk("div", "s-ahead");
      var nmB = mk("b", null, res.story.name || "من القصص");
      nmRow.appendChild(nmB);
      if (res.story.epithet) nmRow.appendChild(mk("span", null, "· " + res.story.epithet));
      card.appendChild(nmRow);

      res.blocks.forEach(function (r) { card.appendChild(blockEl(r)); });

      var btn = mk("button", "s-btn gold"); btn.style.marginTop = "4px";
      btn.textContent = "افتح القصة كاملة";
      btn.addEventListener("click", function () {
        try {
          if (QR.showView) QR.showView("stories");
          setTimeout(function () {
            /* القصص بترسم على دفعات (بند ١٣٣): نرسم لحد الصف المطلوب قبل ما ندوس عليه */
            if (window.QRLazy) {
              QRLazy.ensureKey(document.getElementById("storyList"), String(res.story.id).replace(/-\d+$/, ""));
              QRLazy.ensureKey(document.getElementById("storyList"), res.story.id);
            }
            var it = document.querySelector('#storyList [data-story="' + res.story.id + '"]');
            if (it) it.click();
            else toast("هذه الحلقة غير متاحة كاملة في السلسلة");
          }, 140);
        } catch (e) { }
      });
      card.appendChild(btn);
      var src = mk("div", "s-note", "المصدر: حلقة «" + (res.story.name || "") + "» من سلسلة القصص — آيات المصحف وتفسير الميسر.");
      src.style.margin = "10px 0 0";
      card.appendChild(src);
      ans.appendChild(card);
      card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    bGo.addEventListener("click", function () { run(null); });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); run(null); } });
    renderChips();
    v.__ask = function (q) { inp.value = q; run(null); };
    return v;
  }

  /* ================================================================
     المداخل + التوجيه
     ================================================================ */
  var BUILT = {};
  var BUILDERS = {
    share: buildShareView,
    verse: buildVerseView,
    challenge: buildChallengeView,
    duas: buildDuasView,
    ask: buildAskView
  };

  function sGo(name) {
    if (name !== "home" && BUILDERS[name] && !BUILT[name]) {
      try { BUILDERS[name](); BUILT[name] = true; } catch (e) { }
    }
    if (name === "home") {
      try { if (QR.showView) QR.showView("home"); return; } catch (e) { }
    }
    try { if (QR.showView) QR.showView(name); } catch (e) { }
    if (name === "challenge" && BUILT.challenge) {
      var el = $("view-challenge");
      if (el && el.__render) el.__render();
    }
  }

  function entryRow(label, view, svg) {
    var b = mk("button");
    b.type = "button";
    b.setAttribute("data-sgo", view);
    b.innerHTML = (svg || "") + label + '<span class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></span>';
    b.addEventListener("click", function () { sGo(view); });
    return b;
  }
  function injectEntries() {
    var list = document.querySelector("#view-more .morelist");
    if (list && !list.querySelector('[data-sgo="verse"]')) {
      var settingsBtn = list.querySelector('[data-view="settings"]');
      var rows = [
        entryRow("آية اليوم", "verse"),
        entryRow("تحدي 30 يوم", "challenge"),
        entryRow("أدعية مختارة", "duas"),
        entryRow("اسأل", "ask"),
        entryRow("شارك تقدمك", "share")
      ];
      rows.forEach(function (r) { if (settingsBtn) list.insertBefore(r, settingsBtn); else list.appendChild(r); });
    }

    // كارت آية اليوم في الرئيسية
    var home = $("view-home");
    var anchor = home ? (home.querySelector(".duo") || home.querySelector(".v2-tiles")) : null;
    if (home && anchor && !$("sHomeVerse")) {
      var card = mk("button", "s-home-verse"); card.id = "sHomeVerse";
      card.type = "button";
      card.innerHTML = '<div class="s-hv-top"><b>آية اليوم</b><span id="sHomeVerseTag">—</span></div><div class="s-hv-txt" id="sHomeVerseTxt">…</div><div class="s-hv-ref" id="sHomeVerseRef">—</div>';
      card.addEventListener("click", function () { sGo("verse"); });
      if (anchor.parentNode) anchor.parentNode.insertBefore(card, anchor);
      var ent = verseEntryFor(0);
      verseText(ent.item.k, function (txt) {
        if (!txt) { if (card.parentNode) card.parentNode.removeChild(card); return; }
        if ($("sHomeVerseTxt")) $("sHomeVerseTxt").textContent = txt;
        loadSurahs(function () {
          if ($("sHomeVerseRef")) $("sHomeVerseRef").textContent = verseLabel(ent.item.k);
        });
        if ($("sHomeVerseTag")) $("sHomeVerseTag").textContent = ent.item.t;
      });
    }

    // زرار «شارك تقدمك» في كارت الورد
    var plus = $("wirdPlus");
    var wirdCard = plus ? plus.closest(".card") : null;
    if (wirdCard && !$("sWirdShare")) {
      var b = mk("button", "s-btn"); b.id = "sWirdShare";
      b.style.marginTop = "10px";
      b.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.4 10.8 15.6 6.3M8.4 13.2l7.2 4.5"/></svg>شارك تقدمك كصورة';
      b.addEventListener("click", function () { sGo("share"); });
      wirdCard.appendChild(b);
    }

    // أزرار الرجوع بتاعتنا
    all("[data-sback]").forEach(function (b) {
      if (b.__sbound) return;
      b.__sbound = 1;
      b.addEventListener("click", function () { sGo(b.getAttribute("data-sback")); });
    });
  }

  /* ---------------- الإشعار اليومي ---------------- */
  function verseLoop() {
    try { verseNotifTick(false); } catch (e) { }
  }

  /* ---------------- تشغيل ---------------- */
  function init() {
    injectEntries();
    /* v192: أزرار الرجوع بتتبني من جديد مع كل رسم للشاشة (innerHTML)، فالربط مرة
       واحدة كان بيضيع — بقى فيه مستمع واحد على المستند بيغطي كل الأزرار الحالية
       واللي هتترسم بعدين. */
    if (!window.__sBackBound) {
      window.__sBackBound = 1;
      document.addEventListener("click", function (e) {
        var b = e.target && e.target.closest ? e.target.closest("[data-sback]") : null;
        if (!b) return;
        e.preventDefault();
        sGo(b.getAttribute("data-sback"));
      }, true);
    }
    var seg = (location.hash || "").replace(/^#/, "").split("/");
    var h = seg[0];
    if (h && BUILDERS[h]) {
      sGo(h);
      try {
        var rest = seg.slice(1).join("/");
        if (rest) {
          var arg = decodeURIComponent(rest);
          var el = document.getElementById("view-" + h);
          if (h === "ask" && el && el.__ask) el.__ask(arg);
          if (h === "duas" && el && el.__setCat) el.__setCat(arg);
        }
      } catch (e) { }
    }
    setTimeout(verseLoop, 4000);
    setInterval(verseLoop, 60000);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) setTimeout(verseLoop, 800);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else setTimeout(init, 0);

  /* تصدير للاختبار والتشخيص */
  window.QRS = {
    progressData: progressData,
    drawShare: drawShare,
    verseEntryFor: verseEntryFor,
    verseText: verseText,
    tafsirOf: tafsirOf,
    verseLabel: verseLabel,
    chalModel: chalModel,
    askAnswer: askAnswer,
    askSection: askSection,
    sGo: sGo,
    data: { VERSES: VERSES, DUA_CATS: DUA_CATS, ASK_Q: ASK_Q }
  };
})();

;
/* ==== reciters-data.js ==== */
/* تلاوات كاملة ومصادر صوت الآيات — بيانات مولّدة ومتحقَّق منها.
   كل لينكات التلاوات دي اتفحصت واحدة واحدة (1824 لينك: ١٦ قارئ × ١١٤ سورة)
   يوم 2026-12-25 UTC: كلها رجّعت 200/206 وبايتات صوت حقيقية.
   المصدر: واجهة mp3quran.net الرسمية (cdn.mp3quran.net) و cdn.islamic.network للآيات.
   لو احتجت تضيف قارئ: ضيفه هنا بس بعد ما تتأكد من كل سورة عنده. */
window.AX_RECITERS = [
 {id:"basit", name:"عبد الباسط عبد الصمد", server:"https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/", img:"img/reciters/basit.jpg", riwaya:"حفص عن عاصم", surahs:114},
 {id:"husary", name:"محمود خليل الحصري", server:"https://cdn.mp3quran.net/audio/mahmoud-husary/r1/", img:"img/reciters/husary.jpg", riwaya:"حفص عن عاصم", surahs:114},
 {id:"minshawi", name:"محمد صديق المنشاوي", server:"https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/", img:"img/reciters/minshawi.jpg", riwaya:"حفص عن عاصم", surahs:114},
 {id:"afasy", name:"مشاري العفاسي", server:"https://cdn.mp3quran.net/audio/mishary-alafasy/r1/", img:"img/reciters/afasy.jpg", riwaya:"حفص عن عاصم", surahs:114},
 {id:"maher", name:"ماهر المعيقلي", server:"https://cdn.mp3quran.net/audio/maher-muaiqly/r1/", img:"img/reciters/maher.jpg", riwaya:"حفص عن عاصم", surahs:114},
 {id:"sudais", name:"عبد الرحمن السديس", server:"https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/", img:"img/reciters/sudais.jpg", riwaya:"حفص عن عاصم", surahs:114},
 {id:"shuraim", name:"سعود الشريم", server:"https://cdn.mp3quran.net/audio/saud-shuraim/r1/", img:"img/reciters/shuraim.jpg", riwaya:"حفص عن عاصم", surahs:114},
 {id:"alijaber", name:"علي جابر", server:"https://cdn.mp3quran.net/audio/ali-jaber/r1/", img:"img/reciters/alijaber.jpg", riwaya:"حفص عن عاصم", surahs:114},
 {id:"ayyub", name:"محمد أيوب", server:"https://cdn.mp3quran.net/audio/muhammad-ayyub/r1/", img:"img/reciters/ayyub.jpg", riwaya:"حفص عن عاصم", surahs:114},
 {id:"saadghamdi", name:"سعد الغامدي", server:"https://cdn.mp3quran.net/audio/saad-ghamdi/r1/", img:"img/reciters/saadghamdi.jpg", riwaya:"حفص عن عاصم", surahs:114},
 {id:"ajmi", name:"أحمد بن علي العجمي", server:"https://cdn.mp3quran.net/audio/ahmad-ajmi/r1/", img:"img/reciters/ajmi.jpg", riwaya:"حفص عن عاصم", surahs:114},
 {id:"yaserdosari", name:"ياسر الدوسري", server:"https://cdn.mp3quran.net/audio/yasser-dosari/r1/", img:"img/reciters/yaserdosari.jpg", riwaya:"حفص عن عاصم", surahs:114},
 {id:"shatri", name:"أبو بكر الشاطري", server:"https://cdn.mp3quran.net/audio/abubakr-shatri/r1/", img:"img/reciters/shatri.jpg", riwaya:"حفص عن عاصم", surahs:114},
 {id:"banna", name:"محمود علي البنا", server:"https://cdn.mp3quran.net/audio/mahmoud-banna/r1/", img:"img/reciters/banna.jpg", riwaya:"حفص عن عاصم", surahs:114},
 {id:"mustafaisamil", name:"مصطفى إسماعيل", server:"https://cdn.mp3quran.net/audio/mustafa-ismail/r1/", img:"img/reciters/mustafaisamil.jpg", riwaya:"حفص عن عاصم", surahs:114},
 {id:"tablawi", name:"محمد الطبلاوي", server:"https://cdn.mp3quran.net/audio/muhammad-tablawi/r1/", img:"img/reciters/tablawi.jpg", riwaya:"حفص عن عاصم", surahs:114},
 {id:"refaat", name:"محمد رفعت", server:"https://cdn.mp3quran.net/audio/muhammad-refaat/r1/", riwaya:"حفص عن عاصم", surahs:31, rare:true, note:"تسجيلات قديمة · ٣١ سورة متاحة"},
 {id:"abdullahkamel", name:"عبدالله كامل", server:"https://cdn.mp3quran.net/audio/abdullah-kamel/r1/", riwaya:"حفص عن عاصم", surahs:114, rare:true, note:"تسجيلات قديمة · المصحف كامل"},
];

/* قرّاء آية بآية للمقارنة — نفس مصدر التطبيق في المصحف */
window.AX_AYAH = [
 {id:"ar.alafasy", name:"مشاري العفاسي", bitrate:128},
 {id:"ar.husary", name:"محمود خليل الحصري", bitrate:128},
 {id:"ar.minshawi", name:"محمد صديق المنشاوي", bitrate:128},
 {id:"ar.mahermuaiqly", name:"ماهر المعيقلي", bitrate:128},
 {id:"ar.abdulbasitmurattal", name:"عبد الباسط عبد الصمد", bitrate:64},
 {id:"ar.abdurrahmaansudais", name:"عبد الرحمن السديس", bitrate:64},
 {id:"ar.shaatree", name:"أبو بكر الشاطري", bitrate:128},
 {id:"ar.muhammadayyoub", name:"محمد أيوب", bitrate:128},
 {id:"ar.saoodshuraym", name:"سعود الشريم", bitrate:64},
 {id:"ar.hudhaify", name:"علي الحذيفي", bitrate:128},
 {id:"ar.ahmedajamy", name:"أحمد بن علي العجمي", bitrate:128},
 {id:"ar.hanirifai", name:"هاني الرفاعي", bitrate:64},
];

;
/* ==== audio-extra.js ==== */
/* =========================================================================
   المحتوى الصوتي — مسار ٣ (بنود ١١–١٥)
   -------------------------------------------------------------------------
   الملف ده مستقل عن app.js بالكامل: بيضيف نفسه على التطبيق، وبيستخدم جسر
   صغير اسمه window.QRA اللي app.js بيصدّره في آخر سطرين.

   فيه:
     ١١) تلاوات كاملة: ١٦ قارئ × ١١٤ سورة (reciters-data.js، متحقَّق من كل لينك)
     ١٢) «استمع لاحقًا»: قائمة انتظار بتشتغل ورا بعض + زرار ＋ في كل عنصر صوتي
     ١٣) مؤقت ذكي: ٥/١٠/١٥/٣٠/٦٠ دقيقة أو «بعد آخر سورة/حلقة»
     ١٤) سرعة ٠.٥×–٢× من غير تشويه (preservesPitch)
     ١٥) مقارنة قرّاء: نفس الآية بأكتر من قارئ

   قواعد ثابتة:
     - الصوت بتاع القائمة عنصر <audio> خاص بيها؛ أي تشغيل تاني في التطبيق
       بيوقفها، وأي تشغيل منها بيوقف التطبيق (مفيش صوتين مع بعض).
     - مفيش أي تعديل على حالة التطبيق إلا من خلال الجسر.
   ========================================================================= */
(function(){
"use strict";

var B = window.QRA;
if(!B || !B.audio) return;                 /* من غير الجسر: الملف بيسكت وخلاص */

var $ = function(id){ return document.getElementById(id); };
var $$ = function(sel){ return Array.prototype.slice.call(document.querySelectorAll(sel)); };

/* بند ١٣٣: QRLazy جاي من app.js. لو النسخة القديمة لسه في الكاش، بنرسم كله زي الأول. */
var QRLazy = window.QRLazy || { render: function(host, items, build){
  host.innerHTML = "";
  for(var i=0;i<items.length;i++){ var n = build(items[i], i); if(n) host.appendChild(n); }
} };

function pic(src, alt, lazy){ return (window.QR_PIC || function(s, a){ return '<img src="./' + s + '" alt="' + (a || '') + '">'; })(src, alt, lazy); }

var AR = (window.AX_RECITERS || []).slice();
var AY = (window.AX_AYAH || []).slice();
var STORIES = window.STORIES || [];

var K_Q = "qr_axq_v1", K_RATE = "qr_axrate_v1", K_SLEEP = "qr_axsleep_v1", K_CMP = "qr_axcmp_v1";

var IC_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.14v13.72c0 .8.87 1.3 1.56.9l11-6.86a1.05 1.05 0 0 0 0-1.8l-11-6.86A1.05 1.05 0 0 0 8 5.14z"/></svg>';
var IC_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.2v14H7zM13.8 5H17v14h-3.2z"/></svg>';
var IC_NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5.5v13l-9-6.5zM4.8 5H7v14H4.8z"/></svg>';
var IC_PREV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5.5v13l9-6.5zM19.2 5H17v14h2.2z"/></svg>';
var IC_BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';

/* ---------------- أدوات ---------------- */
function lsGet(k, d){ try{ var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; }catch(e){ return d; } }
function lsSet(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
function toast(m){ try{ B.toast(m); }catch(e){} }
function toAr(n){ try{ return B.toAr(n); }catch(e){ return String(n); } }
function pad3(n){ return ("00" + n).slice(-3); }
function clock(sec){
  if(!isFinite(sec) || sec < 0) sec = 0;
  var h = Math.floor(sec/3600), m = Math.floor((sec%3600)/60), s = Math.floor(sec%60);
  if(h > 0) return h + ":" + (m<10?"0":"") + m + ":" + (s<10?"0":"") + s;
  return m + ":" + (s<10?"0":"") + s;
}

/* ---------------- السور ---------------- */
var SURAHS = [];
function surahsReady(cb){
  if(SURAHS.length){ if(cb) cb(); return; }
  fetch("quran/surahs.json").then(function(r){ return r.json(); }).then(function(j){
    if(j && j.length) SURAHS = j;
    if(cb) cb();
  }).catch(function(){ if(cb) cb(); });
}
function surahMeta(n){ for(var i=0;i<SURAHS.length;i++) if(SURAHS[i].number === n) return SURAHS[i]; return null; }
function surahName(n){ var m = surahMeta(n); return m ? m.name : ("سورة " + n); }
function surahTitle(n){ var nm = surahName(n); return nm.indexOf("سورة") === 0 ? nm : "سورة " + nm; }
function ayahTotal(n){ var m = surahMeta(n); return m ? m.numberOfAyahs : 7; }
function globalAyah(s, a){ var m = surahMeta(s); return m ? ((m.start || 1) + a - 1) : 0; }

/* ---------------- بيانات ---------------- */
function recById(id){ for(var i=0;i<AR.length;i++) if(AR[i].id === id) return AR[i]; return null; }
function ayById(id){ for(var i=0;i<AY.length;i++) if(AY[i].id === id) return AY[i]; return null; }
function storyById(id){ for(var i=0;i<STORIES.length;i++) if(STORIES[i].id === id) return STORIES[i]; return null; }
function storyWithAudio(id){
  var s = storyById(id);
  if(s && s.audio) return s;
  for(var k=1;k<12;k++){ var e = storyById(id + "-" + k); if(e && e.audio) return e; }
  return s || null;
}
function stations(){ try{ return B.stations() || []; }catch(e){ return []; } }
function stationById(id){ var L = stations(); for(var i=0;i<L.length;i++) if(L[i].id === id) return L[i]; return null; }
function stationByName(nm){ var L = stations(); for(var i=0;i<L.length;i++) if(L[i].name === nm) return L[i]; return null; }

/* اسم القارئ في التطبيق ← معرّفه في كتالوج التلاوات الكاملة */
var NAME2REC = {
  "عبد الباسط عبد الصمد":"basit", "عبد الباسط عبد الصمد":"basit",
  "محمود خليل الحصري":"husary", "محمود الحصري":"husary",
  "محمد صديق المنشاوي":"minshawi", "المنشاوي":"minshawi",
  "مشاري العفاسي":"afasy", "ماهر المعيقلي":"maher",
  "عبد الرحمن السديس":"sudais"
};
function recByName(nm){ var id = NAME2REC[String(nm||"").trim()]; return id ? recById(id) : null; }

/* ---------------- عنصر صوتي ---------------- */
function itemTitle(it){
  if(!it) return "";
  if(it.k === "surah") return surahTitle(it.s);
  if(it.k === "story"){ var s = storyWithAudio(it.id); return s ? s.name : "قصة"; }
  if(it.k === "live"){ var st = stationById(it.id); return st ? st.name : "بث مباشر"; }
  if(it.k === "ayah") return surahTitle(it.s) + " · آية " + it.a;
  return "";
}
function itemSub(it){
  if(!it) return "";
  if(it.k === "surah"){ var r = recById(it.rid); return r ? r.name : ""; }
  if(it.k === "story") return "قصص الأنبياء";
  if(it.k === "live") return "بث مباشر";
  if(it.k === "ayah"){ var e = ayById(it.ed); return e ? e.name : ""; }
  return "";
}
function itemSrc(it){
  if(!it) return "";
  if(it.k === "surah"){ var r = recById(it.rid); return r ? (r.server + pad3(it.s) + ".mp3") : ""; }
  if(it.k === "story"){ var s = storyWithAudio(it.id); return (s && s.audio) ? s.audio : ""; }
  if(it.k === "live"){
    var st = stationById(it.id);
    if(!st || !st.urls || !st.urls.length) return "";
    var i = Math.min(Number(it.u) || 0, st.urls.length - 1);
    return st.urls[i];
  }
  if(it.k === "ayah"){
    var e = ayById(it.ed), g = globalAyah(it.s, it.a);
    return (e && g) ? ("https://cdn.islamic.network/quran/audio/" + e.bitrate + "/" + e.id + "/" + g + ".mp3") : "";
  }
  return "";
}
function itemKey(it){ return it ? [it.k, it.rid || it.id || it.ed || "", it.s || "", it.a || ""].join("|") : ""; }
function itemImg(it){
  if(!it) return "";
  if(it.k === "surah"){ var r = recById(it.rid); return r && r.img ? r.img : ""; }
  if(it.k === "live") return "img/tile-mushaf.jpg";
  if(it.k === "story") return "";
  return "";
}

/* ---------------- حالة القائمة ---------------- */
var Q0 = lsGet(K_Q, null) || {};
var Q = {
  now: Q0.now && Q0.now.k ? Q0.now : null,
  queue: Array.isArray(Q0.queue) ? Q0.queue.filter(function(x){ return x && x.k; }) : []
};
var hist = [];
function saveQ(){ lsSet(K_Q, {now: Q.now, queue: Q.queue}); }

/* ---------------- الصوت ---------------- */
var ax = document.createElement("audio");
ax.id = "axAudio";
ax.setAttribute("preload", "none");
ax.setAttribute("playsinline", "");
ax.style.display = "none";
document.body.appendChild(ax);

function axPlaying(){ return !ax.paused && !ax.ended && !!ax.getAttribute("src"); }

function stopOthers(){
  try{ if(B.audio && !B.audio.paused) B.stopRadio(); }catch(e){}
  try{ if(B.qAudio && !B.qAudio.paused) B.stopQuran(); }catch(e){}
  try{ var s = B.storyAudio ? B.storyAudio() : null; if(s && !s.paused) B.stopStory(); }catch(e){}
}

/* ميتاداتا وشاشة القفل: بناخدها وقت ما القائمة بتشتغل، وبنسلّمها للتطبيق
   أول ما تقف، عشان أزرار شاشة القفل تفضل مربوطة بالصوت الشغال فعلًا. */
function msOwn(){
  if(!("mediaSession" in navigator) || !navigator.mediaSession.setActionHandler) return;
  var it = Q.now; if(!it) return;
  try{
    if(typeof MediaMetadata !== "undefined"){
      navigator.mediaSession.metadata = new MediaMetadata({
        title: itemTitle(it), artist: itemSub(it), album: "القرآن الكريم"
      });
    }
  }catch(e){}
  var safe = function(n, fn){ try{ navigator.mediaSession.setActionHandler(n, fn); }catch(e){} };
  safe("play", function(){ axPlay(); });
  safe("pause", function(){ axPause(); });
  safe("nexttrack", function(){ axNext(); });
  safe("previoustrack", function(){ axPrev(); });
  safe("stop", function(){ axStop(); });
  safe("seekbackward", function(d){ var s = (d && d.seekOffset) || 10; try{ ax.currentTime = Math.max(0, ax.currentTime - s); }catch(e){} });
  safe("seekforward", function(d){ var s = (d && d.seekOffset) || 10; try{ ax.currentTime = Math.min(isFinite(ax.duration) ? ax.duration : 1e9, ax.currentTime + s); }catch(e){} });
}
function msHandBack(){ try{ if(B.msHandlers) B.msHandlers(); }catch(e){} }

function applyVol(){
  try{ var v = Number(B.state && B.state.vol); if(v >= 0) ax.volume = Math.max(0, Math.min(1, v/100)); }catch(e){}
}

function playNow(it, noHist){
  if(!it) return;
  var src = itemSrc(it);
  if(!src){ toast("هذا المصدر غير متاح الآن"); return; }
  if(Q.now && !noHist){ hist.push(Q.now); if(hist.length > 20) hist.shift(); }
  stopOthers();
  Q.now = it; saveQ();
  ax.src = src; ax.load();
  rateApply(ax); applyVol();
  var p = ax.play();
  if(p && p.catch) p.catch(function(){ toast("تعذّر تشغيل الصوت — حاول مرة أخرى"); });
  msOwn();
  renderAll();
}
function axPlay(){
  if(!Q.now){
    if(Q.queue.length){ var n = Q.queue.shift(); saveQ(); playNow(n); return; }
    toast("قائمة الانتظار فارغة — أضف عنصرًا أولًا");
    return;
  }
  if(!ax.getAttribute("src")){ playNow(Q.now, true); return; }
  stopOthers(); applyVol();
  var p = ax.play(); if(p && p.catch) p.catch(function(){});
  msOwn();
}
function axPause(){ try{ ax.pause(); }catch(e){} }
function axStop(){
  try{ ax.pause(); }catch(e){}
  try{ ax.removeAttribute("src"); ax.load(); }catch(e){}
  Q.now = null; saveQ(); msHandBack(); renderAll();
}
function axNext(auto){
  if(!Q.queue.length){ axStop(); if(auto) toast("انتهت قائمة الانتظار"); return; }
  var n = Q.queue.shift(); saveQ(); playNow(n);
}
function axPrev(){
  try{ if(ax.currentTime > 4){ ax.currentTime = 0; return; } }catch(e){}
  if(hist.length){ var p = hist.pop(); playNow(p, true); return; }
  try{ ax.currentTime = 0; }catch(e){}
}

ax.addEventListener("playing", function(){ paintMini(); renderQueue(); });
ax.addEventListener("pause", function(){ paintMini(); renderQueue(); });
ax.addEventListener("timeupdate", function(){ paintProg(); });
ax.addEventListener("durationchange", function(){ paintProg(); });
ax.addEventListener("loadedmetadata", function(){ paintProg(); });
ax.addEventListener("ended", function(){
  if(SL.mode === "item" || SL.mode === "ayah" || SL.mode === "page" || SL.pending){ axStop(); slOff(true); toast("انتهى — المؤقت أغلق الصوت"); return; }
  if(Q.queue.length){ axNext(true); return; }
  Q.now = null; saveQ(); msHandBack(); renderAll();
  toast("انتهت قائمة الانتظار");
});
ax.addEventListener("error", function(){
  var it = Q.now; if(!it) return;
  if(it.k === "live"){
    var st = stationById(it.id);
    var next = (Number(it.u) || 0) + 1;
    if(st && st.urls && next < st.urls.length){
      it.u = next; Q.now = it; saveQ();
      ax.src = st.urls[next]; ax.load();
      var p = ax.play(); if(p && p.catch) p.catch(function(){});
      return;
    }
  }
  toast("تعذّر تحميل الصوت — جرّب مصدرًا آخر");
  axStop();
});

/* أي صوت تاني في التطبيق يشتغل ← القائمة تسكت (من غير ما تتمسح) */
document.addEventListener("play", function(e){
  var t = e.target;
  if(t && t.tagName === "AUDIO" && t !== ax && !ax.paused){
    try{ ax.pause(); }catch(err){}
  }
}, true);

/* ---------------- السرعة ---------------- */
var RT = Number(lsGet(K_RATE, 1)) || 1;
function rateApply(el){
  if(!el) return;
  try{
    el.preservesPitch = true;
    el.webkitPreservesPitch = true;
    el.mozPreservesPitch = true;
    el.playbackRate = RT;
  }catch(e){}
}
function rateSet(r, quiet){
  RT = Number(r) || 1;
  lsSet(K_RATE, RT);
  rateApply(ax);
  try{ rateApply(B.audio); }catch(e){}
  try{ rateApply(B.qAudio); }catch(e){}
  try{ var s = B.storyAudio ? B.storyAudio() : null; if(s) rateApply(s); }catch(e){}
  try{ B.rate(RT); }catch(e){}
  renderRate();
  if(!quiet) toast("السرعة " + (RT === 1 ? "عادية" : String(RT).replace(".", ".") + "×"));
}
document.addEventListener("play", function(e){
  var t = e.target;
  if(t && t.tagName === "AUDIO") rateApply(t);
}, true);

/* ---------------- المؤقت الذكي ---------------- */
var SL = lsGet(K_SLEEP, {mode:"off", end:0, min:0, pending:false});
if(!SL || typeof SL !== "object") SL = {mode:"off", end:0, min:0, pending:false};
if(typeof SL.pending !== "boolean") SL.pending = false;
if(SL.mode === "min" && !(SL.end > Date.now())) SL = {mode:"off", end:0, min:0};

function slSave(){ lsSet(K_SLEEP, SL); }
function slRemain(){ return SL.mode === "min" ? Math.max(0, SL.end - Date.now()) : 0; }
function slSetMin(m){
  SL = {mode:"min", end: Date.now() + m*60000, min:m};
  slSave();
  try{ B.cancelSleep(); }catch(e){}          /* مؤقت واحد بس في التطبيق */
  renderSleep();
  toast("سيتوقف الصوت بعد " + toAr(m) + " دقيقة");
}
function slSetEnd(mode){
  SL = {mode: mode || "item", end:0, min:0, pending:false};
  slSave();
  try{ B.cancelSleep(); }catch(e){}
  renderSleep();
  toast(mode === "ayah" ? "سيتوقف الصوت بعد آخر آية"
      : mode === "page" ? "سيتوقف الصوت بعد آخر صفحة"
      : "سيتوقف الصوت بعد آخر سورة/حلقة");
}
function slSetItem(){ slSetEnd("item"); }
function quranPlaying(){ try{ return !!(B.qAudio && !B.qAudio.paused); }catch(e){ return false; } }
function slOff(silent){
  SL = {mode:"off", end:0, min:0};
  slSave();
  renderSleep();
  if(!silent) toast("أُلغي المؤقت");
}
function slFire(){
  slOff(true);
  try{ axStop(); }catch(e){}
  try{ if(B.audio && !B.audio.paused) B.stopRadio(); }catch(e){}
  try{ if(B.qAudio && !B.qAudio.paused) B.stopQuran(); }catch(e){}
  try{ var s = B.storyAudio ? B.storyAudio() : null; if(s && !s.paused) B.stopStory(); }catch(e){}
  toast("انتهى المؤقت — توقف الصوت");
}
setInterval(function(){
  if(SL.mode === "min"){
    if(Date.now() >= SL.end){
      /* v253: لو المصحف شغال بنستنى آخر الآية بدل ما نقطعها في نصها */
      if(quranPlaying()){ if(!SL.pending){ SL.pending = true; slSave(); renderSleep(); } }
      else slFire();
    }
    else renderSleepNote();
  }
}, 1000);
/* v253: app.js بينده الدالة دي لما آية تخلص، وقبل ما يكمّل للي بعدها */
window.__qaBoundary = function(info){
  if(SL.mode === "off" && !SL.pending) return false;
  if(SL.mode === "ayah"){ slFire(); return true; }
  if(SL.mode === "page"){
    if(!info.nextAyah || (info.nextPage && info.page && info.nextPage !== info.page)){ slFire(); return true; }
    return false;
  }
  if(SL.mode === "item"){ if(!info.nextAyah){ slFire(); return true; } return false; }
  if(SL.pending){ slFire(); return true; }
  return false;
};
/* «بعد آخر سورة»: التطبيق نفسه لما يخلص سورة بيقلب على اللي بعدها — بنوقفه */
try{
  B.audio.addEventListener("ended", function(){
    if(SL.mode === "item" && !axPlaying()){ slFire(); }
  });
}catch(e){}

/* ---------------- شرائح وصفحات ---------------- */
function esc(s){
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

var VIEWS_HTML =
  '<div class="view" id="view-recitations">' +
    '<div class="vhead"><button class="vback" data-axgo="home" aria-label="رجوع">' + IC_BACK + '</button><b>تلاوات كاملة</b><span class="vsp"></span></div>' +
    '<div class="ax-note">المصحف كامل بصوت ' + toAr(AR.length) + ' قارئ. اختر القارئ، ثم السورة. كل التلاوات من مصدر عام مجاني، ومتأكدين من كل سورة فيه واحدة واحدة.</div>' +
    '<div class="ax-quick" id="axQuick"></div>' +
    '<div class="ax-sbox"><input id="axRecSearch" type="search" autocomplete="off" placeholder="دوّر على قارئ…" aria-label="بحث عن قارئ"><button id="axRecClear" aria-label="مسح البحث" hidden>×</button></div>' +
    '<div class="ax-quick" id="axRareChips" role="group" aria-label="تصفية القرّاء"><button class="chip on" data-rare="all">كل القرّاء</button><button class="chip" data-rare="rare">نادر وقديم</button></div>' +
    '<div id="axRecList"></div>' +
  '</div>' +
  '<div class="view" id="view-queue">' +
    '<div class="vhead"><button class="vback" data-axgo="home" aria-label="رجوع">' + IC_BACK + '</button><b>استمع لاحقًا</b><span class="vsp"></span></div>' +
    '<div class="card ax-now" id="axNowCard"></div>' +
    '<div class="card">' +
      '<div class="shead"><div class="stitle">القائمة</div><div class="smeta" id="axQMeta">—</div></div>' +
      '<div id="axQList"></div>' +
      '<div class="ax-qacts" style="margin-top:10px">' +
        '<button class="ax-btn" id="axQPlay">شغّل القائمة</button>' +
        '<button class="ax-btn ghost" id="axQClear">امسح الكل</button>' +
      '</div>' +
    '</div>' +
  '</div>' +
  '<div class="view" id="view-compare">' +
    '<div class="vhead"><button class="vback" data-axgo="home" aria-label="رجوع">' + IC_BACK + '</button><b>قارن القرّاء</b><span class="vsp"></span></div>' +
    '<div class="ax-note">الآية نفسها بأكثر من قارئ. اختر السورة والآية، وعلّم على القرّاء الذين تريد سماعهم، ثم اسمعهم واحدًا بعد الآخر.</div>' +
    '<div class="card">' +
      '<div class="ax-cmp-picks"><select id="axCmpSurah" aria-label="السورة"></select><select id="axCmpAyah" aria-label="الآية"></select></div>' +
      '<div class="ax-quick" id="axCmpQuick"></div>' +
      '<div class="ax-verse" id="axCmpVerse" hidden></div>' +
      '<div class="ax-cmp-list" id="axCmpList"></div>' +
      '<div class="ax-qacts">' +
        '<button class="ax-btn" id="axCmpAll">شغّلهم واحدًا بعد الآخر</button>' +
        '<button class="ax-btn ghost" id="axCmpQueue">أضفهم للقائمة</button>' +
      '</div>' +
    '</div>' +
  '</div>';

var MINI_HTML =
  '<div class="ax-mini" id="axMini">' +
    '<button class="ax-mb play" id="axMiniPlay" aria-label="تشغيل/إيقاف">' + IC_PLAY + '</button>' +
    '<button class="ax-mb" id="axMiniNext" aria-label="اللي بعده">' + IC_NEXT + '</button>' +
    '<div class="ax-mt" id="axMiniOpen"><b id="axMiniTitle">—</b><span id="axMiniSub">—</span></div>' +
    '<button class="ax-mb ax-x" id="axMiniClose" aria-label="إيقاف وإخفاء المشغّل">✕</button>' +
    '<div class="ax-prog"><i id="axMiniProg"></i></div>' +
  '</div>';

try{
  var st = document.createElement("style");
  st.id = "axRareCss";
  st.textContent = ".ax-rare{display:inline-block;margin-inline-start:6px;padding:1px 7px;border-radius:999px;" +
    "border:1px solid rgba(46,154,144,.5);background:rgba(46,154,144,.14);font-size:10px;font-weight:700;vertical-align:middle}";
  (document.head || document.documentElement).appendChild(st);
}catch(e){}

function injectUI(){
  var wrap = document.querySelector(".wrap");
  if(!wrap) return;
  var nav = wrap.querySelector("nav.nav");
  var host = document.createElement("div");
  host.innerHTML = VIEWS_HTML;
  while(host.firstChild){
    var n = host.firstChild;
    if(nav) wrap.insertBefore(n, nav); else wrap.appendChild(n);
  }
  document.body.insertAdjacentHTML("beforeend", MINI_HTML);

  /* شريط المداخل في صفحة الإذاعات */
  var radio = $("view-radio");
  if(radio){
    var head = radio.querySelector(".viewhead");
    var strip = document.createElement("div");
    strip.className = "ax-nav";
    strip.innerHTML =
      '<button data-axgo="recitations">تلاوات كاملة<span class="n">' + toAr(AR.length) + ' قارئ</span></button>' +
      '<button data-axgo="queue">استمع لاحقاً<span class="badge" id="axNavBadge" hidden>0</span></button>' +
      '<button data-axgo="compare">قارن القرّاء<span class="n">نفس الآية</span></button>';
    if(head && head.nextSibling) radio.insertBefore(strip, head.nextSibling);
    else radio.insertBefore(strip, radio.firstChild);
  }

  /* المؤقت الذكي + السرعة جوه كارت المشغل */
  var player = document.querySelector("#view-radio .card.player");
  if(player){
    /* صفوف التطبيق القديمة بتتبدل بصفوف أوسع في نفس المكان:
       المؤقت بقى ٥/١٠/١٥/٣٠/٦٠ + «آخر سورة»، والسرعة بقت ٠٫٥×–٢× */
    var oldSleep = $("sleepRow");
    if(oldSleep) oldSleep.style.display = "none";
    var oldNote = $("sleepNote");
    if(oldNote) oldNote.style.display = "none";
    var oldSpeed = $("speedRow");
    if(oldSpeed) oldSpeed.style.display = "none";

    var box = document.createElement("div");
    box.id = "axTimerBox";
    box.innerHTML =
      '<div class="ax-sleeplbl">مؤقت الإيقاف <span>(دقائق)</span></div>' +
      '<div class="sleeprow" id="axSleepRow" role="group" aria-label="مؤقت الإيقاف">' +
        '<button class="chip" data-axmin="5">5</button>' +
        '<button class="chip" data-axmin="10">10</button>' +
        '<button class="chip" data-axmin="15">15</button>' +
        '<button class="chip" data-axmin="30">30</button>' +
        '<button class="chip" data-axmin="60">60</button>' +
        '<button class="chip" data-axend="item">آخر سورة</button>' +
        '<button class="chip" data-axend="ayah">آخر آية</button>' +
        '<button class="chip" data-axend="page">آخر صفحة</button>' +
        '<button class="chip" data-axmin="0">إلغاء</button>' +
      '</div>' +
      '<div class="ax-sleepnote" id="axSleepNote"></div>' +
      '<div class="speedrow" id="axSpeedRow" role="group" aria-label="سرعة الصوت">' +
        '<span class="speedlbl">السرعة</span>' +
        '<button class="spchip" data-axr="0.5">0.5×</button>' +
        '<button class="spchip" data-axr="0.75">0.75×</button>' +
        '<button class="spchip sel" data-axr="1">1×</button>' +
        '<button class="spchip" data-axr="1.25">1.25×</button>' +
        '<button class="spchip" data-axr="1.5">1.5×</button>' +
        '<button class="spchip" data-axr="1.75">1.75×</button>' +
        '<button class="spchip" data-axr="2">2×</button>' +
      '</div>';
    player.appendChild(box);
  }

  /* مداخل في «المزيد» */
  var more = document.querySelector("#view-more .morelist");
  if(more){
    var add = function(label, view){
      var b = document.createElement("button");
      b.setAttribute("data-axgo", view);
      b.innerHTML = label + '<span class="chev">' + IC_BACK + '</span>';
      more.appendChild(b);
    };
    add("تلاوات كاملة", "recitations");
    add("استمع لاحقاً", "queue");
    add("قارن القرّاء", "compare");
  }

  /* مشغّل القائمة العائم */
  $("axMiniPlay").addEventListener("click", function(e){
    e.stopPropagation();
    if(ax.paused) axPlay(); else axPause();
  });
  $("axMiniNext").addEventListener("click", function(e){ e.stopPropagation(); axNext(); });
  $("axMiniOpen").addEventListener("click", function(){ go("queue"); });

  document.addEventListener("click", function(e){
    var t = e.target && e.target.closest ? e.target.closest("[data-axgo]") : null;
    if(!t) return;
    e.preventDefault();
    go(t.getAttribute("data-axgo"));
  });
}

function go(view){
  try{ B.showView(view); }catch(e){}
  if(view === "queue") renderQueue();
  if(view === "recitations") renderRecList();
  if(view === "compare") renderCompare();
  paintMini();
}

/* ---------------- التلاوات الكاملة (بند ١١) ---------------- */
var openPanel = null;

function quickPresets(){
  var host = $("axQuick");
  if(!host) return;
  var list = [
    {rid:"basit", s:2, label:"البقرة بصوت عبد الباسط"},
    {rid:"husary", s:36, label:"يس بصوت الحصري"},
    {rid:"minshawi", s:55, label:"الرحمن بصوت المنشاوي"},
    {rid:"afasy", s:67, label:"الملك بصوت العفاسي"},
    {rid:"sudais", s:18, label:"الكهف بصوت السديس"},
    {rid:"shuraim", s:1, label:"الفاتحة بصوت الشريم"}
  ];
  host.innerHTML = "";
  list.forEach(function(p){
    var r = recById(p.rid); if(!r) return;
    var b = document.createElement("button");
    b.className = "chip";
    b.textContent = p.label;
    b.addEventListener("click", function(){
      playNow({k:"surah", rid:p.rid, s:p.s});
      toast("بيشغّل " + surahTitle(p.s) + " — " + r.name);
    });
    host.appendChild(b);
  });
}

function surahOptions(sel, picked, max){
  sel.innerHTML = "";
  SURAHS.filter(function(s){ return !max || s.number <= max; }).forEach(function(s){
    var o = document.createElement("option");
    o.value = String(s.number);
    o.textContent = s.number + " — " + s.name;
    sel.appendChild(o);
  });
  if(picked) sel.value = String(picked);
}

var RARE_ONLY = false;                       /* بند ٧٦: فلتر «نادر وقديم» */
function renderRecList(){
  var host = $("axRecList");
  if(!host) return;
  var q = String(($("axRecSearch") && $("axRecSearch").value) || "").trim();
  /* بند ١٣٣: القايمة بتترسم على دفعات (٢٠ + الباقي مع السكرول).
     البحث فوق بيفلتر على AR كلها قبل الرسم، مش على اللي اترسم بس. */
  var list = AR.filter(function(r){ return (!q || r.name.indexOf(q) > -1) && (!RARE_ONLY || r.rare); });
  if(!list.length){ host.innerHTML = '<div class="ax-empty">لا يوجد قارئ بهذا الاسم.</div>'; return; }
  QRLazy.render(host, list, function(r){
    var card = document.createElement("div");
    card.className = "ax-rec";
    card.setAttribute("data-rid", r.id);
    card.innerHTML =
      '<div class="ax-rp">' + (r.img ? pic(r.img, "") : '<span>۩</span>') + '</div>' +
      '<div class="ax-rm"><b>' + esc(r.name) + (r.rare ? ' <span class="ax-rare">نادر</span>' : '') + '</b><span>' + esc(r.riwaya) + ' · ' + (r.rare && r.surahs < 114 ? esc(r.note || (r.surahs + ' سورة متاحة')) : 'المصحف كامل') + '</span></div>' +
      '<div class="ax-chev">▾</div>';
    var panel = document.createElement("div");
    panel.className = "ax-panel";
    panel.hidden = true;
    panel.innerHTML =
      '<div class="ax-row"><select class="ax-ssel" aria-label="اختر السورة"></select></div>' +
      '<div class="ax-qacts">' +
        '<button class="ax-btn" data-a="play">اسمع</button>' +
        '<button class="ax-btn ghost" data-a="queue">＋ استمع لاحقًا</button>' +
      '</div>';
    var built = false;
    card.addEventListener("click", function(){
      var wasOpen = !panel.hidden;
      if(openPanel && openPanel !== panel){ openPanel.hidden = true; var oc = openPanel.__card; if(oc) oc.classList.remove("on"); }
      if(!built){ surahOptions(panel.querySelector(".ax-ssel"), 1, r.surahs); built = true; }
      panel.hidden = wasOpen;
      card.classList.toggle("on", !wasOpen);
      openPanel = wasOpen ? null : panel;
      panel.__card = card;
    });
    panel.querySelector('[data-a="play"]').addEventListener("click", function(e){
      e.stopPropagation();
      var s = Number(panel.querySelector(".ax-ssel").value) || 1;
      playNow({k:"surah", rid:r.id, s:s});
    });
    panel.querySelector('[data-a="queue"]').addEventListener("click", function(e){
      e.stopPropagation();
      var s = Number(panel.querySelector(".ax-ssel").value) || 1;
      addItem({k:"surah", rid:r.id, s:s});
    });
    var frag = document.createDocumentFragment();
    frag.appendChild(card);
    frag.appendChild(panel);
    return frag;
  }, {key:function(r){ return r.id; }});
}

/* ---------------- قائمة الانتظار (بند ١٢) ---------------- */
function addItem(it){
  if(!it) return;
  var src = itemSrc(it);
  if(!src){ toast("هذا العنصر غير متاح"); return; }
  var k = itemKey(it);
  for(var i=0;i<Q.queue.length;i++){
    if(itemKey(Q.queue[i]) === k){ toast("هذا العنصر موجود في القائمة"); return; }
  }
  Q.queue.push(it);
  saveQ();
  renderQueue(); paintMini(); renderNavBadges();
  toast("اتضاف للاستماع لاحقاً · " + itemTitle(it));
}
function removeAt(i){
  if(i < 0 || i >= Q.queue.length) return;
  var t = itemTitle(Q.queue[i]);
  Q.queue.splice(i, 1);
  saveQ(); renderQueue(); paintMini(); renderNavBadges();
  toast("اتشال · " + t);
}
function moveAt(i, d){
  var j = i + d;
  if(i < 0 || j < 0 || i >= Q.queue.length || j >= Q.queue.length) return;
  var t = Q.queue[i]; Q.queue[i] = Q.queue[j]; Q.queue[j] = t;
  saveQ(); renderQueue();
}

function renderQueue(){
  var card = $("axNowCard");
  if(card){
    var it = Q.now;
    if(!it || !itemSrc(it)){
      card.innerHTML = '<div class="ax-empty">لا يوجد شيء يعمل الآن.<br>أضف تلاوة أو قصة أو إذاعة من ＋ وابدأ.</div>';
    } else {
      var live = it.k === "live";
      var img = itemImg(it);
      card.innerHTML =
        '<div class="ax-nh">' +
          '<div class="ax-rp">' + (img ? pic(img, "", false) : '<span>۩</span>') + '</div>' +
          '<div class="ax-nt"><b>' + esc(itemTitle(it)) + '</b><span>' + esc(itemSub(it)) + '</span></div>' +
        '</div>' +
        '<div class="ax-bar' + (live ? " live" : "") + '"><i id="axNowProg"></i></div>' +
        '<div class="ax-times"><span id="axNowCur">' + (live ? "" : "0:00") + '</span><span id="axNowDur">' + (live ? "بث مباشر" : "0:00") + '</span></div>' +
        '<div class="ax-nctl">' +
          '<button class="ax-mb" id="axPrevBtn" aria-label="اللي قبله">' + IC_PREV + '</button>' +
          '<button class="ax-mb play" id="axPlayBtn" aria-label="تشغيل/إيقاف">' + (axPlaying() ? IC_PAUSE : IC_PLAY) + '</button>' +
          '<button class="ax-mb" id="axNextBtn" aria-label="اللي بعده">' + IC_NEXT + '</button>' +
        '</div>';
      $("axPlayBtn").addEventListener("click", function(){ if(ax.paused) axPlay(); else axPause(); });
      $("axNextBtn").addEventListener("click", function(){ axNext(); });
      $("axPrevBtn").addEventListener("click", function(){ axPrev(); });
    }
  }
  var host = $("axQList");
  if(host){
    host.innerHTML = "";
    if(!Q.queue.length){
      host.innerHTML = '<div class="ax-empty">القائمة فارغة. اضغط ＋ بجوار أي تلاوة أو قصة أو إذاعة لتُضاف هنا.</div>';
    } else {
      Q.queue.forEach(function(it, i){
        var row = document.createElement("div");
        row.className = "ax-qrow";
        row.innerHTML =
          '<div class="ax-qt"><div class="ax-qh"><span class="ax-qi">' + (i+1) + '</span><b>' + esc(itemTitle(it)) + '</b></div><span>' + esc(itemSub(it)) + '</span></div>' +
          '<button class="ax-mv" data-mv="-1" aria-label="اطلع فوق">▲</button>' +
          '<button class="ax-mv" data-mv="1" aria-label="انزل تحت">▼</button>' +
          '<button class="ax-x" aria-label="شيل من القائمة">✕</button>';
        row.querySelector(".ax-qt").addEventListener("click", function(){
          var item = Q.queue.splice(i, 1)[0];
          saveQ(); playNow(item);
        });
        row.querySelector(".ax-x").addEventListener("click", function(e){ e.stopPropagation(); removeAt(i); });
        Array.prototype.forEach.call(row.querySelectorAll(".ax-mv"), function(b){
          b.addEventListener("click", function(e){ e.stopPropagation(); moveAt(i, Number(b.getAttribute("data-mv"))); });
        });
        host.appendChild(row);
      });
    }
  }
  var meta = $("axQMeta");
  if(meta) meta.textContent = countLabel(Q.queue.length);
  paintProg();
  renderNavBadges();
}

function countLabel(n){
  if(!n) return "فاضية";
  if(n === 1) return "عنصر واحد";
  if(n === 2) return "عنصرين";
  if(n <= 10) return toAr(n) + " عناصر";
  return toAr(n) + " عنصر";
}
function renderNavBadges(){
  var b = $("axNavBadge");
  if(!b) return;
  if(Q.queue.length){ b.hidden = false; b.textContent = toAr(Q.queue.length); }
  else b.hidden = true;
}

function paintMini(){
  var m = $("axMini");
  if(!m) return;
  /* v250: الشريط بيفضل ظاهر طول ما فيه حاجة متحمّلة — قبل كده كان بيختفي
     أول ما المستخدم يعمل إيقاف مؤقت، فمكانش يلاقي زرار يكمّل بيه. */
  var show = !!Q.now && !(document.querySelector("#view-queue") || {}).classList.contains("active");
  if(show && document.querySelector(".view.active") && document.querySelector(".view.active").id === "view-queue") show = false;
  m.classList.toggle("show", !!show);
  var t = $("axMiniTitle"), s = $("axMiniSub"), p = $("axMiniPlay");
  if(t) t.textContent = itemTitle(Q.now);
  if(s) s.textContent = itemSub(Q.now);
  if(p) p.innerHTML = axPlaying() ? IC_PAUSE : IC_PLAY;
  paintProg();
}
function paintProg(){
  var d = ax.duration, c = ax.currentTime || 0;
  var live = Q.now && Q.now.k === "live";
  var pct = (isFinite(d) && d > 0) ? Math.min(100, c/d*100) : 0;
  var mp = $("axMiniProg");
  if(mp) mp.style.width = live ? "100%" : pct + "%";
  var np = $("axNowProg");
  if(np) np.style.width = live ? "100%" : pct + "%";
  var cur = $("axNowCur"), dur = $("axNowDur");
  if(cur) cur.textContent = live ? "" : clock(c);
  if(dur && !live) dur.textContent = isFinite(d) ? clock(d) : "0:00";
}

function renderAll(){
  renderQueue();
  paintMini();
  renderNavBadges();
  renderSleep();
  renderRate();
}

/* ---------------- المؤقت: واجهة ---------------- */
function renderSleep(){
  $$("#axSleepRow .chip").forEach(function(c){
    var m = Number(c.getAttribute("data-axmin"));
    var end = c.getAttribute("data-axend");
    var sel = false;
    if(end) sel = (SL.mode === end);
    else if(m === 0) sel = false;
    else sel = (SL.mode === "min" && SL.min === m);
    c.classList.toggle("sel", sel);
  });
  renderSleepNote();
}
function renderSleepNote(){
  var n = $("axSleepNote");
  if(!n) return;
  if(SL.mode === "min"){
    var r = slRemain();
    var m = Math.floor(r/60000), s = Math.floor((r%60000)/1000);
    n.textContent = "المؤقت يعمل — المتبقي " + m + ":" + (s<10?"0":"") + s;
  } else if(SL.mode === "item"){
    n.textContent = "سيتوقف الصوت بعد آخر سورة أو حلقة";
  } else if(SL.mode === "ayah"){
    n.textContent = "سيتوقف الصوت بعد آخر آية";
  } else if(SL.mode === "page"){
    n.textContent = "سيتوقف الصوت بعد آخر صفحة";
  } else {
    n.textContent = "";
  }
  if(SL.pending) n.textContent = "المؤقت خلص — هيوقف بعد آخر آية";
}
function renderRate(){
  $$("#axSpeedRow .spchip").forEach(function(c){
    c.classList.toggle("sel", Math.abs((Number(c.getAttribute("data-axr")) || 1) - RT) < 0.01);
  });
}

/* ---------------- المقارنة (بند ١٥) ---------------- */
var CMP0 = lsGet(K_CMP, null) || {};
var CMP = {
  s: Number(CMP0.s) || 2,
  a: Number(CMP0.a) || 255,
  eds: Array.isArray(CMP0.eds) && CMP0.eds.length ? CMP0.eds : ["ar.alafasy", "ar.husary", "ar.abdulbasitmurattal"]
};
function cmpSave(){ lsSet(K_CMP, CMP); }

var BUNDLE = null, bundleQ = null;
function loadBundle(cb){
  if(BUNDLE){ cb(); return; }
  if(bundleQ){ bundleQ.push(cb); return; }
  bundleQ = [cb];
  fetch("quran/text/uthmani.json").then(function(r){ return r.json(); }).then(function(j){
    BUNDLE = j || {surahs:{}};
    var L = bundleQ; bundleQ = null;
    L.forEach(function(f){ try{ f(); }catch(e){} });
  }).catch(function(){
    BUNDLE = {surahs:{}};
    var L = bundleQ; bundleQ = null;
    L.forEach(function(f){ try{ f(); }catch(e){} });
  });
}
function verseText(s, a){
  if(!BUNDLE || !BUNDLE.surahs) return "";
  var su = BUNDLE.surahs[String(s)];
  if(!su || !su.verses) return "";
  var v = su.verses[a-1];
  return v ? v.text_uthmani : "";
}

function renderCmpAyahs(){
  var sel = $("axCmpAyah");
  if(!sel) return;
  var n = ayahTotal(CMP.s);
  sel.innerHTML = "";
  for(var i=1;i<=n;i++){
    var o = document.createElement("option");
    o.value = String(i);
    o.textContent = "آية " + i;
    sel.appendChild(o);
  }
  if(CMP.a > n) CMP.a = 1;
  sel.value = String(CMP.a);
}
function renderCmpVerse(){
  var box = $("axCmpVerse");
  if(!box) return;
  var t = verseText(CMP.s, CMP.a);
  if(!t){ box.hidden = true; return; }
  box.hidden = false;
  box.innerHTML = t + '<span class="ax-ref">' + esc(surahTitle(CMP.s)) + " · آية " + CMP.a + '</span>';
}
function renderCompare(){
  var ss = $("axCmpSurah");
  if(!ss) return;
  if(!ss.options.length){
    surahOptions(ss, CMP.s);
    ss.addEventListener("change", function(){
      CMP.s = Number(ss.value) || 1; CMP.a = 1; cmpSave();
      renderCmpAyahs(); renderCmpVerse(); paintCmpQuick();
    });
  } else {
    ss.value = String(CMP.s);
  }
  var as = $("axCmpAyah");
  if(as && !as.options.length){
    renderCmpAyahs();
    as.addEventListener("change", function(){
      CMP.a = Number(as.value) || 1; cmpSave();
      renderCmpVerse(); paintCmpQuick();
    });
  } else if(as){
    as.value = String(CMP.a);
  }
  paintCmpQuick();
  renderCmpVerse();
  loadBundle(renderCmpVerse);

  var host = $("axCmpList");
  if(host){
    host.innerHTML = "";
    AY.forEach(function(e){
      var on = CMP.eds.indexOf(e.id) > -1;
      var row = document.createElement("div");
      row.className = "ax-cmp-row" + (on ? " on" : "");
      row.innerHTML =
        '<button class="ax-ck" aria-label="اختار للمقارنة">' + (on ? "✓" : "") + '</button>' +
        '<div class="ax-cn">' + esc(e.name) + '</div>' +
        '<button class="ax-add" aria-label="أضف للاستماع لاحقاً">＋</button>' +
        '<button class="ax-cp" aria-label="اسمع الآية">' + IC_PLAY + '</button>';
      row.querySelector(".ax-ck").addEventListener("click", function(){
        var i = CMP.eds.indexOf(e.id);
        if(i > -1) CMP.eds.splice(i, 1); else CMP.eds.push(e.id);
        cmpSave(); renderCompare();
      });
      row.querySelector(".ax-add").addEventListener("click", function(){
        addItem({k:"ayah", ed:e.id, s:CMP.s, a:CMP.a});
      });
      row.querySelector(".ax-cp").addEventListener("click", function(){
        playNow({k:"ayah", ed:e.id, s:CMP.s, a:CMP.a});
      });
      host.appendChild(row);
    });
  }
}
function paintCmpQuick(){
  var host = $("axCmpQuick");
  if(!host) return;
  var list = [
    {s:1, a:1, label:"الفاتحة 1"},
    {s:2, a:255, label:"آية الكرسي"},
    {s:36, a:1, label:"يس 1"},
    {s:55, a:1, label:"الرحمن 1"},
    {s:67, a:1, label:"الملك 1"},
    {s:112, a:1, label:"الإخلاص 1"}
  ];
  host.innerHTML = "";
  list.forEach(function(p){
    var b = document.createElement("button");
    b.className = "chip" + (CMP.s === p.s && CMP.a === p.a ? " sel" : "");
    b.textContent = p.label;
    b.addEventListener("click", function(){
      CMP.s = p.s; CMP.a = p.a; cmpSave();
      if($("axCmpSurah")) $("axCmpSurah").value = String(p.s);
      renderCmpAyahs(); renderCmpVerse(); paintCmpQuick();
    });
    host.appendChild(b);
  });
}
function cmpPlayAll(){
  var eds = CMP.eds.slice();
  if(!eds.length){ toast("علّم على قارئين على الأقل"); return; }
  var items = eds.map(function(id){ return {k:"ayah", ed:id, s:CMP.s, a:CMP.a}; });
  var first = items.shift();
  Q.queue = items.concat(Q.queue);
  saveQ();
  playNow(first);
  toast("بيشغّل الآية بـ" + toAr(eds.length) + " قرّاء");
}
function cmpQueueAll(){
  var eds = CMP.eds.slice();
  if(!eds.length){ toast("علّم على قارئ الأول"); return; }
  eds.forEach(function(id){ addItem({k:"ayah", ed:id, s:CMP.s, a:CMP.a}); });
}

/* ---------------- زر الإضافة السريع في صفوف التطبيق ---------------- */
function mkAdd(label, fn){
  var b = document.createElement("button");
  b.className = "ax-add";
  b.setAttribute("aria-label", label);
  b.textContent = "＋";
  b.addEventListener("click", function(e){
    e.preventDefault(); e.stopPropagation();
    fn();
    b.classList.add("done");
    setTimeout(function(){ b.classList.remove("done"); }, 900);
  });
  return b;
}
function stationItem(st){
  if(!st) return null;
  if(st.type === "reciter"){
    var r = recById(st.id);
    if(r) return {k:"surah", rid:st.id, s: Number((B.state && B.state.reciterSurah) || 1)};
    return null;
  }
  return {k:"live", id:st.id};
}
function decorate(){
  $$("#stationList .srow").forEach(function(row){
    if(row.querySelector(".ax-add")) return;
    var st = stationByName(row.getAttribute("aria-label") || "");
    if(!st) return;
    var it = stationItem(st);
    if(!it) return;
    row.appendChild(mkAdd("أضف " + st.name + " للاستماع لاحقاً", function(){ addItem(it); }));
  });
  $$("#storyList .trow[data-story]").forEach(function(row){
    if(row.querySelector(".ax-add")) return;
    var s = storyWithAudio(row.getAttribute("data-story"));
    if(!s || !s.audio) return;
    var btn = mkAdd("أضف القصة للاستماع لاحقاً", function(){ addItem({k:"story", id:s.id}); });
    var td = row.querySelector(".td");
    if(td) row.insertBefore(btn, td); else row.appendChild(btn);
  });
  $$("#recRows .trow[data-surah]").forEach(function(row){
    if(row.querySelector(".ax-add")) return;
    var rn = document.querySelector("#view-reciter .rname");
    var r = recByName(rn ? rn.textContent : "");
    if(!r) return;
    var s = Number(row.getAttribute("data-surah")) || 1;
    row.appendChild(mkAdd("أضف " + surahTitle(s) + " بصوت " + r.name, function(){ addItem({k:"surah", rid:r.id, s:s}); }));
  });
}

var decoT = null;
function scheduleDecorate(){
  clearTimeout(decoT);
  decoT = setTimeout(decorate, 60);
}

/* ---------------- الربط ---------------- */
function wire(){
  var qp = $("axQPlay"), qc = $("axQClear");
  var mx = $("axMiniClose");
  if(mx) mx.addEventListener("click", function(e){ e.preventDefault(); e.stopPropagation(); axStop(); });
  /* «شغّل القائمة» = ابدأ من أول عنصر في القائمة (مش تبديل تشغيل/إيقاف).
     لو القائمة فاضية وفيه حاجة شغالة، بنكمّلها بدل ما نعمل حاجة غريبة. */
  if(qp) qp.addEventListener("click", function(){
    if(Q.queue.length){ var n = Q.queue.shift(); saveQ(); playNow(n); return; }
    if(Q.now){ if(ax.paused) axPlay(); return; }
    toast("القائمة فاضية");
  });
  if(qc) qc.addEventListener("click", function(){
    if(!Q.queue.length && !Q.now){ toast("القائمة فاضية"); return; }
    Q.queue = []; Q.now = null; saveQ();
    try{ ax.pause(); }catch(e){}
    try{ ax.removeAttribute("src"); ax.load(); }catch(e){}
    msHandBack();
    renderAll();
    toast("اتمسحت القائمة");
  });

  var sr = $("axSleepRow");
  if(sr) Array.prototype.forEach.call(sr.querySelectorAll(".chip"), function(c){
    c.addEventListener("click", function(){
      if(c.getAttribute("data-axend")){ slSetEnd(c.getAttribute("data-axend")); return; }
      var m = Number(c.getAttribute("data-axmin")) || 0;
      if(!m){ slOff(false); return; }
      slSetMin(m);
    });
  });
  var sp = $("axSpeedRow");
  if(sp) Array.prototype.forEach.call(sp.querySelectorAll(".spchip"), function(c){
    c.addEventListener("click", function(){ rateSet(Number(c.getAttribute("data-axr")) || 1); });
  });

  /* التطبيق غيّر السرعة من شرايحه ← نظبط شرايحنا */
  var appSpeed = $("speedRow");
  if(appSpeed) appSpeed.addEventListener("click", function(){
    setTimeout(function(){
      var r = Number(B.state && B.state.rate) || 1;
      if(Math.abs(r - RT) > 0.01){ RT = r; lsSet(K_RATE, RT); renderRate(); }
    }, 30);
  });

  var rs = $("axRecSearch"), rc = $("axRecClear");
  if(rs){
    rs.addEventListener("input", function(){
      if(rc) rc.hidden = !rs.value;
      renderRecList();
    });
  }
  if(rc) rc.addEventListener("click", function(){
    rs.value = ""; rc.hidden = true; renderRecList(); rs.focus();
  });

  var rareHost = $("axRareChips");
  if(rareHost) rareHost.addEventListener("click", function(e){
    var b = e.target.closest("[data-rare]");
    if(!b) return;
    RARE_ONLY = b.getAttribute("data-rare") === "rare";
    Array.prototype.forEach.call(rareHost.querySelectorAll(".chip"), function(c){
      c.classList.toggle("on", c === b);
    });
    renderRecList();
  });

  var all = $("axCmpAll"), cq = $("axCmpQueue");
  if(all) all.addEventListener("click", cmpPlayAll);
  if(cq) cq.addEventListener("click", cmpQueueAll);
}

/* ---------------- التشغيل ---------------- */
function boot(){
  injectUI();
  wire();
  rateSet(RT, true);
  renderSleep();
  renderRate();
  renderNavBadges();
  renderQueue();
  paintMini();

  surahsReady(function(){
    quickPresets();
    renderRecList();
    renderCompare();
  });

  /* أي تغيير في الصفحات اللي فيها عناصر صوتية ← نضيف أزرار ＋ */
  var obs = new MutationObserver(function(){ scheduleDecorate(); });
  ["stationList", "storyList", "reciterDetail", "reciterList", "homeRecent", "homeFavs"].forEach(function(id){
    var el = $(id);
    if(el) obs.observe(el, {childList:true, subtree:true});
  });
  scheduleDecorate();
  setTimeout(decorate, 600);
  setTimeout(decorate, 1800);
}

if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();

/* للاختبار والتصحيح من برّه (ما بيأثرش على حاجة) */
window.AX = {
  state: function(){ return {now:Q.now, queue:Q.queue, rate:RT, sleep:SL}; },
  add: addItem, play: playNow, next: axNext, prev: axPrev, stop: axStop,
  go: go, sleepMin: slSetMin, sleepItem: slSetItem, rate: rateSet,
  decorate: decorate, audio: ax
};
})();

;
/* ==== prayer-extra.js ==== */
/* prayer-extra.js — عدّاد تنازلي حي للصلاة الجاية + التقويم الهجري والمناسبات.
   ملف مستقل: بيقرا مواقيت الصلاة اللي التطبيق جابها (من الكاش أو من قايمة المواقيت في الصفحة)
   ومبيعملش أي حساب مواقيت من عنده. */
(function(){
"use strict";

var PRAYERS = [
  {key:"Fajr",    name:"الفجر"},
  {key:"Dhuhr",   name:"الظهر"},
  {key:"Asr",     name:"العصر"},
  {key:"Maghrib", name:"المغرب"},
  {key:"Isha",    name:"العشاء"}
];

var AR = "0123456789";   /* مش مستخدم: أرقام الواجهة كلها لاتينية */
function toAr(v){ return String(v).replace(/[0-9]/g, function(c){ return AR[Number(c)]; }); }
function pad(n){ return (n < 10 ? "0" : "") + n; }
function $(id){ return document.getElementById(id); }
function el(tag, cls, html){
  var d = document.createElement(tag);
  if(cls) d.className = cls;
  if(html != null) d.innerHTML = html;
  return d;
}
function toast(msg){
  var t = $("toast");
  if(!t) return;
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(function(){ t.classList.remove("show"); }, 2600);
}
function notify(title, body){
  try{
    if(window.Notification && Notification.permission === "granted"){
      new Notification(title, {body:body, dir:"rtl", lang:"ar", tag:"qr-prayer-extra"});
    }
  }catch(e){}
}

/* ---------------- مواقيت الصلاة (قراءة فقط) ---------------- */
function clean(t){ return String(t || "").trim().split(" ")[0]; }
function mins(hhmm){
  var p = clean(hhmm).split(":");
  if(p.length < 2) return -1;
  var h = Number(p[0]), m = Number(p[1]);
  if(isNaN(h) || isNaN(m)) return -1;
  return h * 60 + m;
}
function dayKey(d){
  d = d || new Date();
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}

/* من قايمة المواقيت المعروضة في الرئيسية (لو الكاش مش موجود) */
function timingsFromDom(){
  var rows = document.querySelectorAll("#plist .pitem");
  if(!rows || rows.length < 5) return null;
  var t = {}, i;
  for(i = 0; i < PRAYERS.length && i < rows.length; i++){
    var tt = rows[i].querySelector(".t");
    if(!tt) return null;
    var m = /(\d{1,2}):(\d{2})\s*(ص|م)/.exec(tt.textContent || "");
    if(!m) return null;
    var h = Number(m[1]) % 12;
    if(m[3] === "م") h += 12;
    t[PRAYERS[i].key] = pad(h) + ":" + m[2];
  }
  return t.Fajr ? t : null;
}

/* الكاش اللي التطبيق نفسه بيحفظ فيه المواقيت: qr_prayer_<date>_<city>_<method> */
function timingsFromCache(){
  var today = dayKey(), best = null;
  try{
    for(var i = 0; i < localStorage.length; i++){
      var k = localStorage.key(i);
      if(!k || k.indexOf("qr_prayer_") !== 0) continue;
      var v = null;
      try{ v = JSON.parse(localStorage.getItem(k) || "null"); }catch(e){ continue; }
      if(!v || !v.timings) continue;
      if(k.indexOf("qr_prayer_" + today) === 0){ best = v.timings; break; }
    }
  }catch(e){}
  return best;
}

function readTimings(){
  /* مصدر واحد: نفس أرقام prayer-core — مفيش قراءة من الـDOM ولا كاش تاني */
  if(window.QRTimes && window.QRTimes.today && window.QRTimes.today.timings) return window.QRTimes.today.timings;
  try{
    var mine = JSON.parse(localStorage.getItem("qr_x_timings") || "null");
    if(mine && mine.day === dayKey() && mine.t) return mine.t;
  }catch(e){}
  return null;
}

/* الصلاة الجاية مع وقتها بالثانية */
function nextTarget(t, now){
  var i, m, d;
  for(i = 0; i < PRAYERS.length; i++){
    m = mins(t[PRAYERS[i].key]);
    if(m < 0) continue;
    d = (window.QRTimes && window.QRTimes.at) ? window.QRTimes.at(t, PRAYERS[i].key, now)
      : new Date(now.getFullYear(), now.getMonth(), now.getDate(), Math.floor(m / 60), m % 60, 0, 0);
    if(d.getTime() > now.getTime()) return {key:PRAYERS[i].key, name:PRAYERS[i].name, at:d, time:clean(t[PRAYERS[i].key])};
  }
  /* كل مواقيت النهاردة عدّت: الفجر بكرة */
  m = mins(t.Fajr);
  d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, Math.floor(m / 60), m % 60, 0, 0);
  return {key:"Fajr", name:PRAYERS[0].name, at:d, time:clean(t.Fajr)};
}

/* ---------------- العدّاد ---------------- */
var cdEl = null, cdName = null, cdTime = null, cdAfter = null;

function buildCountdown(){
  var strip = document.querySelector("#view-home .v2-strip");
  if(!strip || $("pxCd")) return;
  var box = el("div", "px-cd");
  box.id = "pxCd";
  box.innerHTML =
    '<div class="px-cd-l"><span class="px-cd-lb">باقي على</span>' +
      '<b class="px-cd-name" id="pxCdName">—</b></div>' +
    '<div class="px-cd-t" id="pxCdTime" dir="ltr">--:--:--</div>';
  strip.appendChild(box);
  cdEl = box; cdName = $("pxCdName"); cdTime = $("pxCdTime");
}

function renderCountdown(){
  if(!cdEl) return;
  var t = readTimings();
  if(!t){
    cdName.textContent = "—";
    cdTime.textContent = "--:--:--";
    return;
  }
  var now = new Date();
  var nx = nextTarget(t, now);
  var left = Math.max(0, Math.floor((nx.at.getTime() - now.getTime()) / 1000));
  var h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60), s = left % 60;
  cdTime.textContent = pad(h) + ":" + pad(m) + ":" + pad(s);
  cdName.textContent = nx.name;
  cdEl.classList.toggle("px-soon", left > 0 && left <= 600);

  /* تنبيه لما الصلاة تدخل: مرة واحدة لكل صلاة في اليوم */
  for(var i = 0; i < PRAYERS.length; i++){
    var p = PRAYERS[i], mm = mins(t[p.key]);
    if(mm < 0) continue;
    var at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), Math.floor(mm / 60), mm % 60, 0, 0);
    var delta = now.getTime() - at.getTime();
    if(delta < 0 || delta > 60000) continue;
    var tag = dayKey() + "_" + p.key;
    var done = null;
    try{ done = localStorage.getItem("qr_x_prayer_ann"); }catch(e){}
    if(done === tag) continue;
    try{ localStorage.setItem("qr_x_prayer_ann", tag); }catch(e){}
    toast("حان وقت صلاة " + p.name + " — " + arClock(t[p.key]));
    notify("حان وقت صلاة " + p.name, arClock(clean(t[p.key])));
    document.dispatchEvent(new CustomEvent("qr:prayer-time", {detail:{key:p.key, name:p.name}}));
  }
}

function arClock(hhmm){
  var p = clean(hhmm).split(":");
  if(p.length < 2) return "—";
  var h = Number(p[0]), m = p[1];
  var half = h < 12 ? "ص" : "م";
  var h12 = h % 12; if(h12 === 0) h12 = 12;
  return h12 + ":" + m + " " + half;
}

/* ---------------- التقويم الهجري ---------------- */
var HM = ["محرم","صفر","ربيع الأول","ربيع الآخر","جمادى الأولى","جمادى الآخرة",
          "رجب","شعبان","رمضان","شوال","ذو القعدة","ذو الحجة"];
var WD = ["السبت","الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة"];
var WD_S = ["س","ح","ن","ث","ر","خ","ج"];

var HF = null, HIJ_OK = false;
try{
  HF = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {day:"numeric", month:"numeric", year:"numeric"});
  HIJ_OK = HF.resolvedOptions().calendar === "islamic-umalqura";
}catch(e){ HIJ_OK = false; }
if(!HIJ_OK){
  try{
    HF = new Intl.DateTimeFormat("en-u-ca-islamic", {day:"numeric", month:"numeric", year:"numeric"});
    HIJ_OK = HF.resolvedOptions().calendar === "islamic";
  }catch(e){ HIJ_OK = false; }
}

function addD(d, n){ return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12, 0, 0, 0); }
function hparts(d){
  var o = {day:1, month:1, year:1}, p;
  try{ p = HF.formatToParts(d); }catch(e){ return o; }
  for(var i = 0; i < p.length; i++){
    if(p[i].type === "day") o.day = Number(p[i].value);
    else if(p[i].type === "month") o.month = Number(p[i].value);
    else if(p[i].type === "year") o.year = Number(p[i].value);
  }
  return o;
}
function monthStart(d){
  var h = hparts(d);
  d = addD(d, 1 - h.day);
  var guard = 0;
  while(hparts(d).day !== 1 && guard++ < 5) d = addD(d, -1);
  return d;
}
function nextMonthStart(s){ return monthStart(addD(s, 30)); }
function prevMonthStart(s){ return monthStart(addD(s, -1)); }
function monthLen(s){ return Math.round((nextMonthStart(s) - s) / 86400000); }

var monthIndex = null;
function buildIndex(){
  if(monthIndex) return monthIndex;
  var today = monthStart(new Date());
  var arr = [], s = today, i;
  for(i = 0; i < 18; i++){ arr.push(s); s = nextMonthStart(s); }
  s = prevMonthStart(today);
  for(i = 0; i < 4; i++){ arr.unshift(s); s = prevMonthStart(s); }
  monthIndex = arr;
  return arr;
}
function startFor(year, month){
  var arr = buildIndex();
  for(var i = 0; i < arr.length; i++){
    var h = hparts(arr[i]);
    if(h.year === year && h.month === month) return arr[i];
  }
  return null;
}

var EVENTS = [
  {m:1,  d:1,  name:"رأس السنة الهجرية"},
  {m:1,  d:10, name:"عاشوراء"},
  {m:3,  d:12, name:"المولد النبوي"},
  {m:9,  d:1,  name:"شهر رمضان"},
  {m:10, d:1,  name:"عيد الفطر"},
  {m:12, d:9,  name:"يوم عرفة"},
  {m:12, d:10, name:"عيد الأضحى"}
];

function eventsAhead(){
  var today = new Date();
  var t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0, 0);
  var h = hparts(today), out = [];
  for(var y = h.year; y <= h.year + 2; y++){
    for(var i = 0; i < EVENTS.length; i++){
      var ev = EVENTS[i], s = startFor(y, ev.m);
      if(!s) continue;
      var at = addD(s, ev.d - 1);
      var days = Math.round((new Date(at.getFullYear(), at.getMonth(), at.getDate()) - t0) / 86400000);
      if(days < 0) continue;
      out.push({name:ev.name, at:at, days:days, hd:ev.d, hm:ev.m, hy:y});
    }
  }
  out.sort(function(a, b){ return a.at - b.at; });
  return out;
}

var calOff = 0;
function renderCal(){
  if(!HIJ_OK) return;
  var arr = buildIndex();
  var baseIdx = 4; /* أول 4 شهور في الفهرس هي اللي فاتت */
  var idx = Math.max(0, Math.min(arr.length - 1, baseIdx + calOff));
  var start = arr[idx], h = hparts(start), len = monthLen(start);

  var title = HM[h.month - 1] + " " + h.year + " هـ";
  var tEl = $("pxCalTitle"); if(tEl) tEl.textContent = title;
  var to = $("pxHijriToday");
  var nowH = hparts(new Date());
  if(to) to.textContent = nowH.day + " " + HM[nowH.month - 1] + " " + nowH.year + " هـ";

  var grid = $("pxCalGrid");
  if(!grid) return;
  var html = "";
  for(var w = 0; w < 7; w++) html += '<div class="px-cal-w">' + WD_S[w] + "</div>";
  var jsDay = start.getDay();            /* 0=الأحد */
  var col = (jsDay + 1) % 7;             /* الأسبوع يبدأ بالسبت */
  for(var b = 0; b < col; b++) html += '<div class="px-cal-c px-empty-c"></div>';

  var todayK = dayKey();
  var evDays = {};
  var ahead = eventsAhead();
  for(var e = 0; e < ahead.length; e++){
    if(ahead[e].hy === h.year && ahead[e].hm === h.month) evDays[ahead[e].hd] = ahead[e].name;
  }
  for(var d = 1; d <= len; d++){
    var g = addD(start, d - 1);
    var isToday = dayKey(g) === todayK;
    html += '<div class="px-cal-c' + (isToday ? " today" : "") + (evDays[d] ? " ev" : "") + '">' +
      '<span>' + d + "</span>" + (evDays[d] ? '<i></i>' : "") + "</div>";
  }
  grid.innerHTML = html;

  var prevB = $("pxCalPrev"), nextB = $("pxCalNext");
  if(prevB) prevB.disabled = (idx <= 0);
  if(nextB) nextB.disabled = (idx >= arr.length - 1);

  renderEvents(ahead);
}

var GM = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
function gDate(d){ return d.getDate() + " " + GM[d.getMonth()] + " " + d.getFullYear(); }

function renderEvents(ahead){
  var host = $("pxEvList");
  if(!host) return;
  ahead = ahead || eventsAhead();
  if(!ahead.length){ host.innerHTML = '<div class="px-ev-empty">—</div>'; return; }
  var html = "";
  for(var i = 0; i < Math.min(5, ahead.length); i++){
    var ev = ahead[i];
    var when = ev.days === 0 ? "اليوم" : (ev.days === 1 ? "غدًا" : "باقي " + ev.days + " يوم");
    var date = ev.hd + " " + HM[ev.hm - 1] + " " + ev.hy + " هـ";
    html += '<div class="px-ev' + (ev.days <= 3 ? " near" : "") + '">' +
      '<div class="px-ev-n">' + ev.name + '</div>' +
      '<div class="px-ev-m"><span>' + date + "</span><b>" + when + "</b></div>" +
      '<div class="px-ev-g">' + gDate(ev.at) + "</div></div>";
  }
  host.innerHTML = html;

  /* تنبيه قبل المناسبة (٣ أيام أو أقل) — مرة واحدة في اليوم */
  var near = ahead[0];
  if(near && near.days <= 3){
    var tag = dayKey() + "_" + near.name;
    var seen = null;
    try{ seen = localStorage.getItem("qr_x_ev_ann"); }catch(e){}
    if(seen !== tag){
      try{ localStorage.setItem("qr_x_ev_ann", tag); }catch(e){}
      var body = near.days === 0 ? ("اليوم " + near.name) :
        ("باقي " + near.days + " يوم على " + near.name + " — " + near.hd + " " + HM[near.hm - 1]);
      toast(body);
      notify("مناسبة قريبة", body);
    }
  }
}

function buildCalendar(){
  var plist = $("plist");
  if(!plist || $("pxHijri")) return;
  var card = plist.closest ? plist.closest(".card") : null;
  if(!card) return;
  var box = el("div", "card px-hijri");
  box.id = "pxHijri";
  box.innerHTML =
    '<div class="shead"><div class="stitle">التقويم الهجري</div><div class="smeta" id="pxHijriToday">—</div></div>' +
    '<div class="px-cal-nav">' +
      '<button id="pxCalPrev" aria-label="الشهر السابق">›</button>' +
      '<b id="pxCalTitle">—</b>' +
      '<button id="pxCalNext" aria-label="الشهر التالي">‹</button>' +
    '</div>' +
    '<div class="px-cal-grid" id="pxCalGrid"></div>' +
    '<div class="px-ev-h">المناسبات الإسلامية</div>' +
    '<div id="pxEvList"></div>' +
    '<div class="px-ev-src">التواريخ محسوبة على تقويم أم القرى.</div>';
  card.parentNode.insertBefore(box, card.nextSibling);

  var more = document.querySelector("#view-more .morelist");
  if(more && !more.querySelector("[data-px-cal]")){
    var b = el("button");
    b.setAttribute("data-px-cal", "1");
    b.innerHTML = 'التقويم الهجري<span class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></span>';
    b.addEventListener("click", function(){
      var nav = document.querySelector('.nav button[data-view="radio"]');
      if(nav) nav.click();
      setTimeout(function(){
        var c = $("pxHijri");
        if(c) window.scrollTo(0, c.getBoundingClientRect().top + window.pageYOffset - 60);
      }, 260);
    });
    var settings = more.querySelector('[data-view="settings"]');
    if(settings) more.insertBefore(b, settings); else more.appendChild(b);
  }

  if(!HIJ_OK){
    $("pxCalGrid").innerHTML = '<div class="px-ev-empty">التقويم الهجري غير مدعوم في هذا المتصفح</div>';
    return;
  }
  $("pxCalPrev").addEventListener("click", function(){ calOff = Math.max(-4, calOff - 1); renderCal(); });
  $("pxCalNext").addEventListener("click", function(){ calOff = Math.min(17, calOff + 1); renderCal(); });
  renderCal();
}

/* ---------------- ستايل ---------------- */
function css(){
  if($("pxPrayerCss")) return;
  var s = el("style"); s.id = "pxPrayerCss";
  s.textContent = [
    "/* العدّاد الحي */",
    ".px-cd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 2px 2px;",
    "  padding:9px 11px;border-radius:14px;border:1px solid var(--line);",
    "  background:linear-gradient(180deg,rgba(var(--accent-rgb),.10),rgba(0,0,0,0))}",
    ".px-cd-l{display:flex;align-items:baseline;gap:6px;font-size:10.5px;color:var(--muted);min-width:0}",
    ".px-cd-lb{white-space:nowrap}",
    ".px-cd-name{font-size:13.5px;color:var(--gold-soft);font-weight:700;white-space:nowrap}",
    ".px-cd-at{font-size:10.5px;color:var(--muted2);white-space:nowrap}",
    ".px-cd-t{font-size:21px;font-weight:700;letter-spacing:.5px;color:var(--gold-soft);",
    "  font-variant-numeric:tabular-nums;font-feature-settings:'tnum' 1}",
    ".px-cd.px-soon .px-cd-t{color:#f0c26a}",
    "/* التقويم الهجري */",
    ".px-cal-nav{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:2px 0 8px}",
    ".px-cal-nav b{font-size:13px;color:var(--gold-soft);font-weight:600}",
    ".px-cal-nav button{width:32px;height:32px;border-radius:50%;border:1px solid var(--line);",
    "  background:var(--fieldbg);color:var(--gold-soft);font-size:16px;line-height:1;cursor:pointer}",
    ".px-cal-nav button:disabled{opacity:.35}",
    ".px-cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}",
    ".px-cal-w{text-align:center;font-size:10px;color:var(--muted2);padding-bottom:2px}",
    ".px-cal-c{position:relative;height:44px;display:grid;place-items:center;border-radius:10px;",
    "  font-size:12px;color:var(--text);font-variant-numeric:tabular-nums}",
    ".px-cal-c.today{background:linear-gradient(160deg,#e8cd94,var(--gold));color:#142848;font-weight:700}",
    ".px-cal-c.ev i{position:absolute;bottom:5px;width:4px;height:4px;border-radius:50%;background:var(--gold)}",
    ".px-cal-c.today.ev i{background:#142848}",
    ".px-ev-h{font-size:11.5px;color:var(--gold);margin:14px 2px 6px;padding-top:10px;border-top:1px solid var(--line2)}",
    ".px-ev{padding:9px 2px;border-bottom:1px solid var(--line2)}",
    ".px-ev:last-child{border-bottom:0}",
    ".px-ev-n{font-size:12.5px;color:var(--text)}",
    ".px-ev-m{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:3px;font-size:10.5px;color:var(--muted)}",
    ".px-ev-m b{color:var(--muted2);font-weight:600}",
    ".px-ev.near .px-ev-m b{color:var(--gold-soft)}",
    ".px-ev-empty{text-align:center;color:var(--muted2);font-size:11.5px;padding:10px 0}"
  ].join("\n");
  document.head.appendChild(s);
}

/* ---------------- تشغيل ---------------- */
function start(){
  css();
  buildCountdown();
  buildCalendar();
  renderCountdown();
  setInterval(renderCountdown, 1000);

  /* أول ما التطبيق يرجع للواجهة: نعيد الحساب فورًا */
  document.addEventListener("visibilitychange", function(){
    if(document.visibilityState === "visible") renderCountdown();
  });
  window.addEventListener("focus", renderCountdown);
  window.addEventListener("pageshow", renderCountdown);

  /* المواقيت بتوصل من الشبكة بعد شوية — نعيد القراءة كل دقيقة */
  setInterval(function(){ readTimings(); renderCountdown(); }, 60000);
  setInterval(function(){ if(HIJ_OK) renderEvents(); }, 1800000);
}

function boot(){
  if(!$("plist")) return setTimeout(boot, 400);
  start();
}
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
})();

;
/* ==== adhkar-extra.js ==== */
/* أذكار بعد الصلاة + تذكير أذكار الصباح والمساء.
   ملف مستقل: بيضيف قسم «بعد الصلاة» جوه شاشة الأذكار، وبيحفظ عدّاداته لوحده. */
(function(){
"use strict";

var POST = [
  {"id": "p1", "n": 3, "t": "أَسْتَغْفِرُ اللَّهَ", "src": "رواه مسلم"},
  {"id": "p2", "n": 1, "t": "اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ ذَا الْجَلَالِ وَالْإِكْرَامِ", "src": "رواه مسلم"},
  {"id": "p3", "n": 1, "t": "ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُۥ مَا فِى ٱلسَّمَـٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَـٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ", "src": "آية الكرسي — البقرة 255"},
  {"id": "p4", "n": 1, "t": "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ قُلْ هُوَ ٱللَّهُ أَحَدٌ ٱللَّهُ ٱلصَّمَدُ لَمْ يَلِدْ وَلَمْ يُولَدْ وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ", "src": "سورة الإخلاص"},
  {"id": "p5", "n": 1, "t": "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ مِن شَرِّ مَا خَلَقَ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ وَمِن شَرِّ ٱلنَّفَّـٰثَـٰتِ فِى ٱلْعُقَدِ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ", "src": "سورة الفلق"},
  {"id": "p6", "n": 1, "t": "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ مَلِكِ ٱلنَّاسِ إِلَـٰهِ ٱلنَّاسِ مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ ٱلنَّاسِ مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ", "src": "سورة الناس"},
  {"id": "p7", "n": 33, "t": "سُبْحَانَ اللَّهِ", "src": "رواه مسلم"},
  {"id": "p8", "n": 33, "t": "الْحَمْدُ لِلَّهِ", "src": "رواه مسلم"},
  {"id": "p9", "n": 33, "t": "اللَّهُ أَكْبَرُ", "src": "رواه مسلم"},
  {"id": "p10", "n": 1, "t": "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ", "src": "رواه مسلم"},
  {"id": "p11", "n": 1, "t": "اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ", "src": "رواه أبو داود"}
];

var AR = "0123456789";
function toAr(v){ return String(v).replace(/[0-9]/g, function(c){ return AR[Number(c)]; }); }
function pad(n){ return (n < 10 ? "0" : "") + n; }
function $(id){ return document.getElementById(id); }
function el(tag, cls, html){
  var d = document.createElement(tag);
  if(cls) d.className = cls;
  if(html != null) d.innerHTML = html;
  return d;
}
function toast(msg){
  var t = $("toast");
  if(!t) return;
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(function(){ t.classList.remove("show"); }, 2600);
}
function notify(title, body){
  try{
    if(window.Notification && Notification.permission === "granted"){
      new Notification(title, {body:body, dir:"rtl", lang:"ar", tag:"qr-adhkar-extra"});
    }
  }catch(e){}
}
function dayKey(d){
  d = d || new Date();
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}
function load(k, dflt){
  try{ var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? dflt : v; }
  catch(e){ return dflt; }
}
function store(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }

/* ---------------- مواقيت (قراءة فقط) ---------------- */
var ORDER = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
var NAMES = {Fajr:"الفجر", Dhuhr:"الظهر", Asr:"العصر", Maghrib:"المغرب", Isha:"العشاء"};
function clean(t){ return String(t || "").trim().split(" ")[0]; }
function mins(hhmm){ var p = clean(hhmm).split(":"); return p.length < 2 ? -1 : Number(p[0]) * 60 + Number(p[1]); }
function timings(){
  var t = load("qr_x_timings", null);
  if(t && t.day === dayKey() && t.t) return t.t;
  var today = dayKey();
  try{
    for(var i = 0; i < localStorage.length; i++){
      var k = localStorage.key(i);
      if(!k || k.indexOf("qr_prayer_" + today) !== 0) continue;
      var v = JSON.parse(localStorage.getItem(k) || "null");
      if(v && v.timings) return v.timings;
    }
  }catch(e){}
  return (t && t.t) || null;
}
/* آخر صلاة عدّت — بيها نعرف نبدأ عدّاد جديد */
function slot(){
  var t = timings(), now = new Date();
  var nowMin = now.getHours() * 60 + now.getMinutes(), last = null;
  if(t){
    for(var i = 0; i < ORDER.length; i++){
      var m = mins(t[ORDER[i]]);
      if(m >= 0 && m <= nowMin) last = ORDER[i];
    }
  }
  return dayKey() + "_" + (last || "before");
}

/* ---------------- حالة القسم ---------------- */
var ST = "qr_x_post";
function postState(){
  var s = load(ST, null);
  var cur = slot();
  if(!s || s.slot !== cur){ s = {slot:cur, counts:{}}; store(ST, s); }
  return s;
}
var postOn = false;

function card(item, counts){
  var c = counts[item.id] || 0;
  var d = el("div", "dhikr" + (c >= item.n ? " done" : ""));
  d.innerHTML = '<p>' + item.t + '</p>' +
    '<div class="dfoot"><div class="cnt">' + (c >= item.n ? "تم ✓" : c + " من " + item.n) + "</div>" +
    '<button class="tap">' + (c >= item.n ? "تم" : "اذكر") + "</button></div>" +
    (item.src ? '<div class="px-src">' + item.src + "</div>" : "");
  d.querySelector(".tap").addEventListener("click", function(){
    var s = postState();
    var cc = Math.min(item.n, (s.counts[item.id] || 0) + 1);
    s.counts[item.id] = cc; store(ST, s);
    d.classList.toggle("done", cc >= item.n);
    d.querySelector(".cnt").textContent = cc >= item.n ? "تم ✓" : cc + " من " + item.n;
    d.querySelector(".tap").textContent = cc >= item.n ? "تم" : "اذكر";
    progress();
    if(cc >= item.n) toast("تم ✓");
  });
  return d;
}

function progress(){
  var s = postState(), done = 0;
  for(var i = 0; i < POST.length; i++) if((s.counts[POST[i].id] || 0) >= POST[i].n) done++;
  var p = $("pxPostProg"), b = $("pxPostBar");
  if(p) p.innerHTML = '<span data-latin="1">'+done+'</span> من <span data-latin="1">'+POST.length+'</span>';
  if(b) b.style.width = Math.round(done / POST.length * 100) + "%";
}

function renderPost(){
  var host = $("pxPostList");
  if(!host) return;
  var s = postState(), frag = document.createDocumentFragment();
  host.innerHTML = "";
  for(var i = 0; i < POST.length; i++) frag.appendChild(card(POST[i], s.counts));
  host.appendChild(frag);
  progress();
}

/* ---------------- الإظهار والإخفاء ---------------- */
function appProgressCard(){
  var list = $("adhkarList");
  return list && list.previousElementSibling ? list.previousElementSibling : null;
}
/* v192: تاب واحد مفعّل دايمًا في صف الأذكار — مستمع واحد في آخر السلسلة بيفرض
   الحالة الصح مهما اشتغل من كود تاني. */
if (!window.__pxSegBound) {
  window.__pxSegBound = 1;
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("#view-adhkar .seg button") : null;
    if (!b) return;
    var per = b.getAttribute("data-period");
    var bs = document.querySelectorAll("#view-adhkar .seg button");
    for (var i = 0; i < bs.length; i++) bs[i].classList.toggle("on", bs[i] === b);
    if (per && per !== "post") { try { adhPeriod = per; } catch (err) { } }
  }, false);
}

var postHid = [];
function hideStrayCards(on){
  var v = $("view-adhkar"); if(!v) return;
  if(on){
    postHid = [];
    var cards = v.querySelectorAll(".card.p26-hide");
    for(var i=0;i<cards.length;i++){
      if(cards[i].style.display !== "none"){ cards[i].style.display = "none"; postHid.push(cards[i]); }
    }
  } else {
    for(var j=0;j<postHid.length;j++) postHid[j].style.display = "";
    postHid = [];
  }
}
function setPost(on){
  postOn = !!on;
  var list = $("adhkarList"), pc = appProgressCard(), mine = $("pxPostWrap");
  hideStrayCards(on);
  if(list) list.style.display = on ? "none" : "";
  if(pc) pc.style.display = on ? "none" : "";
  if(mine) mine.style.display = on ? "" : "none";
  var chip = $("adhkarChip");
  if(chip) chip.textContent = on ? "بعد الصلاة" : "الصباح والمساء";
  /* v192: تاب واحد بس مفعّل. قبل كده كان بيفعّل «الصباح» و«المساء» مع بعض
     لأن الشرط كان "أي تاب مش post" — فبقى بيفعّل تاب الفترة الحالية بس. */
  var cur = (typeof adhPeriod === "string" && adhPeriod) ? adhPeriod : "morning";
  var btns = document.querySelectorAll("#view-adhkar .seg button");
  for(var i = 0; i < btns.length; i++){
    var per = btns[i].getAttribute("data-period");
    btns[i].classList.toggle("on", on ? per === "post" : per === cur);
  }
  var rem = $("pxRemCard");
  if(rem) rem.style.display = on ? "none" : "";
  if(on) renderPost();
}

/* فتح قسم بعد الصلاة من أي مكان (بعد ما الصلاة تدخل) */
function openPost(prayerName){
  var vs = document.querySelectorAll(".view");
  for(var i = 0; i < vs.length; i++) vs[i].classList.toggle("active", vs[i].id === "view-adhkar");
  document.body.classList.add("paper");
  try{ window.scrollTo(0, 0); }catch(e){}
  setPost(true);
  if(prayerName) toast("أذكار بعد صلاة " + prayerName);
}

/* ---------------- التذكير بوقت الصباح والمساء ---------------- */
var RK = "qr_x_adhrem";
function remSettings(){
  var s = load(RK, null);
  if(!s) s = {on:true, morning:"06:30", evening:"18:00", fired:{}};
  if(!s.fired) s.fired = {};
  return s;
}
function arTime(v){
  var m = /^(\d{1,2}):(\d{2})$/.exec(String(v||"").trim());
  if(!m) return "";
  var h = Number(m[1]), mi = m[2], suf = h < 12 ? "ص" : "م";
  var h12 = h % 12; if(h12 === 0) h12 = 12;
  return String(h12).replace(/[0-9]/g, function(c){ return AR[Number(c)]; }) + ":" +
         mi.replace(/[0-9]/g, function(c){ return AR[Number(c)]; }) + " " + suf;
}
function remCss(){
  if($("pxRemCss")) return;
  var st = el("style"); st.id = "pxRemCss";
  st.textContent = [
    ".px-rem-t{position:relative;display:inline-flex;align-items:center;justify-content:center;",
    "  min-width:96px;height:38px;padding:0 12px;border:1px solid var(--line);border-radius:12px;",
    "  background:var(--fieldbg);cursor:pointer}",
    ".px-rem-t b{font-size:13px;color:var(--gold-soft);font-weight:600;white-space:nowrap;pointer-events:none}",
    ".px-rem-t input[type=time]{position:absolute;inset:0;width:100%;height:100%;opacity:0;border:0;cursor:pointer}"
  ].join("\n");
  document.head.appendChild(st);
}
function buildReminder(){
  remCss();
  var view = $("view-adhkar");
  if(!view || $("pxRemCard")) return;
  var s = remSettings();
  var box = el("div", "card px-rem");
  box.id = "pxRemCard";
  box.innerHTML =
    '<div class="shead"><div class="stitle">تذكير أذكار الصباح والمساء</div><div class="smeta" id="pxRemState">—</div></div>' +
    '<div class="srow2"><label for="pxRemM">وقت أذكار الصباح</label>' +
      '<span class="px-rem-t"><b id="pxRemMT"></b><input type="time" id="pxRemM" value="' + s.morning + '"></span></div>' +
    '<div class="srow2"><label for="pxRemE">وقت أذكار المساء</label>' +
      '<span class="px-rem-t"><b id="pxRemET"></b><input type="time" id="pxRemE" value="' + s.evening + '"></span></div>' +
    '<div class="srow2"><label for="pxRemSw">تنبيه في هذا الوقت</label><button class="sw" id="pxRemSw" aria-label="تشغيل التنبيه"><i></i></button></div>' +
    '<div class="px-rem-note">التنبيه يعمل والتطبيق مفتوح. إن أغلقته لن يصلك.</div>';
  view.appendChild(box);

  var sw = $("pxRemSw");
  function paint(){
    var st = remSettings();
    sw.classList.toggle("on", !!st.on);
    var s2 = $("pxRemState");
    if(s2) s2.textContent = st.on ? "مفعّل" : "مُعطَّل";
    var mt = $("pxRemMT"), et = $("pxRemET");
    if(mt) mt.textContent = arTime(st.morning);
    if(et) et.textContent = arTime(st.evening);
  }
  paint();
  sw.addEventListener("click", function(){
    var st = remSettings(); st.on = !st.on; store(RK, st); paint();
    toast(st.on ? "التذكير مفعّل" : "التذكير مُعطَّل");
  });
  $("pxRemM").addEventListener("change", function(){
    var st = remSettings(); st.morning = this.value || "06:30"; store(RK, st);
    paint(); toast("وقت الصباح: " + arTime(st.morning));
  });
  $("pxRemE").addEventListener("change", function(){
    var st = remSettings(); st.evening = this.value || "18:00"; store(RK, st);
    paint(); toast("وقت المساء: " + arTime(st.evening));
  });
}
function checkReminder(){
  var s = remSettings();
  if(!s.on) return;
  var now = new Date(), hm = pad(now.getHours()) + ":" + pad(now.getMinutes());
  var today = dayKey();
  [["morning", "أذكار الصباح"], ["evening", "أذكار المساء"]].forEach(function(pair){
    if(s[pair[0]] !== hm) return;
    var tag = today + "_" + pair[0];
    if(s.fired[tag]) return;
    s.fired[tag] = 1;
    /* ننضّف القديم */
    for(var k in s.fired) if(k.indexOf(today) !== 0) delete s.fired[k];
    store(RK, s);
    toast("وقت " + pair[1]);
    notify("وقت " + pair[1], "خُذ خمس دقائق لتقرأ فيها " + pair[1]);
  });
}

/* ---------------- ستايل ---------------- */
function css(){
  if($("pxAdhCss")) return;
  var s = el("style"); s.id = "pxAdhCss";
  s.textContent = [
    ".px-track{height:6px;border-radius:99px;background:rgba(255,255,255,.07);overflow:hidden}",
    "body.paper .px-track{background:#e9dfc9}",
    ".px-src{font-size:10.5px;color:var(--muted2);margin-top:8px;padding-top:8px;border-top:1px solid var(--line2)}",
    "body.paper .px-src{color:#9aa79f;border-top-color:#efe7d6}",
    ".px-rem-note{font-size:11px;color:var(--muted2);line-height:1.8;margin-top:8px}",
    "body.paper .px-rem-note{color:#9aa79f}",
    ".px-rem input[type=time]{background:var(--fieldbg);border:1px solid var(--line);color:var(--text);",
    "  border-radius:10px;padding:8px 10px;font:inherit;font-size:12.5px;min-width:112px}",
    "body.paper .px-rem input[type=time]{background:#fff;border-color:#e3d9c3;color:#14332a}",
    "body.paper .px-rem .srow2{border-bottom-color:#efe7d6}",
    "body.paper .px-rem .stitle{color:#14332a}",
    "body.paper .px-rem .smeta{color:#7d8a82}",
    "body.paper .px-rem .sw{background:#efe7d6;border-color:#e0d5bd}",
    "body.paper .px-rem .sw i{background:#fff;box-shadow:0 1px 3px rgba(20,51,42,.25)}",
    "body.paper .px-rem .sw.on{background:#1c5c46;border-color:#1c5c46}",
    "body.paper .px-rem .sw.on i{background:#f7f3e8}",
    ".px-post-hd{font-size:11.5px;color:var(--muted2);line-height:1.9;margin:2px 2px 12px}"
  ].join("\n");
  document.head.appendChild(s);
}

/* ---------------- بناء القسم ---------------- */
function build(){
  css();
  var view = $("view-adhkar");
  if(!view || $("pxPostWrap")) return;
  var seg = view.querySelector(".seg");
  var list = $("adhkarList");
  if(!seg || !list) return;

  /* زرار ثالث في شريط التبديل */
  var b = el("button");
  b.setAttribute("data-period", "post");
  b.textContent = "بعد الصلاة";
  b.addEventListener("click", function(){ setPost(true); });
  seg.appendChild(b);

  /* قسم العدّادات */
  var wrap = el("div");
  wrap.id = "pxPostWrap";
  wrap.style.display = "none";
  wrap.innerHTML =
    '<div class="card">' +
      '<div class="shead"><div class="stitle">انتهيت <span id="pxPostProg">0 من 0</span></div>' +
      '<button class="chip" id="pxPostReset">تصفير</button></div>' +
      '<div class="px-track">' +
        '<div id="pxPostBar" style="height:100%;width:0;background:var(--gold);transition:width .3s"></div>' +
      '</div>' +
    '</div>' +
    '<div class="px-post-hd">هذه الأذكار تُقال بعد كل صلاة، ويبدأ العدّاد من جديد مع كل صلاة.</div>' +
    '<div id="pxPostList"></div>';
  list.parentNode.insertBefore(wrap, list.nextSibling);

  $("pxPostReset").addEventListener("click", function(){
    var s = postState(); s.counts = {}; store(ST, s); renderPost(); toast("تم التصفير");
  });

  /* الرجوع للصباح/المساء يخفي القسم */
  seg.addEventListener("click", function(e){
    var t = e.target;
    if(t && t.getAttribute && t.getAttribute("data-period") && t.getAttribute("data-period") !== "post") setPost(false);
  });

  buildReminder();

  /* يظهر بعد كل صلاة لو المستخدم شغّل الخيار */
  document.addEventListener("qr:prayer-time", function(e){
    var s = load("qr_x_post_auto", {on:true});
    if(!s || !s.on) return;
    if(document.visibilityState !== "visible") return;
    openPost(e && e.detail ? e.detail.name : "");
  });

  /* زرار تشغيل/إيقاف الظهور التلقائي */
  var box = el("div", "card px-rem");
  box.innerHTML =
    '<div class="srow2"><label for="pxAutoSw">أذكار بعد الصلاة تظهر تلقائيًا بعد كل صلاة</label>' +
    '<button class="sw on" id="pxAutoSw" aria-label="ظهور تلقائي بعد الصلاة"><i></i></button></div>';
  view.appendChild(box);
  var sw = $("pxAutoSw");
  var st0 = load("qr_x_post_auto", {on:true});
  sw.classList.toggle("on", !!st0.on);
  sw.addEventListener("click", function(){
    var st = load("qr_x_post_auto", {on:true});
    st.on = !st.on; store("qr_x_post_auto", st);
    sw.classList.toggle("on", !!st.on);
    toast(st.on ? "سيظهر بعد كل صلاة" : "لن يظهر من تلقاء نفسه");
  });

  setInterval(checkReminder, 20000);
}

if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
else build();
})();
