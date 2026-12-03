/* ===== 12/4 進貨流程 (in-): four scenarios, shop / netizen lists, shipping per scenario, 合購 fee split =====
   Approved mockup https://claude.ai/artifact/NswhbC9gC1pRDz52zCSMV8 (v7). The three board columns stay as they are.
   - 情境: shop 自己跟店家 / group 團主開團 / coop 合購 (new, berry pink 🧺) / resale 收購
   - 對方是誰: shop + group pick a 店家 (group also picks IG/Threads/LINE); coop + resale pick a 網友 + platform
   - 品項: shop + group take the shop automatically; coop + resale pick a 店家 per item
   - 怎麼寄: shop 賣貨便 / 官網 (7-11 / 全家 / 宅配); group 賣貨便; coop + resale 面交 / 賣貨便
   - 運費: coop = total ÷ people (my share is saved)
   - 店家 and 網友 are two lists (BRANDS[n].kind; defaults Yolan riaat Lexi + sellers of 收購/合購 orders)
   - the 品牌 panel becomes 店家與網友: tabs, rename everywhere (orders, items, notes), move between lists, netizen platform */
SOURCE.coop = SOURCE.coop || {label: '網友合購', emoji: '🧺'};
SRCS.coop = '合購'; SRC_COL.coop = '#c0567a'; BUILTIN_SRC.coop = 1;
var IN_SC = [['shop', '🏬', '自己跟店家買', '我直接下單給店家'], ['group', '📣', '網友團主開團', '我跟團，一團一家店'],
  ['coop', '🧺', '跟網友合購', '一起下單、平分運費'], ['resale', '👥', '跟網友收購', '別人下好單，我買過來']];
