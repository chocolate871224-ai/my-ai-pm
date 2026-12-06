p='99_TEMP/basket/cdp_oarc_test.cjs'; s=open(p).read()
a=s[s.index("    await clipEl('.printer'"):s.index("\n",s.index("    await clipEl('.printer'"))+1]
s=s.replace(a,''); open(p,'w').write(s); print('ok')
