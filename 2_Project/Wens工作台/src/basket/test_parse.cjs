// Run from the project root: node 99_TEMP/basket/test_parse.cjs
const fs = require('fs');
const html = fs.readFileSync(process.cwd() + '/2_Project/Wens工作台/mockups/interaction-demo.html', 'utf8');
const grab = (start, end) => { const a = html.indexOf(start); return html.slice(a, html.indexOf(end, a)); };
const code = grab('function norm(s)', 'function parseList(') + grab('function parseList(', '\nfunction psum(');
const items = [{ brand: '派不賴', name: '伯爵藍莓', cat: 'filled' }], TODAY = new Date('2026-11-26'), here = '台北', pad = n => String(n).padStart(2, '0');
let pasteSrc = { source: 'resale' };
const parse = eval(code + ';parseList');
const T = {
  hers: "3️⃣瓜瓜\n桂花貝體/藍莓+茉莉綠乳酪$135\n4️⃣詹胖\n黑莓球夾心貝果（檸檬乳酪）$80\n柚香金萱球夾心貝果（蔓越莓乳酪）$80",
  old: "*雙日-伯爵藍莓乳酪優格丁*0.5 @85\n*瓜瓜-桂花乳酪*1 @80\n12/1面交",
  mixed: "台北冰箱\n派不賴：\n伯爵藍莓 x2 $90\n肉桂捲貝果 2顆\n瓜瓜 - 桂花乳酪 80元\n12/5 出貨\n1. 雙日\n原味貝果 $45 ×3\n貝果 x2",
  noprice: "詹胖\n黑莓球夾心貝果\n柚香金萱球夾心貝果",
  titled: "12/3 面交\n3️⃣瓜瓜\n桂花貝體$135\n4️⃣詹胖\n黑莓球夾心貝果 $80 2個"
};
for (const k in T) {
  console.log('== ' + k);
  parse(T[k]).forEach(s => {
    console.log(' [' + s.label + '] st=' + s.status + ' home=' + s.home + ' date=' + s.date + ' pk=' + (s.pickup || ''));
    s.rows.forEach(r => console.log('   ' + r.brand + ' | ' + r.name + ' | x' + r.qty + ' | $' + r.price));
  });
}
