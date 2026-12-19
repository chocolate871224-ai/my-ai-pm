p='99_TEMP/todo/pjc.css';s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
# the next step's line was painted over the previous dot
rep(".pc-d .pc-trk li::before{top:9px}",".pc-d .pc-trk{isolation:isolate}.pc-d .pc-trk li::before{top:9px;z-index:0}")
rep(".pc-d .pc-trk button{min-height:40px;padding:0;line-height:16px}",".pc-d .pc-trk button{min-height:40px;padding:0;line-height:16px;z-index:1;letter-spacing:0}")
# 32px to tap, 26px to look at and to lay out
rep(".pc-d .pc-ib.sm{font-size:14px;font-weight:700;background:none}",".pc-d .pc-ib.sm{font-size:14px;font-weight:700;background:none;margin:0 -3px}")
rep(".pc-d .pc-ver{font-size:12px;gap:0;white-space:nowrap}",".pc-d .pc-ver{font-size:12px;gap:4px;white-space:nowrap;letter-spacing:0}")
rep(".pc-lb .h{font-size:12px;color:var(--muted);min-width:0}",".pc-lb .h{font-size:12px;color:var(--muted);min-width:0;letter-spacing:0;white-space:nowrap}")
rep(".pc-d{--px:16px;background:var(--sheet);border:1px solid var(--line);border-radius:18px;padding:0 16px 14px}",".pc-d{--px:14px;background:var(--sheet);border:1px solid var(--line);border-radius:18px;padding:0 14px 14px;margin:0 -10px}.pc-lb{gap:6px}.pc-d .pc-bx{padding:12px 10px}")
rep("padding:14px 0 8px;border-radius:18px 18px 0 0}","margin:0 -14px;padding:14px 14px 8px;border-radius:17px 17px 0 0}")
open(p,'w').write(s)
p='99_TEMP/review/pjco_test.cjs';s=open(p).read()
rep("!!document.querySelector('.pc-det[open]')","document.querySelector('.pc-d .pc-sec').classList.contains('pc-clo')")
# 待辦/連結 rows are shared with 個人 projects and were not part of this redesign
rep("filter(b=>!b.closest('.pc-trk')&&/^(編輯","filter(b=>!b.closest('.pc-trk')&&!b.closest('.pj-in')&&/^(編輯")
rep("    const accent = await ev(","""    const wrap = await ev(`[...document.querySelectorAll('.pc-lb .h,.pc-lb h3,.pc-lb .pc-ver')].filter(e=>{const r=e.getBoundingClientRect(),p=e.parentElement.getBoundingClientRect();return r.height>33||r.right>p.right+4}).map(e=>e.textContent).concat([...document.querySelectorAll('.pc-trk li:not(.fin) button')].filter(b=>b.getBoundingClientRect().height>41).map(b=>b.textContent))`);
    ok(k + 'section headers and step names on one line', wrap.length === 0, wrap);
    const line = await ev(`[...document.querySelectorAll('.pc-trk')].every(t=>{t.scrollIntoView({block:'center'});const r=t.children[1].querySelector('i').getBoundingClientRect();const e=document.elementFromPoint(r.right-4,r.top+r.height/2);return e&&e.tagName==='I'&&+getComputedStyle(t.querySelector('button')).zIndex>0})`);
    ok(k + 'track line stays behind the dots', line, line);
    if (mob) { const cov = await ev(`(()=>{const c=document.querySelector('.pc-d').getBoundingClientRect(),f=document.querySelector('.pc-fh').getBoundingClientRect();return [f.left-c.left,c.right-f.right]})()`);
      ok(k + 'sticky title covers the full card width', cov.every(x => x <= 1.5), cov) }
    const accent = await ev(""")
open(p,'w').write(s);print('ok')
