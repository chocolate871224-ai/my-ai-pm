# Wen's 工作台

Wendy 的個人工作台網頁：待辦、行程日曆、案件進度、工作日誌、待閱讀、靈感筆記、我的消費、麵包貝果。接了資料：麵包貝果、待辦（＋自動看信）、工作日誌、行程日曆（Google 日曆）；案件、待閱讀、靈感、消費還是範例內容。

## 新版：Google 試算表＋Apps Script（2026-11-23 起）

她決定改用 Google 試算表當資料庫（11/23 確認架構維持 Apps Script＋試算表，GitHub 只當版本備份，每次改版推一次）。舊的 artifact 版（下面那段）先留著，等新版裝好、確認可用後再停用。

| 東西 | 在哪裡 |
|---|---|
| **正式網址** | https://script.google.com/macros/s/AKfycbyAeORdxWSZ7pH8M1oU7ZFnHN0Xa5VpSOGPnmcrMs_miUR-qkBe682G9rlClX-dRoOSvw/exec （11/23 部署第 7 版：第 6 版＋行程日曆讀寫 Google 日曆（getEvents／addEvent／authorizeCalendar，已授權）；第 6 版是安全寫入、拒絕空白存檔、表格分頁可存、訂單平台欄與「已抵達」階段；網址不變）。**11/26 起兩個帳號都能開**：部署改成「執行身分＝存取網頁應用程式的使用者、存取權＝所有擁有 Google 帳戶的使用者」，試算表（編輯者）、網頁資料夾（檢視者）、進貨單資料夾（編輯者）共用給 chocolate871224；沒被共用的人拿到網址也讀不到資料。行程日曆顯示「正在用的帳號」看得到的日曆；「現在看一次」看信／工作日誌同步只有 iamsyuanyu.chen 能按（Code.gs 的 OWNER）。步驟頁 https://claude.ai/artifact/5WomcPtQdgTsf9GKV5tLBF |
| Apps Script 專案 | 綁在試算表上 https://script.google.com/home/projects/1Aa4KQGoqLPyQm8NDsovoOyNBB15WpHl00LNiV_fLnojhOe9pwgVSsD0j/edit （只放 Code.gs） |
| 網頁檔（雲端硬碟） | 檔名「Wen's 工作台 · 網頁（Index.html）」。後台讀**同名檔案中最新建立的那一個**（第 2 版起）。**改網頁＝跑 `python3 -I 99_TEMP/build_gas.py`，再用 Drive 連接器 create_file 上傳一個同名新檔，parentId 一定要填共用資料夾「Wen's 工作台 · 網頁」`1xMaBz9hOCJMaqRAQeR33ke5v8s7Q2p7D`**（不放進去，chocolate 帳號會讀不到新版）（連接器不能覆寫舊檔），重新整理就生效，不用貼程式、不用重新部署。**上傳新版後，把「前前一版」用 update_file 移到「Wen's 工作台 · 舊版網頁（可刪）」資料夾 `1rAPaMXY2bS8SGl7HpP2W8LioC6kJMmfz`，網頁資料夾只留最新＋前一版；`1I7bRz…` 是程式裡的備援，不要動。**目前最新檔案 id `1wQ7n9qEiCilM5H2NGGD2e1sGZ6hdMkrh`（12/2 23:48：本週節目同一天只在第一列顯示日期格和「N 天後開賣」，後面幾列留空日期格、只寫時間（base.html g-rep），`1Sd1kSoU…` 已移到舊版資料夾。前一版 `1zjt9e4g3h3-xpXoRfGyNXR6o9v2x44nd`（12/2 23:45：三創待辦細節換成完整 20 項（dx.js DX_SYN／dxFillFix，網頁載入時換一次、保留勾選）：報到前先辦（體檢、離職證明、台新帳戶、薪資單）、報到前 Email（半身照＋生活照與自我介紹，寄 Noah＋Chainey）、當天帶、當天填寫 4 項、服裝；資訊加員工出入口電話＋兩週內繳齊。mailx.gs 解析器修：<網址> 不再吃掉後面的字、「X：(請參閱附件)」在下一個標題前算項目、※ 離職／薪資證明細節拆成項目、期限 ※ 進資訊；測試用真實原信 99_TEMP/todo/real_offer.txt。`1lhN9GTM…` 已移到舊版資料夾。前一版 `1Sd1kSoUuxgIh-W7mdjTeyN78vPulZ8_q`（12/2 11:57：官網訂單信——omail.gs omShopMail_ 只要寄件人／主旨／內文前段有品牌名＋出貨／到店等字就收（不用先看過那家的信），網頁 omShopOrder 沒訂單編號就照賣家名對到最早一筆沒到的訂單（到貨信早於出貨日 2 天以上不算）；要貼 Code.gs＋部署新版本才生效。前一版 `1lhN9GTMn6gSBzIeEgjYPlsBL2hP6I2oG`（12/2 11:50：三創待辦補上「報到當天填寫」3 張表（網頁載入時補一次，保留勾選）；mailx.gs 不再跳過「報到當日填寫資料」（後台下次更新才生效）。前一版 `1kNSUB7NSGiMHG3A6aRlpsYBmSjg_xXfP`（12/2 10:44：待閱讀點那一筆＝打開編輯（標題／說明／分類＋「打開連結 ↗」），不再直接跳連結。前一版 `1XkwGofg-zkE5ozIb98OlZwusOpLfpaf7`（12/2 10:42：待辦小項目每項顯示 ✎；待閱讀 ✎ 可改說明（desc）；網頁讀到賣家／品牌「辣三」自動改成「三明治自己來」並寫回，logo 跟著搬。前一版 `1YdQqOW2PEbFQh4es4dTeI1shr7KL6Fol`（12/2 10:37，細節面板點標題或小項目直接改字，Enter／點別處存、Esc 取消）；`1kNSUB7N…`、`1XkwGofg…`、`1YdQqOW2…`、`1eQ2xRj9…`、`1FdoNfOS…` 已移到舊版資料夾；**搭配後台 SCHEMA v16，要貼 Code.gs＋執行 setupDesk（新權限：連到外部網站）＋部署新版本**：①待辦細節——每筆待辦存 sub（JSON：info／secs[{h,items[{t,sm,done}]}]／note），點待辦開細節面板（手機底部、電腦右側），清單顯示「準備 k/n」；錄取／報到信自動列要準備的事（mailx.gs mxDetail_，跳過 □ 選項、※ 備註、當日填寫），三創那筆舊待辦改名「三創數位報到準備」；②寄出信件的追蹤——我最後一封寫「未收到／再提供…」（mxWait_）且對方沒回，自動建「追蹤 X：…」待辦，期限＝7 天內的面試／會議那天，對方回信自動打勾；③待閱讀自動標題——後台 peekLink 讀網頁 og 標題／說明（reads.desc），IG／Threads／FB 只抓得到帳號，請她補一句；一起貼的長文字收進備註；④工作日誌只記工作——生活雜事（貝果、取貨、面交、w/朋友…）不進來，勾掉的求職／專案／工作待辦自動列 ✅，復盤當天標題，相似行程合併，寄信縮短，每週小結；⑤勾選框打勾跑位、夜晚看不到勾勾修好。程式 `99_TEMP/todo/mailx.gs`（純函式，測試 test_mailx.cjs）、`desk_dx.gs`（由 _dx_backend.py 套進 desk.gs）、`dx.js／dx.css`（build_basket 最後接上），整合測試 `99_TEMP/todo/test_dx_scan.cjs`。示意 https://claude.ai/artifact/D79w11rUaNHwKk86t4abTi、https://claude.ai/artifact/UzVd5pycgFvaqeFAS2uiAz、https://claude.ai/artifact/XXrEA46SEeShtLVMejRotW）。前一版 `1FdoNfOSpeUank1cV1dVAqNcnNo4ttm-T`（12/2 03:19：手機底部導覽拿掉「我的消費」（還沒接、不是常用頁），剩 今天／待辦／日曆／日誌／貝果；我的消費從側欄進）。更早一版 `1ztVINpCX2tv5X-sm3xN1mBTVCM7k_5sB`（已移到舊版資料夾；12/2 03:05：今日復盤跨裝置——「已收工」改看共用工作日誌今天有沒有「復盤」那筆（home_module.js hmRvDone），不再只記在那台瀏覽器；沒寫筆記也記一筆「收工 ✓」）。更早一版 `1XKSdy-_fiMOOkjVuDcmDZua6lI573t5_`（已移到舊版資料夾；12/2 02:37：貝果心得筆記本改版＋手機防擋——①心得自己存分類（舊心得依同店相似品名補上）、單位統一、會回購可填；②手機：清單去框線、排序改切換鈕、分類鈕等寬不被切、冷凍庫按鈕只在冷凍庫分頁；③心得改底部面板（不滿版）；④品牌欄改網頁自己的清單（不用原生 datalist），店名網址在寫入 omBrand 和載入 normalize 都清掉；⑤浮動導覽膠囊設計不變，每頁底部預留空間（.sheet:has(.btabs) 曾蓋成 16px），導覽圓圈改讀實際位置；完成方框加大按壓範圍。程式 `99_TEMP/basket/nb_fix.js／nb_phone.js／nb_brand.js`＋同名 css＋`tabbar_dock.css`，由 build_basket.py 最後接上。示意 https://claude.ai/artifact/5kvFHftmYmvCjLMcDricY4。手機自動檢查 `Skills/ship-wens-desk/scripts/phone_audit.js`）。更早一版 `1K1t9fxGrcqvnsDI281N-kGz9fasXDUUD`（已移到舊版資料夾；12/1 23:06：🎫 演出售票改成獨立一頁（側欄在行程日曆下面，PAGES.live＝livePage），不看行程日曆的勾選；自己的本週／本月（跟行程日曆同一套排版）、‹ 今天 ›、🎫 開賣／🎤 演出 勾選（存 wens.lvView／wens.lvShow，至少留一種）。行程日曆拿掉「🥯 貝果到貨」分類和「演出售票」切換。補丁 `99_TEMP/basket/live_page_patch.py`。更早一版 `1EwMfjd-nH6fvvk0kR445_NC0_qfcFaGW`（已移到舊版資料夾；12/1 22:47：①🏠 主頁「今天」上線，打開工作台預設停在這頁，側欄和底部選單最前面——下一步卡（逾期→今天到期→3 天內；60 分鐘內有行程就提醒；21:00 後變收工卡）、今天優先 3 件（不重複下一步那件）、提醒（到店取件＋代碼、今明開賣、冷凍庫 ≤5 天、新信件建議，沒事不出現）、今天行程（現在線）、待閱讀最新 2 篇、晚上今日復盤（完成了／沒做的改明天・這週・不做了／心情／一句話 → 存工作日誌「復盤」）。程式 `99_TEMP/todo/home_module.js`＋`home.css`（desk_patches 接在 todo 模組後），接線 `99_TEMP/basket/home_wire_patch.py`；②修：日曆從本週切本月／演出售票會跑到 11 月（週日在上個月），改成開今天所在的月份。更早一版 `1MfrQAmchIA9byPgylhTs33UfmtIjdn_h`（已移到舊版資料夾；12/1 22:30：電腦版側欄改成浮起的毛玻璃面板（跟手機同一套）；側欄的 4 個配色膠囊拿掉，固定紫＋螢光綠；右上頭像改成按鈕，點開毛玻璃選單＝名片、改名字和大頭貼、外觀「☀️ 白天／🌙 夜晚」（存 localStorage wd_theme，沒選過就跟系統）。補丁 `99_TEMP/basket/glass_theme_patch.py`（已套進 base.html）。更早一版 `1I75kg5zdV2XRl3a223LU99obCU2ISAJw`（已移到舊版資料夾；12/1 22:18：🔖 待閱讀改成真的——試算表新分頁「待閱讀」（desk.gs COLS.reads：id／標題／連結／網站／分類／備註／加入日／讀完日，getDesk 回傳 reads、saveDesk 存 reads，SCHEMA v15，**要貼 Code.gs＋部署新版本**，舊後台時頁面顯示提示不讓加）；頁面在 todo_module.js 結尾 readPage：貼連結或「標題＋連結」、分類、打勾讀完收到已讀、✎ 改標題分類、× 刪除，側欄顯示未讀數。改標題補丁 todo/read_edit_patch.py（已套用）。更早一版 `1dcgfQPQnlXGsofGyeEmAgpYUY72fARp2`（已移到舊版資料夾；12/1 22:06：①行程日曆分「本週／本月／🎤🎫 演出售票」（calView 存 localStorage wens.calView，預設本週；本週一天一欄寫出時間／名稱／地點，手機一天一列；演出售票＝只放 LIVE王 的月曆、有網址可點購票），右欄改成只列那一週的節目（本週從今天起），標題和開賣／演出切換固定、清單自己捲、整塊 sticky；資料改讀月曆快取（getEvents 已含前後一週），不再用 getUpcoming。補丁 `99_TEMP/cal/calweek_patch.py`（已套進 base.html），示意 https://claude.ai/artifact/4KdvC78UdfKdEHovT8zgst；②手機橫放（觸控＋高度 ≤520px）也用手機版：☰ 面板、底部選單，面板最寬 260px 可捲。主頁「今天」示意 mockups/home-today.html＝https://claude.ai/artifact/5mtckx62i9bWUZVDL8WnMR，還在討論）。更早一版 `1jB8IbYgh6KRGmhfzXNn5QsikJmpKHS-F`（已移到舊版資料夾；12/1 21:54：手機底部選單點選時黑色圓圈滑到新圖示（.tabbar .thumb、tabThumb），頁面從點的方向左右滑入（slideIn，只在手機寬度、順序 待辦→日曆→日誌→貝果→消費；減少動態設定時不滑）；選 B，示意 https://claude.ai/artifact/Tk9pJX2v55q3QbooADTBTG）。更早一版 `1TpKCdPPoWiiIhoc9472c8sHGIAWF_1AJ`（已移到舊版資料夾；12/1 21:51：①分類圖案——空貝／夾餡／酸種在圖示沒改時用畫好的圖，其他分類（例如「其他 🥐」）或在管理分類改過圖示的，冷凍庫和清單都改用你選的 emoji（basket_module.js 的 catImg／emojiImg／bkImg、base.html 的 catIco），沒有品牌的不再畫「undefined」；②手機底部選單往下捲自動收起、往上捲或捲到底才出現，拖貝果／打字時也收起（base.html .tabbar.hide）。點選時圓圈左右滑動的示意 mockups/tabbar-slide.html＝https://claude.ai/artifact/Tk9pJX2v55q3QbooADTBTG，已選 B 上線）。更早一版 `1PTWeCSaTvTcFYY-ipU4MGY7z-HGEtcLa`（已移到舊版資料夾；12/1 晚：☰ 側欄改版——手機是浮起的毛玻璃面板（寬 max(176px,46vw)），每頁圓形圖示、選中白色凸起、右邊數字（待辦未完成／今天行程／冷凍庫顆數，沒資料就不顯示，navCounts）；最下面名片＝getProfile／saveProfile（desk.gs，UserProperties 每個帳號各存名字＋96px 大頭貼 data URL），點名片改名字換照片，右上角頭像跟著換；示意 mockups/drawer-glass.html（網頁連結已刪））。更早一版 `1ZFGiTr0v4-230MZF7uENcvwuQg9ZHAlq`（已移到舊版資料夾；12/1：①手機版底部毛玻璃小選單（只有圖示：待辦／日曆／日誌／貝果／消費，base.html 的 .tabbar），示意 mockups/phone-tabbar.html（網頁連結已刪）；②賣貨便「已送達」信——omail.gs 認 送達，存 arr／due／code，頁面 omApply 在 render 時把訂單移到待取貨並顯示「⏰ M/D 前取件」＋取貨代碼；訂單多 due／code 欄、SCHEMA v14，**要貼 Code.gs＋部署新版本**。側欄毛玻璃＋名片示意 mockups/drawer-glass.html，已上線）。前一版 `1ZD0RzYbQo_yb74VS4KhCq2VzEYGufyCb`（11/27 13:26：冷凍庫圖案跟著剩下的量縮放——一律以「顆」畫，酸種 8 片＝1 顆，不滿一顆的部分畫成 ¼／½／¾ 大小（酸種每 2 片一級、最少 ¼），貝果改成 2.5 顆就多一顆半大的；basket_module.js 的 perUnit／unitsOf／uq，示意 mockups/freezer-portion.html＝https://claude.ai/artifact/XVTGNfgmmWjW5VMizUFMen，測試 `node 99_TEMP/basket/test_loaf.cjs`）。前一版 `1pE3xZqSmoUZKe8t0Ang0EFw--q85eQ8T`（11/27 02:34：①訂單信——後台 `99_TEMP/order/omail.gs`（build_gas 接在 Code.gs 後）讀 chocolate871224 信箱的賣貨便／店家訂單信寫進「訂單信」分頁，要用 chocolate 在編輯器執行一次 setupOrderMail；頁面在 basket_module.js 結尾：製作中最上面的建議條（接到這筆／另建新訂單／不是貝果）、卡片「✉ 已連信」「🚚 M/D 已寄出」、展開看進度＋訂單編號＋交貨便單號＋看原信／賣貨便訂單／查貨態（7-11 查詢頁有驗證碼，只複製單號再開頁）；②酸種可選顆／片——一顆＝8 片算份量，吃的時候跳吃掉面板自己改剩多少，酸種每天份量改 2 片。測試 `node 99_TEMP/order/test_omail.cjs`、`test_om_page.cjs`、`99_TEMP/basket/test_loaf.cjs`。**要搭配後台新版本（SCHEMA v13）**，步驟頁 https://claude.ai/artifact/5WomcPtQdgTsf9GKV5tLBF）。前一版 `1OUUVtylxC3lUk80yIPLJsGfVvHnA27SE`（11/27 02:13：面交／自取的訂單不再顯示運送中，改顯示「🤝 M/D 面交／今天面交」，當天提醒「跟 X 面交」；base.html 的 meetup()，測試 `node 99_TEMP/basket/test_meet.cjs`。下一步：訂單接信箱，示意 mockups/order-mail-link.html＝https://claude.ai/artifact/FFuEL12TwfDtahvqJEbBmo 已確認）。前一版 `1sWGppnD7YK5C_X8I81_KLUiuatmQELzo`（11/26 18:30：行程 hover 卡的說明拿掉網址和重複的地點那行，測試 `node 99_TEMP/todo/test_note.cjs`）。前一版 `1A0C6nwcNVcVcuHF72K11x4X7lMgwR-5h`（11/26 17:53：第二個帳號也能開，看信按鈕被擋時顯示原因）。前一版 `15uUchAiuEOuXbuAVkMqBlAk7BlOD4WlF`（11/26 15:02：收據結尾改「好好吃，不要再買了 =^.^=」）。前一版 `1Y7i85UUHV3rE_xxZLj-nn1n-wpe2Qs4p`（11/26 14:54：render() 會記住抽屜／欄位／整頁的捲動位置，改表單不再跳回頂端；專業版多「貼上清單，自動拆品項」框（用同一個 parseList，只填品項／品牌／數量／單價，來源與日期維持）；專業版總計改成單價×數量）。前一版 `1ue0ffJUI9JriQHJDCbTscPA-1HWzPECw`（11/26 14:51：簡易版清單不用固定格式——有價錢／數量的行就是品項，「3️⃣瓜瓜」這種短行當下面品項的品牌，地點／日期／取貨字眼當站別；手機窄版品牌顯示在品名下一行。解析器在 `99_TEMP/basket/free_parse.js`，測試 `node 99_TEMP/basket/test_parse.cjs`）。前一版 `1071YMQR6LSkrR8npxXPuby8oMiPPCom4`（11/26 14:48：手機版冷凍庫欄不再有自己的小捲軸，整頁一起捲（phone.css 把 st-fridge 加進 height:auto 規則））。前一版 `16mCHwj3jUTjt5yU0zM7cLTmRwIxapR0P`（11/26 14:39：電腦版收據按鈕改「💾 下載圖片」＝直接下載 PNG＋開圖片可右鍵另存／拖到桌面；手機維持「📲 存到手機」分享）。前一版 `1V2t6PuNHSpvUW9xiyxuG-GVYLEZt0Oh4`（11/26 13:17：網友收購取貨＝寄貨便／面交，面交直接進「待取貨」（「已抵達」改名，試算表仍存「已抵達」）並記面交日期；簡易版進貨單和專業版主要欄位一樣（站、取貨、日期、單價、運費）；進貨單框內提示＋圖片分類按鈕；收據：線條貝果 icon、皺紙紋理＋折痕、貝果紙膠帶、條碼、窄版、拿掉「放台北 放得下」、短螢幕可捲；「收進」按鈕彈跳＋小特效、收據飛進該去的欄。改動在 `99_TEMP/basket/pickup_patches.py`（build_basket.py 最後套用；_tex_patch.py／_tape_patch.py／_v4_patch.py 是產生它的一次性腳本），尺寸檢查 `99_TEMP/basket/sizecheck.js`（320／375／768／1024／1440 都過）。前一版 `1XM0D8EfJVIsg7L1KsV2dOvOnZmxzSwqe`（11/25 05:03：手機版排版修正——階段分頁一行、數字卡 2×2、按鈕換行、近期節目名稱兩行；交付前跑「溢出檢查」：每個元素檢查超出外框／內容溢出／被省略號切掉／超出畫面，含左右滑動列裡被藏住的，寬 320–1440、高 568／800。前一版 `10A0zqBT3VWi1jzQT89Nc_FLLFnTPZrim` 11/25 04:44：待辦＋信件建議、工作日誌、行程 hover 卡、心得改種類（程式在 `99_TEMP/todo/`：todo_module.js＋todo.css 由 build_basket.py 透過 desk_patches.py 加進去，後台在 desk.gs 由 build_gas.py 接在 Code.gs 後面；試算表多「待辦／信件建議／工作日誌」三個分頁；要在編輯器執行一次 setupDesk 開每 30 分鐘看信、每晚 23:00 彙整）。前一版 `1Ny0KQVaIy8wopAfVpqxl5MUz8w_RfOG2` 11/25 04:09：提示框會自己消失／點一下關閉、網頁端也把 YOLON 改成 Yolan。前一版 `1YjBmoTypXgJtF928l7df_vIMC5YQ0YkL` 11/25 03:48，貝果 v5：物理冷凍庫（Matter.js）、冷凍庫與訂單／心得筆記本分頁、訂單卡拖曳＋✎原地編輯、來源配色、品牌 logo（品牌分頁）、進貨單單價＋運費＋收據 PNG 存雲端硬碟「Wen's 工作台 · 進貨單」、放進冷凍庫日、心得照片；來源在 `99_TEMP/basket/`，`python3 -I 99_TEMP/basket/build_basket.py --live` 從 `99_TEMP/basket/base.html`（加貝果前的頁面）產生 interaction-demo.html；非貝果的改動要改 base.html，示意版不加 --live。**要搭配後台第 11 版**（新 Code.gs：品牌分頁、運費／放進冷凍庫日／照片欄、saveReceipt、YOLON 讀成 Yolan）；備份在 `99_TEMP/backup_1125/`）；前一版 `1IzSIc-kSPDa8pOHDy94BZZTIppF6ZI-O`（11/24 00:57，搭配後台第 10 版：圖例改成可勾選（存在瀏覽器 localStorage `wens.calOff`）、貝果到貨 🥯、LIVE王 兩本收成「🎤 演出／🎫 售票」一組且不佔月曆格子只標 🎤／🎫、右側「近期節目」卡＝後台 getUpcoming(90)，依月份分段、行程說明／地點有網址就出「購票 ↗」；示意 mockups/cal-legend-check.html＝https://claude.ai/artifact/B4BkFCCHByYXCqoknwXD9C）；更早一版 `17Nletr7vQgrdA8lZ8Pbz7QCwUh_HezQ3`（11/23 15:49，行程日曆改讀 iamsyuanyu.chen 日曆清單裡的全部日曆＝calList_，分享／訂閱進來的自動出現、各自顏色）；更早一版 `1hlgDk-7hnCbiyMv5FLjZ9DPhqZfUwRKx`（11/23 15:28，側欄換頁修好：Apps Script 網頁在框裡，`#連結` 不會傳進來，改成頁面自己記目前分頁、用 google.script.history 同步網址）；更早一版 `1I5FUr_VLPqjv_L7zqMkzAswDSVLTpMXO`（11/23 15:14，行程日曆接 Google 日曆：讀 Work／chocolate871224／節假日，可新增；後台要貼新版 Code.gs＋執行 authorizeCalendar＋部署新版本，步驟頁 https://claude.ai/artifact/C5q7FNrJTmENFTQDMGTCsP；測試 `node 99_TEMP/test_cal.cjs`）；更早一版 `1Avzly76tL5hvVb5gK3ravz9bzqahd0kj`（11/23 15:04，延伸色淡藍紫 --em2、收據 v2（＋訂單也印）、「吃掉的」點一行開心得頁、半顆星；示意 mockups/lavender-receipt-review.html）；更早一版 `1slqjnuG9drTviR9AYqsAQo3ZflzYX97a`（11/23：三種來源＋平台 logo、手機版兩行卡片、已抵達欄）；前一版 `1omz_BBz9qPfAnoCbCsplT_ykm4RbOkI9`；舊檔 `1I7bRz-…` 只當備援 |
| 初始資料（雲端硬碟） | 「Wen's 工作台 · 初始資料（seed.json）」id `1_aAi5_aFdY7Lf6YqULnJlj2p66zqSb4N`，只在第一次開啟時用過 |
| 試算表（資料正本） | 「Wen's 工作台 · 貝果資料庫」 https://docs.google.com/spreadsheets/d/1OQIZFtB58dPozx_AaMIydJBx4pOnnD3rz9lbucIpdB4/edit （擁有者 iamsyuanyu.chen） |
| 後台程式 | `gas/Code.gs`（綁在試算表上的 Apps Script；`SEED` 是 11/23 從舊資料庫搬來的資料，只在第一次開啟時寫入） |
| 網頁 | `gas/Index.html`（由 `mockups/interaction-demo.html` 產生，改 google.script.run 讀寫） |
| 安裝步驟＋程式碼複製頁 | `gas/copy-page.html` → https://claude.ai/artifact/Bf9TkbB4kHmLLChrArjQ2E |
| 互動示範（設計確認用） | `mockups/interaction-demo.html` → https://claude.ai/artifact/A2H9BqW9CNtn4w4TdGPhgB |

