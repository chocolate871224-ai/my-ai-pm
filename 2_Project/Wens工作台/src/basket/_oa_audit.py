p='99_TEMP/basket/cdp_ea_audit.cjs'; s=open(p).read()
a="    if (pg === 'worklog+open')"
b="""    if (pg === 'bread+oa' || pg === 'bread+oa2') { await ev(`window.__in(${JSON.stringify("(function(){var P={'蘭姆無花果可可酸種':340,'薰衣草桑椹魔杖':115,'薄荷可可黑巧優酪':85,'茶花烏龍空貝':70,'伯爵藍莓乳酪':120,'抹茶乳酪':120};items.forEach(function(x){if(P[x.name])x.price=P[x.name]});ORDERS.o6.fee=129;ORDERS.o5.fee=60;oexp={o6:1,o7:1,o5:1};render();return 1})()")})`); await ev(`(()=>{const b=document.querySelector('[data-mtab="${pg === 'bread+oa' ? 'making' : 'shipping'}"]');b&&b.click();return 1})()`); await sleep(500); }
"""
if "bread+oa" not in s: s=s.replace(a,b+a,1)
open(p,'w').write(s); print('ok')
