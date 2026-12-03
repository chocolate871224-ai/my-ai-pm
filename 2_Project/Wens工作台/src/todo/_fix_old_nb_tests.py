"""12/4 a filled note now opens to a read view (✎ for the editor): bring the older note tests in line."""


def fix(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, a[:60])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)
    print('fixed', p)


fix('99_TEMP/todo/cdp_nlrt_test.cjs', [
    ("const sh = await ev(`!!document.querySelector('.big-stars')`);",
     "const sh = await ev(`!!document.querySelector('.big-stars,.rv.nr')`);"),
    ("const x=document.querySelector('.rv-x,[data-rvclose],.fx .x');if(x)x.click();return 1})()`); await sleep(300);\n    // tap",
     "const x=document.querySelector('.rv-x,[data-rvclose],.fx .x,.nr-ic[data-fx=\"close\"]');if(x)x.click();return 1})()`); await sleep(300);\n    // tap"),
] if "// tap" in open('99_TEMP/todo/cdp_nlrt_test.cjs', encoding='utf-8').read().split("tapping a note opens its review sheet")[1][:400] else [
    ("const sh = await ev(`!!document.querySelector('.big-stars')`);",
     "const sh = await ev(`!!document.querySelector('.big-stars,.rv.nr')`);"),
])
fix('99_TEMP/todo/cdp_rb4_test.cjs', [
    ("document.querySelector('.nl-e[data-review=\"'+i+'\"]').click();return i})()`); await sleep(400);",
     "document.querySelector('.nl-e[data-review=\"'+i+'\"]').click();const ed=document.querySelector('[data-nr=\"edit\"]');if(ed)ed.click();return i})()`); await sleep(400);"),
])
s = open('99_TEMP/todo/cdp_undo_test.cjs', encoding='utf-8').read()
a = s.index("      const r = await ev(`(()=>{const im=document.querySelector('.rv-ico.has>img');")
b = s.index("      ok(cam === 1, tag + ' 換照片 still opens the picker');") + len("      ok(cam === 1, tag + ' 換照片 still opens the picker');")
s = s[:a] + """      // 12/4: a note with a photo opens to the read view; its photo opens the viewer; ✎ → the editor has 加照片
      const r = await ev(`(()=>{const p=document.querySelector('.rv.nr .nr-pi');if(!p)return {im:0};p.click();const lb=document.querySelector('.nr-vw img');return {im:1,lb:!!lb,w:lb?Math.round(lb.getBoundingClientRect().width):0}})()`);
      ok(r.im && r.lb && r.w > 200, tag + ' tap photo in the note → shown large ' + JSON.stringify(r));
      await sleep(200); await shot('undo-' + tag + '-photo');
      await ev(`document.querySelector('.nr-vx').click()`); await sleep(300);
      ok(await ev(`!document.querySelector('.nr-vw')&&!!document.querySelector('.rv.nr')`), tag + ' closing the photo keeps the note open');
      await ev(`document.querySelector('[data-nr="edit"]').click()`); await sleep(300);
      const cam = await ev(`!!document.querySelector('.rv.nr-edit .nr-add input[type=file]')`);
      ok(cam, tag + ' ✎ → editor can add photos');""" + s[b:]
open('99_TEMP/todo/cdp_undo_test.cjs', 'w', encoding='utf-8').write(s)
print('fixed undo')
