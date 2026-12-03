# Mockup 11/25: mockups/todo-mail.html = live page (interaction-demo.html, already has the to-do module) + her real calendar month and bagel data.
# Run from the project root: python3 -I 99_TEMP/todo/build_todo.py
import os, re, json
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.join(here, '..', '..', '2_Project', 'Wens工作台', 'mockups')
s = open(os.path.join(root, 'interaction-demo.html'), encoding='utf-8').read()

def rep(old, new, s):
    assert s.count(old) == 1, ('not unique', old[:70], s.count(old))
    return s.replace(old, new)

# real Google Calendar events (chocolate871224, read 2026-11-25) instead of the sample month
EV = [
 ('2026-11-04T10:00', '2026-11-04T12:00', '🚗 大橋頭捷運站上車 → NTSO 霧峰', '捷運大橋頭站', '09:30 北投接導演 → 10:00 大橋頭捷運站接宣瑜 → 12:00 到達 NTSO'),
 ('2026-11-04T12:00', '2026-11-04T16:30', 'NTSO 交響派對｜團練 Day1', '國立臺灣交響樂團（台中霧峰）', '13:00 樂團 60min／14:30 起歌手：旺福、戴佩妮、謝宇威＋曾昱嘉'),
 ('2026-11-05T13:00', '2026-11-05T16:00', 'NTSO 交響派對｜團練 Day2', '國立臺灣交響樂團（台中霧峰）', '歌手：范逸臣、曹雅雯；17:00 舞監、18:00 導演、19:00 VJ'),
 ('2026-11-06T11:00', '2026-11-06T11:15', '回覆三創面試邀約（確認出席）', '', 'HR 要求 11/06 內回覆'),
 ('2026-11-06T14:00', '2026-11-06T21:30', 'NTSO 交響派對｜總彩排', '南藝院藝文廣場', '18:30–21:30 總彩排 3 小時'),
 ('2026-11-07T15:00', '2026-11-07T21:15', 'NTSO 交響派對｜演出日進場・跳彩', '南藝院藝文廣場', '19:00–21:00 正式演出'),
 ('2026-11-09T18:00', '2026-11-09T18:30', '截止：寄出三創「應徵資料表」Word 檔', '', '一定要 Word 檔（.docx）'),
 ('2026-11-10', '2026-11-11', '去台中', '台中', ''),
 ('2026-11-11T14:30', '2026-11-11T15:30', '健身課', '', ''),
 ('2026-11-11T19:30', '2026-11-11T21:00', '晚餐🍲 yoyo', '', ''),
 ('2026-11-12T14:00', '2026-11-12T15:30', '三創生活｜面試', '台北市中正區市民大道三段二號 11F（三創生活園區）', '建議 13:40 前到，11F 梯廳打給人資部'),
 ('2026-11-15T20:00', '2026-11-15T21:30', '💻 DRAFT 直播｜通關密語 20270101', '', '不提供回放，要準時看'),
 ('2026-11-16T12:00', '2026-11-16T12:30', '回傳穩立「人員資料表」Excel', '', ''),
 ('2026-11-16T13:40', '2026-11-16T15:10', '迷信📿 Bibi', '台北市大同區迪化街一段280巷7號', ''),
 ('2026-11-17T14:00', '2026-11-17T15:30', '穩立企業｜面試（演唱會／展演活動專案執行）', '台北市南港區南港路三段50巷12號5樓（穩立國際關係企業）', '記得帶原子筆，面談可能有測驗'),
 ('2026-11-18T13:30', '2026-11-18T14:30', '🏋️ 健身課', '', ''),
 ('2026-11-19T12:40', '2026-11-19T13:10', '🥯 中正紀念堂面交 YOLAN 貝果｜帶 $250', '中正紀念堂', '泰茶奶蓋 $120、紅烏龍可可 $130，記得帶現金'),
 ('2026-11-20T17:00', '2026-11-20T20:00', '🥯 拿林氏貝果', '台北市中山區建國北路3段113巷31弄23號1樓', '20:30 前拿完往台北車站移動，帶保冷袋'),
 ('2026-11-20T21:31', '2026-11-20T23:05', '🚄 高鐵 台北→左營｜9車13C', '高鐵台北站', '還沒取票，上車前在 App 點「立即取票」'),
 ('2026-11-21T14:30', '2026-11-21T15:30', '好享貝果', '高雄市苓雅區林泉里和平一路143-2號', ''),
 ('2026-11-22T11:30', '2026-11-22T12:30', 'cafe w/嘉嘉', 'NOI Cafe（高雄左營）', ''),
 ('2026-11-24T17:00', '2026-11-24T17:15', '📞 打給雞老二改時間', '', ''),
 ('2026-11-25T12:30', '2026-11-25T13:30', 'Reservation at 輕井澤鍋物 台南店', '', ''),
 ('2026-11-26T11:30', '2026-11-26T12:30', '取崧鹿家麵包', '高雄市前鎮區二聖一路256號', '自取；蛋黃酥單入 ×10；取貨時段 11:00–19:00'),
 ('2026-11-26T19:30', '2026-11-26T20:30', '鼎泰豐晚餐', '高雄巨蛋鼎泰豐 B1', ''),
 ('2026-11-27T17:00', '2026-11-27T18:00', '🥯 自取貝果（已付款）｜按門鈴報姓名', '高雄市仁武區赤富街15巷9號', '門鈴在 9 號門牌下方，要先打開蓋子；2 分鐘沒回應就打電話'),
 ('2026-12-02', '2026-12-03', '🥯 貝果出貨（三姨ㄟ早餐店）', '', '酸種酵香空貝 3 入 ×2、岩燒起司夏威夷乳酪 ×1'),
 ('2026-12-04T14:30', '2026-12-04T15:30', '💼 穩立企業面試', '台北市南港區南港路三段50巷12號5樓', '職缺：演唱會／展演活動專案執行；無法準時到要提前通知'),
]
evs = []
for a, b, t, loc, note in EV:
    allday = 'T' not in a
    evs.append(dict(t=t, s=a if not allday else a + 'T00:00', e=b if not allday else b + 'T00:00', all=allday, k='me', loc=loc, note=note))
cals = [dict(k='me', label='個人（chocolate871224）', id='me', w=1, color='#7A3FC4'), dict(k='work', label='💼 Work', id='work', w=1, color='#2f6fd6')]
a = s.index('function calSample(){')
b = s.index('function calPage(){', a)
s = s[:a] + 'function calSample(){return ' + json.dumps(dict(events=evs, cals=cals), ensure_ascii=False) + '}\n' + s[b:]

# her real bagel data for the eaten-category demo
s = rep("fetch('bagel-sample.json').then(function(r){return r.ok?r:fetch('../bagel-sample.json')})", "fetch('real-state.json')", s)
open(os.path.join(root, 'todo-mail.html'), 'w', encoding='utf-8').write(s)
js = max(re.findall(r'<script>(.*?)</script>', s, re.S), key=len)
open(os.path.join(here, 'chk.js'), 'w', encoding='utf-8').write(js)
print('built', len(s))