試算表分頁：品項、訂單、吃掉紀錄、分類、來源、品牌（11/25 起；logo 存成圖片字串，每格上限 5 萬字，網頁會自動壓縮）。品項的「價格」欄改叫「單價」（每顆價格）。第一列是欄位名稱，不要改；階段用中文（製作中／已抵達／冷凍庫／吃完；舊的「運送中」讀進來會當成未到店，回到製作中）。

**訂單規則（11/23 起）**：來源三種——店家購買（填店家名稱）、網友收購、社團團購（後兩者填平台 IG／Threads／LINE／其他＋對方或團主名稱，平台存在「訂單 → 平台」欄）。一筆訂單只會在一欄；「運送中」不是一欄，而是製作中的訂單到了出貨日自動標示＋提醒；按「到店了」整筆移到「已抵達」。

> **11/23 事故**：品項分頁被轉成「表格」（欄位有型別），舊版存檔先清空再寫入、寫入失敗，品項全被清空。已用版本記錄還原到 11/23 凌晨 2:16。第 3、4 版起：寫入失敗會放回原資料、網頁送來 0 筆品項時拒絕存檔，分頁是不是表格都能存。資料出事先去「檔案 → 版本記錄」還原。
重建：`python3 -I 99_TEMP/build_gas.py`（從示範頁產生 gas/），測試：`node 99_TEMP/test_gas.cjs`，複製頁：`python3 -I 99_TEMP/copy_page.py`。

