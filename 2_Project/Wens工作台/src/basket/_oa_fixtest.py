p='99_TEMP/basket/cdp_oa_shot.cjs'; s=open(p).read()
a=s[s.index("ok(/o5:"):s.index("\n",s.index("ok(/o5:"))]
s=s.replace(a,"ok(/o5:\\$245/.test(tot), tag + ' arrived o5 shows $245 (half bagels 60+60+65 + fee 60)');")
a=s[s.index("ok(/o7:小計1"):s.index("\n",s.index("ok(/o7:小計1"))]
s=s.replace(a,"ok(/o7:小計1 項沒填單價共 \\$225/.test(sums), tag + ' 來口 open notes the unpriced item');")
open(p,'w').write(s); print('ok')
