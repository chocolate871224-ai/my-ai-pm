async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const out = { w: innerWidth, h: innerHeight, phone: document.documentElement.classList.contains('phone'), issues: [] };
  const scan = (root, tag) => {
    if (!root) { out.issues.push(tag + ': missing'); return; }
    root.querySelectorAll('*').forEach(el => {
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') return;
      if (r.right > innerWidth + 1 || r.left < -1) out.issues.push(tag + ': off-screen ' + el.tagName + '.' + el.className + ' "' + (el.innerText || el.placeholder || '').slice(0, 16) + '"');
      if (!['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName) && cs.overflow !== 'visible' && el.scrollWidth > el.clientWidth + 2 && !el.closest('.dwrap'))
        out.issues.push(tag + ': clipped ' + el.tagName + '.' + el.className + ' "' + (el.innerText || '').slice(0, 16) + '"');
      if (el.children.length === 0 && (el.innerText || '').length >= 2 && r.height > 3 * (parseFloat(cs.lineHeight) || 20) && r.width < 40)
        out.issues.push(tag + ': squeezed-vertical ' + el.tagName + ' "' + el.innerText.slice(0, 10) + '"');
    });
  };
  navigator.canShare = () => false;
  await w(1500);
  document.querySelector('[data-act="form"]').click(); await w(300);
  document.querySelector('[data-srcf="resale"]').click(); await w(150);
  document.querySelector('[data-pkup="面交"]').click(); await w(150);
  scan(document.querySelector('#inForm'), 'pro');
  document.querySelector('#inForm [data-act="form"]').click(); await w(300);
  document.querySelector('[data-act="paste"]').click(); await w(300);
  document.querySelector('[data-psrc="resale"]').click(); await w(150);
  const ta = document.querySelector('[data-paste]');
  ta.value = '*雙日-伯爵藍莓乳酪優格丁*0.5 @85\n*瓜瓜-桂花乳酪*1 @80\n12/1面交';
  ta.dispatchEvent(new Event('input', { bubbles: true }));
  document.querySelector('[data-act="parse"]').click(); await w(300);
  scan(document.querySelector('[data-paste]').closest('.panel'), 'simple');
  document.querySelector('[data-act="paste-add"]').click(); await w(2700);
  const pr = document.querySelector('.printer');
  if (pr) { const r = pr.getBoundingClientRect(); out.receipt = { w: Math.round(r.width), left: Math.round(r.left), right: Math.round(r.right), bottom: Math.round(r.bottom) }; scan(pr, 'receipt'); }
  const b = document.querySelector('[data-fx="filed"]');
  out.btnBottom = b ? Math.round(b.getBoundingClientRect().bottom) : 'no button';
  if (b) { b.scrollIntoView({ block: 'center' }); await w(150); b.click(); await w(1600); }
  out.closed = !document.querySelector('.printer');
  out.tabAfter = (document.querySelector('[data-mtab][aria-selected="true"]') || {}).textContent || '(desktop columns)';
  out.issues = [...new Set(out.issues)].slice(0, 25);
  return out;
}
