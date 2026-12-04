p = '99_TEMP/todo/cdp_rp_test.cjs'
s = open(p, encoding='utf-8').read()


def R(a, b):
    global s
    assert s.count(a) == 1, a[:70]
    s = s.replace(a, b, 1)


R("st.every(r => r.cat === '工具' && r.note.startsWith('〔誰給的〕心如 · JUNORI Design Studio|嗨嗨')),\n      T + ' saved 2 rows, edited title, whole message in 筆記 '",
  "st.every(r => r.cat === '工具' && r.note.startsWith('〔誰給的〕心如 · JUNORI Design Studio|')) && st.find(r => r.site === 'drive.google.com').note.includes('|嗨嗨'),\n      T + ' new drive row + her old github row (was 「github.com 的連結」) gets the title and 心如, keeping her old 筆記 '")
R("const DUE = iso(", "const DUE2 = iso(new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + 2)), DUE2MD = (+DUE2.slice(5, 7)) + '/' + (+DUE2.slice(8));\nconst DUE = iso(")
R("    await ev(`location.hash='#today'`); await sleep(500);",
  "    await ev(`location.hash='#today'`); await sleep(500);\n"
  "    const far = await ev(`[...document.querySelectorAll('.hm-rd .hm-link')].map(a=>a.innerText.replace(/\\\\s+/g,' '))`);\n"
  "    ok(!far.some(x => /⏰/.test(x)), T + ' 今天: a link due in 7 days is not pushed up yet ' + JSON.stringify(far));\n"
  "    await ev(`(()=>{const r=window.__st().RD.find(r=>/psee/.test(r.url));r.note=r.note.replace(/〔期限〕\\\\S+/,'〔期限〕${DUE2}');location.hash='#reading';return 1})()`); await sleep(300);\n"
  "    await ev(`location.hash='#today'`); await sleep(500);")
R("ok(hm.length && /進度表/.test(hm[0]) && hm[0].includes(DUEMD + ' 前'), T + ' 今天 lists the expiring link first '",
  "ok(hm.length && /進度表/.test(hm[0]) && hm[0].includes(DUE2MD + ' 前・還有 2 天'), T + ' 今天: due in 2 days → listed first with its 期限 '")
open(p, 'w', encoding='utf-8').write(s)
print('ok')
