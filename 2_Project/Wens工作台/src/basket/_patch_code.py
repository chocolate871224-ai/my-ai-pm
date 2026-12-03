# one-off: Code.gs template for the bagel v5 page (brands tab, fee/freezer-date/photo columns, receipt PNG to Drive, YOLON->Yolan)
import os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'code_template.gs')
s = open(p, encoding='utf-8').read()
def R(a, b):
    global s
    assert s.count(a) == 1, ('not unique', a[:60], s.count(a))
    s = s.replace(a, b)

R("var SHEETS = {items: '品項', orders: '訂單', eaten: '吃掉紀錄', cats: '分類', sources: '來源'};",
  "var SHEETS = {items: '品項', orders: '訂單', eaten: '吃掉紀錄', cats: '分類', sources: '來源', brands: '品牌'};")
R("['home','放哪個冷凍庫'],['price','價格']],", "['home','放哪個冷凍庫'],['price','單價'],['added','放進冷凍庫日']],")
R("['arrivedOn','到店日'],['platform','平台']],", "['arrivedOn','到店日'],['platform','平台'],['fee','運費']],")
R("['note','心得'],['gift','送出']],", "['note','心得'],['gift','送出'],['rebuy','回購'],['cat','分類'],['photo','照片']],")
R("  sources: [['id','id'],['label','名稱'],['emoji','emoji']]\n};",
  "  sources: [['id','id'],['label','名稱'],['emoji','emoji']],\n  brands:  [['name','品牌'],['ig','IG 帳號'],['url','網站'],['logo','logo']]\n};")
R("var NUM = {qty: 1, price: 1, per: 1, r: 1};", "var NUM = {qty: 1, price: 1, per: 1, r: 1, fee: 1};")

# read: brands as an object; YOLON was a typo for Yolan (fixed on read, written back on the next save)
R("""  s.sources = sources;
  return s;""", """  s.sources = sources;
  var brands = {};
  s.brands.forEach(function (x) { if (x.name) brands[x.name] = {ig: x.ig, url: x.url, logo: x.logo}; });
  s.brands = brands;
  var fix = function (b) { return /^yolon$/i.test(b || '') ? 'Yolan' : b; };
  s.items.forEach(function (it) { it.brand = fix(it.brand); });
  s.eaten.forEach(function (e) { e.b = fix(e.b); });
  return s;""")
R("""    writeTable_('sources', sources);""", """    writeTable_('sources', sources);
    var brands = Object.keys(state.brands || {}).filter(function (k) { return k; })
      .map(function (k) { var b = state.brands[k] || {}; return {name: k, ig: b.ig || '', url: b.url || '', logo: b.logo || ''}; });
    if (brands.length) writeTable_('brands', brands);""")

# old header 價格 now means unit price
R("""    cols.forEach(function (c, i) { if (head[i] === '') sh.getRange(1, i + 1).setValue(c[1]); });""",
  """    cols.forEach(function (c, i) { if (head[i] === '' || (c[0] === 'price' && head[i] === '價格')) sh.getRange(1, i + 1).setValue(c[1]); });""")

# receipts: the page sends the printed slip as a PNG, saved into a Drive folder
R("/* ---------- tabs ---------- */", """/* ---------- 進貨單圖片 → 雲端硬碟 ---------- */
var RECEIPT_FOLDER = "Wen's 工作台 · 進貨單";
function saveReceipt(dataUrl, name) {
  var m = /^data:image\\/png;base64,(.+)$/.exec(dataUrl || '');
  if (!m) throw new Error('不是 PNG 圖片');
  var it = DriveApp.getFoldersByName(RECEIPT_FOLDER), folder = it.hasNext() ? it.next() : DriveApp.createFolder(RECEIPT_FOLDER);
  var safe = String(name || 'receipt.png').replace(/[\\\\\\/:*?"<>|]+/g, '');
  var f = folder.createFile(Utilities.newBlob(Utilities.base64Decode(m[1]), 'image/png', safe));
  return {id: f.getId(), url: f.getUrl(), name: safe};
}

/* ---------- tabs ---------- */""")
open(p, 'w', encoding='utf-8').write(s)
print('patched')
