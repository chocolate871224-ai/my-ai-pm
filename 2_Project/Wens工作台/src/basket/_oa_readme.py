p = '2_Project/Wens工作台/README.md'; s = open(p, encoding='utf8').read()
a = '**12/6 16:40 上線** `1MK__MjRqA7wBBpaT0NqemtRSnVM6NaNP`'
assert s.count(a) == 1
s = s.replace(a, '**12/6 17:53 上線** `1BCyEwXCBpw1CrKnDgRotVuK2b2bgn7Qc`（p1745oa.html，sha256 a3f0c3a1…；貝果頁製作中／待取貨的訂單卡片顯示金額：收合顯示總額、打開每項金額＋小計＋運費＝共、沒填單價會提示；示意 https://claude.ai/artifact/4M3ipqZ1s3uGYVTuJj9u1x；1vJejz 已移到舊版資料夾）。前一版 12/6 16:40 `1MK__MjRqA7wBBpaT0NqemtRSnVM6NaNP`')
open(p, 'w', encoding='utf8').write(s); print('ok')
