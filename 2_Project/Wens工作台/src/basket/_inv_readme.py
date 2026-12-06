p = '2_Project/Wens工作台/README.md'; s = open(p, encoding='utf8').read()
a = '**12/6 17:53 上線** `1BCyEwXCBpw1CrKnDgRotVuK2b2bgn7Qc`'
assert s.count(a) == 1
s = s.replace(a, '**12/6 18:50 上線** `1I6QYgORPDuACwMxyE_Me9FaiJgOB3pUf`（p1850inv.html，sha256 0e5f1b7f…；打開的訂單卡片在併單旁多「🧾 發票列印」，照卡片現在的品項／數量／單價／運費再印一次收據並存到進貨單資料夾，下方按鈕改「收好了」；示意 https://claude.ai/artifact/AdUCocuD19pV5j6uhhEZLw；1MK__M 已移到舊版資料夾）。前一版 12/6 17:53 `1BCyEwXCBpw1CrKnDgRotVuK2b2bgn7Qc`')
open(p, 'w', encoding='utf8').write(s); print('ok')
