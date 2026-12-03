p = '99_TEMP/todo/cdp_mg_track.cjs'
s = open(p, encoding='utf-8').read()


def rep(a, b):
    global s
    assert s.count(a) == 1, a[:50]
    s = s.replace(a, b)


rep("/第 2 筆 12\\/2 已寄出/", "/12\\/2 已寄出/")
rep("pars:[...x.querySelectorAll('.mg-par')].map(p=>({h:p.querySelector('.mg-ph').textContent,",
    "lists:x.querySelectorAll('.oc-items').length,all:[...x.querySelectorAll('.oc-it .nm')].map(n=>n.textContent).join('、'),pars:[...x.querySelectorAll('.mg-par')].map(p=>({h:'',")
rep("""    ok(p.length === 2 && /第 1 筆/.test(p[0].h) && /第 2 筆/.test(p[1].h) && /CM-TEST-2/.test(p[1].h), T + ' open: one block per parcel ' + JSON.stringify(p.map(x => x.h)));
    ok(p[1].steps === 4 && p[1].track && p[1].look, T + ' parcel 2 has its own 貨態 steps, 單號 and 查貨態 ' + JSON.stringify(p[1]));
    ok(/薰衣草/.test(p[0].items) && p[1].items === '伯爵奶茶貝果（測試）', T + ' each parcel lists its own items ' + JSON.stringify(p.map(x => x.items)));""",
    """    ok(p.length === 1 && p[0].steps === 4 && p[0].track && p[0].look, T + ' open: the sent parcel shows its 貨態 steps, 單號 and 查貨態 ' + JSON.stringify(p));
    ok(c[0].lists === 1 && /薰衣草/.test(c[0].all) && /伯爵/.test(c[0].all), T + ' all items in one list ' + JSON.stringify(c[0].all));""")
open(p, 'w', encoding='utf-8').write(s)
print('patched')
