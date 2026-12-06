p = '2_Project/Wens工作台/README.md'; s = open(p, encoding='utf8').read()
a = '**12/6 16:24 上線** `1vJejzO5XUesCRZ1UDvMMp08dCza9PYUn`'
assert s.count(a) == 1
s = s.replace(a, '**12/6 16:40 上線** `1MK__MjRqA7wBBpaT0NqemtRSnVM6NaNP`（p1641nosearch.html，sha256 b95c177c…；拿掉左側欄沒有功能的搜尋框；1PyE_p 已移到舊版資料夾）。前一版 12/6 16:24 `1vJejzO5XUesCRZ1UDvMMp08dCza9PYUn`')
open(p, 'w', encoding='utf8').write(s); print('ok')
