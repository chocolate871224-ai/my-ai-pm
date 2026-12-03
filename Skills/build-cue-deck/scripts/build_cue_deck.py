#!/usr/bin/env python3
"""Build a stage lyric cue deck (.pptx) from a lyric source file.

usage: build_cue_deck.py SOURCE.txt OUT.pptx --title "2026 NTSO 交響派對" --version v1105 [--layout top|center]

SOURCE format (see references/source-format.md):
    ## S01|曲名|歌手|備註
    lyric line
    （間奏*4）          <- full-width or half-width parentheses = stage cue
    <blank line>        <- stanza break (ignored on slides, kept for readability)
"""
import argparse
import re
import sys

try:
    from pptx import Presentation
    from pptx.dml.color import RGBColor
    from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
    from pptx.oxml.ns import qn
    from pptx.util import Inches, Pt
except ImportError:
    sys.exit('python-pptx missing: run  python3 -m pip install --user python-pptx')

FONT = 'Microsoft JhengHei'
BG = RGBColor(0, 0, 0)
WHITE = RGBColor(255, 255, 255)
GREY = RGBColor(160, 160, 160)
CUE = RGBColor(255, 170, 60)       # orange cue, readable from the stage on black
SLIDE_W, SLIDE_H = 13.333, 7.5     # 16:9
TEXT_W = 12.3                      # usable width for one lyric line (inches)
MAX_PT = 54                        # lyric size when the line is short


def set_font(run, size, color, bold=False):
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = color
    run.font.name = FONT
    rpr = run._r.get_or_add_rPr()
    ea = rpr.find(qn('a:ea'))
    if ea is None:
        ea = rpr.makeelement(qn('a:ea'), {})
        rpr.append(ea)
    ea.set('typeface', FONT)


def box(slide, x, y, w, h, text, size, color, align=PP_ALIGN.CENTER, bold=False, anchor=MSO_ANCHOR.TOP):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    p = tf.paragraphs[0]
    p.alignment = align
    set_font(p.add_run(), size, color, bold)
    p.runs[0].text = text
    return tb


def fit_size(text):
    # CJK glyph ~1em, ASCII ~0.55em; shrink so the line never wraps
    em = sum(0.55 if ord(c) < 128 else 1 for c in text)
    return int(min(MAX_PT, TEXT_W * 72 / max(em, 1)))


def is_cue(line):
    return line[0] in '（('


def parse(path):
    songs = []
    text = open(path, encoding='utf-8').read()
    for part in re.split(r'^## ', text, flags=re.M)[1:]:
        head, _, body = part.partition('\n')
        fields = head.strip().split('|')
        if len(fields) != 4:
            sys.exit(f'bad header (need 4 fields  code|title|artist|note): ## {head.strip()}')
        lines = [l.strip() for l in body.splitlines() if l.strip()]
        songs.append((*fields, lines))
    if not songs:
        sys.exit(f'no "## " song headers found in {path}')
    return songs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('source')
    ap.add_argument('out')
    ap.add_argument('--title', required=True)
    ap.add_argument('--version', required=True)
    ap.add_argument('--layout', choices=['top', 'center'], default='top')
    a = ap.parse_args()

    prs = Presentation()
    prs.slide_width, prs.slide_height = Inches(SLIDE_W), Inches(SLIDE_H)
    blank = prs.slide_layouts[6]
    # lyric box: top edge, or vertically centred above the footer
    y = 0.35 if a.layout == 'top' else 2.9
    anchor = MSO_ANCHOR.TOP if a.layout == 'top' else MSO_ANCHOR.MIDDLE

    def new_slide():
        s = prs.slides.add_slide(blank)
        s.background.fill.solid()
        s.background.fill.fore_color.rgb = BG
        box(s, 12.4, 6.95, 0.8, 0.4, str(len(prs.slides)), 12, GREY, PP_ALIGN.RIGHT)
        return s

    def cue(s, text):
        if text:
            box(s, 7.2, 6.3, 5.9, 0.6, text, 20, CUE, PP_ALIGN.RIGHT, bold=True)

    s = new_slide()
    box(s, 0.5, 2.6, TEXT_W, 1.2, a.title, 54, WHITE, bold=True)
    box(s, 0.5, 3.8, TEXT_W, 0.8, f'內場提詞歌詞 {a.version}', 28, GREY)

    songs = parse(a.source)
    for code, title, artist, note, lines in songs:
        s = new_slide()
        box(s, 0.5, y, TEXT_W, 1.2, f'{code} {title}／{artist}', 48, WHITE, bold=True, anchor=anchor)
        if note:
            box(s, 0.5, y + 1.1, TEXT_W, 0.6, note, 24, GREY, anchor=anchor)
        box(s, 0.5, y + 1.75, TEXT_W, 0.7, '（前奏）', 32, WHITE, anchor=anchor)
        cue(s, '前奏')
        for i, line in enumerate(lines):
            s = new_slide()
            if is_cue(line):
                box(s, 0.5, y, TEXT_W, 1.2, line, 40, GREY, anchor=anchor)
                cue(s, line.strip('（）()'))
                continue
            nxt = lines[i + 1] if i + 1 < len(lines) else None
            hint = '尾奏' if nxt is None else ('下一頁：' + nxt.strip('（）()') if is_cue(nxt) else '')
            box(s, 0.5, y, TEXT_W, 1.2, line, fit_size(line), WHITE, bold=True, anchor=anchor)
            cue(s, hint)

    s = new_slide()
    box(s, 0.5, 3.0, TEXT_W, 1.2, '謝幕', 48, WHITE, anchor=MSO_ANCHOR.MIDDLE)
    prs.save(a.out)

    print(f'songs {len(songs)}  slides {len(prs.slides)}  -> {a.out}')
    for code, title, artist, note, lines in songs:
        n_cue = sum(is_cue(l) for l in lines)
        print(f'  {code} {title}／{artist}  lines {len(lines) - n_cue}  cues {n_cue}')


if __name__ == '__main__':
    main()
