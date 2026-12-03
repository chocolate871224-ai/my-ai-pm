#!/usr/bin/env python3
"""Move the lyric text of an existing deck to the top or the vertical centre.

usage: set_layout.py IN.pptx OUT.pptx top|center
Use this on a deck the user has hand-edited, instead of rebuilding it.
The cover (slide 1), the orange cue and the page number stay where they are.
"""
import sys

try:
    from pptx import Presentation
    from pptx.enum.text import MSO_ANCHOR
    from pptx.util import Inches
except ImportError:
    sys.exit('python-pptx missing: run  python3 -m pip install --user python-pptx')

TOP = Inches(0.35)
FOOTER_TOP = Inches(6.2)  # cue box sits at 6.3", page number at 6.95"

if len(sys.argv) != 4 or sys.argv[3] not in ('top', 'center'):
    sys.exit(__doc__)
src, dst, mode = sys.argv[1:]
prs = Presentation(src)
mid = prs.slide_height // 2

moved = 0
for i, slide in enumerate(prs.slides):
    if i == 0:
        continue
    main = [sh for sh in slide.shapes if sh.has_text_frame and sh.top < FOOTER_TOP]
    if not main:
        continue
    top = min(sh.top for sh in main)
    bottom = max(sh.top + sh.height for sh in main)
    shift = TOP - top if mode == 'top' else mid - (top + bottom) // 2
    for sh in main:
        sh.top += shift
        sh.text_frame.vertical_anchor = MSO_ANCHOR.TOP if mode == 'top' or len(main) > 1 else MSO_ANCHOR.MIDDLE
    moved += 1

prs.save(dst)
print(f'slides {len(prs.slides)}  moved {moved}  layout {mode}  -> {dst}')
