---
name: build-cue-deck
description: >
  Builds and maintains stage lyric cue decks (提詞 ppt) for concerts and live shows: turns a lyric
  document into a black-background PowerPoint with one lyric line per slide, song title slides,
  orange stage cues (前奏／間奏／尾奏), page numbers and one PowerPoint section per song; also
  re-lays out (置頂／置中), renumbers and re-versions decks the user has hand-edited.
  Trigger when the user says 提詞、提詞 ppt、提詞歌詞、做提詞、內場歌詞、歌詞做成簡報、歌詞投影片、
  cue deck、lyric slides, or asks to 改曲序、換歌、更新頁碼、改成置頂／置中、改版本號 on a cue deck.
---

# build-cue-deck

> 由 2026 NTSO 交響派對（11/7）的工作模式整理而來。適用任何需要內場／舞台提詞的演出。

## What it does

把「歌詞文件＋曲目表」做成演出現場用的提詞簡報，並在彩排期間跟著改：換歌、改曲序、手改後重編頁碼、切換置頂／置中、更新版本號。

## 版面規格（使用者確認過，預設照做）

- 16:9、黑底、字型 Microsoft JhengHei。
- **歌詞一行一頁**，白色粗體置中；字級自動縮到不換行（最大 54pt）。
- **歌詞頁不寫歌手名字、不放曲目小字**——只有歌詞、右下橘色提示、右下灰色頁碼。
- 每首開頭一頁歌名頁：「S## 曲名／歌手」＋備註（灰）＋（前奏）。
- 提示：括號行做成提示頁；提示前一句右下顯示「下一頁：間奏*4」；每首最後一句顯示「尾奏」。
- 第 1 頁封面「<演出名稱>」＋「內場提詞歌詞 vMMDD」；最後一頁「謝幕」。
- 每首一個 PowerPoint 章節（封面／S01 曲名／…／謝幕），方便現場跳歌。
- 歌詞位置兩種：**置頂**（上緣 0.35"）與**置中**；使用者常兩份都要。

## Workflow

### A. 第一次做（從歌詞文件）

1. 確認三件事：歌詞來源（以使用者指定的文件為準，例如 Google 文件；不是本機舊檔）、曲目表（曲序／歌手）、演出名稱。
2. 把歌詞轉成來源檔 `99_TEMP/_cue_source_vMMDD.txt`，格式見 [references/source-format.md](references/source-format.md)。
3. 產生簡報：
   ```bash
   python3 Skills/build-cue-deck/scripts/build_cue_deck.py 99_TEMP/_cue_source_vMMDD.txt 99_TEMP/_cue_vMMDD.pptx \
     --title "<演出名稱>" --version vMMDD --layout top
   ```
4. 加章節：`python3 Skills/build-cue-deck/scripts/add_sections.py IN.pptx OUT.pptx`
5. 要另一種版面時，用 `set_layout.py`（見 C）從同一份產生，不要重跑 build。
6. 檢查（見 E），存到專案資料夾，回報。

### B. 之後要改：先判斷用哪條路

| 狀況 | 做法 |
|------|------|
| 使用者**沒**手改過最新版簡報，只改歌詞或曲序 | 改來源檔 → 重跑 A3–A5 |
| 使用者**手改過**最新版簡報（刪頁、移歌、改字） | **拿最新 pptx 當底稿**，只做被要求的修改，不從來源檔重建 |
| 一定得重建（大改曲序、整首換掉） | 先問使用者手改過哪些地方，重建後把手改帶回去，再給使用者核對 |

換歌／陣容變動：在來源檔刪掉或加入整個 `## ` 區塊，`S##` 全部重編，歌手欄位一起改。

### C. 置頂／置中

```bash
python3 Skills/build-cue-deck/scripts/set_layout.py IN.pptx OUT.pptx top     # 或 center
```
封面、橘色提示、頁碼不動。拿使用者手改過的那份當 IN。

### D. 收尾：頁碼與版本號

每次改完（尤其使用者手改刪過頁）都跑：
```bash
python3 Skills/build-cue-deck/scripts/finalize_deck.py IN.pptx OUT.pptx --version vMMDD
```
頁碼重編為 1..N；封面的 `v####` 換成今天日期（例 11/05 → `v1105`）。

### E. 檢查與交付

1. 對照 build 印出的每首 `lines / cues`，跟歌詞文件的行數對得上。
2. 抽看幾頁：歌名頁、有提示的頁、最長的一句（不能換行）。需要時用 `diff_lyrics.py A.txt B.txt` 比對兩版歌詞（例如內場 vs 外場字幕、舊版 vs 新版）。
3. 檔名：`提詞歌詞_vMMDD_分節_置頂.pptx`、`提詞歌詞_vMMDD_分節_置中.pptx`，放在該專案資料夾（例 `2_Project/<專案>/`）。
4. 舊版移到專案的 `old/` 子資料夾；刪除檔案要使用者自己來（權限閘禁止 rm）。
5. 回報：檔案路徑、總頁數、每首起訖頁（`add_sections.py` 會印）、這版改了什麼。

## Rules

### DO

- 以使用者指定的歌詞文件為唯一來源；使用者說「這是最終版」之後才產生。
- 等使用者下指令才改簡報；歌詞文件更新了不要主動重建。
- 手改過的簡報一律當底稿，改完必跑 `finalize_deck.py` 重編頁碼。
- 版本號用改版當天日期 `vMMDD`；新版另存新檔，不覆蓋舊版。
- 改完後更新專案記憶：最新版是哪兩個檔、幾頁、改了什麼。

### DO NOT

- 不在歌詞頁寫歌手名字、不在一頁放兩行歌詞。
- 不自己改歌詞斷句、錯字或曲名；看到疑似錯誤先問使用者。
- 不在使用者開著檔案時覆寫同名檔（資料夾出現 `~$檔名.pptx` 表示 PowerPoint 正開著）。
- 不承諾 Keynote／Google 簡報能看到章節——它們會丟掉章節。

## Scripts

需要 `python-pptx`（`python3 -m pip install --user python-pptx`）。全部由 agent 直接執行，不需讀內容。

| Script | 用途 |
|--------|------|
| `scripts/build_cue_deck.py` | 來源檔 → 提詞簡報（`--layout top` 或 `center`） |
| `scripts/add_sections.py` | 依歌名頁加 PowerPoint 章節 |
| `scripts/set_layout.py` | 既有簡報切換置頂／置中 |
| `scripts/finalize_deck.py` | 重編頁碼、改封面版本號 |
| `scripts/diff_lyrics.py` | 兩份來源檔逐首比對歌詞差異 |

## Example

使用者：「家家換成曹雅雯，好膽你就來刪掉，加思念的歌，改完給我置頂跟置中兩份」

1. 確認使用者有沒有手改過最新版 → 沒有 → 改來源檔：刪兩個區塊、加 `## S06|思念的歌|曹雅雯|`、歌手改名、S## 重編。
2. `build_cue_deck.py … --version v1101 --layout top` → `add_sections.py` → `set_layout.py … center` 另存一份。
3. 回報：「v1101 置頂／置中兩份，21 首、870 頁；S04–06 改為曹雅雯，S07 之後編號各 −1。」
