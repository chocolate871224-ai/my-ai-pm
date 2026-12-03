// 面交／自取 orders never count as 運送中 (base.html meetup / shipped / meetLabel)
const src = require('fs').readFileSync('/Users/c.syuanyu/Downloads/ai-pm-starter-main/99_TEMP/basket/base.html', 'utf8');
const grab = n => src.match(new RegExp('function ' + n + '\\([^)]*\\)\\{.*\\}'))[0];
const TODAY = new Date(2026, 10, 27);
const pad = n => String(n).padStart(2, '0');
eval(['md', 'parseD', 'isoD', 'meetup', 'shipped', 'meetLabel'].map(grab).join('\n'));
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
ok(!shipped({ date: '2026-11-27', pickup: '面交' }), '面交 on its day is not 運送中');
ok(!shipped({ date: '2026-11-20', pickup: '自取' }), '自取 past its day is not 運送中');
ok(shipped({ date: '2026-11-26', pickup: '超商' }), '超商 past ship day is still 運送中');
ok(!shipped({ date: '2026-11-30', pickup: '超商' }), '超商 before ship day is not yet 運送中');
ok(meetLabel({ date: '2026-11-27', pickup: '面交' }) === '🤝 今天面交', 'today label');
ok(meetLabel({ date: '2026-12-01', pickup: '面交' }) === '🤝 12/1 面交', 'future label');
process.exit(fail ? 1 : 0);
