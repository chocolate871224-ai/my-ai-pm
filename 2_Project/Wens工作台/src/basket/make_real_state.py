# Real data snapshot from the Google Sheet "Wen's 工作台 · 貝果資料庫" (read 2026-11-24) -> real-state.json
import json, os
here = os.path.dirname(os.path.abspath(__file__))
F, M, S, D = 'fridge', 'making', 'shipping', 'done'
rows = [  # id, name, brand, qty, cat, guess, status, order, home
 ('i2','迷你貝-蜂蜜．開囍烏龍乳酪','雙日',1,'filled',0,F,None,'台北'),
 ('i1','雙雙純咖啡乳酪','雙日',.5,'filled',0,F,None,'台北'),
 ('i4','咖啡夾心（咖啡乳酪）','ICF',.5,'filled',0,F,None,'台北'),
 ('i5','泰茶奶蓋','Yolan',.5,'filled',0,F,None,'台北'),
 ('i6','紅烏龍','Yolan',.5,'filled',0,F,None,'台北'),
 ('i3','迷你貝-蜂蜜．玄米茶乳酪','雙日',1,'filled',0,F,None,'台北'),
 ('i13','咖啡奶酥','潘樓',1,'filled',0,F,None,'高雄'),
 ('i10','抹茶空貝','好享',1,'plain',0,F,None,'高雄'),
 ('i7','伯爵空貝','林氏',1,'plain',0,F,None,'高雄'),
 ('i14','抹茶酸種','Phang',3,'slice',0,F,None,'高雄'),
 ('i8','蔓越莓乳酪','林氏',1,'filled',0,F,None,'高雄'),
 ('i11','芝麻姥姥','好享',1,'filled',0,F,None,'高雄'),
 ('i12','奶香金萱','好享',1,'plain',0,F,None,'高雄'),
 ('i9','抹茶草莓奶酥','林氏',0,'filled',0,D,None,None),
 ('i15','濃鐵觀音空貝','ICF',0,'plain',0,D,None,None),
 ('i22','蘭姆無花果可可酸種','派不賴',1,'slice',0,M,'o6',None),
 ('i23','薰衣草桑椹魔杖','派不賴',1,'other',0,M,'o6',None),
 ('i28','起司夏威夷','辣三',1,'filled',1,M,'o2',None),
 ('i29','酸種空貝果','辣三',3,'plain',0,M,'o2',None),
 ('i16','薄荷可可黑巧優酪','來口',1,'filled',0,M,'o7',None),
 ('i17','茶花烏龍空貝','來口',2,'plain',0,M,'o7',None),
 ('i18','花生觀音奶酥','來口',1,'filled',0,M,'o7',None),
 ('i30','開心藍莓檸檬優格夾心','一碗',1,'filled',0,M,'o8',None),
 ('i31','烏龍茶柚香檸檬夾心','一碗',1,'filled',0,M,'o8',None),
 ('i32','黑啤全麥鹼水','Yolan',1,'filled',0,M,'o3',None),
 ('i33','伯爵蘋果威士忌海鹽乳酪','Yolan',1,'filled',0,M,'o3',None),
 ('i19','伯爵藍莓乳酪','醜醜',.5,'filled',0,S,'o5',None),
 ('i20','抹茶乳酪','醜醜',.5,'filled',0,S,'o5',None),
 ('i21','可可藍莓乳酪優格丁','醜醜',.5,'filled',0,S,'o5',None),
 ('i24','金萱茶','甜麵匠',.5,'filled',0,S,'o1',None),
 ('i25','包種茶','甜麵匠',.5,'filled',0,S,'o1',None),
 ('i27','香濃花生肉鬆夾心','一碗',.5,'filled',0,S,'o1',None),
 ('i26','開心藍莓檸檬優格夾心','一碗',.5,'filled',0,S,'o1',None),
]
items = [dict(id=r[0], name=r[1], brand=r[2], qty=r[3], cat=r[4], guess=bool(r[5]), status=r[6], order=r[7], home=r[8], price=0) for r in rows]
def o(i, source, seller, date, pickup, plan=None, arrived=False, arrivedOn=None, platform=''):
    return dict(id=i, source=source, seller=seller, date=date, pickup=pickup, plan=plan, arrived=arrived, arrivedOn=arrivedOn, platform=platform)
orders = {x['id']: x for x in [
 o('o1','resale','','2026-12-01','面交','台北',True,'2026-11-23','Threads'),
 o('o2','shop','辣三','2026-12-02','超商','台北'),
 o('o3','group','','2026-12-13','自給編','台北',platform='Threads'),
 o('o4','shop','派不賴','2026-11-27','超商'),
 o('o5','resale','','2026-12-01','面交','台北',True,'2026-11-23','LINE'),
 o('o6','shop','派不賴','2026-11-27','超商'),
 o('o7','shop','來口','2026-11-27','面交'),
 o('o8','group','riaat','2026-12-15','超商',platform='IG'),
]}
eaten = [
 dict(d='11/24', n='濃鐵觀音空貝', b='ICF', per=1, id='i15', r=4, note='蒸的很好吃 口感Q嚼 但是一點都不甜不懦'),
 dict(d='11/23', n='抹茶草莓奶酥', b='林氏', per=.5, id='i9', r=4, note='很飽 奶酥很多 想要很嚼的話不要烤'),
 dict(d='11/21', n='蜂蜜貝果', b='雙日', per=.5, id=None, r=4.5, note='烤的 冷吃都好吃'),
 dict(d='11/21', n='酸種麵包：可可（1 片）', b='ICF', per=1, id=None, r=3, note='退冰直接烤 不要沾水 不然太濕了'),
 dict(d='11/20', n='紅烏龍可可（半顆）', b='Yolan', per=.5, id=None, r=3, note='麵體好吃 有點甜 但蠻爽的'),
]
cats = [
 dict(id='plain', label='空貝', emoji='🥯', color='#b7791f', per=1, unit='顆'),
 dict(id='filled', label='夾餡', emoji='🧀', color='#d9468f', per=.5, unit='顆'),
 dict(id='slice', label='酸種片', emoji='🍞', color='#5f8a1e', per=2.5, unit='片'),
 dict(id='other', label='其他', emoji='🥐', color='#7d8590', per=1, unit='個'),
]
# brand logos she supplied (99_TEMP/貝果_圖/品牌, shrunk to 160px in logos/)
import base64, glob, unicodedata
NAMES = {'yolan': 'Yolan', '甜麵•匠': '甜麵匠'}
brands = {'林氏': {'ig': 'lin.s_bakery'}}
for f in sorted(glob.glob(os.path.join(here, 'logos', '*.jpg'))):
    n = unicodedata.normalize('NFC', os.path.splitext(os.path.basename(f))[0])
    n = NAMES.get(n, n)
    brands.setdefault(n, {})['logo'] = 'data:image/jpeg;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
json.dump(dict(v=1, items=items, orders=orders, eaten=eaten, cats=cats, brands=brands), open(os.path.join(here, 'real-state.json'), 'w'), ensure_ascii=False, indent=1)
print(len(items), len(orders), len(eaten))
