/**
 * Wen's小助理 — two-way LINE assistant (Google Apps Script)
 *
 * - sendDailyScheduleToLine(): morning push (unchanged format), run by a time trigger
 * - doPost(e): LINE webhook. Parses free-form Chinese with Claude (Haiku) and
 *     - writes / updates / deletes events on Google Calendar
 *     - logs non-timed items (to-buy, done, waiting for delivery) to the "LINE 收件匣" sheet
 *     - answers schedule queries
 * - setup(): run once to create the inbox sheet and check settings
 *
 * Script Properties (Project Settings → Script properties):
 *   LINE_TOKEN          LINE Messaging API channel access token
 *   LINE_USER_ID        Your own LINE userId (only this user is served)
 *   ANTHROPIC_API_KEY   Claude API key
 *   INBOX_SHEET_ID      Filled in automatically by setup()
 *   CALENDAR_ID         Optional; defaults to your primary calendar
 */

const TZ = 'Asia/Taipei';
const MODEL = 'claude-haiku-5-5';
const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];
const TICKET_CAL = 'LIVE王 - 售票資訊';
const PERFORM_CAL = 'LIVE王 - 演出資訊';
const PENDING_TTL_SEC = 600; // numbered-choice replies stay valid for 10 minutes

// ───────────────────────────── settings ─────────────────────────────

function prop_(key, required) {
  const v = PropertiesService.getScriptProperties().getProperty(key);
  if (!v && required !== false) throw new Error('缺少指令碼屬性：' + key);
  return v;
}

function targetCalendar_() {
  const id = prop_('CALENDAR_ID', false);
  return id ? CalendarApp.getCalendarById(id) : CalendarApp.getDefaultCalendar();
}

/** Run once from the editor. Creates the inbox sheet and reports missing settings. */
function setup() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('INBOX_SHEET_ID')) {
    const ss = SpreadsheetApp.create("Wen's小助理 LINE 收件匣");
    const sh = ss.getSheets()[0];
    sh.setName('收件匣');
    sh.appendRow(['時間', '原話', '類型', '內容', '日期', '狀態']);
    sh.setFrozenRows(1);
    props.setProperty('INBOX_SHEET_ID', ss.getId());
    Logger.log('已建立收件匣：' + ss.getUrl());
  }
  ['LINE_TOKEN', 'LINE_USER_ID', 'ANTHROPIC_API_KEY'].forEach(function (k) {
    Logger.log(k + '：' + (props.getProperty(k) ? '已設定' : '❌ 還沒設定'));
  });
  Logger.log('指令碼時區：' + Session.getScriptTimeZone() + '（要是 Asia/Taipei）');
  Logger.log('寫入的日曆：' + targetCalendar_().getName());
}

// ───────────────────────────── morning push ─────────────────────────────

/** Time-triggered morning message. Format kept from the original version. */
function sendDailyScheduleToLine() {
  const msg = '📢 早安～.ᐟ.ᐟ.ᐟ\n\n🧚 Wen\'s小助理提醒你 ✨' + buildDaySections_(new Date(), '今天沒有安排任何行程。');
  pushLine_(msg);
}

/** Builds the 售票 / 演出 / Notice / 今日行程 sections for one day. */
function buildDaySections_(day, emptyText) {
  const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, 0, 0);
  const end = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 23, 59, 59);
  const ticket = [], perform = [], allDay = [], timed = [];

  CalendarApp.getAllCalendars().forEach(function (cal) {
    const name = cal.getName();
    cal.getEvents(start, end).forEach(function (ev) {
      const line = ev.isAllDayEvent()
        ? '- ' + ev.getTitle()
        : '- ' + Utilities.formatDate(ev.getStartTime(), TZ, 'HH:mm') + ' ' + ev.getTitle();
      if (name === TICKET_CAL) ticket.push(line);
      else if (name === PERFORM_CAL) perform.push(line);
      else if (ev.isAllDayEvent()) allDay.push(line);
      else timed.push({ t: ev.getStartTime().getTime(), line: line });
    });
  });
  timed.sort(function (a, b) { return a.t - b.t; });

  let out = '';
  if (ticket.length) out += '\n\n🎫 售票\n' + ticket.join('\n');
  if (perform.length) out += '\n\n🎤 演出\n' + perform.join('\n');
  if (allDay.length) out += '\n\n💖 Notice\n' + allDay.join('\n');
  if (timed.length) out += '\n\n🌷 今日行程\n' + timed.map(function (x) { return x.line; }).join('\n');
  if (!out) out = '\n\n' + emptyText;
  return out;
}

