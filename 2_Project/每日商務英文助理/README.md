# 每日商務英文助理

每天從流行音樂產業新聞挑一篇，整理成商務英文講義，寄到 Gmail。
做法參考 Amber 老師的「每日日文新聞助理」（Cowork + 排程）。

## 檔案

| 檔案 | 用途 | 放進 Cowork Project？ |
|------|------|------|
| `SOP.md` | 每天的工作流程與檢查點 | ✅ 上傳到 Project 文件區 |
| `信件格式.md` | 講義信件的版面規範＋HTML 範本（定稿：電子報版＝11/11 No. 002 最終寄出版；11/13 更正） | ✅ 上傳到 Project 文件區 |
| `排程指示.md` | 貼進「Scheduled → New task」的 prompt | 貼進排程 |

## 設定進度

- [x] Step 1　建資料夾
- [x] Step 2　寫 SOP
- [ ] Step 3　Claude 桌面版 → Cowork → 新增 Project「每日商務英文助理」，Instructions 填：`你是 Echo，我的每日音樂產業商務英文助理。`
- [ ] Step 4　上傳 `SOP.md`、`信件格式.md` 到 Project；確認 Gmail 連接器已開
- [x] Step 5　手動跑一次（2026-11-09 草稿試跑、2026-11-11 正式寄出），`信件格式.md` 已定稿
  - 寄件帳號：iamsyuanyu.chen@gmail.com（Gmail 連接器）→ 收件：chocolate871224@gmail.com
- [x] Step 6　設定排程 → 2026-11-13 改用 Claude 雲端排程（不走 Cowork）：每天 08:00（台北）
  - Routine：https://claude.ai/code/routines/trig_01JK76Dyn3z3sGXRQPfp9ewi
  - SOP 與信件格式已寫進排程 prompt（雲端讀不到本機檔）；**改 SOP／格式時要同步更新排程 prompt**
  - 雲端沒有瀏覽器：IQ Magazine 若 403 會跳過，只用 Hypebot／That Eric Alper
- [ ] Step 7　連續收件一週，把不滿意的地方寫回 SOP

## 新聞來源

| 優先序 | 網站 | 狀況（2026-11-09 測試） |
|------|------|------|
| 1 | https://www.hypebot.com/ | 讀得到，產業／商業分析最多 |
| 2 | https://www.iqmagazine.com/ | 擋自動抓取（403），要用瀏覽器開 |
| 3 | https://www.thatericalper.com/ | 讀得到，新歌發行較多，要挑產業類 |
