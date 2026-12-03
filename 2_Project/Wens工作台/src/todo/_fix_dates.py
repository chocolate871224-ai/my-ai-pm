"""Make the 12/3 tests use the real date instead of a hard-coded 2026-12-03 (幾號前 default = today + 7)."""
HEAD = ("const _d0 = new Date(); const _iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');\n"
        "const TODAY_ISO = _iso(_d0), WEEK_ISO = _iso(new Date(_d0.getFullYear(), _d0.getMonth(), _d0.getDate() + 7));\n"
        "const WEEK_MD = (new Date(_d0.getFullYear(), _d0.getMonth(), _d0.getDate() + 7).getMonth() + 1) + '/' + new Date(_d0.getFullYear(), _d0.getMonth(), _d0.getDate() + 7).getDate();\n")


def fix(p, pairs):
    s = open(p, encoding='utf-8').read()
    if 'TODAY_ISO' not in s:
        i = s.index('\n') + 1
        s = s[:i] + HEAD + s[i:]
    for a, b in pairs:
        assert a in s, (p, a)
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)
    print('fixed', p)


fix('99_TEMP/todo/cdp_tcat_test.cjs', [
    ("pre.v === '2026-12-10'", "pre.v === WEEK_ISO"),
    ("r.due === '2026-12-10' && r.sub === '{\"by\":1}' && r.pill === '12/10 前'", "r.due === WEEK_ISO && r.sub === '{\"by\":1}' && r.pill === WEEK_MD + ' 前'"),
    ("t.due<='2026-12-03'", "t.due<='${TODAY_ISO}'"),
    ("r.due === '2026-12-03' && r.by === ''", "r.due === TODAY_ISO && r.by === ''"),
    ("r.d === '2026-12-10'", "r.d === WEEK_ISO"),
    (".due`) === '2026-12-03'", ".due`) === TODAY_ISO"),
])
fix('99_TEMP/todo/cdp_nlrt_test.cjs', [
    ("/^2026-12-03$/.test(p2.read)", "p2.read === TODAY_ISO"),
])
