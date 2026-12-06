p='99_TEMP/basket/oa_amt.js'; s=open(p,encoding='utf8').read()
a="  printReceipt(list.map(function (x) { return {brand: x.brand || '', name: x.name, qty: x.qty, price: +x.price || 0} }), o, p[1]);\n"
assert s.count(a)==1
s=s.replace(a,"  printReceipt(list.map(function (x) { return {brand: x.brand || '', name: x.name, qty: x.qty, price: +x.price || 0} }), o, p[1], {msg: '🧾 收據重印好了'});\n  // a reprint files nothing new: the bottom button just puts the receipt away\n  var f = typeof fx !== 'undefined' && fx && fx.querySelector('[data-fx=\"filed\"]'); if (f) f.textContent = '收好了';\n")
open(p,'w',encoding='utf8').write(s)
p='99_TEMP/basket/cdp_oarc_test.cjs'; s=open(p,encoding='utf8').read()
a="    ok(/派不賴/.test(paper), tag + ' receipt names the shop');"
s=s.replace(a,a+"\n    ok(await ev(`(document.querySelector('[data-fx=\"filed\"]')||{}).textContent==='收好了'`), tag + ' bottom button says 收好了');")
a="    await IN(`(function(){if(typeof fxClose==='function')fxClose();var f=document.querySelector('.fx');if(f)f.remove();return 1})()`); await sleep(400);"
assert s.count(a)==1
s=s.replace(a,"    await ev(`(()=>{document.querySelector('[data-fx=\"filed\"]').click();return 1})()`); await sleep(2500);\n    ok(await ev(`!document.querySelector('.printer')`), tag + ' 收好了 closes the receipt');\n    ok(await IN(`items.filter(function(x){return x.order==='o6'}).every(function(x){return x.status==='making'})`), tag + ' reprint leaves the order where it was');\n"+a)
open(p,'w',encoding='utf8').write(s); print('ok')