// ───────────────────────────── LINE webhook ─────────────────────────────

function doPost(e) {
  // One message at a time, so redeliveries and the chat history never race each other.
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const body = JSON.parse(e.postData.contents);
    const owner = prop_('LINE_USER_ID');
    const cache = CacheService.getScriptCache();
    (body.events || []).forEach(function (ev) {
      // Apps Script cannot read the X-Line-Signature header, so only the owner's messages are served.
      if (!ev.source || ev.source.userId !== owner) return;
      if (ev.type !== 'message' || !ev.message || ev.message.type !== 'text') return;
      // Apps Script answers LINE with a 302, which LINE counts as a failure and redelivers.
      // Handle every event exactly once.
      if (ev.deliveryContext && ev.deliveryContext.isRedelivery) return;
      const seenKey = 'evt_' + (ev.webhookEventId || ev.message.id);
      if (cache.get(seenKey)) return;
      cache.put(seenKey, '1', 21600);

      const text = ev.message.text.trim();
      let reply;
      try {
        reply = handleText_(text);
      } catch (err) {
        reply = '我這邊出錯了，這則還沒處理 🙏\n' + String(err.message || err).slice(0, 200);
        Logger.log(err.stack || err);
      }
      remember_('我', text);
      remember_('小助理', reply);
      replyLine_(ev.replyToken, reply);
    });
  } catch (err) {
    Logger.log('doPost error: ' + (err.stack || err));
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput('OK');
}

function handleText_(text) {
  const pending = getPending_();

  // Quick answers to "which one?" without asking Claude: 1 / 1、3 / 1.2.3 / 1-3 / 全部 / 都刪掉
  if (pending) {
    const picks = parsePicks_(text, pending.ids.length);
    if (picks) return resolvePending_(pending, picks);
  }

  const p = parseWithClaude_(text, pending);
  switch (p.action) {
    case 'choose':
      if (pending && p.choose_all) return resolvePending_(pending, range_(pending.ids.length));
      if (pending && p.choices && p.choices.length) return resolvePending_(pending, p.choices);
      return '要選哪幾筆？回數字就好，例如「1」「1、3」或「全部」。';
    case 'add_event':    return addEvent_(p, text);
    case 'update_event': return findThen_(p, 'update', text);
    case 'cancel_event': return findThen_(p, 'cancel', text);
    case 'query':        return querySchedule_(p);
    case 'log_items':    return logItems_(p, text);
    case 'ask':          return p.question || '可以再講清楚一點嗎？例如日期和時間。';
    default:             return p.reply || '收到～';
  }
}

// ───────────────────────────── Claude parsing ─────────────────────────────