var IN_NET0 = [], IN_PL = ['IG', 'Threads', 'LINE'];
function inNetMap() {
  var m = {};
  IN_NET0.forEach(function (n) { m[n] = 1 });
  Object.keys(ORDERS).forEach(function (k) { var o = ORDERS[k]; if ((o.source === 'resale' || o.source === 'coop') && o.seller) m[o.seller] = 1 });
  Object.keys(BRANDS).forEach(function (b) { var x = BRANDS[b] || {}; if (x.kind === '網友') m[b] = 1; else if (x.kind === '店家') delete m[b] });
  return m;
}
function inIsNet(n) { return !!inNetMap()[n] }
function inNets() { var m = inNetMap(); return Object.keys(m).filter(function (b) { return !(BRANDS[b] && BRANDS[b].kind === '店家') }) }
function inShops() { var m = inNetMap(); return allBrands().filter(function (b) { return !m[b] }) }
function inNetSc(k) { return k === 'coop' || k === 'resale' }
function inShipOpts(k) { return k === 'shop' ? [['myship', '🏪', '賣貨便'], ['web', '🌐', '官網出貨']] : k === 'group' ? [['myship', '🏪', '賣貨便']] : [['meet', '🤝', '面交'], ['myship', '🏪', '賣貨便']] }
var IN_VIA = [['7-11', '🏪'], ['全家', '🏪'], ['宅配', '🏠']];
function inFix(f) {
  if (!IN_SC.some(function (s) { return s[0] === f.source })) f.source = 'shop';
  var op = inShipOpts(f.source).map(function (x) { return x[0] });
  if (op.indexOf(f.ship) < 0) f.ship = op[0];
  if (f.ship === 'web' && !f.via) f.via = '7-11';
  f.pickup = f.ship === 'meet' ? '面交' : f.ship === 'web' ? (f.via === '宅配' ? '宅配' : '超商') : (f.source === 'shop' ? '超商' : '寄貨便');
  if (f.source === 'shop') f.platform = '';
  else if (IN_PL.indexOf(f.platform) < 0) f.platform = '';
}
function inSplit(f) { var t = +f.feeTotal || 0, n = Math.max(1, Math.round(+f.feeN || 0)); return t && (+f.feeN || 0) >= 1 ? Math.round(t / n) : 0 }
function inPlatBtns(cur) {
  return '<div class="in-pl" role="group" aria-label="平台">' + IN_PL.map(function (k) {
    return '<button type="button" data-inplat="' + k + '" aria-pressed="' + (cur === k) + '">' + platIco(k) + PLAT[k].label + '</button>' }).join('') + '</div>';
}
function inPick(kind, attrs, val, ph) {
  return '<input ' + attrs + ' list="brandList" data-inkind="' + kind + '" autocomplete="off" value="' + esc(val || '') + '" placeholder="' + ph + '">';
}
formHTML = function () {
  inFix(form);
  var sc = form.source, net = inNetSc(sc), meet = form.pickup === '面交';
  if (meet && form.status === 'making') form.status = 'shipping';
  var h = '<form class="panel in-form" id="inForm" novalidate><div class="drawer-h"><h2><span class="e" aria-hidden="true">' + catIco(CATS[0]) + '</span> 進貨單 · 專業版</h2><button type="button" class="icon-x" data-act="form" aria-label="關閉">✕</button></div>';
  // 1. 選情境
  h += '<span class="flabel">這單是誰開的</span><div class="in-sc" role="group" aria-label="情境">' + IN_SC.map(function (s) {
    return '<button type="button" data-srcf="' + s[0] + '" aria-pressed="' + (sc === s[0]) + '" style="--sc:' + srcColor(s[0]) + '"><span class="e" aria-hidden="true">' + s[1] + '</span><b>' + s[2] + '</b><small>' + s[3] + '</small></button>' }).join('') + '</div>';
  // 2. 對方是誰
  if (!net) {
    h += '<label><span class="flabel">店家</span>' + inPick('shop', 'data-f2="seller"', form.seller, '哪一家店，打字可以新增') + '</label>';
    if (sc === 'group') h += '<div><span class="flabel">在哪裡開團</span>' + inPlatBtns(form.platform) + '</div>';
  } else {
    h += '<label><span class="flabel">' + (sc === 'coop' ? '跟誰合購' : '跟誰收購') + '</span>' + '<input data-f2="seller" autocomplete="off" value="' + esc(form.seller || '') + '" placeholder="網友名字">' + '</label>';
    h += '<div><span class="flabel">在哪個平台</span>' + inPlatBtns(form.platform) + '</div>';
  }
  // 3. 品項
  h += '<span class="flabel in-h">品項' + (net ? '<small>每項選店家，可以好幾家</small>' : (form.seller ? '<small>店家都是「' + esc(form.seller) + '」</small>' : '')) + '</span>';
  h += '<div class="fpaste"><span class="flabel">貼上清單，自動拆品項</span><textarea data-f2="pasteTxt" rows="4" aria-label="貼上清單" placeholder="把 LINE／IG 的文字直接貼進來，例如：\n3️⃣瓜瓜\n桂花貝體/藍莓乳酪$135\n黑莓球夾心貝果（檸檬乳酪）$80 x2">' + esc(form.pasteTxt || '') + '</textarea><button type="button" class="btn fsplit" data-act="fsplit"><span class="e" aria-hidden="true">✂️</span> 拆解，填進下面</button>' + (form.splitMsg ? '<p class="fsplit-msg" role="status">' + form.splitMsg + '</p>' : '') + '</div>';
  form.rows.forEach(function (r, i) {
    h += '<div class="frow">' + (net ? inPick('shop', 'class="full" data-r="' + i + '" data-rk="brand" aria-label="店家"', r.brand, '這項是哪一家店') : '') +
      '<input class="full" data-r="' + i + '" data-rk="name" placeholder="品名，例如：伯爵藍莓乳酪" value="' + esc(r.name) + '" aria-label="品名">' +
      '<label><span class="flabel">數量</span><span class="uwrap"><input type="number" step="0.5" min="0.5" data-r="' + i + '" data-rk="qty" value="' + r.qty + '" placeholder="' + (r.cat === 'slice' ? '幾' + (r.unit || '顆') : '幾顆，半顆填 0.5') + '">' + (r.cat === 'slice' ? '<button type="button" class="u ub" data-runit="' + i + '" title="換單位">' + (r.unit || '顆') + ' ⇄</button>' : '<span class="u">' + cat(r.cat).unit + '</span>') + '</span></label>' +
      '<label><span class="flabel">單價</span><input type="number" min="0" data-r="' + i + '" data-rk="price" placeholder="一顆多少錢" value="' + r.price + '"></label>' +
      '<div class="full"><span class="flabel">分類</span><div class="catseg" role="group" aria-label="分類">' + CATS.map(function (c) { return '<button type="button" data-rcat="' + i + ':' + c.id + '" aria-pressed="' + (c.id === r.cat) + '"><span class="e" aria-hidden="true">' + catIco(c) + '</span>' + esc(c.label) + '</button>' }).join('') + '</div></div>' +
      (form.rows.length > 1 ? '<button type="button" class="linkbtn drop" data-dropr="' + i + '">移除這項</button>' : '') + '</div>';
  });
  h += '<button type="button" class="linkbtn" data-act="addrow">＋ 再加一顆</button>';
  // 4. 怎麼寄
  var so = inShipOpts(sc);
  h += '<span class="flabel">怎麼寄</span><div class="seg2 pk in-ship" role="group" aria-label="怎麼寄">' + so.map(function (x) {
    return '<button type="button" data-inship="' + x[0] + '" aria-pressed="' + (form.ship === x[0]) + '"><span class="e" aria-hidden="true">' + x[1] + '</span> ' + x[2] + '</button>' }).join('') + '</div>';
  if (form.ship === 'web') h += '<div class="seg2 pk in-via" role="group" aria-label="官網寄到哪">' + IN_VIA.map(function (x) {
    return '<button type="button" data-invia="' + x[0] + '" aria-pressed="' + (form.via === x[0]) + '"><span class="e" aria-hidden="true">' + x[1] + '</span> ' + x[0] + '</button>' }).join('') + '</div>';
  if (meet) h += '<p class="pk-note">面交不用等出貨，直接放進「待取貨」</p>';
  // 現在在哪一站
  h += '<span class="flabel">現在在哪一站</span><div class="seg4" role="group" aria-label="階段">' + STAGES.map(function (st) { var off = meet && st.id === 'making'; return '<button type="button" data-st="' + st.id + '" aria-pressed="' + (form.status === st.id) + '"' + (off ? ' disabled' : '') + '><span class="e" aria-hidden="true">' + stIcon(st) + '</span>' + st.label + (off ? '<span class="sub">面交不用</span>' : '') + '</button>' }).join('') + '</div>';
  if (form.status === 'making') h += '<label><span class="flabel">出貨日</span>' + dateBox('data-f2="date"', form.date, '店家說哪天寄出') + '</label>';
  if (form.status === 'shipping' && meet) h += '<label><span class="flabel">面交日期</span>' + dateBox('data-f2="date"', form.date, '約好哪天面交') + '</label>';
  if (form.status === 'fridge') h += '<label><span class="flabel">放哪個家</span><select data-f2="home">' + HOMES.map(function (k) { return '<option' + (form.home === k ? ' selected' : '') + '>' + k + '</option>' }).join('') + '</select></label>';
  // 5. 運費
  if (sc === 'coop') {
    var my = inSplit(form);
    h += '<span class="flabel">運費</span><div class="in-fee"><label><span class="flabel">總運費</span><input type="number" min="0" data-f2="feeTotal" value="' + (form.feeTotal || '') + '" placeholder="整單運費"></label><span class="in-div" aria-hidden="true">÷</span><label><span class="flabel">幾個人分</span><input type="number" min="1" step="1" data-f2="feeN" value="' + (form.feeN || '') + '" placeholder="人數"></label></div>' +
      '<p class="in-my" id="inMy">' + (my ? '我的那份 ' + money(my) : '填好就會算出我的那份') + '</p>';
  } else h += '<label><span class="flabel">運費／其他費用（選填）</span><input type="number" min="0" data-f2="fee" value="' + (form.fee || '') + '" placeholder="' + (sc === 'group' ? '團主開的運費' : sc === 'resale' ? '對方說的運費' : '運費多少，沒有就空著') + '"></label>';
  h += '<div class="fsum" id="fsum">' + fsum() + '</div>';
  h += '<button type="submit" class="btn primary big freeze"><span class="e" aria-hidden="true">🧾</span> 送出，印出進貨單</button>';
  h += '<div class="fmsg" id="fmsg" role="status">' + flash + '</div></form>';
  return h;
};
/* the total uses my share of the 合購 fee */
var _inFsum = fsum; fsum = function () { if (form.source !== 'coop') return _inFsum(); var f = form.fee; form.fee = inSplit(form); var h = _inFsum(); form.fee = f; return h };
/* submit: fill each item's shop, map 怎麼寄 to pickup / store, register new names in the right list */
var _inSubmit = submitForm; submitForm = function () {
  inFix(form);
  var sc = form.source, net = inNetSc(sc), seller = (form.seller || '').trim(), rows = form.rows.filter(function (r) { return r.name.trim() && +r.qty > 0 });
  if (!net && !seller) { var bs = {}; rows.forEach(function (r) { if (r.brand.trim()) bs[r.brand.trim()] = 1 }); var k = Object.keys(bs); if (k.length === 1) seller = form.seller = k[0] }
  if (rows.length && !seller) { flash = '<span class="err">' + (net ? '要填是跟哪位網友。' : '要填是哪一家店。') + '</span>'; render(); return }
  if (rows.length && net && rows.some(function (r) { return !r.brand.trim() })) { flash = '<span class="err">每個品項要選是哪一家店。</span>'; render(); return }
  if (!net) form.rows.forEach(function (r) { r.brand = seller });
  if (sc === 'coop') form.fee = inSplit(form);
  var ship = form.ship, via = form.via, plat = form.platform, made = null, _add = addOrder;
  addOrder = function (o) { var id = _add(o); made = id; return id };
  try { _inSubmit() } finally { addOrder = _add }
  if (!made || !ORDERS[made]) return;
  var o = ORDERS[made];
  if (ship === 'web' && via !== '宅配') o.store = via;
  inKind(seller, net ? '網友' : '店家');
  rows.forEach(function (r) { if (r.brand.trim()) inKind(r.brand.trim(), '店家') });
  if (net && plat) { BRANDS[seller] = BRANDS[seller] || {}; if (!BRANDS[seller].plat) BRANDS[seller].plat = plat }
  scheduleSave();
};
/* a name typed for the first time lands in the list it was typed into; known names keep their list */
function inKind(n, kind) {
  if (!n) return;
  var known = !!BRANDS[n] || allBrands().indexOf(n) >= 0 || IN_NET0.indexOf(n) >= 0;
  if (!BRANDS[n]) BRANDS[n] = {};
  if (!known || (kind === '網友') !== inIsNet(n) && !BRANDS[n].kind) BRANDS[n].kind = kind;
}
/* the shared brand dropdown (nb_brand.js) shows only the list that fits the box */
var _inBpB = bpBrands; bpBrands = function () { var k = bpIn && bpIn.getAttribute('data-inkind'); if (k === 'net') return inNets(); return _inBpB().filter(function (b) { return !inIsNet(b) }) };
var _inBpD = bpDraw; bpDraw = function () {
  _inBpD(); if (!bpEl || !bpIn) return;
  var k = bpIn.getAttribute('data-inkind'), nw = bpEl.querySelector('.bp-new');
  if (nw) nw.textContent = '＋ 新增' + (k === 'net' ? '網友' : '店家') + '「' + nw.getAttribute('data-bp') + '」';
  var em = bpEl.querySelector('.bp-empty'); if (em && k) em.textContent = k === 'net' ? '打字就能新增網友' : '打字就能新增店家';
};
document.addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('[data-bp]');
  if (t && bpIn && bpIn.getAttribute('data-inkind')) { var n = t.getAttribute('data-bp').trim(); if (n) { inKind(n, bpIn.getAttribute('data-inkind') === 'net' ? '網友' : '店家') } }
  if (!showForm) return;
  if (t = e.target.closest('[data-srcf]')) { var was = inNetSc(form.source), now = inNetSc(t.dataset.srcf); if (was !== now) { form.seller = ''; form.platform = '' } if (!now) form.rows.forEach(function (r) { if (inIsNet(r.brand)) r.brand = '' }); return }
  if (t = e.target.closest('[data-inship]')) { e.stopPropagation(); form.ship = t.dataset.inship; inFix(form); if (form.pickup === '面交' && form.status === 'making') form.status = 'shipping'; render(); return }
  if (t = e.target.closest('[data-invia]')) { e.stopPropagation(); form.via = t.dataset.invia; render(); return }
  if (t = e.target.closest('[data-inplat]')) { e.stopPropagation(); form.platform = form.platform === t.dataset.inplat ? '' : t.dataset.inplat; render(); return }
}, true);
document.addEventListener('input', function (e) {
  var t = e.target; if (!showForm || !t.matches || !t.matches('[data-f2="feeTotal"],[data-f2="feeN"]')) return;
  form[t.dataset.f2] = t.value; var my = inSplit(form), p = document.getElementById('inMy'), s = document.getElementById('fsum');
  if (p) p.textContent = my ? '我的那份 ' + money(my) : '填好就會算出我的那份'; if (s) s.innerHTML = fsum();
});
/* ---------- cards: 團購 shows the shop (logo + name) with 「團購 · IG」; 合購 gets its own colour ---------- */
function inGroupShop(o, list) {
  var b = {}; list.forEach(function (it) { if (it.brand && it.brand !== '未填' && !inIsNet(it.brand)) b[it.brand] = (b[it.brand] || 0) + 1 }); var k = Object.keys(b);
  if (k.length === 1) return k[0];
  if (o.seller && !inIsNet(o.seller)) return o.seller;
  return k.sort(function (x, y) { return b[y] - b[x] })[0] || '';
}
var _inCard = ocardHTML; ocardHTML = function (o, list, st) {
  var h = _inCard(o, list, st);
  if (!o || oedit === o.id || o.source !== 'group') return h;
  var shop = inGroupShop(o, list);
  if (shop) {
    var src = brandLogoSrc(shop);
    h = h.replace(/<span class="oc-logo[^"]*"[^>]*>[\s\S]*?<\/span>/, src ? '<span class="oc-logo"><img class="oc-blogo" src="' + esc(src) + '" alt=""></span>' : '<span class="oc-logo in-av" style="--h:' + brandHue(shop) + '">' + esc(Array.from(shop)[0]) + '</span>');
    h = h.replace(/<span class="oc-name">[\s\S]*?<\/span>/, '<span class="oc-name">' + esc(shop) + '</span>');
  }
  if (o.platform && PLAT[o.platform]) h = h.replace(/(<span class="oc-tag"[^>]*><span class="l">)[^<]*(<\/span><span class="s">)[^<]*/, '$1團購 · ' + esc(o.platform) + '$2團購 · ' + esc(o.platform));
  return h;
};
/* ---------- 店家與網友 panel ---------- */
var inBrTab = 'shop', inRen = null, inMvArm = null;
brandsHTML = function () {
  inBrTab = 'shop';
  var shops = inShops(), nets = inNets(), list = inBrTab === 'net' ? nets : shops;
  var h = '<div class="drawer-scrim" data-act="brands"></div><aside class="drawer" aria-label="店家"><div class="panel"><div class="drawer-h"><h2><span class="e" aria-hidden="true">🏷️</span> 店家</h2><button type="button" class="icon-x" data-act="brands" aria-label="關閉">✕</button></div>' +
        '<p class="note">' + (inBrTab === 'shop' ? '點「上傳」選圖片，或填 IG 帳號自動抓頭貼。點 ✎ 改名字，用到這個名字的訂單、品項、心得會一起改。不是店家的名字按「不是店家」就不會再出現在這裡和店家選單。' : '點平台換圖示，點 ✎ 改名字。分錯的可以「移到店家」。') + '</p><div class="brl">';
  list.forEach(function (b) {
    var x = BRANDS[b] || {}, s = inBrTab === 'shop' ? brandLogoSrc(b) : '', av = '<span class="br-av" style="--h:' + brandHue(b) + '">' + (s ? '<img src="' + esc(s) + '" alt="" onerror="this.replaceWith(document.createTextNode(\'' + esc(Array.from(b)[0]) + '\'))">' : inBrTab === 'net' && x.plat && PLAT[x.plat] ? PLAT[x.plat].svg : esc(Array.from(b)[0])) + '</span>';
    var name = inRen === b ? '<span class="in-ren"><input data-inrenv="' + esc(b) + '" value="' + esc(b) + '" aria-label="新名字"><button type="button" class="mini primary" data-inrenok="' + esc(b) + '">存</button></span>' : '<span class="in-nm"><b>' + esc(b) + '</b><button type="button" class="in-pen" data-inren="' + esc(b) + '" aria-label="改 ' + esc(b) + ' 的名字">✎</button></span>';
    var mv = '<button type="button" class="mini in-mv' + (inMvArm === b ? ' danger' : '') + '" data-inmv="' + esc(b) + '">' + (inMvArm === b ? '確定？' : '不是店家') + '</button>';
    if (inBrTab === 'shop') h += '<div class="brr">' + av + '<div class="br-m">' + name +
      '<div class="br-in"><span class="at">@</span><input data-brig="' + esc(b) + '" value="' + esc(igHandle(x.ig)) + '" placeholder="IG 帳號" autocapitalize="off" aria-label="' + esc(b) + ' IG 帳號">' + (igHandle(x.ig) ? '<a class="br-go" href="https://www.instagram.com/' + esc(igHandle(x.ig)) + '/" target="_blank" rel="noopener">IG ↗</a>' : '') + '</div>' +
      '<input data-brurl="' + esc(b) + '" value="' + esc(x.url || '') + '" placeholder="官網網址（選填）" inputmode="url" aria-label="' + esc(b) + ' 官網網址"></div>' +
      '<div class="in-acts"><label class="mini br-up">' + (s ? '換 logo' : '上傳') + '<input type="file" accept="image/*" data-brfile="' + esc(b) + '" hidden></label>' + (s ? '<button type="button" class="mini" data-brclr="' + esc(b) + '" aria-label="清除 ' + esc(b) + ' 的 logo">清除</button>' : '') + mv + '</div></div>';
    else h += '<div class="brr">' + av + '<div class="br-m">' + name + inNetPlat(b, x.plat) + '</div><div class="in-acts">' + mv + '</div></div>';
  });
  if (!list.length) h += '<p class="note">還沒有' + (inBrTab === 'shop' ? '店家' : '網友') + '。</p>';
  return h + '</div></div></aside>';
};
function inNetPlat(b, cur) { return '<div class="in-pl sm" role="group" aria-label="' + esc(b) + ' 的平台">' + IN_PL.map(function (k) { return '<button type="button" data-innp="' + esc(b) + '|' + k + '" aria-pressed="' + (cur === k) + '">' + platIco(k) + PLAT[k].label + '</button>' }).join('') + '</div>' }
function inRename(a, b) {
  b = bpClean(b); if (!b || a === b) return false;
  snap('改名 ' + a + ' → ' + b);
  Object.keys(ORDERS).forEach(function (k) { if (ORDERS[k].seller === a) ORDERS[k].seller = b });
  items.forEach(function (it) { if (it.brand === a) it.brand = b });
  (eaten || []).forEach(function (e) { if (e.b === a) e.b = b; if (e.brand === a) e.brand = b });
  var wasNet = inIsNet(a), x = Object.assign({}, BRANDS[a] || {}, BRANDS[b] || {}); delete BRANDS[a];
  if (wasNet) x.kind = '網友'; BRANDS[b] = x;
  return true;
}
document.addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('[data-inbt],[data-inren],[data-inrenok],[data-inmv],[data-innp]'); if (!t) return;
  e.stopPropagation();
  if (t.dataset.inbt) { inBrTab = t.dataset.inbt; inRen = null; inMvArm = null; render(); return }
  if (t.dataset.inren) { inRen = t.dataset.inren; inMvArm = null; render(); var i = document.querySelector('[data-inrenv]'); if (i) { i.focus(); i.select() } return }
  if (t.dataset.inrenok) { var a = t.dataset.inrenok, inp = document.querySelector('[data-inrenv]'), v = inp ? inp.value.trim() : ''; inRen = null; if (inRename(a, v)) { render(); scheduleSave(); toast('已改名：' + a + ' → ' + v, true) } else render(); return }
  if (t.dataset.inmv) { var n = t.dataset.inmv; if (inMvArm !== n) { inMvArm = n; render(); return } inMvArm = null; snap('移動 ' + n); BRANDS[n] = BRANDS[n] || {}; BRANDS[n].kind = inIsNet(n) ? '店家' : '網友'; render(); scheduleSave(); toast(n + ' 不會再出現在店家清單', true); return }
  if (t.dataset.innp) { var p = t.dataset.innp.split('|'), x = BRANDS[p[0]] = BRANDS[p[0]] || {}; snap('平台 ' + p[0]); x.plat = x.plat === p[1] ? '' : p[1]; if (!x.kind) x.kind = '網友'; render(); scheduleSave(); return }
}, true);
document.addEventListener('keydown', function (e) {
  var t = e.target; if (!t.matches || !t.matches('[data-inrenv]')) return;
  if (e.key === 'Enter') { e.preventDefault(); var ok = document.querySelector('[data-inrenok]'); if (ok) ok.click() }
  if (e.key === 'Escape') { inRen = null; render() }
});
/* the sheet's 來源 list may come back without 合購 */
var _inImp = importState; importState = function (s) { var r = _inImp.apply(this, arguments); if (!SOURCE.coop) SOURCE.coop = {label: '網友合購', emoji: '🧺'}; return r };
/* the same four scenarios (same order, same words) in the 簡易版 and wherever the source buttons appear; no free-text 新增來源 */
var IN_SHORT = {shop: '自己跟店家', group: '團主開團', coop: '合購', resale: '收購'};
var _inSrcB = srcButtons; srcButtons = function (attr, cur) {
  var h = IN_SC.map(function (s) { return '<button type="button" ' + attr + '="' + s[0] + '" aria-pressed="' + (cur === s[0]) + '"><span class="e" aria-hidden="true">' + s[1] + '</span> ' + IN_SHORT[s[0]] + '</button>' }).join('');
  var rest = _inSrcB(attr, cur).replace(new RegExp('<button type="button" ' + attr + '="(shop|group|coop|resale)"[^>]*>[\\s\\S]*?</button>', 'g'), '');
  return h + rest;
};
ADDSRC = '';
/* toolbar: 🏷️ 品牌 → 🏷️ 店家與網友 */
var _inRender = render; render = function () { var r = _inRender.apply(this, arguments); var b = document.querySelector('.btn[data-act="brands"]'); if (b && !b.dataset.inl) { b.dataset.inl = 1; b.innerHTML = '<span class="e" aria-hidden="true">🏷️</span> 店家' } return r };
/* test hook (local preview only, never inside Apps Script) */
if (!(window.google && google.script)) window.__inT = function () { return {form: form, ORDERS: ORDERS, items: items, BRANDS: BRANDS, inIsNet: inIsNet, showForm: showForm, setNR: function (v) { NR_OK = v }} };

/* 12/4 obvious junk, fixed where it is shown (and saved back):
   - a seller that is just a 來源 name (「網友合購」) is not a person → empty
   - an order linked to a 賣貨便 email (訂單編號／交貨便單號) is not 面交 → 寄貨便, so its 貨態 shows */
function inTidy() {
  var labels = {}, ch = false; Object.keys(SOURCE).forEach(function (k) { if (SOURCE[k] && SOURCE[k].label) labels[SOURCE[k].label] = 1 });
  Object.keys(ORDERS).forEach(function (k) { var o = ORDERS[k];
    if (o.seller && labels[o.seller]) { o.seller = ''; ch = true }
    if ((o.ono || o.track) && o.pickup === '面交') { o.pickup = o.source === 'shop' ? '超商' : '寄貨便'; ch = true } });
  return ch;
}
var _inRender2 = render; render = function () { var ch = inTidy(); var r = _inRender2.apply(this, arguments); if (ch && mode !== 'loading') scheduleSave(); return r };
