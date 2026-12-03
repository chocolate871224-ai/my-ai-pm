p = '99_TEMP/todo/cdp_fill_test.cjs'; s = open(p, encoding='utf-8').read()
a = s.index("    const o = await ev(`JSON.parse(window.__st().TD.find(t=>t.id==='tx').sub)`);")
b = s.index("    await touch('[data-topen=\"tx\"] .tt-t');")
new = r'''    const o = await ev(`JSON.parse(window.__st().TD.find(t=>t.id==='tx').sub)`);
    const all = o.secs.flatMap(s => s.items.map(i => i.t)).join('|');
    ok(o.v === 'syn-full-1' && /生活照電子檔與自我介紹/.test(all) && /勞工體檢/.test(all) && /台新銀行臺幣活儲帳戶影本/.test(all) && /離職證明/.test(all), th + ': full list in place');
    ok(o.info.some(x => /員工出入口/.test(x)) && o.info.some(x => /兩週內/.test(x)), th + ': entrance + deadline info');
    ok(o.secs.find(s => /Email/.test(s.h)).items[0].done === 1 && o.secs[0].items[0].done === 1, th + ': her ticks kept (半身照, 回覆)');
    await ev(`(()=>{const x=window.__st();window.__got({todos:x.TD,mails:x.MAILS,worklog:[],reads:x.RD,meta:x.meta});return 1})()`);
    ok((await ev(`JSON.parse(window.__st().TD.find(t=>t.id==='tx').sub).secs.length`)) === o.secs.length, th + ': not replaced twice');
    const cnt = await ev(`document.querySelector('[data-tid="tx"]').innerText`);
    ok(/準備 \d+\/22/.test(cnt), th + ': list count now /22 ' + cnt.replace(/\s+/g, ' ').slice(0, 80));
'''
s = s[:a] + new + s[b:].replace("shot('fill-'", "shot('full-'")
open('99_TEMP/todo/cdp_full_test.cjs', 'w', encoding='utf-8').write(s); print('ok')
