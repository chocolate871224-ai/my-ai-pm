p = '99_TEMP/todo/dl_page.js'; s = open(p, encoding='utf8').read()
R = [
    ("    if (x.src === 'me' || !WL_LIFE.test(x.t || '')) D.work.push(", "    // 12/6 ＋補一筆 rows (s 紀錄) are for the timeline only; the work part keeps work\n    if (x.s !== '紀錄' && (x.src === 'me' || !WL_LIFE.test(x.t || ''))) D.work.push("),
    ("    D.tl.push({t: t, tm: x.tm || '', src: x.src || 'me', k: k});", "    D.tl.push({t: t, tm: x.tm || '', src: x.src || 'me', k: k, note: x.s === '紀錄'});"),
    ("var ic = DL_SRC[e.src] || DL_SRC.me, life = e.src !== 'todo' && WL_LIFE.test(e.t || '');", "var ic = DL_SRC[e.src] || DL_SRC.me, life = e.note || e.src === 'pkg' || (e.src !== 'todo' && WL_LIFE.test(e.t || ''));"),
    ("day.items.push({s: '完成', t: v, src: 'me', key: '', edited: true, hide: false, tm: iso === isoD(TODAY) ? dlNow() : ''});", "day.items.push({s: '紀錄', t: v, src: 'me', key: '', edited: true, hide: false, tm: iso === isoD(TODAY) ? dlNow() : ''});"),
    ("'</span><span class=\"dl-ml\">那天的心情</span>'", "'</span><span class=\"dl-ml\">' + (D.d === isoD(TODAY) ? '今天' : '那天') + '的心情</span>'"),
]
for a, b in R:
    assert s.count(a) == 1, a[:50]; s = s.replace(a, b)
open(p, 'w', encoding='utf8').write(s); print('ok')
