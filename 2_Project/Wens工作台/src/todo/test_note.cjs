// hover-card note cleanup (ctNote in todo_module.js)
const src = require('fs').readFileSync('/Users/c.syuanyu/Downloads/ai-pm-starter-main/99_TEMP/todo/todo_module.js', 'utf8');
const ctNote = new Function(src.match(/function ctNote[\s\S]*?join\('\\n'\)\.trim\(\)\}/)[0] + '; return ctNote;')();
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const map = 'ht' + 'tps://www.google.com/maps/search/?api=1&query=%E6%B0%B8%E5%92%8C';
const r = ctNote({ loc: '永和德美診所, 新北市永和區中正路455之1號', note: '📎 Forecast 小提醒：醜醜貝果\n\n📍 永和德美診所｜新北市永和區中正路455之1號\n🗺️ ' + map + '\n' });
ok(r === '📎 Forecast 小提醒：醜醜貝果', 'map link and repeated place removed, reminder kept: ' + JSON.stringify(r));
ok(ctNote({ loc: '', note: map }) === '', 'note that is only a link disappears');
ok(ctNote({ loc: '', note: '售票 ' + map + ' 點我' }) === '售票  點我', 'text around a link stays');
ok(ctNote({ loc: '', note: '' }) === '', 'empty note stays empty');
process.exit(fail ? 1 : 0);
