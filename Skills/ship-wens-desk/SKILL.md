---
name: ship-wens-desk
description: >
  Wen's 工作台（Apps Script 網頁）每次改動到上線的固定流程與防呆：先重讀她最近的訊息確認哪些已經說好，
  改完用今天的真實日期把改到的頁面每個按鈕點一遍、手機／電腦、白天／夜晚都看過，寫檢查紀錄，
  才上傳到雲端硬碟。上傳時有 PreToolUse 攔截（ship_gate.py），沒有當次紀錄會被擋下。
  Trigger whenever work touches Wen's 工作台 / 2_Project/Wens工作台 / 99_TEMP/basket / 99_TEMP/todo
  / 99_TEMP/cal / build_gas.py, or the user says 工作台、貝果頁、行程日曆、演出售票、待閱讀、主頁、上線、更新網頁.
---

# ship-wens-desk

> 12/1 整理。起因是同一天連續出了幾次低級錯誤：
> - 她說示意圖 OK 了，我還在等。
> - 日曆跨月那週跳到 11 月。
> - 新樣式名稱撞到舊的。
>
> 這份流程就是為了不再發生這些事。

## 0. 動手前：重讀訊息（每次都要）

1. 往回看她最近的訊息，列出三種東西：
   - 她**已經說好**的事：「ok」「好」「可以」「示意呈現 ok」「上線」都算。
   - 她**要改**的事。
   - 她**還在想**的事。
2. **說好了就做，不要再問、不要再出一版示意圖。** 呼應記憶 [[answers-are-final]]。
3. 這兩種情況要先出示意圖：
   - 她還沒看過的設計改動。
   - 她明說「先給我看」的。

   示意圖只畫要改的部分，見 [[mockup-only-changed-part]]。

   **畫面看得出來的改動，一律先給示意圖連結，她說好才動手（12/10 她：「到底為什麼你都不給我示意圖」）：**
   - 位置、排法、新欄位都算。
   - 修她抱怨的地方也算，例如「為什麼加入放那裡」。
   - 修 bug 時順便改到外觀也算。
   - 示意圖連結要放在提出改動的**同一則訊息**裡。
   - 改完、測完的成品不能拿來當示意圖。
   - 看不出來的修正（存檔、資料）可以直接做，但要說清楚畫面上有沒有變。
4. 回她的話要有禮貌、一次講清楚她要承擔什麼，見 [[polite-tone]]。

## 1. 改程式

- 來源在 `99_TEMP/basket/base.html`、`basket_module.js`、`pickup_patches.py`、`99_TEMP/todo/*`、`99_TEMP/*.gs`。
- 大改動寫成補丁腳本放在對應資料夾，改前先備份成 `*.pre_xxx.*`。
- **新樣式名稱一律加前綴**，例如 `hm-`、`lv-`、`rd-`。改前先 grep，確認沒有同名的舊樣式（12/1 `.next`、`.ghost` 撞名）。
- 有日期的邏輯要想到這些邊界：
  - **跨月的週**：週日在上個月。
  - **跨年**。
  - **今天剛好是週日或週六**。

## 2. 建置與測試

```
python3 -I 99_TEMP/basket/build_basket.py --live
python3 -I 99_TEMP/build_gas.py
```

測試由 `ship_check.py` 一起跑，全部要過。

## 3. 實際點一遍（不能只看截圖）

預覽方式：
- 在 `2_Project/Wens工作台/mockups` 跑 `python3 -m http.server 8765 --bind 127.0.0.1`。
- `cp interaction-demo.html _preview_tmp.html`。
- 手機寬度用 `_frame_tmp.html`（390 寬的框）。

檢查清單，每一項都要真的做：

| 代號 | 做什麼 |
|---|---|
| reread_messages | 第 0 步做了，知道哪些她已經說好 |
| real_date | 用**今天的真實日期**跑（不要只看範例月份）。日期相關的再往前、往後切幾次 |
| every_control | 改到的頁面：每個按鈕、切換、勾選、‹ 今天 › 都點過，結果符合預期 |
| phone | 390 寬看過：不擠、不被切、不被底部選單擋住（另外 3c 自動檢查必跑） |
| desktop | 電腦寬度（1440）看過，而且**跟手機做一樣的檢查**，見 3a |
| light / dark | 白天、夜晚都看過：右上頭像選單切換 |

能用 JS 自動點的，就用 JS 點，再讀出結果。例如切換後讀標題文字，確認是 12 月不是 11 月。

### 3a. 手機和筆電一定一起改、一起測（12/7 她：「你不要每次只改一個裝置的版本好不好」）

她兩台都在用。12/7 Daily log「點日期整頁跳一下」和「白天／夜晚從中間擴散」，她在筆電上看起來都沒改到。

