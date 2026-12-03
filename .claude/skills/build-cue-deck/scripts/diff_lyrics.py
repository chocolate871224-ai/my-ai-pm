#!/usr/bin/env python3
"""Compare two lyric source files song by song (ignores spacing, punctuation and stage cues).

usage: diff_lyrics.py A.txt B.txt
Both files use the "## S##|title|artist|note" format. Songs are matched by title.
Use it to check the cue deck source against another version (e.g. 外場字幕, an older draft).
"""
import difflib
import re
import sys


def load(path):
    songs = {}
    for part in re.split(r'^## ', open(path, encoding='utf-8').read(), flags=re.M)[1:]:
        head, _, body = part.partition('\n')
        title = head.split('|')[1] if '|' in head else head.strip()
        lines = [l.strip() for l in body.splitlines() if l.strip() and l.strip()[0] not in '（(']
        songs[title] = ''.join(lines)
    return songs


def norm(s):
    return re.sub(r"[\s～~…，。、！？!?,.\-'’`]", '', s.lower())


if len(sys.argv) != 3:
    sys.exit(__doc__)
a, b = load(sys.argv[1]), load(sys.argv[2])
for title in a:
    if title not in b:
        print(f'== {title}: only in A')
        continue
    x, y = norm(a[title]), norm(b[title])
    ops = [o for o in difflib.SequenceMatcher(None, x, y, autojunk=False).get_opcodes() if o[0] != 'equal']
    print(f'== {title}: {len(ops)} diff(s)')
    for op, i1, i2, j1, j2 in ops:
        print(f'  [{op}] …{x[max(0, i1 - 4):i1]}| A「{x[i1:i2]}」→ B「{y[j1:j2]}」')
for title in b:
    if title not in a:
        print(f'== {title}: only in B')
