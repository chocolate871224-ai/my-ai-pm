/* =====================================================================
 * 12/2 信件細節・追蹤・連結預覽（pure functions, tested by 99_TEMP/todo/test_mailx.cjs）
 * - mxDetail_(body)   : what a mail asks you to do → {info:[...], secs:[{h, items:[{t, sm}]}]}
 * - mxKind_(text)     : 'offer' | 'interview' | ''
 * - mxWait_(myBody)   : the sentence in MY mail that waits on the other side (未收到…／麻煩再提供…) or ''
 * - mxPeek_(html,url) : a page's own title + description for 待閱讀
 * ===================================================================== */
var MX_BULLET = /^[\s•●・‧·\-–—*□■◆◇▪►▶➤✔✓☐☑①-⑳]+/;
var MX_NUM = /^\s*(\(?\d{1,2}[.、)）]|[一二三四五六七八九十]{1,2}[、.．])\s*/;
var MX_QUOTE = /^(.*於\s*\d{4}年.*寫道[:：]?|On .+wrote:|-{3,}\s*Original Message|寄件者[:：]|From:\s)/;

function mxLines_(body) {
  var out = [], lines = String(body || '').replace(/\r/g, '').split('\n');
  for (var i = 0; i < lines.length; i++) {
    var raw = lines[i];
    if (MX_QUOTE.test(raw.trim()) || /^>/.test(raw.trim())) break; // stop at the quoted older mail
    var s = raw.replace(MX_BULLET, '').replace(MX_NUM, '').replace(/\s+/g, ' ').trim();
    if (s) out.push({s: s, raw: raw});
  }
  return out;
}
function mxClean_(s) { return String(s || '').replace(/<(https?:|mailto:)[^>]*>/g, '').replace(/https?:\/\/[^\s<>]+/g, '').replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '').replace(/\s+/g, ' ').replace(/[、，,；;:：\s]+$/, '').trim(); }
function mxCut_(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }

