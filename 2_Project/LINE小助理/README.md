# Wen's小助理（LINE 雙向版）

在 LINE 講行程 → 寫進 Google 日曆；待買／完成／等收件 → 寫進「LINE 收件匣」試算表。
Wendy Daily Forecast（Claude 排程，每天 08:26）讀日曆＋收件匣，同步進「我的狀態」。

- 程式：[Code.gs](Code.gs)（整份取代 Apps Script 裡的舊程式）
- Forecast 要加的文字：[forecast-skill-patch.md](forecast-skill-patch.md)
- 示意圖：https://claude.ai/artifact/CcTxcTQwKEPfYTkdBrQRPf

## 安裝步驟（約 15 分鐘，照順序做）

### 1. 換程式
1. 打開 https://script.google.com → 你原本的 LINE 專案
2. 先把舊程式整份複製存一份備份（貼到記事本就好）
3. 編輯器裡全選刪掉，貼上 `Code.gs` 全部內容 → 按 💾 儲存

### 2. 填指令碼屬性（key 放這裡，不放程式碼）
左邊齒輪「專案設定」→ 最下面「指令碼屬性」→「新增指令碼屬性」，加 3 個：

| 屬性 | 值 |
|---|---|
| `LINE_USER_ID` | 舊程式裡 `userId` 那串 `U` 開頭的字 |
| `LINE_TOKEN` | **這時候才去重發**：LINE Developers → 頻道 → Messaging API 分頁 → 最下面 Channel access token → Reissue，貼新的 |
| `ANTHROPIC_API_KEY` | console.anthropic.com → 先 Billing 儲值 → API Keys → Create Key |

同一頁上面「時區」確認是 `(GMT+08:00) Taipei`。

### 3. 跑一次 setup
1. 編輯器上方函式選單選 `setup` → 執行 → 第一次會要你授權（日曆、試算表、外部連線），全部允許
2. 下方「執行記錄」會出現收件匣試算表網址，以及每個屬性是否「已設定」
3. 再選 `testParse` 執行，記錄裡應該看到 3 則訊息被解析成 JSON

### 4. 部署成網頁應用程式（讓 LINE 送得進來）
1. 右上「部署」→「新增部署作業」→ 齒輪選「網頁應用程式」
2. 執行身分：**我**；誰可以存取：**所有人**
3. 部署 → 複製「網頁應用程式網址」（`https://script.google.com/macros/s/.../exec`）

### 5. 把網址填到 LINE
1. LINE Developers → 頻道 → Messaging API 分頁 → **Webhook URL** 貼上剛剛的網址 → Update
2. **Use webhook** 打開
3. 按 Verify，出現 Success 就通了
4. 到 LINE Official Account Manager → 回應設定：「自動回應訊息」關掉（不然會多一則罐頭回覆）

### 6. 確認早安推播的觸發條件還在
左邊鬧鐘「觸發條件」→ 確認 `sendDailyScheduleToLine` 還在，沒有就新增（時間驅動、每天、你原本的時段）。

### 7. 試傳
在 LINE 傳：「明天下午三點測試行程」→ 應該回「已加入日曆 ✓」，日曆上看得到 → 再傳「取消明天的測試行程」。

## 之後改程式要注意
改完 `Code.gs` 要「部署」→「管理部署作業」→ 鉛筆 → 版本選「新版本」→ 部署。網址不變，不用重填 LINE。

## 安全說明
- Apps Script 讀不到 LINE 的簽章標頭，所以程式只回應 `LINE_USER_ID` 本人的訊息，其他人傳的一律忽略。
- token 和 API key 只存在指令碼屬性，不在程式碼裡，分享程式碼也不會外流。
