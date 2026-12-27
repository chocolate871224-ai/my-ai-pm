#!/usr/bin/env python3
"""Write the ship-check record for Wen's 工作台 after the checklist is really done.

It runs the whole test suite itself and refuses to write the record if any test fails.
The record is tied to the exact gas/Index.html (sha256), so any later edit needs a new check.

Usage (from the project root):
  python3 -I Skills/ship-wens-desk/scripts/ship_check.py \
    --pages "行程日曆,演出售票" \
    --clicked "本週↔本月切換;‹ 今天 ›;勾掉演出後切到演出售票頁" \
    --approved "12/1 她說演出售票改獨立頁、不要連動" \
    --found "…" --audit 99_TEMP/phone-audit.json \
    --done reread_messages,real_date,real_data,dogfood,every_control,phone,desktop,light,dark

--audit: a JSON list of phone_audit.js results (one per page, run at 390px with real data).
Every phone tab page must be there and every one must have zero issues.
"""
import argparse, datetime, hashlib, json, os, subprocess, sys

ROOT = os.getcwd()
PAGE = os.path.join(ROOT, '2_Project', 'Wens工作台', 'gas', 'Index.html')
OUT = os.path.join(ROOT, '2_Project', 'Wens工作台', 'ship-check.json')
TESTS = ['test_gas.cjs', 'test_cal.cjs', 'test_cal_dedupe.cjs', 'test_cal_share.cjs', 'todo/test_note.cjs',
         'basket/test_meet.cjs', 'basket/test_loaf.cjs', 'basket/test_parse.cjs', 'order/test_omail.cjs', 'order/test_om_page.cjs', 'todo/test_mailx.cjs', 'todo/test_dx_scan.cjs',
         # 12/16 her real cases (need the preview server 8765 + headless Chrome 9333): parcel shown once, merged arrival move, quick-add edits
         'review/dup_scan.cjs', 'review/mgdup_test.cjs', 'review/omarr_test.cjs', 'review/pedit_test.cjs',
         # 12/18 個人 + Date = one ✨Wendy box, Date events purple
         'review/datemerge_test.cjs',
         # 12/22 公司專案 = one table (replaces the 12/19 stage page and its pjco_test); diary without timeline; writing boxes grow, 16px
         'review/pjt_test.cjs',
         # 12/27 no ! badge on old bagels in the freezer drawing (she does not want it)
         'review/noexcl_test.cjs',
         # 12/20 one format on every page, shared 白天／夜晚, last data first, no lost edits (runs the release file itself)
         'review/ux_test.cjs', 'review/sync_test.cjs']
MANUAL = ['reread_messages', 'real_date', 'real_data', 'dogfood', 'every_control', 'phone', 'desktop', 'light', 'dark']

ap = argparse.ArgumentParser()
ap.add_argument('--pages', required=True, help='改到的頁面，逗號分隔')
ap.add_argument('--clicked', required=True, help='實際點過的東西，分號分隔')
ap.add_argument('--approved', required=True, help='重讀訊息後，她已經說好的事')
ap.add_argument('--found', required=True, help='自己當她用一遍找到的不合理處→怎麼處理，分號分隔')
ap.add_argument('--audit', required=True, help='phone_audit.js 的結果（JSON 陣列），每個手機分頁一筆')
ap.add_argument('--done', required=True, help='做完的手動檢查：' + ','.join(MANUAL))
a = ap.parse_args()

if not os.path.exists(PAGE):
    sys.exit('找不到 gas/Index.html，先跑 python3 -I 99_TEMP/build_gas.py')
done = {x.strip() for x in a.done.split(',') if x.strip()}
miss = [k for k in MANUAL if k not in done]
if len(a.found.strip()) < 8:
    sys.exit('--found 要寫清楚：用真實資料當她用一遍，找到什麼不合理、怎麼處理。')
if miss:
    sys.exit('還沒做完的檢查：' + ', '.join(miss) + '，做完再寫紀錄。')

PHONE_PAGES = ['#today', '#todo', '#calendar', '#worklog', '#bread', '#projects', '#reading', '#live']
try:
    audits = json.load(open(a.audit, encoding='utf-8'))
except Exception:
    sys.exit('讀不到 --audit 檔：在每個手機分頁（390 寬、真實資料）跑 Skills/ship-wens-desk/scripts/phone_audit.js，把結果存成 JSON 陣列。')
got = {}
for r in audits:
    r = json.loads(r) if isinstance(r, str) else r
    got[str(r.get('page', '')).split('?')[0]] = r
lack = [p for p in PHONE_PAGES if p not in got]
if lack:
    sys.exit('手機自動檢查少了這些頁：' + ', '.join(lack))
bad = ['%s %s「%s」' % (p, i.get('kind'), i.get('text')) for p, r in got.items() for i in (r.get('issues') or [])]
if bad:
    sys.exit('手機自動檢查還有問題，修好再寫紀錄：\n- ' + '\n- '.join(bad[:20]))
if any((r.get('width') or 999) > 430 for r in got.values()):
    sys.exit('手機自動檢查要在手機寬度（390）跑。')

results, failed = {}, []
for t in TESTS:
    r = subprocess.run(['node', os.path.join('99_TEMP', t)], cwd=ROOT, capture_output=True, text=True)
    results[t] = 'ok' if r.returncode == 0 else 'FAIL'
    if r.returncode != 0:
        failed.append(t)
if failed:
    sys.exit('測試沒過：' + ', '.join(failed) + '，修好再寫紀錄。')

sha = hashlib.sha256(open(PAGE, 'rb').read()).hexdigest()
now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8)))
rec = {
    'date': now.strftime('%Y-%m-%d'), 'time': now.strftime('%H:%M'), 'sha256': sha,
    'pages': [x.strip() for x in a.pages.split(',') if x.strip()],
    'clicked': [x.strip() for x in a.clicked.split(';') if x.strip()],
    'approved': a.approved,
    'found': [x.strip() for x in a.found.split(';') if x.strip()],
    'checks': dict({k: True for k in MANUAL}, tests=True, phone_audit=True),
    'phone_audit': sorted(got),
    'tests': results,
}
json.dump(rec, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('✅ 檢查紀錄寫好了（%s %s），對應檔案 sha256 %s…' % (rec['date'], rec['time'], sha[:12]))
