# test-only: give the preview page a way for cdp tests to read the page's inner functions (never goes into gas/Index.html)
p = '2_Project/Wens工作台/mockups/_preview_tmp.html'
s = open(p, encoding='utf-8').read()
a = 'window.__imp=function(x){importState(x);render()};'
assert s.count(a) == 1
if 'window.__in=' not in s:
    s = s.replace(a, a + 'window.__in=function(c){return eval(c)};', 1)
open(p, 'w', encoding='utf-8').write(s)
print('hooked')
