/* ============================================================================
   more-order.js — بند ١١٧ + المرحلة ٣ (تنظيم «المزيد»)
   بيعيد تنظيم «المزيد»: ٤ مجموعات (العبادات · التعلّم · تقدّمك · التطبيق)،
   وكل بند له بيت طبيعي في تاب تاني بيتنقل ليه بدل ما يتكرر هنا.
   مفيش بند بيتحذف: البنود اللي بقت جوه تاب بتتخفي من «المزيد» بس (نفس الوظيفة
   موجودة في التاب)، والباقي بيتنقل بشاشة كاملة لنفس العُنصر.
   ========================================================================== */
(function () {
  "use strict";

  function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }

  function norm(s) {
    return String(s || "")
      .replace(/[\u064B-\u0652\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .replace(/\s+/g, " ")
      .trim();
  }

  /* المجموعات الأربعة وترتيب بنودها */
  var SECTIONS = ["العبادات", "التعلم", "التقدم", "التطبيق"];
  var ORDER = {
    "العبادات": ["ادعيه مختاره", "اسماء الله", "احاديث", "فتاوى", "الوضوء والصلاة"],
    "التعلم": ["قصص الانبياء", "قصص الصحابه", "قصص للاطفال", "سيره النبي", "درس تجويد", "فضائل السور"],
    "التقدم": ["تحدي", "الشارات", "مسابقه", "شارك تقدمك", "ختمه"],
    "التطبيق": ["الاعدادات", "حول التطبيق"]
  };

  /* بنود ليها بيت في تاب تاني: [شاشة الهدف، عنوان القسم هناك، نصوص البنود] */
  var MOVES = [
    ["view-radio", "المصادر", ["قارن القراء", "رواد الاذاعه", "تنزيل التلاوات", "تلاوه بكلمه مظلله", "اسمع وانت مشغول"]],
    ["view-adhkar", "من المزيد", ["العبادات", "اخر 5 ايات"]],
    ["view-prayer", "أدوات", ["تحويل التاريخ", "تواريخ المحتوي"]],
    ["view-settings", "المزيد", ["المساعده", "وضع الاطفال", "الابلاغ", "مشاركه التطبيق", "اسال"]]
  ];

  /* «أدعية مختارة» و«أسماء الله الحسنى» بيوصلهم كمان من تاب الأذكار (زي الموك أب)
     وفاضلين في «المزيد» برضه — مفيش حاجة بتتشال. */
  var ADHKAR_CHIPS = [["أدعية", "ادعيه مختاره"], ["أسماء الله", "اسماء الله"]];

  /* بنود بقت موجودة فعلًا في تاب/شاشة تانية بنفس الوظيفة: تتخفي من «المزيد» بس */
  var ALREADY = ["الاذكار", "ايه اليوم", "التقويم الهجري"];

  function items(list) {
    return Array.prototype.slice.call(list.querySelectorAll(":scope > button"));
  }

  function matches(label, keys) {
    var t = norm(label);
    for (var i = 0; i < keys.length; i++) {
      if (t.indexOf(norm(keys[i])) === 0 || t.indexOf(norm(keys[i])) > -1) return keys[i];
    }
    return null;
  }

  function hostBox(viewId, title) {
    var host = document.getElementById(viewId);
    if (!host) return null;
    var box = host.querySelector('[data-mo-moved="1"]');
    if (box) return box.querySelector(".morelist");
    box = document.createElement("div");
    box.className = "card";
    box.setAttribute("data-mo-moved", "1");
    var head = document.createElement("div");
    head.className = "shead";
    var st = document.createElement("div");
    st.className = "stitle";
    st.textContent = title;
    var sm = document.createElement("div");
    sm.className = "smeta";
    sm.textContent = "من المزيد";
    head.appendChild(st);
    head.appendChild(sm);
    var lst = document.createElement("div");
    lst.className = "morelist";
    lst.style.margin = "0";
    lst.style.padding = "0";
    box.appendChild(head);
    box.appendChild(lst);
    host.appendChild(box);
    return lst;
  }

  function moveOut(list) {
    MOVES.forEach(function (m) {
      var box = hostBox(m[0], m[1]);
      if (!box) return;
      m[2].forEach(function (key) {
        items(list).forEach(function (b) {
          if (b.getAttribute("data-mo-done")) return;
          if (norm(txt(b)).indexOf(norm(key)) === -1) return;
          b.setAttribute("data-mo-done", "1");
          box.appendChild(b);
        });
      });
    });
    items(list).forEach(function (b) {
      if (b.getAttribute("data-mo-done")) return;
      if (matches(txt(b), ALREADY)) {
        b.style.display = "none";
        b.setAttribute("data-mo-hidden", "1");
      }
    });
  }

  function regroup(list) {
    var all = items(list).filter(function (b) {
      return !b.getAttribute("data-mo-done") && b.style.display !== "none";
    });
    if (!all.length) return;
    /* نشيل العناوين القديمة كلها */
    Array.prototype.slice.call(list.querySelectorAll(".secttl")).forEach(function (h) {
      if (h.parentNode) h.parentNode.removeChild(h);
    });
    var used = [];
    SECTIONS.forEach(function (sec) {
      var keys = ORDER[sec] || [];
      var picked = [];
      keys.forEach(function (k) {
        for (var i = 0; i < all.length; i++) {
          var b = all[i];
          if (used.indexOf(b) > -1) continue;
          if (norm(txt(b)).indexOf(norm(k)) > -1) { used.push(b); picked.push(b); break; }
        }
      });
      if (!picked.length) return;
      var h = document.createElement("div");
      h.className = "secttl";
      h.textContent = sec;
      list.appendChild(h);
      picked.forEach(function (b) { list.appendChild(b); });
    });
    /* أي بند مالوش مجموعة معروفة يفضل آخر «المزيد» من غير ما يضيع */
    var rest = all.filter(function (b) { return used.indexOf(b) === -1; });
    if (rest.length) {
      var h2 = document.createElement("div");
      h2.className = "secttl";
      h2.textContent = "المزيد";
      list.appendChild(h2);
      rest.forEach(function (b) { list.appendChild(b); });
    }
  }

  function adhkarChips() {
    var view = document.getElementById("view-adhkar");
    if (!view) return;
    var seed = null;
    Array.prototype.forEach.call(view.querySelectorAll("button"), function (b) {
      if (!seed && norm(txt(b)).indexOf("اذكار الصباح") === 0) seed = b;
    });
    if (!seed || !seed.parentElement) return;
    var row = seed.parentElement;
    /* ٦ شرائح مش بتدخل في سطر واحد على الموبايل: نخليها سطر واحد بيتسحب */
    row.style.flexWrap = "nowrap";
    row.style.overflowX = "auto";
    row.style.scrollbarWidth = "none";
    row.style.webkitOverflowScrolling = "touch";
    Array.prototype.forEach.call(row.children, function (c) {
      c.style.flex = "0 0 auto";
      c.style.whiteSpace = "nowrap";
    });
    ADHKAR_CHIPS.forEach(function (pair) {
      if (row.querySelector('[data-mo-chip="' + pair[0] + '"]')) return;
      var src = null;
      Array.prototype.forEach.call(document.querySelectorAll("#view-more button"), function (b) {
        if (!src && norm(txt(b)).indexOf(norm(pair[1])) > -1) src = b;
      });
      if (!src) return;
      var c = document.createElement("button");
      c.className = String(seed.className || "").replace(/\b(on|active|sel)\b/g, "").trim();
      c.textContent = pair[0];
      c.setAttribute("data-mo-chip", pair[0]);
      c.addEventListener("click", function (ev) {
        ev.preventDefault();
        src.click();
      });
      row.appendChild(c);
    });
  }

  function run() {
    var list = document.querySelector("#view-more .morelist");
    if (!list) return;
    if (!list.children.length) return;
    moveOut(list);
    regroup(list);
    adhkarChips();
  }

  function boot() { try { run(); } catch (e) { } }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  /* الملفات التانية بتبني أجزاء من القايمة بعدينا، فبنعيد التنظيم كذا مرة
     في أول ١٥ ثانية، وبعدها بنقف — مفيش لوب شغال على طول. */
  var n = 0, t = setInterval(function () {
    boot();
    if (++n >= 10) clearInterval(t);
  }, 1500);
})();
