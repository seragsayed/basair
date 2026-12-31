/* ==== names-extra.js ==== */
/* أسماء الله الحسنى — ٩٩ اسمًا مع شرح مختصر لكل اسم.
   الأسماء من رواية حديث الترمذي (sunnah.com/tirmidhi:3507)، والشرح مختصر.
   ملف مستقل: لا يلمس app.js ولا يعتمد عليه — بيبني واجهته بنفسه. */
(function(){
"use strict";

var NAMES = [
  {n:"الله", m:"الاسم الأعظم، عَلَمٌ على ذات الله سبحانه، تفرد به ولم يُسمَّ به غيره"},
  {n:"الرَّحْمَنُ", m:"ذو الرحمة الواسعة التي وسعت كل شيء"},
  {n:"الرَّحِيمُ", m:"المنعم برحمته على عباده، ورحمته لا تنقطع"},
  {n:"الْمَلِكُ", m:"المالك المتصرف في ملكه بلا شريك ولا منازع"},
  {n:"الْقُدُّوسُ", m:"المنزه عن كل نقص وعيب، الطاهر عن صفات المخلوقين"},
  {n:"السَّلاَمُ", m:"السالم من كل عيب، الذي سلم خلقه من ظلمه"},
  {n:"الْمُؤْمِنُ", m:"الذي يؤمّن خلقه من عذابه، ويصدق رسله بالآيات"},
  {n:"الْمُهَيْمِنُ", m:"الرقيب الحافظ على خلقه، المطّلع على خفايا أمورهم"},
  {n:"الْعَزِيزُ", m:"الغالب الذي لا يُقهر، المنفرد بالعزة"},
  {n:"الْجَبَّارُ", m:"الذي تنفذ مشيئته ولا يخرج أحد عن تقديره، يجبر الكسير"},
  {n:"الْمُتَكَبِّرُ", m:"المتعالي عن صفات الخلق، المنفرد بالعظمة والكبرياء"},
  {n:"الْخَالِقُ", m:"المبدع لكل شيء من العدم على تقدير"},
  {n:"الْبَارِئُ", m:"الذي أنشأ الخلق بقدرته لا عن مثال سابق"},
  {n:"الْمُصَوِّرُ", m:"الذي أعطى كل مخلوق صورته وهيئته التي يتميز بها"},
  {n:"الْغَفَّارُ", m:"كثير المغفرة لذنوب عباده، يغفر الذنب مرة بعد مرة"},
  {n:"الْقَهَّارُ", m:"القاهر لكل شيء، خضعت له الرقاب وذلّت له الجبابرة"},
  {n:"الْوَهَّابُ", m:"كثير العطاء، يهب بلا مقابل ولا سؤال"},
  {n:"الرَّزَّاقُ", m:"الذي خلق الأرزاق وأوصلها إلى كل خلقه"},
  {n:"الْفَتَّاحُ", m:"الذي يفتح مغلق الأمور، ويسهّل العسير، بيده المفاتيح"},
  {n:"الْعَلِيمُ", m:"الذي يعلم دقائق الأمور وخفايا الضمائر، لا يعزب عنه شيء"},
  {n:"الْقَابِضُ", m:"الذي يقبض الرزق والقلوب بعدله وحكمته"},
  {n:"الْبَاسِطُ", m:"الذي يبسط الرزق ويوسعه لمن يشاء برحمته"},
  {n:"الْخَافِضُ", m:"الذي يخفض من طغى وتكبر"},
  {n:"الرَّافِعُ", m:"الذي يرفع أهل طاعته وأولياءه، ويرفع السماوات"},
  {n:"الْمُعِزُّ", m:"الذي يهب العز لمن يشاء من خلقه"},
  {n:"الْمُذِلُّ", m:"الذي يذل من يشاء بعدله وحكمته"},
  {n:"السَّمِيعُ", m:"الذي يسمع كل صوت ظاهر وخفي، ويجيب الداعين"},
  {n:"الْبَصِيرُ", m:"الذي يرى كل شيء، لا تخفى عليه خافية"},
  {n:"الْحَكَمُ", m:"الذي يفصل بين خلقه بالحق، لا رادّ لحكمه"},
  {n:"الْعَدْلُ", m:"الذي حرم الظلم على نفسه، يعطي كل ذي حق حقه"},
  {n:"اللَّطِيفُ", m:"الرفيق بعباده، العالم بدقائق الأمور وخفاياها"},
  {n:"الْخَبِيرُ", m:"العليم بما كان وما يكون، لا يغيب عن علمه شيء"},
  {n:"الْحَلِيمُ", m:"الذي يمهل ولا يعاجل بالعقوبة، ويستر الذنوب"},
  {n:"الْعَظِيمُ", m:"العظيم في ذاته وصفاته وأفعاله، لا أحد يساويه"},
  {n:"الْغَفُورُ", m:"الساتر لذنوب عباده، المتجاوز عن خطاياهم"},
  {n:"الشَّكُورُ", m:"الذي يقبل القليل من العمل ويضاعف أجرَه"},
  {n:"الْعَلِيُّ", m:"الرفيع فوق خلقه، المتعالي عن الأنداد والأضداد"},
  {n:"الْكَبِيرُ", m:"ذو الكبرياء في صفاته وأفعاله، لا يحتاج إلى شيء"},
  {n:"الْحَفِيظُ", m:"الذي لا يغيب عن حفظه شيء، حفظه لا يتبدل"},
  {n:"الْمُقِيتُ", m:"الذي يوصل القوت والرزق إلى خلقه، الحفيظ القدير"},
  {n:"الْحَسِيبُ", m:"الكافي لعباده، الذي عليه الاعتماد"},
  {n:"الْجَلِيلُ", m:"العظيم المطلق، المتصف بجميع صفات الكمال"},
  {n:"الْكَرِيمُ", m:"كثير الخير، الجواد المعطي الذي لا ينفد عطاؤه"},
  {n:"الرَّقِيبُ", m:"الذي يراقب أعمال عباده ويحصيها، لا يغيب عنه شيء"},
  {n:"الْمُجِيبُ", m:"الذي يجيب دعاء من دعاه، ويعطي سائلَه"},
  {n:"الْوَاسِعُ", m:"الذي وسعت رحمته ورزقه كل شيء"},
  {n:"الْحَكِيمُ", m:"المحكم لأمره، اللطيف في تدبيره، الخبير بحقائق الأمور"},
  {n:"الْوَدُودُ", m:"المحب لعباده الصالحين، المحبوب في قلوب أوليائه"},
  {n:"الْمَجِيدُ", m:"البالغ في الشرف وكمال الصفات وكثرة الخير"},
  {n:"الْبَاعِثُ", m:"الذي يبعث الخلق يوم القيامة، ويبعث الرسل"},
  {n:"الشَّهِيدُ", m:"الحاضر الذي لا يغيب عنه شيء، المطّلع على كل شيء"},
  {n:"الْحَقُّ", m:"الثابت الذي لا يزول، يحق الحق بكلماته"},
  {n:"الْوَكِيلُ", m:"القائم بأمور خلقه، الكافي من توكل عليه"},
  {n:"الْقَوِيُّ", m:"صاحب القدرة التامة التي لا تُغلب"},
  {n:"الْمَتِينُ", m:"الشديد الذي لا تلحقه مشقة ولا لغوب"},
  {n:"الْوَلِيُّ", m:"المحب الناصر لأوليائه، المتولي أمورهم"},
  {n:"الْحَمِيدُ", m:"المستحق لكل حمد وثناء على ذاته وصفاته ونعمه"},
  {n:"الْمُحْصِي", m:"الذي أحصى كل شيء بعلمه، فلا يفوته دقيق ولا جليل"},
  {n:"الْمُبْدِئُ", m:"الذي أنشأ الأشياء واخترعها ابتداءً بلا مثال سابق"},
  {n:"الْمُعِيدُ", m:"الذي يعيد الخلق بعد الفناء إلى الحياة"},
  {n:"الْمُحْيِي", m:"الذي يمنح الحياة ويحيي الموتى"},
  {n:"الْمُمِيتُ", m:"الذي كتب الموت على كل حي"},
  {n:"الْحَيُّ", m:"الحي حياةً كاملة لا يعتريها فناء ولا نقص"},
  {n:"الْقَيُّومُ", m:"القائم بنفسه، المقيم لغيره، القائم على كل شيء"},
  {n:"الْوَاجِدُ", m:"الغني بذاته، الذي لا يفتقد شيئًا يريده"},
  {n:"الْمَاجِدُ", m:"ذو المجد والكرم، كثير الخير والإحسان"},
  {n:"الْوَاحِدُ", m:"المتفرد بذاته وصفاته وأفعاله، لا شريك له"},
  {n:"الصَّمَدُ", m:"المقصود في الحوائج، الذي لا جوف له ولا كفء له"},
  {n:"الْقَادِرُ", m:"الذي لا يعجزه شيء، تام القدرة"},
  {n:"الْمُقْتَدِرُ", m:"البالغ في القدرة، المتمّم لما يريد"},
  {n:"الْمُقَدِّمُ", m:"الذي يقدم من يشاء من خلقه بفضله"},
  {n:"الْمُؤَخِّرُ", m:"الذي يؤخر من يشاء بعدله وحكمته"},
  {n:"الأَوَّلُ", m:"الذي ليس قبله شيء"},
  {n:"الآخِرُ", m:"الذي ليس بعده شيء"},
  {n:"الظَّاهِرُ", m:"الظاهر بأدلته وآثاره، الذي ليس فوقه شيء"},
  {n:"الْبَاطِنُ", m:"العالم بالخفايا، الذي ليس دونه شيء"},
  {n:"الْوَالِي", m:"المتصرف في الأمور، مالك الأشياء ومدبرها"},
  {n:"الْمُتَعَالِي", m:"المرتفع عن كل ما لا يليق بجلاله، العالي عن الأنداد"},
  {n:"الْبَرُّ", m:"المحسن إلى عباده، كثير الإحسان واللطف"},
  {n:"التَّوَّابُ", m:"الذي يقبل توبة عباده كلما تكررت"},
  {n:"الْمُنْتَقِمُ", m:"الذي ينتقم من أعدائه بعد إمهال وإعذار"},
  {n:"الْعَفُوُّ", m:"كثير العفو، الماحي لذنوب من تاب إليه"},
  {n:"الرَّءُوفُ", m:"شديد الرحمة والرأفة بعباده"},
  {n:"مَالِكُ الْمُلْكِ", m:"المتصرف في ملكه بلا منازع، يؤتي الملك من يشاء"},
  {n:"ذُو الْجَلاَلِ وَالإِكْرَامِ", m:"ذو العظمة والجلال، الكريم المكرم لأوليائه"},
  {n:"الْمُقْسِطُ", m:"الذي يعدل في حكمه وقضائه، وينصف المظلوم"},
  {n:"الْجَامِعُ", m:"الذي يجمع الخلائق ليوم لا ريب فيه، ويجمع المتفرقات"},
  {n:"الْغَنِيُّ", m:"الغني بذاته عن كل ما سواه"},
  {n:"الْمُغْنِي", m:"الذي يغني من يشاء من خلقه بفضله"},
  {n:"الْمَانِعُ", m:"الذي يمنع ما يشاء بحكمته، ويمنع من يشاء"},
  {n:"الضَّارُّ", m:"الذي يقدّر الضر ابتلاءً وحكمة، لا ضارّ غيره"},
  {n:"النَّافِعُ", m:"الذي يقدّر النفع ويوصله لمن يشاء"},
  {n:"النُّورُ", m:"الذي أنار السماوات والأرض، وهدى القلوب بنوره"},
  {n:"الْهَادِي", m:"الذي يهدي عباده إلى الحق والرشاد"},
  {n:"الْبَدِيعُ", m:"الذي أبدع الخلق على غير مثال سابق"},
  {n:"الْبَاقِي", m:"الذي لا يزول ولا يفنى، دائم بلا انتهاء"},
  {n:"الْوَارِثُ", m:"الباقي بعد فناء خلقه، مالك كل شيء بعدهم"},
  {n:"الرَّشِيدُ", m:"الذي أفعاله كلها رشد وحكمة وصواب"},
  {n:"الصَّبُورُ", m:"الذي لا يعاجل العصاة بالعقوبة، يمهل ولا يهمل"}
];

/* ---------- أدوات ---------- */
var AR = "0123456789";
function toAr(v){ return String(v); }   /* v133: أرقام الواجهة لاتينية */
function bare(s){
  return String(s == null ? "" : s)
    .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
}
function el(tag, cls, html){
  var d = document.createElement(tag);
  if(cls) d.className = cls;
  if(html != null) d.innerHTML = html;
  return d;
}
function $(id){ return document.getElementById(id); }

/* ---------- ستايل ---------- */
function css(){
  if($("pxNamesCss")) return;
  var s = el("style"); s.id = "pxNamesCss";
  s.textContent = [
    "#view-names{padding-bottom:24px}",
    ".px-nsearch{display:flex;align-items:center;gap:8px;background:var(--fieldbg);border:1px solid var(--line);",
    "  border-radius:14px;padding:0 12px;height:46px;margin:0 0 12px}",
    ".px-nsearch svg{width:17px;height:17px;fill:none;stroke:var(--muted);stroke-width:1.7;flex:0 0 auto}",
    ".px-nsearch input{flex:1;background:none;border:0;outline:none;color:var(--text);font:inherit;font-size:13.5px;min-width:0}",
    ".px-nsearch input::placeholder{color:var(--muted2)}",
    ".px-nsearch button{display:none;background:none;border:0;color:var(--gold-soft);font-size:19px;line-height:1;cursor:pointer;padding:0 2px}",
    ".px-nsearch.has button{display:block}",
    ".px-nm{background:linear-gradient(180deg,var(--card2),var(--card));border:1px solid var(--line2);border-radius:16px;",
    "  padding:13px 14px;margin-bottom:9px}",
    ".px-nm-h{display:flex;align-items:center;gap:9px}",
    ".px-nm-i{flex:0 0 auto;width:24px;height:24px;border-radius:8px;background:var(--accentsoft2);border:1px solid var(--line);",
    "  display:grid;place-items:center;font-size:10.5px;color:var(--gold-soft);font-variant-numeric:tabular-nums}",
    ".px-nm-h b{font-family:'Amiri Quran','Amiri',serif;font-size:21px;font-weight:400;color:var(--gold-soft);line-height:1.7}",
    ".px-nm-m{font-size:12.5px;line-height:1.85;color:var(--muted);margin-top:4px;padding-inline-start:33px}",
    ".px-note{font-size:11.5px;line-height:1.9;color:var(--muted2);margin:16px 2px 0}",
    ".px-empty{text-align:center;color:var(--muted);font-size:13px;padding:26px 0}",
    ".v2-t .i6{background:linear-gradient(160deg,#5fb6cf,#2f8ea8)}",
    ".v2-t .px99{font-size:14px;font-weight:700;color:#fff;letter-spacing:.5px;font-variant-numeric:tabular-nums}",
    "@media(max-width:520px){.px-nm-m{font-size:14px;line-height:1.95}.px-nm-h b{font-size:22px}}"  ].join("\n");
  document.head.appendChild(s);
}

/* ---------- التنقل ---------- */
function activate(id){
  var vs = document.querySelectorAll(".view");
  for(var i = 0; i < vs.length; i++) vs[i].classList.toggle("active", vs[i].id === id);
  document.body.classList.toggle("paper", id === "view-adhkar");
  try{ window.scrollTo(0, 0); }catch(e){}
}

/* ---------- القايمة ---------- */
function render(q){
  var host = $("pxNameList");
  if(!host) return;
  var needle = bare(q || "").trim();
  var out = [], shown = 0;
  for(var i = 0; i < NAMES.length; i++){
    var it = NAMES[i];
    if(needle && bare(it.n).indexOf(needle) < 0 && bare(it.m).indexOf(needle) < 0) continue;
    shown++;
    out.push('<div class="px-nm"><div class="px-nm-h"><span class="px-nm-i">' + toAr(i + 1) +
      '</span><b>' + it.n + '</b></div><div class="px-nm-m">' + it.m + '</div></div>');
  }
  host.innerHTML = shown ? out.join("") : '<div class="px-empty">لا يوجد اسم بهذا البحث</div>';
}

/* ---------- بناء الواجهة ---------- */
function build(){
  css();
  var anchor = $("view-adhkar") || document.querySelector(".view");
  if(!anchor || $("view-names")) return;

  var view = el("div", "view");
  view.id = "view-names";
  view.innerHTML =
    '<div class="v2-phead">' +
      '<button class="v2-back" id="pxNamesBack" aria-label="رجوع"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>' +
      '<b>أسماء الله الحسنى</b>' +
      '<span class="v2-cnt">99</span>' +
    '</div>' +
    '<div class="px-nsearch" id="pxNSearch">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 20.4 20.4"/></svg>' +
      '<input id="pxNInput" type="search" autocomplete="off" placeholder="ابحث باسم أو بمعنى…" aria-label="بحث في أسماء الله">' +
      '<button id="pxNClear" aria-label="مسح البحث">×</button>' +
    '</div>' +
    '<div id="pxNameList"></div>' +
    '<div class="px-note">الأسماء التسعة والتسعون على الرواية المشهورة لحديث الترمذي. ' +
      'والثابت في الصحيحين: «إن لله تسعة وتسعين اسمًا، مائةً إلا واحدًا، من أحصاها دخل الجنة»، ' +
      'وأسماء الله لا يحصيها عدّ.</div>';
  anchor.parentNode.insertBefore(view, anchor.nextSibling);

  render("");

  $("pxNamesBack").addEventListener("click", function(){ activate("view-home"); });
  var inp = $("pxNInput"), wrap = $("pxNSearch");
  inp.addEventListener("input", function(){
    wrap.classList.toggle("has", !!inp.value);
    render(inp.value);
  });
  $("pxNClear").addEventListener("click", function(){
    inp.value = ""; wrap.classList.remove("has"); render(""); inp.focus();
  });

  /* بلاطة في الرئيسية */
  var tiles = document.querySelector("#view-home .v2-tiles");
  if(tiles && !$("pxNamesTile")){
    var t = el("button", "v2-t");
    t.id = "pxNamesTile";
    t.setAttribute("aria-label", "أسماء الله الحسنى");
    t.innerHTML = '<span class="ic i6"><span class="px99">99</span></span>' +
      '<span class="v2-lb">الأسماء الحسنى</span>';
    t.addEventListener("click", function(){ activate("view-names"); });
    tiles.appendChild(t);
  }

  /* سطر في «المزيد» */
  var more = document.querySelector("#view-more .morelist");
  if(more && !more.querySelector("[data-px-names]")){
    var b = el("button");
    b.setAttribute("data-px-names", "1");
    b.innerHTML = 'أسماء الله الحسنى<span class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></span>';
    b.addEventListener("click", function(){ activate("view-names"); });
    var settings = more.querySelector('[data-view="settings"]');
    if(settings) more.insertBefore(b, settings); else more.appendChild(b);
  }
}

if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
else build();
})();

;
/* ==== juz-info.js ==== */
/* juz-info.js — الجزء والحزب والربع للصفحة الحالية في المصحف.
   البيانات من ملفات التطبيق نفسها: quran/pagejuz.json (صفحة→جزء) ·
   quran/pages.json (starts = أول آية في كل صفحة) · quran/quarters.json (٢٤٠ ربع).
   الحزب = ٤ أرباع. مفيش أي نص ديني هنا — أرقام بس. */
(function(){
"use strict";
var JUZ = null, STARTS = null, Q = null, ok = false, last = -1;
var AR = "0123456789";
function ar(v){ return String(v).replace(/[0-9]/g, function(c){ return AR[Number(c)]; }); }
function $(id){ return document.getElementById(id); }
function get(u){ return fetch(u).then(function(r){ return r.json(); }); }

function calc(page){
  if(!ok || !page || page < 1 || page > 604) return null;
  var juz = JUZ[String(page)];
  var e = STARTS[page - 1];
  if(!e) return null;
  var s = Number(e[0]), a = Number(e[1]);
  var rub = 1;
  for(var i = 0; i < Q.length; i++){
    var q = Q[i];
    if(q.s < s || (q.s === s && q.a <= a)) rub = q.q;
    else break;
  }
  var hizb = Math.ceil(rub / 4);
  if(!juz) return null;
  return { juz: Number(juz), hizb: hizb, rub: rub };
}

function css(){
  if($("pxJuzCss")) return;
  var st = document.createElement("style");
  st.id = "pxJuzCss";
  st.textContent = [
    ".px-juz{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;",
    "  margin:0 0 8px;padding:7px 10px;border-radius:12px;border:1px solid var(--line);",
    "  background:var(--fieldbg);font-size:11.5px;color:var(--muted)}",
    ".px-juz b{color:var(--gold-soft);font-weight:700;font-size:12.5px;",
    "  font-variant-numeric:tabular-nums;margin-inline-start:3px}",
    ".px-juz i{font-style:normal;color:var(--line2)}"
  ].join("\n");
  document.head.appendChild(st);
}

function paint(page){
  var v = $("view-quran");
  if(!v) return;
  var d = calc(page);
  if(!d) return;
  var bar = $("pxJuzBar");
  if(!bar){
    bar = document.createElement("div");
    bar.id = "pxJuzBar";
    bar.className = "px-juz";
    v.insertBefore(bar, v.firstChild);
  }
  bar.innerHTML = "الجزء <b>" + ar(d.juz) + "</b>" +
                  "<i>·</i>الحزب <b>" + ar(d.hizb) + "</b>" +
                  "<i>·</i>الربع <b>" + ar(d.rub) + "</b>";
}

function tick(){
  try{
    var st = window.QR && window.QR.state ? window.QR.state() : null;
    if(!st || !st.page) return;
    if(st.page === last) return;
    last = st.page;
    paint(st.page);
  }catch(e){}
}

function boot(){
  Promise.all([get("quran/pagejuz.json"), get("quran/pages.json"), get("quran/quarters.json")])
    .then(function(r){
      JUZ = r[0]; STARTS = r[1].starts; Q = r[2];
      ok = !!(JUZ && STARTS && Q && Q.length);
      css(); tick();
    }).catch(function(){});
  setInterval(tick, 700);
  document.addEventListener("visibilitychange", function(){ if(document.visibilityState === "visible") tick(); });
}

if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
})();

;
/* ==== mushaf-extra.js ==== */
/* ================================================================
   mushaf-extra.js — المسار ٢٢: إضافات المصحف
   تطبيق إذاعة القرآن الكريم — ملف مستقل بيتحمّل من index.html بعد app.js
   الجسور مع app.js: window.QR فقط (openSurah / surahName / showView / toast / state)
   مفيش أي تعديل في app.js ولا في vf.js ولا في شكل صفحة المصحف نفسها.

   البنود (كلها من زرار «أدوات» جوه شريط أدوات الصفحة الموجود):
    ٢٢-١  آية عشوائية
    ٢٢-٣  وضع التركيز (يخفي كل حاجة إلا صفحة المصحف)
    ٢٢-٥  مشاركة الصفحة كصورة
    ٢٢-٦  ارجع لآخر آية سمعتها (صف في «أدوات المصحف» — بيظهر بس لو فيه آية متسجلة)
    ٢٢-٧  حفظ الآية العشوائية في العلامات (شريط نتيجة تحت صفحة المصحف)
    ٢٢-٨  مسح قايمة «آخر ٥ آيات» — بتأكيد

   المسبحة وآخر ٥ آيات مسار ٢٣ هما اللي ماسكينهم — مش موجودين هنا عمدًا
   عشان مايبقاش فيه عدّادين ولا صفين متكررين.

   نص القرآن كله بيتقرا من quran/text/uthmani.json و quran/qcf — مفيش آية
   مكتوبة بإيد هنا، ولا حتى جزء منها. مفيش أي لون مكتوب بالكود: كل الألوان
   من متغيرات التطبيق (وهوية التيل بتغيّرها من teal-identity.css).
   ================================================================ */