const PARSE_TOOL = {
  name: 'parse_message',
  description: '把 Wendy 傳來的一則 LINE 訊息轉成結構化動作。每則訊息都要呼叫這個工具一次。',
  input_schema: {
    type: 'object',
    properties: {
      action: {
        type: 'string',
        enum: ['choose', 'add_event', 'update_event', 'cancel_event', 'query', 'log_items', 'ask', 'chat'],
        description: 'choose=她在回答你剛剛列出的候選要選哪幾筆；add_event=新增有時間或指定日期的行程；update_event=改既有行程；cancel_event=取消既有行程；query=問某天/某段時間有什麼；log_items=待買、已完成、等收件、沒有時間的待辦；ask=資訊不足要反問；chat=其他閒聊'
      },
      choices: { type: 'array', items: { type: 'integer' }, description: 'action=choose 時，她選的候選編號（從 1 開始）；其他動作給空陣列' },
      choose_all: { type: ['boolean', 'null'], description: 'action=choose 且她說全部／都要／兩筆都／通通時為 true' },
      apply_all: { type: ['boolean', 'null'], description: '取消或修改時，她明確說「都」「全部」「所有」（例如「15:00 的都刪掉」）就是 true，符合條件的每一筆都處理' },
      target_time: { type: ['string', 'null'], description: '要修改/取消的行程原本開始時間 HH:mm，她有講才填' },
      title: { type: ['string', 'null'], description: '行程標題，簡短，保留人名地點以外的重點' },
      date: { type: ['string', 'null'], description: 'YYYY-MM-DD' },
      start_time: { type: ['string', 'null'], description: 'HH:mm，24 小時制；整天行程為 null' },
      end_time: { type: ['string', 'null'], description: 'HH:mm；沒講就 null' },
      location: { type: ['string', 'null'], description: '她直接講的地址；她貼了 Google 地圖網址就把整個網址放這裡' },
      place_query: { type: ['string', 'null'], description: '她提到的店家、餐廳或地點名稱（例如「雞老二」「信義威秀」），只填名稱，不要自己編地址；程式會自動查' },
      note: { type: ['string', 'null'], description: '要帶的東西、金額、碰面點等小提醒' },
      target_date: { type: ['string', 'null'], description: '要修改/取消的行程原本日期 YYYY-MM-DD，不確定就 null' },
      target_keyword: { type: ['string', 'null'], description: '用來在標題裡找那筆行程的關鍵字，例如「牙醫」「小明」' },
      new_date: { type: ['string', 'null'] },
      new_start_time: { type: ['string', 'null'] },
      new_end_time: { type: ['string', 'null'] },
      new_title: { type: ['string', 'null'] },
      new_location: { type: ['string', 'null'], description: '改地點時填：店名、地址或 Google 地圖網址' },
      query_start: { type: ['string', 'null'], description: '查詢起日 YYYY-MM-DD' },
      query_end: { type: ['string', 'null'], description: '查詢迄日 YYYY-MM-DD（單日就跟起日一樣）' },
      items: {
        type: 'array',
        description: 'log_items 用；其他動作給空陣列',
        items: {
          type: 'object',
          properties: {
            category: { type: 'string', enum: ['待買', '已完成', '等收件', '待辦', '其他'] },
            content: { type: 'string' },
            date: { type: ['string', 'null'], description: '相關日期 YYYY-MM-DD，例如出貨日、完成日' }
          },
          required: ['category', 'content', 'date']
        }
      },
      question: { type: ['string', 'null'], description: 'action=ask 時要反問的話，口語、一句，要接著對話脈絡問，不要重問她已經講過的事' },
      reply: { type: ['string', 'null'], description: 'action=chat 時的簡短回覆' }
    },
    required: ['action', 'items', 'choices']
  }
};

function buildSystemPrompt_() {
  const now = new Date();
  const days = [];
  for (let i = -1; i < 15; i++) {
    const d = new Date(now.getTime() + i * 86400000);
    days.push(Utilities.formatDate(d, TZ, 'yyyy-MM-dd') + '（' + WEEKDAYS[Number(Utilities.formatDate(d, TZ, 'u')) % 7] + '）');
  }
  return [
    '你是 Wendy 的 LINE 行程小助理。你會看到最近的對話紀錄和她剛傳的新訊息，請根據整段對話理解她的意思，把新訊息解析成 parse_message 工具的參數。每則訊息都必須呼叫 parse_message，不要直接用文字回答。',
    '',
    '最重要：要接得上前面的對話。她說「那個」「剛剛那筆」「兩筆都」「都刪掉」「改到四點」時，從對話紀錄找出指的是哪一筆行程、哪一天，自己補齊，不要再問她已經講過的事。',
    '',
    '現在時間（台北）：' + Utilities.formatDate(now, TZ, 'yyyy-MM-dd HH:mm') + '，星期' + WEEKDAYS[Number(Utilities.formatDate(now, TZ, 'u')) % 7],
    '日期對照（昨天到兩週後）：' + days.join('、'),
    '',
    '規則：',
    '- Wendy 作息偏晚：台北 00:00–06:00 她說「今天」「等一下」「今晚」，指的是前一個日曆日；「明天」指今天這個日曆日。',
    '- 「週五」「下週一」用上面的日期對照換算；「下午三點」= 15:00，「晚上七點」= 19:00。',
    '- 新增行程缺日期、或時間講不清楚（例如只說「下午」）→ action=ask 反問，不要猜時間。整天的事（例如「週六去台中」）可以 start_time=null。',
    '- 「改到」「延到」「提早」= update_event；「取消」「不去了」「刪掉」= cancel_event。target_keyword 要用最能在行程標題找到的詞，target_date 從對話脈絡補上。',
    '- 她說「都」「全部」「所有」「同名的都」→ apply_all=true；她有講時間（「15:00 的」）就填 target_time。',
    '- 如果下面有「等她選擇」的候選清單，而她這則是在回答要選哪幾筆（「第一個」「兩筆都」「全部」「1 和 3」「15:00 那筆」）→ action=choose，choices 填編號，全部就 choose_all=true。',
    '- 反問時口語、像朋友，一句就好；不要說「我看不到」「我這邊沒有紀錄」。',
    '- 沒有時間的事：要買的東西=待買；做完了（跑步、拿藥、寄出）=已完成；下單、等出貨、等取貨=等收件；其他要做但沒時間=待辦。一則訊息可以有多個 items。',
    '- 她提到店名、餐廳、地點 → 填 place_query（只填名稱，例如「雞老二」）；她貼 Google 地圖網址 → 整個網址放 location（修改時放 new_location）。不要自己編地址，程式會去查。標題保留店名，例如「雞老二晚餐」。',
    '- 看診、拿藥只寫「看診」「拿藥」，不要寫藥名或病症。',
    '- 「今天有什麼」「明天行程」「這週」= query，給 query_start / query_end。',
    '- 不需要的欄位一律給 null，items 和 choices 沒有就給空陣列。'
  ].join('\n');
}

