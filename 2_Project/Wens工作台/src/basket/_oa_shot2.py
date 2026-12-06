p='99_TEMP/basket/cdp_oa_shot.cjs'; s=open(p).read()
a="    await shot(out, 'oa-' + tag + '-open.png', w, h, true);"
b="""    for (const st of ['making', 'shipping']) {
      if (w < 721) { await ev(`(()=>{const b=document.querySelector('[data-mtab="${st}"]');b&&b.click();return 1})()`); await sleep(500); }
      const r = await ev(`(()=>{const c=[...document.querySelectorAll('.col.st-${st}')].find(x=>x.offsetParent);if(!c)return null;c.scrollIntoView({block:'start'});const b=c.getBoundingClientRect();return [b.left,b.top+scrollY,b.width,Math.min(b.height,1400)]})()`);
      await sleep(300);
      if (r) { const p = await send('Page.captureScreenshot', {format: 'png', captureBeyondViewport: true, clip: {x: r[0], y: r[1], width: r[2], height: r[3], scale: 1}}); fs.writeFileSync(path.join(out, 'col-' + tag + '-' + st + '.png'), Buffer.from(p.data, 'base64')); }
    }"""
assert s.count(a)==1; s=s.replace(a,b); open(p,'w').write(s); print('ok')
