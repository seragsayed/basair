#!/usr/bin/env python3
"""يرفض أي ملاحظة إثباتها غير موجود حرفيًا في نص الكود المرسل للمراجعة."""
import re

prompt = open('/tmp/prompt.txt', encoding='utf-8').read()
raw = open('/tmp/raw.md', encoding='utf-8').read()
# إزالة تحذيرات التشغيل التي تسبق نتيجة النموذج
raw = '\n'.join(
    ln for ln in raw.splitlines()
    if not ln.startswith('(node:') and 'MaxListenersExceededWarning' not in ln
)


def norm(s):
    return re.sub(r'\s+', ' ', s).strip().strip('`\'"').strip()


nprompt = norm(prompt)
blocks = re.split(r'(?m)^(?=###\s*ملاحظة)', raw)
kept, dropped = [], 0
for b in blocks:
    if not re.match(r'(?m)^###\s*ملاحظة', b.strip()):
        continue
    m = re.search(r'(?m)^\s*-?\s*الإثبات\s*[:：]\s*(.+)$', b)
    ev = norm(m.group(1)) if m else ''
    if ev and len(ev) >= 8 and ev in nprompt:
        kept.append(b.strip())
    else:
        dropped += 1

out = []
if kept:
    out.append('الملاحظات المقبولة: %d (وحُذفت %d ملاحظة إثباتها غير موجود في الكود)' % (len(kept), dropped))
    out.append('')
    out.append('\n\n'.join(kept))
elif dropped:
    out.append('لا ملاحظات موثّقة: %d ملاحظة مرفوعة إثباتها غير موجود في الكود.' % dropped)
else:
    out.append(raw.strip()[:2000])
open('/tmp/final.md', 'w', encoding='utf-8').write('\n'.join(out))
open('/tmp/summary.txt', 'w', encoding='utf-8').write(
    'verifier: accepted=%d dropped=%d' % (len(kept), dropped))
