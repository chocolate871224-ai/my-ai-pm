"""Mirror Wen's desk source (gitignored under 99_TEMP/) into 2_Project/Wens工作台/src/ so it reaches GitHub.

Run from the project root:  python3 -I Skills/ship-wens-desk/scripts/backup_src.py
Skips *.pre_* / *.bak_* backups, caches, and real-state.json (personal data; the live data is in the sheet).
Files removed from 99_TEMP are removed from the mirror too.
"""
import hashlib
import os
import shutil

SRC = '99_TEMP'
DST = os.path.join('2_Project', 'Wens工作台', 'src')
DIRS = ['basket', 'todo', 'order', 'cal']
TOP = ['build_gas.py', 'code_template.gs', 'copy_page.py']
EXT = ('.js', '.cjs', '.css', '.gs', '.py', '.html', '.txt', '.png', '.svg', '.jpg', '.webp')
SKIP_NAMES = {'real-state.json'}


def wanted(name):
    if name in SKIP_NAMES or name.startswith('_chk'):
        return False
    if '.pre_' in name or '.bak_' in name:
        return False
    return name.endswith(EXT)


def collect():
    out = {}
    for f in TOP:
        p = os.path.join(SRC, f)
        if os.path.isfile(p):
            out[f] = p
    for d in DIRS:
        base = os.path.join(SRC, d)
        for root, dirs, files in os.walk(base):
            dirs[:] = [x for x in dirs if not x.startswith(('.', '__'))]
            for f in files:
                if wanted(f):
                    p = os.path.join(root, f)
                    out[os.path.relpath(p, SRC)] = p
    return out


def same(a, b):
    if not os.path.isfile(b) or os.path.getsize(a) != os.path.getsize(b):
        return False
    h = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
    return h(a) == h(b)


def main():
    files = collect()
    added = changed = removed = 0
    for rel, p in files.items():
        q = os.path.join(DST, rel)
        if same(p, q):
            continue
        existed = os.path.isfile(q)
        os.makedirs(os.path.dirname(q), exist_ok=True)
        shutil.copy2(p, q)
        changed += existed
        added += not existed
    for root, _, fs in os.walk(DST):
        for f in fs:
            q = os.path.join(root, f)
            rel = os.path.relpath(q, DST)
            if rel != 'README.md' and rel not in files:
                os.remove(q)
                removed += 1
    readme = os.path.join(DST, 'README.md')
    if not os.path.isfile(readme):
        open(readme, 'w', encoding='utf-8').write(
            '# 工作台原始程式（備份）\n\n'
            '這裡是 `99_TEMP/` 裡工作台原始程式的複本，只為了能備份到 GitHub。\n'
            '**不要在這裡改**——改 `99_TEMP/` 的檔案，再跑 `python3 -I Skills/ship-wens-desk/scripts/backup_src.py` 同步。\n'
            '要從這裡還原：把資料夾複製回 `99_TEMP/` 對應位置。\n')
    print(f'src mirror: {len(files)} files, +{added} new, ~{changed} changed, -{removed} removed')


if __name__ == '__main__':
    main()
