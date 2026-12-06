p = '99_TEMP/basket/base.html'; s = open(p, encoding='utf8').read()
a = '    <label class="search" for="q"><svg class="ic"><use href="#i-search"/></svg><input id="q" type="search" placeholder="搜尋"></label>\n'
assert s.count(a) == 1; s = s.replace(a, '    <!-- 12/6 the sidebar search box did nothing; removed -->\n'); open(p, 'w', encoding='utf8').write(s)
p = '99_TEMP/todo/sb_fold.js'; s = open(p, encoding='utf8').read()
a = s[s.index('  // folded: the search icon'):s.index('  var _r = render;')]
s = s.replace(a, ''); open(p, 'w', encoding='utf8').write(s); print('ok')
