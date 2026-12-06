p = '99_TEMP/basket/build_basket.py'; s = open(p, encoding='utf8').read()
a = "_nb('ea_amt.js') + '\\n'"; assert s.count(a) == 1; s = s.replace(a, a + " + _nb('oa_amt.js') + '\\n'")
b = "_nb('fr_drag.css') + '\\n'"; assert s.count(b) == 1; s = s.replace(b, b + " + _nb('oa_amt.css') + '\\n'")
open(p, 'w', encoding='utf8').write(s); print('ok')
