import json
p = '99_TEMP/todo/dl_page.js'; s = open(p, encoding='utf8').read()
a = "  (typeof OM !== 'undefined' && OM || []).forEach(function (o) { if (o && o.arr === iso) D.tl.push({t: (o.shop || '包裹') + ' 到店', tm: '', src: 'pkg'}); });"
if a in s:
    s = s.replace(a, "  var pk = {};\n  (typeof OM !== 'undefined' && OM || []).forEach(function (o) { var dd = o && (o.kind === 'arrive' ? o.d : o.arr); if (dd !== iso) return; var nm = (o.shop || '包裹') + ' 到店'; if (pk[nm]) return; pk[nm] = 1; D.tl.push({t: nm, tm: '', src: 'pkg'}); });")
    open(p, 'w', encoding='utf8').write(s)
src = open('2_Project/Wens工作台/mockups/_dx_real.js', encoding='utf8').read()
d = json.loads(src[src.index('{'):src.rstrip().rstrip(';').rindex('}') + 1])
rv5 = "😄 今天沒做什麼事情但感覺很快就過完了一天，前幾天因為下午就排事情，所以其實沒睡多久就起床了\n\n今天比較沒什麼壓力就睡到中午，久違的在家吃煮，這樣的日子可能也不多了，所以開了最期待的瓜瓜，但好像太期待了，其實吃起來就很像山珼，就邊吃邊重灌電腦，很多檔案資料軟體要重新設定下載，然後Claude額度也不我用完了就趕快收收去健身房，一進去花了一些時間拉筋，最近起床沒拉筋，身體就超級緊，慢慢練完後，想去西門町和Yoyo吃鍋，使出12月的第一個壽星卡，吃超飽熱量爆炸，但還行，就是行程很舒服的一天..."
d['worklog'] = [{'d': '2026-12-05', 's': '復盤', 't': rv5, 'src': 'me', 'key': '', 'edited': True},
                {'d': '2026-12-05', 's': '感恩', 't': '被請吃飯', 'src': 'me', 'key': '', 'edited': True},
                {'d': '2026-12-04', 's': '完成', 't': '寄信給 分工合作股份有限公司：有關勞保退保及相關文件辦理事宜', 'src': 'mail', 'key': 'mail:x1', 'tm': '12:42'}] + d['worklog']
d['om'] = [{'id': 'a1', 'kind': 'arrive', 'd': '2026-12-05', 'shop': '三明治自己來'}, {'id': 'a2', 'kind': 'arrive', 'd': '2026-12-04', 'shop': '三明治自己來'}]
open('2_Project/Wens工作台/mockups/_dx_real_dl.js', 'w', encoding='utf8').write('window.__dxData=' + json.dumps(d, ensure_ascii=False) + ';')
print('ok', [(w['d'], w['s']) for w in d['worklog']])