(function () {
  "use strict";

  var QR = window.QR || {};

  /* ---------------- أدوات صغيرة ---------------- */
  function $(id) { return document.getElementById(id); }
  function mk(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function num(n) { return String(n); }          /* كل الأرقام لاتينية */
  function toast(m) { try { if (QR.toast) QR.toast(m); } catch (e) { } }
  function appState() { try { return QR.state() || {}; } catch (e) { return {}; } }
  function sName(n) {
    try { var t = QR.surahName(+n); if (t) return t.indexOf("سورة") === 0 ? t : "سورة " + t; } catch (e) { }
    return "سورة " + num(n);
  }
  function go(view) { try { if (QR.showView) QR.showView(view); } catch (e) { } }
  function addCSS(css) {
    var st = document.createElement("style");
    st.setAttribute("data-m22x", "1");
    st.textContent = css;
    document.head.appendChild(st);
  }

  /* ---------------- نص المصحف (نفس ملف التطبيق) ---------------- */
  var TEXT = null, TEXT_WAIT = [], TEXT_ASKED = false, TOTAL = 0, CUM = [];
  function loadText(cb) {
    if (TEXT) { cb(TEXT); return; }
    TEXT_WAIT.push(cb);
    if (TEXT_ASKED) return;
    TEXT_ASKED = true;
    fetch("quran/text/uthmani.json").then(function (r) { return r.json(); }).then(function (j) {
      TEXT = (j && j.surahs) ? j.surahs : {};
      TOTAL = 0; CUM = [];
      for (var s = 1; s <= 114; s++) {
        var vs = TEXT[s] && TEXT[s].verses;
        if (!vs || !vs.length) continue;
        CUM.push({ s: s, start: TOTAL, n: vs.length });
        TOTAL += vs.length;
      }
      TEXT_ASKED = false;
      var w = TEXT_WAIT; TEXT_WAIT = [];
      w.forEach(function (f) { try { f(TEXT); } catch (e) { } });
    }).catch(function () {
      TEXT_ASKED = false;
      var w = TEXT_WAIT; TEXT_WAIT = [];
      w.forEach(function (f) { try { f(null); } catch (e) { } });
    });
  }

  /* ================================================================
     ٢٢-١) آية عشوائية
     ================================================================ */
  /* الآية اللي اتقفز ليها بتتعلم بإطار (نفس تعليم التطبيق للآية الحالية) */
  function markAyah(key, tries) {
    var host = $("qtext");
    var els = host ? host.querySelectorAll('[data-ayah="' + key + '"]') : [];
    if (els.length) {
      for (var i = 0; i < els.length; i++) els[i].classList.add("cur");
      return;
    }
    if ((tries || 0) > 24) return;
    setTimeout(function () { markAyah(key, (tries || 0) + 1); }, 120);
  }
  function openAyah(s, a) {
    var key = s + ":" + a;
    try {
      if (QR.openSurah) QR.openSurah(s, a);
      markAyah(key, 0);
      /* الصفحة بتترسم وورا app.js فيه sizePage متأخر بيقيس بنسبة ١.٦٢ ويسيب
         الصفحة أقصر من مقاسها — رجة resize بتخلي طبقة الوفاء تعيد ضبطها
         على نسبتها ١.٨٩ زي أي صفحة بتتفتح عادي. */
      setTimeout(function () {
        try { window.dispatchEvent(new Event("resize")); } catch (e) { }
      }, 650);
    } catch (e) { toast("تعذّر فتح الآية"); }
  }
  function randomAyah() {
    loadText(function (t) {
      if (!t || !TOTAL) { toast("نص المصحف ما زال يُحمَّل — أعد المحاولة"); return; }
      var idx = Math.floor(Math.random() * TOTAL);
      var pick = null;
      for (var i = 0; i < CUM.length; i++) {
        if (idx >= CUM[i].start && idx < CUM[i].start + CUM[i].n) { pick = CUM[i]; break; }
      }
      if (!pick) return;
      var s = pick.s, a = idx - pick.start + 1;
      openAyah(s, a);
      showRandBar(s, a);          /* شريط النتيجة: نفس الخبر + زرار الحفظ */
    });
  }

  /* ================================================================
     ٢٢-٦) ارجع لآخر آية سمعتها
     app.js بيسجّل موضع المشغّل في qr_resume_v1 (kind / src / t / at)،
     وsrc بيتكتب «سورة:آية» وقت تشغيل آية من المصحف. لو بعدها اتشغّلت
     الإذاعة، app.js بيكتب فوق نفس المفتاح — فبنحتفظ بآخر آية قرآنية في
     مفتاح لوحدنا عشان الصف ما يختفيش لمجرد إنه سمع راديو بعدها.
     لو مفيش آية متسجلة خالص: الصف ما بيتعرضش — مش زرار معطّل.
     ================================================================ */
  var RKEY = "qr_resume_v1", HKEY = "m22_last_heard";
  function heardFromPlayer() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(RKEY) || "null"); } catch (e) { d = null; }
    if (!d || d.kind !== "quran" || !d.src) return null;
    var p = String(d.src).split(":");
    var s = Number(p[0]), a = Number(p[1]);
    if (!(s >= 1 && s <= 114) || !(a >= 1 && a <= 300)) return null;
    return { s: s, a: a, at: Number(d.at) || 0 };
  }
  function lastHeard() {
    var h = null;
    try { h = JSON.parse(localStorage.getItem(HKEY) || "null"); } catch (e) { h = null; }
    if (!h || !h.s || !h.a) return null;
    return { s: Number(h.s), a: Number(h.a), at: Number(h.at) || 0 };
  }
  function trackHeard() {
    var p = heardFromPlayer();
    if (!p) {
      /* المفتاح اتفضّى (مسح بيانات) — نمشي معاه */
      try { if (localStorage.getItem(RKEY) === null) localStorage.removeItem(HKEY); } catch (e) { }
      return;
    }
    var h = lastHeard();
    /* نفس الآية: مش بنكتب كل ٣ ثواني — بس لو الوقت اتغيّر أكتر من دقيقة */
    if (h && h.s === p.s && h.a === p.a && Math.abs(h.at - p.at) < 60000) return;
    try { localStorage.setItem(HKEY, JSON.stringify(p)); } catch (e) { }
  }
  function goLastHeard() {
    var h = lastHeard() || heardFromPlayer();
    if (!h) { toast("لم تسمع آية من المشغل بعد"); return; }
    closeSheet();
    setTimeout(function () {
      openAyah(h.s, h.a);
      toast("آخر آية سمعتها: " + sName(h.s) + " · آية " + num(h.a) + (h.at ? " — " + ago(h.at) : ""));
    }, 90);
  }
  function heardRow(body) {
    var h = lastHeard() || heardFromPlayer();
    if (!h) return null;
    var before = body.lastElementChild;
    toolRow(body, IC_HEARD, "ارجع لآخر آية سمعتها",
      sName(h.s) + " · آية " + num(h.a) + (h.at ? " — " + ago(h.at) : ""),
      function () { goLastHeard(); });
    var b = body.lastElementChild;
    if (!b || b === before) return null;
    b.id = "m22HeardRow";
    return b;
  }
  /* الصف بيتحط آخر الشيت بعد صفوف المسارات التانية (المقارنة والسجدة) —
     مفيش صف موجود بيتغيّر مكانه ولا ترتيبه. */
  function placeHeardRow() {
    var el = document.querySelector(".m22-sheet");
    if (!el || !el.classList.contains("on")) return;
    /* شيت «أدوات المصحف» بس — مش شيت المسبحة ولا آخر ٥ آيات */
    if (el.id !== "m22ToolsSheet") return;
    var body = el.querySelector(".m22-body");
    if (!body) return;
    var mine = body.querySelector("#m22HeardRow");
    if (!(lastHeard() || heardFromPlayer())) {
      if (mine && mine.parentNode) mine.parentNode.removeChild(mine);
      return;
    }
    if (!mine) mine = heardRow(body);
    if (mine && body.lastElementChild !== mine) body.appendChild(mine);
  }

  /* ================================================================
     ٢٢-٧) حفظ الآية العشوائية في العلامات
     العلامات ملك features.js (مفتاح qr_f_marks) وبيقراها مرة واحدة وقت
     التشغيل، فلو كتبنا المفتاح بإيدينا القايمة والتزيين على الصفحة ما
     بيتحدّثوش. عشان كده بنحفظ من نفس مساره (زرار «علامة» بتاعه):
     بنعلّم الآية إنها المقصودة، بعدين بنفتح شيت العلامة ونضغط حفظ.
     ================================================================ */
  /* بيرجع true لو العلامة اتحفظت (أو كانت محفوظة بالفعل) */
  function saveToMarks(s, a, tries) {
    var key = s + ":" + a;
    var el = document.querySelector('#qtext [data-ayah="' + key + '"]');
    var fab = $("fFabMark");
    if (!el || !fab) {
      /* الصفحة ممكن تكون لسه بترسم — بنستنى لحد ثانية ونص قبل الاحتياطي */
      if ((tries || 0) < 12) { setTimeout(function () { saveToMarks(s, a, (tries || 0) + 1); }, 120); return false; }
      return marksFallback(key);
    }
    /* features.js بياخد «الآية المقصودة» من آخر ضغطة على المصحف، فضغطة
       واحدة على الآية دي بتخلّي العلامة عليها بالظبط — وبنرجّع التحديد
       زي ما كان بعد الحفظ. */
    var wasSel = el.classList.contains("sel");
    if (!wasSel) { try { el.click(); } catch (e) { } }
    fab.click();
    var box = document.querySelector(".f-sheet");
    var save = null, del = null, btns = box ? box.querySelectorAll(".f-btn") : [];
    for (var i = 0; i < btns.length; i++) {
      var t = (btns[i].textContent || "").replace(/\s+/g, " ").trim();
      if (t.indexOf("احفظ العلامة") === 0 || t.indexOf("احفظ الاسم") === 0) save = btns[i];
      else if (t.indexOf("أزل العلامة") === 0) del = btns[i];
    }
    var out = false;
    if (box && del) {
      /* الآية عليها علامة خلاص — «شيل العلامة» هو اللي بيبان في الشيت */
      closeFeatSheet(box);
      toast("هذه الآية محفوظة في العلامات بالفعل");
      out = true;
    } else if (box && save) {
      save.click();          /* features.js بيحفظ + بيحدّث القايمة والتزيين + بيقفل شيطه */
      out = true;
    } else {
      if (box) closeFeatSheet(box);
      out = marksFallback(key);
    }
    if (!wasSel) {
      var clr = $("qSelClear");
      if (clr) { try { clr.click(); } catch (e) { } }
    }
    if (out) hideRandBar();
    return out;
  }
  function closeFeatSheet(box) {
    var x = box.querySelector(".f-x");
    if (x) { try { x.click(); } catch (e) { } }
  }
  /* احتياطي: لو features.js اتغيّر ومابقاش فيه زرار العلامة */
  function marksFallback(key) {
    var arr = [];
    try { arr = JSON.parse(localStorage.getItem("qr_f_marks") || "[]"); } catch (e) { arr = []; }
    if (!Array.isArray(arr)) arr = [];
    for (var i = 0; i < arr.length; i++) {
      if (arr[i] && arr[i].key === key) { toast("هذه الآية محفوظة في العلامات بالفعل"); return true; }
    }
    arr.unshift({ key: key, name: "علامة " + num(arr.length + 1), ts: Date.now() });
    try { localStorage.setItem("qr_f_marks", JSON.stringify(arr)); } catch (e) { toast("تعذّر حفظ العلامة"); return false; }
    toast("تم الحفظ في العلامات");
    return true;
  }

  /* شريط نتيجة «آية عشوائية» — بيظهر تحت صفحة المصحف ومعاه زرار الحفظ */
  var rb = null, rbKey = "";
  function randBarEl() {
    if (rb && rb.parentNode) return rb;
    rb = mk("div", "m22-rb");
    rb.id = "m22RandBar";
    document.body.appendChild(rb);
    return rb;
  }
  function hideRandBar() {
    if (rb) rb.classList.remove("on");
    rbKey = "";
  }
  function showRandBar(s, a) {
    var el = randBarEl();
    rbKey = s + ":" + a;
    el.innerHTML = "";
    var ic = mk("span", "m22-rb-i");
    ic.innerHTML = IC_RAND;
    var tx = mk("span", "m22-rb-t");
    tx.appendChild(mk("b", null, sName(s) + " · آية " + num(a)));
    tx.appendChild(mk("i", null, "آية عشوائية"));
    var sv = mk("button", "m22-btn gold m22-rb-b", "حفظ في العلامات");
    sv.type = "button";
    sv.setAttribute("aria-label", "حفظ الآية في العلامات");
    sv.addEventListener("click", function () {
      if (sv.__busy) return;
      sv.__busy = 1;
      if (saveToMarks(s, a, 0)) hideRandBar();
      else setTimeout(function () { sv.__busy = 0; }, 1800);
    });
    var x = mk("button", "m22-rb-x", "✕");
    x.type = "button";
    x.setAttribute("aria-label", "إخفاء");
    x.addEventListener("click", hideRandBar);
    el.appendChild(ic); el.appendChild(tx); el.appendChild(sv); el.appendChild(x);
    el.classList.add("on");
  }
  function tickRandBar() {
    trackHeard();
    if (!rb || !rb.classList.contains("on")) return;
    var view = document.getElementById("view-quran");
    var reading = view && view.classList.contains("reading");
    var here = rbKey ? document.querySelector('#qtext [data-ayah="' + rbKey + '"]') : null;
    if (!reading || !here) hideRandBar();
  }

  /* ================================================================
     ٢٢-٣) وضع التركيز
     ================================================================ */
  function focusOn() {
    var st = appState();
    if (!st.page) { toast("افتح صفحة من المصحف أولًا"); return; }
    document.body.classList.add("m22-focus");
    toast("وضع التركيز — زر ✕ في الأعلى للخروج");
  }
  function focusOff() { document.body.classList.remove("m22-focus"); }
  function focusToggle() {
    if (document.body.classList.contains("m22-focus")) focusOff();
    else focusOn();
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.body.classList.contains("m22-focus")) focusOff();
  });

  /* ================================================================
     ٢٢-٤) المسبحة — في شريط أدوات الصفحة
     نفس عدّاد «المسبحة» اللي في «المزيد» (نفس مفتاح qr_x_tasbih) — عدّاد
     واحد مش اتنين. لو settings-extra محمّل بنشتغل على نفس الأوبجكت اللي
     بيعرضه (window.SX.tasbih) عشان الرقم ما يختلفش بين الشاشتين.
     ================================================================ */
  var TKEY = "qr_x_tasbih";
  var DHIKR = [
    { t: "سُبْحَانَ اللَّه", g: 33 },
    { t: "الْحَمْدُ لِلَّه", g: 33 },
    { t: "اللَّهُ أَكْبَر", g: 34 },
    { t: "لَا إِلَهَ إِلَّا اللَّه", g: 100 },
    { t: "أَسْتَغْفِرُ اللَّه", g: 100 }
  ];
  var TARC = 276.5;                       /* محيط دايرة التقدّم (نصف قطر ٤٤ في ١٠٠) */

  function tasState() {
    var t = null;
    try { if (window.SX && typeof window.SX.tasbih === "function") t = window.SX.tasbih(); } catch (e) { }
    if (t && typeof t.n === "number") {
      if (typeof t.total !== "number") t.total = 0;
      if (typeof t.target !== "number") t.target = 33;
      if (typeof t.dhikr !== "number") t.dhikr = 0;
      return t;
    }
    var o = null;
    try { o = JSON.parse(localStorage.getItem(TKEY) || "null"); } catch (e) { }
    if (!o || typeof o !== "object") o = {};
    if (typeof o.n !== "number") o.n = 0;
    if (typeof o.total !== "number") o.total = 0;
    if (typeof o.target !== "number") o.target = 33;
    if (typeof o.dhikr !== "number") o.dhikr = 0;
    return o;
  }
  function tasSave(t) { try { localStorage.setItem(TKEY, JSON.stringify(t)); } catch (e) { } }
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { } }
  function tasBadge() {
    var b = $("m22TasN");
    if (!b) return;
    var t = tasState();
    b.textContent = String(t.n);         /* أرقام لاتينية */
  }

  function openTasbih() {
    var T = tasState();
    openSheet("المسبحة", function (body) {
      var card = mk("div", "m22-tas");
      var dk = mk("div", "m22-tas-d", DHIKR[T.dhikr] ? DHIKR[T.dhikr].t : DHIKR[0].t);
      card.appendChild(dk);

      var tap = mk("button", "m22-tas-tap");
      tap.type = "button";
      tap.setAttribute("aria-label", "سبّح");
      tap.innerHTML = '<svg class="m22-tas-ring" viewBox="0 0 100 100" aria-hidden="true">' +
        '<circle class="bg" cx="50" cy="50" r="44"/>' +
        '<circle class="fg" cx="50" cy="50" r="44" transform="rotate(-90 50 50)" stroke-dasharray="' + TARC + '" stroke-dashoffset="' + TARC + '"/></svg>' +
        '<span class="m22-tas-n">0</span><span class="m22-tas-h">اضغط للتسبيح</span>';
      var nEl = tap.querySelector(".m22-tas-n");
      var arc = tap.querySelector(".fg");
      var meta = mk("div", "m22-tas-meta");

      function paint() {
        var t = tasState();
        nEl.textContent = String(t.n);
        meta.textContent = (t.target > 0 ? "من " + t.target : "بدون هدف") + " · إجمالي " + t.total;
        var pct = t.target > 0 ? Math.min(1, t.n / t.target) : 0;
        arc.setAttribute("stroke-dashoffset", String(Math.round(TARC * (1 - pct) * 10) / 10));
        dk.textContent = DHIKR[t.dhikr] ? DHIKR[t.dhikr].t : DHIKR[0].t;
        var chips = card.querySelectorAll("[data-d]");
        for (var i = 0; i < chips.length; i++) {
          chips[i].classList.toggle("sel", Number(chips[i].getAttribute("data-d")) === Number(t.dhikr));
        }
        var tg = card.querySelectorAll("[data-t]");
        for (var k = 0; k < tg.length; k++) {
          tg[k].classList.toggle("sel", Number(tg[k].getAttribute("data-t")) === Number(t.target));
        }
        tasBadge();
      }

      tap.addEventListener("click", function () {
        var t = tasState();
        t.n++; t.total++;
        buzz(12);
        if (t.target > 0 && t.n >= t.target) { buzz([40, 60, 40]); toast("تمّ العدد " + t.target); }
        tasSave(t); paint();
      });
      card.appendChild(tap);
      card.appendChild(meta);

      var chips = mk("div", "m22-tas-chips");
      DHIKR.forEach(function (d, i) {
        var c = mk("button", "m22-chip", d.t);
        c.type = "button";
        c.setAttribute("data-d", String(i));
        c.addEventListener("click", function () {
          var t = tasState();
          t.dhikr = i; t.target = d.g; t.n = 0;
          tasSave(t); paint();
        });
        chips.appendChild(c);
      });
      card.appendChild(chips);

      var tchips = mk("div", "m22-tas-chips");
      [33, 99, 100, 0].forEach(function (n) {
        var c = mk("button", "m22-chip", n ? "الهدف " + n : "بدون هدف");
        c.type = "button";
        c.setAttribute("data-t", String(n));
        c.addEventListener("click", function () {
          var t = tasState();
          t.target = n; tasSave(t); paint();
        });
        tchips.appendChild(c);
      });
      card.appendChild(tchips);

      var row = mk("div", "m22-btnrow");
      var zero = mk("button", "m22-btn", "تصفير العدّاد");
      zero.type = "button";
      zero.addEventListener("click", function () {
        var t = tasState();
        t.n = 0; tasSave(t); paint(); toast("تم تصفير العدّاد");
      });
      row.appendChild(zero);
      card.appendChild(row);
      body.appendChild(card);
      body.appendChild(mk("div", "m22-note", "نفس عدّاد «المسبحة» في المزيد — يُحفظ تلقائيًا ويكمل من حيث توقفت."));
      paint();
    });
  }

  /* ================================================================
     ٢٢-٢) آخر ٥ آيات — من موضع القراءة اللي التطبيق بيسجّله
     (نفس مفتاح qr_x_last5 اللي settings-extra بيكتب فيه كل ١.٥ ثانية)
     ================================================================ */
  var LKEY = "qr_x_last5";
  function lastList() {
    var a = null;
    try { a = JSON.parse(localStorage.getItem(LKEY) || "[]"); } catch (e) { a = null; }
    if (!Array.isArray(a)) a = [];
    return a.filter(function (x) { return x && x.s && x.a; }).slice(0, 5);
  }
  /* وقت نسبي حقيقي: ثواني ← دقايق ← ساعات ← امبارح ← أيام.
     الثواني مش تزيّد: من غيرها الخمس سطور بيطلعوا كلهم «دلوقتي». */
  function ago(ts) {
    var d = Math.max(0, Date.now() - Number(ts || 0));
    var sec = Math.floor(d / 1000);
    function q(n, one, two, many) {
      if (n === 1) return one;
      if (n === 2) return two;
      if (n <= 10) return n + " " + many;
      return n + " " + one;
    }
    if (sec < 60) return "من " + q(sec, "ثانية", "ثانيتين", "ثواني");
    var mn = Math.floor(sec / 60);
    if (mn < 60) return "من " + q(mn, "دقيقة", "دقيقتين", "دقائق");
    var h = Math.floor(mn / 60);
    if (h < 24) return "من " + q(h, "ساعة", "ساعتين", "ساعات");
    var dy = Math.floor(h / 24);
    if (dy === 1) return "أمس";
    return "من " + q(dy, "يوم", "يومين", "أيام");
  }
  function ayahSnippet(s, a) {
    if (!TEXT || !TEXT[s] || !TEXT[s].verses) return "";
    var v = TEXT[s].verses[a - 1];
    return v ? String(v.text_uthmani || "") : "";
  }
  function openLast5() {
    openSheet("آخر 5 آيات", function (body) {
      var list = mk("div", "m22-l5");
      var arr = lastList();
      if (!arr.length) {
        list.appendChild(mk("div", "m22-l5-empty", "لا توجد مواضع محفوظة بعد. أول ما تقرأ آية في المصحف ستظهر هنا تلقائيًا."));
      } else {
        arr.forEach(function (x, i) {
          var b = mk("button", "m22-l5i");
          b.type = "button";
          b.setAttribute("aria-label", sName(x.s) + " آية " + x.a);
          var nm = sName(x.s) + " · آية " + x.a;
          b.innerHTML = '<span class="i">' + String(i + 1) + '</span>' +
            '<span class="m"><span class="nm">' + nm + '</span>' +
            '<span class="tx"></span></span>' +
            '<span class="tm">' + ago(x.t) + '</span>';
          var tx = b.querySelector(".tx");
          var txt = (x.x && String(x.x).trim()) || ayahSnippet(x.s, x.a);
          if (txt) tx.textContent = txt;
          b.addEventListener("click", function () { closeSheet(); openAyah(Number(x.s), Number(x.a)); });
          list.appendChild(b);
          if (!txt) {
            /* النص لسه بيتحمّل: نكمّله أول ما يوصل من غير ما نلمس الصف */
            loadText(function () {
              if (!tx.parentNode) return;
              var t2 = ayahSnippet(x.s, x.a);
              if (t2) tx.textContent = t2;
            });
          }
        });
      }
      body.appendChild(list);
      if (arr.length) body.appendChild(clearRow());
      body.appendChild(mk("div", "m22-note", "يُسجَّل تلقائيًا كلما قرأت آية. اضغط على أي واحدة لفتحها."));
    });
  }

  /* ================================================================
     ٢٢-٨) مسح قايمة «آخر ٥ آيات»
     القايمة بتتكتب من settings-extra.js (window.SX.last) كل ١.٥ ثانية،
     فبنفضّي نفس المصفوفة اللي في الذاكرة قبل التخزين — وإلا كانت رجعت
     تاني أول ما يقلب صفحة.
     ================================================================ */
  function clearLast5() {
    try {
      var L = (window.SX && typeof window.SX.last === "function") ? window.SX.last() : null;
      if (L && typeof L.length === "number") L.length = 0;
    } catch (e) { }
    try { localStorage.setItem(LKEY, "[]"); } catch (e) { }
  }
  function clearRow() {
    var box = mk("div", "m22-clr");
    var q = mk("div", "m22-clr-q", "ستُمسح القائمة كلها. متأكد؟");
    var row = mk("div", "m22-btnrow m22-clr-no");
    var bClr = mk("button", "m22-btn m22-clr-b");
    bClr.type = "button";
    bClr.setAttribute("aria-label", "مسح قائمة آخر 5 آيات");
    bClr.innerHTML = IC_TRASH + '<span>مسح القائمة</span>';
    var row2 = mk("div", "m22-btnrow m22-clr-yes");
    var bYes = mk("button", "m22-btn gold", "امسح");
    var bNo = mk("button", "m22-btn", "إلغاء");
    bYes.type = "button"; bNo.type = "button";
    bClr.addEventListener("click", function () { box.classList.add("ask"); });
    bNo.addEventListener("click", function () { box.classList.remove("ask"); });
    bYes.addEventListener("click", function () {
      clearLast5();
      openLast5();                    /* نفس الشيت بيتعاد بناؤه — من غير قفل وفتح */
      toast("تم مسح القائمة");
    });
    row.appendChild(bClr);
    row2.appendChild(bYes); row2.appendChild(bNo);
    box.appendChild(q); box.appendChild(row); box.appendChild(row2);
    return box;
  }

  /* ================================================================
     شيت عام (أدوات المصحف / المسبحة / مشاركة الصفحة)
     ================================================================ */
  var back = null, sheet = null, sheetOnClose = null;
  function sheetEl() {
    if (sheet) return sheet;
    back = mk("div", "m22-back");
    back.addEventListener("click", closeSheet);
    sheet = mk("div", "m22-sheet");
    document.body.appendChild(back);
    document.body.appendChild(sheet);
    return sheet;
  }
  function openSheet(title, build) {
    var el = sheetEl();
    sheetOnClose = null;
    el.innerHTML = "";
    /* ID ثابت لشيت «أدوات المصحف» عشان أي مسار تاني يعرف إن ده شيت الأدوات */
    if (title === "أدوات المصحف") el.id = "m22ToolsSheet";
    else el.removeAttribute("id");
    var hd = mk("div", "m22-hd");
    hd.appendChild(mk("b", null, title));
    var x = mk("button", "m22-x", "✕");
    x.type = "button";
    x.setAttribute("aria-label", "إغلاق");
    x.addEventListener("click", closeSheet);
    hd.appendChild(x);
    el.appendChild(hd);
    var body = mk("div", "m22-body");
    el.appendChild(body);
    build(body);
    back.classList.add("on");
    el.classList.add("on");
    /* صف «ارجع لآخر آية سمعتها» بيتحط بعد ما صفوف المسارات التانية تتركّب */
    setTimeout(placeHeardRow, 150);
    setTimeout(placeHeardRow, 420);
  }
  function closeSheet() {
    if (back) back.classList.remove("on");
    if (sheet) sheet.classList.remove("on");
    var f = sheetOnClose; sheetOnClose = null;
    if (f) { try { f(); } catch (e) { } }
  }

  /* ================================================================
     ٢٢-٥) مشاركة الصفحة كصورة
     ================================================================ */
  var FONT_SEEN = {};
  function pad3(n) { return ("000" + n).slice(-3); }
  function ensureFont(name) {
    if (!name) return Promise.resolve(false);
    if (FONT_SEEN[name]) return FONT_SEEN[name];
    var file = name === "QCF4_QBSML" ? "QCF4_QBSML.woff2" : name + "_W.woff2";
    var st = document.createElement("style");
    st.textContent = '@font-face{font-family:"' + name + '";src:url("fonts/qcf/' + file + '") format("woff2");font-display:block;}';
    document.head.appendChild(st);
    var p;
    try { p = document.fonts.load('80px "' + name + '"', "\u0627"); } catch (e) { p = Promise.resolve(); }
    FONT_SEEN[name] = p.then(function () { return true; }, function () { return false; });
    return FONT_SEEN[name];
  }
  function cssVar(name) {
    return (getComputedStyle(document.documentElement).getPropertyValue(name) || "").trim();
  }
  /* لون الورق والحبر من الصفحة اللي على الشاشة نفسها — مفيش لون مكتوب هنا.
     الورق بيتقري من صفحة المصحف (mpage) الأول: في الوضع الغامق كارت الصفحة
     غامق لكن ورقة المصحف نفسها فاتحة، فلو خدنا الكارت الصورة تطلع غامق
     على غامق ومش بتتقرا. */
  function cardPaper() {
    var c = document.querySelector("#qtext .mpage.mlines.qcf") ||
            document.querySelector("#qtext .mpage") ||
            document.querySelector("#qtext .vf-frame") ||
            document.querySelector("#readerView > .card");
    var col = c ? getComputedStyle(c).backgroundColor : "";
    if (!col || col === "rgba(0, 0, 0, 0)" || col === "transparent") col = cssVar("--card2") || cssVar("--bg") || "white";
    return col;
  }
  function pageInk() {
    var el = document.querySelector("#qtext .qrun") || document.querySelector("#qtext .mline");
    var col = el ? getComputedStyle(el).color : "";
    return col || cssVar("--text") || "black";
  }
  function wordWidth(g, w, F) {
    g.font = F.toFixed(2) + 'px "' + w.font + '", serif';
    return g.measureText(w.char || "").width;
  }
  function lineWidth(g, ln, F) {
    var t = 0, ws = ln.words || [];
    for (var i = 0; i < ws.length; i++) t += wordWidth(g, ws[i], F);
    return t;
  }

  /* صفحة المصحف كصورة: نفس جليفات خط الصفحة اللي في quran/qcf، بنرسمها على
     كانفاس بنفس نسبة الصفحة ١.٨٩ — مفيش نص مكتوب بإيد.

     السطر بيترسم كله كنص واحد مش كلمة كلمة: خطوط QCF بتعتمد على GSUB/GPOS
     جوه الفونت، فلما ترسم كل جليف لوحده الكلمات بتتفكك وتتراكب. نص واحد
     للسطر كله = نفس تشكيل الصفحة اللي على الشاشة بالظبط.
     وكانفاس مش وارث اتجاه الصفحة (RTL) لأنه مش متحطوط في الـDOM، فبنحدد
     direction = rtl بنفسنا عشان ترتيب السطر يبقى من اليمين. */
  function toAr(n) {
    var ar = "0123456789";
    return String(n).replace(/[0-9]/g, function (c) { return ar.charAt(+c); });
  }
  function lineText(ln) {
    var ws = ln.words || [], s = "";
    for (var i = 0; i < ws.length; i++) s += (ws[i].char || "");
    return s;
  }
  function lineFont(ln) {
    var ws = ln.words || [];
    return (ws[0] && ws[0].font) || "";
  }

  function drawPage(d) {
    var lines = d.lines || [];
    var W = 1080, H = Math.round(W * 1.89);
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var g = cv.getContext("2d");
    var paper = cardPaper(), ink = pageInk(), gold = cssVar("--gold");

    try { g.direction = "rtl"; } catch (e) { }        /* ترتيب السطر من اليمين */
    try { g.letterSpacing = "0px"; } catch (e) { }

    g.fillStyle = paper; g.fillRect(0, 0, W, H);

    /* إطار الصفحة: خطين رفيعين بلون التطبيق، زي إطار المصحف المطبوع */
    g.strokeStyle = gold; g.lineWidth = 2;
    g.globalAlpha = 0.30; g.strokeRect(24, 24, W - 48, H - 48);
    g.globalAlpha = 0.15; g.strokeRect(34, 34, W - 68, H - 68);
    g.globalAlpha = 1;

    var padX = 62, padT = 52, padB = 40;
    var innerW = W - padX * 2;

    /* اسم السورة اللي في ترويسة الصفحة: آخر سورة بتبدأ فيها (زي ما التطبيق بيعمل) */
    var sNo = (d.surahs && d.surahs[0] && d.surahs[0].id) || 1;
    for (var li = lines.length - 1; li >= 0; li--) {
      var lw = lines[li].words || [];
      for (var wi = 0; wi < lw.length; wi++) {
        if (lw[wi].type === "surah_header" && lw[wi].sura) { sNo = lw[wi].sura; li = -1; break; }
      }
    }
    var title = "";
    (d.surahs || []).forEach(function (s) { if (Number(s.id) === Number(sNo)) title = s.name_arabic || s.name || ""; });
    if (!title) {
      try { title = QR.surahName(Number(sNo)) || ""; } catch (e) { }
    }

    g.fillStyle = ink;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = '600 33px Cairo, "Segoe UI", sans-serif';
    if (title) g.fillText(title, W / 2, padT + 24);

    g.strokeStyle = gold; g.globalAlpha = 0.45; g.lineWidth = 2;
    g.beginPath(); g.moveTo(padX, padT + 54); g.lineTo(W - padX, padT + 54); g.stroke();
    g.globalAlpha = 1;

    var top = padT + 92, bot = H - padB - 46;
    var rows = lines.length || GRID;              /* الصفحة القصيرة بتاخد قدّها زي الشاشة */
    var pitch = (bot - top) / rows;

    /* مقاس واحد للصفحة كلها: أوسع سطر هو اللي بيحدده، وبعدين الارتفاع */
    var F = pitch * 0.62;
    function measure(ln, size) {
      g.font = size.toFixed(2) + 'px "' + lineFont(ln) + '", serif';
      return g.measureText(lineText(ln));
    }
    var widest = 0;
    lines.forEach(function (ln) {
      if (!ln.words || !ln.words.length) return;
      var w = measure(ln, F).width;
      if (w > widest) widest = w;
    });
    if (widest > innerW && widest > 0) F = F * innerW / widest;

    /* الجليف ممكن يكون أطول من خانته (مدّات فوق وتحت) — بنقص المقاس لو لزم */
    var tallest = 0;
    lines.forEach(function (ln) {
      if (!ln.words || !ln.words.length) return;
      var m = measure(ln, F);
      var h = (m.actualBoundingBoxAscent || 0) + (m.actualBoundingBoxDescent || 0);
      if (h > tallest) tallest = h;
    });
    if (tallest > pitch * 0.9 && tallest > 0) F = F * (pitch * 0.9) / tallest;
    if (F < 6) F = 6;

    /* قياس جليف واحد (شريط السورة / البسملة) وتظبيطه عشان يدخل في سطره */
    function glyphFit(w, maxW, maxH) {
      var F0 = 100;
      g.font = F0 + 'px "' + w.font + '", serif';
      var m = g.measureText(w.char || "");
      var bw = m.width || 1;
      var bh = (m.actualBoundingBoxAscent || F0 * 0.72) + (m.actualBoundingBoxDescent || F0 * 0.24);
      if (bh < 1) bh = F0 * 0.96;
      return Math.max(6, Math.min(F0 * maxW / bw, F0 * maxH / bh));
    }

    lines.forEach(function (ln, i) {
      var ws = ln.words || [];
      if (!ws.length) return;
      var cy = top + (i + 0.5) * pitch;
      var isBand = ws.length === 1 && ws[0].type === "surah_header";
      var isBis = ws.length === 1 && ws[0].type === "bismillah";

      if (isBand || isBis) {
        /* شريط السورة أو البسملة: جليف واحد بيتوسّط بمقاس يدخل في سطره */
        var Fg = isBand ? glyphFit(ws[0], innerW * 0.80, pitch * 0.50)
                        : glyphFit(ws[0], innerW * 0.50, pitch * 0.40);
        g.font = Fg.toFixed(2) + 'px "' + ws[0].font + '", serif';
        var mg = g.measureText(ws[0].char || "");
        var ag = mg.actualBoundingBoxAscent || Fg * 0.7, dg = mg.actualBoundingBoxDescent || Fg * 0.25;
        g.fillStyle = ink;
        g.textAlign = "center";
        g.textBaseline = "alphabetic";
        g.fillText(ws[0].char || "", W / 2, cy + (ag - dg) / 2 + (isBis ? pitch * 0.04 : 0));
        return;
      }

      /* سطر عادي: نص واحد، متوسّط، وبيتبرّر للحدين لو الفرق صغير (زي المطبوع) */
      var txt = lineText(ln), font = lineFont(ln);
      g.font = F.toFixed(2) + 'px "' + font + '", serif';
      var m = g.measureText(txt);
      var asc = m.actualBoundingBoxAscent || F * 0.7;
      var desc = m.actualBoundingBoxDescent || F * 0.25;
      var slack = innerW - m.width;
      var ls = 0, hasLS = false;
      try { hasLS = ("letterSpacing" in g); } catch (e) { hasLS = false; }
      if (hasLS && ws.length > 1 && slack > 0 && slack < innerW * 0.12) {
        ls = slack / Math.max(1, txt.length - 1);
        g.letterSpacing = ls.toFixed(2) + "px";
      }
      g.fillStyle = ink;
      g.textAlign = "center";
      g.textBaseline = "alphabetic";
      /* في RTL المسافة الزايدة بتقع على الشمال، فبنزح الطرح بنصّها */
      g.fillText(txt, W / 2 - (ls ? ls / 2 : 0), cy + (asc - desc) / 2);
      if (ls) { g.letterSpacing = "0px"; }
    });

    /* رقم الصفحة تحت — أرقام عربية زي صفحة المصحف المطبوعة،
       بنفس لون حبر الصفحة وبمقاس يتقرا في صورة عرضها ١٠٨٠ */
    g.fillStyle = ink;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = '700 46px Cairo, "Segoe UI", sans-serif';
    g.fillText(toAr(d.page), W / 2, H - padB - 18);

    return cv;
  }

  var shotBlob = null, shotName = "";
  function downloadBlob(blob, name) {
    try {
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 1500);
    } catch (e) { toast("تعذّر حفظ الصورة"); }
  }
  function shareShot() {
    if (!shotBlob) { toast("الصورة ما زالت تُجهَّز"); return; }
    var file = null;
    try { file = new File([shotBlob], shotName, { type: "image/png" }); } catch (e) { }
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file] }).catch(function () { });
      return;
    }
    downloadBlob(shotBlob, shotName);
  }

  function openShot() {
    var st = appState();
    var pageNo = Number(st.page) || 0;
    if (!pageNo) { toast("افتح صفحة من المصحف أولًا"); return; }
    shotBlob = null;
    shotName = "quran-page-" + num(pageNo) + ".png";
    openSheet("صفحة " + num(pageNo) + " كصورة", function (body) {
      var box = mk("div", "m22-shot");
      var loading = mk("div", "m22-load", "جارٍ تجهيز الصورة…");
      box.appendChild(loading);
      body.appendChild(box);
      var row = mk("div", "m22-btnrow");
      var bShare = mk("button", "m22-btn gold", "مشاركة");
      bShare.type = "button"; bShare.disabled = true;
      var bSave = mk("button", "m22-btn", "تنزيل");
      bSave.type = "button"; bSave.disabled = true;
      row.appendChild(bShare); row.appendChild(bSave);
      body.appendChild(row);
      body.appendChild(mk("div", "m22-note", "صورة نقية للصفحة نفسها بخط المصحف، دون أي أزرار أو واجهة."));

      bShare.addEventListener("click", shareShot);
      bSave.addEventListener("click", function () {
        if (!shotBlob) { toast("الصورة ما زالت تُجهَّز"); return; }
        downloadBlob(shotBlob, shotName);
      });

      fetch("quran/qcf/" + pad3(pageNo) + ".json", { cache: "force-cache" })
        .then(function (r) { if (!r.ok) throw new Error("http"); return r.json(); })
        .then(function (d) {
          var fonts = {};
          (d.lines || []).forEach(function (ln) {
            (ln.words || []).forEach(function (w) { if (w.font) fonts[w.font] = 1; });
          });
          return Promise.all(Object.keys(fonts).map(ensureFont)).then(function () {
            var cv = drawPage(d);
            var img = mk("img");
            img.alt = "صفحة " + num(pageNo) + " من المصحف";
            box.innerHTML = "";
            box.appendChild(img);
            img.src = cv.toDataURL("image/png");
            cv.toBlob(function (b) {
              if (!b) { toast("تعذّر تجهيز الصورة"); return; }
              shotBlob = b;
              bShare.disabled = false;
              bSave.disabled = false;
            }, "image/png");
          });
        })
        .catch(function () {
          box.innerHTML = "";
          box.appendChild(mk("div", "m22-load", "تعذّر تجهيز صورة الصفحة. تحقق من الاتصال بالإنترنت وأعد المحاولة."));
        });
    });
  }

  /* ================================================================
     م٢٤-أ) تنسيق الصفحة القصيرة (الفاتحة وأول البقرة)
     المطبوع: كل الصفحات بمقاس خط واحد وبإيقاع ١٥ سطر، والصفحة القصيرة
     كتلتها بتتوسّط رأسيًا وسطورها بتتوسّط أفقيًا — مش بتتمدّد لحد الحدين.
     vf.js بيحسب المقاس من عدد سطور الصفحة نفسها (٨ سطور = خط أكبر وإيقاع
     أوسع)، فالصفحة القصيرة كانت بتطلع خط أكبر ومسافات أوسع من المطبوع.
     بنعيد الحساب هنا بعد vf.js بنفس أرقامه: المقاس على شبكة ١٥ سطر،
     والإيقاع ch/15، والكتلة متوسّطة. مقاس الصفحة نفسه ما بيتغيّرش.
     ================================================================ */
  var GRID = 15;                       /* شبكة المصحف المطبوع: ١٥ سطر */
  var LH = 2.32;                       /* ارتفاع السطر = ٢٫٣٢ × الخط (ثابت vf.js) */
  var lastKey = "";

  function pageEl() {
    var host = $("qtext");
    if (!host) return null;
    var pg = host.querySelector(".mpage.mlines.qcf");
    if (!pg || !pg.getClientRects().length) return null;
    if (!pg.style.width || !pg.style.height) return null;   /* vf.js لسه ما حسبش */
    return { host: host, pg: pg };
  }

  function isSparse(pg) {
    var rows = parseInt(pg.getAttribute("data-rows"), 10) || GRID;
    return rows < GRID;
  }

  /* بسملة السطر المستقل: في المطبوع أكبر من خط الآيات وبتاخد ~٧٠٪ من عرض النص،
     وعندنا كانت بتترسم بمقاس أصغر من الآيات (٠٫٨ × --qsize). بنظبط مقاس الجليف
     نفسه على نسبة من عرض الصفحة — مش بنكتب أي حرف. */
  var BASMALA_PCT = 0.72;
  function sizeBasmala(pg, cw) {
    var els = pg.querySelectorAll(".mline.hdr:not(.band)");
    for (var i = 0; i < els.length; i++) {
      var sp = els[i].querySelector(".qrun") || els[i];
      var cur = parseFloat(getComputedStyle(sp).fontSize) || 0;
      if (!cur) continue;
      var w = sp.getBoundingClientRect().width;
      if (!w || w < 1) continue;
      var fs = cur * (cw * BASMALA_PCT) / w;
      if (!isFinite(fs) || fs <= 0) continue;
      if (fs > cur * 3) fs = cur * 3;
      sp.style.fontSize = (Math.round(fs * 100) / 100) + "px";
    }
  }

  function relayoutSparse(o) {
    var pg = o.pg;
    var W = pg.offsetWidth, H = pg.offsetHeight;
    if (W < 100 || H < 100) return;
    var cs = getComputedStyle(pg);
    var cw = W - (parseFloat(cs.paddingLeft) || 0) * 2;
    if (cw < 80) return;

    /* مقاس الخط والإيقاع زي ما vf.js حسبهم (الصفحة القصيرة بتاخد ارتفاعها
       كله زي المطبوع) — بنشيل التمديد الأفقي بس، وكل سطر يتوسّط بحجمه. */
    var lines = [].slice.call(pg.querySelectorAll(".mline"));
    lines.forEach(function (l) {
      l.style.letterSpacing = "0px";
      l.style.wordSpacing = "0px";
      l.style.paddingLeft = "0px";
      l.style.paddingRight = "0px";
      if (/hdr|band/.test(l.className)) return;
      l.style.textAlign = "center";
      l.style.textAlignLast = "center";
      l.setAttribute("data-m24c", "1");
    });
    lastKey = "sparse";
    sizeBasmala(pg, cw);
  }

  function restoreSparse(o) {
    /* رجوع الصفحة العادية زي ما vf.js سابها: نشيل اللي حطيناه بس */
    var pg = o.pg;
    pg.style.alignContent = "";
    [].slice.call(pg.querySelectorAll('.mline[data-m24c]')).forEach(function (l) {
      l.style.textAlign = "";
      l.style.textAlignLast = "";
      l.removeAttribute("data-m24c");
    });
    lastKey = "";
  }

  /* بدون إطار: بنشيل الإطار والترويسة، وبنستخدم المساحة اللي فضلت في إن
     النص يكبّر لحد ما يلمس عرض الصفحة (نفس قيد vf.js: مش أكبر من العرض). */
  var nfPad = null;
  function relayoutNoFrame(o) {
    var host = o.host, pg = o.pg;
    var W = pg.offsetWidth, H = pg.offsetHeight;
    if (W < 100 || H < 100) return;
    var cs = getComputedStyle(pg);
    var padX = parseFloat(cs.paddingLeft) || 0;
    var padB = parseFloat(cs.paddingBottom) || 0;
    var cw = W - padX * 2;
    var padT = 6;
    var ch = H - padT - padB;
    if (cw < 80 || ch < 80) return;
    var rows = parseInt(pg.getAttribute("data-rows"), 10) || GRID;
    var lines = [].slice.call(pg.querySelectorAll(".mline"));
    if (!lines.length) return;

    /* الحشو في vf.css متعرّف من متغيّر بـ!important، فبنغيّر المتغيّر نفسه */
    if (nfPad === null) nfPad = pg.style.getPropertyValue("--vf-pt") || "";
    pg.style.setProperty("--vf-pt", padT + "px");

    /* قياس السطور الطبيعية عند ٢٤px (بعد تصفير أي تمديد) */
    lines.forEach(function (l) {
      l.style.letterSpacing = "0px";
      l.style.wordSpacing = "0px";
      l.style.paddingLeft = "0px";
      l.style.paddingRight = "0px";
    });
    host.style.setProperty("--qsize", "24px");
    void pg.offsetWidth;
    var maxNat = 0;
    lines.forEach(function (l) {
      if (/band/.test(l.className)) return;
      var ow = l.style.width;
      l.style.width = "max-content";
      var w = l.getBoundingClientRect().width;
      l.style.width = ow;
      if (w > maxNat) maxNat = w;
    });

    var fsW = maxNat > 0 ? 24 * (cw - 2) / maxNat : 24;
    var fs = Math.min(fsW, ch / (rows * LH));
    fs = Math.floor(fs * 100) / 100;
    if (fs < 9) fs = 9;
    host.style.setProperty("--qsize", fs + "px");

    var pitch = Math.round((ch / rows) * 100) / 100;
    pg.style.gridTemplateRows = "repeat(" + rows + "," + pitch + "px)";
    pg.style.setProperty("--mpitch", pitch + "px");
    pg.style.alignContent = "start";

    /* تبرير السطور على عرض الصفحة الجديد (نفس سقف vf.js) */
    lines.forEach(function (l) {
      if (/hdr|band/.test(l.className)) {
        l.style.textAlign = "center";
        l.style.textAlignLast = "center";
        l.style.letterSpacing = "0px";
        l.style.wordSpacing = "0px";
        return;
      }
      l.style.textAlign = "right";
      l.style.textAlignLast = "right";
      var n = (l.textContent || "").length;
      if (n < 2) return;
      var ls = 0;
      for (var k = 0; k < 8; k++) {
        var ow2 = l.style.width;
        l.style.width = "max-content";
        var w = l.getBoundingClientRect().width;
        l.style.width = ow2;
        var d = (cw - 1) - w;
        if (Math.abs(d) < 0.3) break;
        ls = Math.max(-1.2, ls + d / n);
        if (ls > 3.4) { ls = 3.4; }
        l.style.letterSpacing = ls.toFixed(3) + "px";
      }
      var ow3 = l.style.width;
      l.style.width = "max-content";
      var w2 = l.getBoundingClientRect().width;
      l.style.width = ow3;
      var d2 = (cw - 1) - w2;
      if (d2 > 0.5) {
        var sp = (l.textContent.match(/\s/g) || []).length || 1;
        l.style.wordSpacing = Math.min(9, d2 / sp).toFixed(3) + "px";
      }
    });
    lastKey = "noframe";
    sizeBasmala(pg, cw);
  }

  function refine() {
    if (window.__mfxOn) return;   /* v210: التخطيط الثابت (mfx.js) هو المسؤول عن مقاس صفحة المصحف */
    var o = pageEl();
    if (!o) return;
    if (document.body.classList.contains("m24-noframe")) { relayoutNoFrame(o); return; }
    if (isSparse(o.pg)) relayoutSparse(o);
    else {
      if (lastKey) restoreSparse(o);
      /* الصفحات العادية: بس ضبط مقاس سطر البسملة على المطبوع */
      var pg = o.pg;
      var cs = getComputedStyle(pg);
      var cw = pg.offsetWidth - (parseFloat(cs.paddingLeft) || 0) * 2;
      if (cw > 80) sizeBasmala(pg, cw);
    }
  }
  function refineSafe() { try { refine(); } catch (e) { } }

  function hookLayout() {
    /* بعد أي إعادة حساب من vf.js (fitPage / sizePage) نعيد تنسيقنا */
    ["sizePage", "fitPage"].forEach(function (n) {
      var fn = window[n];
      if (typeof fn !== "function" || fn.__m24) return;
      var w = function () {
        var r = fn.apply(this, arguments);
        refineSafe();
        return r;
      };
      w.__m24 = 1;
      window[n] = w;
    });
    window.addEventListener("resize", function () { setTimeout(refineSafe, 180); });
    window.addEventListener("orientationchange", function () { setTimeout(refineSafe, 380); });
    var host = $("qtext");
    if (host && window.MutationObserver) {
      var t = 0;
      new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(refineSafe, 260);      /* بعد ما vf.js يعيد الرسم */
      }).observe(host, { childList: true });
    }
    [80, 400, 1200, 2400].forEach(function (ms) { setTimeout(refineSafe, ms); });
    /* شبكة أمان: لو vf.js عاد وحسب من جديد، نرجّع تنسيقنا */
    var seen = "";
    setInterval(function () {
      var o = pageEl();
      if (!o) return;
      var q = o.host.style.getPropertyValue("--qsize");
      var rows = o.pg.getAttribute("data-rows") || "";
      var no = (o.pg.querySelector(".mpageno") || {}).textContent || "";
      var key = q + "|" + rows + "|" + o.pg.offsetWidth + "|" + no;
      if (key !== seen) { seen = key; refineSafe(); return; }
      if (document.body.classList.contains("m24-noframe")) {
        if (lastKey !== "noframe") refineSafe();
        return;
      }
      if (isSparse(o.pg)) {
        if (lastKey !== "sparse") refineSafe();
        return;
      }
      /* صفحة عادية: لو سطر البسملة لسه مامقاسش، نقيسه */
      var hdrs = o.pg.querySelectorAll(".mline.hdr:not(.band) .qrun");
      for (var i = 0; i < hdrs.length; i++) {
        if (!hdrs[i].style.fontSize) { refineSafe(); return; }
      }
    }, 400);
  }

  /* ================================================================
     م٢٤-ب) خيارات العرض: قراءة ليل · بدون إطار · علامات الوقف
     كلها بتتخزن في localStorage وبتتطبّق بعد الرسم (كلاس على body).
     مفيش أي لون جديد من عندي: قراءة ليل بتقرا توكنز --m24-night-bg /
     --m24-night-ink، ولو مش موجودين بترجع لمتغيرات التطبيق.
     ================================================================ */
  var PK = "m24_prefs_v1";
  function mprefs() { try { return JSON.parse(localStorage.getItem(PK) || "{}") || {}; } catch (e) { return {}; } }
  function mset(k, v) { var p = mprefs(); p[k] = v; try { localStorage.setItem(PK, JSON.stringify(p)); } catch (e) { } }

  function applyNight(on) {
    document.body.classList.toggle("m24-night", !!on);
    mset("night", !!on);
  }
  function applyNoFrame(on) {
    document.body.classList.toggle("m24-noframe", !!on);
    mset("noframe", !!on);
    var pg = document.querySelector("#qtext .mpage.mlines.qcf");
    if (pg) {
      if (nfPad !== null) { pg.style.setProperty("--vf-pt", nfPad || ""); nfPad = null; }
      lastKey = "";
      if (on) refineSafe();
      else { try { window.dispatchEvent(new Event("resize")); } catch (e) { } setTimeout(refineSafe, 200); }
    }
  }
  /* تحسين الخط: الصفحة كلها بتتكبّر/بتصغّر بنفس النسبة (مش الخط لوحده)،
     فالنسبة 1.889 والمحاذاة بيفضلوا زي ما هما، ومفيش قص لأن الحاوية بتتوسّع. */
  var ZOOMS = [0.92, 1, 1.1];
  function zoomIdx() {
    var z = Number(mprefs().zoom);
    if (!isFinite(z) || !z) return 1;
    for (var i = 0; i < ZOOMS.length; i++) if (Math.abs(ZOOMS[i] - z) < 0.001) return i;
    return 1;
  }
  function applyZoom(i) {
    i = Math.max(0, Math.min(ZOOMS.length - 1, i));
    var k = ZOOMS[i];
    mset("zoom", k);
    var host = $("qtext");
    if (!host) return;
    var card = host.closest ? host.closest("#readerView > .card") : null;
    if (k === 1) {
      host.style.transform = "";
      host.style.transformOrigin = "";
      if (card) { card.style.overflow = ""; card.style.overflowY = ""; }
    } else {
      host.style.transform = "scale(" + k + ")";
      host.style.transformOrigin = "top center";
      /* vf.js بيقيس getBoundingClientRect للصفحة كل ٤٠٠ms؛ مع التكبير بيرجع
         مقاس أكبر فيفكّر إن الصفحة خرجت عن المساحة ويصغّر الخط (ده اللي كان
         بيخلّي «أكبر» مكسبه صفر). بنخليه يقيس المقاس الأصلي قبل التكبير. */
      var pgz = host.querySelector(".mpage.mlines.qcf");
      if (pgz && !pgz.__m24rect) {
        pgz.__m24rect = pgz.getBoundingClientRect.bind(pgz);
        pgz.getBoundingClientRect = function () {
          var r = pgz.__m24rect();
          var kk = 1;
          var m = /scale\(([\d.]+)\)/.exec(host.style.transform || "");
          if (m) kk = parseFloat(m[1]) || 1;
          return { x: r.x, y: r.y, left: r.left, top: r.top,
                   width: r.width / kk, height: r.height / kk,
                   right: r.x + r.width, bottom: r.y + r.height };
        };
      }
      /* السكرول جوّه البطاقة: صندوق الصفحة نفسه ما بيتغيّرش، فمحرّك vf
         مش بيعيد حسابه أصغر (ده اللي كان بيخلّي «أكبر» مكسبه صفر) */
      if (card && k > 1) { card.style.overflow = "auto"; card.style.overflowY = "auto"; }
      else if (card) { card.style.overflow = ""; card.style.overflowY = ""; }
    }
    setTimeout(refineSafe, 60);
  }

  function applyNoWaqf(on) {
    document.body.classList.toggle("m24-nowaq", !!on);
    mset("nowaq", !!on);
    if (on) wrapWaqf();
  }

  /* علامات الوقف في الوضع النصي: بنلفّ العلامة في span ونخفيها بالكلاس.
     مفيش حرف بيتشال من النص — الإخفاء عرض بس، والنص زي ما هو في الملف. */
  var WQ = "\u06D6\u06D7\u06D8\u06D9\u06DA\u06DB\u06DC";
  var WQRE = new RegExp("[" + WQ + "]");
  function wrapWaqf() {
    var box = document.querySelector("#qtext .vf-tp");
    if (!box || !window.NodeFilter) return;
    var walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) { if (n.nodeValue && WQRE.test(n.nodeValue)) nodes.push(n); }
    nodes.forEach(function (t) {
      var txt = t.nodeValue, frag = document.createDocumentFragment();
      for (var i = 0; i < txt.length; i++) {
        var ch = txt.charAt(i);
        if (WQ.indexOf(ch) >= 0) {
          var sp = document.createElement("span");
          sp.className = "m24-wq";
          sp.textContent = ch;
          frag.appendChild(sp);
        } else {
          frag.appendChild(document.createTextNode(ch));
        }
      }
      if (t.parentNode) t.parentNode.replaceChild(frag, t);
    });
  }

  function loadPrefs() {
    var p = mprefs();
    if (p.zoom) setTimeout(function () { applyZoom(zoomIdx()); }, 1200);
    if (p.night) document.body.classList.add("m24-night");
    if (p.noframe) document.body.classList.add("m24-noframe");
    if (p.nowaq) document.body.classList.add("m24-nowaq");
  }

  /* ================================================================
     التركيب في الواجهة
     ================================================================ */
  var IC_RAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.5 4.5h4v4"/><path d="M20.5 4.5 13 12"/><path d="M16.5 19.5h4v-4"/><path d="M20.5 19.5 4.5 4.5"/><path d="M4.5 19.5 9 15"/></svg>';
  var IC_FOCUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5"/><path d="M20 9V4h-5"/><path d="M4 15v5h5"/><path d="M20 15v5h-5"/></svg>';
  var IC_SHOT = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.6" y="5.4" width="16.8" height="13.2" rx="2.4"/><circle cx="12" cy="12" r="3.1"/><path d="M8.2 5.4 9.6 3.8h4.8l1.4 1.6"/></svg>';
  var IC_LAST = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.6 6.4h8.2"/><path d="M4.6 12h8.2"/><path d="M4.6 17.6h5.4"/><path d="M19.4 8.4v9.2l-3.2-1.9"/></svg>';
  var IC_TAS = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5.4" r="1.7"/><circle cx="5.8" cy="9.2" r="1.7"/><circle cx="18.2" cy="9.2" r="1.7"/><circle cx="5.8" cy="15.8" r="1.7"/><circle cx="18.2" cy="15.8" r="1.7"/><circle cx="12" cy="19.6" r="1.7"/></svg>';
  var IC_HEARD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.4 12a7.6 7.6 0 1 0 2.6-5.7"/><path d="M4.1 4.7v4.2h4.2"/><path d="M12 8.2v4.1l3 1.9"/></svg>';
  var IC_TRASH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.8 6.6h14.4"/><path d="M9.4 6.6V4.8h5.2v1.8"/><path d="M6.8 6.6l.8 12.1a1.6 1.6 0 0 0 1.6 1.5h5.6a1.6 1.6 0 0 0 1.6-1.5l.8-12.1"/><path d="M10.4 10.4v6.1"/><path d="M13.6 10.4v6.1"/></svg>';
  var IC_TOOLS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9"/><path d="M17 7h3"/><circle cx="15" cy="7" r="2.1"/><path d="M4 12h3"/><path d="M11 12h9"/><circle cx="9" cy="12" r="2.1"/><path d="M4 17h9"/><path d="M17 17h3"/><circle cx="15" cy="17" r="2.1"/></svg>';

  function toolRow(body, icon, label, hint, fn) {
    var b = mk("button", "m22-tool");
    b.type = "button";
    b.setAttribute("aria-label", label);
    b.innerHTML = icon + '<span class="m22-tl">' + label +
      (hint ? '<i>' + hint + '</i>' : '') + '</span><span class="m22-chev">‹</span>';
    b.addEventListener("click", function () { fn(); });
    body.appendChild(b);
  }
  var IC_MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.4A8.4 8.4 0 0 1 9.6 4a8.6 8.6 0 1 0 10.4 10.4z"/></svg>';
  var IC_NOFRAME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V4h4"/><path d="M20 8V4h-4"/><path d="M4 16v4h4"/><path d="M20 16v4h-4"/><path d="M7 12h10"/></svg>';
  var IC_WAQF = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="16" cy="12" r="1.4"/></svg>';

  function toggleRow(body, icon, label, getState, fn) {
    var b = mk("button", "m22-tool");
    b.type = "button";
    b.setAttribute("aria-label", label);
    function paint() {
      var on = !!getState();
      b.innerHTML = icon + '<span class="m22-tl">' + label +
        '<i data-st>' + (on ? "مفعّل" : "مُعطَّل") + '</i></span><span class="m22-chev">‹</span>';
      b.setAttribute("aria-pressed", on ? "true" : "false");
    }
    b.addEventListener("click", function () { fn(); paint(); });
    paint();
    body.appendChild(b);
    return b;
  }

  function openTools() {
    openSheet("أدوات المصحف", function (body) {
      toolRow(body, IC_TAS, "المسبحة", "عدّاد التسبيح — نفس عدّاد المزيد", function () { openTasbih(); });
      toolRow(body, IC_RAND, "آية عشوائية", "تفتح آية من أي مكان في المصحف", function () { closeSheet(); randomAyah(); });
      toolRow(body, IC_LAST, "آخر 5 آيات", (function () {
        var n = lastList().length;
        return n ? (n + " مواضع محفوظة — ترجع لواحد منهم") : "لا توجد مواضع بعد — تُسجَّل تلقائيًا";
      })(), function () { openLast5(); });
      toolRow(body, IC_FOCUS, "وضع التركيز", "لا شيء على الشاشة غير الصفحة", function () { closeSheet(); focusToggle(); });
      toggleRow(body, IC_MOON, "قراءة ليل", function () {
        return document.body.classList.contains("m24-night");
      }, function () {
        applyNight(!document.body.classList.contains("m24-night"));
      });
      toggleRow(body, IC_NOFRAME, "بدون إطار", function () {
        return document.body.classList.contains("m24-noframe");
      }, function () {
        applyNoFrame(!document.body.classList.contains("m24-noframe"));
      });
      toggleRow(body, IC_WAQF, "علامات الوقف", function () {
        return !document.body.classList.contains("m24-nowaq");
      }, function () {
        applyNoWaqf(!document.body.classList.contains("m24-nowaq"));
        toast(document.body.classList.contains("m24-nowaq")
          ? "العلامات مخفية في الوضع النصي — في صفحة المصحف العلامة داخل حرف الكلمة"
          : "العلامات ظاهرة");
      });
      toolRow(body, IC_FOCUS, "حجم الخط", (zoomIdx() === 0 ? "أصغر من العادي" : zoomIdx() === 2 ? "أكبر من العادي" : "العادي") + " — اضغط للتغيير", function () {
        applyZoom((zoomIdx() + 1) % ZOOMS.length);
        closeSheet();
      });
      toolRow(body, IC_SHOT, "مشاركة الصفحة كصورة", "صورة نقية للصفحة الحالية", function () { openShot(); });
    });
  }

  /* زرار واحد جوه شريط أدوات الصفحة الموجود — مفيش صف جديد ومفيش أي تغيير
     في المساحة المتاحة لصفحة المصحف. */
  function mountToolbar() {
    var row = $("fFabs");
    if (!row) return;
    if (!$("m22Tools")) {
      var b = mk("button", "f-fab");
      b.type = "button";
      b.id = "m22Tools";
      b.setAttribute("aria-label", "أدوات المصحف");
      b.innerHTML = IC_TOOLS + "<span>أدوات</span>";
      b.addEventListener("click", function (e) { e.preventDefault(); openTools(); });
      row.appendChild(b);
    }
    /* المسبحة: زرار في نفس الشريط، في أول الصف (أول حاجة من ناحية اليمين) */
    if (!$("m22Tas")) {
      var t = mk("button", "f-fab");
      t.type = "button";
      t.id = "m22Tas";
      t.setAttribute("aria-label", "المسبحة");
      t.innerHTML = IC_TAS + '<span>مسبحة</span><b class="m22-tas-b" id="m22TasN">0</b>';
      t.addEventListener("click", function (e) { e.preventDefault(); openTasbih(); });
      row.insertBefore(t, row.firstChild);
    }
    if ($("m22Tas")) row.classList.add("m22-row7");
    tasBadge();
    fitRow();
  }
  function placeToolsBtn() {
    var row = $("fFabs"), b = $("m22Tools"), t = $("m22Tas");
    if (!row) return;
    if (t && row.firstElementChild !== t) row.insertBefore(t, row.firstChild);
    if (b && row.lastElementChild !== b) row.appendChild(b);
    fitRow();
  }
  /* لو الشريط زحمة على شاشة ضيقة: يتزحلق أفقيًا بدل ما الزراير تتقصّ.
     بنشغّله بس لما الزراير فعلًا مضغوطة (مش على طول). */
  function fitRow() {
    var row = $("fFabs");
    if (!row) return;
    row.classList.remove("m22-row-scroll");
    void row.offsetWidth;
    var bs = row.children, squeeze = false;
    for (var i = 0; i < bs.length; i++) {
      if (bs[i].scrollWidth > bs[i].clientWidth + 1) { squeeze = true; break; }
    }
    if (squeeze || row.scrollWidth > row.clientWidth + 2) row.classList.add("m22-row-scroll");
  }

  function mountExit() {
    if ($("m22Exit")) return;
    var b = mk("button", "m22-exit", "✕");
    b.id = "m22Exit";
    b.type = "button";
    b.setAttribute("aria-label", "خروج من وضع التركيز");
    b.addEventListener("click", focusOff);
    document.body.appendChild(b);
  }

  /* ================================================================
     ستايل الزيادات (شريط نتيجة الآية العشوائية + زرار مسح القايمة)
     مفيش أي لون مكتوب هنا: كل لون من متغيرات التطبيق زي باقي الملف.
     ================================================================ */
  var CSS22X = [
    /* شريط نتيجة «آية عشوائية» — فوق صف الأدوات، بيختفي لوحده لو الصفحة اتقلبت */
    ".m22-rb{position:fixed;inset-inline:10px;bottom:calc(152px + env(safe-area-inset-bottom));z-index:45;",
    "display:none;align-items:center;gap:8px;padding:8px 10px;border-radius:14px;background:var(--card);",
    "border:1px solid var(--line);box-shadow:0 14px 30px -20px var(--shadow)}",
    ".m22-rb.on{display:flex;animation:m22rb .18s ease-out}",
    "@keyframes m22rb{from{transform:translateY(6px);opacity:.4}to{transform:none;opacity:1}}",
    ".m22-rb-i{flex:0 0 auto;display:flex;align-items:center;color:var(--gold-soft)}",
    ".m22-rb-i svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}",
    ".m22-rb-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;text-align:start}",
    ".m22-rb-t b{font-size:12.5px;font-weight:700;color:var(--text);line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",
    ".m22-rb-t i{font-style:normal;font-size:10px;color:var(--muted)}",
    ".m22-rb .m22-rb-b{flex:0 0 auto;min-height:34px;padding:0 11px;font-size:11.5px}",
    ".m22-rb-x{flex:0 0 auto;width:28px;height:28px;border-radius:50%;border:1px solid var(--line2);",
    "background:transparent;color:var(--muted);font-size:12px;line-height:1;cursor:pointer;padding:0}",
    "body.m22-focus .m22-rb{display:none!important}",
    /* زرار مسح قايمة آخر ٥ آيات + التأكيد */
    ".m22-clr{margin-top:10px}",
    ".m22-clr-q{display:none;font-size:11.5px;color:var(--muted);text-align:center;line-height:1.8;margin:0 2px 8px}",
    ".m22-clr-yes{display:none}",
    ".m22-clr.ask .m22-clr-q{display:block}",
    ".m22-clr.ask .m22-clr-yes{display:flex}",
    ".m22-clr.ask .m22-clr-no{display:none}",
    ".m22-clr-b{color:var(--gold-soft);border-color:var(--line);gap:7px}",
    ".m22-clr-b svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}"
  ].join("");

  /* ---------------- تشغيل ---------------- */
  function boot() {
    loadPrefs();
    addCSS(CSS22X);
    trackHeard();
    setInterval(tickRandBar, 1000);
    mountToolbar();
    [300, 900, 1800, 3000].forEach(function (t) { setTimeout(placeToolsBtn, t); });
    window.addEventListener("resize", function () { setTimeout(fitRow, 220); });
    window.addEventListener("orientationchange", function () { setTimeout(fitRow, 420); });
    tasBadge();
    mountExit();
    hookLayout();
    /* الوضع النصي بيترسم من vf.js: نعيد لفّ علامات الوقف بعد كل رسم */
    var host = $("qtext");
    if (host && window.MutationObserver) {
      var t = 0;
      new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(function () { if (document.body.classList.contains("m24-nowaq")) wrapWaqf(); }, 300);
      }).observe(host, { childList: true, subtree: true });
    }
    loadText(function () { });            /* نص المصحف جاهز قبل أول ضغطة على «آية عشوائية» */
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();

