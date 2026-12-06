p = '99_TEMP/todo/desk.gs'; s = open(p, encoding='utf8').read()
a = "var tm = e.isAllDayEvent() ? '' : hm(e.getStartTime());"
assert s.count(a) == 1
s = s.replace(a, "var tm = e.isAllDayEvent && e.isAllDayEvent() ? '' : hm(e.getStartTime());")
open(p, 'w', encoding='utf8').write(s)
p = '99_TEMP/todo/test_dx_scan.cjs'; s = open(p, encoding='utf8').read()
R = [("ok(!wl.some(t => /貝果|w\\/BiBi/.test(t)), 'no bagel / friends rows');",
      "// 12/6 Daily log: life rows stay (the timeline shows them; the page keeps them out of the work part), and every row keeps its time\nok(wl.some(t => /貝果/.test(t)), 'life rows kept for the Daily log timeline');\nok(tables.worklog.filter(r => r.src === 'mail' || r.src === 'cal').every(r => /^\\d\\d:\\d\\d$/.test(r.tm || '')), 'calendar and mail rows keep HH:mm');"),
     ("ok(wl.some(t => /應徵 創作者商案業務/.test(t)) && !wl.some(t => /面交貝果時間/.test(t)), 'work mail kept, bagel mail skipped');",
      "ok(wl.some(t => /應徵 創作者商案業務/.test(t)) && wl.some(t => /面交貝果時間/.test(t)), 'work mail and life mail both kept');")]
for a, b in R:
    assert s.count(a) == 1, a[:40]; s = s.replace(a, b)
open(p, 'w', encoding='utf8').write(s); print('ok')
