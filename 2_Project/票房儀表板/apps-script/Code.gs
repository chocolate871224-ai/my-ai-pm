/**
 * Box-office scraper for 寬宏 / KKTIX / 遠大 (Ticket Plus).
 * Runs every 30 minutes via a time trigger and writes to the bound spreadsheet:
 *   最新 — one row per session, latest values (upsert by key)
 *   紀錄 — every run appended, for trend curves
 *   錯誤 — fetch / parse failures
 * 拓元 is intentionally not scraped (robots.txt disallows the session pages).
 */

const CONFIG = {
  DELAY_MS: 1000,            // pause between requests, be gentle
  CACHE_SECONDS: 6 * 3600,   // venue lookups rarely change
  TIME_BUDGET_MS: 5 * 60 * 1000, // Apps Script hard limit is 6 min
};

// Order matters: more specific names first (Legacy TERA before Legacy Taipei).
const VENUES = [
  { name: 'Legacy TERA', match: ['legacytera'] },
  { name: 'Legacy Taipei', match: ['legacytaipei', 'taipeilegacy', 'legacy台北', 'legacy臺北'] },
  { name: '台北流行音樂中心表演廳', match: ['流行音樂中心'], exclude: ['高雄', '高流'] },
  { name: '台北小巨蛋', match: ['小巨蛋'] },
  { name: '台北大巨蛋', match: ['大巨蛋', '台北巨蛋', '臺北巨蛋'] },
  { name: 'Zepp New Taipei', match: ['zepp'] },
  { name: '高雄巨蛋', match: ['高雄巨蛋'] },
  { name: '高雄世運', match: ['世運', '高雄國家體育場'] },
];

const KKTIX_KEYWORDS = ['Legacy TERA', 'Legacy Taipei', '流行音樂中心', '小巨蛋', '大巨蛋', 'Zepp', '高雄巨蛋', '世運'];

const KHAM = 'https://kham.com.tw';
const TP_API = 'https://apis.ticketplus.com.tw/config/api/v1/';

const HEADERS = ['更新時間', '售票網站', '場館', '節目', '場次時間', '狀態', '剩餘', '票區明細', '網址', 'key'];

// ---------- entry points ----------

function runAll() {
  const started = Date.now();
  const now = new Date();
  const ctx = { started, now, errors: [] };
  const rows = [];
  [['寬宏', scrapeKham_], ['KKTIX', scrapeKktix_], ['遠大', scrapeTicketplus_]].forEach(([site, fn]) => {
    try {
      rows.push.apply(rows, fn(ctx));
    } catch (e) {
      ctx.errors.push([now, site, String(e && e.message || e)]);
    }
  });
  writeLatest_(rows, now);
  appendLog_(rows, now);
  writeErrors_(ctx.errors);
  Logger.log('rows=%s errors=%s seconds=%s', rows.length, ctx.errors.length, (Date.now() - started) / 1000);
}

/** Run once by hand to install the 30-minute trigger. */
function setupTrigger() {
  ScriptApp.getProjectTriggers()
    .filter((t) => t.getHandlerFunction() === 'runAll')
    .forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('runAll').timeBased().everyMinutes(30).create();
}

// ---------- 寬宏 ----------

function scrapeKham_(ctx) {
  const out = [];
  const list = get_(KHAM + '/application/utk01/UTK0101_03.aspx');
  const ids = uniq_(matchAll_(list, /PRODUCT_ID=([A-Z0-9]+)/g));
  ids.forEach((id) => {
    if (overBudget_(ctx)) return;
    try {
      const sessionUrl = KHAM + '/application/UTK02/UTK0201_00.aspx?PRODUCT_ID=' + id;
      // Skip products whose sessions are not at our venues (cached).
      const relevant = cached_('kham:' + id, () => {
        const p = parseKhamSessions_(get_(sessionUrl));
        return p.sessions.some((s) => venueOf_(s.place)) ? 1 : 0;
      });
      if (!relevant) return;
      const page = parseKhamSessions_(get_(sessionUrl));
      // Big shows list one row per price group for the same date; merge them per date.
      const groups = {};
      page.sessions.forEach((s) => {
        const venue = venueOf_(s.place);
        if (!venue) return;
        const g = groups[s.when] || (groups[s.when] = { venue, when: s.when, statuses: [], areas: [], counted: false });
        g.statuses.push(s.status);
        if (s.perfId && !overBudget_(ctx)) {
          const areas = parseKhamAreas_(get_(KHAM + '/application/UTK02/UTK0201_000.aspx?PERFORMANCE_ID=' + s.perfId + '&PRODUCT_ID=' + id));
          if (areas.length) g.counted = true;
          g.areas.push.apply(g.areas, areas);
        }
      });
      Object.keys(groups).forEach((when) => {
        const g = groups[when];
        const nums = g.areas.filter((a) => /^\d+$/.test(a.left)).map((a) => Number(a.left));
        let status = g.statuses.some((x) => x === '立即訂購') ? '售票中' : (g.statuses[0] || '');
        let left = '';
        let detail = '';
        if (g.counted) {
          left = nums.reduce((a, b) => a + b, 0);
          detail = g.areas.map((a) => a.name + '：' + a.left).join('、');
          if (left === 0) status = '已售完';
        }
        out.push(row_('寬宏', g.venue, page.title, when, status, left, detail, sessionUrl, 'kham:' + id + ':' + when));
      });
    } catch (e) {
      ctx.errors.push([ctx.now, '寬宏', id + ' ' + (e && e.message || e)]);
    }
  });
  return out;
}