1. **每一項改動都想兩台**：手機（390）和筆電（1440）各會怎樣。只在一台出現的問題，另一台也要確認沒事，不能只修她回報的那台。
2. **每支測試都跑 390 和 1440**，各自跑白天、夜晚。測試裡寫成 `for (const [w, h] of [[390, 844], [1440, 900]])`，不准只跑一個寬度。她說的是「動作」（點開、滑動、切換），就兩個寬度都量位置、量動畫，不能只看截圖。
3. **筆電才有的差異要特別想到**：
   - Mac 接滑鼠時捲軸一直佔位置：內容一變長，整頁會左右跳。所以要保留捲軸空間（`html{scrollbar-gutter:stable}`）。
   - Mac「減少動態效果」：她自己要的動畫不能被系統設定關掉。
   - 滑鼠停留、鍵盤操作、比較高的視窗（頁面剛好放得下）。
   - 筆電的手勢是按鈕，不是滑動：手機有滑動，筆電就要有按鈕，反過來也一樣。
4. **回報時兩台分開講**：「手機：…；筆電：…」，各自說測了什麼、結果如何。也要提醒她：兩台已經開著的工作台都要重新整理，才會載入新版。

### 3a. 重跑情境＋量版面

改到的頁面如果在 `Skills/review-desk-ui/scenarios/` 有情境，就全部重跑一次：

`node Skills/review-desk-ui/scripts/run_scenario.cjs <情境>.json <輸出>`

- 跑的尺寸包含 1160（她在 Dia 裡的筆電寬度）。
- 每張卡片、面板都要加 `check`，`layout_check` 回報的問題要是 0。
- 她提到介面或邏輯問題時，改走 `review-desk-ui`。

### 3b. 當她用一遍（dogfood，最重要）

「按鈕會動」不等於「好用」。12/2 她問「你自己用真的覺得好用嗎」，我一點才發現一堆問題：
- 分類錯了。
- 單位亂了。
- 有欄位永遠填不了。
- 手機上看不到心得。

所以每次都要做這一步：

1. **放真實資料**：預覽是空的或範例資料就不算。
   - 貝果資料在 `mockups/real-state.json`。
   - 在 `_preview_tmp.html` 的 `function importState(s){` 前面插入 `window.__imp=function(x){importState(x);render()};`。
   - 然後執行 `__imp(await fetch('real-state.json').then(r=>r.json()))`。
2. **照她真正會做的事做一遍**：例如「寫一篇心得」「找上次那顆好吃的」「看這週有什麼演出」。不要只是點按鈕。
3. 用下面這幾個問題挑毛病，**自己列出「不合理清單」**：
   - 每個欄位填得進去嗎？
   - 顯示的字和資料對得上嗎？
   - 同一件事有沒有講兩次、講法不一樣？
   - 手機第一個畫面看得到重點嗎？
   - 有沒有用不到的按鈕？
4. 清單裡能修的先修。修不了或需要她決定的，回報時**主動列出來**，不要等她問。

**她不應該是第一個發現問題的人。**

### 3c. 手機自動檢查（phone_audit.js，必做，沒過擋上傳）

在 390 寬、放了真實資料的預覽裡，對**六個手機分頁**（`#today #todo #calendar #worklog #bread #spending`）各跑一次 `scripts/phone_audit.js`：
- 先 `cp Skills/ship-wens-desk/scripts/phone_audit.js 2_Project/Wens工作台/mockups/_phone_audit.js`。
- 在框頁裡跑：`f.contentWindow.eval(await fetch('_phone_audit.js').then(r=>r.text()))`。
- 把六筆結果存成 JSON 陣列（例如 `99_TEMP/phone-audit.json`），交給 `ship_check.py --audit`。
- 任何一頁有問題、少一頁、或不是手機寬度跑的，都寫不出紀錄，也就上傳不了。

它抓的就是她抓過的 bug：

| 規則 | 她 12/2 抓到的 |
|---|---|
| `stuck_under_bottom_bar` | 捲到底「已完成 2」、最後一篇心得還在浮動導覽底下（`.sheet:has(.btabs)` 把預留空間蓋成 16px） |
| `native_datalist` | 品牌下拉用瀏覽器原生清單：大片白、不跟夜晚模式 |
| `url_in_text` | 店名夾著網址（「開花結菓 烘焙製作室 https://myship…」）|
| `horizontal_scroll` / `cut_off_edge` / `squeezed_vertical` | 窄版擠成直排、被切掉 |
| `tap_target_small` | 完成方框 20–22px，手指按不準 |

### 3d. 已知 bug 防呆清單（新程式碼先對一遍）

這些都已經發生過，**不准再犯，也不准問她「要不要修」**：

