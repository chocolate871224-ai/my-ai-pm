// print what the parser makes of her real 三創 offer mail
const fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = {JSON, Object, String, Number, Date, Math, RegExp, parseInt, console};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'mailx.gs'), 'utf8'), ctx);
const d = ctx.mxDetail_(fs.readFileSync(path.join(__dirname, 'real_offer.txt'), 'utf8'));
console.log('INFO'); d.info.forEach(x => console.log('  ' + x));
d.secs.forEach(s => { console.log('## ' + s.h); s.items.forEach(i => console.log('  - ' + i.t + (i.sm ? '  〔' + i.sm + '〕' : ''))); });