/* ---- v321: تثبيت مساحة صفحة المصحف فوق شريط المشغّل ----
   الصفحة تتوسّط في المساحة بين الشريط العلوي وأول شريط سفلي ظاهر،
   عشان مفيش آخر سطر يتغطى بشريط المشغّل. */
(function(){
  function fit(){
    var box = document.getElementById("qrPageImg");
    if(!box) return;
    var rb = document.querySelector("#readerView .readerbar");
    var top = rb ? Math.round(rb.getBoundingClientRect().bottom) : 92;
    var b = 0;
    var cands = [document.querySelector(".qbar"), document.getElementById("axMini")];
    for(var i = 0; i < cands.length; i++){
      var el = cands[i]; if(!el) continue;
      var r = el.getBoundingClientRect(), st = getComputedStyle(el);
      if(st.display === "none" || st.visibility === "hidden" || r.height < 10) continue;
      var d = Math.round(window.innerHeight - r.top);
      if(d > b) b = d;
    }
    if(!b) b = 64;
    box.style.cssText = "position:fixed;left:0;right:0;top:" + top + "px;bottom:" + b + "px;z-index:4;"
      + "background:#fff;overflow:hidden;margin:0;padding:0;border:0;"
      + "display:flex;align-items:center;justify-content:center";
  }
  var queued = false;
  function soon(){ if(queued) return; queued = true; setTimeout(function(){ queued = false; fit(); }, 60); }
  function boot(){
    fit();
    try{
      new MutationObserver(soon).observe(document.body, {childList:true, subtree:true, attributes:true, attributeFilter:["class"]});
    }catch(e){}
    window.addEventListener("resize", soon);
    window.addEventListener("orientationchange", soon);
    setInterval(fit, 1500);
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();

;
/* ==== settings-extra.js ==== */
/* ================================================================
   settings-extra.js — المسار ٢٣: الإعدادات والمزيد
   ----------------------------------------------------------------
   ملف مستقل بالكامل. مفيش أي تعديل في app.js ولا vf.js.
   الربط: window.QR (showView / toast / openSurah / surahName / state)
          و window.QRA لو احتجناه (مش مستخدم هنا).

   البنود:
     ١) وضع الأطفال — قسم بسيط بيخفي المحتوى المتقدم، والخروج منه برقم سري
     ٢) إعادة تعيين التطبيق — في «البيانات» جوه الإعدادات، بتأكيد قبل التنفيذ
     ٣) الإبلاغ عن مشكلة — نموذج بيجهّز رسالة فيها نسخة التطبيق ونوع الجهاز
     ٤) تقييم التطبيق — مشاركة رابط التطبيق مع نص تقييم
     ٥) مشاركة التطبيق — مشاركة الرابط
     ٦) عناصر «المزيد»: مسبحة، آخر ٥ آيات، وضع الأطفال، الإبلاغ، مشاركة

   قواعد:
     - ألوان: متغيرات CSS الموجودة بس (--gold, --line, --card ...). مفيش لون جديد.
     - كل الأرقام في الواجهة لاتينية (0-9).
     - أي مفتاح تخزين بيبدأ بـ qr_x_ عشان «إعادة تعيين التطبيق» تمسكه.

   ----------------------------------------------------------------
   مراجعة (مسار ٢٣ — الجولة التانية). اللي اتغيّر:
     ١) وضع الأطفال: كارت في الإعدادات (الخصوصية) مش في «المزيد» بس،
        + تغيير الرقم السري + قفل 30 ثانية بعد 5 محاولات غلط
        + مخرج آمن لو الرقم اتنسي (مسح وضع الأطفال لوحده، مش التطبيق كله).
     ٢) «المزيد»: اتقسّم ٤ أقسام بعناوين (.secttl) بدل قايمة واحدة طويلة،
        والترتيب بيعيد نفسه لوحده لو أي ملف تاني ضاف سطر بعدنا.
     ٣) الإبلاغ: بقى فيه إيميل + واتساب + «نسخ بيانات الجهاز» لوحده،
        والرسالة فيها نسخة الكاش والشاشة اللي حصل فيها المشكلة وآخر خطأ JS.
     ٤) التقييم: ثابت STORE_URL — أول ما يتحط، الزرار بيفتح المتجر لوحده.
     ٥) المشاركة: شيت فيها «مشاركة» و«نسخ الرابط» — مفيش سطر بيعمل حاجة من غير رد.
     ٦) إعادة التعيين: حارس أوفلاين (مش هنسيب المستخدم يمسح نسخته وهو مش متصل).
     ٧) تباين الوضع الغامق: أزرار .on في الإعدادات كانت تحت 4.5:1 — اتصلحت.
   ================================================================ */
(function () {
  "use strict";

  var QR = window.QR || {};

  /* ---------------- أدوات صغيرة ---------------- */
  function $(id) { return document.getElementById(id); }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function mk(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function readJSON(k, d) {
    try { var v = JSON.parse(localStorage.getItem(k) || "null"); return (v === null || v === undefined) ? d : v; }
    catch (e) { return d; }
  }
  function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function toast(m) { try { if (QR.toast) QR.toast(m); } catch (e) { } }
  function go(name) { try { QR.showView(name); } catch (e) { } }
  function nowView() {
    var v = document.querySelector(".view.active");
    return v ? v.id.replace("view-", "") : "";
  }
  function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { } }
  function d2(n) { return (n < 10 ? "0" : "") + n; }

  /* ================================================================
     تشخيصات الإبلاغ — في الذاكرة بس، مش بتتحفظ على الجهاز
     ================================================================ */
  var DIAG = { err: "", views: [], cache: "—", space: "" };
  window.addEventListener("error", function (e) {
    try {
      DIAG.err = String(e.message || "خطأ").slice(0, 140) + " · " +
        String(e.filename || "").split("/").pop() + ":" + (e.lineno || 0);
    } catch (x) { }
  });
  window.addEventListener("unhandledrejection", function (e) {
    try { DIAG.err = "Promise · " + String((e.reason && e.reason.message) || e.reason || "").slice(0, 140); } catch (x) { }
  });
  function trackView(name) {
    name = String(name || "");
    if (!name || DIAG.views[DIAG.views.length - 1] === name) return;
    DIAG.views.push(name);
    if (DIAG.views.length > 6) DIAG.views.shift();
  }
  function fmtSize(b) {
    b = Number(b) || 0;
    if (b < 1024) return b + " بايت";
    if (b < 1048576) return Math.round(b / 1024) + " كيلو";
    if (b < 1073741824) return (Math.round(b / 104857.6) / 10) + " ميجا";
    return (Math.round(b / 107374182.4) / 10) + " جيجا";
  }
  function diagAsync() {
    try {
      if (window.caches && caches.keys) caches.keys().then(function (ks) { if (ks && ks.length) DIAG.cache = ks.join(", "); }, function () { });
    } catch (e) { }
    try {
      if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(function (v) { DIAG.space = fmtSize(v && v.usage); }, function () { });
    } catch (e) { }
  }
  function appState() {
    try { var s = QR.state ? QR.state() : null; return (s && s.S) ? s.S : {}; } catch (e) { return {}; }
  }
  function modeLine() {
    var S = appState();
    var th = document.documentElement.getAttribute("data-theme") || S.theme || "—";
    var names = { teal: "تيل نهاري", navy: "تيل ليلي", green: "أخضر وتيل", amber: "عسلي", ink: "حبر", wine: "عنّابي", sand: "رملي" };
    var dark = S.dark === "on" ? "مفعّل" : S.dark === "off" ? "مُعطَّل" : "تلقائي";
    return (names[th] || th) + " · الوضع الليلي: " + dark;
  }
  function cityLine() {
    try {
      var sel = $("citySel");
      if (sel && sel.options[sel.selectedIndex]) return String(sel.options[sel.selectedIndex].textContent || "—").trim();
      var S = appState();
      return S.city || S.cityName || "—";
    } catch (e) { return "—"; }
  }
  function netLine() {
    var s = navigator.onLine === false ? "دون اتصال" : "متصل";
    try {
      var c = navigator.connection || navigator.mozConnection;
      if (c && c.effectiveType) s += " · " + c.effectiveType;
    } catch (e) { }
    return s;
  }
  function stamp() {
    var d = new Date();
    return d.getFullYear() + "-" + d2(d.getMonth() + 1) + "-" + d2(d.getDate()) + " " + d2(d.getHours()) + ":" + d2(d.getMinutes());
  }
  var VIEW_AR = {
    home: "الرئيسية", more: "المزيد", settings: "الإعدادات", kids: "وضع الأطفال",
    tasbih: "المسبحة", last5: "آخر 5 آيات", about: "حول التطبيق", radio: "الإذاعة",
    quran: "المصحف", adhkar: "الأذكار", qibla: "القبلة", stories: "قصص الأنبياء",
    reciters: "رواد الإذاعة", search: "البحث", favorites: "المفضلة"
  };
  function viewAr(id) { return VIEW_AR[id] || id || "—"; }

  /* رابط التطبيق — من غير أي باراميترات */
  function appUrl() {
    var u = location.href.split("#")[0].split("?")[0];
    if (/index\.html$/.test(u)) u = u.replace(/index\.html$/, "");
    if (u.charAt(u.length - 1) !== "/") u += "/";
    return u;
  }
  /* نسخة التطبيق من وسم السكربت نفسه — مفيش رقم مكتوب هنا */
  function appVersion() {
    if (window.QR_VERSION) return String(window.QR_VERSION);
    var ss = document.getElementsByTagName("script");
    for (var i = 0; i < ss.length; i++) {
      var m = String(ss[i].getAttribute("src") || "").match(/app\.js\?v=(\d+)/);
      if (m) return m[1];
    }
    return "—";
  }
  function deviceLine() {
    var ua = navigator.userAgent || "";
    var os = /iPhone/.test(ua) ? "iPhone" :
      /iPad/.test(ua) ? "iPad" :
      /Android/.test(ua) ? "Android" :
      /Macintosh/.test(ua) ? "Mac" :
      /Windows/.test(ua) ? "Windows" : "جهاز آخر";
    var br = /EdgiOS|Edg\//.test(ua) ? "Edge" :
      /CriOS|Chrome\//.test(ua) ? "Chrome" :
      /FxiOS|Firefox/.test(ua) ? "Firefox" :
      /Safari/.test(ua) ? "Safari" : "متصفح";
    var w = window.innerWidth || 0, h = window.innerHeight || 0;
    var inst = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
    return os + " · " + br + " · " + w + "×" + h + (inst ? " · مثبّت" : " · في المتصفح");
  }
  function copyText(txt, ok, bad) {
    function done(okFlag) { if (okFlag) { toast(ok); } else { toast(bad); } }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { legacy(); });
      return;
    }
    legacy();
    function legacy() {
      try {
        var ta = mk("textarea");
        ta.value = txt;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, txt.length);
        var okc = document.execCommand("copy");
        document.body.removeChild(ta);
        done(!!okc);
      } catch (e) { done(false); }
    }
  }
  function share(data, okMsg) {
    if (navigator.share) {
      navigator.share(data).catch(function () { });
      return;
    }
    copyText(data.url || data.text || "", okMsg || "تم نسخ الرابط", "تعذّرت المشاركة من هذا المتصفح");
  }

  /* ---------------- الستايل (متغيرات التطبيق بس) ---------------- */
  function css() {
    if ($("sxCss")) return;
    var s = mk("style");
    s.id = "sxCss";
    s.textContent = [
      ".sx-sheet{position:fixed;inset:0;background:rgba(0,0,0,.72);display:none;align-items:flex-end;justify-content:center;z-index:70}",
      ".sx-sheet.show{display:flex}",
      ".sx-box{width:100%;max-width:520px;background:var(--card);border:1px solid var(--line);border-radius:22px 22px 0 0;",
      "  padding:16px 16px calc(18px + env(safe-area-inset-bottom));max-height:88vh;overflow:auto;box-shadow:0 -18px 40px -24px var(--shadow)}",
      ".sx-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}",
      ".sx-h b{font-size:15px;color:var(--gold-soft)}",
      ".sx-x{background:none;border:0;color:var(--muted);font-size:20px;line-height:1;cursor:pointer;padding:2px 6px}",
      ".sx-p{font-size:12px;color:var(--muted);line-height:1.9;margin:6px 0 10px}",
      ".sx-lbl{font-size:11.5px;color:var(--muted);margin:12px 0 6px;display:block}",
      ".sx-in,.sx-ta,.sx-sel{width:100%;background:var(--fieldbg);border:1px solid var(--line);color:var(--text);",
      "  border-radius:12px;padding:12px;font-size:13px;font-family:inherit;box-sizing:border-box}",
      ".sx-ta{min-height:92px;resize:vertical;line-height:1.85}",
      ".sx-row{display:flex;gap:8px;margin-top:12px}",
      ".sx-row .btn{margin-top:0;flex:1}",
      ".sx-pin{letter-spacing:8px;text-align:center;font-size:20px;font-variant-numeric:tabular-nums;direction:ltr}",
      ".sx-in:focus,.sx-ta:focus,.sx-sel:focus{outline:none;border-color:var(--gold);box-shadow:0 0 0 3px var(--accentsoft)}",
      ".sx-warn{border-color:var(--gold);color:var(--gold-soft);font-weight:600}",
      ".sx-pre{background:var(--fieldbg);border:1px solid var(--line2);border-radius:12px;padding:10px 11px;font-size:11.5px;",
      "  color:var(--text);white-space:pre-wrap;line-height:1.85;max-height:168px;overflow:auto;margin-top:8px;font-family:inherit}",
      ".sx-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}",
      ".sx-kid{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding:18px 10px;",
      "  border-radius:20px;border:1px solid var(--line);background:linear-gradient(180deg,var(--card2),var(--card));",
      "  color:var(--text);cursor:pointer;min-height:106px;font-family:inherit}",
      ".sx-kid:active{transform:scale(.985)}",
      ".sx-kid .g{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:var(--accentsoft2);",
      "  border:1px solid var(--line);color:var(--gold-soft)}",
      ".sx-kid .g svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}",
      ".sx-kid span.lb{font-size:12.5px}",
      ".sx-badge{display:inline-flex;align-items:center;gap:6px;font-size:11px;color:var(--gold-soft);",
      "  background:var(--accentsoft);border:1px solid var(--line);border-radius:99px;padding:5px 11px;margin-bottom:10px}",
      ".sx-badge i{width:6px;height:6px;border-radius:50%;background:var(--gold)}",
      ".sx-tapwrap{display:flex;justify-content:center;margin:14px 0 4px}",
      /* v325: المسبحة — خانة الضغط تحت في متناول الإبهام، وهامش لمس أوسع من الدائرة */
      "#view-tasbih .card{display:flex;flex-direction:column;min-height:calc(100vh - 230px)}",
      "#view-tasbih .sx-tapwrap{order:9;margin:auto 0 6px;padding:10px 0 4px}",
      "#view-tasbih .sx-chips{order:5}",
      "#view-tasbih .sx-row{order:6}",
      "#view-tasbih .noterow{order:10}",
      "#view-tasbih .sx-tap{width:216px;height:216px;touch-action:manipulation}",
      "#view-tasbih .sx-tap::after{content:\"\";position:absolute;inset:-28px;border-radius:50%}",
      ".sx-tap{position:relative;width:208px;height:208px;border-radius:50%;border:1px solid var(--line);",
      "  background:radial-gradient(circle at 50% 40%,var(--card2),var(--card));color:var(--text);",
      "  display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;font-family:inherit;",
      "  box-shadow:0 18px 40px -28px var(--shadow);user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}",
      ".sx-tap:active{transform:scale(.985)}",
      ".sx-tap .n{font-size:54px;font-weight:700;color:var(--gold-soft);font-variant-numeric:tabular-nums;line-height:1}",
      ".sx-tap .t{font-size:11.5px;color:var(--muted);margin-top:8px;max-width:150px;text-align:center;line-height:1.6}",
      ".sx-ring{position:absolute;inset:-1px;width:calc(100% + 2px);height:calc(100% + 2px);pointer-events:none}",
      ".sx-arc{fill:none;stroke:var(--gold);stroke-width:3;stroke-linecap:round;transition:stroke-dashoffset .18s}",
      ".sx-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:14px}",
      ".sx-chips .chip{font-size:12px;padding:8px 12px;min-height:38px}",
      ".sx-chips .chip.sel{font-weight:700;box-shadow:inset 0 0 0 1px var(--gold)}",
      ".sx-l5{display:flex;flex-direction:column;gap:9px}",
      ".sx-l5i{display:flex;align-items:center;gap:10px;padding:12px;border-radius:16px;border:1px solid var(--line);",
      "  background:linear-gradient(180deg,var(--card2),var(--card));cursor:pointer;text-align:start;color:var(--text);",
      "  width:100%;font-family:inherit}",
      ".sx-l5i:active{transform:scale(.99)}",
      ".sx-l5i .num{width:26px;height:26px;flex:0 0 auto;border-radius:9px;display:grid;place-items:center;font-size:11.5px;",
      "  color:var(--gold-soft);background:var(--accentsoft2);border:1px solid var(--line)}",
      ".sx-l5i .m{min-width:0;flex:1}",
      ".sx-l5i .nm{font-size:12.5px;color:var(--text)}",
      ".sx-l5i .tx{font-size:11px;color:var(--muted);margin-top:3px;line-height:1.75;overflow:hidden;",
      "  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}",
      ".sx-l5i .tm{font-size:10.5px;color:var(--muted2);flex:0 0 auto;align-self:flex-start;margin-top:2px}",
      ".sx-empty{font-size:12px;color:var(--muted);text-align:center;padding:26px 12px;line-height:2}",
      ".sx-arow{display:flex;justify-content:space-between;gap:10px;padding:10px 2px;border-bottom:1px solid var(--line2);font-size:12px}",
      ".sx-arow:last-child{border-bottom:none}",
      ".sx-arow span{color:var(--muted)}",
      ".sx-arow b{font-weight:600;font-variant-numeric:tabular-nums}",
      ".sx-kv{display:flex;align-items:center;gap:8px;font-size:11.5px;color:var(--muted)}",
      ".sx-chipst{font-size:10.5px;color:var(--gold-soft);background:var(--accentsoft);border:1px solid var(--line);",
      "  border-radius:99px;padding:3px 8px;margin-inline-start:8px;flex:0 0 auto}",
      "/* وضع الأطفال: إخفاء المتقدم */",
      "html.kids-on .morelist button[data-sx-adv]{display:none}",
      "/* سهم «المزيد» عند مسار الصوت معكوس — بنعدّله بالعرض بس */",
      "#view-more .morelist button[data-axgo] .chev svg{transform:scaleX(-1)}",
      "/* شارة الحالة جنب اسم السطر مش في النص */",
      "#view-more .morelist button .sx-rowlbl{margin-inline-end:auto;color:var(--text)}",
      "/* الوضع الغامق: أزرار .on كانت نص على خلفية قرينة (تحت 4.5:1) */",
      "html[data-dark] #view-settings .darkrow button.on{",
      "  color:var(--text)!important}",
      "html[data-dark] #view-settings #vfTintRow button.on{",
      "  color:var(--bg)!important}",
      "/* زر التصفير القديم بتاع app.js — بقى مكرر، والمسح الشامل واحد */",
      "#view-settings #resetBtn{display:none!important}",
      "html.kids-on #view-home .v2-t[data-sx-adv]{display:none}",
      "html.kids-on #homeSearchBtn{display:none}",
      "html.kids-on #view-settings .card[data-sx-adv]{display:none}",
      "@media(min-width:600px){.sx-box{border-radius:22px;margin-bottom:8vh}}"
    ].join("\n");
    document.head.appendChild(s);
  }

  /* ---------------- شيت (نافذة من تحت) ---------------- */
  var sheetBox = null;
  function openSheet(title, build) {
    closeSheet();
    var wrapEl = mk("div", "sx-sheet");
    wrapEl.id = "sxSheet";
    var box = mk("div", "sx-box");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    var head = mk("div", "sx-h");
    var b = mk("b", null, title);
    var x = mk("button", "sx-x", "✕");
    x.setAttribute("aria-label", "إغلاق");
    x.addEventListener("click", closeSheet);
    head.appendChild(b); head.appendChild(x);
    box.appendChild(head);
    wrapEl.appendChild(box);
    wrapEl.addEventListener("click", function (e) { if (e.target === wrapEl) closeSheet(); });
    document.body.appendChild(wrapEl);
    sheetBox = wrapEl;
    requestAnimationFrame(function () { wrapEl.classList.add("show"); });
    build(box);
    return box;
  }
  function closeSheet() {
    if (!sheetBox) return;
    var el = sheetBox;
    sheetBox = null;
    el.classList.remove("show");
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 140);
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });

  /* ---------------- بناء الشاشات ---------------- */
  function makeView(id, title, backTo) {
    var v = mk("div", "view");
    v.id = "view-" + id;
    var head = mk("div", "vhead");
    var back = mk("button", "vback");
    back.setAttribute("aria-label", "رجوع");
    back.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
    back.addEventListener("click", function () { go(backTo || "more"); });
    var t = mk("b", null, title);
    var sp = mk("span", "vsp");
    head.appendChild(back); head.appendChild(t); head.appendChild(sp);
    v.appendChild(head);
    var body = mk("div");
    v.appendChild(body);
    var host = document.querySelector(".wrap") || document.body;
    host.appendChild(v);
    return { root: v, body: body };
  }
  function iconSVG(paths) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + paths + '</svg>';
  }

  /* ================================================================
     ١) وضع الأطفال
     ================================================================ */
  var KKEY = "qr_x_kids";
  var KIDS = readJSON(KKEY, { on: false, pin: "" });
  var KIDS_ALLOW = ["kids", "radio", "quran", "adhkar", "qibla", "reciters",
    "reciter", "stories", "favorites", "more", "search", "tasbih"];

  function kidsSave() { writeJSON(KKEY, KIDS); }
  function kidsApply() {
    document.documentElement.classList.toggle("kids-on", !!KIDS.on);
    var row = document.querySelector('[data-sx="kids"]');
    if (row) {
      var st = row.querySelector(".sx-chipst");
      if (!st) { st = mk("span", "sx-chipst"); row.appendChild(st); }
      st.textContent = KIDS.on ? "مفعّل" : "مُعطَّل";
      st.style.display = "";
    }
    var meta = $("sxKidsMeta");
    if (meta) meta.textContent = KIDS.on ? "مفعّل" : "مُعطَّل";
    var sw = $("sxKidsSw");
    if (sw) {
      sw.classList.toggle("on", !!KIDS.on);
      sw.setAttribute("aria-checked", KIDS.on ? "true" : "false");
    }
    var chg = $("sxKidsPinBtn");
    if (chg) chg.textContent = KIDS.pin ? "تغيير الرقم السري" : "تحديد رقم سري";
    markAdvanced();
  }
  /* تعليم العناصر المتقدمة في «المزيد» والرئيسية */
  function markAdvanced() {
    var keepText = ["الأذكار", "القبلة", "رواد الإذاعة", "قصص الأنبياء", "المسبحة", "وضع الأطفال"];
    all("#view-more .morelist button").forEach(function (b) {
      if (b.getAttribute("data-sx")) return;                 /* صفوفنا بنقررها بنفسنا */
      var tx = (b.textContent || "").trim();
      var keep = keepText.some(function (k) { return tx.indexOf(k) === 0; });
      b.toggleAttribute("data-sx-adv", !keep);
    });
    all("#view-home .v2-t").forEach(function (t) {
      var v = t.getAttribute("data-view");
      var ok = v && ["adhkar", "qibla", "reciters", "quran", "stories"].indexOf(v) > -1;
      t.toggleAttribute("data-sx-adv", !ok);
    });
    all("#view-settings .card").forEach(function (c) {
      var tx = (c.textContent || "").trim();
      var basic = tx.indexOf("الوضع الليلي") === 0 || tx.indexOf("المظهر") === 0;
      c.toggleAttribute("data-sx-adv", !basic);
    });
  }
  /* حارس: مفيش وصول لشاشة متقدمة والوضع شغال */
  var guardLock = false;
  var guardFires = 0;
  function kidsGuard() {
    if (!KIDS.on || guardLock) return;
    var v = nowView();
    if (!v || KIDS_ALLOW.indexOf(v) > -1) return;
    guardLock = true;
    guardFires++;
    go("kids");
    toast("وضع الأطفال مفعّل");
    setTimeout(function () { guardLock = false; }, 600);
  }
  function kidsStart() {
    var obs = new MutationObserver(function () { kidsGuard(); });
    obs.observe(document.querySelector(".wrap") || document.body, {
      subtree: true, attributes: true, attributeFilter: ["class"]
    });
  }
  function buildKidsView() {
    var v = makeView("kids", "وضع الأطفال", "home");
    var badge = mk("div");
    badge.innerHTML = '<span class="sx-badge"><i></i>وضع الأطفال مفعّل — المحتوى المتقدم مخفي</span>';
    v.body.appendChild(badge);
    var grid = mk("div", "sx-grid");
    var items = [
      { lb: "إذاعة القرآن", to: "radio", p: '<path d="M4 9.5h16V20H4z"/><path d="M4 9.5 17.5 5v4.5"/><circle cx="12" cy="14.6" r="2.4"/>' },
      { lb: "المصحف", to: "quran", p: '<path d="M4 5.6c3-1 6-1 8 .8 2-1.8 5-1.8 8-.8V19c-3-1-6-1-8 .8-2-1.8-5-1.8-8-.8z"/><path d="M12 6.4v13.4"/>' },
      { lb: "قصص الأنبياء", to: "stories", p: '<path d="M5 4.5h9a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"/><path d="M8 20a3 3 0 0 1 0-6h9"/>' },
      { lb: "الأذكار", to: "adhkar", p: '<circle cx="12" cy="12" r="8"/><path d="M12 8.6v4.2l2.8 1.8"/>' },
      { lb: "المسبحة", to: "tasbih", p: '<circle cx="12" cy="5.6" r="1.6"/><circle cx="6.2" cy="9" r="1.6"/><circle cx="17.8" cy="9" r="1.6"/><circle cx="6.2" cy="15.6" r="1.6"/><circle cx="17.8" cy="15.6" r="1.6"/><circle cx="12" cy="19" r="1.6"/>' },
      { lb: "القبلة", to: "qibla", p: '<circle cx="12" cy="12" r="8"/><path d="M15.4 8.6l-2 4.8-4.8 2 2-4.8z"/>' }
    ];
    items.forEach(function (it) {
      var b = mk("button", "sx-kid");
      b.setAttribute("aria-label", it.lb);
      b.innerHTML = '<span class="g">' + iconSVG(it.p) + '</span><span class="lb">' + it.lb + '</span>';
      b.addEventListener("click", function () { go(it.to); });
      grid.appendChild(b);
    });
    v.body.appendChild(grid);
    var out = mk("button", "btn", "الخروج من وضع الأطفال");
    out.style.marginTop = "14px";
    out.addEventListener("click", function () { kidsAskPin(); });
    v.body.appendChild(out);
    v.body.appendChild(mk("div", "noterow", "المحتوى المتقدم (الإعدادات، الأسماء الحسنى، التقويم، الأدعية) مخفي. الخروج يحتاج الرقم السري."));
  }

  function pinInput(box, label) {
    if (label) box.appendChild(mk("label", "sx-lbl", label));
    var inp = mk("input", "sx-in sx-pin");
    inp.type = "tel";
    inp.inputMode = "numeric";
    inp.maxLength = 4;
    inp.setAttribute("autocomplete", "off");
    inp.setAttribute("placeholder", "----");
    inp.addEventListener("input", function () { inp.value = inp.value.replace(/[^0-9]/g, "").slice(0, 4); });
    box.appendChild(inp);
    return inp;
  }

  function kidsSetPin(change) {
    openSheet(change ? "تغيير رقم وضع الأطفال" : "وضع الأطفال", function (box) {
      box.appendChild(mk("div", "sx-p", change
        ? "اكتب رقمًا سريًا جديدًا من 4 أرقام. الرقم القديم لا يتغيّر إلا بعد حفظ الجديد."
        : "اكتب رقمًا سريًا من 4 أرقام. ستحتاجه لفتح وضع الأطفال والرجوع إلى التطبيق كاملًا."));
      var inp = pinInput(box, "الرقم السري");
      var row = mk("div", "sx-row");
      var cancel = mk("button", "btn", "إلغاء");
      cancel.addEventListener("click", closeSheet);
      var ok = mk("button", "btn gold", change ? "احفظ الرقم" : "تفعيل وضع الأطفال");
      ok.addEventListener("click", function () {
        var p = inp.value.replace(/[^0-9]/g, "");
        if (p.length !== 4) { toast("يجب أن يكون الرقم 4 أرقام"); inp.focus(); return; }
        KIDS.pin = p;
        if (!change) KIDS.on = true;
        kidsSave();
        closeSheet(); kidsApply();
        if (!change) go("kids");
        toast(change ? "تم تغيير الرقم السري" : "تم تفعيل وضع الأطفال");
      });
      row.appendChild(cancel); row.appendChild(ok);
      box.appendChild(row);
      box.appendChild(mk("div", "sx-p", "يُحفظ الرقم على الجهاز فقط، ولا يراه أي خادم. وإن نسيته، فثمة مخرج داخل شاشة القفل نفسها."));
      setTimeout(function () { inp.focus(); }, 180);
    });
  }

  /* 5 محاولات غلط = استنى 30 ثانية. العدّاد في الذاكرة بس. */
  var pinFails = 0, pinWait = 0;

  function kidsAskPin(onOk) {
    openSheet("قفل وضع الأطفال", function (box) {
      box.appendChild(mk("div", "sx-p", "اكتب الرقم السري الذي حددته عند تفعيل وضع الأطفال."));
      var inp = pinInput(box);
      var err = mk("div", "sx-p", "");
      err.style.color = "var(--gold-soft)";
      box.appendChild(err);
      var row = mk("div", "sx-row");
      var cancel = mk("button", "btn", "إلغاء");
      cancel.addEventListener("click", closeSheet);
      var ok = mk("button", "btn gold", "قفل");
      ok.addEventListener("click", function () {
        if (pinWait > Date.now()) {
          err.textContent = " انتظر " + Math.ceil((pinWait - Date.now()) / 1000) + " ثانية وأعد المحاولة";
          return;
        }
        if (inp.value === KIDS.pin) {
          pinFails = 0;
          KIDS.on = false; kidsSave(); closeSheet(); kidsApply(); go("more");
          toast("تم إغلاق وضع الأطفال");
          if (typeof onOk === "function") { try { onOk(); } catch (e) { } }
          return;
        }
        pinFails++;
        if (pinFails >= 5) {
          pinFails = 0;
          pinWait = Date.now() + 30000;
          err.textContent = "5 محاولات خاطئة — انتظر 30 ثانية";
          buzz(60);
        } else {
          err.textContent = "الرقم غير صحيح، جرّب مرة أخرى (" + pinFails + " من 5)";
          buzz(30);
        }
        inp.value = ""; inp.focus();
      });
      row.appendChild(cancel); row.appendChild(ok);
      box.appendChild(row);

      /* مخرج لو الرقم اتنسي — بيمسح وضع الأطفال لوحده */
      var forgot = mk("button", "btn", "نسيت الرقم السري؟");
      forgot.style.marginTop = "10px";
      forgot.addEventListener("click", function () { kidsForgot(); });
      box.appendChild(forgot);
      setTimeout(function () { inp.focus(); }, 180);
    });
  }

  function kidsForgot() {
    openSheet("نسيت رقم وضع الأطفال", function (box) {
      box.appendChild(mk("div", "sx-p", "لا توجد طريقة لمعرفة الرقم (يُحفظ على جهازك فقط). والحل أن نغلق وضع الأطفال ونمسح رقمه، ويبقى كل شيء آخر كما هو: المفضلة، الإحصائيات، الإعدادات."));
      box.appendChild(mk("label", "sx-lbl", "للتأكيد اكتب كلمة «مسح»"));
      var inp = mk("input", "sx-in");
      inp.setAttribute("placeholder", "مسح");
      inp.setAttribute("autocomplete", "off");
      box.appendChild(inp);
      var row = mk("div", "sx-row");
      var cancel = mk("button", "btn", "إلغاء");
      cancel.addEventListener("click", closeSheet);
      var yes = mk("button", "btn sx-warn", "أغلق وضع الأطفال");
      yes.disabled = true;
      yes.style.opacity = ".55";
      inp.addEventListener("input", function () {
        var good = inp.value.trim() === "مسح";
        yes.disabled = !good;
        yes.style.opacity = good ? "1" : ".55";
      });
      yes.addEventListener("click", function () {
        if (inp.value.trim() !== "مسح") { buzz(30); return; }
        KIDS.on = false; KIDS.pin = ""; kidsSave();
        pinFails = 0; pinWait = 0;
        closeSheet(); kidsApply(); go("more");
        toast("تم إغلاق وضع الأطفال ومسح الرقم");
      });
      row.appendChild(cancel); row.appendChild(yes);
      box.appendChild(row);
      box.appendChild(mk("div", "sx-p", "للرجوع إلى وضع الأطفال مرة أخرى، حدِّد رقمًا جديدًا من الإعدادات ← وضع الأطفال."));
      setTimeout(function () { inp.focus(); }, 180);
    });
  }

  function kidsOpen() {
    if (KIDS.on) { kidsAskPin(); return; }
    if (!KIDS.pin) { kidsSetPin(); return; }
    openSheet("وضع الأطفال", function (box) {
      box.appendChild(mk("div", "sx-p", "وضع الأطفال يخفي المحتوى المتقدم ويترك الأساسيات فقط: الإذاعة، المصحف، القصص، الأذكار، المسبحة، القبلة."));
      var row = mk("div", "sx-row");
      var cancel = mk("button", "btn", "إلغاء");
      cancel.addEventListener("click", closeSheet);
      var ok = mk("button", "btn gold", "تفعيل");
      ok.addEventListener("click", function () {
        KIDS.on = true; kidsSave(); closeSheet(); kidsApply(); go("kids");
        toast("تم تفعيل وضع الأطفال");
      });
      row.appendChild(cancel); row.appendChild(ok);
      box.appendChild(row);
    });
  }

  /* ================================================================
     ٦أ) المسبحة
     ================================================================ */
  var TKEY = "qr_x_tasbih";
  var TAS = readJSON(TKEY, { n: 0, target: 33, total: 0, dhikr: 0 });
  var DHIKR = [
    { t: "سُبْحَانَ اللَّه", g: 33 },
    { t: "الْحَمْدُ لِلَّه", g: 33 },
    { t: "اللَّهُ أَكْبَر", g: 34 },
    { t: "لَا إِلَهَ إِلَّا اللَّه", g: 100 },
    { t: "أَسْتَغْفِرُ اللَّه", g: 100 }
  ];
  function tasSave() { writeJSON(TKEY, TAS); }

  function buildTasbihView() {
    var v = makeView("tasbih", "المسبحة", "more");
    var card = mk("div", "card");
    var head = mk("div", "shead");
    var t = mk("div", "stitle", "عدّاد التسبيح");
    var m = mk("div", "smeta");
    m.id = "sxTasMeta";
    head.appendChild(t); head.appendChild(m);
    card.appendChild(head);

    var wrapTap = mk("div", "sx-tapwrap");
    var btn = mk("button", "sx-tap");
    btn.id = "sxTap";
    btn.setAttribute("aria-label", "سبّح");
    btn.innerHTML = '<svg class="sx-ring" viewBox="0 0 100 100" aria-hidden="true">' +
      '<circle class="sx-arc" id="sxArc" cx="50" cy="50" r="47" transform="rotate(-90 50 50)" stroke-dasharray="295.3" stroke-dashoffset="295.3"/></svg>' +
      '<span class="n" id="sxCount">0</span><span class="t" id="sxDhikr">سُبْحَانَ اللَّه</span>';
    btn.addEventListener("click", function () {
      TAS.n++; TAS.total++;
      buzz(12);
      if (TAS.target > 0 && TAS.n >= TAS.target) { buzz([40, 60, 40]); toast("تمّ العدد " + TAS.target); }
      tasSave(); tasRender();
    });
    wrapTap.appendChild(btn);
    card.appendChild(wrapTap);

    var chips = mk("div", "sx-chips");
    chips.id = "sxDhikrChips";
    DHIKR.forEach(function (d, i) {
      var c = mk("button", "chip", d.t);
      c.setAttribute("data-d", String(i));
      c.addEventListener("click", function () {
        TAS.dhikr = i; TAS.target = d.g; TAS.n = 0; tasSave(); tasRender();
      });
      chips.appendChild(c);
    });
    card.appendChild(chips);

    var tchips = mk("div", "sx-chips");
    [33, 99, 100, 0].forEach(function (n) {
      var c = mk("button", "chip", n ? "الهدف " + n : "بدون هدف");
      c.setAttribute("data-t", String(n));
      c.addEventListener("click", function () { TAS.target = n; tasSave(); tasRender(); });
      tchips.appendChild(c);
    });
    card.appendChild(tchips);

    var row = mk("div", "sx-row");
    var zero = mk("button", "btn", "تصفير العدّاد");
    zero.addEventListener("click", function () {
      TAS.n = 0; tasSave(); tasRender(); toast("تم تصفير العدّاد");
    });
    row.appendChild(zero);
    card.appendChild(row);
    v.body.appendChild(card);
    v.body.appendChild(mk("div", "noterow", "العدّاد يُحفظ تلقائيًا، ويكمل من حيث توقفت حتى لو أغلقت التطبيق."));
    return v;
  }
  function tasRender() {
    var n = $("sxCount"), arc = $("sxArc"), dk = $("sxDhikr"), meta = $("sxTasMeta");
    if (n) n.textContent = String(TAS.n);
    if (dk) dk.textContent = DHIKR[TAS.dhikr] ? DHIKR[TAS.dhikr].t : DHIKR[0].t;
    if (meta) meta.textContent = TAS.target > 0 ? ("من " + TAS.target + " · إجمالي " + TAS.total) : ("إجمالي " + TAS.total);
    if (arc) {
      var pct = TAS.target > 0 ? Math.min(1, TAS.n / TAS.target) : 0;
      arc.setAttribute("stroke-dashoffset", String(Math.round(295.3 * (1 - pct) * 10) / 10));
    }
    all("#sxDhikrChips .chip").forEach(function (c) {
      c.classList.toggle("sel", Number(c.getAttribute("data-d")) === Number(TAS.dhikr));
    });
    all("#view-tasbih .sx-chips .chip[data-t]").forEach(function (c) {
      c.classList.toggle("sel", Number(c.getAttribute("data-t")) === Number(TAS.target));
    });
  }
  /* ================================================================
     ٦ب) آخر ٥ آيات — من موضع القراءة اللي التطبيق بيسجّله
     ================================================================ */
  var LKEY = "qr_x_last5";
  var LAST = readJSON(LKEY, []);
  if (!Array.isArray(LAST)) LAST = [];
  var lastKey = "";

  function lastSave() { writeJSON(LKEY, LAST.slice(0, 5)); }
  function sname(n) {
    try { return QR.surahName ? QR.surahName(Number(n)) : ("سورة " + n); }
    catch (e) { return "سورة " + n; }
  }
  function ago(ts) {
    var d = Math.max(0, Date.now() - Number(ts || 0));
    var mn = Math.floor(d / 60000);
    if (mn < 1) return "الآن";
    if (mn < 60) return "من " + mn + " د";
    var h = Math.floor(mn / 60);
    if (h < 24) return "من " + h + " س";
    return "من " + Math.floor(h / 24) + " ي";
  }
  function lastTrack() {
    var st = null;
    try { st = QR.state ? QR.state() : null; } catch (e) { st = null; }
    if (!st || !st.S || !st.S.quran) return;
    var s = Number((st.surah && st.surah.number) || st.S.quran.surah || 0);
    var a = Number(st.S.quran.ayah || 0);
    if (!s || s < 1) return;
    if (!a && st.ayahs && st.ayahs.length) a = Number(st.ayahs[0].numberInSurah || 0);
    if (!a) a = 1;
    var k = s + ":" + a;
    if (k === lastKey) return;
    lastKey = k;
    var txt = "";
    var arr = st.ayahs || [];
    for (var i = 0; i < arr.length; i++) {
      if (arr[i] && Number(arr[i].numberInSurah) === a) { txt = String(arr[i].text || ""); break; }
    }
    LAST = LAST.filter(function (x) { return (x.s + ":" + x.a) !== k; });
    LAST.unshift({ s: s, a: a, t: Date.now(), x: txt.slice(0, 160) });
    LAST = LAST.slice(0, 5);
    lastSave();
    lastRender();
  }
  function buildLastView() {
    var v = makeView("last5", "آخر 5 آيات", "more");
    var card = mk("div", "card");
    var head = mk("div", "shead");
    head.appendChild(mk("div", "stitle", "آخر المواضع التي توقفت عندها"));
    card.appendChild(head);
    var host = mk("div", "sx-l5");
    host.id = "sxLastList";
    card.appendChild(host);
    v.body.appendChild(card);
    v.body.appendChild(mk("div", "noterow", "يُسجَّل تلقائيًا كلما فتحت آية أو تنقلت في المصحف. اضغط على أي واحدة لفتحها."));
    return v;
  }
  function lastRender() {
    var host = $("sxLastList");
    if (!host) return;
    host.innerHTML = "";
    if (!LAST.length) {
      host.appendChild(mk("div", "sx-empty", "لم تفتح المصحف بعد. أول آية تقرأها ستظهر هنا."));
      return;
    }
    LAST.forEach(function (x, i) {
      var b = mk("button", "sx-l5i");
      b.setAttribute("aria-label", sname(x.s) + " آية " + x.a);
      var nm = sname(x.s) + " · آية " + x.a;
      b.innerHTML = '<span class="num">' + (i + 1) + '</span>' +
        '<span class="m"><span class="nm">' + nm + '</span>' +
        (x.x ? '<span class="tx">' + x.x.replace(/</g, "&lt;") + '</span>' : '') + '</span>' +
        '<span class="tm">' + ago(x.t) + '</span>';
      b.addEventListener("click", function () {
        try { QR.openSurah(Number(x.s), Number(x.a)); } catch (e) { toast("تعذّر فتح الآية"); }
      });
      host.appendChild(b);
    });
  }

  /* ================================================================
     ٥) مشاركة التطبيق · ٤) تقييم التطبيق
     ================================================================ */
  /* لما التطبيق ينزل على المتجر، حط رابط الصفحة هنا —
     زر التقييم بيتحوّل لوحده لرابط المتجر، من غير أي تعديل تاني. */
  var STORE_URL = "";
  var SHARE_TXT = "إذاعة القرآن الكريم — بث مباشر، مصحف بالصوت، أذكار، قبلة، ومواقيت الصلاة. يعمل دون حساب.";

  function shareApp() {
    share({ title: "إذاعة القرآن الكريم", text: SHARE_TXT, url: appUrl() }, "تم نسخ رابط التطبيق");
  }
  function shareOpen() {
    openSheet("مشاركة التطبيق", function (box) {
      box.appendChild(mk("div", "sx-p", "أرسل الرابط إلى من تحب — يفتح مباشرة دون تثبيت."));
      var pre = mk("div", "sx-pre", appUrl());
      pre.id = "sxShareUrl";
      pre.dir = "ltr";
      box.appendChild(pre);
      var row = mk("div", "sx-row");
      var cp = mk("button", "btn", "نسخ الرابط");
      cp.addEventListener("click", function () { copyText(appUrl(), "تم نسخ رابط التطبيق", "تعذّر النسخ — حدِّد الرابط يدويًا"); });
      var sh = mk("button", "btn gold", "مشاركة");
      sh.addEventListener("click", function () { shareApp(); });
      row.appendChild(cp); row.appendChild(sh);
      box.appendChild(row);
      var row2 = mk("div", "sx-row");
      var wa = mk("button", "btn", "واتساب");
      wa.addEventListener("click", function () {
        window.open("https://wa.me/?text=" + encodeURIComponent(SHARE_TXT + "\n" + appUrl()), "_blank", "noopener");
      });
      var close = mk("button", "btn", "إغلاق");
      close.addEventListener("click", closeSheet);
      row2.appendChild(wa); row2.appendChild(close);
      box.appendChild(row2);
      box.appendChild(mk("div", "sx-p", "إن كان المتصفح لا يدعم المشاركة الأصلية، فإن «مشاركة» تنسخ الرابط لترسله بنفسك."));
    });
  }
  function rateApp() {
    share({
      title: "إذاعة القرآن الكريم",
      text: "أستمع إلى القرآن على هذا التطبيق كل يوم: إذاعة مباشرة ومصحف وأذكار ومواقيت. جرّبه وأخبرني برأيك.",
      url: appUrl()
    }, "تم نسخ نص التقييم");
  }
  function rateOpen() {
    openSheet("تقييم التطبيق", function (box) {
      if (STORE_URL) {
        box.appendChild(mk("div", "sx-p", "التطبيق على المتجر — التقييم هناك يساعد آخرين على إيجاده."));
        var goStore = mk("button", "btn gold", "افتح صفحة التطبيق في المتجر");
        goStore.addEventListener("click", function () { window.open(STORE_URL, "_blank", "noopener"); });
        box.appendChild(goStore);
        var cp0 = mk("button", "btn", "نسخ رابط المتجر");
        cp0.addEventListener("click", function () { copyText(STORE_URL, "تم نسخ رابط المتجر", "تعذّر النسخ"); });
        box.appendChild(cp0);
        return;
      }
      box.appendChild(mk("div", "sx-p", "التطبيق ليس على App Store ولا Google Play بعد، فلا توجد صفحة تقييم رسمية الآن. وبمجرد نزوله، يفتح هذا الزر صفحة المتجر مباشرة."));
      box.appendChild(mk("div", "sx-p", "إلى أن ينزل: شارك التطبيق مع من تعرفه، وهذا أفضل تقييم الآن."));
      var row = mk("div", "sx-row");
      var close = mk("button", "btn", "إغلاق");
      close.addEventListener("click", closeSheet);
      var sh = mk("button", "btn gold", "شارك التطبيق");
      sh.addEventListener("click", function () { closeSheet(); shareOpen(); });
      row.appendChild(close); row.appendChild(sh);
      box.appendChild(row);
    });
  }
  /* ================================================================
     ٣) الإبلاغ عن مشكلة
     ================================================================ */
  /* وجهة التقارير — غيّرها من هنا وبس. */
  var REPORT_TO = { mail: "seragsayed29@gmail.com", wa: "" };
  var KINDS = ["مشكلة في التشغيل أو الصوت", "مشكلة في المصحف أو القراءة", "مشكلة في المواقيت أو الأذان",
    "مشكلة في الشكل أو الواجهة", "مشكلة في الإعدادات", "شيء آخر"];

  function diagBlock() {
    return [
      "— بيانات الجهاز —",
      "النسخة: " + appVersion(),
      "الكاش: " + DIAG.cache,
      "الجهاز: " + deviceLine(),
      "المتصفح: " + String(navigator.userAgent || "—").slice(0, 180),
      "المظهر: " + modeLine(),
      "المدينة: " + cityLine(),
      "الاتصال: " + netLine(),
      "المساحة المستخدمة: " + (DIAG.space || "—"),
      "الشاشة الحالية: " + viewAr(nowView()),
      "آخر الشاشات: " + (DIAG.views.length ? DIAG.views.map(viewAr).join(" ← ") : "—"),
      "آخر خطأ: " + (DIAG.err || "لا يوجد"),
      "الوقت: " + stamp(),
      "الرابط: " + appUrl().replace(/^https?:\/\//, "")
    ].join("\n");
  }
  function reportText(kind, desc) {
    return "إبلاغ عن مشكلة — إذاعة القرآن الكريم\n" +
      "النوع: " + (kind || KINDS[0]) + "\n" +
      "الوصف: " + (desc || "—") + "\n\n" + diagBlock();
  }
  function reportOpen() {
    openSheet("الإبلاغ عن مشكلة", function (box) {
      box.appendChild(mk("div", "sx-p", "اذكر ما حدث. البيانات أدناه تُكتب تلقائيًا (النسخة، والجهاز، والشاشة التي حدثت فيها المشكلة، وآخر خطأ)."));

      box.appendChild(mk("label", "sx-lbl", "نوع المشكلة"));
      var sel = mk("select", "sx-sel");
      KINDS.forEach(function (k, i) {
        var o = mk("option", null, k);
        o.value = String(i);
        sel.appendChild(o);
      });
      box.appendChild(sel);

      box.appendChild(mk("label", "sx-lbl", "الوصف"));
      var ta = mk("textarea", "sx-ta");
      ta.setAttribute("placeholder", "مثال: الصوت ينقطع عند فتح المصحف");
      box.appendChild(ta);

      box.appendChild(mk("label", "sx-lbl", "الرسالة التي ستُرسل"));
      var pre = mk("div", "sx-pre");
      pre.id = "sxRepPre";
      box.appendChild(pre);

      function refresh() { pre.textContent = reportText(KINDS[Number(sel.value)] || KINDS[0], ta.value.trim()); }
      sel.addEventListener("change", refresh);
      ta.addEventListener("input", refresh);
      refresh();

      var row = mk("div", "sx-row");
      var ml = mk("button", "btn gold", "إرسال بإيميل");
      ml.addEventListener("click", function () {
        var sub = encodeURIComponent("إبلاغ — إذاعة القرآن — v" + appVersion());
        var body = encodeURIComponent(pre.textContent);
        location.href = "mailto:" + REPORT_TO.mail + "?subject=" + sub + "&body=" + body;
      });
      var wa = mk("button", "btn", "واتساب");
      wa.addEventListener("click", function () {
        var url = REPORT_TO.wa ? ("https://wa.me/" + REPORT_TO.wa + "?text=" + encodeURIComponent(pre.textContent))
          : ("https://wa.me/?text=" + encodeURIComponent(pre.textContent));
        window.open(url, "_blank", "noopener");
      });
      row.appendChild(ml); row.appendChild(wa);
      box.appendChild(row);

      var row2 = mk("div", "sx-row");
      var cp = mk("button", "btn", "نسخ الرسالة");
      cp.addEventListener("click", function () { copyText(pre.textContent, "تم نسخ الرسالة", "تعذّر النسخ — حدّد النص وانسخه يدويًا"); });
      var cpd = mk("button", "btn", "نسخ بيانات الجهاز");
      cpd.addEventListener("click", function () { copyText(diagBlock(), "تم نسخ بيانات الجهاز", "تعذّر النسخ"); });
      row2.appendChild(cp); row2.appendChild(cpd);
      box.appendChild(row2);

      box.appendChild(mk("div", "sx-p", "يفتح البريد تطبيق البريد على جهازك والرسالة جاهزة — ولا تُرسل وحدها. ولا يوجد خادم يأخذ بياناتك."));
    });
  }

  /* ================================================================
     قسم «حول» — فيه التقييم والمشاركة والإبلاغ
     ================================================================ */
  function buildAboutView() {
    var v = makeView("about", "حول التطبيق", "more");
    var card = mk("div", "card");
    var head = mk("div", "shead");
    head.appendChild(mk("div", "stitle", "إذاعة القرآن الكريم"));
    head.appendChild(mk("div", "smeta", "v" + appVersion()));
    card.appendChild(head);
    card.appendChild(mk("div", "sx-p", "بث مباشر لإذاعة القرآن الكريم، مصحف بالصوت، أذكار، قبلة، ومواقيت الصلاة. صوت فقط، بلا موسيقى."));

    function arow(label, val) {
      var r = mk("div", "sx-arow");
      r.appendChild(mk("span", null, label));
      r.appendChild(mk("b", null, val));
      card.appendChild(r);
    }
    arow("النسخة", "v" + appVersion());   /* رقم النسخة لاتيني (استثناء مقصود) */
    arow("الجهاز", deviceLine());
    arow("الرابط", appUrl().replace(/^https?:\/\//, "").replace(/\/$/, ""));
    v.body.appendChild(card);

    var store = mk("div", "sx-arow");
    store.appendChild(mk("span", null, "رابط المتجر"));
    store.appendChild(mk("b", null, STORE_URL ? "متاح" : "مؤقت — لم يُنشر بعد"));
    card.appendChild(store);
    v.body.appendChild(card);

    var acts = mk("div", "card");
    var ah = mk("div", "shead");
    ah.appendChild(mk("div", "stitle", "شارك التطبيق"));
    acts.appendChild(ah);
    var rate = mk("button", "btn gold", STORE_URL ? "قيّم التطبيق على المتجر" : "تقييم التطبيق (مؤقت)");
    rate.addEventListener("click", rateOpen);
    acts.appendChild(rate);
    var sh = mk("button", "btn", "مشاركة التطبيق");
    sh.addEventListener("click", shareOpen);
    acts.appendChild(sh);
    var rp = mk("button", "btn", "الإبلاغ عن مشكلة");
    rp.addEventListener("click", reportOpen);
    acts.appendChild(rp);
    acts.appendChild(mk("div", "noterow", "إذا كان المتصفح لا يدعم المشاركة، يُنسخ الرابط وترسله بنفسك."));
    v.body.appendChild(acts);
    return v;
  }
  /* ================================================================
     ٢) إعادة تعيين التطبيق — جوه «البيانات» في الإعدادات
     ================================================================ */
  function resetOpen() {
    openSheet("إعادة تعيين التطبيق", function (box) {
      box.appendChild(mk("div", "sx-p", "سيُحذف كل شيء ويعود التطبيق كما في أول مرة:"));
      var list = mk("div", "sx-pre",
        "• المظهر والوضع الليلي\n" +
        "• المدينة وطريقة الحساب\n" +
        "• التنبيهات قبل الأذان\n" +
        "• المفضلة وإحصائيات القراءة وآخر موضع\n" +
        "• المسبحة وآخر 5 آيات\n" +
        "• وضع الأطفال والرقم السري\n" +
        "• أي بيانات محفوظة من الإضافات");
      list.style.whiteSpace = "pre-wrap";
      box.appendChild(list);
      box.appendChild(mk("div", "sx-p", "لا يمكن استرجاع ما مُسح. والنسخة المحفوظة على الجهاز ستُحذف أيضًا."));
      var row = mk("div", "sx-row");
      var cancel = mk("button", "btn gold", "إلغاء");
      cancel.addEventListener("click", closeSheet);
      var ok = mk("button", "btn sx-warn", "امسح كل شيء");
      ok.addEventListener("click", function () {
        closeSheet();
        toast("جارٍ إعادة التعيين…");
        try { localStorage.clear(); } catch (e) { }
        try { sessionStorage.clear(); } catch (e) { }
        var jobs = [];
        if (window.caches && caches.keys) {
          jobs.push(caches.keys().then(function (ks) {
            return Promise.all(ks.map(function (k) { return caches.delete(k); }));
          }).catch(function () { }));
        }
        if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
          jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
            return Promise.all(rs.map(function (r) { return r.unregister(); }));
          }).catch(function () { }));
        }
        Promise.all(jobs).then(function () { location.reload(); }, function () { location.reload(); });
      });
      row.appendChild(cancel); row.appendChild(ok);
      box.appendChild(row);
    });
  }
  function installSettings() {
    var old = $("resetBtn");
    if (!old || $("sxResetBtn")) return;
    var card = old.closest(".card") || old.parentNode;
    var b = mk("button", "btn", "إعادة تعيين التطبيق (مسح كل شيء)");
    b.id = "sxResetBtn";
    b.style.marginTop = "8px";
    b.addEventListener("click", resetOpen);
    if (old.nextSibling) card.insertBefore(b, old.nextSibling); else card.appendChild(b);
    var note = mk("div", "noterow", "المسح الشامل يزيل كل شيء: المفضلة، والإحصائيات، والمسبحة، ووضع الأطفال ورقمه، والنسخة المحفوظة — ويعود التطبيق كما في أول مرة. ويلزم تأكيد بكلمة مكتوبة.");
    card.appendChild(note);
  }

  /* ================================================================
     كارت وضع الأطفال في الإعدادات (قسم الخصوصية)
     ================================================================ */
  function buildKidsCard() {
    if ($("sxKidsCard")) return;
    var view = $("view-settings");
    if (!view) return;
    var c = mk("div", "card");
    c.id = "sxKidsCard";
    c.setAttribute("data-sh-sec", "privacy");
    var head = mk("div", "shead");
    head.appendChild(mk("div", "stitle", "وضع الأطفال"));
    var meta = mk("div", "smeta", KIDS.on ? "مفعّل" : "مُعطَّل");
    meta.id = "sxKidsMeta";
    head.appendChild(meta);
    c.appendChild(head);

    var row = mk("div", "srow2");
    row.appendChild(mk("label", null, "الأساسيات فقط + قفل بالرقم"));
    var sw = mk("button", "sw" + (KIDS.on ? " on" : ""));
    sw.id = "sxKidsSw";
    sw.type = "button";
    sw.setAttribute("role", "switch");
    sw.setAttribute("aria-checked", KIDS.on ? "true" : "false");
    sw.setAttribute("aria-label", "وضع الأطفال");
    sw.appendChild(mk("i"));
    sw.addEventListener("click", function () {
      if (KIDS.on) { kidsAskPin(); return; }
      if (!KIDS.pin) { kidsSetPin(false); return; }
      KIDS.on = true; kidsSave(); kidsApply(); go("kids");
      toast("تم تفعيل وضع الأطفال");
    });
    row.appendChild(sw);
    c.appendChild(row);

    var pin = mk("button", "btn", KIDS.pin ? "تغيير الرقم السري" : "تحديد رقم سري");
    pin.id = "sxKidsPinBtn";
    pin.addEventListener("click", function () {
      if (!KIDS.pin) { kidsSetPin(false); return; }
      kidsAskPin(function () { kidsSetPin(true); });
    });
    c.appendChild(pin);

    var open = mk("button", "btn", "افتح شاشة الأطفال");
    open.addEventListener("click", function () {
      if (!KIDS.on) { toast("فعّل وضع الأطفال الأول"); return; }
      go("kids");
    });
    c.appendChild(open);
    c.appendChild(mk("div", "noterow", "بيخفي الإعدادات والبحث والمفضلة والأدوات المتقدمة (الأسماء الحسنى، التقويم، الأدعية، الختمة، التلاوات) ويترك: الإذاعة، والمصحف، والقصص، والأذكار، والمسبحة، والقبلة. والخروج منه يحتاج الرقم السري."));
    view.appendChild(c);
  }

  /* حارس الأوفلاين: مينفعش نمسح الكاش والنسخة المحفوظة وإحنا مش متصلين —
     التطبيق مش هيلاقي حاجة يفتح بيها بعد الريلود. */
  function resetGuard() {
    document.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("#shSheet .sx-warn, #sxSheet .sx-warn") : null;
      if (!b) return;
      if (!/امسح كل حاجة/.test(b.textContent || "")) return;
      if (navigator.onLine === false) {
        e.preventDefault();
        e.stopPropagation();
        toast("يلزم اتصال قبل المسح — يُمسح المخزَّن، ولن يفتح التطبيق دون اتصال");
      }
    }, true);
  }

  /* ================================================================
     ٦) صفوف «المزيد» + تنظيمها في أقسام
     ================================================================ */
  function moreRow(attr, label, fn, adv) {
    var b = mk("button");
    b.setAttribute(attr, "1");
    b.innerHTML = label + '<span class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></span>';
    if (adv) b.setAttribute("data-sx-adv", "");
    b.addEventListener("click", fn);
    return b;
  }
  /* مسار ٢٢ ساب نسخة من «آخر ٥ آيات» في «المزيد». الشاشة هنا هي المرجع،
     فبنشيل سطره المكرر (لو شاله هو، السطر ده مش بيعمل حاجة). */
  function dedupe22() {
    var dup = document.querySelector('#view-more .morelist button[data-m22="recent"]');
    if (dup && dup.parentNode) dup.parentNode.removeChild(dup);
  }

  /* الأقسام — كل سطر بيتعرف بمفتاح ثابت، فالترتيب بيمشي لو أي ملف
     تاني (صوت/اجتماعي/أسماء/تقويم/ختمة) ضاف سطر بعدنا. */
  var MOREGROUPS = [
    { t: "الاستماع", k: ["ax:recitations", "ax:queue", "ax:compare", "view:reciters", "p21:dl"] },
    { t: "العبادات والذكر", k: ["sx:tasbih", "view:adhkar", "view:qibla", "sx:last5", "sgo:duas", "names", "q24:khatma", "worship"] },
    { t: "القرآن والورد", k: ["sgo:verse", "sgo:challenge", "sgo:quiz", "sgo:badges", "sgo:share", "view:stories", "view:sira", "view:tajweed", "cal", "sgo:ask"] },
    { t: "التطبيق", k: ["kids", "sx:report", "sx:share", "sx:about", "view:settings"] }
  ];
  function rowKey(b) {
    if (b.hasAttribute("data-axgo")) return "ax:" + b.getAttribute("data-axgo");
    if (b.hasAttribute("data-q24")) return "q24:" + b.getAttribute("data-q24");
    if (b.hasAttribute("data-px-cal")) return "cal";
    if (b.hasAttribute("data-px-names")) return "names";
    if (b.hasAttribute("data-px-worship")) return "worship";
    if (b.hasAttribute("data-p21")) return "p21:" + b.getAttribute("data-p21");
    if (b.hasAttribute("data-sgo")) return "sgo:" + b.getAttribute("data-sgo");
    if (b.hasAttribute("data-sx")) {
      var v = b.getAttribute("data-sx");
      if (v === "kids") return "kids";
      return v && v !== "1" ? "sx:" + v : "sx:?";
    }
    if (b.hasAttribute("data-view")) return "view:" + b.getAttribute("data-view");
    return "raw:" + (b.textContent || "").replace(/\s+/g, " ").trim();
  }
  function organizeMore() {
    var list = document.querySelector("#view-more .morelist");
    if (!list || list.__org) return;
    var rows = all("#view-more .morelist > button");
    if (!rows.length) return;
    var byKey = {};
    rows.forEach(function (b) { var k = rowKey(b); (byKey[k] = byKey[k] || []).push(b); });
    var taken = [], seq = [];
    MOREGROUPS.forEach(function (g) {
      var items = [];
      g.k.forEach(function (k) {
        (byKey[k] || []).forEach(function (b) {
          if (taken.indexOf(b) < 0) { taken.push(b); items.push(b); }
        });
      });
      if (items.length) seq.push({ t: g.t, items: items });
    });
    var rest = rows.filter(function (b) { return taken.indexOf(b) < 0; });
    if (rest.length) seq.push({ t: "أمور أخرى", items: rest });

    var want = [];
    seq.forEach(function (g) {
      want.push("T:" + g.t);
      g.items.forEach(function (b) { want.push(b); });
    });
    var cur = [];
    Array.prototype.slice.call(list.children).forEach(function (c) {
      if (c.tagName === "BUTTON") cur.push(c);
      else if (c.getAttribute && c.getAttribute("data-sx-sec")) cur.push("T:" + c.getAttribute("data-sx-sec"));
    });
    var same = cur.length === want.length && want.every(function (w, i) { return w === cur[i]; });
    if (same) { updateMoreSecs(); return; }

    list.__org = true;
    all("#view-more .morelist > .secttl").forEach(function (t) { if (t.parentNode) t.parentNode.removeChild(t); });
    seq.forEach(function (g) {
      var t = mk("div", "secttl", g.t);
      t.setAttribute("data-sx-sec", g.t);
      list.appendChild(t);
      g.items.forEach(function (b) { list.appendChild(b); });
    });
    list.__org = false;
    updateMoreSecs();
  }
  /* عنوان قسم مالوش ولا سطر ظاهر (وضع الأطفال) بيتشال هو كمان */
  function updateMoreSecs() {
    var kids = document.documentElement.classList.contains("kids-on");
    all("#view-more .morelist > .secttl").forEach(function (t) {
      var any = false, n = t.nextElementSibling;
      while (n && !(n.classList && n.classList.contains("secttl"))) {
        if (n.tagName === "BUTTON" && !(kids && n.hasAttribute("data-sx-adv"))) any = true;
        n = n.nextElementSibling;
      }
      t.style.display = any ? "" : "none";
    });
  }

  /* home-extra.js بيعمل sortMore(): بياخد كل أزرار «المزيد» وبيعيد ترتيبها
     حسب الاستخدام وبيرميها كلها في آخر القايمة — فالعناوين تفضل فوق لوحدها
     والقايمة تتلخبط تاني بعد أي ضغطة. عشان مفيش صراع: بنبني قايمة واحدة
     بإيدنا، بننقلها كل الأزرار بنفس عناصرها (نفس المستمعين)، وأي سطر ييجي
     بعد كده من الملفات اللي كانت ماسكة القايمة القديمة بيتنقل هنا. */
  function isolateMore() {
    var old = document.querySelector("#view-more .morelist");
    if (!old || !old.parentNode) return;
    var fresh = mk("div", "morelist");
    fresh.id = "sxMoreList";
    old.parentNode.insertBefore(fresh, old);
    while (old.firstChild) fresh.appendChild(old.firstChild);
    if (old.parentNode) old.parentNode.removeChild(old);
    if (window.MutationObserver) {
      new MutationObserver(function () {
        if (!old.children.length) return;
        Array.prototype.slice.call(old.children).forEach(function (c) { fresh.appendChild(c); });
        organizeMore();
      }).observe(old, { childList: true });
    }
    organizeMore();
  }

  function installMore() {
    var more = document.querySelector("#view-more .morelist");
    if (!more || more.querySelector("[data-sx]")) return;
    var rows = [
      moreRow("data-sx", "المسبحة", function () { go("tasbih"); tasRender(); }, false),
      moreRow("data-sx", "آخر 5 آيات", function () { go("last5"); lastRender(); }, true),
      moreRow("data-sx", "وضع الأطفال", kidsOpen, false),
      moreRow("data-sx", "الإبلاغ عن مشكلة", reportOpen, true),
      moreRow("data-sx", "مشاركة التطبيق", shareOpen, true)
    ];
    rows[0].setAttribute("data-sx", "tasbih");
    rows[1].setAttribute("data-sx", "last5");
    rows[2].setAttribute("data-sx", "kids");
    rows[3].setAttribute("data-sx", "report");
    rows[4].setAttribute("data-sx", "share");
    /* علامة الحالة على صف وضع الأطفال */
    var kidsRow = rows[2];
    kidsRow.innerHTML = '<span class="sx-rowlbl">وضع الأطفال</span>' +
      '<span class="sx-chipst">' + (KIDS.on ? "مفعّل" : "مُعطَّل") + '</span>' +
      '<span class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></span>';
    var about = moreRow("data-sx", "حول التطبيق", function () { go("about"); }, true);
    about.setAttribute("data-sx", "about");
    rows.concat([about]).forEach(function (r) { more.appendChild(r); });
    dedupe22();
    isolateMore();
    organizeMore();
  }

  /* ================================================================
     التشغيل
     ================================================================ */
  function navGuard() {
    var nav = document.querySelector(".nav");
    if (!nav) return;
    nav.addEventListener("click", function (e) {
      if (!KIDS.on) return;
      var b = e.target && e.target.closest ? e.target.closest('button[data-view="home"]') : null;
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      go("kids");
    }, true);
  }
  /* أي تنقّل بيمر من QR.showView بيتحرس هنا كمان، مش بس من المراقب */
  function wrapShow() {
    if (!QR.showView || QR.showView.__sxWrapped) return;
    var orig = QR.showView;
    var wrapped = function (name) {
      if (KIDS.on && KIDS_ALLOW.indexOf(String(name)) < 0) { guardFires++; return orig.call(QR, "kids"); }
      trackView(name);
      return orig.apply(QR, arguments);
    };
    wrapped.__sxWrapped = true;
    QR.showView = wrapped;
  }
  function watchMore() {
    var more = document.querySelector("#view-more .morelist");
    if (!more || !window.MutationObserver) return;
    var t = null;
    var mo = new MutationObserver(function () {
      markAdvanced(); dedupe22(); updateMoreSecs();
      if (t) clearTimeout(t);
      t = setTimeout(function () { organizeMore(); }, 80);
    });
    mo.observe(more, { childList: true });
  }

  function init() {
    css();
    buildKidsView();
    buildTasbihView();
    buildLastView();
    buildAboutView();
    buildKidsCard();
    installMore();
    installSettings();
    kidsApply();
    tasRender();
    lastRender();
    watchMore();
    navGuard();
    kidsStart();
    wrapShow();
    resetGuard();
    diagAsync();
    trackView(nowView());
    setInterval(kidsGuard, 900);
    setTimeout(markAdvanced, 400);
    setTimeout(markAdvanced, 1400);
    setTimeout(markAdvanced, 2800);
    setTimeout(organizeMore, 900);
    setTimeout(organizeMore, 2200);
    setTimeout(function () { isolateMore(); organizeMore(); }, 3000);
    setTimeout(function () { isolateMore(); organizeMore(); }, 4500);
    setTimeout(function () { buildKidsCard(); }, 1600);
    if (KIDS.on) setTimeout(function () { go("kids"); }, 260);
    /* متابعة موضع القراءة لـ«آخر ٥ آيات» */
    setInterval(function () {
      if (document.visibilityState === "hidden") return;
      lastTrack();
    }, 1500);
  }

  /* للتجربة والتصوير من برّه */
  window.SX = {
    kids: function () { return KIDS; },
    kidsOpen: kidsOpen, kidsAskPin: kidsAskPin, kidsApply: kidsApply,
    kidsForgot: kidsForgot, kidsCard: buildKidsCard,
    report: reportOpen, reset: resetOpen, share: shareOpen, rate: rateOpen,
    reportText: reportText, diag: diagBlock,
    tasbih: function () { return TAS; }, last: function () { return LAST; },
    text: function (k, d) { return reportText(k, d); },
    organizeMore: organizeMore, moreRows: function () { return all("#view-more .morelist > button"); },
    markAdvanced: markAdvanced, closeSheet: closeSheet,
    guardFires: function () { return guardFires; }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

;
/* ==== fixes.js ==== */
/* =========================================================================
   fixes.js — تصحيحات صغيرة على الواجهة (تُحمَّل بعد كل الملفات)
   ١) «10 ث» بأرقام عربية-هندية على أزرار مشغّل القصص.
   ٢) عدّاد المسبحة وهو صفر يعرض «ابدأ» بدل «٠» (النقطة اللي بتبان كأنها فراغ).
   ٣) (اتشال) كارت صلاة الجمعة بقى بيتحسب في p26.js من محرك المواقيت المحلي.
   ========================================================================= */
(function () {
  function arNum(v) {
    return String(v == null ? "" : v).replace(/[0-9]/g, function (c) { return "0123456789"[+c]; });
  }

  /* ---------- ١) أرقام عربية-هندية في «10 ث» ---------- */
  function fixDigits(root) {
    var walk = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walk.nextNode())) {
      if (n.nodeValue && /10 ث/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/10 ث/g, "10 ث");
    }
  }


  /* ---------- ٤) رقم النسخة الظاهر: من version.json بس ---------- */
  /* v336: مفيش رقم مكتوب بالإيد هنا. whatsnew.js بيقرا version.json وبيحط
     window.QR_VERSION، وإحنا بنستبدل أي رقم قديم (237) بالرقم الحقيقي. */
  function pinVersion() {
    var v = window.QR_VERSION;
    if (!v) return;
    v = String(v);
    try {
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) {
        if (n.nodeValue && /^\s*v?237\s*$/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace("237", v);
      }
    } catch (e) {}
  }
  pinVersion();
  setTimeout(pinVersion, 0);
  setTimeout(pinVersion, 800);
  setTimeout(pinVersion, 2500);
  document.addEventListener("click", function () { setTimeout(pinVersion, 60); }, true);


  /* ---------- ٥) «مشاركة التطبيق» متبقى في «حول التطبيق» (مكانها «المزيد» بس) ---------- */
  function dropAboutShare() {
    var v = document.getElementById("view-about");
    if (!v) return;
    Array.prototype.forEach.call(v.querySelectorAll("button,a"), function (b) {
      var t = (b.textContent || "").replace(/\s+/g, " ").trim();
      if (t === "مشاركة التطبيق" && b.parentNode) b.parentNode.removeChild(b);
    });
  }
  dropAboutShare();
  setTimeout(dropAboutShare, 700);
  setTimeout(dropAboutShare, 2200);
  document.addEventListener("click", function () { setTimeout(dropAboutShare, 120); }, true);

  /* ---------- ٢) المسبحة: «ابدأ» مكان الصفر ---------- */
  function fixTasbih() {
    var c = document.getElementById("sxCount");
    if (!c) return;
    if (c.textContent === "٠" || c.textContent === "0") {
      c.textContent = "ابدأ";
      c.style.fontSize = "30px";
      c.style.fontWeight = "600";
      c.style.opacity = ".55";
    } else {
      c.style.fontSize = "";
      c.style.fontWeight = "";
      c.style.opacity = "";
    }
  }

  /* ---------- ٣) وقت الجمعة: اتشال ---------- */
  /* v336: كان بيجبر وقت الجمعة = وقت الظهر المعروض، وده غلط لأنهم يومين مختلفين
     (وقت الظهر بيتحرك دقيقتين بين الأيام). وقت الجمعة بقى بيتحسب من محرك المواقيت
     المحلي في p26.js نفسه. */

  function run() {
    try { fixDigits(); } catch (e) {}
    try { fixTasbih(); } catch (e) {}
  }

  function boot() {
    run();
    try {
      var __opts = { childList: true, subtree: true, characterData: true };
      var __mo = new MutationObserver(function (muts) {
        /* perf: قبل كده TreeWalker على الصفحة كلها مع كل mutation.
           دلوقتي: العُقد المضافة بس، وبعد فك الارتباط أثناء الكتابة. */
        var targets = [];
        for (var i = 0; i < muts.length; i++) {
          var m = muts[i];
          if (m.type === "childList") {
            for (var j = 0; j < m.addedNodes.length; j++) if (m.addedNodes[j].nodeType === 1) targets.push(m.addedNodes[j]);
          } else if (m.target && m.target.nodeType === 1) targets.push(m.target);
        }
        if (!targets.length) return;
        __mo.disconnect();
        try {
          for (var k = 0; k < targets.length; k++) { try { fixDigits(targets[k]); } catch (e) {} }
          try { fixTasbih(); } catch (e) {}
        } finally { try { __mo.observe(document.body, __opts); } catch (e) {} }
      });
      __mo.observe(document.body, __opts);
    } catch (e) {}
    setInterval(run, 2500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();

;
/* ==== settings-hub.js ==== */
/* ================================================================
   settings-hub.js — مسار ٥: الإعدادات (تنظيم + وظائف)
   ----------------------------------------------------------------
   ملف مستقل. مفيش أي تعديل في index.html ولا sw.js ولا app.js.
   بيبني على settings-extra.js (مسار ٢٣) من غير ما يعيد بناء حاجة فيه:
   وضع الأطفال والمسبحة وآخر ٥ آيات و«حول» بتاعته زي ما هي.

   اللي بيعمله:
     ١) يقسّم شاشة الإعدادات لستة أقسام: المظهر · الصوت · التنبيهات ·
        البيانات · الخصوصية · حول — بترتيب ثابت، وبيحط سطر شرح تحت كل إعداد.
     ٢) إعادة تعيين لكل قسم لوحده.
     ٣) إدارة التخزين: حجم المحفوظات والكاش + مسح الكاش.
     ٤) وضع توفير البيانات (جودة آيات 64 بدل 128).
     ٥) تصدير/استيراد الإعدادات كملف JSON — محلي بالكامل، مفيش أي سيرفر.
     ٦) مشاركة التطبيق · الإبلاغ عن مشكلة (واتساب/إيميل) · تقييم مؤقت.
     ٧) إعادة تعيين التطبيق كله بتأكيد مزدوج.
     ٨) وضع بسيط: الأساسيات بس (البث، المصحف، المواقيت).

   ستايل: مفيش أي ستايل بصري جديد. الكلاسّات كلها موجودة أصلاً
   (.card .shead .stitle .smeta .slead .srow2 .sw .btn .btn.gold .chip
    .secttl .noterow .sx-* من settings-extra.js). الـCSS الوحيد هنا
   قواعد إظهار/إخفاء للوضع البسيط — مفيش ألوان ولا ظلال ولا مسافات.

   أرقام لاتينية في الواجهة كلها. الذهبي مش مستخدم هنا (var(--gold) في
   هوية التيل = #142848).
   ================================================================ */
(function () {
  "use strict";

  var QR = window.QR || {};
  var APP = "quran-radio";
  var K_SIMPLE = "qr_x_simple";
  var K_SAVE = "qr_x_datasave";

  /* ---------------- أدوات ---------------- */
  function $(id) { return document.getElementById(id); }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function mk(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function rd(k, d) {
    try { var v = JSON.parse(localStorage.getItem(k) || "null"); return (v === null || v === undefined) ? d : v; }
    catch (e) { return d; }
  }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function rm(k) { try { localStorage.removeItem(k); } catch (e) { } }
  function rawGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function rawSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function toast(m) { try { if (QR.toast) QR.toast(m); } catch (e) { } }
  function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { } }
  function S() { try { var s = QR.state ? QR.state() : null; return s ? s.S : null; } catch (e) { return null; } }
  function saveApp() { try { if (QR.save) QR.save(); } catch (e) { } }
  function go(name) { try { if (QR.showView) QR.showView(name); } catch (e) { } }
  function isObj(v) { return !!v && typeof v === "object" && Object.prototype.toString.call(v) !== "[object Array]"; }

  function appUrl() {
    var u = location.href.split("#")[0].split("?")[0];
    if (/index\.html$/.test(u)) u = u.replace(/index\.html$/, "");
    if (u.charAt(u.length - 1) !== "/") u += "/";
    return u;
  }
  function appVersion() {
    if (window.QR_VERSION) return String(window.QR_VERSION);
    var ss = document.getElementsByTagName("script");
    for (var i = 0; i < ss.length; i++) {
      var m = String(ss[i].getAttribute("src") || "").match(/app\.js\?v=(\d+)/);
      if (m) return m[1];
    }
    return "—";
  }
  function deviceLine() {
    var ua = navigator.userAgent || "";
    var os = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" :
      /Android/.test(ua) ? "Android" : /Macintosh/.test(ua) ? "Mac" :
        /Windows/.test(ua) ? "Windows" : "جهاز تاني";
    var br = /EdgiOS|Edg\//.test(ua) ? "Edge" : /CriOS|Chrome\//.test(ua) ? "Chrome" :
      /FxiOS|Firefox/.test(ua) ? "Firefox" : /Safari/.test(ua) ? "Safari" : "متصفح";
    var inst = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
    return os + " · " + br + " · " + (window.innerWidth || 0) + "×" + (window.innerHeight || 0) + (inst ? " · مثبّت" : " · في المتصفح");
  }
  function copyText(txt, ok, bad) {
    function done(f) { toast(f ? ok : bad); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { legacy(); });
      return;
    }
    legacy();
    function legacy() {
      try {
        var ta = mk("textarea");
        ta.value = txt;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, txt.length);
        var okc = document.execCommand("copy");
        document.body.removeChild(ta);
        done(!!okc);
      } catch (e) { done(false); }
    }
  }
  function fmtBytes(b) {
    b = Number(b) || 0;
    if (b < 1024) return b + " بايت";
    if (b < 1048576) return (Math.round(b / 1024)) + " كيلو";
    if (b < 1073741824) return (Math.round(b / 104857.6) / 10) + " ميجا";
    return (Math.round(b / 107374182.4) / 10) + " جيجا";
  }

  /* ---------------- CSS: إظهار/إخفاء بس ----------------
     مفيش ألوان ولا ظلال ولا مسافات ولا خطوط. الوضع البسيط بيخفي، وخلاص. */
  function css() {
    if ($("shCss")) return;
    var s = mk("style");
    s.id = "shCss";
    s.textContent = [
      "html.sh-simple .v2-tiles,html.sh-simple .duo,html.sh-simple #homeSearchBtn,",
      "html.sh-simple #contCard,html.sh-simple .hsearch,html.sh-simple #sHomeVerse{display:none!important}",
      "html.sh-simple .nav button[data-view=\"favorites\"]{display:none!important}",
      "html.sh-simple #view-more .morelist button:not([data-view=\"settings\"]){display:none!important}",
      "html.sh-simple #view-more .morelist .secttl{display:none!important}",
      "html.sh-simple #view-settings > .card:not(.sh-simple-card),",
      "html.sh-simple #view-settings > .secttl,html.sh-simple #view-settings > .slead,",
      "html.sh-simple #view-settings > #shNav{display:none!important}"
    ].join("\n");
    document.head.appendChild(s);
  }

  /* ---------------- شيت — بنفس كلاسّات settings-extra.js ---------------- */
  var sheetEl = null;
  function openSheet(title, build) {
    closeSheet();
    var wrap = mk("div", "sx-sheet");
    wrap.id = "shSheet";
    var box = mk("div", "sx-box");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    var head = mk("div", "sx-h");
    head.appendChild(mk("b", null, title));
    var x = mk("button", "sx-x", "✕");
    x.setAttribute("aria-label", "إغلاق");
    x.addEventListener("click", closeSheet);
    head.appendChild(x);
    box.appendChild(head);
    wrap.appendChild(box);
    wrap.addEventListener("click", function (e) { if (e.target === wrap) closeSheet(); });
    document.body.appendChild(wrap);
    sheetEl = wrap;
    requestAnimationFrame(function () { wrap.classList.add("show"); });
    build(box);
    return box;
  }
  function closeSheet() {
    if (!sheetEl) return;
    var el = sheetEl;
    sheetEl = null;
    el.classList.remove("show");
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 140);
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });

  function row2(label, ctrl) {
    var r = mk("div", "srow2");
    r.appendChild(mk("label", null, label));
    r.appendChild(ctrl);
    return r;
  }
  function switchEl(on, onToggle) {
    var b = mk("button", "sw" + (on ? " on" : ""));
    b.type = "button";
    b.setAttribute("role", "switch");
    b.setAttribute("aria-checked", on ? "true" : "false");
    b.appendChild(mk("i"));
    b.addEventListener("click", function () {
      var next = !b.classList.contains("on");
      b.classList.toggle("on", next);
      b.setAttribute("aria-checked", next ? "true" : "false");
      buzz(10);
      onToggle(next);
    });
    return b;
  }
  function card(title, meta) {
    var c = mk("div", "card");
    var h = mk("div", "shead");
    h.appendChild(mk("div", "stitle", title));
    if (meta) h.appendChild(mk("div", "smeta", meta));
    c.appendChild(h);
    return c;
  }
  function desc(text) { return mk("div", "noterow", text); }

  /* ================================================================
     الأقسام
     ================================================================ */
  var SECTIONS = [
    { id: "look", t: "المظهر", d: "المظهر والوضع الليلي والأداء." },
    { id: "sound", t: "الصوت", d: "جودة الصوت وسلوك التشغيل." },
    { id: "notify", t: "التنبيهات", d: "المدينة والمواقيت والتنبيه قبل الأذان." },
    { id: "data", t: "البيانات", d: "المحفوظات والتخزين والنسخة الاحتياطية." },
    { id: "privacy", t: "الخصوصية", d: "ما يُحفظ وأين، ومن يصل إليه." },
    { id: "about", t: "حول", d: "النسخة والمشاركة والإبلاغ." }
  ];
  /* ترتيب أولوية المطابقة — أول قسم يطابق عنوان الكارت بياخده */
  var RULES = [
    { sec: "look", m: ["وضع بسيط", "المظهر", "الوضع الليلي", "سمات إضافية", "خط المصحف",
                       "خلفية زخرفية", "البطارية والأداء"] },
    { sec: "sound", m: ["توفير البيانات", "صوت التقليب"] },
    { sec: "notify", m: ["المدينة وطريقة الحساب", "تنبيه قبل الأذان", "إشعارات من برّه"] },
    { sec: "data", m: ["إحصائيات القراءة", "القراءة", "التخزين", "نسخة احتياطية",
                       "علاماتي", "ملاحظاتي", "وضع الحفظ", "مسح البيانات", "البيانات"] },
    { sec: "privacy", m: ["أين بياناتك", "قفل التطبيق", "وضع الخصوصية"] },
    { sec: "about", m: ["حول ومشاركة", "النص القرآني", "الاختصارات", "الآيفون"] }
  ];
  /* كروت المستوى الأول — بعض الإضافات بتحط كروتها جوه div عادي */
  function topCards(view) {
    return all(".card", view).filter(function (c) {
      var p = c.parentNode;
      return !(p && p.closest && p.closest(".card"));
    });
  }
  function cardTitle(c) {
    var t = c.querySelector(".shead .stitle");
    if (t) return (t.textContent || "").trim();
    var t2 = c.querySelector(".stitle");
    return t2 ? (t2.textContent || "").trim() : (c.textContent || "").trim().slice(0, 40);
  }
  function secOf(c) {
    var own = c.getAttribute("data-sh-sec");
    if (own) return own;
    var t = cardTitle(c);
    for (var i = 0; i < RULES.length; i++) {
      for (var j = 0; j < RULES[i].m.length; j++) {
        if (t.indexOf(RULES[i].m[j]) === 0) return RULES[i].sec;
      }
    }
    return "data";
  }

  /* ================================================================
     كروت جديدة
     ================================================================ */
  var SIMPLE = !!rd(K_SIMPLE, false);
  var SAVER = !!rd(K_SAVE, false);

  function applySimple() {
    document.documentElement.classList.toggle("sh-simple", !!SIMPLE);
  }

  /* --- وضع بسيط --- */
  function buildSimpleCard() {
    var c = card("وضع بسيط");
    c.classList.add("sh-simple-card");
    c.setAttribute("data-sh-sec", "look");
    var badge = mk("span", "sx-chipst", SIMPLE ? "مفعّل" : "مقفول");
    var sw = switchEl(SIMPLE, function (on) {
      SIMPLE = on;
      wr(K_SIMPLE, on);
      applySimple();
      badge.textContent = on ? "مفعّل" : "مقفول";
      toast(on ? "تم تفعيل الوضع البسيط — الأساسيات فقط" : "تم إغلاق الوضع البسيط");
    });
    var lb = mk("label", null, "الأساسيات بس");
    lb.appendChild(badge);
    var r = mk("div", "srow2");
    r.appendChild(lb);
    r.appendChild(sw);
    c.appendChild(r);
    c.appendChild(desc("يخفي المفضلة والبحث والقصص والأذكار والقبلة والإعدادات المتقدمة. ويترك: مواقيت الصلاة، والبث، والمصحف."));
    return c;
  }

  /* --- توفير البيانات --- */
  var SAVER_EDITIONS = ["ar.alafasy", "ar.husary", "ar.mahermuaiqly", "ar.abdulbasitmurattal",
    "ar.abdurrahmaansudais", "ar.shaatree", "ar.saoodshuraym", "ar.hudhaify", "ar.ahmedajamy", "ar.hanirifai"];
  var patched = false;
  function rewriteAudio(u) {
    if (!SAVER || typeof u !== "string") return u;
    var m = u.match(/^https?:\/\/cdn\.islamic\.network\/quran\/audio\/128\/(ar\.[a-z]+)\//);
    if (!m) return u;
    if (SAVER_EDITIONS.indexOf(m[1]) < 0) return u;
    return u.replace("/audio/128/", "/audio/64/");
  }
  function patchMedia() {
    if (patched || !window.HTMLMediaElement) return;
    var proto = HTMLMediaElement.prototype;
    var d = Object.getOwnPropertyDescriptor(proto, "src");
    if (d && d.set && d.configurable) {
      Object.defineProperty(proto, "src", {
        configurable: true,
        enumerable: d.enumerable,
        get: function () { return d.get.call(this); },
        set: function (v) { return d.set.call(this, rewriteAudio(v)); }
      });
    }
    var setAttr = proto.setAttribute;
    if (setAttr) {
      proto.setAttribute = function (name, value) {
        if (String(name).toLowerCase() === "src") value = rewriteAudio(String(value));
        return setAttr.call(this, name, value);
      };
    }
    /* لو نسخة 64 مش موجودة لقارئ معيّن: نرجع لـ128 تاني بدل ما الصوت يقطع */
    document.addEventListener("error", function (e) {
      var el = e.target;
      if (!el || !el.currentSrc && !el.src) return;
      if (!SAVER) return;
      var src = String(el.currentSrc || el.src || "");
      if (src.indexOf("/quran/audio/64/") < 0) return;
      var back = src.replace("/audio/64/", "/audio/128/");
      if (back === src) return;
      var t = 0;
      try { t = el.currentTime || 0; } catch (err) { }
      try {
        el.setAttribute("data-sh-retry", "1");
        el.src = back;
        el.load();
        if (t > 0) el.addEventListener("loadedmetadata", function () { try { el.currentTime = t; } catch (err) { } }, { once: true });
      } catch (err) { }
    }, true);
    patched = true;
  }
  function applySaver() {
    document.documentElement.classList.toggle("sh-datasave", !!SAVER);
    if (SAVER) patchMedia();
  }
  function buildSaverCard() {
    var c = card("توفير البيانات");
    c.setAttribute("data-sh-sec", "sound");
    var badge = mk("span", "sx-chipst", SAVER ? "مفعّل" : "مُعطَّل");
    var sw = switchEl(SAVER, function (on) {
      SAVER = on;
      wr(K_SAVE, on);
      applySaver();
      badge.textContent = on ? "مفعّل" : "مُعطَّل";
      toast(on ? "تم تفعيل توفير البيانات — جودة الآيات 64" : "تم إيقاف توفير البيانات — جودة الآيات 128");
    });
    var lb = mk("label", null, "جودة أقل للصوت");
    lb.appendChild(badge);
    var r = mk("div", "srow2");
    r.appendChild(lb);
    r.appendChild(sw);
    c.appendChild(r);
    c.appendChild(desc("تلاوة الآيات تعمل بجودة 64 كيلوبت بدل 128 — نصف استهلاك الإنترنت تقريبًا. أما الإذاعات المباشرة فتبقى كما هي."));
    return c;
  }

  /* --- التخزين --- */
  function lsSize() {
    var n = 0, ch = 0;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        n++;
        ch += (k || "").length + (localStorage.getItem(k) || "").length;
      }
    } catch (e) { }
    return { keys: n, bytes: ch * 2 };
  }
  function cacheSize() {
    if (!window.caches || !caches.keys) return Promise.resolve({ names: 0, bytes: 0 });
    return caches.keys().then(function (ks) {
      return Promise.all(ks.map(function (k) {
        return caches.open(k).then(function (c) {
          return c.keys().then(function (reqs) {
            return Promise.all(reqs.slice(0, 400).map(function (r) {
              return c.match(r).then(function (res) {
                if (!res) return 0;
                var cl = res.headers.get("content-length");
                if (cl) return Number(cl) || 0;
                return res.clone().blob().then(function (b) { return b.size; }).catch(function () { return 0; });
              });
            })).then(function (arr) { return arr.reduce(function (a, b) { return a + b; }, 0); });
          });
        }).catch(function () { return 0; });
      })).then(function (sizes) {
        return { names: ks.length, bytes: sizes.reduce(function (a, b) { return a + b; }, 0) };
      });
    }).catch(function () { return { names: 0, bytes: 0 }; });
  }
  function buildStorageCard() {
    var c = card("التخزين", "جارٍ الحساب…");
    c.setAttribute("data-sh-sec", "data");
    c.id = "shStorageCard";
    var host = mk("div");
    host.id = "shStorageRows";
    c.appendChild(host);
    var btn = mk("button", "btn", "مسح الكاش (الملفات المحفوظة)");
    btn.addEventListener("click", clearCache);
    c.appendChild(btn);
    c.appendChild(desc("الكاش هو نسخة التطبيق المحفوظة للعمل بدون إنترنت. مسحه لا يمسح إعداداتك ولا المفضلة، لكن التطبيق يحتاج اتصالًا في أول مرة بعد المسح."));
    return c;
  }
  function renderStorage() {
    var host = $("shStorageRows");
    var cardEl = $("shStorageCard");
    if (!host || !cardEl) return;
    var ls = lsSize();
    host.innerHTML = "";
    var r1 = mk("div", "srow2");
    r1.appendChild(mk("label", null, "إعداداتك وبياناتك"));
    var b1 = mk("b", null, fmtBytes(ls.bytes) + " · " + ls.keys + " مفتاح");
    r1.appendChild(b1);
    host.appendChild(r1);
    var r2 = mk("div", "srow2");
    r2.appendChild(mk("label", null, "ملفات التطبيق (الكاش)"));
    var b2 = mk("b", null, "…");
    r2.appendChild(b2);
    host.appendChild(r2);
    var r3 = mk("div", "srow2");
    r3.appendChild(mk("label", null, "المتاح على الجهاز"));
    var b3 = mk("b", null, "…");
    r3.appendChild(b3);
    host.appendChild(r3);
    cacheSize().then(function (cs) {
      b2.textContent = fmtBytes(cs.bytes) + (cs.names ? " · " + cs.names + " مخزن" : "");
      var m = cardEl.querySelector(".smeta");
      if (m) m.textContent = fmtBytes(ls.bytes + cs.bytes) + " إجمالي";
    });
    if (navigator.storage && navigator.storage.estimate) {
      navigator.storage.estimate().then(function (e) {
        b3.textContent = fmtBytes(e.quota || 0);
      }).catch(function () { b3.textContent = "—"; });
    } else { b3.textContent = "—"; }
  }
  function clearCache() {
    openSheet("مسح الكاش", function (box) {
      box.appendChild(mk("div", "sx-p", "ستُزال نسخة التطبيق المحفوظة للعمل بدون إنترنت. إعداداتك والمفضلة وآخر موضع لن تُمس."));
      box.appendChild(mk("div", "sx-p", "بعد المسح، تحتاج أول فتحة للتطبيق اتصالًا لتحميل الملفات من جديد."));
      var row = mk("div", "sx-row");
      var no = mk("button", "btn", "إلغاء");
      no.addEventListener("click", closeSheet);
      var yes = mk("button", "btn gold", "امسح الكاش");
      yes.addEventListener("click", function () {
        closeSheet();
        if (!window.caches || !caches.keys) { toast("هذا المتصفح لا يحفظ تخزينًا مؤقتًا"); return; }
        caches.keys().then(function (ks) {
          return Promise.all(ks.map(function (k) { return caches.delete(k); }));
        }).then(function () {
          toast("تم مسح التخزين المؤقت");
          renderStorage();
        }).catch(function () { toast("تعذّر مسح الكاش"); });
      });
      row.appendChild(no); row.appendChild(yes);
      box.appendChild(row);
    });
  }

  /* --- نسخة احتياطية: تصدير/استيراد --- */
  var EXPORT_PREFIX = ["qr_", "vf_"];
  var SKIP_KEYS = ["qr_reloaded"];

  function backupKeys() {
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || SKIP_KEYS.indexOf(k) > -1) continue;
        var ok = false;
        for (var j = 0; j < EXPORT_PREFIX.length; j++) if (k.indexOf(EXPORT_PREFIX[j]) === 0) ok = true;
        if (ok) out.push(k);
      }
    } catch (e) { }
    return out.sort();
  }
  function buildExport() {
    var keys = backupKeys(), data = {};
    keys.forEach(function (k) { data[k] = rawGet(k); });
    var S = parseMaybe(rawGet("qr_v2")) || (window.QR && QR.state ? QR.state().S : null);
    return {
      app: APP,
      kind: "settings-backup",
      v: 1,
      at: new Date().toISOString(),
      exportedAt: new Date().toISOString(),
      build: appVersion(),
      device: deviceLine(),
      count: keys.length,
      data: S || {},              /* نفس شكل نسخة vf.js — أي ملف من التطبيق يفتح هنا */
      keys: data                  /* كل المفاتيح المحفوظة على الجهاز */
    };
  }
  function exportJson() { return JSON.stringify(buildExport(), null, 2); }
  function fileName() {
    var d = new Date();
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return "quran-settings-" + d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + ".json";
  }
  function downloadText(txt, name) {
    try {
      var blob = new Blob([txt], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        try { document.body.removeChild(a); URL.revokeObjectURL(url); } catch (e) { }
      }, 1500);
      return true;
    } catch (e) { return false; }
  }
  function mergeDeep(a, b) {
    if (!isObj(a) || !isObj(b)) return b;
    var out = {}, k;
    for (k in a) if (Object.prototype.hasOwnProperty.call(a, k)) out[k] = a[k];
    for (k in b) {
      if (!Object.prototype.hasOwnProperty.call(b, k)) continue;
      out[k] = (isObj(out[k]) && isObj(b[k])) ? mergeDeep(out[k], b[k]) : b[k];
    }
    return out;
  }
  function parseMaybe(raw) {
    if (raw == null) return null;
    try { return JSON.parse(raw); } catch (e) { return undefined; }
  }
  function checkBackup(obj) {
    if (!obj || !isObj(obj)) return { ok: false, why: "الملف ليس JSON صالحًا" };
    var hasData = isObj(obj.data), hasKeys = isObj(obj.keys);
    if (!hasData && !hasKeys) return { ok: false, why: "الملف ليس نسخة احتياطية من التطبيق" };
    if (obj.app && obj.app !== APP) return { ok: false, why: "الملف يخص تطبيقًا آخر" };
    var d = hasData ? obj.data : {};
    var days = 0, pages = 0, k;
    if (isObj(d.stats) && isObj(d.stats.days)) {
      for (k in d.stats.days) {
        days++;
        pages += (((d.stats.days[k] || {}).pages) || []).length;
      }
    }
    return {
      ok: true, hasData: hasData, hasKeys: hasKeys,
      count: hasKeys ? Object.keys(obj.keys).length : 0,
      at: obj.at || obj.exportedAt || "", build: obj.build || "",
      days: days, pages: pages,
      favs: (d.favs || []).length,
      pos: (d.quran && (d.quran.page || d.quran.surah)) ? (d.quran.page ? ("صفحة " + d.quran.page) : ("سورة " + d.quran.surah)) : "غير محدد"
    };
  }
  function applyBackup(obj) {
    var info = checkBackup(obj);
    if (!info.ok) return { ok: false, why: info.why };
    var data = obj.keys;
    var wrote = 0, merged = 0;
    /* ١) الحالة الأساسية: دمج مش استبدال — أي إعداد مش في الملف بيفضل زي ما هو */
    if (isObj(obj.data)) {
      var curS = parseMaybe(rawGet("qr_v2"));
      var nextS = isObj(curS) ? mergeDeep(curS, obj.data) : obj.data;
      rawSet("qr_v2", JSON.stringify(nextS));
      wrote++; merged++;
    }
    if (!isObj(data)) return { ok: true, wrote: wrote, merged: merged };
    Object.keys(data).forEach(function (k) {
      if (SKIP_KEYS.indexOf(k) > -1) return;
      var okPrefix = false;
      for (var j = 0; j < EXPORT_PREFIX.length; j++) if (k.indexOf(EXPORT_PREFIX[j]) === 0) okPrefix = true;
      if (!okPrefix) return;
      var incomingRaw = data[k];
      if (incomingRaw == null) return;
      var incoming = parseMaybe(incomingRaw);
      var cur = parseMaybe(rawGet(k));
      if (incoming !== undefined && isObj(cur) && isObj(incoming)) {
        rawSet(k, JSON.stringify(mergeDeep(cur, incoming)));
        merged++;
      } else {
        rawSet(k, String(incomingRaw));
      }
      wrote++;
    });
    return { ok: wrote > 0, wrote: wrote, merged: merged, why: wrote ? "" : "الملف لا يحتوي أي مفتاح يخص التطبيق" };
  }
  function readFile(file, cb) {
    var fr = new FileReader();
    fr.onload = function () {
      var obj = null;
      try { obj = JSON.parse(String(fr.result || "")); } catch (e) { obj = null; }
      cb(obj);
    };
    fr.onerror = function () { cb(null); };
    fr.readAsText(file);
  }
  function exportSheet() {
    var txt = exportJson();
    var info = buildExport();
    openSheet("تصدير الإعدادات", function (box) {
      box.appendChild(mk("div", "sx-p", "الملف يحتوي على كل ما هو محفوظ على الجهاز: الإعدادات، والمفضلة، وإحصائيات القراءة، وآخر موضع، والمسبحة، ووضع الأطفال، وأي إعداد من الإضافات."));
      var pre = mk("div", "sx-pre", "المفاتيح: " + info.count + "\nالنسخة: " + info.build + "\nالحجم: " + fmtBytes(txt.length * 2));
      box.appendChild(pre);
      box.appendChild(mk("div", "sx-p", "يُحفظ الملف على جهازك فقط. ولا تُرسل أي بيانات إلى أي خادم."));
      var row = mk("div", "sx-row");
      var copy = mk("button", "btn", "نسخ JSON");
      copy.addEventListener("click", function () { copyText(txt, "تم نسخ الملف", "تعذّر النسخ — جرّب التنزيل"); });
      var dl = mk("button", "btn gold", "تنزيل الملف");
      dl.addEventListener("click", function () {
        if (downloadText(txt, fileName())) toast("تم تنزيل الملف");
        else { copyText(txt, "تم النسخ بدلًا من التنزيل", "تعذّر تنزيل الملف"); }
      });
      row.appendChild(copy); row.appendChild(dl);
      box.appendChild(row);
    });
  }
  function importSheet() {
    openSheet("استيراد الإعدادات", function (box) {
      box.appendChild(mk("div", "sx-p", "اختر ملف النسخة الاحتياطية الذي صدّرته من التطبيق. وما ليس موجودًا في الملف سيبقى كما هو — فالاستيراد لا يدمّر إعداداتك الحالية."));
      var inp = mk("input", "sx-in");
      inp.type = "file";
      inp.accept = ".json,application/json";
      box.appendChild(inp);
      var pre = mk("div", "sx-pre", "لا يوجد ملف بعد");
      box.appendChild(pre);
      var row = mk("div", "sx-row");
      var cancel = mk("button", "btn", "إلغاء");
      cancel.addEventListener("click", closeSheet);
      var ok = mk("button", "btn gold", "استورد");
      ok.disabled = true;
      var picked = null;
      inp.addEventListener("change", function () {
        picked = inp.files && inp.files[0] ? inp.files[0] : null;
        if (!picked) { pre.textContent = "لا يوجد ملف بعد"; ok.disabled = true; return; }
        readFile(picked, function (obj) {
          var info = checkBackup(obj);
          if (!info.ok) {
            pre.textContent = info.why;
            picked = null; ok.disabled = true;
            return;
          }
          pre.textContent = "الملف: " + picked.name +
            "\nالمفاتيح: " + (info.count || "—") +
            "\nاتصدّر: " + (info.at ? String(info.at).slice(0, 10) : "—") +
            "\nالنسخة: " + (info.build || "—") +
            "\nإحصائيات: " + info.days + " يوم · " + info.pages + " صفحة" +
            "\nالمفضلة: " + info.favs +
            "\nآخر موضع: " + info.pos +
            "\n\nما ليس موجودًا في الملف سيبقى كما هو.";
          ok.disabled = false;
        });
      });
      ok.addEventListener("click", function () {
        if (!picked) return;
        readFile(picked, function (obj) {
          var res = applyBackup(obj);
          if (!res.ok) { toast(res.why || "الملف غير صالح"); return; }
          closeSheet();
          toast(" تم استيراد " + res.wrote + " مفتاح — سيعيد التطبيق التحديث");
          setTimeout(function () { location.reload(); }, 900);
        });
      });
      row.appendChild(cancel); row.appendChild(ok);
      box.appendChild(row);
      box.appendChild(mk("div", "sx-p", "بعد الاستيراد يعيد التطبيق تحميل نفسه لتظهر الإعدادات الجديدة."));
    });
  }
  /* --- النسخة الاحتياطية: بنستخدم كارت vf.js الموجود (#vfBackupCard) ---
     مفيش كارت تاني — التصدير والاستيراد هنا بيدعموا كل مفاتيح الجهاز
     وبيعملوا دمج مش استبدال. */
  function hookBackup() {
    var view = $("view-settings");
    if (!view || view.__shBk) return;
    view.__shBk = true;
    view.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target : null;
      if (!t) return;
      if (t.closest("#vfExp")) {
        e.preventDefault(); e.stopPropagation();
        exportSheet();
      } else if (t.closest("#vfImp")) {
        e.preventDefault(); e.stopPropagation();
        importSheet();
      }
    }, true);
  }

  /* --- إعادة تعيين قسم قسم --- */
  var RESETS = {
    look: {
      name: "المظهر",
      what: "المظهر، الوضع الليلي، حجم خط المصحف، توفير الطاقة، والوضع البسيط",
      run: function (S) {
        S.theme = "teal"; S.dark = "auto";
        if (S.quran) S.quran.fontSize = 21;
        rm("qr_tech_lite"); rm(K_SIMPLE);
      }
    },
    sound: {
      name: "الصوت",
      what: "مستوى الصوت، سرعة التلاوة، صوت التقليب، وتوفير البيانات",
      run: function (S) {
        S.vol = 80; S.rate = 1; S.flipSound = true;
        rm(K_SAVE);
      }
    },
    notify: {
      name: "التنبيهات",
      what: "المدينة، طريقة الحساب، وقت التنبيه، والتنبيهات المفعّلة",
      run: function (S) {
        S.settings = { city: "benisuef", method: 5, minutesBefore: 10, notify: { Fajr: true, Dhuhr: true, Asr: false, Maghrib: true, Isha: false } };
        rm("qr_x_prayer_ann"); rm("qr_x_ev_ann"); rm("qr_x_timings");
        var del = [];
        try {
          for (var i = 0; i < localStorage.length; i++) {
            var k = localStorage.key(i);
            if (k && k.indexOf("qr_prayer_") === 0) del.push(k);
          }
        } catch (e) { }
        del.forEach(rm);
      }
    },
    data: {
      name: "البيانات",
      what: "المفضلة، إحصائيات القراءة، آخر موضع، المسبحة، الملاحظات، والأذكار المحفوظة",
      run: function (S) {
        S.favs = [];
        S.stats = { days: {} };
        S.wird = { days: {}, target: 20 };
        S.adhkar = {}; S.notified = {}; S.last = {};
        if (S.quran) { S.quran.surah = 1; S.quran.ayah = 0; }
        ["qr_resume_v1", "qr_x_tasbih", "qr_x_last5", "qr_f_marks", "qr_f_notes", "qr_f_memo",
          "qr_f_quarters", "qr_f_prefs", "qr_s_chal", "qr_s_verse", "qr_badges", "qr_axq_v1", "qr_axcmp_v1",
          "qr_axrate_v1", "qr_axsleep_v1"].forEach(rm);
      }
    }
  };
  function resetSection(id) {
    var r = RESETS[id];
    if (!r) return;
    openSheet("إعادة تعيين " + r.name, function (box) {
      box.appendChild(mk("div", "sx-p", "سيعود إلى حالته الأصلية: " + r.what + "."));
      box.appendChild(mk("div", "sx-p", "لن تتأثر بقية الأقسام."));
      var row = mk("div", "sx-row");
      var no = mk("button", "btn", "إلغاء");
      no.addEventListener("click", closeSheet);
      var yes = mk("button", "btn sx-warn", "إعادة تعيين");
      yes.addEventListener("click", function () {
        /* لازم نلمس حالة التطبيق الحيّة (مش نسخة مقروءة من التخزين)،
           عشان save() بتكتب الحالة اللي في الذاكرة */
        var live = null;
        try { live = window.QR && QR.state ? QR.state().S : null; } catch (e) { live = null; }
        var target = live || parseMaybe(rawGet("qr_v2"));
        if (!target) { toast("تعذّر الوصول إلى الإعدادات"); return; }
        r.run(target);
        if (live) saveApp(); else rawSet("qr_v2", JSON.stringify(target));
        closeSheet();
        toast(" تمت إعادة تعيين " + r.name + " — سيعيد التطبيق التحديث");
        setTimeout(function () { location.reload(); }, 900);
      });
      row.appendChild(no); row.appendChild(yes);
      box.appendChild(row);
    });
  }
  function buildResetCard(id) {
    var r = RESETS[id];
    var c = card("إعادة تعيين " + r.name, "هذا القسم فقط");
    c.setAttribute("data-sh-sec", id);
    c.setAttribute("data-sh-reset", id);
    var b = mk("button", "btn", "إعادة تعيين " + r.name);
    b.addEventListener("click", function () { resetSection(id); });
    c.appendChild(b);
    c.appendChild(desc(" يُعيد " + r.what + " للحالة الأصلية. لن تتأثر بقية الأقسام."));
    return c;
  }

  /* --- صوت التقليب (الزر بتاع app.js بيتنقل هنا) --- */
  /* v189: كارت «صوت التقليب» اتشال (التقليب بقى بدون صوت) */

  /* --- الخصوصية --- */
  function buildPrivacyCard() {
    var c = card("أين بياناتك", "على جهازك فقط");
    c.setAttribute("data-sh-sec", "privacy");
    var rows = [
      ["محفوظ على الجهاز", "الإعدادات، والمفضلة، وإحصائيات القراءة، وآخر موضع، والمسبحة. كل ذلك في تخزين المتصفح — لا حساب ولا خادم للتطبيق."],
      ["لا نجمعها", "لا تتبّع، ولا إعلانات، ولا تحليلات، ولا رفع لأي بيانات."],
      ["بيطلع من الجهاز", "طلبات الصوت للمصدر (mp3quran و islamic.network) وطلبات المواقيت (aladhan.com). وهذه ترى عنوان الـIP كأي موقع تفتحه."],
      ["النسخة الاحتياطية", "الملف الذي تصدّره يُحفظ على جهازك. ولا يُرفع منه شيء."]
    ];
    rows.forEach(function (r) {
      var d = mk("div", "srow2");
      var box = mk("div");
      var lb = mk("label", null, r[0]);
      lb.style.display = "block";
      box.appendChild(lb);
      var sp = mk("div", "noterow", r[1]);
      sp.style.marginTop = "4px";
      box.appendChild(sp);
      d.appendChild(box);
      c.appendChild(d);
    });
    return c;
  }

  /* --- الإبلاغ عن مشكلة ---
     الشيت نفسه في settings-extra.js (SX.report) — نسخة واحدة بس للتطبيق كله.
     الملف ده بيفتحها من كارت «حول» عشان مفيش نسختين لنفس الزرار. */
  function reportOpen() {
    if (window.SX && SX.report) { SX.report(); return; }
    toast("الإبلاغ غير متاح الآن — جرّبه من «المزيد»");
  }

  /* --- مشاركة وتقييم --- */
  function shareApp() {
    var data = {
      title: "إذاعة القرآن الكريم",
      text: "إذاعة القرآن الكريم — بث مباشر، مصحف بالصوت، أذكار، قبلة، ومواقيت الصلاة. يعمل دون حساب.",
      url: appUrl()
    };
    if (window.SX && SX.share) { SX.share(); return; }
    if (navigator.share) { navigator.share(data).catch(function () { }); return; }
    copyText(data.url, "تم نسخ رابط التطبيق", "تعذّرت المشاركة من هذا المتصفح");
  }
  function rateSheet() {
    openSheet("تقييم التطبيق — مؤقت", function (box) {
      box.appendChild(mk("div", "sx-p", "التطبيق ليس على App Store ولا Google Play بعد، فلا يوجد رابط تقييم رسمي الآن."));
      box.appendChild(mk("div", "sx-p", "إلى أن ينزل، يُرسل التقييم كرسالة فيها رابط التطبيق. وأول ما ينزل يتغيّر الزر إلى رابط المتجر الرسمي."));
      var row = mk("div", "sx-row");
      var close = mk("button", "btn", "إغلاق");
      close.addEventListener("click", closeSheet);
      var send = mk("button", "btn gold", "أرسل تقييمك");
      send.addEventListener("click", function () {
        var data = {
          title: "إذاعة القرآن الكريم",
          text: "أستمع إلى القرآن على هذا التطبيق كل يوم: إذاعة مباشرة ومصحف وأذكار ومواقيت. جرّبه وأخبرني برأيك.",
          url: appUrl()
        };
        if (navigator.share) { navigator.share(data).catch(function () { }); closeSheet(); return; }
        copyText(data.text + "\n" + data.url, "تم نسخ نص التقييم", "تعذّر النسخ");
        closeSheet();
      });
      row.appendChild(close); row.appendChild(send);
      box.appendChild(row);
    });
  }
  function buildAboutCard() {
    var c = card("حول ومشاركة", "v" + appVersion());
    c.setAttribute("data-sh-sec", "about");
    var r2 = mk("div", "srow2");
    r2.appendChild(mk("label", null, "رابط المتجر"));
    var badge = mk("b", null, "مؤقت — لم يُنشر بعد");
    badge.style.fontWeight = "400";
    r2.appendChild(badge);
    c.appendChild(r2);
    var sh = mk("button", "btn gold", "مشاركة التطبيق");
    sh.addEventListener("click", shareApp);
    c.appendChild(sh);
    var rt = mk("button", "btn", "تقييم التطبيق (مؤقت)");
    rt.addEventListener("click", rateSheet);
    c.appendChild(rt);
    var rp = mk("button", "btn", "الإبلاغ عن مشكلة");
    rp.addEventListener("click", reportOpen);
    c.appendChild(rp);
    var ab = mk("button", "btn", "حول التطبيق والتراخيص");
    ab.addEventListener("click", function () { go("about"); });
    c.appendChild(ab);
    c.appendChild(desc("التقييم مؤقت حتى ينزل التطبيق على متجر. والمشاركة ترسل رابط التطبيق كما هو."));
    return c;
  }

  /* --- إعادة تعيين التطبيق كله — تأكيد مزدوج --- */
  var WIPE_WORD = "مسح";
  function wipeAll() {
    try { localStorage.clear(); } catch (e) { }
    try { sessionStorage.clear(); } catch (e) { }
    var jobs = [];
    if (window.caches && caches.keys) {
      jobs.push(caches.keys().then(function (ks) {
        return Promise.all(ks.map(function (k) { return caches.delete(k); }));
      }).catch(function () { }));
    }
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
      jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
        return Promise.all(rs.map(function (r) { return r.unregister(); }));
      }).catch(function () { }));
    }
    Promise.all(jobs).then(function () { location.reload(); }, function () { location.reload(); });
  }
  function fullResetSheet() {
    openSheet("إعادة تعيين التطبيق", function (box) {
      box.appendChild(mk("div", "sx-p", "الخطوة 1 من 2 — سيُحذف كل شيء:"));
      box.appendChild(mk("div", "sx-pre",
        "• المظهر والوضع الليلي والوضع البسيط\n" +
        "• المدينة وطريقة الحساب والتنبيهات\n" +
        "• المفضلة وإحصائيات القراءة وآخر موضع\n" +
        "• المسبحة وآخر 5 آيات والملاحظات\n" +
        "• وضع الأطفال والرقم السري\n" +
        "• التخزين المؤقت والنسخة المحفوظة"));
      var r1 = mk("div", "sx-row");
      var no = mk("button", "btn", "إلغاء");
      no.addEventListener("click", closeSheet);
      var next = mk("button", "btn sx-warn", "متابعة");
      r1.appendChild(no); r1.appendChild(next);
      box.appendChild(r1);

      var step2 = mk("div");
      step2.style.display = "none";
      box.appendChild(step2);
      next.addEventListener("click", function () {
        step2.style.display = "";
        box.appendChild(mk("div", "sx-p", "الخطوة 2 من 2 — للتأكيد اكتب كلمة «" + WIPE_WORD + "» في الخانة. لا يمكن استرجاع ما مُسح."));
        var inp = mk("input", "sx-in");
        inp.setAttribute("placeholder", WIPE_WORD);
        inp.setAttribute("autocomplete", "off");
        step2.appendChild(inp);
        var r2 = mk("div", "sx-row");
        var cancel2 = mk("button", "btn", "إلغاء");
        cancel2.addEventListener("click", closeSheet);
        var yes = mk("button", "btn sx-warn", "امسح كل شيء");
        yes.disabled = true;
        yes.style.opacity = ".55";
        inp.addEventListener("input", function () {
          var ok = inp.value.trim() === WIPE_WORD;
          yes.disabled = !ok;
          yes.style.opacity = ok ? "1" : ".55";
        });
        yes.addEventListener("click", function () {
          if (inp.value.trim() !== WIPE_WORD) { buzz(30); return; }
          closeSheet();
          toast("جارٍ إعادة التعيين…");
          wipeAll();
        });
        r2.appendChild(cancel2); r2.appendChild(yes);
        step2.appendChild(r2);
        inp.focus();
      });
    });
  }

  /* ================================================================
     الترتيب
     ================================================================ */
  function navChips() {
    var wrap = mk("div", "sx-chips");
    wrap.id = "shNav";
    /* ٣ + ٣: تخطيط بس — المسافات من .sx-chips زي ما هي */
    wrap.style.display = "grid";
    wrap.style.gridTemplateColumns = "repeat(3,1fr)";
    SECTIONS.forEach(function (s) {
      var b = mk("button", "chip", s.t);
      b.type = "button";
      b.addEventListener("click", function () {
        var t = document.getElementById("shSec-" + s.id);
        if (t && t.scrollIntoView) t.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      wrap.appendChild(b);
    });
    return wrap;
  }
  var calls = 0, writes = 0;
  function organize() {
    calls++;
    var view = $("view-settings");
    if (!view) return;
    var cards = topCards(view);
    if (!cards.length) return;

    /* كروت جديدة بتتبني مرة واحدة */
    var navEl = $("shNav");
    if (!navEl) {
      navEl = navChips();
      var firstCard = view.querySelector(".card");
      if (firstCard) view.insertBefore(navEl, firstCard); else view.insertBefore(navEl, view.firstChild);
    }
    var mine = {
      simple: $("shSimpleCard"),
      saver: $("shSaverCard"),
      flip: $("shFlipCard"),
      storage: $("shStorageCard"),
      privacy: $("shPrivacyCard"),
      about: $("shAboutCard")
    };
    if (!mine.simple) { mine.simple = buildSimpleCard(); mine.simple.id = "shSimpleCard"; }
    if (!mine.saver) { mine.saver = buildSaverCard(); mine.saver.id = "shSaverCard"; }
    if (!mine.storage) { mine.storage = buildStorageCard(); }
    if (!mine.privacy) { mine.privacy = buildPrivacyCard(); mine.privacy.id = "shPrivacyCard"; }
    if (!mine.about) { mine.about = buildAboutCard(); mine.about.id = "shAboutCard"; }

    /* كل كارت بيتحط في قسمه */
    var buckets = {};
    SECTIONS.forEach(function (s) { buckets[s.id] = []; });

    cards.forEach(function (c) {
      if (c.getAttribute("data-sh-reset")) return;             /* كروت إعادة التعيين بتتبني تحت */
      if (c.id === "shSimpleCard" || c.id === "shSaverCard" || c.id === "shFlipCard" ||
        c.id === "shStorageCard" || c.id === "shPrivacyCard" || c.id === "shAboutCard") return;
      buckets[secOf(c)].push(c);
    });

    /* ترتيب مقصود جوه كل قسم */
    function pull(list, titleStart) {
      for (var i = 0; i < list.length; i++) {
        if (cardTitle(list[i]).indexOf(titleStart) === 0) return list.splice(i, 1)[0];
      }
      return null;
    }
    var look = [mine.simple, pull(buckets.look, "المظهر"), pull(buckets.look, "الوضع الليلي"), pull(buckets.look, "البطارية والأداء")]
      .filter(Boolean).concat(buckets.look);
    var sound = [mine.saver].filter(Boolean).concat(buckets.sound);
    var notify = [pull(buckets.notify, "المدينة وطريقة الحساب"), pull(buckets.notify, "تنبيه قبل الأذان"), pull(buckets.notify, "إشعارات من برّه")]
      .filter(Boolean).concat(buckets.notify);
    var data = [pull(buckets.data, "إحصائيات القراءة"), pull(buckets.data, "القراءة"), mine.storage,
      pull(buckets.data, "نسخة احتياطية"), pull(buckets.data, "علاماتي"), pull(buckets.data, "ملاحظاتي"),
      pull(buckets.data, "وضع الحفظ"), pull(buckets.data, "مسح البيانات"), pull(buckets.data, "البيانات")]
      .filter(Boolean).concat(buckets.data);
    var privacy = [mine.privacy, pull(buckets.privacy, "قفل التطبيق"), pull(buckets.privacy, "وضع الخصوصية")]
      .filter(Boolean).concat(buckets.privacy);
    var about = [mine.about, pull(buckets.about, "النص القرآني"), pull(buckets.about, "الاختصارات"), pull(buckets.about, "الآيفون")]
      .filter(Boolean).concat(buckets.about);

    var map = { look: look, sound: sound, notify: notify, data: data, privacy: privacy, about: about };

    /* v189: كارت «صوت التقليب» وزرّه اتشالوا — التقليب بقى بدون أي صوت */

    /* إعادة ترتيب الـDOM — بنحسب الترتيب المطلوب الأول، ولو هو نفسه
       اللي على الشاشة مش بنلمس حاجة (كده مفيش لوب: كل تحريك بيعمل mutation) */
    var seq = [];
    var vhead = view.querySelector(":scope > .viewhead");
    if (vhead) seq.push(vhead);
    if (navEl && navEl.parentNode === view) seq.push(navEl);

    SECTIONS.forEach(function (s) {
      var titleId = "shSec-" + s.id;
      var head = document.getElementById(titleId);
      if (!head) { head = mk("div", "secttl", s.t); head.id = titleId; }
      if (s.id !== "look") head.setAttribute("data-sx-adv", "");
      else head.removeAttribute("data-sx-adv");
      seq.push(head);

      var d = document.getElementById("shSecD-" + s.id);
      if (!d) { d = mk("div", "slead", s.d); d.id = "shSecD-" + s.id; }
      if (s.id !== "look") d.setAttribute("data-sx-adv", "");
      else d.removeAttribute("data-sx-adv");
      seq.push(d);

      map[s.id].forEach(function (c) { if (c) seq.push(c); });

      if (RESETS[s.id]) {
        var rc = document.getElementById("shReset-" + s.id);
        if (!rc) { rc = buildResetCard(s.id); rc.id = "shReset-" + s.id; }
        seq.push(rc);
      }
    });

    var f = view.querySelector("footer");
    if (f) seq.push(f);

    /* نشيل أي div فاضي كان شايل كروت (زي حاوية vf.js) */
    all(":scope > div", view).forEach(function (d) {
      if (d.id || d.className) return;
      if (!d.children.length && !(d.textContent || "").trim()) d.parentNode.removeChild(d);
    });

    var cur = Array.prototype.slice.call(view.children);
    var same = cur.length === seq.length && seq.every(function (el, i) { return cur[i] === el; });
    if (!same) {
      writes++;
      seq.forEach(function (el) { view.appendChild(el); });
    }

    renderStorage();
  }

  /* اعتراض «إعادة تعيين التطبيق» اللي عملها مسار ٢٣: نفس الزر، تأكيد مزدوج */
  function hookFullReset() {
    var view = $("view-settings");
    if (!view || view.__shHooked) return;
    view.__shHooked = true;
    view.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target.closest("#sxResetBtn") : null;
      if (!t) return;
      e.preventDefault();
      e.stopPropagation();
      fullResetSheet();
    }, true);
  }

  /* أي كارت بيتضاف للإعدادات بعد كده (مسار ١، الإضافات) بيتحط في مكانه */
  function watch() {
    var view = $("view-settings");
    if (!view || !window.MutationObserver) return;
    var t = null;
    var mo = new MutationObserver(function () {
      if (t) clearTimeout(t);
      t = setTimeout(function () { organize(); hookFullReset(); hookBackup(); }, 120);
    });
    mo.observe(view, { childList: true });
  }

  function init() {
    css();
    applySimple();
    applySaver();
    organize();
    hookFullReset();
    hookBackup();
    watch();
    setTimeout(function () { organize(); hookFullReset(); hookBackup(); }, 600);
    setTimeout(function () { organize(); hookFullReset(); hookBackup(); }, 1600);
    setTimeout(function () { organize(); hookFullReset(); hookBackup(); }, 3200);
  }

  /* للتجربة والتصوير من برّه */
  window.SH = {
    organize: organize, sections: SECTIONS,
    stats: function () { return { calls: calls, writes: writes }; },
    simple: function () { return SIMPLE; },
    saver: function () { return SAVER; },
    exportJson: exportJson, buildExport: buildExport, applyBackup: applyBackup, checkBackup: checkBackup,
    report: reportOpen, rate: rateSheet, share: shareApp,
    fullReset: fullResetSheet, resetSection: resetSection,
    clearCache: clearCache, renderStorage: renderStorage,
    exportSheet: exportSheet, importSheet: importSheet,
    rewriteAudio: rewriteAudio
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