/** The new message plus the recent chat and any pending "which one?" list, as one user turn. */
function buildUserContent_(text, pending) {
  const parts = [];
  const history = getHistory_();
  if (history.length) {
    parts.push('最近的對話（舊→新）：\n' + history.map(function (h) { return h.at + ' ' + h.who + '：' + h.text; }).join('\n'));
  }
  if (pending) {
    parts.push('等她選擇：你剛剛問她要' + (pending.mode === 'cancel' ? '取消' : '修改') + '哪一筆，候選是\n' + pending.labels.join('\n'));
  }
  parts.push('她剛傳的新訊息：\n' + text);
  return parts.join('\n\n');
}

function parseWithClaude_(text, pending) {
  const res = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
    method: 'post',
    contentType: 'application/json',
    headers: {
      'x-api-key': prop_('ANTHROPIC_API_KEY'),
      'anthropic-version': '2023-06-01'
    },
    payload: JSON.stringify({
      model: MODEL,
      max_tokens: 2048,
      output_config: { effort: 'medium' },
      system: buildSystemPrompt_(),
      tools: [PARSE_TOOL],
      tool_choice: { type: 'auto' },
      messages: [{ role: 'user', content: buildUserContent_(text, pending) }]
    }),
    muteHttpExceptions: true
  });

  const code = res.getResponseCode();
  if (code !== 200) throw new Error('Claude API ' + code + '：' + res.getContentText().slice(0, 300));
  const data = JSON.parse(res.getContentText());
  if (data.stop_reason === 'refusal') return { action: 'chat', reply: '這則我沒辦法處理，可以換個說法嗎？', items: [] };

  const call = (data.content || []).filter(function (b) { return b.type === 'tool_use' && b.name === 'parse_message'; })[0];
  if (!call || !call.input || !call.input.action) {
    return { action: 'ask', question: '我沒看懂這則，可以再講一次嗎？例如「週五 15:00 跟小明開會」。', items: [] };
  }
  const p = call.input;
  if (!Array.isArray(p.items)) p.items = [];
  if (!Array.isArray(p.choices)) p.choices = [];
  return p;
}

// ───────────────────────────── calendar actions ─────────────────────────────

function toDate_(ymd, hm) {
  return Utilities.parseDate(ymd + ' ' + (hm || '00:00'), TZ, 'yyyy-MM-dd HH:mm');
}

function fmtEvent_(ev) {
  const s = ev.getStartTime();
  const day = Utilities.formatDate(s, TZ, 'M/d') + '（' + WEEKDAYS[s.getDay()] + '）';
  if (ev.isAllDayEvent()) return day + ' 整天 ' + ev.getTitle();
  return day + ' ' + Utilities.formatDate(s, TZ, 'HH:mm') + ' ' + ev.getTitle();
}

