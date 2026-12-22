# Build mockups/bagel-basket.html = current work desk page (interaction-demo.html) + basket/order-card/notebook changes.
# Run from the project root: python3 -I 99_TEMP/basket/build_basket.py
import os, re, sys
import importlib.util
LIVE = '--live' in sys.argv
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.join(here, '..', '..', '2_Project', 'Wens工作台', 'mockups')
s = open(os.path.join(here, 'base.html')).read()  # page before the bagel modules (snapshot 11/25); edit base.html for non-bagel changes
mod = open(os.path.join(here, 'basket_module.js')).read() + '\n' + open(os.path.join(here, 'basket_v3.js')).read() + '\n' + open(os.path.join(here, 'basket_v4.js')).read()
css = open(os.path.join(here, 'basket.css')).read()

def rep(old, new, s):
    assert s.count(old) == 1, ('not unique', old[:60], s.count(old))
    return s.replace(old, new)

i = s.index('\n<script>\n')
s = s[:i] + '\n<script src="https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.19.0/matter.min.js"></script>' + s[i:]
j = s.rindex('</style>')
s = s[:j] + css + '\n' + s[j:]
a = s.index('body+=spaceHTML(FH);[here].forEach(')
b = s.index('\n    } else {', a)
orig = s[a + len('body+=spaceHTML(FH);'):b]
basket = ("body+='<div class=\"homeseg fv-seg\" role=\"group\" aria-label=\"冷凍庫顯示方式\"><button type=\"button\" data-fv=\"basket\" aria-pressed=\"'+(fView==='basket')+'\">🥯 貝果</button><button type=\"button\" data-fv=\"list\" aria-pressed=\"'+(fView==='list')+'\">📋 清單</button></div>'+spaceHTML(FH);\n"
          "      if(fView==='basket'){body+='<div class=\"bk\" id=\"bkBox\"><div class=\"bk-frost\" aria-hidden=\"true\"><span class=\"bk-handle\"></span></div><span class=\"bk-ice a\" aria-hidden=\"true\">'+ICE+'</span><span class=\"bk-ice b\" aria-hidden=\"true\">'+ICE+'</span><span class=\"bk-ice c\" aria-hidden=\"true\">'+ICE+'</span><canvas id=\"bkCv\" aria-label=\"冷凍庫裡的貝果，可以拖曳\"></canvas><div class=\"bk-drop\"><span class=\"e\" aria-hidden=\"true\">⤵️</span>放進'+here+'冷凍庫</div></div>"
          "<div class=\"bk-tools\"><button type=\"button\" class=\"mini\" data-bk=\"dice\">🎲 今天吃哪顆</button></div>"
          "<p class=\"bk-hint\">拖出來吃掉／送人／換家 · 點一下改 · 長按抓同品牌</p>'}\n      else{" + orig + "}")
s = s[:a] + basket + s[b:]
s = rep("body+=orderGroup(o,seen[k],st)});",
        "body+=k==='none'?orderGroup(o,seen[k],st):ocardHTML(o,seen[k],st)});", s)
# no stage buttons anywhere: moving orders is drag only
s = rep("(st.id==='shipping'&&list.length&&o.id!=='none'?'<button type=\"button\" class=\"mini\" data-back=\"'+o.id+'\">↩ 整筆移回製作中</button>':'')", "''", s)
s = rep("(list.length?'<button type=\"button\" class=\"mini bulk\" data-bulk=\"'+o.id+'\" data-stage=\"'+st.id+'\">'+st.bulk+'</button>':'')", "''", s)
s = rep(":'<button class=\"mini\" type=\"button\" data-adv=\"'+it.id+'\">'+st.btn+'</button>')", ":'')", s)
s = rep("出貨 · 到店後按「到店了」", "出貨 · 到店後把訂單卡拖到「已抵達」", s)
s = rep("h+='<section class=\"sec\"><div class=\"sec-head\"><h2>😋 吃掉的</h2><span class=\"note\">點任一行寫心得、補日期</span></div>'+eatenList()+'</section>';",
        "", s)
