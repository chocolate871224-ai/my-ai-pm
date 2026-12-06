# 12/6: remove the 「用這份清單更新全部狀態」 button (it wiped her data); keep only 新增 + the price reading fix
import os
D = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(D, 'base.html'); s = open(p, encoding='utf-8').read()
a = """'<button type="button" class="btn" data-act="paste-replace"><span class="e" aria-hidden="true">🔄</span> 用這份清單更新全部狀態</button>'+
      '<p class="note">「更新全部狀態」：清單上沒有、原本在冰箱裡的，會記成吃掉了。按錯可以復原。</p></div>';"""
assert s.count(a) == 1
s = s.replace(a, "'</div>'; /* 12/6 the replace-all button wiped her data; removed, 新增 only */")
b = "    if(a==='paste-replace'){applyParsed(true);return}\n"
assert s.count(b) == 1
s = s.replace(b, "")
open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(D, 'pq_safe.js'); s = open(p, encoding='utf-8').read()
i = s.index('var _pqApply'); j = s.index('var _pqParse')
s = s[:i] + "/* 12/6 later: she called the replace-all button useless after it wiped her data. The button and its handler are gone from\n   base.html, so applyParsed(true) can no longer be reached. Only the price reading below stays. */\n" + s[j:]
k = s.index('// 4) a list'); s = s[:k]
open(p, 'w', encoding='utf-8').write(s)
print('ok')
