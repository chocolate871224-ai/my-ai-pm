p = '2_Project/Wens工作台/README.md'; s = open(p, encoding='utf8').read()
a = '**12/6 14:59 上線** `1PyE_p87cy0OJZl5ex2XXriMLKlP2e4iG`'
assert s.count(a) == 1
s = s.replace(a, '**12/6 16:24 上線** `1vJejzO5XUesCRZ1UDvMMp08dCza9PYUn`（p1625dl.html，sha256 da7ffd4c…；Daily log：工作日誌改名、每天可開合只看日期＋心情、時間軸自動（行事曆／寄出的信／待辦打勾／包裹／待閱讀）、工作日誌／復盤／三件感恩、🌙 寫今天、＋補一筆；今天頁心情改成 🧡🫶🏻🙂‍↔️🫩🤬；1DMm0N 已移到舊版資料夾；Code.gs 要貼新版：工作日誌多存時間 tm、待辦存完成時間 at、待閱讀存加入時間 at、SCHEMA v20）。前一版 ' + a.replace('**12/6 14:59 上線** ', '12/6 14:59 '))
open(p, 'w', encoding='utf8').write(s); print('ok')
