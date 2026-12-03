#!/usr/bin/env python3
"""Renumber page numbers 1..N and set the cover version tag on an existing deck.

usage: finalize_deck.py IN.pptx OUT.pptx [--version v1105]
Run after every hand edit (deleted / moved slides leave gaps in the numbers).
The page number is the digit-only text box in the bottom strip of each slide.
"""
import argparse
import re
import sys

try:
    from pptx import Presentation
    from pptx.util import Inches
except ImportError:
    sys.exit('python-pptx missing: run  python3 -m pip install --user python-pptx')

PAGE_NO_TOP = Inches(6.9)  # page number box sits at 6.95"

ap = argparse.ArgumentParser()
ap.add_argument('src')
ap.add_argument('dst')
ap.add_argument('--version')
a = ap.parse_args()
prs = Presentation(a.src)

missing = []
for i, slide in enumerate(prs.slides, 1):
    nums = [sh for sh in slide.shapes
            if sh.has_text_frame and sh.top >= PAGE_NO_TOP and sh.text_frame.text.strip().isdigit()]
    if len(nums) != 1:
        missing.append(i)
        continue
    runs = [r for p in nums[0].text_frame.paragraphs for r in p.runs]
    runs[0].text = str(i)
    for r in runs[1:]:
        r.text = ''

tagged = 0
if a.version:
    for sh in prs.slides[0].shapes:
        for p in sh.text_frame.paragraphs if sh.has_text_frame else []:
            for r in p.runs:
                new = re.sub(r'v\d{4}', a.version, r.text)
                if new != r.text:
                    r.text, tagged = new, tagged + 1

prs.save(a.dst)
print(f'slides {len(prs.slides)}  renumbered {len(prs.slides) - len(missing)}  version tags {tagged}  -> {a.dst}')
if missing:
    print(f'WARNING no single page-number box on slides: {missing[:20]}')
if a.version and not tagged:
    print('WARNING no "v####" tag found on the cover')
