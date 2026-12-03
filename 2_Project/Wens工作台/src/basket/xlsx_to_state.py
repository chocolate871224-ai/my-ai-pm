"""Turn a downloaded copy of the bagel sheet (.xlsx) into the page's state JSON, using the column map in code_template.gs.
python3 -I 99_TEMP/basket/xlsx_to_state.py <sheet.xlsx> <out.json>"""
import datetime
import json
import re
import sys
import xml.etree.ElementTree as ET
import zipfile

NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
RID = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id'


def cols_map():
    s = open('99_TEMP/code_template.gs', encoding='utf-8').read()
    sheets = dict(re.findall(r"(\w+): '([^']+)'", re.search(r'var SHEETS = \{([^}]*)\}', s).group(1)))
    body = re.search(r'var COLS = \{(.*?)\n\};', s, re.S).group(1)
    cols = {}
    for k, v in re.findall(r"^\s*(\w+):\s*(\[.*\])", body, re.M):
        cols[k] = re.findall(r"\['(\w+)','([^']*)'\]", v)
    return sheets, cols


def read(path):
    z = zipfile.ZipFile(path)
    ss = [''.join(t.text or '' for t in si.iter('{%s}t' % NS['m'])) for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si', NS)] if 'xl/sharedStrings.xml' in z.namelist() else []
    wb = ET.fromstring(z.read('xl/workbook.xml'))
    rels = {r.get('Id'): r.get('Target') for r in ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
    out = {}
    for sh in wb.find('m:sheets', NS):
        x = ET.fromstring(z.read('xl/' + rels[sh.get(RID)].replace('/xl/', '').lstrip('/')))
        rows = []
        for r in x.iter('{%s}row' % NS['m']):
            row = {}
            for c in r.findall('m:c', NS):
                col = re.sub(r'\d', '', c.get('r')); v = c.find('m:v', NS); t = c.get('t')
                if v is not None:
                    row[col] = ss[int(v.text)] if t == 's' else v.text
                else:
                    row[col] = ''.join(e.text or '' for e in c.iter('{%s}t' % NS['m']))
            rows.append(row)
        out[sh.get('name')] = rows
    return out


def letter(i):
    s = ''
    i += 1
    while i:
        i, r = divmod(i - 1, 26); s = chr(65 + r) + s
    return s


STATUS_ID = {'製作中': 'making', '運送中': 'shipping', '已抵達': 'shipping', '冷凍庫': 'fridge', '吃完': 'done'}


def val(k, v):
    if k == 'status':
        return STATUS_ID.get(v, v)
    if (v is None or v == '') and k in ('date', 'home', 'order', 'arrivedOn'):
        return None
    if k in ('arrived', 'guess', 'gift'):
        return v in ('是', 'TRUE', '1', 'true')
    if v is None or v == '':
        return 0 if k in ('qty', 'price', 'fee', 'total', 'per', 'r') else ''
    if k in ('date', 'arrivedOn', 'sentOn', 'due', 'fridgeOn') and re.fullmatch(r'\d+(\.0)?', v):
        return (datetime.date(1899, 12, 30) + datetime.timedelta(days=int(float(v)))).isoformat()
    if k in ('arrived', 'guess', 'gift'):
        return v in ('是', 'TRUE', '1', 'true')
    if re.fullmatch(r'-?\d+(\.\d+)?', v) and k in ('qty', 'price', 'fee', 'total', 'per', 'r', 'perDay'):
        f = float(v); return int(f) if f.is_integer() else f
    return v


def main(src, dst):
    sheets, cols = cols_map(); data = read(src); s = {'v': 1}
    for k, name in sheets.items():
        rows = data.get(name) or []
        if not rows:
            s[k] = []; continue
        head = {rows[0][c]: c for c in rows[0]}
        lst = []
        for r in rows[1:]:
            raw = {key: r.get(head.get(label, ''), '') for key, label in cols.get(k, []) if label in head}
            if not any(raw.values()):
                continue
            o = {key: val(key, v) for key, v in raw.items()}
            if True:
                lst.append(o)
        s[k] = lst
    s['orders'] = {o['id']: o for o in s['orders'] if o.get('id')}
    s['sources'] = {x['id']: {'label': x.get('label', ''), 'emoji': x.get('emoji', '')} for x in s.get('sources', []) if x.get('id')}
    s['brands'] = {x['name']: {kk: x.get(kk, '') for kk in ('ig', 'url', 'logo', 'kind', 'plat')} for x in s.get('brands', []) if x.get('name')}
    s['cols'] = 'v18'
    json.dump(s, open(dst, 'w', encoding='utf-8'), ensure_ascii=False)
    print('state', dst, {k: len(v) for k, v in s.items() if isinstance(v, (list, dict))})


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
