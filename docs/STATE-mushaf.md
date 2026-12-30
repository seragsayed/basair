# حالة العمل — 31 ديسمبر 2026 (ملف مؤقت للتشخيص)

## اللي اتحل واتدفع
- شاشة تحميل بهوية بصائر (inline CSS في <head>) + نص «جارٍ التحميل…».
- 57 سكربت من sync إلى defer، و13 سكربت ثانوي بيتحمّلوا بعد load.
- QR_BUILD = 377، وapp.js?v=378 (اتصلح بعد ما اتمسح بالغلط في كوميت 47b3ec18).
- CSS رجع blocking بعد ما ثبت إن media=print onload مش بيطبق الـCSS أبدًا على كاش فاضي.
- app.js: unlockAudio مرة واحدة، بدون silentEl في لوب (كان بيشغّل صوت طول الوقت).
- mfx.js: قفل __mfxBusy على observer الـstyle، شيل setInterval(run,1200)، قفل إعادة دخول run().

## المشكلة المفتوحة: المصحف بيفتح فاضي
- #qtext = 422 حرف (skeleton) و0 سطر و0 صورة.
- TypeError: Cannot read properties of undefined (reading 1) أو (reading 2).
- الستاك: loadSurahAyahs ← Array.map ← renderPage ← 3652.
- الترايس المتزامن (localStorage) فيه سطر واحد بس: THROW — يعني الرمي قبل أي DOM أو map.

## اللي اتنفى بالقياس
- quran/text/uthmani.json سليم: 114 سورة، كلها فيها verses.
- quran/pages.json سليم: 604 بداية، مصفوفة أزواج. qr_pages_v2 في localStorage سليم كمان.
- مفيش لوب غير محدود في app.js (7 لوبات كلها مسقوفة) ولا في mfx.js.
- مفيش استثناء JS بيتسجل في window.onerror وقت التعليق — التعليق لوب مشغّل مش خطأ.
- [2] في app.js موجود في 4 سطور (1236, 2353, 2362, 4760) — مفيش ولا واحد في openSurah أو pageOfAyah.

## أول خطوة بكرة
- تحقن mark() متزامن في pageOfAyah و loadPageData (على فرع تجريبي) وتشوف أي واحد بيوصل قبل الرمي.
- قبل أي دفع: تأكد إن الملف اللي بتقراه من raw.githubusercontent مش نسخة قديمة (استخدم SHA).
