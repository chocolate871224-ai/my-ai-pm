import os
# 11/26: pickup by source (網友收購 = 面交／寄貨便), 面交 goes straight to 待取貨 with a 面交日期,
# 已抵達 renamed 待取貨, intake slip uses the page's picture icons and hints inside every box.
def rep(old, new, s, n=1):
    assert s.count(old) == n, ('pickup patch: not found', old[:70], s.count(old))
    return s.replace(old, new)

CSS = r"""
/* pickup v1 (11/26) */
.seg2.pk button .e{font-size:16px}
.seg4 button[disabled]{opacity:.4;cursor:not-allowed}
.seg4 button .sub{font-size:10px;font-weight:400;color:var(--muted);margin-top:2px}
.dwrap{position:relative;display:block}
.dwrap .dph{position:absolute;left:14px;top:50%;transform:translateY(-50%);pointer-events:none;color:var(--muted);font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:calc(100% - 52px)}
.dwrap input:not(.has):not(:focus){color:transparent}
.dwrap input.has+.dph,.dwrap input:focus+.dph{display:none}
.uwrap{position:relative;display:block}
.uwrap input{padding-right:34px}
.uwrap .u{position:absolute;right:12px;top:50%;transform:translateY(-50%);color:var(--muted);font-size:13px;pointer-events:none}
.catseg{display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:4px}
.catseg button{height:40px;border:1px solid var(--line);border-radius:8px;background:var(--sheet);color:var(--ink);font-size:13px;display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer}
.catseg button[aria-pressed="true"]{border-color:var(--em);box-shadow:inset 0 0 0 1px var(--em);font-weight:700}
.catseg .cimg,.drawer-h .cimg{width:22px;height:22px;object-fit:contain}
.drawer-h h2:has(.cimg){display:flex;align-items:center;gap:8px}
.drawer-h h2 .cimg{width:28px;height:28px;display:block}
.pk-note{font-size:12px;color:var(--muted);margin:-2px 0 2px}
.oce-r.sm .dwrap{flex:1;min-width:120px}
.oce-r.sm .dwrap .dph{font-size:12px;left:10px}


.pctl{display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-top:1px solid var(--line)}
.seg4.sm button{height:44px;font-size:12px}.seg4.sm button .e{font-size:16px}
.seg2.sm button{height:34px;font-size:13px}
.pctl .dwrap input{height:36px;width:100%}
.psec .prow{grid-template-columns:auto 72px minmax(0,1fr) 52px 64px}
.prow .pprice{height:30px}
.prow input.pname,.prow input.pq{height:30px;color:var(--ink)}.prow input.pq{text-align:center}
@media (max-width:420px){.psec .prow{grid-template-columns:auto minmax(0,1fr) 48px 56px;row-gap:4px}.psec .prow .pcat{grid-column:1;grid-row:1/3;align-self:stretch;min-height:44px}.psec .prow .pname{grid-column:2/5;grid-row:1}.psec .prow .pq{grid-column:3;grid-row:2}.psec .prow .pprice{grid-column:4;grid-row:2}.psec .prow input[data-pk="brand"]{grid-column:2;grid-row:2;height:30px;font-size:12px}}
/* receipt v2 (11/26): bagel mark + fold creases */
/* v7: 專業版 paste-to-split */
#inForm .fpaste{display:flex;flex-direction:column;gap:8px;padding:12px;border:1px dashed var(--line);border-radius:12px}
#inForm .fpaste textarea{width:100%;min-height:110px;resize:vertical;border:1px solid var(--line);border-radius:10px;background:var(--sheet);color:var(--ink);font:inherit;font-size:14px;line-height:1.5;padding:8px 10px;box-sizing:border-box}
#inForm .fsplit{align-self:flex-start;height:36px;display:inline-flex;align-items:center;gap:6px}
#inForm .fsplit-msg{margin:0;font-size:12px;color:var(--muted)}
/* receipt v3: tape + barcode */
/* v4: narrower receipt + cute file-away */
.printer{width:min(276px,calc(100vw - 32px))!important;margin-left:calc(min(276px,100vw - 32px) / -2)!important}
.printer .paper{padding-left:16px;padding-right:16px;font-size:13px}
.printer{max-height:calc(100vh - max(48px,8vh) - 12px);max-height:calc(100dvh - max(48px,8vh) - 12px);overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:none;padding-bottom:12px}
.printer::-webkit-scrollbar{display:none}
.printer>*{flex-shrink:0}
.printer .printer-slot{position:sticky;top:0;flex:none;z-index:3}
@media (max-height:700px){.printer{top:12px!important;max-height:calc(100dvh - 24px)}}
.printer .paper .rbrand{font-size:23px}.printer .paper .rbrand .rc-bagel{width:28px;height:28px}
.printer .paper .rc-tape{width:150px;margin-left:-75px}
.printer .paper .rc-tape svg{width:22px;height:22px}
.printer .paper .rc-bars svg{width:160px;height:34px}
.printer .btn.rc-pop{opacity:1!important;animation:rcPop .42s cubic-bezier(.3,1.6,.5,1) both!important}
@keyframes rcPop{0%{transform:scale(1)}30%{transform:scale(.86,.8)}62%{transform:scale(1.12,1.08)}100%{transform:scale(1)}}
.rc-spark{position:fixed;z-index:200;pointer-events:none;font-size:18px;line-height:1;font-family:"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif;animation:rcSpark .65s cubic-bezier(.2,.8,.3,1) forwards}
@keyframes rcSpark{0%{transform:translate(-50%,-50%) scale(.3);opacity:1}70%{opacity:1}100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(1.15) rotate(var(--r));opacity:0}}
.st-ico.rc-land,[data-mtab].rc-land{animation:rcLand .7s cubic-bezier(.3,1.7,.5,1)}
@keyframes rcLand{0%{transform:scale(1)}35%{transform:scale(1.4) rotate(-10deg)}65%{transform:scale(.92) rotate(4deg)}100%{transform:scale(1)}}
.col.rc-glow{box-shadow:0 0 0 3px #a7a9f7;transition:box-shadow .3s}
.rc-plus{position:fixed;z-index:200;pointer-events:none;transform:translate(-50%,-100%);font-size:13px;font-weight:800;color:#7a3fc4;background:#fff;border:1px solid #a7a9f7;border-radius:999px;height:24px;display:flex;align-items:center;padding:0 10px;font-family:inherit;animation:rcPlus 1s ease-out forwards}
@keyframes rcPlus{0%{opacity:0;transform:translate(-50%,-60%) scale(.6)}20%{opacity:1;transform:translate(-50%,-120%) scale(1.05)}100%{opacity:0;transform:translate(-50%,-230%) scale(1)}}
@media (prefers-reduced-motion:reduce){.rc-spark,.rc-plus{display:none}.printer .btn.rc-pop,.st-ico.rc-land,[data-mtab].rc-land{animation:none!important}}

.printer .paper{padding-top:52px}
.paper .rc-tape{position:absolute;left:50%;top:6px;width:190px;height:34px;margin-left:-95px;transform:rotate(-2deg);background:rgba(226,219,201,.9);display:flex;align-items:center;justify-content:space-around;padding:0 8px;z-index:1;
  -webkit-mask:linear-gradient(90deg,#000 0 0) content-box,conic-gradient(from -45deg at left,#0000 90deg,#000 0) left/6px 6px repeat-y,conic-gradient(from 135deg at right,#0000 90deg,#000 0) right/6px 6px repeat-y;
  mask:linear-gradient(90deg,#000 0 0) padding-box,conic-gradient(from -45deg at left,#0000 90deg,#000 0) left/6px 6px repeat-y,conic-gradient(from 135deg at right,#0000 90deg,#000 0) right/6px 6px repeat-y;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.paper .rc-tape svg{width:28px;height:28px;fill:none;stroke:rgba(40,34,28,.75);stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round}
.paper .rc-bars{display:flex;flex-direction:column;align-items:center;gap:2px;margin:10px 0 4px}
.paper .rc-bars svg{width:190px;height:38px;fill:#111}
.paper .rc-bars span{font-size:11px;color:#555;line-height:14px}

.paper .rbrand{display:flex;align-items:center;justify-content:center;gap:8px}
.paper .rc-bagel{width:32px;height:32px;flex:none;fill:none;stroke:#111;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.printer .paper{position:relative;background:#fff}
.printer .paper::after{content:"";position:absolute;inset:0;background:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27400%27 height=%27900%27 viewBox=%270 0 400 900%27 preserveAspectRatio=%27none%27%3E%3Cdefs%3E%3Cfilter id=%27f%27 x=%270%27 y=%270%27 width=%27100%25%27 height=%27100%25%27 color-interpolation-filters=%27sRGB%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.006 0.011%27 numOctaves=%274%27 seed=%2723%27 result=%27n%27/%3E%3CfeDiffuseLighting in=%27n%27 surfaceScale=%272.4%27 lighting-color=%27%23fff%27 result=%27l%27%3E%3CfeDistantLight azimuth=%27230%27 elevation=%2764%27/%3E%3C/feDiffuseLighting%3E%3CfeComponentTransfer%3E%3CfeFuncR type=%27linear%27 slope=%270.36%27 intercept=%270.655%27/%3E%3CfeFuncG type=%27linear%27 slope=%270.36%27 intercept=%270.65%27/%3E%3CfeFuncB type=%27linear%27 slope=%270.36%27 intercept=%270.64%27/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3ClinearGradient id=%27g%27 x1=%270%27 y1=%270%27 x2=%270%27 y2=%271%27%3E%3Cstop offset=%270%27 stop-color=%27%23000%27 stop-opacity=%270%27/%3E%3Cstop offset=%27.42%27 stop-color=%27%23000%27 stop-opacity=%27.025%27/%3E%3Cstop offset=%27.5%27 stop-color=%27%23000%27 stop-opacity=%27.06%27/%3E%3Cstop offset=%27.53%27 stop-color=%27%23000%27 stop-opacity=%27.01%27/%3E%3Cstop offset=%271%27 stop-color=%27%23000%27 stop-opacity=%270%27/%3E%3C/linearGradient%3E%3ClinearGradient id=%27h%27 x1=%270%27 y1=%270%27 x2=%271%27 y2=%270%27%3E%3Cstop offset=%270%27 stop-color=%27%23fff%27 stop-opacity=%27.55%27/%3E%3Cstop offset=%27.35%27 stop-color=%27%23fff%27 stop-opacity=%271%27/%3E%3Cstop offset=%27.7%27 stop-color=%27%23fff%27 stop-opacity=%27.7%27/%3E%3Cstop offset=%271%27 stop-color=%27%23fff%27 stop-opacity=%27.95%27/%3E%3C/linearGradient%3E%3Cmask id=%27m%27%3E%3Crect width=%27400%27 height=%27900%27 fill=%27url%28%23h%29%27/%3E%3C/mask%3E%3ClinearGradient id=%27d%27 x1=%270%27 y1=%270%27 x2=%271%27 y2=%270%27%3E%3Cstop offset=%270%27 stop-color=%27%23000%27 stop-opacity=%270%27/%3E%3Cstop offset=%27.5%27 stop-color=%27%23000%27 stop-opacity=%27.06%27/%3E%3Cstop offset=%271%27 stop-color=%27%23000%27 stop-opacity=%270%27/%3E%3C/linearGradient%3E%3ClinearGradient id=%27v%27 x1=%270%27 y1=%270%27 x2=%271%27 y2=%270%27%3E%3Cstop offset=%270%27 stop-color=%27%23000%27 stop-opacity=%270%27/%3E%3Cstop offset=%27.45%27 stop-color=%27%23000%27 stop-opacity=%27.012%27/%3E%3Cstop offset=%27.5%27 stop-color=%27%23000%27 stop-opacity=%27.03%27/%3E%3Cstop offset=%27.54%27 stop-color=%27%23000%27 stop-opacity=%27.004%27/%3E%3Cstop offset=%271%27 stop-color=%27%23000%27 stop-opacity=%270%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=%27400%27 height=%27900%27 filter=%27url%28%23f%29%27/%3E%3Cg mask=%27url%28%23m%29%27%3E%3Crect x=%27-30%27 y=%27306%27 width=%27460%27 height=%2736%27 fill=%27url%28%23g%29%27 transform=%27rotate%28-0.9 200 324%29%27/%3E%3Crect x=%27-30%27 y=%27602%27 width=%27460%27 height=%2740%27 fill=%27url%28%23g%29%27 transform=%27rotate%280.7 200 622%29%27/%3E%3Crect x=%27183%27 y=%27-20%27 width=%2734%27 height=%27940%27 fill=%27url%28%23v%29%27 transform=%27rotate%280.4 200 450%29%27/%3E%3C/g%3E%3Crect x=%27250%27 y=%27-40%27 width=%2716%27 height=%27300%27 fill=%27url%28%23d%29%27 transform=%27rotate%2838 258 110%29%27/%3E%3C/svg%3E") center/100% 100% no-repeat;mix-blend-mode:multiply;pointer-events:none}
.printer .paper-clip{filter:drop-shadow(0 6px 10px rgba(0,0,0,.18))}

.prow{grid-template-columns:auto 84px minmax(0,1fr) auto}
.prow .pcat{height:30px;display:flex;align-items:center;gap:4px;padding:0 8px 0 4px;border:1px solid var(--line);border-radius:6px;background:var(--sheet);color:var(--ink);font-size:12px;cursor:pointer;white-space:nowrap}
.prow .pcat .cimg{width:22px;height:22px;object-fit:contain}
.paste-ta::placeholder{color:var(--muted)}
"""

