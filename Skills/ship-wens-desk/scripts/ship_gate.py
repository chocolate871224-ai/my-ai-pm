#!/usr/bin/env python3
"""PreToolUse gate for uploading Wen's 工作台 page (Drive create_file).

Blocks the upload (exit 2) unless 2_Project/Wens工作台/ship-check.json exists, was written today (Asia/Taipei),
is for exactly this file (same sha256), and every check in it is marked done.
Any other Drive upload passes untouched.
"""
import base64, datetime, hashlib, json, os, re, sys

REQUIRED = ['reread_messages', 'real_date', 'real_data', 'dogfood', 'every_control', 'phone', 'desktop', 'light', 'dark', 'tests', 'phone_audit']
LABEL = {
    'reread_messages': '重讀她最近的訊息，確認哪些已經說好',
    'real_date': '用今天的真實日期跑過',
    'real_data': '用她的真實資料（不是空的或範例）跑過',
    'dogfood': '照她真正會做的事用一遍，自己列出不合理清單',
    'every_control': '改到的頁面每個按鈕、切換都點過',
    'phone': '手機寬度（390）看過',
    'desktop': '電腦寬度看過',
    'light': '白天模式看過',
    'dark': '夜晚模式看過',
    'tests': '測試全部通過',
    'phone_audit': '手機自動檢查（phone_audit.js）六個分頁都零問題',
}


def block(msg):
    sys.stderr.write('⛔ 工作台上線檢查沒過，先不上傳。\n' + msg +
                     '\n照 Skills/ship-wens-desk/SKILL.md 做完檢查，再跑：python3 -I Skills/ship-wens-desk/scripts/ship_check.py …\n')
    sys.exit(2)


def main():
    try:
        data = json.load(sys.stdin)
    except Exception:
        sys.exit(0)
    ti = data.get('tool_input') or {}
    title = str(ti.get('title') or '')
    if "Wen's 工作台" not in title or 'Index.html' not in title:
        sys.exit(0)  # not the desk page

    content = str(ti.get('base64Content') or '')
    m = re.match(r'^sha256:([0-9a-f]{64}):', content)
    if m:
        sha = m.group(1)
    else:
        try:
            sha = hashlib.sha256(base64.b64decode(content)).hexdigest()
        except Exception:
            block('看不出這次要上傳的檔案內容。')

    root = os.environ.get('CLAUDE_PROJECT_DIR') or os.getcwd()
    rec_path = os.path.join(root, '2_Project', 'Wens工作台', 'ship-check.json')
    if not os.path.exists(rec_path):
        block('找不到這次的檢查紀錄（2_Project/Wens工作台/ship-check.json）。')
    try:
        rec = json.load(open(rec_path, encoding='utf-8'))
    except Exception:
        block('檢查紀錄讀不懂，重新產生一次。')

    today = (datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8)))).strftime('%Y-%m-%d')
    if rec.get('date') != today:
        block('檢查紀錄不是今天的（紀錄日期 %s，今天 %s）。' % (rec.get('date'), today))
    if rec.get('sha256') != sha:
        block('檢查紀錄對的是另一版檔案：改過程式之後要重新檢查一次。')
    missing = [LABEL[k] for k in REQUIRED if not (rec.get('checks') or {}).get(k)]
    if missing:
        block('還沒做的檢查：\n- ' + '\n- '.join(missing))
    if not rec.get('found'):
        block('紀錄裡沒有「自己找到的不合理清單」：先當她用一遍。')
    if not rec.get('pages') or not rec.get('clicked'):
        block('紀錄裡要寫清楚改了哪幾頁、實際點了哪些東西。')
    sys.exit(0)


if __name__ == '__main__':
    main()