- **會刪資料、改狀態的按鈕，每一顆都要用真實資料實際按一次，按完數一數每一欄還剩幾筆**，不能只看說明文字。12/6「用這份清單更新全部狀態」說明寫只動冷凍庫，程式卻刪掉待取貨、製作中全部 34 顆；她貼一筆新訂單按到它，資料全不見，復原又只存在那個頁面。這種按鈕一律要按兩次確認，而且說明寫什麼、程式就只能做什麼。

- **她請我代貼 Code.gs、部署、按授權時，先試再答應**：先呼叫一次 Chrome 工具（`tabs_context_mcp`），有回應才說「可以」。沒回應就一次講清楚：「現在做不到＋原因＋她回到電腦前要做的 3 步」，不准叫她來回排除問題、不准重試好幾輪。12/2 我先說可以，Chrome 卡住，又叫她叫醒電腦、重開 Chrome，最後沒做成。她說：「明明不行還說可以」。

- **她說的是「使用問題」，就只修使用，不准順便改設計。** 12/2 她說導覽擋住內容，我把她的浮動膠囊改成貼底實心條，她：「我叫你預留位置浮在上面，你改設計幹嘛」。要改外觀一定先出示意、她說好才動。
- **浮動的東西（底部導覽、按鈕列）保持浮動，但每一頁底部都要預留它的高度＋間距**：捲到底時最後一項停在它上方。新增頁面樣式時，不准用更高權重把 `.sheet` 的預留空間蓋掉。
- **外來的名稱一律清乾淨再存**：店名、品牌從訂單/網頁抓進來時，去掉網址、`<…>`、多餘空白。清理要放在「寫入」那一步（`omBrand`）和「載入」那一步（`normalize`），舊資料自己會變乾淨。明顯是垃圾的資料直接清，不要問她。
- **每筆紀錄自己存好畫面要用的欄位**（例如心得存自己的分類），不要只靠連到另一筆資料；那筆被刪或沒連上就全壞。搬舊資料時每個欄位都要帶過去，搬完用畫面檢查有沒有「還沒分類／空白」。12/2 三篇舊心得就是我 11/24 搬資料時漏了分類。
- **她在一台裝置做完的事，其他裝置也要知道**：完成、收工、已讀這類狀態一律存進共用資料（試算表），不准只放 localStorage（那只在那台瀏覽器）。localStorage 只能放「這台裝置的偏好」（例如上次看的分頁）。12/2 電腦復盤完、手機又問一次。
- **不用瀏覽器原生的下拉 / datalist**：用網頁自己的清單，跟著主題色、夜晚模式。
- **位置不要寫死像素**：例如導覽列的黑色圓圈寫死 `i*44`，版面一改就錯位。要讀實際元素的位置。
- **改版型後，原本會動的東西（滑動圓圈、收合、動畫）都要再看一次**。
- **手機的面板用底部面板，不滿版**，四周留空、圓角，儲存鈕一直看得到。
- **不加沒意義的框線、分類框**：分類用一行淡色小標，項目之間用留白。
- **emoji 當標籤是她要的**，不要說它像 AI、不要拿掉。
- **示意圖用手機截圖（390），只放改的部分，一個改動一行字**。
- **偽元素一個只做一件事**：`.box.on::after` 是打勾，加大按壓範圍要用 `::before`。12/2 我用 `button.box::after` 加大範圍，手機上所有勾勾跑到框外。phone_audit 會抓 `tick_outside_box`。
- **已勾的框要有底色**：勾勾是深色，框透明的話夜晚模式看不到。phone_audit 會抓 `tick_invisible`。
- **測試資料用她真的原文**：12/2 我照記憶寫 Lexi 的信（「沒有收到」），她真的寫的是「未收到」，正則就差這一個字。寫測試前先用 Gmail 讀原文。
- **後台（Code.gs）有改，就要同一輪更新步驟頁**：先改 `99_TEMP/copy_page.py` 的標題和步驟，跑它，再用 publish_files 發布到步驟頁 5WomcPtQdgTsf9GKV5tLBF。發布後確認頁面上的程式有這次的新函式，例如 getProjects。新功能要靠後台的話，後台裝好之前不准讓她開始用。
  - 12/11 事件：專案管理上線了，步驟頁卻還是 12/5 的舊 Code.gs。她照做貼了舊程式，專案一直只存在一台電腦上。
- **開著的舊頁面不准蓋掉別台的新資料**：新的存檔一律走 `desk_sync.js`，存檔前先讀試算表，三方合併後只送這頁改過的部分。每次改到存檔，都要重跑 `99_TEMP/review/sync_test.cjs`。
  - 12/11 事件：她在一台存檔，另一台的待辦、日記被整張蓋回舊的。
