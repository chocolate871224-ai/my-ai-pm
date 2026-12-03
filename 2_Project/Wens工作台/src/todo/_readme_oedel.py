p = '2_Project/Wens工作台/README.md'
s = open(p, encoding='utf-8').read()
old = '**目前最新檔案 id `1pOc3y1jcNHNISBX_B7rC4QcpVScckyjs`（12/3 20:46：'
new = ('**目前最新檔案 id `1fLlQV0JCSO8tidmefMH7lVDYvXm_lNDw`（12/4 00:08：訂單 ✎ 修改表每個品項多 🗑（點一下變「刪？」再點才刪，提示有復原），併單卡也能刪被併那筆的品項；'
       '`99_TEMP/basket/mg_order.js` 尾段 oeditHTML 包裝＋`.oe-del`，測試 todo/cdp_mg_del.cjs。cdp_tcat_test／cdp_nlrt_test 改用當天日期（不再寫死 12/3）。'
       '前一版 `1pOc3y1jcNHNISBX_B7rC4QcpVScckyjs`（12/3 20:46：')
assert s.count(old) == 1
s = s.replace(old, new)
s = s.replace('前一版 `1wseky8uJOTAWa2FgXBbfl4HZwclaanpg`（12/3 19:34：', '更早一版 `1wseky8uJOTAWa2FgXBbfl4HZwclaanpg`（已移到舊版資料夾；12/3 19:34：', 1)
open(p, 'w', encoding='utf-8').write(s)
print('readme ok')
