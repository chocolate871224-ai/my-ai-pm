p = '2_Project/Wens工作台/README.md'
s = open(p, encoding='utf-8').read()
old = '**目前最新檔案 id `1wseky8uJOTAWa2FgXBbfl4HZwclaanpg`（12/3 19:34：'
new = ('**目前最新檔案 id `1pOc3y1jcNHNISBX_B7rC4QcpVScckyjs`（12/3 20:46：①併單卡點開改成「各筆貨態疊在上面＋品項合成一份清單」，不再分第幾筆，收起也不寫第幾筆（她要求）；'
       '②全家物流：訂單「取貨」欄以「全家」開頭＝取貨顯示全家、單號叫「物流編號」、查貨態連 FamiPort 查詢頁（`99_TEMP/basket/om_fami.js`）；只有單號也會顯示貨態；'
       '三明治自己來（o2）載入時自動補物流編號 16356186259、取貨全家、寄出日＝出貨日 12/2（famiFill，12/20 前有效、可重複執行）。測試 todo/cdp_fami_test.cjs、cdp_mg_edit.cjs。'
       '前一版 `1wseky8uJOTAWa2FgXBbfl4HZwclaanpg`（12/3 19:34：')
assert s.count(old) == 1
s = s.replace(old, new)
s = s.replace('前一版 `1PqOJnvG9kTM8eYXpfY1md7N97K8bfR1g`（12/3 19:04：', '更早一版 `1PqOJnvG9kTM8eYXpfY1md7N97K8bfR1g`（已移到舊版資料夾；12/3 19:04：', 1)
open(p, 'w', encoding='utf-8').write(s)
print('readme ok')
