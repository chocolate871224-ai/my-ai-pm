// desk_seed.json = the sample to-dos and November work log in todo_module.js (her real data, 11/25)
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, 'todo_module.js'), 'utf8');
const grab = (name) => { const a = src.indexOf('var ' + name + '='); const b = src.indexOf(';\n', a); return vm.runInNewContext(src.slice(a + name.length + 5, b)); };
const todos = grab('TD_SAMPLE').map(t => ({ id: t.id, t: t.t, due: t.due || '', cat: t.cat, src: t.src, mail: '', done: t.done || '' }));
const worklog = [];
grab('WL_SAMPLE').forEach(d => d.items.forEach(x => worklog.push({ d: d.d, s: x.s, t: x.t, src: x.src, key: '', edited: false, hide: false })));
fs.writeFileSync(path.join(__dirname, 'desk_seed.json'), JSON.stringify({ todos, worklog }));
console.log('seed', todos.length, worklog.length);