## 舊版：三個地方，各管一件事

| 東西 | 在哪裡 | 誰是正本 |
|---|---|---|
| 網頁的設計和程式 | `2_Project/Wens工作台/index.html` | **這個檔案** |
| 線上網址（手機、電腦都開這個） | https://claude.ai/artifact/4R8JXN1Yr4kU5jcBA3rAjv | 由上面那個檔案發佈 |
| 貝果資料 | 網址自己的資料庫，文件 `bagel/state` | **資料庫**（頁面上改、或叫 Claude 改都會寫進這裡） |
| 本機預覽用的假資料 | `bagel-sample.json` | 只給本機預覽用，線上不會讀它 |

設計規範：Wen's 設計系統 https://claude.ai/artifact/SZvGVrCiMguDEUntmp253A（外框中性灰白、品牌色只在內容裡、框內文字置中、螢光色只當底色配深字）。

## 改設計的流程（任何一個 Claude 都照這個做）

1. **先同步**：用 Artifact 工具 `read` 線上網址，比對 `index.html`。線上比較新（例如在 claude.ai 聊天裡改過），就先把線上版本存回 `index.html`。
2. **改 `index.html`**，用本機預覽看：`.claude/launch.json` 的 `wens-desk-preview`（http://127.0.0.1:8766）。本機預覽讀 `bagel-sample.json`，改了不會存到線上。
3. **給 Wendy 看示意**，她確認後再發佈。
4. **發佈**：Artifact 工具 publish，`url` 填上面的網址、`file_path` 填 `index.html` 的完整路徑。不要拿掉 `db` 能力，資料庫規則是 `read/write: admin`（只有 Wendy 讀寫）。
5. 改設計**不會動到資料**；資料只在資料庫。