function parseKhamSessions_(html) {
  const title = decode_((html.match(/class="eventTitle">([^<]+)</) || [])[1] || '');
  const sessions = [];
  html.split(/<tr[\s>]/).forEach((raw) => {
    const chunk = raw.split('</tr>')[0];
    const place = (chunk.match(/id="PLACE_NAME">([^<]+)</) || [])[1];
    if (!place) return;
    const when = ((chunk.match(/(\d{4}\/\d{2}\/\d{2})\([^)]*\)\s*(\d{2}:\d{2})/) || []).slice(1, 3)).join(' ');
    const perfId = (chunk.match(/PERFORMANCE_ID=([A-Z0-9]+)/) || [])[1] || '';
    const cells = chunk.split(/<td[\s>]/);
    const status = stripTags_(cells[cells.length - 1]);
    sessions.push({ place: decode_(place.trim()), when, perfId, status });
  });
  return { title, sessions };
}

function parseKhamAreas_(html) {
  const re = /data-title="票區：">([^<]*)<\/td>[\s\S]*?data-title="空位：">([\s\S]*?)<\/td>/g;
  const out = [];
  let m;
  while ((m = re.exec(html))) out.push({ name: decode_(m[1].trim()), left: stripTags_(m[2]) });
  return out;
}

// ---------- KKTIX ----------