s = rep("h+=alertsHTML();", "h+=bTab==='nb'?notebookHTML():'';if(bTab==='board'){", s)
s, n = re.subn(r"  h\+='<p class=\"note\">整理訂單：.*?\n", "  }\n", s, count=1)
assert n == 1
s = rep('<p class="lede">每個家的冷凍庫最多 12 顆，新貨到之前先清出位置 <span class="demo-tag">互動示範</span></p>', "'+bTabsHTML()+'", s)
s, n = re.subn(r"<p class=\"note\">拖曳卡片換階段.*?</p>", "", s, count=1)
assert n == 1
# v3: unit price + delivery fee on the intake slip, priced receipt rows, new order opens in edit mode, brand logos button
s = rep("'<label><span class=\"flabel\">價格</span><input type=\"number\" min=\"0\" data-r=\"'+i+'\" data-rk=\"price\" placeholder=\"NT$\"", "'<label><span class=\"flabel\">單價</span><input type=\"number\" min=\"0\" data-r=\"'+i+'\" data-rk=\"price\" placeholder=\"每顆 NT$\"", s)
s = rep("h+='<div class=\"fsum\" id=\"fsum\">'+fsum()+'</div>';", "h+='<label><span class=\"flabel\">運費／其他費用（選填）</span><input type=\"number\" min=\"0\" data-f2=\"fee\" value=\"'+(form.fee||'')+'\" placeholder=\"NT$ 0\"></label><div class=\"fsum\" id=\"fsum\">'+fsum()+'</div>';", s)
s = rep("pickup:form.pickup,plan:form.home});\n  rows.forEach", "pickup:form.pickup,plan:form.home,fee:+form.fee||0});\n  rows.forEach", s)
s = rep("name:r.name.trim(),qty:+r.qty}}),ORDERS[o],form.status);", "name:r.name.trim(),qty:+r.qty,price:+r.price||0}}),ORDERS[o],form.status);", s)
s = rep("folded[no+ns]=false;editSrc=no;", "folded[no+ns]=false;editSrc=null;oedit=no;oSel={};", s)
s = rep("<button type=\"button\" class=\"btn\" data-act=\"paste\">", "<button type=\"button\" class=\"btn\" data-act=\"brands\"><span class=\"e\" aria-hidden=\"true\">🏷️</span> 品牌</button><button type=\"button\" class=\"btn\" data-act=\"paste\">", s)
s = rep("  if(showForm)h+='<div class=\"drawer-scrim\" data-act=\"form\">", "  if(showBrands)h+=brandsHTML();\n  if(showForm)h+='<div class=\"drawer-scrim\" data-act=\"form\">", s)
# v5: "next to eat" sits inline in the card's second row instead of floating on the border
s = rep("    (isNext?'<span class=\"next\">下一個吃</span>':'')+\n", "", s)
s = rep("'<span class=\"bmeta\">'+brandChip(it.brand,1)", "'<span class=\"bmeta\">'+(isNext?'<span class=\"next\">下一個吃</span>':'')+brandChip(it.brand,1)", s)
s = rep("return '<div class=\"bcard'+(pk?", "return '<div class=\"bcard'+(isNext?' is-next':'')+(pk?", s)
_sp = importlib.util.spec_from_file_location('live_patches', os.path.join(here, 'live_patches.py')); LP = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(LP)
s, mod = LP.fix_all(s, mod)
if LIVE: mod = LP.live_only(here, mod)
s = rep("try{here=localStorage.getItem('wens-here')||here}catch(_){}", mod + "\ntry{here=localStorage.getItem('wens-here')||here}catch(_){}", s)
# mockup shows her real sheet data (snapshot in real-state.json), not the old sample
_sp2 = importlib.util.spec_from_file_location('desk_patches', os.path.join(here, '..', 'todo', 'desk_patches.py')); DP = importlib.util.module_from_spec(_sp2); _sp2.loader.exec_module(DP)
s = DP.apply(s)  # to-do + mail, work log, calendar hover, eaten category (11/25)
_sp3 = importlib.util.spec_from_file_location('phone_patches', os.path.join(here, 'phone_patches.py')); PP = importlib.util.module_from_spec(_sp3); _sp3.loader.exec_module(PP)
s = PP.apply(s)  # phone UX + no repeated info (11/25)
_sp4 = importlib.util.spec_from_file_location('pickup_patches', os.path.join(here, 'pickup_patches.py')); KP = importlib.util.module_from_spec(_sp4); _sp4.loader.exec_module(KP)
s = KP.apply(s)  # 面交／寄貨便, 待取貨, intake slip hints + picture icons (11/26)
# 12/2 notebook fixes (category/units/rebuy), phone list + bottom sheet, brand picker, tab bar space (approved 12/2)
_nb = lambda f: open(os.path.join(here, f), encoding='utf-8').read()
# 12/3 (approved 12/3): notebook as one list (nb_list), reading list by topic (todo/rd_topic)
# 12/2 batch 2 (approved 12/2): to-do details, reading preview, work log only work, follow-ups
_tx = lambda f: open(os.path.join(os.path.dirname(here), 'todo', f), encoding='utf-8').read()
s = rep('\nlocalMode();\nrender();\n})();', '\n' + _nb('nb_fix.js') + '\n' + _nb('nb_phone.js') + '\n' + _nb('nb_brand.js') + '\n' + _nb('nb_list.js') + '\n' + _nb('nb_merge.js') + '\n' + _nb('nb_read.js') + '\n' + _nb('nb_hist.js') + '\n' + _nb('mg_order.js') + '\n' + _nb('om_fami.js') + '\n' + _nb('in_flow.js') + '\n' + _nb('nv_deck.js') + '\n' + _nb('fz_add.js') + '\n' + _nb('fr_drag.js') + '\n' + _nb('ea_amt.js') + '\n' + _nb('oa_amt.js') + '\n' + _nb('pq_safe.js') + '\n' + _tx('dx.js') + '\n' + _tx('tcat.js') + '\n' + _tx('rd_topic.js') + '\n' + _tx('rd_paste.js') + '\n' + _tx('dk_undo.js') + '\n' + _tx('dock.js') + '\n' + _tx('sb_fold.js') + '\n' + _tx('wk_fold.js') + '\n' + _tx('mt_track.js') + '\n' + _tx('rv_day.js') + '\n' + _tx('dl_page.js') + '\n' + _tx('dl_date.js') + '\n' + _tx('desk_sync.js') + '\n' + _tx('mail_del.js') + '\n' + _tx('sg_pick.js') + '\n' + _tx('pj.js') + '\n' + _tx('pjc.js') + '\n' + _nb('nb9.js') + '\n' + _nb('th_fade.js') + '\n' + _nb('col_row.js') + '\n' + _tx('ux.js') + '\n' + _tx('pjt.js') + '\n' + _tx('tx_fit.js') + '\nlocalMode();\nrender();\n})();', s)
_j = s.rindex('</style>')
s = s[:_j] + _nb('nb_fix.css') + '\n' + _nb('nb_phone.css') + '\n' + _nb('nb_brand.css') + '\n' + _nb('tabbar_dock.css') + '\n' + _tx('dx.css') + '\n' + _tx('tcat.css') + '\n' + _tx('dock.css') + '\n' + _tx('sg_pick.css') + '\n' + _nb('bg9.css') + '\n' + _nb('nb9.css') + '\n' + _tx('sb_fold.css') + '\n' + _tx('wk_fold.css') + '\n' + _tx('mt_track.css') + '\n' + _nb('nb_list.css') + '\n' + _nb('nb_merge.css') + '\n' + _nb('nb_read.css') + '\n' + _nb('mg_order.css') + '\n' + _nb('in_flow.css') + '\n' + _nb('nv_deck.css') + '\n' + _nb('fz_add.css') + '\n' + _nb('fr_drag.css') + '\n' + _nb('oa_amt.css') + '\n' + _tx('rd_topic.css') + '\n' + _tx('rd_paste.css') + '\n' + _tx('dl_page.css') + '\n' + _tx('dl_date.css') + '\n' + _nb('seg_min.css') + '\n' + _nb('th_fade.css') + '\n' + _nb('cf_form.css') + '\n' + _nb('nb_hist.css') + '\n' + _nb('col_row.css') + '\n' + _tx('mail_del.css') + '\n' + _tx('pj.css') + '\n' + _tx('pjc.css') + '\n' + _tx('ux.css') + '\n' + _tx('pjt.css') + '\n' + _tx('tx_fit.css') + '\n' + s[_j:]
# 12/3 併單: joined orders show under their main order (mg_order.js)
s = rep("var k=it.order||'none';if(!seen[k])", "var k=(it.order&&mgRoot(it.order))||'none';if(!seen[k])", s)
s = rep("its=items.filter(function(x){return x.order===k&&x.status===from})", "its=items.filter(function(x){return x.order&&mgRoot(x.order)===k&&x.status===from})", s)
s = rep("its=items.filter(function(x){return x.order===id&&(x.status==='making'||x.status==='shipping')});", "its=items.filter(function(x){return x.order&&mgRoot(x.order)===id&&(x.status==='making'||x.status==='shipping')});", s)
s = rep("items=items.filter(function(x){return its.indexOf(x)<0});delete ORDERS[id];", "items=items.filter(function(x){return its.indexOf(x)<0});mgKids(id).forEach(function(c){delete ORDERS[c]});delete ORDERS[id];", s)
# 12/3 some icons were blank on her iPhone: the Google-hosted Noto emoji font came first, and Safari can't always draw it.
# Apple's own emoji goes first everywhere (phones/Macs use it, other devices skip it and still get Noto); 🫨 needs iOS 16.4.
s = s.replace('"Noto Color Emoji"', '"Apple Color Emoji","Noto Color Emoji"').replace('"Apple Color Emoji","Noto Color Emoji","Apple Color Emoji"', '"Apple Color Emoji","Noto Color Emoji"')
s = s.replace('早點吃 🫨', '早點吃 😬').replace('🫨 搖一搖', '📳 搖一搖')
if not LIVE:
    s = rep("fetch('bagel-sample.json').then(function(r){return r.ok?r:fetch('../bagel-sample.json')})", "fetch('real-state.json')", s)
s = rep('會存進今天的工作日誌', '會存進今天的回顧日記', s)  # 12/20 her name for the page
# 12/9 a phone turned sideways (coarse pointer, short screen) is still a phone: every phone-only / desktop-only rule says so
PH = '@media (max-width:720px),(pointer:coarse) and (max-height:520px){'
s = s.replace('@media (max-width:720px){', PH).replace('@media (max-width: 720px){', PH)
s = s.replace('@media (min-width:721px){', '@media (min-width:721px) and (not ((pointer:coarse) and (max-height:520px))){')
open(os.path.join(root, 'interaction-demo.html' if LIVE else 'bagel-basket.html'), 'w').write(s)
# syntax check copy of the main script
js = max(re.findall(r'<script>(.*?)</script>', s, re.S), key=len)
open(os.path.join(here, 'chk.js'), 'w').write(js)
print('built', len(s))
