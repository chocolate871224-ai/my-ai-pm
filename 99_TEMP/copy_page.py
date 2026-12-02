import html
root = '/Users/c.syuanyu/Downloads/ai-pm-starter-main/2_Project/Wens工作台/gas/'
code = open(root + 'Code.gs', encoding='utf-8').read()
index = open(root + 'Index.html', encoding='utf-8').read()
SHEET = 'https://docs.google.com/spreadsheets/d/1OQIZFtB58dPozx_AaMIydJBx4pOnnD3rz9lbucIpdB4/edit'
page = """<title>貝果資料庫安裝</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Color+Emoji&display=swap">
<style>
:root{--bg:#f2f2f2;--sheet:#ffffff;--ink:#1f2421;--muted:#66706a;--line:#dde3de;--em:#7a3fc4;--em-ink:#ffffff;--hl:#d4f53c;--hl-ink:#1f2a00;--code:#f6f4fb;
  --sans:-apple-system,"PingFang TC","Noto Sans TC","Microsoft JhengHei","Noto Color Emoji",sans-serif}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--bg:#111211;--sheet:#1a1b1a;--ink:#e7ece8;--muted:#9aa59e;--line:#2e3632;--em:#c9a6f7;--em-ink:#241040;--hl:#c8ec2e;--hl-ink:#1a2300;--code:#201c28;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#111211;--sheet:#1a1b1a;--ink:#e7ece8;--muted:#9aa59e;--line:#2e3632;--em:#c9a6f7;--em-ink:#241040;--hl:#c8ec2e;--hl-ink:#1a2300;--code:#201c28;color-scheme:dark}
*{box-sizing:border-box}
body{background:var(--bg);color:var(--ink);font:15px/24px var(--sans);margin:0}
main{max-width:860px;margin:0 auto;padding-block:32px 64px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));display:flex;flex-direction:column;gap:20px}
h1{font-size:26px;line-height:34px;margin:0}
.lede{color:var(--muted);margin:4px 0 0}
.card{background:var(--sheet);border:1px solid var(--line);border-radius:16px;padding:20px}
ol.steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px;counter-reset:s}
ol.steps li{display:grid;grid-template-columns:32px minmax(0,1fr);gap:12px;align-items:start;counter-increment:s}
ol.steps li::before{content:counter(s);width:32px;height:32px;border-radius:50%;background:var(--em);color:var(--em-ink);font-weight:700;font-size:15px;line-height:1;display:inline-flex;align-items:center;justify-content:center}
ol.steps b{font-weight:600}
ol.steps small{display:block;color:var(--muted);font-size:13px;line-height:20px}
a{color:var(--em);font-weight:600}
.kbd{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:6px;border:1px solid var(--line);background:var(--code);font-size:13px;line-height:1;white-space:nowrap}
.file-h{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px}
.file-h h2{font-size:17px;line-height:24px;margin:0}
.file-h .note{color:var(--muted);font-size:13px}
.btn{margin-left:auto;height:40px;padding:0 18px;border-radius:10px;border:0;background:var(--hl);color:var(--hl-ink);font:inherit;font-size:15px;font-weight:700;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px}
.btn.done{background:var(--em);color:var(--em-ink)}
textarea{width:100%;height:180px;border:1px solid var(--line);border-radius:10px;background:var(--code);color:var(--ink);font:12px/18px ui-monospace,"SF Mono",Menlo,monospace;padding:10px 12px;resize:vertical}
.warn{font-size:14px;line-height:22px;padding:12px 14px;border-radius:10px;background:var(--code);border-left:0}
</style>
<main>
  <header><h1>🥯 貝果資料庫安裝</h1><p class="lede">把工作台接上你的 Google 試算表。裝一次就好，之後打開網址就能用，所有改動都存進試算表。</p></header>
  <section class="card" style="border-color:var(--em)">
    <h2 style="font-size:17px;line-height:24px;margin:0 0 12px">📦 12/2 中午更新：官網到貨信自動對上訂單＋錄取信列出「報到當天填寫」（2 步，要用電腦）</h2>
    <ol class="steps">
      <li><div><b>用 iamsyuanyu.chen 打開 <a href="https://script.google.com/home/projects/1Aa4KQGoqLPyQm8NDsovoOyNBB15WpHl00LNiV_fLnojhOe9pwgVSsD0j/edit">Apps Script 編輯器</a>，按下面的「複製 Code.gs」，到「程式碼.gs」全選刪掉、貼上，按 <span class="kbd">💾 儲存</span></b><small>這次不用執行 setupDesk、也不用重新授權；chocolate 那個每 30 分鐘看訂單信的設定會自動用新程式</small></div></li>
      <li><div><b>右上 <span class="kbd">部署</span> › <span class="kbd">管理部署作業</span> › ✏️ 編輯 › 版本選 <span class="kbd">新版本</span> › <span class="kbd">部署</span></b><small>其他設定不用動，網址不會變。之後三明治自己來這類官網寄的出貨／到店信，只要信裡有品牌名，貝果頁那張訂單就會自己變「到了」</small></div></li>
    </ol>
  </section>
  <section class="card">
    <h2 style="font-size:17px;line-height:24px;margin:0 0 12px">第一次安裝（已經裝好了，不用再做）</h2>
    <ol class="steps">
      <li><div><b>用 iamsyuanyu.chen 這個帳號打開試算表</b><small><a href="__SHEET__">Wen's 工作台 · 貝果資料庫</a>（建在這個帳號的雲端硬碟）</small></div></li>
      <li><div><b>上方選單 <span class="kbd">擴充功能</span> › <span class="kbd">Apps Script</span></b><small>會開一個新分頁，裡面有一個檔案叫「程式碼.gs」</small></div></li>
      <li><div><b>按下面的「複製 Code.gs」，到「程式碼.gs」全選刪掉，貼上</b><small>Mac 是 ⌘A 全選、⌘V 貼上</small></div></li>
      <li><div><b>左邊「檔案」旁的 <span class="kbd">＋</span> › <span class="kbd">HTML</span>，檔名打 <span class="kbd">Index</span></b><small>只打 Index 就好，它會自己加 .html；把裡面原本的內容刪掉，貼上「複製 Index.html」的內容</small></div></li>
      <li><div><b>按 <span class="kbd">💾 儲存</span>，再按右上 <span class="kbd">部署</span> › <span class="kbd">新增部署作業</span></b><small>齒輪選「網頁應用程式」；執行身分：<b>我</b>；誰可以存取：<b>只有我自己</b>；按「部署」</small></div></li>
      <li><div><b>第一次會要你授權，按「授權存取」選同一個帳號</b><small>出現「Google 尚未驗證這個應用程式」時，按「進階」›「前往…（不安全）」，這是你自己寫的程式，可以放心</small></div></li>
      <li><div><b>複製畫面上的「網頁應用程式網址」打開</b><small>第一次打開會自動把你目前的 33 項貝果資料放進試算表，之後就以試算表為準。可以加到書籤或手機主畫面</small></div></li>
    </ol>
  </section>
  <section class="card"><div class="file-h"><h2>Code.gs</h2><span class="note">後台：讀寫試算表</span><button class="btn" data-copy="c1">複製 Code.gs</button></div><textarea id="c1" readonly>__CODE__</textarea></section>
  <section class="card"><div class="file-h"><h2>Index.html</h2><span class="note">網頁畫面</span><button class="btn" data-copy="c2">複製 Index.html</button></div><textarea id="c2" readonly>__INDEX__</textarea></section>
  <p class="warn">試算表裡有 5 個分頁：品項、訂單、吃掉紀錄、分類、來源。可以直接在試算表改字，網頁重新整理就會讀到；但不要改第一列的欄位名稱。</p>
</main>
<script>
document.addEventListener('click',function(e){var b=e.target.closest('[data-copy]');if(!b)return;var t=document.getElementById(b.dataset.copy),label=b.textContent;
  function done(){b.textContent='已複製 ✓';b.classList.add('done');setTimeout(function(){b.textContent=label;b.classList.remove('done')},2000)}
  try{navigator.clipboard.writeText(t.value).then(done,function(){t.focus();t.select();document.execCommand('copy');done()})}catch(_){t.focus();t.select();document.execCommand('copy');done()}});
</script>
"""
page = page.replace('__SHEET__', SHEET).replace('__CODE__', html.escape(code)).replace('__INDEX__', html.escape(index))
open(root + 'copy-page.html', 'w', encoding='utf-8').write(page)
print('ok', len(page))