function addEvent_(p, raw) {
  if (!p.date || !p.title) return p.question || '要加在哪一天、叫什麼？例如「週五 15:00 跟小明開會」。';
  const cal = targetCalendar_();
  const place = resolvePlace_(p.location || p.place_query, raw);
  const opts = {};
  if (place) opts.location = place.location;
  const desc = [];
  if (p.note) desc.push('📎 Forecast 小提醒：' + p.note);
  if (place) desc.push(placeLines_(place));
  if (desc.length) opts.description = desc.join('\n\n');

  // Same title at the same start already on the calendar → don't create a twin.
  const dayStart = toDate_(p.date);
  const twin = cal.getEvents(dayStart, new Date(dayStart.getTime() + 86400000)).filter(function (x) {
    if (x.getTitle() !== p.title) return false;
    if (!p.start_time) return x.isAllDayEvent();
    return !x.isAllDayEvent() && Utilities.formatDate(x.getStartTime(), TZ, 'HH:mm') === p.start_time;
  })[0];
  if (twin) return '日曆上已經有這筆了，不用重加 👍\n📅 ' + fmtEvent_(twin);

  let ev;
  if (!p.start_time) {
    ev = cal.createAllDayEvent(p.title, toDate_(p.date), opts);
  } else {
    const start = toDate_(p.date, p.start_time);
    const end = p.end_time ? toDate_(p.date, p.end_time) : new Date(start.getTime() + 3600000);
    ev = cal.createEvent(p.title, start, end, opts);
  }
  logRow_(raw, '行程（已寫入日曆）', fmtEvent_(ev), p.date, '日曆');

  let msg = '已加入日曆 ✓\n📅 ' + fmtEvent_(ev);
  if (p.start_time && !p.end_time) msg += '–' + Utilities.formatDate(ev.getEndTime(), TZ, 'HH:mm');
  if (place) msg += '\n' + placeLines_(place);
  if (p.note) msg += '\n📎 ' + p.note;
  return msg;
}

/** Finds the target event; acts if exactly one matches, otherwise asks which one. */
function findThen_(p, mode, raw) {
  const cal = targetCalendar_();
  const now = new Date();
  const from = p.target_date ? toDate_(p.target_date) : new Date(now.getTime() - 86400000);
  const to = p.target_date ? new Date(toDate_(p.target_date).getTime() + 86400000) : new Date(now.getTime() + 30 * 86400000);
  const kw = (p.target_keyword || '').trim();
  const hits = cal.getEvents(from, to).filter(function (ev) {
    if (kw && ev.getTitle().indexOf(kw) === -1) return false;
    if (p.target_time && (ev.isAllDayEvent() || Utilities.formatDate(ev.getStartTime(), TZ, 'HH:mm') !== p.target_time)) return false;
    return true;
  });

  if (hits.length === 0) {
    const where = p.target_date ? Utilities.formatDate(from, TZ, 'M/d') + ' ' : '接下來 30 天';
    return '在' + where + '找不到「' + (kw || p.target_time || '這個行程') + '」。可以講行程名稱裡的字嗎？';
  }
  if (hits.length === 1 || p.apply_all) return applyMany_(hits, p, mode, raw);

  const list = hits.slice(0, 9);
  const labels = list.map(function (ev, i) { return (i + 1) + '. ' + fmtEvent_(ev); });
  setPending_({ mode: mode, p: p, raw: raw, labels: labels, ids: list.map(function (ev) { return ev.getId() + '|' + ev.getStartTime().getTime(); }) });
  return '找到 ' + list.length + ' 筆，要' + (mode === 'cancel' ? '取消' : '改') + '哪幾筆？\n' +
    labels.join('\n') + '\n回數字就好，例如「1」「1、3」或「全部」';
}

/** Cancels or updates every event in the list and returns one summary reply. */
function applyMany_(events, p, mode, raw) {
  if (mode === 'cancel') {
    const done = events.map(function (ev) {
      const label = fmtEvent_(ev);
      ev.deleteEvent();
      logRow_(raw, '行程取消（已從日曆刪除）', label, p.target_date, '日曆');
      return label;
    });
    if (done.length === 1) return '已從日曆刪除：' + done[0] + ' ✓';
    return '已從日曆刪除 ' + done.length + ' 筆 ✓\n' + done.map(function (l) { return '- ' + l; }).join('\n');
  }
  return events.map(function (ev) { return updateEvent_(ev, p, raw); }).join('\n\n');
}