- **背景程式加的資料不准被開著的舊頁面蓋掉**：每 30 分鐘看信會直接加待辦，頁面存檔要帶 `seen`（頁面看過的 id），後台保留頁面沒看過的列。
- **手機一列不要塞超過「勾選框＋內容＋兩個小按鈕」**：分類標籤放到內容下面那行，不然標題被擠成一小欄。

## 4. 寫檢查紀錄

```
python3 -I Skills/ship-wens-desk/scripts/ship_check.py \
  --pages "改到的頁面" \
  --clicked "點了什麼;點了什麼" \
  --approved "重讀後她已經說好的事" \
  --found "自己找到的不合理處→怎麼處理;…" \
  --audit 99_TEMP/phone-audit.json \
  --done reread_messages,real_date,real_data,dogfood,every_control,phone,desktop,light,dark
```

`--found` 一定要寫。真的沒找到，就寫做了哪些事、為什麼覺得沒問題。

- 會先跑全部測試，有一個沒過就不寫。
- 紀錄綁定這一版 `gas/Index.html`（sha256）。之後只要再改程式，就要重寫紀錄。
- **沒做的檢查不能寫進 `--done`。**

## 5. 上傳與收尾

1. 用 Drive 連接器 `create_file` 上傳。檔名要是「Wen's 工作台 · 網頁（Index.html）」，parentId `1xMaBz9hOCJMaqRAQeR33ke5v8s7Q2p7D`，base64Content 用 `sha256:<hash>:<路徑>`。**一定要帶 `contentMimeType: text/html`＋`disableConversionToGoogleType: true`**，不然會被轉成空白 Google 文件，網頁讀到最新那個就整頁空白（12/3 發生過）。上傳後看回傳的 mimeType 是 text/html、fileSize 幾十萬，才算成功。回「Nothing was uploaded…can't be sent by reference」時，路徑裡的中文資料夾可能是原因：先 `cp` 到 `99_TEMP/upload/Index.html`（sha256 一樣）再用那個路徑上傳（12/4 發生過）。同一個上傳路徑用過一次後再傳新內容也會被拒：每次複製成新檔名，例如 `99_TEMP/upload/page<時分>.html`（12/4 03:29 確認）。
   - 這一步會被 `ship_gate.py` 檢查：沒有今天、同一版、全部打勾的紀錄，就擋下來。
2. 把「前前一版」移到舊版資料夾 `1rAPaMXY2bS8SGl7HpP2W8LioC6kJMmfz`。
3. 更新 `2_Project/Wens工作台/README.md` 的最新檔案 id。
4. 跑 `python3 -I Skills/ship-wens-desk/scripts/backup_src.py`：把 `99_TEMP/` 裡的原始程式複製到 `2_Project/Wens工作台/src/`（`99_TEMP` 不進 git，不跑這步 GitHub 上就沒有程式碼）。
5. commit，然後 `git push`（12/4 她要求每次更新都要備份到 GitHub）。
6. 關掉預覽分頁。
6b. **整理已定案的成品**（12/7 她：「已經定案的話，定期幫我整理成品，不要佔用空間讓我要自己去刪」）。每次上線後都做：
   - **示意頁（claude.ai artifact）**：這次上線用到的示意頁，用 `delete_artifact` 刪掉。截圖已經存在 `mockups/<名稱>/`，也進了 git，紀錄不會不見。還在等她決定的示意頁、步驟頁（例如貼 Code.gs 的 5WomcPtQ…）不要刪。
   - **雲端舊版資料夾** `1rAPaMXY2bS8SGl7HpP2W8LioC6kJMmfz`：只留最近 3 份，其他用 `trash_file` 丟垃圾桶。30 天內救得回來，每一版的程式也都在 GitHub。
   - 回報時一句話說清楚刪了什麼、留了什麼。
7. 回報時說清楚：
   - 改了什麼。
   - 實際點過什麼。
   - 她要做什麼。例如後台改了要貼 Code.gs、部署新版本，附上步驟頁 https://claude.ai/artifact/5WomcPtQdgTsf9GKV5tLBF。
8. **後台（Code.gs）有改的話，步驟頁也要更新**：跑 `python3 -I 99_TEMP/copy_page.py`，再用 `publish_files` 把 `2_Project/Wens工作台/gas/copy-page.html` 以 index.html 發到步驟頁（slug `248df24c-6121-492b-bbd8-e825896a7db6`）。12/6 我叫她貼新的 Code.gs，步驟頁卻還是 12/5 的舊版。

## 攔截怎麼運作

`.claude/settings.json` 的 PreToolUse 會攔 `mcp__claude_ai_Google_Drive__create_file`，跑 `ship_gate.py`。

- 只管檔名含「Wen's 工作台」和「Index.html」的上傳，其他上傳不受影響。
- 被擋時會說缺哪一項。