function scrapeKktix_(ctx) {
  const out = [];
  const seen = {};
  KKTIX_KEYWORDS.forEach((kw) => {
    if (overBudget_(ctx)) return;
    let feed;
    try {
      feed = get_('https://kktix.com/events.json?search=' + encodeURIComponent(kw), true);
    } catch (e) {
      ctx.errors.push([ctx.now, 'KKTIX', kw + ' ' + (e && e.message || e)]);
      return;
    }
    (feed.entry || []).forEach((en) => {
      const slug = ((en.url || '').match(/\/events\/([^/?#]+)/) || [])[1];
      if (!slug || seen[slug] || overBudget_(ctx)) return;
      seen[slug] = 1;
      try {
        const base = cached_('kktix:' + slug, () => {
          const ev = get_('https://kktix.com/g/events/' + slug + '/base_info', true).eventData.event;
          return { location: ev.location || '', address: ev.location_address || '', start: ev.start_at, end: ev.end_at };
        });
        const venue = venueOf_(base.location) || venueOf_(base.address);
        if (!venue) return;
        if (base.end && new Date(base.end) < ctx.now) return;
        const reg = get_('https://kktix.com/g/events/' + slug + '/register_info', true);
        const tickets = reg.tickets || [];
        // A show is often split into several KKTIX pages; the umbrella page has no tickets.
        if (!tickets.length) return;
        const inStock = tickets.filter((t) => t.in_stock).length;
        out.push(row_('KKTIX', venue, en.title || slug, fmtTime_(base.start), kktixStatus_(reg.register_status), '',
          tickets.length ? '有票票種 ' + inStock + ' / ' + tickets.length : '', en.url, 'kktix:' + slug));
      } catch (e) {
        ctx.errors.push([ctx.now, 'KKTIX', slug + ' ' + (e && e.message || e)]);
      }
    });
  });
  return out;
}

function kktixStatus_(s) {
  // Seen live: IN_STOCK, SOLD_OUT, OUT_OF_STOCK, COMING_SOON. Others pass through raw.
  const map = { IN_STOCK: '售票中', SOLD_OUT: '已售完', OUT_OF_STOCK: '暫無票', COMING_SOON: '尚未開賣' };
  return map[s] || s || '';
}

// ---------- 遠大 Ticket Plus ----------
// Sessions, venues and dates come from public JSON. Per-session sales status sits
// behind an encrypted id, which we deliberately do not reverse, so status stays blank.

function scrapeTicketplus_(ctx) {
  const out = [];
  const today = Utilities.formatDate(ctx.now, 'Asia/Taipei', 'yyyy-MM-dd');
  const main = get_(TP_API + 'getS3?path=main/mainEvents.json', true);
  const info = main.allEventMainPageInfo || {};
  Object.keys(info).forEach((id) => {
    const ev = info[id];
    if (ev.hidden || (ev.end_date && ev.end_date < today) || overBudget_(ctx)) return;
    try {
      const sessions = cached_('tp:' + id, () =>
        (get_(TP_API + 'getS3?path=event/' + id + '/sessions.json', true).sessions || [])
          .filter((s) => !s.hidden)
          .map((s) => ({ id: s.sessionId, location: s.location || '', date: s.date || '', time: s.time || '' })));
      sessions.forEach((s) => {
        const venue = venueOf_(s.location);
        if (!venue) return;
        const when = (s.date.split(' ~ ')[0] + ' ' + s.time.split(' ~ ')[0]).trim().replace(/-/g, '/');
        out.push(row_('遠大', venue, ev.title, when, '（遠大未公開）', '', '', 'https://ticketplus.com.tw/activity/' + id, 'tp:' + s.id));
      });
    } catch (e) {
      ctx.errors.push([ctx.now, '遠大', id + ' ' + (e && e.message || e)]);
    }
  });
  return out;
}

// ---------- sheet output ----------

function sheet_(name, headers) {
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(headers);
    sh.setFrozenRows(1);
  }
  return sh;
}

function writeLatest_(rows, now) {
  const sh = sheet_('最新', HEADERS);
  const keyCol = HEADERS.indexOf('key');
  const existing = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, HEADERS.length).getValues() : [];
  const byKey = {};
  existing.forEach((r) => { byKey[r[keyCol]] = r; });
  rows.forEach((r) => { byKey[r[keyCol]] = r; });
  const all = Object.keys(byKey).map((k) => byKey[k])
    .sort((a, b) => String(a[2]).localeCompare(String(b[2])) || String(a[4]).localeCompare(String(b[4])));
  if (existing.length) sh.getRange(2, 1, existing.length, HEADERS.length).clearContent();
  if (all.length) sh.getRange(2, 1, all.length, HEADERS.length).setValues(all);
}

function appendLog_(rows, now) {
  if (!rows.length) return;
  const sh = sheet_('紀錄', HEADERS);
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEADERS.length).setValues(rows);
}

function writeErrors_(errors) {
  if (!errors.length) return;
  const sh = sheet_('錯誤', ['時間', '售票網站', '訊息']);
  sh.getRange(sh.getLastRow() + 1, 1, errors.length, 3).setValues(errors);
}

function row_(site, venue, title, when, status, left, detail, url, key) {
  return [new Date(), site, venue, title, when, status, left, detail, url, key];
}

// ---------- helpers ----------

function get_(url, json) {
  Utilities.sleep(CONFIG.DELAY_MS);
  const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true });
  const code = res.getResponseCode();
  if (code !== 200) throw new Error('HTTP ' + code + ' ' + url);
  const text = res.getContentText('UTF-8');
  return json ? JSON.parse(text) : text;
}

function cached_(key, fn) {
  const cache = CacheService.getScriptCache();
  const hit = cache.get(key);
  if (hit !== null) return JSON.parse(hit);
  const val = fn();
  try { cache.put(key, JSON.stringify(val), CONFIG.CACHE_SECONDS); } catch (e) { /* value too large, skip cache */ }
  return val;
}

function venueOf_(text) {
  const t = String(text || '').toLowerCase().replace(/\s+/g, '');
  const v = VENUES.find((x) => x.match.some((m) => t.indexOf(m) >= 0) &&
    !(x.exclude || []).some((m) => t.indexOf(m) >= 0));
  return v ? v.name : '';
}

function overBudget_(ctx) {
  return Date.now() - ctx.started > CONFIG.TIME_BUDGET_MS;
}

function matchAll_(s, re) {
  const out = [];
  let m;
  while ((m = re.exec(s))) out.push(m[1]);
  return out;
}

function uniq_(arr) {
  return arr.filter((x, i) => arr.indexOf(x) === i);
}

function stripTags_(s) {
  return decode_(String(s || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim());
}

function decode_(s) {
  return String(s).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');
}

function fmtTime_(iso) {
  return iso ? Utilities.formatDate(new Date(iso), 'Asia/Taipei', 'yyyy/MM/dd HH:mm') : '';
}
