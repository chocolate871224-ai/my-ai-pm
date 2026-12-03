# Patches applied to the basket JS modules (and the base page) by build_basket.py.
# fix_all: used for both the mockup and the live page. live_only: only when building the live page (--live).
import json, os

def fix_all(s, mod):
    # freezer date: set when a bagel goes into the freezer (drives the 21-day shake and the hover "放了幾天")
    old = "function moveTo(it,status,date,home){it.status=status;if(status==='fridge')it.home=home||it.home||here}"
    assert s.count(old) == 1, 'moveTo'
    s = s.replace(old, "function moveTo(it,status,date,home){if(status==='fridge'&&(it.status!=='fridge'||!it.added))it.added=isoD(TODAY);if(status!=='fridge')it.added='';it.status=status;if(status==='fridge')it.home=home||it.home||here}")
    # photos and logos must fit in one sheet cell (50,000 characters)
    assert mod.count("c.toDataURL('image/jpeg',.82)") == 2, 'photo'
    mod = mod.replace("c.toDataURL('image/jpeg',.82)", "fitJpg(c)")
    assert mod.count("x.drawImage(im,(im.width-m)/2") == 1, 'logo draw'
    mod = mod.replace("x.drawImage(im,(im.width-m)/2", "x.fillStyle='#fff';x.fillRect(0,0,S,S);x.drawImage(im,(im.width-m)/2")
    assert mod.count("logo:c.toDataURL('image/png')") == 1, 'logo png'
    mod = mod.replace("logo:c.toDataURL('image/png')", "logo:c.toDataURL('image/jpeg',.88)")
    mod += ("\nfunction fitJpg(c){var q=.8,u=c.toDataURL('image/jpeg',q);while(u.length>45000){if(q>.5)q-=.1;"
            "else{var d=document.createElement('canvas');d.width=Math.round(c.width*.8);d.height=Math.round(c.height*.8);"
            "d.getContext('2d').drawImage(c,0,0,d.width,d.height);c=d}u=c.toDataURL('image/jpeg',q)}return u}\n")
    # tap a toast (not its buttons) to close it
    old = "if(e.target.closest('[data-undo]'))undo()})}"
    assert s.count(old) == 1, 'toast click'
    s = s.replace(old, "if(e.target.closest('[data-undo]')){undo();return}if(!e.target.closest('button')){clearTimeout(toastT);toastEl.hidden=true}})}")
    # YOLON was a typo for Yolan: fix it in the page too, so it never depends on the backend version
    mod += ("\nvar _impY=importState;importState=function(s){_impY(s);var f=function(b){return /^\\s*yolon\\s*$/i.test(b||'')?'Yolan':b};"
            "items.forEach(function(it){it.brand=f(it.brand)});eaten.forEach(function(e){e.b=f(e.b)});"
            "for(var k in ORDERS)ORDERS[k].seller=f(ORDERS[k].seller);if(BRANDS&&BRANDS.YOLON){BRANDS.Yolan=BRANDS.Yolan||BRANDS.YOLON;delete BRANDS.YOLON}};\n")
    return s, mod

def live_only(here, mod):
    st = json.load(open(os.path.join(here, 'real-state.json'), encoding='utf-8'))
    old = "var BRAND_SEED={'林氏':{ig:'lin.s_bakery'}};"
    assert mod.count(old) == 1, 'brand seed'
    mod = mod.replace(old, 'var BRAND_SEED=' + json.dumps(st['brands'], ensure_ascii=False) + ';')
    old = "    setTimeout(function(){var s=fx&&fx.querySelector('.rc-st');if(s)s.innerHTML='☁️ 已存到雲端硬碟「Wen\\'s 工作台 · 進貨單」<small>'+esc(fname)+'（示意）</small>'},1900);"
    assert mod.count(old) == 1, 'receipt save'
    new = ("    var rcSt=function(h){var s=fx&&fx.querySelector('.rc-st');if(s)s.innerHTML=h};\n"
           "    if(window.google&&google.script&&google.script.run)google.script.run"
           ".withSuccessHandler(function(){rcSt('☁️ 已存到雲端硬碟「Wen\\'s 工作台 · 進貨單」<small>'+esc(fname)+'</small>')})"
           ".withFailureHandler(function(e){rcSt('⚠️ 雲端沒存成功，先按右邊存到手機<small>'+esc(String(e&&e.message||e))+'</small>')})"
           ".saveReceipt(cv.toDataURL('image/png'),fname);\n"
           "    else rcSt('本機預覽不會存到雲端硬碟');")
    return mod.replace(old, new)