function updateEvent_(ev, p, raw) {
  const before = fmtEvent_(ev);
  if (p.new_title) ev.setTitle(p.new_title);
  let place = null;
  if (p.new_location || MAPS_URL_RE.test(raw || '')) {
    place = resolvePlace_(p.new_location, raw);
    if (place) {
      ev.setLocation(place.location);
      const old = (ev.getDescription() || '').replace(/\n*📍[^\n]*(\n🗺️[^\n]*)?/g, '').trim();
      ev.setDescription((old ? old + '\n\n' : '') + placeLines_(place));
    }
  }
  if (p.new_date || p.new_start_time || p.new_end_time) {
    const oldStart = ev.getStartTime();
    const durMs = ev.getEndTime().getTime() - oldStart.getTime();
    const ymd = p.new_date || Utilities.formatDate(oldStart, TZ, 'yyyy-MM-dd');
    if (ev.isAllDayEvent() && !p.new_start_time) {
      ev.setAllDayDate(toDate_(ymd));
    } else {
      const hm = p.new_start_time || Utilities.formatDate(oldStart, TZ, 'HH:mm');
      const start = toDate_(ymd, hm);
      const end = p.new_end_time ? toDate_(ymd, p.new_end_time) : new Date(start.getTime() + (ev.isAllDayEvent() ? 3600000 : durMs));
      ev.setTime(start, end);
    }
  }
  const after = fmtEvent_(ev);
  logRow_(raw, '行程修改（已更新日曆）', before + ' → ' + after, p.new_date || p.target_date, '日曆');
  return '已改好 ✓\n' + before + '\n→ ' + after + (place ? '\n' + placeLines_(place) : '');
}

// ───────────────────────────── places (Google Maps, built into Apps Script) ─────────────────────────────

const MAPS_URL_RE = /https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+)\S*/i;

/**
 * Turns a shop name or a Google Maps link into { name, address, location, mapsUrl }.
 * Never throws: if the lookup fails it keeps what she said plus a Maps search link.
 */
function resolvePlace_(query, raw) {
  const fromText = String(raw || '').match(MAPS_URL_RE) || String(query || '').match(MAPS_URL_RE);
  try {
    if (fromText) return placeFromMapsUrl_(fromText[0]);
    if (query) {
      const found = placeFromName_(query);
      if (found) return found;
    }
  } catch (err) {
    Logger.log('place lookup failed: ' + err);
  }
  if (fromText) return { name: '', address: '', location: fromText[0], mapsUrl: fromText[0] };
  if (!query) return null;
  return { name: query, address: '', location: query, mapsUrl: mapsSearchUrl_(query) };
}

function geocoder_() {
  return Maps.newGeocoder().setRegion('tw').setLanguage('zh-TW');
}

function cleanAddress_(a) {
  return String(a || '').replace(/^\d{0,6}\s*台灣\s*/, '').replace(/^\d{3,6}\s*/, '').trim();
}

function mapsSearchUrl_(q, placeId) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q) + (placeId ? '&query_place_id=' + placeId : '');
}

/** Looks a shop name up. Returns null unless Google matched an actual place, not just a city. */
function placeFromName_(q) {
  const r = geocoder_().geocode(q);
  if (r.status !== 'OK' || !r.results.length) return null;
  const top = r.results[0];
  const precise = (top.types || []).some(function (t) {
    return ['establishment', 'point_of_interest', 'food', 'restaurant', 'cafe', 'store', 'premise', 'street_address'].indexOf(t) !== -1;
  });
  if (!precise) return null;
  const address = cleanAddress_(top.formatted_address);
  return { name: q, address: address, location: q + ', ' + address, mapsUrl: mapsSearchUrl_(q + ' ' + address, top.place_id) };
}

/** Follows a short link (maps.app.goo.gl) to the full Google Maps URL. */
function expandUrl_(url) {
  let current = url;
  for (let i = 0; i < 5; i++) {
    const res = UrlFetchApp.fetch(current, { followRedirects: false, muteHttpExceptions: true });
    const h = res.getAllHeaders();
    const next = h['Location'] || h['location'];
    if (!next) break;
    current = Array.isArray(next) ? next[0] : next;
  }
  return current;
}