/* a heading: short text ending with ： (or 「…如下」), or a short "X：(說明…)" line that introduces a list */
function mxHead_(s) {
  var m = /^([^：:]{2,12})[：:]\s*(.*)$/.exec(s);
  if (m && (!m[2] || /^[（(]/.test(m[2]))) return m[1].replace(/及相關資訊如下|如下/, '').trim();
  if (/^.{2,14}(如下|規範)$/.test(s)) return s.replace(/及相關資訊如下|如下/, '').trim();
  return '';
}
var MX_INFO = /^(報到|面試|面談|會議|活動|集合)?(時間|日期|地點|地址|聯絡人|聯絡電話)[：:]/;
var MX_ASK = /請(您)?(務必)?(於|在)?.{0,12}(回覆|回傳|繳交|攜帶|提供|填寫|準備|確認|簽署|寄回)/;
var MX_SKIP_SEC = /^$/;      // nothing skipped: forms filled in on the day are still things she must do
var MX_SKIP_LINE = /^(謝謝|感謝|若有任何問題|如有任何問題|竭誠歡迎|恭喜|敬祝|祝|Best|Regards|Cheers|Thanks)/i;

function mxDetail_(body) {
  var L = mxLines_(body), info = [], secs = [], cur = null, skip = false, n = 0;
  for (var i = 0; i < L.length && n < 30; i++) {
    var s = L[i].s, raw = L[i].raw.trim();
    if (MX_SKIP_LINE.test(s)) continue;
    if (/^[□☐■☑]/.test(raw)) continue;                  // reply options (□ 會如期報到…), not tasks
    if (/^※/.test(raw)) {                                // fine print: 「※ 離職證明：需有公司用印…」 details the item above; a deadline goes to info
      var fm = /^※\s*([^：:（(]{2,8})[：:]\s*(.+)$/.exec(s), last = cur && cur.items[cur.items.length - 1];
      if (fm && cur && /^\s{4,}/.test(L[i].raw)) {
        var ft = mxClean_(fm[1]), fs = mxClean_(fm[2]).replace(/[（(][^)）]*[)）]?/g, '').trim();
        if (last && !last.fine && last.t.indexOf(ft) >= 0) { cur.items.pop(); n--; }
        cur.items.push({t: mxCut_(ft, 30), sm: mxCut_(fs, 30), fine: 1}); n++;
      } else if (/逾期|期限|截止|週內|日內/.test(s) && info.length < 6) info.push(mxCut_(mxClean_(s.replace(/^※\s*/, '')), 60));
      continue;
    }
    if (MX_INFO.test(s)) { var v = mxClean_(s); if (v.length > 4 && info.length < 6) info.push(mxCut_(v, 60)); continue; }
    if (/電話聯繫|出入口/.test(s) && /^[（(]/.test(s) && info.length < 6) { info.push(mxCut_(mxClean_(s.replace(/^[（(]\s*(提醒您?[，,]?\s*)?(請)?/, '').replace(/[)）]$/, '')), 60)); continue; }
    if (/^(交通資訊|附件請於|醫療院所查詢)/.test(s)) continue;
    s = s.replace(/\s※.*$/, '');                         // 「…影本一份 ※三創數位 (股)公司統編…」: trailing fine print
    s = s.replace(/^請參[照閱](連結)?附件\s*[（(]?[一二三四五六七八九十\d]{0,2}[)）]?\s*/, '');   // 「請參照連結附件(三)員工服勤服裝規範」
    var h = mxHead_(s);
    if (h && /[：:]\s*[（(]/.test(s) && cur && L[i + 1] && mxHead_(L[i + 1].s)) h = '';   // 「生活照電子檔與自我介紹: (請參閱附件02)」 right before the next heading is an item
    if (h) { skip = MX_SKIP_SEC.test(h); if (!skip) { cur = {h: h, items: []}; secs.push(cur); } continue; }
    var bullet0 = MX_BULLET.test(raw) || MX_NUM.test(raw);
    if (skip && !(MX_ASK.test(s) && !bullet0)) continue;
    skip = false;
    var bullet = MX_BULLET.test(raw) || MX_NUM.test(raw);
    if (!bullet && !MX_ASK.test(s)) continue;
    var t = mxClean_(s);
    if (t.length < 2) continue;
    var sm = '', m = /^([^：:（(]{2,24})[：:（(]\s*(.+?)[)）]?$/.exec(t);
    if (m) { t = m[1].trim(); sm = mxClean_(m[2]).replace(/^[（(]|[)）]$/g, ''); }
    if (MX_ASK.test(s) && !bullet) { // a sentence like 「請於收到後2日內，以電子郵件回覆報到意願」
      var w = /(\d+\s*日內|\d{1,2}\s*[\/月]\s*\d{1,2}\s*日?\s*前)/.exec(s);
      t = (/回覆/.test(s) ? '回覆' + (/意願/.test(s) ? '意願' : '') : mxCut_(t, 24)); sm = w ? w[1].replace(/\s+/g, '') : sm;
      if (!cur || cur.h !== '回覆') { cur = {h: '回覆', items: []}; secs.push(cur); }
    } else if (!cur) { cur = {h: '要準備的', items: []}; secs.push(cur); }
    if (cur.items.some(function (x) { return x.t === t; })) continue;
    cur.items.push({t: mxCut_(t, 30), sm: mxCut_(sm, 30)}); n++;
  }
  secs = secs.filter(function (x) { return x.items.length; });
  secs.forEach(function (x) { x.items.forEach(function (it) { delete it.fine; it.sm = it.sm.replace(/^請參[照閱](連結)?(附件)\s*(\S+)$/, '看$2$3'); }); });
  secs.forEach(function (x) { x.h = x.h.replace(/^Email\s*繳交$/i, '報到前 Email').replace(/^(報到)?當天繳交$/, '報到當天帶').replace(/^(報到)?當[日天]填寫資料$/, '報到當天填寫'); });
  secs.sort(function (a, b) { return (b.h === '回覆') - (a.h === '回覆'); });
  return {info: info, secs: secs};
}

function mxKind_(text) {
  if (/錄取|報到|任用|offer letter|錄用/i.test(text)) return 'offer';
  if (/面試|面談|interview/i.test(text)) return 'interview';
  return '';
}
function mxReportDue_(text, base) {
  var m = /報到(時間|日期)?[：:\s]*(\d{4})\s*[\/年.-]\s*(\d{1,2})\s*[\/月.-]\s*(\d{1,2})/.exec(text || '');
  if (m) return m[2] + '-' + ('0' + m[3]).slice(-2) + '-' + ('0' + m[4]).slice(-2);
  m = /報到(時間|日期)?[：:\s]*(\d{1,2})\s*[\/月]\s*(\d{1,2})/.exec(text || '');
  if (!m) return '';
  var y = (base || new Date()).getFullYear();
  return y + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
}

/* the sentence in my own mail that is waiting on them */
var MX_WAIT = /(未收到|沒收到|沒有收到|還沒收到|尚未收到|再提供|再傳|再寄|方便.{0,6}提供|再麻煩.{0,10}(告訴|提供|回覆|確認)|請再告訴|再告訴我|等您(的)?(回覆|消息)|期待您的回覆|回覆我|請問.{0,20}(嗎|呢)[?？]?$)/;
function mxWait_(body) {
  var L = mxLines_(body).map(function (x) { return x.s; }).join('\n');
  var parts = L.split(/[\n。！!？?，,]/);
  for (var i = 0; i < parts.length; i++) {
    var p = parts[i].trim(), m = MX_WAIT.exec(p);
    if (!m) continue;
    var s = p.replace(/^(實在|真的)?很?不好意思|^抱歉|^另外|^想(再)?跟您確認|^請問/g, '').replace(/^[，,\s]*(我這邊|我)?/, '').replace(/[，,\s]+$/, '').trim();
    return mxCut_(s || p, 26);
  }
  return '';
}

/* 待閱讀: a page's own title and description */
function mxDecode_(s) {
  return String(s || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, function (_, n) { return String.fromCharCode(+n); }).replace(/&#x([0-9a-f]+);/gi, function (_, n) { return String.fromCharCode(parseInt(n, 16)); })
    .replace(/\s+/g, ' ').trim();
}
function mxMeta_(html, key) {
  var re = new RegExp('<meta[^>]+(?:property|name)=["\']' + key + '["\'][^>]*>', 'i'), m = re.exec(html);
  if (!m) return '';
  var c = /content=["']([^"']*)["']/i.exec(m[0]);
  return c ? mxDecode_(c[1]) : '';
}
var MX_WALLED = /(^|\.)(instagram\.com|threads\.net|threads\.com|facebook\.com|fb\.watch)$/i;
function mxPeek_(html, url) {
  html = String(html || '').slice(0, 300000);
  var host = (/^https?:\/\/([^\/?#]+)/i.exec(url || '') || [])[1] || '';
  host = host.replace(/^www\.|^m\./i, '');
  var t = mxMeta_(html, 'og:title') || mxMeta_(html, 'twitter:title') || mxDecode_((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html) || [])[1] || '');
  var d = mxMeta_(html, 'og:description') || mxMeta_(html, 'description') || mxMeta_(html, 'twitter:description');
  t = t.replace(/\s*[·|｜-]\s*GitHub\s*$/i, '').replace(/^Release\s+/i, '').replace(/\s*·\s*[\w.-]+\/[\w.-]+\s*$/, '').trim();
  var walled = MX_WALLED.test(host), acct = '';
  if (walled) {
    var h1 = /\(@([\w.]+)\)/.exec(t + ' ' + d) || /@([\w.]{2,30})/.exec(d), n1 = /^(.{1,40}?)\s+(?:on|在)\s+(Instagram|Threads|Facebook)/i.exec(t);
    acct = h1 ? '@' + h1[1] : n1 ? n1[1].replace(/^@/, '') : '';
    if (!t || /^(Instagram|Threads|Facebook|Log in|登入)/i.test(t) || /Log in|登入/i.test(t) || /\s(on|在)\s(Instagram|Threads|Facebook)/i.test(t)) t = '';
    var kind = /\/reel|\/reels|\/tv\//i.test(url) ? '影片' : '貼文', app = /threads/i.test(host) ? 'Threads' : /facebook|fb\./i.test(host) ? 'FB' : 'IG';
    if (!t || t.length > 60) t = (acct ? acct + ' 的 ' : '') + app + ' ' + kind;
    if (/^\d[\d,.]*\s*(likes|個讚)|Log in|登入/i.test(d)) d = '';
  }
  return {t: mxCut_(t, 80), desc: mxCut_(d, 140), site: host, walled: walled && !d};
}
