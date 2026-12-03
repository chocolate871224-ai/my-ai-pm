# one-off: hover-card note drops web links and a line that only repeats the 📍 place
p = '/Users/c.syuanyu/Downloads/ai-pm-starter-main/99_TEMP/todo/todo_module.js'
s = open(p, encoding='utf-8').read()
old = "(e.note?'<div class=\"ct-r ct-n\"><span>📝</span>'+esc(e.note)+'</div>':'')"
assert s.count(old) == 1
s = s.replace(old, "(ctNote(e)?'<div class=\"ct-r ct-n\"><span>📝</span>'+esc(ctNote(e))+'</div>':'')")
helper = r'''/* hover-card note: drop web links (long map / ticket URLs) and a line that only repeats the 📍 place */
function ctNote(e){var place=String(e.loc||'').split(/[,，|｜]/)[0].trim();
  return String(e.note||'').split('\n').map(function(l){return l.replace(/(https?:\/\/|www\.)\S+/g,'').trim()})
    .filter(function(l){if(!/[A-Za-z0-9㐀-鿿]/.test(l))return false;return !(place.length>=2&&l.indexOf(place)>=0)}).join('\n').trim()}
'''
i = s.index('function deskCall(')
s = s[:i] + helper + s[i:]
open(p, 'w', encoding='utf-8').write(s)
print('patched')
