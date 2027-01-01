/* بصائر — محرك المصحف b929 — ملف منفصل يُحمَّل أول ما يفتح المستخدم المصحف */
(function(){
window.__mushafEngine=function(__MX){
var API={};
with(__MX){
(function(){
function closeReader(){
try{ stopQuranAudio(); }catch(e){}
document.getElementById("view-quran").classList.remove("reading");

document.documentElement.classList.remove("vf-noscroll");
if(document.body) document.body.classList.remove("vf-noscroll");
var rv = $("readerView"); if(rv) rv.style.display = "none";
var lv = $("surahListView"); if(lv) lv.style.display = "block";

try{ window.scrollTo(0, 0); }catch(e){}
try{ renderResume(); }catch(e){}
}
function openSurah(n, startAyah){

try{
loadPageData(function(){
var pg = pageOfAyah(n, (startAyah && startAyah > 0) ? startAyah : 1);
try{ S.quran.page = pg; save(); }catch(e){}
location.href = "mushaf.html?page=" + pg;
});
return;
}catch(e){}

try{ window.__qOpenAt = Date.now(); }catch(e){}
setTimeout(function(){
try{
var h = $("qtext");
if(!h) return;
if(h.querySelector(".mline") || h.querySelector(".mpimg") || document.getElementById("qrPageImg")) return;
if(Date.now() - (window.__qOpenAt||0) < 1800) return;
h.innerHTML = "<div class=empty>تعذّر رسم الصفحة. أغلق المصحف وافتحه مرة أخرى.</div>";
}catch(e){}
}, 2000);
loadPageData(function(){
var page = pageOfAyah(n, (startAyah && startAyah > 0) ? startAyah : 1);
renderPage(page, (startAyah && startAyah > 0) ? startAyah : 0, n);
});
}
function renderPage(n, markAyah, markSurah){
if(!PAGE_STARTS){ loadPageData(function(){ renderPage(n, markAyah, markSurah); }); return; }

var userMark = markAyah; 
if(!markAyah && markSurah) markAyah = 1;
showView("quran");
$("surahListView").style.display = "none";
$("readerView").style.display = "block";
n = Math.max(1, Math.min(604, Math.round(n)||1));
pageNo = n; S.quran.page = n; save(); markPage(n); statsPage(n);
if(typeof selClear === "function"){ selClear(); playSingle = false; }
markClear(); 
var st = PAGE_STARTS[n-1], nx = PAGE_STARTS[n] || null;
var fromG = gIdx(st[0], st[1]);
var toG = nx ? gIdx(nx[0], nx[1]) - 1 : 6236;
var fromS = st[0], toS = nx ? (nx[1] === 1 ? nx[0]-1 : nx[0]) : 114;
var need = [];
for(var s = fromS; s <= toS; s++) need.push(s);
var host = $("qtext");
if(!host.querySelector(".mpimg")) host.innerHTML = skelPage(); 
Promise.all(need.map(loadSurahAyahs)).then(function(groups){
if(pageNo !== n) return; 
var out = [];
groups.forEach(function(arr){
arr.forEach(function(a){
var g = gIdx(a.surah, a.numberInSurah);
if(g >= fromG && g <= toG) out.push(a);
});
});
curAyahs = out;
var meta = surahMeta(fromS) || {name:"سورة "+fromS, numberOfAyahs:0, revelationType:"Meccan"};
curSurah = {number:fromS, name:meta.name, numberOfAyahs:meta.numberOfAyahs, revelationType:meta.revelationType};
$("readerTitle").textContent = meta.name;

loadQcf(n, function(qd){
if(pageNo !== n) return;
if(qd && qd.lines && qd.lines.length){
paintQcf(qd, n);

if(userMark) markCur((markSurah || fromS) + ":" + userMark);

setTimeout(function(){ if(window.__mfxFixPageno) window.__mfxFixPageno(); }, 250);
setTimeout(function(){ if(window.__mfxFixPageno) window.__mfxFixPageno(); }, 1500);
return;
}

document.getElementById("view-quran").classList.add("reading");
$("readerSub").textContent = "صفحة " + toAr(n);
host.innerHTML = '<div class="empty">صفحة ' + n + ' غير موجودة في نسخة المصحف المحمّلة.<br>'
+ 'تأكد من وجود اتصال بالإنترنت وافتح الصفحة مرة أخرى.</div>';
});
if(markAyah){
var ms = markSurah || fromS;
var i = -1;
for(var k=0;k<out.length;k++) if(out[k].surah === ms && out[k].numberInSurah === markAyah){ i = k; break; }
if(i > -1 && userMark){ highlight(i); } 
if(userMark){ userMarked = true; markCur(ms + ":" + userMark); } 
}
}).catch(function(){
host.innerHTML = '<div class="empty">تعذّر تحميل نص المصحف من نسخة التطبيق.<br>حدّث الصفحة وأعد المحاولة.</div>';
});
}

var GOLD = "#c2ad78";
function rosettePath(lobes, rOut, rIn, cx, cy){
var d = "";
for(var i=0;i<lobes;i++){
var a0=(i/lobes)*2*Math.PI, a1=((i+1)/lobes)*2*Math.PI, am=(a0+a1)/2;
var x0=cx+rIn*Math.cos(a0), y0=cy+rIn*Math.sin(a0);
var x1=cx+rIn*Math.cos(a1), y1=cy+rIn*Math.sin(a1);
var cxx=cx+rOut*Math.cos(am), cyy=cy+rOut*Math.sin(am);
d += (i?"L":"M") + x0.toFixed(2)+" "+y0.toFixed(2) + "Q" + cxx.toFixed(2)+" "+cyy.toFixed(2)+" "+x1.toFixed(2)+" "+y1.toFixed(2);
}
return d + "Z";
}
function starPath(points, rOut, rIn, cx, cy, rot){
var d="";
for(var i=0;i<points*2;i++){
var r = i%2 ? rIn : rOut;
var a = (i/(points*2))*2*Math.PI + (rot||0);
d += (i?"L":"M") + (cx+r*Math.cos(a)).toFixed(2)+" "+(cy+r*Math.sin(a)).toFixed(2);
}
return d+"Z";
}
function medallionSVG(variant, size){
var s = size || 40;
var shape = variant === "b"
? '<path d="'+starPath(8,18,11,20,20,-Math.PI/8)+'" fill="#f6f2e8" stroke="'+GOLD+'" stroke-width="1.5" stroke-linejoin="round"/>'
+ '<path d="'+starPath(8,12.5,12.5,20,20,0)+'" fill="none" stroke="'+GOLD+'" stroke-width="0.9"/>'
: '<path d="'+rosettePath(12,18.5,12.5,20,20)+'" fill="#f6f2e8" stroke="'+GOLD+'" stroke-width="1.4"/>'
+ '<circle cx="20" cy="20" r="9.4" fill="none" stroke="'+GOLD+'" stroke-width="0.8"/>';
return '<svg class="rosette" viewBox="0 0 40 40" width="'+s+'" height="'+s+'" aria-hidden="true">'+shape+'</svg>';
}

function headerRosetteSVG(){
return '<svg viewBox="0 0 18 18" width="13" height="13" aria-hidden="true">'
+ '<rect x="1" y="1" width="16" height="16" rx="4" fill="none" stroke="#c2ad78" stroke-width="1.1"/>'
+ '<circle cx="9" cy="9" r="3.1" fill="#c2ad78" opacity="0.85"/>'
+ '<circle cx="9" cy="9" r="1.1" fill="#f8f1df"/>'
+ '</svg>';
}
function floralMedallionSVG(){
var petals = "", i;
for(i=0;i<8;i++){
var ang = i * Math.PI / 4;
petals += '<ellipse cx="' + (13 + 6.2*Math.cos(ang)).toFixed(2) + '" cy="' + (13 + 6.2*Math.sin(ang)).toFixed(2)
+ '" rx="3.1" ry="2.1" transform="rotate(' + Math.round(i*45) + ' ' + (13 + 6.2*Math.cos(ang)).toFixed(2) + ' ' + (13 + 6.2*Math.sin(ang)).toFixed(2) + ')" fill="#f7ead0" stroke="#c2ad78" stroke-width="0.7"/>';
}
return '<svg viewBox="0 0 26 26" width="22" height="22" aria-hidden="true">'
+ '<circle cx="13" cy="13" r="12.2" fill="rgba(255,255,255,.10)" stroke="#e9dcb6" stroke-width="1"/>'
+ petals
+ '<circle cx="13" cy="13" r="3.4" fill="#f7ead0" stroke="#c2ad78" stroke-width="0.7"/>'
+ '<circle cx="13" cy="13" r="1.3" fill="#c2ad78"/>'
+ '</svg>';
}
function floralTile(){
var s = '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">'
+ '<g fill="none" stroke="#f6ecd8" stroke-width="1.05">'
+ '<circle cx="14" cy="6.6" r="2.2"/><circle cx="20.4" cy="11.3" r="2.2"/>'
+ '<circle cx="18" cy="18.9" r="2.2"/><circle cx="10" cy="18.9" r="2.2"/>'
+ '<circle cx="7.6" cy="11.3" r="2.2"/></g>'
+ '<circle cx="14" cy="13.6" r="1.75" fill="#f7c9d6"/>'
+ '<path d="M2.2 24.6c1.9-1.1 3.9-1.1 5.8 0" fill="none" stroke="#f7c9d6" stroke-width="0.9" opacity="0.8"/>'
+ '<circle cx="24.4" cy="24.8" r="0.9" fill="#fdf7f9" opacity="0.85"/>'
+ '</svg>';
return "url('data:image/svg+xml," + encodeURIComponent(s).replace(/'/g, "%27") + "')";
}
function endPanelSVG(){
return '<svg viewBox="0 0 18 26" width="16" height="26" aria-hidden="true">'
+ '<path d="M9 1.6 16 13 9 24.4 2 13Z" fill="none" stroke="#e9dcb6" stroke-width="1.15" stroke-linejoin="round"/>'
+ '<path d="M9 5.2 13.1 13 9 20.8 4.9 13Z" fill="none" stroke="#e9dcb6" stroke-width="0.75" opacity="0.85"/>'
+ '<circle cx="9" cy="13" r="2.1" fill="none" stroke="#e9dcb6" stroke-width="0.9"/>'
+ '</svg>';
}
function bandPattern(variant){
if(variant === "c"){

return '<pattern id="mband" width="16" height="16" patternUnits="userSpaceOnUse">'
+ '<path d="M0 8 C4.6 2.4 11.4 2.4 16 8" fill="none" stroke="'+GOLD+'" stroke-width="0.85" opacity="0.48"/>'
+ '<path d="M0 8 C4.6 13.6 11.4 13.6 16 8" fill="none" stroke="'+GOLD+'" stroke-width="0.85" opacity="0.48"/>'
+ '<circle cx="8" cy="8" r="0.95" fill="'+GOLD+'" opacity="0.55"/>'
+ '</pattern>';
}
if(variant === "b"){
return '<pattern id="mband" width="22" height="22" patternUnits="userSpaceOnUse">'
+ '<path d="M11 1 L21 11 L11 21 L1 11 Z" fill="none" stroke="'+GOLD+'" stroke-width="0.85"/>'
+ '<path d="M4 4 L18 18 M18 4 L4 18" stroke="'+GOLD+'" stroke-width="0.7" opacity="0.75"/>'
+ '<circle cx="11" cy="11" r="1.5" fill="'+GOLD+'" opacity="0.9"/>'
+ '</pattern>';
}
return '<pattern id="mband" width="30" height="30" patternUnits="userSpaceOnUse">'
+ '<path d="M0 15 C7 4 23 4 30 15 C23 26 7 26 0 15" fill="none" stroke="'+GOLD+'" stroke-width="0.9"/>'
+ '<path d="M15 6 C10 11 10 19 15 24 C20 19 20 11 15 6" fill="none" stroke="'+GOLD+'" stroke-width="0.7" opacity="0.85"/>'
+ '<circle cx="15" cy="15" r="1.2" fill="'+GOLD+'"/>'
+ '<circle cx="0" cy="15" r="1.1" fill="'+GOLD+'" opacity="0.8"/>'
+ '</pattern>';
}
function arabesqueCorner(x, y, sx, sy, s){

var g = '<g transform="translate('+x+' '+y+') scale('+sx+' '+sy+')">';
g += '<path d="'+rosettePath(8, s*0.92, s*0.55, 0, 0)+'" fill="#fdfaf3" stroke="'+GOLD+'" stroke-width="1.05"/>';
g += '<circle cx="0" cy="0" r="'+(s*0.22).toFixed(2)+'" fill="'+GOLD+'" opacity="0.55"/>';
g += '<path d="M'+(-s*0.92)+' '+(s*0.30)+' C'+(-s*1.5)+' '+(s*0.02)+' '+(-s*1.5)+' '+(-s*0.34)+' '+(-s*0.86)+' '+(-s*0.72)+'" fill="none" stroke="'+GOLD+'" stroke-width="0.95"/>';
g += '<path d="M'+(s*0.30)+' '+(-s*0.92)+' C'+(s*0.02)+' '+(-s*1.5)+' '+(-s*0.34)+' '+(-s*1.5)+' '+(-s*0.72)+' '+(-s*0.86)+'" fill="none" stroke="'+GOLD+'" stroke-width="0.95"/>';
g += '</g>';
return g;
}
function frameSVG(w, h, variant){
if(variant === "c"){
var s = 12;
var cs = "";
cs += arabesqueCorner(19, 19, 1, 1, s);
cs += arabesqueCorner(w-19, 19, -1, 1, s);
cs += arabesqueCorner(19, h-19, 1, -1, s);
cs += arabesqueCorner(w-19, h-19, -1, -1, s);
return '<svg class="mframe" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" preserveAspectRatio="none" aria-hidden="true">'
+ '<defs>'+bandPattern("c")+'</defs>'
+ '<rect x="2" y="2" width="'+(w-4)+'" height="'+(h-4)+'" rx="6" fill="none" stroke="'+GOLD+'" stroke-width="1.5"/>'
+ '<rect x="8" y="8" width="'+(w-16)+'" height="'+(h-16)+'" rx="4" fill="url(#mband)"/>'
+ '<rect x="8" y="8" width="'+(w-16)+'" height="'+(h-16)+'" rx="4" fill="none" stroke="'+GOLD+'" stroke-width="0.7" opacity="0.85"/>'
+ '<rect x="24" y="24" width="'+(w-48)+'" height="'+(h-48)+'" rx="3" fill="#fdfaf3" stroke="'+GOLD+'" stroke-width="1.35"/>'
+ '<rect x="27.5" y="27.5" width="'+(w-55)+'" height="'+(h-55)+'" rx="2" fill="none" stroke="'+GOLD+'" stroke-width="0.55" opacity="0.7"/>'
+ cs
+ '</svg>';
}
var b = 21;
var corner = variant === "b" ? 26 : 30;
var corners = "";
var pos = [[b/2+2,b/2+2],[w-b/2-2,b/2+2],[b/2+2,h-b/2-2],[w-b/2-2,h-b/2-2]];
pos.forEach(function(p){
if(variant === "b"){
corners += '<path d="'+starPath(8,corner*0.52,corner*0.3,p[0],p[1],-Math.PI/8)+'" fill="#fdfaf3" stroke="'+GOLD+'" stroke-width="1.3" stroke-linejoin="round"/>';
} else {
corners += '<path d="'+rosettePath(8,corner*0.5,corner*0.32,p[0],p[1])+'" fill="#fdfaf3" stroke="'+GOLD+'" stroke-width="1.2"/>'
+ '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(corner*0.15)+'" fill="none" stroke="'+GOLD+'" stroke-width="0.8"/>';
}
});
return '<svg class="mframe" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" preserveAspectRatio="none" aria-hidden="true">'
+ '<defs>'+bandPattern(variant)+'</defs>'
+ '<rect x="1" y="1" width="'+(w-2)+'" height="'+(h-2)+'" rx="10" fill="none" stroke="'+GOLD+'" stroke-width="1.6"/>'
+ '<rect x="5" y="5" width="'+(w-10)+'" height="'+(h-10)+'" rx="8" fill="none" stroke="'+GOLD+'" stroke-width="1"/>'
+ '<rect x="7" y="7" width="'+(w-14)+'" height="'+(h-14)+'" rx="7" fill="url(#mband)" opacity="0.9"/>'
+ '<rect x="'+(b+2)+'" y="'+(b+2)+'" width="'+(w-2*b-4)+'" height="'+(h-2*b-4)+'" rx="6" fill="#fdfaf3" stroke="'+GOLD+'" stroke-width="1.2"/>'
+ '<rect x="'+(b+6)+'" y="'+(b+6)+'" width="'+(w-2*b-12)+'" height="'+(h-2*b-12)+'" rx="5" fill="none" stroke="'+GOLD+'" stroke-width="0.6" opacity="0.85"/>'
+ corners
+ '</svg>';
}
function medalVariant(){
var m = (location.search.match(/[?&]medal=([a-z]+)/) || [])[1];
return m || "rosette";
}
function frameVariant(){
var m = (location.search.match(/[?&]frame=([abc])/) || [])[1];
return m || S.frame || "a";
}
function applyFrame(pg){
if(!pg) return;
if(pg.getAttribute("data-noframe") === "1"){
var of = pg.querySelector(".mframe"); if(of) of.remove();
pg.classList.remove("framed");
return;
}
var v = frameVariant();
pg.setAttribute("data-frame", v);
var old = pg.querySelector(".mframe"); if(old) old.remove();
var w = Math.round(pg.clientWidth), h = Math.round(pg.clientHeight);
if(w < 40 || h < 40) return;
pg.insertAdjacentHTML("afterbegin", frameSVG(w, h, v));
pg.classList.add("framed");
}

function evenBands(host){
var pg = host && host.querySelector(".mpage.mlines");
if(!pg) return;
var rows = [].slice.call(pg.querySelectorAll(".mline.hdr"));
if(!rows.length) return;
var cs = getComputedStyle(document.documentElement);
var gapEm = parseFloat(cs.getPropertyValue("--mband-gap")) || 0.40;
var fitPct = parseFloat(cs.getPropertyValue("--mband-fit")) || 0.62;
var band = rows[0];
var run = band.querySelector(".qrun");
if(run){
var rh = band.clientHeight;
var gh = run.getBoundingClientRect().height;
if(rh > 0 && gh > rh * fitPct){
var cur = parseFloat(getComputedStyle(band).fontSize) || 16;
band.style.fontSize = (cur * (rh * fitPct / gh)).toFixed(2) + "px";
}
}

rows.forEach(function(r){ r.style.transform = ""; });
}
function sizePage(host){
if(window.__mfxOn) return; 
var pg = host && host.querySelector(".mpage.mlines");
if(!pg) return;
var pgTop = pg.getBoundingClientRect().top;
var qb = document.querySelector(".qbar");
var limit = qb ? qb.getBoundingClientRect().top : (window.innerHeight - 140);
if(!limit || limit < pgTop + 200) limit = window.innerHeight - 140;
var avail = limit - pgTop - 46;
var w = Math.round(pg.clientWidth) || 344;
var cs = getComputedStyle(document.documentElement);
var ratio = parseFloat(cs.getPropertyValue("--mratio")) || 1.55; 

var target = Math.min(avail > 320 ? avail : 0, Math.round(w * ratio));
if(target > 320){
pg.style.height = target + "px";
pg.style.marginLeft = "auto";
pg.style.marginRight = "auto";
}
applyFrame(pg);
var pcs = getComputedStyle(pg);
var padT = parseFloat(pcs.paddingTop)||0, padB = parseFloat(pcs.paddingBottom)||0;
var innerH = (pg.clientHeight - padT - padB);

var nRows = parseInt(pg.getAttribute("data-rows"), 10) || 15;
var natural = Math.max(12, innerH / 15);

var pitch = natural;
pg.style.gridTemplateRows = "repeat(" + nRows + ", " + (Math.round(pitch * 100) / 100) + "px)";
pg.style.setProperty("--mpitch", (Math.round(pitch * 100) / 100) + "px"); 
pg.style.setProperty("--mpitch", (Math.round(pitch*100)/100) + "px");
fitLines();

var tallest = 0;
pg.querySelectorAll(".mline").forEach(function(e){
var h = e.getBoundingClientRect().height;
if(h > tallest) tallest = h;
});
if(tallest > pitch + 0.5){
pitch = Math.ceil(tallest + 1);
if(pitch * nRows > innerH){ 
var scale = innerH / (pitch * nRows);
var cur = parseFloat(getComputedStyle(host).getPropertyValue("--qsize")) || 21;
host.style.setProperty("--qsize", Math.max(10, Math.floor(cur * scale * 2) / 2) + "px");
tallest = 0;
pg.querySelectorAll(".mline").forEach(function(e){
var h2 = e.getBoundingClientRect().height; if(h2 > tallest) tallest = h2;
});
pitch = Math.max(12, Math.min(tallest + 1, innerH / nRows));
}
pg.style.gridTemplateRows = "repeat(" + nRows + ", " + pitch + "px)";
pg.style.setProperty("--mpitch", pitch + "px");
}
evenBands(host);
}

var QCF_FONTS = {};
function qcfFontFace(name){
if(QCF_FONTS[name]) return;
QCF_FONTS[name] = true;
var file = name === "QCF4_QBSML" ? "QCF4_QBSML.woff2" : name + "_W.woff2";
var st = document.createElement("style");
st.textContent = '@font-face{font-family:"' + name + '";src:url("fonts/qcf/' + file + '") format("woff2");font-display:block;}';
document.head.appendChild(st);
}
var JUZ_WORDS = ["", "الأَوَّلُ","الثَّانِي","الثَّالِثُ","الرَّابِعُ","الخَامِسُ","السَّادِسُ","السَّابِعُ","الثَّامِنُ","التَّاسِعُ","العَاشِرُ",
"الحَادِي عَشَرَ","الثَّانِي عَشَرَ","الثَّالِثَ عَشَرَ","الرَّابِعَ عَشَرَ","الخَامِسَ عَشَرَ","السَّادِسَ عَشَرَ","السَّابِعَ عَشَرَ","الثَّامِنَ عَشَرَ","التَّاسِعَ عَشَرَ","العِشْرُونَ",
"الحَادِي وَالعِشْرُونَ","الثَّانِي وَالعِشْرُونَ","الثَّالِثُ وَالعِشْرُونَ","الرَّابِعُ وَالعِشْرُونَ","الخَامِسُ وَالعِشْرُونَ","السَّادِسُ وَالعِشْرُونَ","السَّابِعُ وَالعِشْرُونَ","الثَّامِنُ وَالعِشْرُونَ","التَّاسِعُ وَالعِشْرُونَ","الثَّلَاثُونَ"];
function juzLabel(j){ return "اَلْجُزْءُ " + (JUZ_WORDS[j] || arNum(j)); }
var PAGEJUZ = null; 
function loadPageJuz(n, cb){
var key = String(n);
if(PAGEJUZ) return cb(PAGEJUZ[key] || 1);
fetch("quran/pagejuz.json").then(function(r){ return r.json(); }).then(function(m){
PAGEJUZ = m; cb(m[key] || 1);
}).catch(function(){ cb(1); });
}
var JUZ_STARTS = null;
function loadJuz(cb){
if(JUZ_STARTS) return cb(JUZ_STARTS);
fetch("quran/juz.json").then(function(r){ return r.json(); }).then(function(j){
JUZ_STARTS = j; cb(j);
}).catch(function(){ cb(null); });
}
function juzOf(surah, ayah){
if(!JUZ_STARTS) return 1;
var best = 1;
for(var i=0;i<JUZ_STARTS.length;i++){
var j = JUZ_STARTS[i];
if(j.surah < surah || (j.surah === surah && j.ayah <= ayah)) best = j.juz;
}
return best;
}
function qcfPageHtml(d, n){
var pno = Number(d.page) || Number(n) || 1; 
var lines = d.lines || [];
var used = {};
lines.forEach(function(ln){ ln.words.forEach(function(w){ used[w.font] = 1; }); });
var usedNames = Object.keys(used);
usedNames.forEach(qcfFontFace);

var firstKey = null;
for(var li=0; li<lines.length && !firstKey; li++){
for(var wi=0; wi<lines[li].words.length; wi++){
if(lines[li].words[wi].verse_key){ firstKey = lines[li].words[wi].verse_key; break; }
}
}
var sNo = firstKey ? parseInt(firstKey.split(":")[0],10) : ((d.surahs && d.surahs[0] && d.surahs[0].id) || 1);
var sAyah = firstKey ? parseInt(firstKey.split(":")[1],10) : 1;

for(var lj=lines.length-1; lj>=0; lj--){
var ws0 = lines[lj].words;
for(var wj=0; wj<ws0.length; wj++){
if(ws0[wj].type === "surah_header" && ws0[wj].sura){ sNo = ws0[wj].sura; sAyah = 1; lj = -1; break; }
}
}
var jz = juzOf(sNo, sAyah);
var sm = surahMeta(sNo) || {name: ""};
var jzKnown = PAGEJUZ ? (PAGEJUZ[String(pno)] || 1) : 0;
var html = '<div class="mhead"><span class="mjuz">' + (jzKnown ? juzLabel(jzKnown) : "") + '</span>'
+ '<span class="msep"></span>'
+ '<span class="msname"><i class="hic">' + headerRosetteSVG() + '</i>' + escHtml(sm.name || "") + '</span></div>';
var sparse = lines.length < 15; 
var gridRows = sparse ? lines.length : 15; 
var rowTpl = [];
for(var ri = 0; ri < gridRows; ri++){ rowTpl.push("var(--mpitch,34px)"); }
html += '<div class="mpage mlines qcf' + (sparse ? " sparse" : "") + '" data-noframe="1" data-nlines="' + lines.length + '" data-rows="' + gridRows + '" style="grid-template-rows:' + rowTpl.join(",") + '">';
lines.forEach(function(ln){
var isLast = ln.line === lines.length;
var isBand = ln.words.length === 1 && ln.words[0].type === "surah_header";
var hdr = ln.words.length === 1 && (ln.words[0].type === "surah_header" || ln.words[0].type === "bismillah");
html += '<div class="mline' + (isLast ? " end" : "") + (hdr ? " hdr" : "") + (isBand ? " band" : "") + '" data-ln="' + ln.line + '">';
if(isBand){
var bNo = ln.words[0].sura || sNo;
var bm = surahMeta(bNo) || sm;
var bw = ln.words[0];
html += '<span class="mband2">'
+ '<i class="bmed" style="background-image:' + floralTile() + '">' + floralMedallionSVG() + '</i>'
+ '<b class="bnm"><span class="bw" style="font-family:\'Amiri Quran\',\'Cairo\',serif">سُورَةُ ' + escHtml(bm.name || "") + '</span></b>'
+ '<i class="bmed" style="background-image:' + floralTile() + '">' + floralMedallionSVG() + '</i></span></div>';
return;
}
var runFont = null, buf = "", bufKey = "";

var flush = function(){
if(!buf) return;
html += '<span class="qrun" data-ayah="' + bufKey + '" style="font-family:\'' + runFont + '\'">' + buf + "</span>";
buf = "";
};

ln.words.slice().reverse().forEach(function(w){
var wkey = w.verse_key || bufKey || "";
if(w.type === "end"){
flush();
html += '<span class="num qcfnum" data-ayah="' + wkey + '" style="font-family:\'' + w.font + '\'">' + w.char + "</span>";
} else {
if(buf && (w.font !== runFont || wkey !== bufKey)) flush();
if(!buf) bufKey = wkey;
runFont = w.font; buf += w.char;
}
});
flush();
html += "</div>";
});
html += '</div><div class="mpageno">' + toArNum(pno) + "</div>";
return {html: html, pno: pno, sNo: sNo, usedNames: usedNames};
}

function pageImgUrl(p){ return "quran/pages/p" + ("000" + p).slice(-3) + ".webp"; }
function pageImgStyle(){
if(document.getElementById("mpimgStyle")) return;
var st = document.createElement("style");
st.id = "mpimgStyle";
st.textContent =
'body:has(#view-quran.reading) .iosinst,body:has(#view-quran.reading) #iosInstallBar{display:none!important}'
+ '#view-quran.reading{padding:0!important;margin:0!important}'
+ '#view-quran.reading #pxJuzBar{height:auto!important;min-height:34px!important;padding:10px 10px 7px!important;line-height:1.25!important;font-size:11.5px!important;margin:0!important;box-sizing:border-box!important}'
+ '#view-quran.reading .readerbar{height:34px!important;min-height:0!important;padding:0 10px!important;margin:0!important;font-size:12px!important}'
+ '#view-quran.reading .card{padding:0!important;margin:0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;width:100%!important;max-width:100%!important;overflow:visible!important}'
+ 'body:not(:has(#view-quran.reading)) #qrPageImg{display:none!important}'
+ 'body.mfx-text-page #qrPageImg{display:none!important}'
+ '#qrPageImg{box-sizing:border-box!important}'
+ '#view-quran.reading #qtext{display:flex!important;flex-direction:column!important;justify-content:center!important;align-items:stretch!important;width:100%!important;max-width:100%!important;padding:0!important;margin:0!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch}'
+ '#qtext .mpage.mpimg{display:block!important;width:100%!important;max-width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;aspect-ratio:auto!important;padding:0!important;margin:0!important;border:0!important;background:none!important;box-shadow:none!important}'
+ '#qtext .mpage.mpimg img.mpageimg{display:block!important;width:calc(100% + 40px)!important;max-width:none!important;margin-left:-20px!important;margin-right:0!important;height:auto!important;max-height:none!important;padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:#fff}'
;
document.head.appendChild(st);
}
function preloadPage(p){
if(p < 1 || p > 604) return;
try{ var im = new Image(); im.decoding = "async"; im.src = pageImgUrl(p); }catch(e){}
}
function wirePageFlip(box){
if(!box || box.__wf) return;
box.__wf = 1;
box.addEventListener("click", function(ev){
var r = box.getBoundingClientRect();
var x = ev.clientX - r.left;
if(x < r.width * 0.25){ flipPage(-1); return; }
if(x > r.width * 0.75){ flipPage(1); return; }
userLetGo();
});
}
function paintPageImage(host, d, n){
pageImgStyle();
var pno = Number(d.page) || Number(n) || 1;
var cnt = 0;
(d.surahs || []).forEach(function(s){ cnt += Math.max(0, (s.verse_end - s.verse_start + 1)); });
var firstSurah = (d.surahs && d.surahs[0] && d.surahs[0].id) || 1;
var url = pageImgUrl(pno);
var done = false;
var im = new Image();
im.className = "mpageimg";
im.alt = "صفحة " + pno;
im.decoding = "async";
function show(){
if(done) return;
done = true;

var box = document.getElementById("qrPageImg");
if(!box){
box = document.createElement("div");
box.id = "qrPageImg";
document.body.appendChild(box);
}
box.className = "mpage mpimg";
box.setAttribute("data-noframe", "1");
box.setAttribute("data-page", String(pno));
box.innerHTML = "";
box.appendChild(im);
try{
var rb = document.querySelector("#readerView .readerbar");
var qb = document.querySelector(".qbar");
var top = rb ? Math.round(rb.getBoundingClientRect().bottom) : 92;
var bot = qb ? Math.round(window.innerHeight - qb.getBoundingClientRect().top) : 64;


box.style.cssText = "position:fixed;left:0;right:0;top:" + top + "px;bottom:" + bot + "px;z-index:4;"
+ "background:#fff;overflow:hidden;margin:0;padding:0;border:0;"
+ "display:flex;align-items:center;justify-content:center";
}catch(e){}
host.innerHTML = "";
host.classList.remove("mpimgloading");
wirePageFlip(box);
try{ host.scrollTop = 0; var sc = host.closest(".card") || host.parentElement; if(sc) sc.scrollTop = 0; }catch(e){}
setTimeout(function(){ try{ host.scrollTop = 0; var s2 = document.querySelector("#view-quran"); if(s2) s2.scrollTop = 0; var c2 = host.closest(".card"); if(c2) c2.scrollTop = 0; }catch(e){} }, 150);
}
im.onload = show;
im.onerror = function(){
if(done) return;
done = true;
host.innerHTML = '<div class="empty">صفحة ' + pno + ' غير موجودة في نسخة المصحف المحمّلة.<br>تأكد من وجود اتصال بالإنترنت وافتح الصفحة مرة أخرى.</div>';
};
im.src = url;
im.style.cssText = "display:block;width:100%;max-width:100%;height:auto;margin:0;padding:0;border:0;border-radius:0;box-shadow:none;background:#fff";
if(im.complete && im.naturalWidth) show();
host.classList.remove("spread");
$$("#view-quran .spread-host").forEach(function(e){ e.classList.remove("spread-host"); });
spreadOff();
host.classList.add("mpagehost","linehost");
document.getElementById("view-quran").classList.add("reading");
if(PAGE_IS_NEW){ PAGE_IS_NEW = false; statsAyahAdd(cnt); }
var subEl = $("readerSub");
if(subEl) subEl.textContent = "صفحة " + pno + (cnt ? " · " + cnt + " آية" : "");
var hdrName = "";
(d.surahs || []).forEach(function(s){ if(Number(s.id) === Number(firstSurah)) hdrName = s.name_arabic || s.name || ""; });
if(!hdrName){ var hm = surahMeta(firstSurah); hdrName = hm ? hm.name : ""; }
var tEl = $("readerTitle");
if(tEl && hdrName) tEl.textContent = hdrName;
pageNo = pno; S.quran.page = pno; save();
loadPageJuz(pno, function(j){});
preloadPage(pno - 1); preloadPage(pno + 1);
if(typeof window.__mfxFixPageno === "function") setTimeout(window.__mfxFixPageno, 250);
}
function paintQcf(d, n){
var host = $("qtext");

if(!window.__mfxTextPage){ paintPageImage(host, d, n); return; }
var P = qcfPageHtml(d, n);
var pno = P.pno, sNo = P.sNo, usedNames = P.usedNames, html = P.html;
host.innerHTML = html;

host.classList.remove("spread");
$$("#view-quran .spread-host").forEach(function(e){ e.classList.remove("spread-host"); });
spreadOff();
host.classList.add("mpagehost", "linehost", "qcfhost");
document.getElementById("view-quran").classList.add("reading");
var cnt = 0;
(d.surahs || []).forEach(function(s){ cnt += Math.max(0, (s.verse_end - s.verse_start + 1)); });

if(PAGE_IS_NEW){ PAGE_IS_NEW = false; statsAyahAdd(cnt); }
var subEl = $("readerSub");
if(subEl) subEl.textContent = "صفحة " + pno + (cnt ? " · " + cnt + " آية" : "");

if(CUR_MARK && host.querySelector('[data-ayah="' + CUR_MARK + '"]')) markCur(CUR_MARK);

var hdrName = "";
(d.surahs || []).forEach(function(s){ if(Number(s.id) === Number(sNo)) hdrName = s.name_arabic || s.name || ""; });
if(!hdrName){ var hm = surahMeta(sNo); hdrName = hm ? hm.name : ""; }
var tEl = $("readerTitle");
if(tEl && hdrName) tEl.textContent = hdrName;
pageNo = pno; S.quran.page = pno; save(); 
loadPageJuz(pno, function(j){ var el = host.querySelector(".mjuz"); if(el) el.textContent = juzLabel(j); });
sizePage(host);

setTimeout(function(){ sizePage(host); }, 120);
setTimeout(function(){ sizePage(host); }, 400);
wireMushafLines();

if(spreadWanted() && pno < 604){
loadQcf(pno + 1, function(d2){
if(!d2 || !d2.lines || !d2.lines.length) return;
if(pageNo !== pno) return;
if(!spreadWanted()) return;
var P2 = qcfPageHtml(d2);
var stage = document.getElementById("mfxStage") || host;
var box = document.getElementById("mfxSpread");
if(!box){
box = document.createElement("div");
box.id = "mfxSpread";
if(stage && stage.parentNode) stage.parentNode.insertBefore(box, stage.nextSibling);
else host.parentNode.appendChild(box);
}
box.innerHTML = '<div class="spread-pg">' + P.html + '</div><div class="spread-pg">' + P2.html + '</div>';
document.getElementById("view-quran").classList.add("spread-on");
wireMushafLines();
spreadFit(box);
setTimeout(function(){ spreadFit(box); }, 350);
setTimeout(function(){ spreadFit(box); }, 1200);
});
}
}

function spreadFit(box){
try{
box.style.transform = "";
box.style.marginBottom = "";
var availW = (box.parentNode ? box.parentNode.clientWidth : window.innerWidth) - 32;
var availH = window.innerHeight - 190;

var pgs = box.querySelectorAll(".spread-pg");
var needW = 0, needH = 0;
for(var i=0;i<pgs.length;i++){
needW += pgs[i].offsetWidth || 0;
needH = Math.max(needH, pgs[i].offsetHeight || 0);
}
if(pgs.length > 1) needW += 16 * (pgs.length - 1);
if(!(needW > 100) || !(needH > 100)) return;
var k = Math.min(availW / needW, availH / needH, 1.6);
if(!isFinite(k) || k < 1.02) return;
box.style.transformOrigin = "top center";
box.style.transform = "scale(" + k.toFixed(3) + ")";
box.style.marginBottom = Math.round(needH * (k - 1)) + "px";
}catch(e){}
}
function spreadOff(){
var v = document.getElementById("view-quran");
if(v) v.classList.remove("spread-on");
var b = document.getElementById("mfxSpread");
if(b) b.innerHTML = "";
}
function spreadWanted(){
try{ return window.innerWidth > window.innerHeight && window.innerWidth >= 1000; }catch(e){ return false; }
}
function wireMushafLines(){
$$("#qtext .mline, #mfxSpread .mline").forEach(function(el){
if(el.__wired) return;
el.__wired = 1;
el.addEventListener("click", function(ev){
ev.stopPropagation(); userLetGo();

var hit = ev.target && ev.target.closest ? ev.target.closest("[data-ayah]") : null;
if(hit){
var hk = hit.getAttribute("data-ayah");
if(hk === selKey){ selClear(); markClear(); } 
else selSetByKey(hk);
return;
}
selClear(); markClear(); 
});
});
}
function loadQcf(n, cb){
var key = ("000" + n).slice(-3);
fetch("quran/qcf/" + key + ".json").then(function(r){
if(!r.ok) throw new Error("no qcf");
return r.json();
}).then(function(d){ cb(d); }).catch(function(){ cb(null); });
}
function paintLines(lines, n){
var host = $("qtext");
var firstSurah = curAyahs.length ? curAyahs[0].surah : 1;
var meta = surahMeta(firstSurah) || {name:"سورة "+firstSurah};
var startsSurah = curAyahs.length && curAyahs[0].numberInSurah === 1;
var lastUsed = 0, hasHdr = false;
for(var k in lines) if(lines[k] && lines[k].length){
lastUsed = Math.max(lastUsed, Number(k));
if(lines[k][0] && lines[k][0].h) hasHdr = true;
}

var minUsed = 99;
for(var kk in lines) if(lines[kk] && lines[kk].length) minUsed = Math.min(minUsed, Number(kk));
if(minUsed === 99) minUsed = 1;
var rowOf = {};
for(var kk2 in lines) if(lines[kk2] && lines[kk2].length) rowOf[Number(kk2) - minUsed + 1] = lines[kk2];
var html = '<div class="mpage mlines">';
for(var ln = 1; ln <= 15; ln++){
var isLast = (ln === (lastUsed - minUsed + 1));
var hdrKind = (rowOf[ln] && rowOf[ln][0] && rowOf[ln][0].h) ? rowOf[ln][0].h : null;
if(!hdrKind && !hasHdr && ln === 1 && startsSurah) hdrKind = 'surah';
html += '<div class="mline' + (isLast ? ' end' : '') + (hdrKind ? ' hdr' : '') + '" data-ln="' + ln + '">';
if(hdrKind){
var hS = (rowOf[ln][0] && rowOf[ln][0].s) || firstSurah;
var hM = surahMeta(hS) || {name:"سورة " + hS};
html += '<span class="' + (hdrKind === 'surah' ? 'msurah' : 'mbasm') + '">' + (hdrKind === 'surah' ? hM.name : 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ') + '</span>';
}
else if(rowOf[ln] && rowOf[ln].length){
var buf = "";
rowOf[ln].forEach(function(w){
if(w.h) return;
var t = escHtml(w.t);
if(w.e) buf += '<span class="num">' + medallionSVG(medalVariant() === 'star' ? 'b' : 'a', 40) + '<b>' + t + '</b></span>';
else buf += (buf ? " " : "") + t;
});
html += buf;
}
html += '</div>';
}
html += '</div><div class="mpageno">صفحة ' + toArNum(n) + '</div>';
host.innerHTML = html;
host.classList.add("mpagehost", "linehost");
sizePage(host);
setTimeout(function(){ sizePage(host); }, 200);
if(!window.__lineResize){
window.__lineResize = true;
window.addEventListener("resize", function(){
var h = $("qtext"); if(h && h.querySelector(".mpage.mlines")) sizePage(h);
});
}
$$("#qtext .mline").forEach(function(el){
el.addEventListener("click", function(ev){
var r = host.getBoundingClientRect(), x = ev.clientX - r.left;
if(x < r.width * 0.12){ ev.stopPropagation(); flipPage(-1); return; }
if(x > r.width * 0.88){ ev.stopPropagation(); flipPage(1); return; }
ev.stopPropagation(); userLetGo();
var hit = ev.target && ev.target.closest ? ev.target.closest("[data-ayah]") : null;
if(hit){ selSetByKey(hit.getAttribute("data-ayah")); return; }
var nums = el.querySelectorAll(".num i");
if(!nums.length) return;
var idx = -1, numTxt = nums[nums.length-1].textContent.trim();
var numVal = arToNum(numTxt);
for(var i=0;i<curAyahs.length;i++){
if(curAyahs[i].numberInSurah === numVal && curAyahs[i].surah === firstSurah) { idx = i; break; }
}
if(idx < 0 && curAyahs.length) idx = 0;
if(idx > -1) selSetByKey(curAyahs[idx].surah + ":" + curAyahs[idx].numberInSurah);
});
});
document.getElementById("view-quran").classList.add("reading");
setTimeout(fitLines, 30);
}

function natWidth(el){
var rg = document.createRange();
rg.selectNodeContents(el);
var rects = rg.getClientRects(), maxR = 0, minL = 1e9;
for(var i=0;i<rects.length;i++){
var x = rects[i];
if(x.width <= 0 || x.height <= 0) continue;
if(x.right > maxR) maxR = x.right;
if(x.left < minL) minL = x.left;
}
return maxR >= minL ? (maxR - minL) : 0;
}
function fitsAt(rows, size){
for(var k=0;k<rows.length;k++){
var el = rows[k];
if(el.classList.contains("hdr") || !el.textContent.trim()) continue;
if(natWidth(el) > el.clientWidth + 1) return false;
}
return true;
}
function fitLines(){
var host = $("qtext"); if(!host) return 21;
var rows = [].slice.call(host.querySelectorAll(".mline")); if(!rows.length) return 21;
var cap = 26;
var base = 12, lo = base, hi = cap, best = base;
host.classList.add("measuring");
host.style.setProperty("--qsize", base + "px");
if(fitsAt(rows, base)){
best = base;
for(var it=0; it<14; it++){
var mid = (lo + hi) / 2;
host.style.setProperty("--qsize", mid + "px");
if(fitsAt(rows, mid)){ best = mid; lo = mid; } else { hi = mid; }
}
}
var pg = host.querySelector(".mpage.mlines");
var pitch = pg ? parseFloat(pg.style.getPropertyValue("--mpitch")) : 0;
if(pitch > 0){
var maxByPitch = Math.floor((pitch * 0.94 / 1.38) * 2) / 2; 
if(best > maxByPitch) best = maxByPitch;
}
best = Math.max(10, Math.floor(best * 2) / 2);
host.style.setProperty("--qsize", best + "px");
host.classList.remove("measuring");
host.setAttribute("data-qsize", best);
return best;
}
function escHtml(s){
return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}

var AC = null, silentEl = null;
function audioCtx(){
if(AC) return AC;
try{ AC = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){ AC = null; }
return AC;
}

var audioUnlocked = false;
function unlockAudio(){
if(audioUnlocked) return;
audioUnlocked = true;
try{
var ac = audioCtx();
if(ac && ac.state === "suspended") ac.resume();
if(!silentEl){
silentEl = document.createElement("audio");
silentEl.setAttribute("playsinline", "");
silentEl.loop = false;
silentEl.volume = 0.001;
silentEl.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQAAAAA=";
}
var p = silentEl.play();
if(p && p.catch) p.catch(function(){});
setTimeout(function(){ try{ if(silentEl) silentEl.pause(); }catch(e){} }, 400);
}catch(e){}
}

function playFlipSound(){
if(S.flipSound === false) return;
var ac = audioCtx(); if(!ac) return;
if(ac.state === "suspended"){ try{ ac.resume(); }catch(e){} }
var sr = ac.sampleRate;
var dur = 0.08 + Math.random() * 0.06; 
var len = Math.max(1, Math.floor(sr * dur));
var buf = ac.createBuffer(1, len, sr), ch = buf.getChannelData(0);
var hp0 = 2000 + Math.random() * 600; 
var hp1 = 5200 + Math.random() * 900; 
var prev = 0;
for(var i=0;i<len;i++){
var t = i / len;

var env = Math.pow(t, 0.35) * Math.pow(1 - t, 2.2);
var n = (Math.random() * 2 - 1);
prev = prev * 0.72 + n * 0.28; 
ch[i] = (n * 0.75 + prev * 0.25) * env * 0.9;
}
var src = ac.createBufferSource(); src.buffer = buf;
var hp = ac.createBiquadFilter(); hp.type = "highpass";
hp.frequency.setValueAtTime(hp0, ac.currentTime);
hp.frequency.linearRampToValueAtTime(hp1, ac.currentTime + dur);
var lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 7000;
var g = ac.createGain(); g.gain.value = 0.7;
src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(ac.destination);
try{ src.start(); }catch(e){}

try{
var o = ac.createOscillator(), og = ac.createGain();
o.type = "triangle"; o.frequency.value = 150 + Math.random() * 40;
og.gain.setValueAtTime(0.0001, ac.currentTime + dur * 0.85);
og.gain.exponentialRampToValueAtTime(0.12, ac.currentTime + dur * 0.92);
og.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur + 0.05);
o.connect(og); og.connect(ac.destination);
o.start(ac.currentTime + dur * 0.85); o.stop(ac.currentTime + dur + 0.06);
}catch(e){}
}
document.addEventListener("pointerdown", function _onceUnlock(){ document.removeEventListener("pointerdown", _onceUnlock, true); unlockAudio(); }, {capture:true, passive:true});
var flipAt = 0;

function flipPage(d, playAfter){
var t = pageNo + d;
if(t < 1){ toast("هذه أول صفحة"); return; }
if(t > 604){ toast("هذه آخر صفحة"); return; }
var host = $("qtext");
if(host) host.classList.remove("flip-out-next","flip-out-prev","flip-in-next","flip-in-prev");
renderPage(t, 0);
edgeAfter(t, d, !!playAfter);
}

function playAyah(i, quiet, single){
playSingle = !!single;
if(!curAyahs.length) return;
if(i < 0) i = 0;
if(i >= curAyahs.length){ qAudio.pause(); playIdx = -1; toast("انتهت الصفحة"); return; }
playIdx = i;
plStopOthers("quran");
highlight(i);
msSet("ayah"); msState("playing");
var r = reciter();
var src = "https://cdn.islamic.network/quran/audio/"+r.bitrate+"/"+r.id+"/"+curAyahs[i].number+".mp3";
qAudio.src = src;

var pr = qAudio.play();
if(pr && pr.then) pr.then(function(){ highlight(i); }).catch(function(){
setQPlay(false);
if(!quiet){ if(typeof navigator !== "undefined" && navigator.onLine === false) offlineQuranMsg(); else toast("تعذّر تشغيل التلاوة"); }
});
S.quran.surah = curAyahs[i].surah;
S.quran.ayah = curAyahs[i].numberInSurah;
S.quran.page = pageNo;
save();
statsAyah();
}

function stepAyah(delta){
if(!curAyahs.length) return;
var from = readerIndex();
if(from < 0) from = delta > 0 ? -1 : 0;
var t = from + delta;
if(t < 0){ flipPage(-1, !qAudio.paused); return; }
if(t > curAyahs.length - 1){ flipPage(1, !qAudio.paused); return; }
userLetGo();
if(playIdx > -1){ playAyah(t); return; }

S.quran.surah = curAyahs[t].surah;
S.quran.ayah = curAyahs[t].numberInSurah;
S.quran.page = pageNo;
save();
}

function edgeAfter(page, d, play){
var ps = PAGE_STARTS && PAGE_STARTS[page-1];
if(!ps) return;
var wantG = gIdx(ps[0], ps[1]), tries = 0;
var iv = setInterval(function(){
tries++;
var first = curAyahs[0];
if(pageNo === page && first && gIdx(first.surah, first.numberInSurah) === wantG){
clearInterval(iv);
var idx = d > 0 ? 0 : curAyahs.length - 1;
var a = curAyahs[idx];
if(!a) return;
if(play){ playAyah(idx); return; }

S.quran.surah = a.surah; S.quran.ayah = a.numberInSurah; S.quran.page = pageNo; save();
}
if(tries > 60) clearInterval(iv);
}, 120);
}

var selKey = null, selIdx = -1, playSingle = false;
function selPaint(){
var host = $("qtext"); if(!host) return;
var old = host.querySelectorAll(".sel");
for(var k=0;k<old.length;k++) old[k].classList.remove("sel");
if(!selKey) return;
var marks = host.querySelectorAll('[data-ayah="' + selKey + '"]');
for(var m=0;m<marks.length;m++) marks[m].classList.add("sel");
}
function selClear(){
selKey = null; selIdx = -1;
selPaint();
var clr = $("qSelClear"); if(clr) clr.style.display = "none";
var lb = $("qPlayLbl"); if(lb) lb.textContent = (playIdx > -1 && qAudio && !qAudio.paused) ? "إيقاف" : "تشغيل";
}
function selSetByKey(key){
if(!key){ selClear(); return; }
selKey = key; selIdx = -1;
for(var i=0;i<curAyahs.length;i++){
if((curAyahs[i].surah + ":" + curAyahs[i].numberInSurah) === key){ selIdx = i; break; }
}
selPaint();
var clr = $("qSelClear"), lbl = $("qSelLbl");
if(selIdx > -1){
userMarked = true;
try{ markCur(key); }catch(e){} 
var a = curAyahs[selIdx];
if(lbl) lbl.textContent = "الآية " + a.numberInSurah;
if(clr) clr.style.display = "";
setQPlay(playIdx > -1 && qAudio && !qAudio.paused);
} else if(clr){
clr.style.display = "none";
}
}
function playSelAyah(){
if(selIdx < 0 || !curAyahs[selIdx]) return;
userLetGo();
playAyah(selIdx, false, true);
}
(function selWire(){
var host = $("qtext");
if(host){
host.addEventListener("click", function(e){
var el = e.target && e.target.closest ? e.target.closest("[data-ayah]") : null;
if(!el) return;
var key = el.getAttribute("data-ayah");
if(key === selKey){ selClear(); markClear(); return; } 
selSetByKey(key);
});
}

if(host) host.addEventListener("click", function(ev){
var t = ev.target;
if(t && t.closest && (t.closest("[data-ayah]") || t.closest("button"))) return;
selClear(); markClear();
});
var cb2 = $("qSelClear");
if(cb2) cb2.addEventListener("click", function(e){ e.stopPropagation(); selClear(); });
})();

(function pageGestures(){
var host = $("qtext");
if(!host) return;
var sx = 0, sy = 0, moved = false;
host.addEventListener("click", function(e){
if(e.target && e.target.closest && e.target.closest("[data-ayah],.ayah")) return;
var r = host.getBoundingClientRect();
var x = e.clientX - r.left;
if(x > r.width * 0.88) flipPage(1);
else if(x < r.width * 0.12) flipPage(-1);
});

document.addEventListener("touchstart", function(e){
if(e.touches.length !== 1) return;
var t = e.target;
if(!t || !t.closest || !t.closest("#readerView")) return;
sx = e.touches[0].clientX; sy = e.touches[0].clientY;
}, {passive:true});
document.addEventListener("touchend", function(e){
if(!$("readerView") || $("readerView").style.display === "none") return;
var t = e.changedTouches[0]; if(!t) return;
var dx = t.clientX - sx, dy = t.clientY - sy;
if(Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.3) flipPage(dx < 0 ? 1 : -1);
}, {passive:true});
host.addEventListener("touchstart", function(e){
if(e.touches.length !== 1) return;
sx = e.touches[0].clientX; sy = e.touches[0].clientY; moved = false;
}, {passive:true});
host.addEventListener("touchend", function(e){
var t = e.changedTouches[0]; if(!t) return;
var dx = t.clientX - sx, dy = t.clientY - sy;
if(Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.3){ flipPage(dx < 0 ? 1 : -1); return; }

if(Math.abs(dx) < 14 && Math.abs(dy) < 14){
var el = document.elementFromPoint(t.clientX, t.clientY);
var hit = el && el.closest ? el.closest("[data-ayah]") : null;
if(hit){
var r2 = host.getBoundingClientRect();
var x2 = t.clientX - r2.left;
if(x2 > r2.width * 0.88){ flipPage(1); return; }
if(x2 < r2.width * 0.12){ flipPage(-1); return; }
userLetGo();
selSetByKey(hit.getAttribute("data-ayah"));
}
}
}, {passive:true});
})();

function fitPage(){
var host = $("qtext"); if(!host) return;
var mp = host.querySelector(".mpage"); if(!mp) return;
if($("readerView").style.display === "none") return;
var max = 22; 
var bar = document.querySelector(".qbar.fixedbar");
var barTop = bar ? bar.getBoundingClientRect().top : window.innerHeight;

var hostTop = host.getBoundingClientRect().top;
var cardH = barTop - hostTop - 14;
if(cardH < 200) cardH = 200;
host.style.setProperty("--page-h", cardH + "px");
var avail = cardH - 34; 
var size = max;
host.style.setProperty("--qsize", size + "px");
while(size > 15 && mp.getBoundingClientRect().height > avail){
size -= 0.5; host.style.setProperty("--qsize", size + "px");
}
mp.style.opacity = 1;
}
window.addEventListener("resize", function(){ setTimeout(fitPage, 120); });

function readerIndex(){
if(playIdx > -1) return playIdx;
if(CUR_MARK){
for(var kk2 = 0; kk2 < curAyahs.length; kk2++){
if((curAyahs[kk2].surah + ":" + curAyahs[kk2].numberInSurah) === CUR_MARK) return kk2;
}
}
if(S.quran.ayah > 0){
for(var i=0;i<curAyahs.length;i++){
if(curAyahs[i].surah === S.quran.surah && curAyahs[i].numberInSurah === S.quran.ayah) return i;
}
}
return -1;
}
if($("fontRange")) $("fontRange").addEventListener("input", function(){ setTimeout(fitPage, 40); });
if(!S.quran.page) S.quran.page = 1;

function openFromUrl(){
var q = location.search || "";

if(/[?&]ayah=/.test(q) && (!surahList || !PAGE_STARTS)){
if(!surahList) loadSurahList();
window.__ayahTry = (window.__ayahTry || 0) + 1;
if(window.__ayahTry < 60){ setTimeout(openFromUrl, 100); return true; }
}
var m = q.match(/[?&]ayah=(\d{1,3}):(\d{1,3})/);
if(m){
var s = Number(m[1]), ay = Number(m[2]);
loadPageData(function(){ renderPage(pageOfAyah(s, ay), ay); showView("quran"); });
return true;
}
var p = q.match(/[?&]page=(\d{1,3})/);
if(p){ loadPageData(function(){ renderPage(Number(p[1]), 0); showView("quran"); }); return true; }
return false;
}
setTimeout(openFromUrl, 60);

function quranLanding(){
if($("readerView")) $("readerView").style.display = "none";
if($("surahListView")) $("surahListView").style.display = "block";
document.getElementById("view-quran").classList.remove("reading");
renderResume();
}
API.closeReader=closeReader;
API.openSurah=openSurah;
API.renderPage=renderPage;
API.flipPage=flipPage;
API.playAyah=playAyah;
API.stepAyah=stepAyah;
API.playSelAyah=playSelAyah;
API.readerIndex=readerIndex;
API.quranLanding=quranLanding;
})();
}
return API;
};
})();