def apply(s):
    # --- 已抵達 → 待取貨 (sheet still stores 已抵達; the backend maps both) ---
    s = s.replace('已抵達', '待取貨')
    s = rep('/等取貨|待取貨|待取/', '/等取貨|待取貨|已抵達|待取|面交/', s)
    s = rep("{id:'shipping',label:'待取貨',emoji:'📦',ic:'i-truck',btn:'取件',bulk:'全部取件',to:'fridge',empty:'沒有等取件的'}",
            "{id:'shipping',label:'待取貨',emoji:'📦',ic:'i-truck',btn:'取件',bulk:'全部取件',to:'fridge',empty:'沒有等你取的貝果'}", s)

    # --- pickup options depend on how it was bought ---
    s = rep("var PICKUP={'超商':'🏪','面交':'🤝','宅配':'🏠'};",
            "var PICKUP={'超商':'🏪','寄貨便':'🏪','面交':'🤝','宅配':'🏠'};\n"
            "function pickOpts(src){return src==='resale'?['寄貨便','面交']:src==='group'?['寄貨便','面交','宅配']:['超商','宅配','面交']}\n"
            "function fixPick(o){var p=pickOpts(o.source);if(p.indexOf(o.pickup)<0)o.pickup=p[0]}", s)

    # --- intake slip: header icon, pickup buttons before the stage, 面交 forces 待取貨, hinted date box ---
    s = rep("<h2><span class=\"e\" aria-hidden=\"true\">🥯</span> 進貨單 · 專業版</h2>",
            "<h2><span class=\"e\" aria-hidden=\"true\">'+catIco(CATS[0])+'</span> 進貨單 · 專業版</h2>", s)
    old_mid = s[s.index("  h+='<span class=\"flabel\">現在在哪一站</span>"):s.index("  if(form.status==='fridge')h+='<label><span class=\"flabel\">放哪個家</span>")]
    new_mid = (
        "  fixPick(form);var meet=form.pickup==='面交';if(meet&&form.status==='making')form.status='shipping';\n"
        "  h+='<span class=\"flabel\">取貨方式</span><div class=\"seg2 pk\" role=\"group\" aria-label=\"取貨方式\">'+pickOpts(form.source).map(function(k){return '<button type=\"button\" data-pkup=\"'+k+'\" aria-pressed=\"'+(form.pickup===k)+'\"><span class=\"e\" aria-hidden=\"true\">'+PICKUP[k]+'</span> '+k+'</button>'}).join('')+'</div>';\n"
        "  if(meet)h+='<p class=\"pk-note\">面交不用等出貨，直接放進「待取貨」</p>';\n"
        "  h+='<span class=\"flabel\">現在在哪一站</span><div class=\"seg4\" role=\"group\" aria-label=\"階段\">'+STAGES.map(function(st){var off=meet&&st.id==='making';return '<button type=\"button\" data-st=\"'+st.id+'\" aria-pressed=\"'+(form.status===st.id)+'\"'+(off?' disabled':'')+'><span class=\"e\" aria-hidden=\"true\">'+stIcon(st)+'</span>'+st.label+(off?'<span class=\"sub\">面交不用</span>':'')+'</button>'}).join('')+'</div>';\n"
        "  if(form.status==='making')h+='<label><span class=\"flabel\">出貨日</span>'+dateBox('data-f2=\"date\"',form.date,'店家說哪天寄出')+'</label>';\n"
        "  if(form.status==='shipping'&&meet)h+='<label><span class=\"flabel\">面交日期</span>'+dateBox('data-f2=\"date\"',form.date,'約好哪天面交')+'</label>';\n"
    )
    s = s.replace(old_mid, new_mid, 1)
    s = rep("function formHTML(){",
            "function dateBox(attr,v,ph){return '<span class=\"dwrap\"><input type=\"date\" '+attr+' value=\"'+(v||'')+'\"'+(v?' class=\"has\"':'')+' aria-label=\"'+ph+'\"><span class=\"dph\">'+ph+'</span></span>'}\n"
            "document.addEventListener('input',function(e){var t=e.target;if(t.type==='date'&&t.parentNode&&t.parentNode.classList.contains('dwrap'))t.classList.toggle('has',!!t.value)},true);\n"
            "function formHTML(){", s)
    # stage click can't pick 製作中 while 面交; source change re-checks pickup
    s = rep("  if(t=e.target.closest('[data-st]')){form.status=t.dataset.st;render();return}",
            "  if(t=e.target.closest('[data-pkup]')){form.pickup=t.dataset.pkup;render();return}\n"
            "  if(t=e.target.closest('[data-st]')){if(t.disabled)return;form.status=t.dataset.st;render();return}", s)
    # rows: hints inside each box, unit inside 數量, picture buttons for 分類
    s = rep("data-rk=\"brand\" list=\"brandList\" placeholder=\"品牌\"", "data-rk=\"brand\" list=\"brandList\" placeholder=\"品牌，例如：派不賴\"", s)
    s = rep("data-rk=\"name\" placeholder=\"品名\"", "data-rk=\"name\" placeholder=\"品名，例如：伯爵藍莓乳酪\"", s)
    s = rep("'<label><span class=\"flabel\">數量</span><input type=\"number\" step=\"0.5\" min=\"0.5\" data-r=\"'+i+'\" data-rk=\"qty\" value=\"'+r.qty+'\"></label>'",
            "'<label><span class=\"flabel\">數量</span><span class=\"uwrap\"><input type=\"number\" step=\"0.5\" min=\"0.5\" data-r=\"'+i+'\" data-rk=\"qty\" value=\"'+r.qty+'\" placeholder=\"'+(r.cat==='slice'?'幾'+(r.unit||'顆'):'幾顆，半顆填 0.5')+'\">'+(r.cat==='slice'?'<button type=\"button\" class=\"u ub\" data-runit=\"'+i+'\" title=\"換單位\">'+(r.unit||'顆')+' ⇄</button>':'<span class=\"u\">'+cat(r.cat).unit+'</span>')+'</span></label>'", s)
    s = rep("placeholder=\"每顆 NT$\"", "placeholder=\"一顆多少錢\"", s)
    s = rep("'<label class=\"full\"><span class=\"flabel\">分類</span><select data-r=\"'+i+'\" data-rk=\"cat\">'+CATS.map(function(c){return '<option value=\"'+c.id+'\"'+(c.id===r.cat?' selected':'')+'>'+c.emoji+' '+esc(c.label)+'</option>'}).join('')+'</select></label>'",
            "'<div class=\"full\"><span class=\"flabel\">分類</span><div class=\"catseg\" role=\"group\" aria-label=\"分類\">'+CATS.map(function(c){return '<button type=\"button\" data-rcat=\"'+i+':'+c.id+'\" aria-pressed=\"'+(c.id===r.cat)+'\"><span class=\"e\" aria-hidden=\"true\">'+catIco(c)+'</span>'+esc(c.label)+'</button>'}).join('')+'</div></div>'", s)
    s = rep("  if(t=e.target.closest('[data-pkup]')){",
            "  if(t=e.target.closest('[data-rcat]')){var rc=t.dataset.rcat.split(':');form.rows[+rc[0]].cat=rc[1];render();return}\n"
            "  if(t=e.target.closest('[data-pkup]')){", s)
    s = rep("data-f2=\"fee\" value=\"'+(form.fee||'')+'\" placeholder=\"NT$ 0\"", "data-f2=\"fee\" value=\"'+(form.fee||'')+'\" placeholder=\"運費多少，沒有就空著\"", s)
    # submit: 面交 keeps its date and lands in 待取貨
    s = rep("date:form.status==='making'?form.date:null,pickup:form.pickup",
            "date:form.status==='making'||(form.status==='shipping'&&form.pickup==='面交')?(form.date||null):null,pickup:form.pickup", s)

    # --- order card: meta line + edit row ---
    s = rep(":'<span class=\"oc-meta go\">'+(PICKUP[o.pickup]||'')+' '+esc(o.pickup||'')+'取件</span>';",
            ":o.pickup==='面交'?'<span class=\"oc-meta go\">🤝 '+(o.date?md(parseD(o.date))+' 面交':'面交日未填')+'</span>':'<span class=\"oc-meta go\">'+(PICKUP[o.pickup]||'')+' '+esc(o.pickup||'')+'取件</span>';", s)
    s = rep("'<div class=\"oce-r sm\"><span class=\"e\" aria-hidden=\"true\">📅</span><input type=\"date\" data-oid=\"'+id+'\" data-ok=\"date\" value=\"'+(o.date||'')+'\" aria-label=\"出貨日\"><span class=\"lb\">出貨 ·</span><span class=\"lb\">取件</span>'+sel('pickup',Object.keys(PICKUP).map(function(k){return [k,k]}),o.pickup,'取件方式')+'</div>'",
            "'<div class=\"oce-r sm\"><span class=\"lb\">取件</span>'+sel('pickup',pickOpts(o.source).map(function(k){return [k,PICKUP[k]+' '+k]}),o.pickup,'取件方式')+'<span class=\"lb\">'+(o.pickup==='面交'?'面交日':'出貨日')+'</span>'+dateBox('data-oid=\"'+id+'\" data-ok=\"date\"',o.date,o.pickup==='面交'?'面交日期':'出貨日')+'</div>'", s)
    s = rep("  if(t.dataset.ok){var o=ORDERS[t.dataset.oid];if(o){snap('修改訂單');o[t.dataset.ok]=t.value||(t.dataset.ok==='date'?null:'');render()}return}",
            "  if(t.dataset.ok){var o=ORDERS[t.dataset.oid];if(o){snap('修改訂單');o[t.dataset.ok]=t.value||(t.dataset.ok==='date'?null:'');if(t.dataset.ok==='source')fixPick(o);"
            "if(o.pickup==='面交'){var mv=items.filter(function(x){return x.order===o.id&&x.status==='making'});if(mv.length){mv.forEach(function(x){moveTo(x,'shipping');place(x,null)});o.arrived=true;o.arrivedOn=isoD(TODAY);toast('🤝 面交 → 待取貨',true)}}render()}return}", s)


    # --- 簡易版 (paste): a 面交／寄貨便／date line anywhere in the block applies to the whole block ---
    s = rep("      var sec={label:l,status:'making',home:null,date:null,rows:[]};",
            "      if(cur&&cur.rows.length&&cur.untitled){cur.untitled=false;cur.label=l;applyTitle(cur,l);return}\n"
            "      if(cur&&!cur.rows.length&&!cur.untitled){cur.label+=' '+l;applyTitle(cur,l);return}\n"
            "      var sec={label:l,status:'making',home:null,date:null,rows:[]};applyTitle(sec,l);cur=sec;secs.push(sec);return;\n"
            "      var _old={label:l,status:'making',home:null,date:null,rows:[]};", s)
    s = rep("    if(!cur){cur={label:'沒有標題',status:'fridge',home:here,date:null,rows:[]};secs.push(cur)}",
            "    if(!cur){cur={label:'沒有標題',status:'making',home:null,date:null,rows:[],untitled:true};secs.push(cur)}", s)
    s = rep("function parseList(txt){",
            "function applyTitle(sec,l){\n"
            "  if(/台北/.test(l)){sec.status='fridge';sec.home='台北'}\n"
            "  else if(/高雄/.test(l)){sec.status='fridge';sec.home='高雄'}\n"
            "  else if(/冰箱|冷凍|已取/.test(l)){sec.status='fridge';sec.home=here}\n"
            "  else if(/面交/.test(l)){sec.status='shipping';sec.arrived=true;sec.pickup='面交'}\n"
            "  else if(/等取貨|待取貨|已抵達|待取|到店/.test(l)){sec.status='shipping';sec.arrived=true}\n"
            "  else if(/出貨|寄出|運送|配送/.test(l)){sec.status='making'}\n"
            "  if(/寄貨便|交貨便/.test(l))sec.pickup='寄貨便';else if(/宅配/.test(l))sec.pickup='宅配';else if(/超商|7-?11|全家/.test(l)&&!sec.pickup)sec.pickup='超商';\n"
            "  var m=l.match(/(\\d{1,2})\\s*\\/\\s*(\\d{1,2})/);\n"
            "  if(m&&sec.status!=='fridge'){var y=TODAY.getFullYear(),mo=+m[1];if(mo<TODAY.getMonth()+1-5)y++;sec.date=y+'-'+pad(mo)+'-'+pad(+m[2])}\n"
            "  if(sec.status!=='fridge')sec.home=null;\n"
            "}\n"
            "function parseList(txt){", s)
    s = rep("+(sec.date?' · '+md(parseD(sec.date))+' 出貨':'')",
            "+(sec.date?' · '+md(parseD(sec.date))+(sec.pickup==='面交'?' 面交':' 出貨'):'')+(sec.pickup&&sec.pickup!=='面交'?' · '+sec.pickup:'')", s)
    s = rep("'<span class=\"note\" style=\"margin-left:auto;font-weight:400\">'+esc(sec.label)+'</span>",
            "'<span class=\"note\" style=\"margin-left:auto;font-weight:400\">'+(sec.untitled?'沒寫在哪一站，先放製作中':'讀到：'+esc(sec.label))+'</span>", s)
    s = rep("date:sec.date,pickup:'超商',plan:'台北'", "date:sec.date,pickup:sec.pickup||pickOpts(pasteSrc.source)[0],plan:'台北'", s)
    s = rep("標題行寫「台北｜已進冰箱冷凍」「等取貨」「12/2出貨」，品項行寫「* 品牌-品名*0.5」。",
            "品項一行一個，用 * 開頭：「* 品牌-品名*0.5」；另寫一行說在哪一站：「12/1面交」「12/2出貨 寄貨便」「待取貨」「台北冷凍」，寫在品項前面或後面都可以。", s)
    s = rep("'<textarea class=\"paste-ta\" data-paste aria-label=\"清單\">'",
            "'<textarea class=\"paste-ta\" data-paste aria-label=\"清單\" placeholder=\"例如：\\n* 瓜瓜-桂花乳酪*1\\n* 瓜瓜-伯爵藍莓*0.5\\n12/1面交\">'", s)
    # row category: picture button (tap to switch) instead of an emoji dropdown
    s = rep("'<div class=\"prow\"><select data-pr=\"'+si+':'+ri+'\" data-pk=\"cat\" aria-label=\"分類\">'+CATS.map(function(c){return '<option value=\"'+c.id+'\"'+(c.id===r.cat?' selected':'')+'>'+c.emoji+'</option>'}).join('')+'</select>'",
            "'<div class=\"prow\"><button type=\"button\" class=\"pcat\" data-pcat=\"'+si+':'+ri+'\" title=\"點一下換分類\" aria-label=\"分類：'+esc(cat(r.cat).label)+'，點一下換\">'+catIco(cat(r.cat))+'<span>'+esc(cat(r.cat).label)+'</span></button>'", s)
    s = rep("data-pk=\"brand\" value=\"'+esc(r.brand)+'\" aria-label=\"品牌\"", "data-pk=\"brand\" value=\"'+esc(r.brand)+'\" placeholder=\"品牌\" aria-label=\"品牌\"", s)
    s = rep("  if(t=e.target.closest('[data-rcat]')){",
            "  if(t=e.target.closest('[data-pcat]')){var pq=t.dataset.pcat.split(':'),pr=parsed[+pq[0]].rows[+pq[1]],ci=0;CATS.forEach(function(c,k){if(c.id===pr.cat)ci=k});pr.cat=CATS[(ci+1)%CATS.length].id;pr.guess=false;render();return}\n"
            "  if(t=e.target.closest('[data-rcat]')){", s)
    # ✎ edit drawer: same picture buttons for 分類
    s = rep("h+='<label><span class=\"flabel\">分類</span><select data-ef=\"cat\">'+CATS.map(function(x){return '<option value=\"'+x.id+'\"'+(x.id===it.cat?' selected':'')+'>'+x.emoji+' '+esc(x.label)+'</option>'}).join('')+'</select></label>';",
            "h+='<div><span class=\"flabel\">分類</span><div class=\"catseg\" role=\"group\" aria-label=\"分類\">'+CATS.map(function(x){return '<button type=\"button\" data-efcat=\"'+x.id+'\" aria-pressed=\"'+(x.id===it.cat)+'\"><span class=\"e\" aria-hidden=\"true\">'+catIco(x)+'</span>'+esc(x.label)+'</button>'}).join('')+'</div></div>';", s)
    s = rep("  if(t=e.target.closest('[data-pcat]')){",
            "  if(t=e.target.closest('[data-efcat]')){var ei=byId(editId);if(ei){snap('編輯 '+ei.name);ei.cat=t.dataset.efcat;ei.guess=false;render()}return}\n"
            "  if(t=e.target.closest('[data-pcat]')){", s)

    # dashes of any kind split brand–name; receipt/toast follows the stage the list went to
    s = rep("bm=s.match(/^([^\\-－:：]{1,12}?)\\s*[\\-－:：]\\s*(.+)$/)", "bm=s.match(/^([^\\-－–—:：]{1,12}?)\\s*[\\-－–—:：]\\s*(.+)$/)", s)
    s = rep("var n=0;\n  parsed.forEach(function(sec){", "var n=0,pst='making';\n  parsed.forEach(function(sec){if(sec.status!=='fridge')pst=sec.status;", s)
    s = rep("printReceipt(printed,null,'making')", "printReceipt(printed,null,pst)", s)

    # --- receipt (11/26): line-art bagel in receipt ink before the shop name + fold creases, on screen and in the PNG ---
    s = s.replace("<div class=\"rbrand\">Wen\\'s Bagel</div>", "<div class=\"rbrand\">'+RC_BAGEL_SVG+'Wen\\'s Bagel</div>")
    s = rep("function rcptPNG(head,R,foot){",
            "var RC_BAGEL_D='M2 11a10 6.2 0 1 0 20 0a10 6.2 0 1 0 -20 0M2 11v2.4c0 3.5 4.5 6.3 10 6.3s10-2.8 10-6.3V11M8.4 10.8a3.6 1.8 0 1 0 7.2 0a3.6 1.8 0 1 0 -7.2 0M5 8.4c1.5-1.4 3.6-2.2 5.8-2.4M6.4 11.6l.8.4M17 11.3l.8-.5M14.6 6.9l.9.2';\n"
            "var RC_BAGEL_SVG='<svg class=\"rc-bagel\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"'+RC_BAGEL_D+'\"/></svg>';\n"
            "var RC_TEX=new Image();RC_TEX.src=\"data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27400%27 height=%27900%27 viewBox=%270 0 400 900%27 preserveAspectRatio=%27none%27%3E%3Cdefs%3E%3Cfilter id=%27f%27 x=%270%27 y=%270%27 width=%27100%25%27 height=%27100%25%27 color-interpolation-filters=%27sRGB%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.006 0.011%27 numOctaves=%274%27 seed=%2723%27 result=%27n%27/%3E%3CfeDiffuseLighting in=%27n%27 surfaceScale=%272.4%27 lighting-color=%27%23fff%27 result=%27l%27%3E%3CfeDistantLight azimuth=%27230%27 elevation=%2764%27/%3E%3C/feDiffuseLighting%3E%3CfeComponentTransfer%3E%3CfeFuncR type=%27linear%27 slope=%270.36%27 intercept=%270.655%27/%3E%3CfeFuncG type=%27linear%27 slope=%270.36%27 intercept=%270.65%27/%3E%3CfeFuncB type=%27linear%27 slope=%270.36%27 intercept=%270.64%27/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3ClinearGradient id=%27g%27 x1=%270%27 y1=%270%27 x2=%270%27 y2=%271%27%3E%3Cstop offset=%270%27 stop-color=%27%23000%27 stop-opacity=%270%27/%3E%3Cstop offset=%27.42%27 stop-color=%27%23000%27 stop-opacity=%27.025%27/%3E%3Cstop offset=%27.5%27 stop-color=%27%23000%27 stop-opacity=%27.06%27/%3E%3Cstop offset=%27.53%27 stop-color=%27%23000%27 stop-opacity=%27.01%27/%3E%3Cstop offset=%271%27 stop-color=%27%23000%27 stop-opacity=%270%27/%3E%3C/linearGradient%3E%3ClinearGradient id=%27h%27 x1=%270%27 y1=%270%27 x2=%271%27 y2=%270%27%3E%3Cstop offset=%270%27 stop-color=%27%23fff%27 stop-opacity=%27.55%27/%3E%3Cstop offset=%27.35%27 stop-color=%27%23fff%27 stop-opacity=%271%27/%3E%3Cstop offset=%27.7%27 stop-color=%27%23fff%27 stop-opacity=%27.7%27/%3E%3Cstop offset=%271%27 stop-color=%27%23fff%27 stop-opacity=%27.95%27/%3E%3C/linearGradient%3E%3Cmask id=%27m%27%3E%3Crect width=%27400%27 height=%27900%27 fill=%27url%28%23h%29%27/%3E%3C/mask%3E%3ClinearGradient id=%27d%27 x1=%270%27 y1=%270%27 x2=%271%27 y2=%270%27%3E%3Cstop offset=%270%27 stop-color=%27%23000%27 stop-opacity=%270%27/%3E%3Cstop offset=%27.5%27 stop-color=%27%23000%27 stop-opacity=%27.06%27/%3E%3Cstop offset=%271%27 stop-color=%27%23000%27 stop-opacity=%270%27/%3E%3C/linearGradient%3E%3ClinearGradient id=%27v%27 x1=%270%27 y1=%270%27 x2=%271%27 y2=%270%27%3E%3Cstop offset=%270%27 stop-color=%27%23000%27 stop-opacity=%270%27/%3E%3Cstop offset=%27.45%27 stop-color=%27%23000%27 stop-opacity=%27.012%27/%3E%3Cstop offset=%27.5%27 stop-color=%27%23000%27 stop-opacity=%27.03%27/%3E%3Cstop offset=%27.54%27 stop-color=%27%23000%27 stop-opacity=%27.004%27/%3E%3Cstop offset=%271%27 stop-color=%27%23000%27 stop-opacity=%270%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=%27400%27 height=%27900%27 filter=%27url%28%23f%29%27/%3E%3Cg mask=%27url%28%23m%29%27%3E%3Crect x=%27-30%27 y=%27306%27 width=%27460%27 height=%2736%27 fill=%27url%28%23g%29%27 transform=%27rotate%28-0.9 200 324%29%27/%3E%3Crect x=%27-30%27 y=%27602%27 width=%27460%27 height=%2740%27 fill=%27url%28%23g%29%27 transform=%27rotate%280.7 200 622%29%27/%3E%3Crect x=%27183%27 y=%27-20%27 width=%2734%27 height=%27940%27 fill=%27url%28%23v%29%27 transform=%27rotate%280.4 200 450%29%27/%3E%3C/g%3E%3Crect x=%27250%27 y=%27-40%27 width=%2716%27 height=%27300%27 fill=%27url%28%23d%29%27 transform=%27rotate%2838 258 110%29%27/%3E%3C/svg%3E\";\n"
            "function rcCrease(cv){if(!RC_TEX.complete||!RC_TEX.naturalWidth)return cv;var x=cv.getContext('2d');x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='multiply';x.drawImage(RC_TEX,0,0,cv.width,cv.height);x.globalCompositeOperation='destination-out';var z=cv.width/26,hz=z*.55;x.beginPath();for(var i=0;i<26;i++){x.moveTo(i*z,0);x.lineTo(i*z+z/2,hz);x.lineTo(i*z+z,0);x.moveTo(i*z,cv.height);x.lineTo(i*z+z/2,cv.height-hz);x.lineTo(i*z+z,cv.height)}x.fill();x.restore();return cv}\n"
            "function rcptPNG(head,R,foot){", s)
    s = rep('x.fillText("Wen\'s Bagel",W/2,y);',
            'var _tw=x.measureText("Wen\'s Bagel").width,_l=W/2-(_tw+40)/2;x.save();x.translate(_l,y-27);x.scale(32/24,32/24);x.lineWidth=1.6;x.lineCap="round";x.lineJoin="round";x.strokeStyle="#111";x.stroke(new Path2D(RC_BAGEL_D));x.restore();x.textAlign="left";x.fillText("Wen\'s Bagel",_l+40,y);x.textAlign="center";', s)
    s = rep("out.getContext('2d').drawImage(c,0,0);return out}", "out.getContext('2d').drawImage(c,0,0);var pc=rcCrease(out),TP=20*s,fin=document.createElement('canvas');fin.width=pc.width;fin.height=pc.height+TP;var g2=fin.getContext('2d');g2.drawImage(pc,0,TP);g2.scale(s,s);rcTapePNG(g2,W,TP/s+4);return fin}", s)

    # --- 11/26 b: receipt drops the "放台北 放得下" line ---
    s = rep("      (f?'<hr>'+ln('放'+homeOf(o),f.k==='ok'?'放得下':f.k==='rush'?'要加速':'放不下'):''):", "      '':", s)
    # --- 簡易版 = 專業版 main info: per-list stage / pickup / date / home, unit price per row, 運費, priced receipt ---
    s = rep("var s=l.replace(/^[\\*\\-•・·]\\s*/,''),q=1,unit='';",
            "var s=l.replace(/^[\\*\\-•・·]\\s*/,''),q=1,unit='',price='';var pm=s.match(/\\s*(?:[@＠$＄]|NT\\$?)\\s*(\\d+)\\s*元?\\s*$/)||s.match(/\\s+(\\d+)\\s*元\\s*$/);if(pm){price=pm[1];s=s.slice(0,pm.index).trim()}", s)
    s = rep("cur.rows.push({brand:brand||'未填',name:name,qty:q,cat:g.cat,guess:g.guess});",
            "cur.rows.push({brand:brand||'未填',name:name,qty:q,cat:g.cat,guess:g.guess,price:price});", s)
    s = rep("      sec.rows.forEach(function(r,ri){tot++;", "      h+=psecCtl(sec,si);\n      sec.rows.forEach(function(r,ri){tot++;", s)
    s = rep("<span class=\"pq\">×'+(r.qty===.5?'半':fmt(r.qty))+'</span></div>'});",
            "<span class=\"pq\">×'+(r.qty===.5?'半':fmt(r.qty))+'</span><input class=\"pprice\" type=\"number\" min=\"0\" inputmode=\"numeric\" data-pr=\"'+si+':'+ri+'\" data-pk=\"price\" value=\"'+esc(r.price||'')+'\" placeholder=\"單價\" aria-label=\"'+esc(r.name)+' 單價\"></div>'});", s)
    # 12/16: name + qty editable in the preview (she could not fix a wrong read); drop the "?" guess mark
    s = rep("'<span class=\"pname\">'+esc(r.name)+(r.guess?' <span class=\"guess\">?</span>':'')+'</span><span class=\"pq\">×'+(r.qty===.5?'半':fmt(r.qty))+'</span>",
            "'<input class=\"pname\" data-pr=\"'+si+':'+ri+'\" data-pk=\"name\" value=\"'+esc(r.name)+'\" placeholder=\"品名\" aria-label=\"品名\"><input class=\"pq\" type=\"number\" min=\"0\" step=\"0.5\" inputmode=\"decimal\" data-pr=\"'+si+':'+ri+'\" data-pk=\"qty\" value=\"'+(+r.qty||0)+'\" aria-label=\"'+esc(r.name)+' 數量\">", s)
    s = rep("    if(parsed.length)h+='<div class=\"paste-act\">",
            "    if(parsed.length)h+='<label><span class=\"flabel\">運費／其他費用（選填）</span><input type=\"number\" min=\"0\" data-pfee value=\"'+(pasteSrc.fee||'')+'\" placeholder=\"運費多少，沒有就空著\"></label><div class=\"fsum\">'+psum()+'</div>';\n"
            "    if(parsed.length)h+='<div class=\"paste-act\">", s)
    s = rep("function pasteHTML(){",
            "function psum(){var q=0,p=0;(parsed||[]).forEach(function(sec){sec.rows.forEach(function(r){q+=+r.qty||0;p+=(+r.price||0)*(+r.qty||0)})});p+=+pasteSrc.fee||0;return '<span>共 '+fmt(q)+' 顆</span><span>'+(p?money(p):'NT$ —')+'</span>'}\n"
            "function psecCtl(sec,si){var meet=sec.pickup==='面交';\n"
            "  var h='<div class=\"pctl\"><div class=\"seg4 sm\" role=\"group\" aria-label=\"現在在哪一站\">'+STAGES.map(function(st){var off=meet&&st.id==='making';return '<button type=\"button\" data-psst=\"'+si+':'+st.id+'\" aria-pressed=\"'+(sec.status===st.id)+'\"'+(off?' disabled':'')+'><span class=\"e\" aria-hidden=\"true\">'+stIcon(st)+'</span>'+st.label+'</button>'}).join('')+'</div>';\n"
            "  if(sec.status!=='fridge'){var pk=sec.pickup||pickOpts(pasteSrc.source)[0];h+='<div class=\"seg2 pk sm\" role=\"group\" aria-label=\"取貨方式\">'+pickOpts(pasteSrc.source).map(function(k){return '<button type=\"button\" data-pspk=\"'+si+':'+k+'\" aria-pressed=\"'+(pk===k)+'\"><span class=\"e\" aria-hidden=\"true\">'+PICKUP[k]+'</span> '+k+'</button>'}).join('')+'</div>'}\n"
            "  if(sec.status==='making')h+=dateBox('data-psd=\"'+si+'\"',sec.date,'出貨日：店家說哪天寄出');\n"
            "  else if(sec.status==='shipping'&&meet)h+=dateBox('data-psd=\"'+si+'\"',sec.date,'面交日期：約好哪天面交');\n"
            "  else if(sec.status==='fridge')h+='<div class=\"seg2 sm\" role=\"group\" aria-label=\"放哪個家\">'+HOMES.map(function(x){return '<button type=\"button\" data-pshome=\"'+si+':'+x+'\" aria-pressed=\"'+((sec.home||here)===x)+'\">'+x+'</button>'}).join('')+'</div>';\n"
            "  return h+'</div>'}\n"
            "function pasteHTML(){", s)
    s = rep("  if(t=e.target.closest('[data-pcat]')){",
            "  if(t=e.target.closest('[data-psst]')){if(t.disabled)return;var a1=t.dataset.psst.split(':'),s1=parsed[+a1[0]];s1.status=a1[1];s1.untitled=false;s1.arrived=a1[1]==='shipping';if(a1[1]==='fridge'){s1.home=s1.home||here}else s1.home=null;render();return}\n"
            "  if(t=e.target.closest('[data-pspk]')){var a2=t.dataset.pspk.split(':'),s2=parsed[+a2[0]];s2.pickup=a2[1];if(a2[1]==='面交'&&s2.status==='making'){s2.status='shipping';s2.arrived=true}s2.untitled=false;render();return}\n"
            "  if(t=e.target.closest('[data-pshome]')){var a3=t.dataset.pshome.split(':');parsed[+a3[0]].home=a3[1];render();return}\n"
            "  if(t=e.target.closest('[data-pcat]')){", s)
    s = rep("  if(t.hasAttribute('data-pseller')){pasteSrc.seller=t.value;return}",
            "  if(t.hasAttribute('data-pseller')){pasteSrc.seller=t.value;return}\n"
            "  if(t.hasAttribute('data-pfee')){pasteSrc.fee=t.value;var fs=t.closest('.panel').querySelector('.fsum');if(fs)fs.innerHTML=psum();return}\n"
            "  if(t.dataset.psd!=null&&parsed){parsed[+t.dataset.psd].date=t.value||null;return}", s)
    s = rep("var n=0,pst='making';", "var n=0,pst='making',po=null,feeLeft=+pasteSrc.fee||0;", s)
    s = rep("arrived:!!sec.arrived,arrivedOn:sec.arrived?isoD(TODAY):null});\n    sec.rows.forEach",
            "arrived:!!sec.arrived,arrivedOn:sec.arrived?isoD(TODAY):null,fee:0});if(o&&!po){po=o;ORDERS[o].fee=feeLeft;feeLeft=0}\n    sec.rows.forEach", s)
    s = rep("home:sec.status==='fridge'?sec.home:null,price:0})});", "home:sec.status==='fridge'?(sec.home||here):null,price:+r.price||0})});", s)
    s = rep("printReceipt(printed,null,pst);", "{pasteSrc.fee='';printReceipt(printed.map(function(r){return {brand:r.brand,name:r.name,qty:r.qty,price:+r.price||0}}),po?ORDERS[po]:null,pst)}", s)

    # --- receipt v3 (11/26): bagel washi tape on top, barcode under the thank-you, a vertical fold ---
    s = s.replace("<div class=\"paper\"><div class=\"rbrand\">'+RC_BAGEL_SVG+'", "<div class=\"paper\">'+RC_TAPE_HTML+'<div class=\"rbrand\">'+RC_BAGEL_SVG+'")
    s = s.replace("<div class=\"bye\">好好吃，下次再來 =^.^=</div><div class=\"c\">wens.desk</div>", "<div class=\"bye\">好好吃，下次再來 =^.^=</div>'+rcBarsHTML(no)+'<div class=\"c\">wens.desk</div>")
    s = rep("function rcptPNG(head,R,foot){",
            "function rcBars(seed){var h=0,str=String(seed||'0');for(var i=0;i<str.length;i++)h=(h*31+str.charCodeAt(i))>>>0;var b=[[2,1],[1,1]],k=h||7;for(var j=0;j<34;j++){k=(k*1103515245+12345)>>>0;b.push([1+(k>>>8)%3,1+(k>>>16)%2])}b.push([1,1],[2,1]);return b}\n"
            "function rcBarsHTML(no){var x=0,r='';rcBars(no).forEach(function(p){r+='<rect x=\"'+x+'\" y=\"0\" width=\"'+p[0]+'\" height=\"30\"/>';x+=p[0]+p[1]});return '<div class=\"rc-bars\"><svg viewBox=\"0 0 '+x+' 30\" preserveAspectRatio=\"none\" aria-hidden=\"true\">'+r+'</svg><span>No. '+no+'</span></div>'}\n"
            "var RC_TAPE_HTML='<span class=\"rc-tape\" aria-hidden=\"true\">'+[0,1,2,3].map(function(){return '<svg viewBox=\"0 0 24 24\"><path d=\"'+RC_BAGEL_D+'\"/></svg>'}).join('')+'</span>';\n"
            "function rcTapePNG(x,W,y0){x.save();x.translate(W/2,y0);x.rotate(-0.035);x.fillStyle='rgba(226,219,201,.9)';x.beginPath();var w=168,h=34;x.moveTo(-w/2,-h/2);for(var i=0;i<=6;i++)x.lineTo(w/2+(i%2?3:-2),-h/2+i*h/6);x.lineTo(-w/2,h/2);for(i=6;i>=0;i--)x.lineTo(-w/2+(i%2?-3:2),-h/2+i*h/6);x.closePath();x.fill();\n"
            "  x.strokeStyle='rgba(40,34,28,.75)';x.lineWidth=1.3;x.lineCap='round';x.lineJoin='round';for(var k=0;k<4;k++){x.save();x.translate(-w/2+16+k*38,-13);x.scale(26/24,26/24);x.stroke(new Path2D(RC_BAGEL_D));x.restore()}x.restore()}\n"
            "function rcBarsPNG(x,W,y,no){var B=rcBars(no),tw=0;B.forEach(function(p){tw+=p[0]+p[1]});var sc=170/tw,cx=W/2-85;x.save();x.fillStyle='#111';B.forEach(function(p){x.fillRect(cx,y,p[0]*sc,40);cx+=(p[0]+p[1])*sc});x.restore();x.font='12px ui-monospace,\"SF Mono\",Menlo,monospace';x.textAlign='center';x.fillStyle='#555';x.fillText('No. '+no,W/2,y+56);x.fillStyle='#111';return y+76}\n"
            "function rcptPNG(head,R,foot){", s)
    s = rep("foot.forEach(function(t){x.fillText(t,W/2,y);y+=lh});",
            "foot.forEach(function(t,fi){if(fi===1){var _no=(/No\\. (\\d+)/.exec(head[0])||[])[1]||'0';y=rcBarsPNG(x,W,y-8,_no)}x.fillText(t,W/2,y);y+=lh});", s)
    s = rep("var y=50,mono=", "var y=60,mono=", s)
    s = rep("c.height=(n*lh+100)*s;", "c.height=(n*lh+220)*s;", s)

    # --- v4 (11/26): narrower PNG, cute file-away ---
    s = rep("function rcptPNG(head,R,foot){var W=420,", "function rcptPNG(head,R,foot){var W=340,", s)
    s = rep("    var p=fx.querySelector('.printer'),col=document.querySelector('.st-'+st);\n    if(col&&getComputedStyle(col).display!=='none'){var a=p.getBoundingClientRect(),b=col.getBoundingClientRect();p.style.transform='translate('+(b.left+b.width/2-(a.left+a.width/2))+'px,'+(b.top-a.top)+'px) scale(.2)';p.style.opacity='0'}\n    setTimeout(function(){fxClose();mTab=st;render();pulse('ico-'+st);toast(opt.msg||'進貨單收好了',true);if(opt.after)opt.after()},520);",
            "    rcFile(this,fx.querySelector('.printer'),st,function(){fxClose();mTab=st;render();rcLand(st);toast(opt.msg||'進貨單收好了',true);if(opt.after)opt.after()});", s, 2)
    s = rep("function rcptPNG(head,R,foot){",
            "function rcVis(el){if(!el)return null;var r=el.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(el).display!=='none'&&r.bottom>0&&r.top<innerHeight?r:null}\n"
            "function rcFile(btn,p,st,done){if(btn.dataset.busy)return;btn.dataset.busy=1;btn.classList.add('rc-pop');btn.innerHTML='<span class=\"e\" aria-hidden=\"true\">🥯</span> 收好囉！';\n"
            "  var br=btn.getBoundingClientRect(),E=['🥯','✨','🧾','✨','🥯','💛','✨'];E.forEach(function(e,i){var sp=document.createElement('span');sp.className='rc-spark';sp.textContent=e;var an=-Math.PI*(.1+.8*i/(E.length-1)),r=46+Math.random()*26;sp.style.left=(br.left+br.width/2)+'px';sp.style.top=(br.top+br.height/2)+'px';sp.style.setProperty('--dx',Math.cos(an)*r*1.4+'px');sp.style.setProperty('--dy',Math.sin(an)*r+'px');sp.style.setProperty('--r',(Math.random()*80-40)+'deg');document.body.appendChild(sp);setTimeout(function(){sp.remove()},700)});\n"
            "  setTimeout(function(){var tg=rcVis(document.getElementById('ico-'+st))||rcVis(document.querySelector('[data-mtab=\"'+st+'\"]'))||rcVis(document.querySelector('.col.st-'+st));\n"
            "    p.querySelectorAll('.rc-save,.btn').forEach(function(x){x.style.transition='opacity .15s';x.style.opacity='0'});\n"
            "    var a=p.getBoundingClientRect(),dx=tg?tg.left+tg.width/2-(a.left+a.width/2):0,dy=tg?tg.top+tg.height/2-(a.top+a.height/2):-innerHeight*.6;p.style.transition='none';\n"
            "    var an=p.animate([{transform:'translate(0,0) scale(1) rotate(0)',opacity:1},{transform:'translate(0,-10px) scale(.6,.2) rotate(-3deg)',opacity:1,offset:.28},{transform:'translate('+dx*.55+'px,'+(dy*.55-110)+'px) scale(.24,.1) rotate(10deg)',opacity:1,offset:.66},{transform:'translate('+dx+'px,'+dy+'px) scale(.05) rotate(22deg)',opacity:.3}],{duration:840,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'});\n"
            "    an.onfinish=done},360)}\n"
            "function rcLand(st){var ic=document.getElementById('ico-'+st),tb=document.querySelector('[data-mtab=\"'+st+'\"]');[ic,tb].forEach(function(el){if(!el)return;el.classList.remove('rc-land');void el.offsetWidth;el.classList.add('rc-land');setTimeout(function(){el.classList.remove('rc-land')},800)});\n"
            "  var at=rcVis(ic)||rcVis(tb);if(at){var pl=document.createElement('span');pl.className='rc-plus';pl.textContent='🧾 +1';pl.style.left=(at.left+at.width/2)+'px';pl.style.top=at.top+'px';document.body.appendChild(pl);setTimeout(function(){pl.remove()},1000)}\n"
            "  var col=document.querySelector('.col.st-'+st);if(col){col.classList.add('rc-glow');setTimeout(function(){col.classList.remove('rc-glow')},900)}}\n"
            "function rcptPNG(head,R,foot){", s)
    s = rep("var fee=o&&+o.fee||0;return {L:L,sub:sub,fee:fee,tot:sub+fee,", "var fee=o&&+o.fee||0;sub=Math.round(sub);return {L:L,sub:sub,fee:fee,tot:sub+fee,", s)
    # --- 11/26 v5: desktop gets a real download (share sheet on Mac has no "save"), plus a right-clickable picture ---
    s = rep("<button type=\"button\" class=\"mini\" data-fx=\"phone\">📲 存到手機</button>",
            "'+(document.documentElement.classList.contains('phone')?'<button type=\"button\" class=\"mini\" data-fx=\"phone\">📲 存到手機</button>':'<button type=\"button\" class=\"mini\" data-fx=\"phone\">💾 下載圖片</button>')+'", s)
    s = rep("if(navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:fname}).catch(function(){})}\n      else{var ov=document.createElement('div');ov.className='rc-ov';ov.innerHTML='<div class=\"rc-ov-b\"><img src=\"'+cv.toDataURL('image/png')+'\" alt=\"進貨單圖片\"><p>長按（手機）或按右鍵（電腦）把圖片存起來</p>",
            "var ph=document.documentElement.classList.contains('phone');\n"
            "      if(ph&&navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:fname}).catch(function(){})}\n"
            "      else{if(!ph){try{var u=URL.createObjectURL(bl),a=document.createElement('a');a.href=u;a.download=fname;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)}catch(e){}}\n"
            "      var ov=document.createElement('div');ov.className='rc-ov';ov.innerHTML='<div class=\"rc-ov-b\"><img src=\"'+cv.toDataURL('image/png')+'\" alt=\"進貨單圖片\" draggable=\"true\"><p>'+(ph?'長按圖片把它存起來':'已下載到「下載」資料夾<br>沒看到的話：在圖片上按右鍵 →「另存圖片」，或直接把圖片拖到桌面')+'</p>", s)
    s = rep("照你平常傳的格式貼進來就好：品項一行一個，用 * 開頭：「* 品牌-品名*0.5」；另寫一行說在哪一站：「12/1面交」「12/2出貨 寄貨便」「待取貨」「台北冷凍」，寫在品項前面或後面都可以。",
            "怎麼打都可以，一行一個品項：有價錢（$80、80元）或數量（x2、2顆）的就是品項；短短一行像「3️⃣瓜瓜」當作下面品項的品牌；寫「12/1面交」「12/2出貨 寄貨便」「待取貨」「台北冷凍」就知道在哪一站。讀錯的話下面可以直接改。", s)
    s = rep('placeholder="例如：\\n* 瓜瓜-桂花乳酪*1\\n* 瓜瓜-伯爵藍莓*0.5\\n12/1面交"',
            'placeholder="例如：\\n12/1面交\\n3️⃣瓜瓜\\n桂花貝體/藍莓乳酪$135\\n4️⃣詹胖\\n黑莓球夾心貝果（檸檬乳酪）$80 x2"', s)
    # --- 11/26 v7: re-render keeps scroll (drawer / columns / page); 專業版 gets a paste-to-split box ---
    s = rep("function render(){syncOrders();\n  var p=current();page.innerHTML=PAGES[p]();",
            "function rsKey(el){return el.tagName+'.'+el.className+'|'+(el.getAttribute('aria-label')||'')+'|'+(el.parentElement&&el.parentElement.className||'')}\n"
            "function render(){syncOrders();\n  var rsWin=window.scrollY,rsKeep={};page.querySelectorAll('.drawer,.col-body,.modal,.panel').forEach(function(el){if(el.scrollTop)rsKeep[rsKey(el)]=el.scrollTop});\n"
            "  var p=current();page.innerHTML=PAGES[p]();", s)
    s = rep("  popChanged(p);\n}",
            "  page.querySelectorAll('.drawer,.col-body,.modal,.panel').forEach(function(el){var k=rsKey(el);if(rsKeep[k])el.scrollTop=rsKeep[k]});\n"
            "  if(Math.abs(window.scrollY-rsWin)>1)window.scrollTo(0,rsWin);\n"
            "  popChanged(p);\n}", s)
    s = rep("  h+='<datalist id=\"brandList\">'",
            "  h+='<div class=\"fpaste\"><span class=\"flabel\">貼上清單，自動拆品項</span><textarea data-f2=\"pasteTxt\" rows=\"5\" aria-label=\"貼上清單\" placeholder=\"把 LINE／IG 的文字直接貼進來，例如：\\n3️⃣瓜瓜\\n桂花貝體/藍莓乳酪$135\\n4️⃣詹胖\\n黑莓球夾心貝果（檸檬乳酪）$80 x2\">'+esc(form.pasteTxt||'')+'</textarea>"
            "<button type=\"button\" class=\"btn fsplit\" data-act=\"fsplit\"><span class=\"e\" aria-hidden=\"true\">✂️</span> 拆解，填進下面</button>'+(form.splitMsg?'<p class=\"fsplit-msg\" role=\"status\">'+form.splitMsg+'</p>':'')+'</div>';\n"
            "  h+='<datalist id=\"brandList\">'", s)
    s = rep("    if(a==='addrow'){var last",
            "    if(a==='fsplit'){var got=[];parseList(form.pasteTxt||'').forEach(function(sec){sec.rows.forEach(function(r){got.push(r)})});\n"
            "      if(!got.length){form.splitMsg='<span class=\"err\">讀不到品項：每個品項那行要有價錢（$80）或數量（x2）。</span>';render();return}\n"
            "      var keepR=form.rows.filter(function(r){return r.name.trim()}),first=keepR.length;\n"
            "      form.rows=keepR.concat(got.map(function(r){var n=newRow(r.brand==='未填'?'':r.brand,r.cat);n.name=r.name;n.qty=r.qty;n.price=r.price||'';return n}));\n"
            "      form.pasteTxt='';form.splitMsg='✂️ 拆出 '+got.length+' 項，下面可以再改';render();\n"
            "      var fr=document.querySelectorAll('#inForm .frow')[first];if(fr)fr.scrollIntoView({block:'start',behavior:reduceMotion?'auto':'smooth'});return}\n"
            "    if(a==='addrow'){var last", s)
    s = rep("form.rows.forEach(function(r){if(r.name){s+=(+r.qty||0)/cat(r.cat).per;p+=+r.price||0}})",
            "form.rows.forEach(function(r){if(r.name){s+=(+r.qty||0)/cat(r.cat).per;p+=(+r.price||0)*(+r.qty||0)}})", s)
    # --- 11/26 v6: free-form paste (no bullets needed; "3️⃣瓜瓜" brand headers; price/qty mark an item) ---
    a = s.index("function parseList(txt){"); b = s.index("\nfunction psum(", a)
    s = s[:a] + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'free_parse.js')).read().rstrip() + s[b:]
    s = s.replace('好好吃，下次再來', '好好吃，不要再買了')  # 11/26 receipt footer (HTML + PNG)
    j = s.rindex('</style>')
    s = s[:j] + CSS + s[j:]
    return s
