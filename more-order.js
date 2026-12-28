/* ============================================================================
   more-order.js — بند ١١٧: ترتيب قسم «المزيد»
   بيعيد ترتيب أقسام «المزيد» وبنودها: الأكثر استخدامًا فوق، والإعدادات
   والمشاركة والإبلاغ آخر حاجة. مفيش بند بيتشال ومفيش بند بيتضاف —
   الترتيب بس، وأي بند مش مذكور هنا بيفضل في آخر قسمه بترتيبه الأصلي.
   ========================================================================== */
(function () {
  "use strict";

  /* ترتيب الأقسام */
  var SECTIONS = ["الاستماع", "العبادات والذكر", "القرآن والورد", "المحتوى", "التطبيق"];

  /* ترتيب البنود جوه كل قسم — بالبداية من نصّ الزرار */
  var ORDER = {
    "الاستماع": ["قارن القرّاء", "رواد الإذاعة", "تنزيل التلاوات"],
    "العبادات والذكر": ["الأذكار", "أدعية مختارة", "أسماء الله", "العبادات", "ختمة", "آخر ٥ آيات"],
    "القرآن والورد": ["آية اليوم", "قصص الأنبياء", "سيرة النبي", "درس تجويد", "تحدي", "مسابقة", "الشارات", "شارك تقدمك", "التقويم الهجري", "اسأل"],
    "المحتوى": ["فتاوى", "أحاديث", "قصص الصحابة", "قصص للأطفال", "اسمع وأنت مشغول", "تلاوة بكلمة مظللة", "قارن قارئين", "تواريخ المحتوى", "تحويل التاريخ"],
    "التطبيق": ["الإعدادات", "وضع الأطفال", "المساعدة", "الإبلاغ", "مشاركة التطبيق", "حول التطبيق"]
  };

  function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }

  function rankFor(sec, el) {
    var list = ORDER[sec] || [];
    var t = txt(el);
    for (var i = 0; i < list.length; i++) {
      if (t.indexOf(list[i]) > -1) return i;
    }
    return 999;   /* مش مذكور: آخر القسم بترتيبه الأصلي */
  }

  function run() {
    var list = document.querySelector("#view-more .morelist");
    if (!list) return;
    var nodes = Array.prototype.slice.call(list.children);
    if (!nodes.length) return;

    /* ١) نقسم لبلوكات: كل بلوك = عنوان قسم + بنوده */
    var blocks = [], cur = null;
    nodes.forEach(function (n) {
      if (n.classList && n.classList.contains("secttl")) {
        cur = { title: txt(n), head: n, items: [] };
        blocks.push(cur);
      } else if (cur) {
        cur.items.push(n);
      } else {
        if (!blocks.length) { cur = { title: "", head: null, items: [] }; blocks.push(cur); }
        blocks[0].items.push(n);
      }
    });
    if (!blocks.length) return;

    /* ٢) نرتّب بنود كل قسم */
    blocks.forEach(function (b) {
      b.items = b.items
        .map(function (n, i) { return { n: n, r: rankFor(b.title, n), i: i }; })
        .sort(function (a, z) { return a.r === z.r ? a.i - z.i : a.r - z.r; })
        .map(function (o) { return o.n; });
    });

    /* ٣) نرتّب الأقسام نفسها */
    function secRank(t) {
      for (var i = 0; i < SECTIONS.length; i++) {
        if (String(t || "").indexOf(SECTIONS[i]) > -1) return i;
      }
      return 999;
    }
    blocks.sort(function (a, z) { return secRank(a.title) - secRank(z.title); });

    /* ٤) نعيد الرسم بنفس العناصر (مفيش حذف ولا إنشاء) */
    blocks.forEach(function (b) {
      if (b.head) list.appendChild(b.head);
      b.items.forEach(function (n) { list.appendChild(n); });
    });
  }

  function boot() { try { run(); } catch (e) { } }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  /* الملفات التانية بتبني أجزاء من القايمة بعدينا، فبنعيد الترتيب كذا مرة
     في أول ١٥ ثانية، وبعدها بنقف — مفيش لوب شغال على طول. */
  var n = 0, t = setInterval(function () {
    boot();
    if (++n >= 10) clearInterval(t);
  }, 1500);
})();
