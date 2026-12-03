"""12/4 she wants symbols and numbers half-width in mockups: swap full-width forms in visible text (not inside <style>, not in data URIs)."""
import re, sys

MAP = {'（': '(', '）': ')', '：': ':', '；': ';', '＋': '+', '／': '/', '？': '?', '・': '·', '％': '%', '～': '~', '＝': '=',
       '①': '1.', '②': '2.', '③': '3.', '④': '4.', '⑤': '5.'}
for i in range(10):
    MAP[chr(0xFF10 + i)] = str(i)


def fix_text(t):
    return ''.join(MAP.get(c, c) for c in t)


for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    parts = re.split(r'(<style>.*?</style>|data:image/[^"\')]+)', s, flags=re.S)
    s2 = ''.join(x if (x.startswith('<style>') or x.startswith('data:image')) else fix_text(x) for x in parts)
    # a half-width colon/paren next to a Chinese word reads better with no extra spaces; nothing else to do
    left = [c for c in re.sub(r'<style>.*?</style>', '', s2, flags=re.S) if c in MAP]
    open(p, 'w', encoding='utf-8').write(s2)
    print(p, 'left', len(left))