function placeFromMapsUrl_(url) {
  const full = expandUrl_(url);
  let name = '';
  let m = full.match(/\/maps\/place\/([^/@?]+)/);
  if (m) name = decodeURIComponent(m[1].replace(/\+/g, ' '));
  if (!name) {
    m = full.match(/[?&]q=([^&]+)/);
    if (m) name = decodeURIComponent(m[1].replace(/\+/g, ' '));
  }
  // "雞老二, 104台北市中山區…" → name and address
  let address = '';
  const split = name.match(/^([^,，]+)[,，]\s*(.+)$/);
  if (split && /[市縣區鄉鎮路街巷號]/.test(split[2])) {
    name = split[1].trim();
    address = cleanAddress_(split[2]);
  }
  if (!address) {
    m = full.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || full.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (m) {
      const r = geocoder_().reverseGeocode(Number(m[1]), Number(m[2]));
      if (r.status === 'OK' && r.results.length) address = cleanAddress_(r.results[0].formatted_address);
    } else if (name) {
      const byName = placeFromName_(name);
      if (byName) address = byName.address;
    }
  }
  if (!name && !address) return { name: '', address: '', location: url, mapsUrl: url };
  return {
    name: name,
    address: address,
    location: [name, address].filter(Boolean).join(', '),
    mapsUrl: url
  };
}

/** "📍 雞老二｜台北市…" + "🗺️ link" for replies and event notes. */
function placeLines_(place) {
  const head = [place.name, place.address].filter(Boolean).join('｜') || '地點';
  const note = place.address ? '' : '（地址沒查到，點地圖確認）';
  return '📍 ' + head + note + '\n🗺️ ' + place.mapsUrl;
}

function querySchedule_(p) {
  const today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  const start = toDate_(p.query_start || today);
  const end = toDate_(p.query_end || p.query_start || today);
  const days = Math.min(Math.round((end - start) / 86400000), 13);

  if (days <= 0) {
    const label = Utilities.formatDate(start, TZ, 'M/d') + '（' + WEEKDAYS[start.getDay()] + '）';
    return '📅 ' + label + buildDaySections_(start, '這天沒有安排行程。');
  }
  const parts = [];
  for (let i = 0; i <= days; i++) {
    const d = new Date(start.getTime() + i * 86400000);
    const s = buildDaySections_(d, '');
    if (s.trim()) parts.push('📅 ' + Utilities.formatDate(d, TZ, 'M/d') + '（' + WEEKDAYS[d.getDay()] + '）' + s);
  }
  return parts.length ? parts.join('\n\n') : '這段時間沒有安排行程。';
}

// ───────────────────────────── inbox sheet ─────────────────────────────

const ITEM_ICON = { '待買': '🛒', '已完成': '✅', '等收件': '📦', '待辦': '📝', '其他': '🗒️' };

function logItems_(p, raw) {
  if (!p.items.length) return '收到～';
  p.items.forEach(function (it) { logRow_(raw, it.category, it.content, it.date, '未同步'); });
  return '記下來了 ' + p.items.map(function (it) {
    return (ITEM_ICON[it.category] || '🗒️') + ' ' + it.content + (it.date ? '（' + it.date.slice(5).replace('-', '/') + '）' : '');
  }).join('、');
}

/**
 * 狀態 column: "未同步" = Forecast still needs to merge it into 我的狀態;
 * "日曆" = calendar change, recorded for history only (Forecast reads the calendar directly).
 */
function logRow_(raw, type, content, date, status) {
  const id = prop_('INBOX_SHEET_ID', false);
  if (!id) return;
  SpreadsheetApp.openById(id).getSheets()[0].appendRow([
    Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'), raw, type, content, date || '', status
  ]);
}

// ───────────────────────────── conversation memory ─────────────────────────────

const HISTORY_TTL_SEC = 1800; // the assistant remembers the last 30 minutes of chat
const HISTORY_MAX = 12;

function getHistory_() {
  const v = CacheService.getScriptCache().get('history');
  return v ? JSON.parse(v) : [];
}

