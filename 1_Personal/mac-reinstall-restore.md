# Mac 重灌後還原步驟

2026-12-05 重灌前整理。備份都在 Google Drive（chocolate871224 帳號）。

## 備份在哪裡

| 東西 | 雲端位置 |
|---|---|
| 音樂、照片、下載、文件、字型 | drive.google.com → 左邊「電腦」→「我的 MacBook Air」 |
| Claude 記憶（.claude）、家目錄零散檔、Arc 側欄檔 | 我的雲端硬碟 → 重灌備份 |
| ai-pm-starter 專案 | GitHub：chocolate871224-ai/my-ai-pm |

## 重灌後照這個順序

1. 開機設定：登入 Apple ID（密碼、Wi-Fi 會從 iCloud 鑰匙圈回來）
2. 裝回常用 App：Arc、Chrome、Google Drive、VS Code、LINE、1Password、Notion、Spotify
3. 登入 Arc 帳號 → 側欄會同步回來；沒回來就用「重灌備份」裡的 StorableSidebar.json 還原
4. 登入 Google Drive → **不要**把新電腦的 Music／Pictures／Downloads 加回同步（空資料夾會蓋掉雲端）
5. 從網頁版下載需要的檔案回來：
   - 字型：下載 Fonts 資料夾 → 全選字型檔 → 按兩下安裝
   - 照片：下載「照片圖庫.photoslibrary」→ 放到「圖片」→ 按住 Option 打開照片 App → 選這個圖庫
   - 音樂（Logic 專案）、下載項目：需要哪個再下載哪個
6. 專案：裝 VS Code + Claude Code → 從 GitHub 拉回專案 → 從「重灌備份/Downloads/ai-pm-starter-main/」把 `.env` 和 `99_TEMP/` 放回去 → 跑 `npm install`
7. Claude 記憶：把「重灌備份/.claude」放回家目錄（`~/.claude`）
8. LINE：手機登入電腦版，聊天記錄以手機為準

## 注意

- Google Drive 網頁版「電腦」裡的備份不會自己消失，確認都還原好再決定要不要清掉
- 重灌後跟 Claude 說「照 mac-reinstall-restore.md 帶我還原」就可以接著做
