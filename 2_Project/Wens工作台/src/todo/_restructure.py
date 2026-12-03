# one-off: build_basket applies desk_patches; build_todo keeps only the mockup-only bits
import os, re
here = os.path.dirname(os.path.abspath(__file__))
bb = os.path.join(here, '..', 'basket', 'build_basket.py')
s = open(bb, encoding='utf-8').read()
a = "if not LIVE:\n"
assert s.count(a) == 1
s = s.replace(a, ("_sp2 = importlib.util.spec_from_file_location('desk_patches', os.path.join(here, '..', 'todo', 'desk_patches.py')); DP = importlib.util.module_from_spec(_sp2); _sp2.loader.exec_module(DP)\n"
                  "s = DP.apply(s)  # to-do + mail, work log, calendar hover, eaten category (11/25)\n") + a, 1)
open(bb, 'w', encoding='utf-8').write(s)

bt = os.path.join(here, 'build_todo.py')
t = open(bt, encoding='utf-8').read()
a = t.index('# calendar: every event chip')
b = t.index('# real Google Calendar events')
t = t[:a] + t[b:]
t = t.replace("mod = open(os.path.join(here, 'todo_module.js'), encoding='utf-8').read()\ncss = open(os.path.join(here, 'todo.css'), encoding='utf-8').read()\n", "")
a = t.index("j = s.rindex('</style>')")
b = t.index("open(os.path.join(root, 'todo-mail.html')")
t = t[:a] + t[b:]
t = t.replace("# Mockup 11/25: mockups/todo-mail.html = live page (interaction-demo.html) + to-do/mail, work log, calendar tip, eaten category.",
              "# Mockup 11/25: mockups/todo-mail.html = live page (interaction-demo.html, already has the to-do module) + her real calendar month and bagel data.")
open(bt, 'w', encoding='utf-8').write(t)
print('ok')