## 改資料的流程

- Wendy 自己在頁面上改：點卡片就能改剩餘數量、品牌、分類、價格、階段、哪個家；拖曳換階段；拖到 😋 吃掉。都會自動存。
- 叫 Claude 改：用 ArtifactData 工具讀 `bagel` / `state`，改完用 `set` 寫回（帶上讀到的 `if_version`）。
- 她傳整份現況清單時：頁面上的「📋 貼上清單 → 用這份清單更新全部狀態」最快；Claude 也可以照同樣規則改資料庫。

## 資料格式（`bagel/state`）

```
{ v: 1,
  items:  [{ id, name, brand, qty, cat, guess, status, order, home, price }],
  orders: { <id>: { id, source: 'shop'|'resale'|'', seller, date: 'YYYY-MM-DD'|null, pickup: '超商'|'面交'|'宅配' } },
  eaten:  [{ d, n, b, per, id, r }],
  cats:   [{ id, label, emoji, color, per, unit }] }
```

- `status`：`making` 製作中 → `shipping` 出貨中 → `arrived` 已抵達 → `fridge` 冰箱 → `done` 吃完
- `home`：`台北` / `高雄`（只有在冰箱時有值）
- 一份的算法：空貝 1 顆、夾餡半顆、酸種片 2.5 片（`cats[].per`）
- `guess: true`＝分類是 Claude 依品名猜的，等 Wendy 確認

## 還沒確認的事

- 高雄的抹茶酸種 3 片：Phang 還是 ICF？
- 芝麻姥姥、奶香金萱、抹茶草莓奶酥、咖啡奶酥：是不是夾餡？
- 紅烏龍：是不是空貝？
- 重點色選哪一組（頁面最上方的「重點色比較」）
