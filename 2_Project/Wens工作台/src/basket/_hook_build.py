# one-off: hook live_patches.py into build_basket.py
import os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build_basket.py')
s = open(p).read()
assert 'LIVE' not in s
s = s.replace("import os, re\n", "import os, re, sys\nimport importlib.util\nLIVE = '--live' in sys.argv\n", 1)
a = 's = rep("try{here=localStorage'
assert s.count(a) == 1
hook = ("_sp = importlib.util.spec_from_file_location('live_patches', os.path.join(here, 'live_patches.py')); LP = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(LP)\n"
        "s, mod = LP.fix_all(s, mod)\n"
        "if LIVE: mod = LP.live_only(here, mod)\n")
s = s.replace(a, hook + a, 1)
i = s.index('s = rep("fetch(\'bagel-sample.json\')')
w = "open(os.path.join(root, 'bagel-basket.html'), 'w').write(s)"
j = s.index(w)
s = s[:i] + "if not LIVE:\n    " + s[i:j] + "open(os.path.join(root, 'interaction-demo.html' if LIVE else 'bagel-basket.html'), 'w').write(s)" + s[j + len(w):]
open(p, 'w').write(s)
print('hooked')
