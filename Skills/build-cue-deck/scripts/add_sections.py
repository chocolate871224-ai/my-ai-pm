#!/usr/bin/env python3
"""Group slides into PowerPoint sections: 封面 / one per song / 謝幕.

usage: add_sections.py IN.pptx OUT.pptx
A song starts at a slide whose text matches "S## 曲名／歌手".
Sections show only in PowerPoint; Keynote and Google Slides drop them.
"""
import re
import sys
import uuid

try:
    from lxml import etree
    from pptx import Presentation
except ImportError:
    sys.exit('python-pptx missing: run  python3 -m pip install --user python-pptx')

P = 'http://schemas.openxmlformats.org/presentationml/2006/main'
P14 = 'http://schemas.microsoft.com/office/powerpoint/2010/main'
SECT_URI = '{521415D9-36F7-43E2-AB2F-B90AF26B5E84}'  # PowerPoint's section-list extension id

if len(sys.argv) != 3:
    sys.exit(__doc__)
prs = Presentation(sys.argv[1])
slides = list(prs.slides)
ids = [s.slide_id for s in slides]

starts = [(0, '封面')]
for i, s in enumerate(slides):
    text = ' '.join(sh.text_frame.text for sh in s.shapes if sh.has_text_frame)
    m = re.search(r'(S\d\d) ([^／\n]+)／', text)
    if m:
        starts.append((i, f'{m.group(1)} {m.group(2).strip()}'))
if len(starts) == 1:
    sys.exit('no "S## 曲名／歌手" title slides found')
starts.append((len(slides) - 1, '謝幕'))

root = prs.part._element
ext_lst = root.find(f'{{{P}}}extLst')
if ext_lst is None:
    ext_lst = etree.SubElement(root, f'{{{P}}}extLst')
for ext in ext_lst.findall(f'{{{P}}}ext'):
    if ext.get('uri') == SECT_URI:
        ext_lst.remove(ext)
ext = etree.SubElement(ext_lst, f'{{{P}}}ext', uri=SECT_URI)
lst = etree.SubElement(ext, f'{{{P14}}}sectionLst', nsmap={'p14': P14})
for k, (start, name) in enumerate(starts):
    end = starts[k + 1][0] if k + 1 < len(starts) else len(slides)
    sec = etree.SubElement(lst, f'{{{P14}}}section', name=name, id='{' + str(uuid.uuid4()).upper() + '}')
    sl = etree.SubElement(sec, f'{{{P14}}}sldIdLst')
    for sid in ids[start:end]:
        etree.SubElement(sl, f'{{{P14}}}sldId', id=str(sid))
    print(f'{name}: p{start + 1}-{end}')
prs.save(sys.argv[2])