function remember_(who, text) {
  const h = getHistory_();
  h.push({ who: who, text: String(text).slice(0, 600), at: Utilities.formatDate(new Date(), TZ, 'HH:mm') });
  while (h.length > HISTORY_MAX) h.shift();
  CacheService.getScriptCache().put('history', JSON.stringify(h), HISTORY_TTL_SEC);
}

// ───────────────────────────── pending choice ─────────────────────────────

function setPending_(obj) {
  CacheService.getScriptCache().put('pending', JSON.stringify(obj), PENDING_TTL_SEC);
}

function getPending_() {
  const v = CacheService.getScriptCache().get('pending');
  if (!v) return null;
  const pending = JSON.parse(v);
  // A list saved by an older version has no labels: drop it instead of failing.
  if (!Array.isArray(pending.ids) || !Array.isArray(pending.labels)) {
    CacheService.getScriptCache().remove('pending');
    return null;
  }
  return pending;
}

function range_(n) {
  const out = [];
  for (let i = 1; i <= n; i++) out.push(i);
  return out;
}

/** Reads "1", "1、3", "1.2.3", "1-3", "全部", "都刪掉"… Returns null when the text is something else. */
function parsePicks_(text, n) {
  const t = text.replace(/\s/g, '').replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); });
  if (/^(全部|全都|都|都要|通通|所有|全選|全刪|都刪|都刪掉|都刪除|全部刪掉|全部刪除|都取消|全部取消|兩筆都|兩個都|三筆都|三個都)(刪|刪掉|刪除|取消)?$/.test(t)) return range_(n);
  const span = t.match(/^(\d+)[-~到](\d+)$/);
  if (span) {
    const out = [];
    for (let i = Number(span[1]); i <= Number(span[2]); i++) out.push(i);
    return out;
  }
  if (/^[\d.,、，和跟及&+\/]+$/.test(t)) return t.match(/\d+/g).map(Number);
  return null;
}

function resolvePending_(pending, picks) {
  const uniq = picks.filter(function (n, i) { return picks.indexOf(n) === i; });
  const bad = uniq.filter(function (n) { return n < 1 || n > pending.ids.length; });
  if (bad.length) return '只有 1 到 ' + pending.ids.length + ' 喔，要選哪幾筆？';
  CacheService.getScriptCache().remove('pending');

  const cal = targetCalendar_();
  const events = uniq.map(function (n) {
    const parts = pending.ids[n - 1].split('|');
    return cal.getEvents(new Date(Number(parts[1]) - 60000), new Date(Number(parts[1]) + 60000))
      .filter(function (x) { return x.getId() === parts[0]; })[0];
  }).filter(Boolean);
  if (!events.length) return '那幾筆行程已經不在日曆上了。';
  return applyMany_(events, pending.p, pending.mode, pending.raw);
}

// ───────────────────────────── LINE API ─────────────────────────────

function pushLine_(text) {
  callLine_('https://api.line.me/v2/bot/message/push', { to: prop_('LINE_USER_ID'), messages: [{ type: 'text', text: text.slice(0, 5000) }] });
}

function replyLine_(replyToken, text) {
  callLine_('https://api.line.me/v2/bot/message/reply', { replyToken: replyToken, messages: [{ type: 'text', text: text.slice(0, 5000) }] });
}

function callLine_(url, payload) {
  const res = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + prop_('LINE_TOKEN') },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });
  if (res.getResponseCode() !== 200) Logger.log('LINE ' + res.getResponseCode() + ': ' + res.getContentText());
}

// ───────────────────────────── manual test ─────────────────────────────

/** Run from the editor to test the place lookup. Check the log. */
function testPlace() {
  ['https://maps.app.goo.gl/aKUo5BikV7WLkVL48', '雞老二', '台北101'].forEach(function (q) {
    Logger.log(q + ' → ' + JSON.stringify(resolvePlace_(q, q)));
  });
}

/** Run from the editor to test parsing without LINE. Check the log. */
function testParse() {
  ['週五下午三點跟小明開會，在信義區', '提醒我買洗髮乳跟洗碗精', '明天有什麼'].forEach(function (t) {
    Logger.log(t + ' → ' + JSON.stringify(parseWithClaude_(t)));
  });
}
