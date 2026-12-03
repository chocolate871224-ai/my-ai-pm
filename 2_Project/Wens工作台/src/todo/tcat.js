/* ---------- 12/3 待辦：時間三選一＋自己加分類 (approved 12/3, mockup MqKdSxVitSYAkRYek6ckbA) ----------
   不排時間 / 哪天做 / 幾號前 switch in place (no re-render, so a half-typed to-do stays); the date box shows only
   when a time is chosen and is pre-filled (哪天做 = today, 幾號前 = a week from now) so one tap is enough.
   「＋ 新分類…」 turns the category menu into a small text box; Enter or leaving it adds the name. */
addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-tdm]');if(!b)return;
  var seg=b.closest('.tdm'),k=seg.dataset.tdmk,m=b.dataset.tdm,box=seg.closest('.tadd,.trow');if(!box)return;
  e.preventDefault();e.stopPropagation();
  [].forEach.call(seg.querySelectorAll('[data-tdm]'),function(x){x.setAttribute('aria-pressed',String(x===b))});
  var di=box.querySelector(k==='new'?'[data-tnewdue]':'[data-te="due"]');
  if(m!=='none'&&di&&!di.value)di.value=isoD(m==='by'?addDays(TODAY,7):TODAY);
  if(di)di.hidden=m==='none';
  if(k==='new'){tNewMode=m;return}
  var x=tFind(k);if(!x)return;x.due=m==='none'?'':(di&&di.value)||'';tBySet(x,m==='by'&&!!x.due)},true);

function tcNewBox(sel){var prev=sel.dataset.prev||'';var inp=document.createElement('input');inp.className='tc-new';inp.placeholder='新分類名稱';
  inp.setAttribute('aria-label','新分類名稱');inp.setAttribute('enterkeyhint','done');inp.maxLength=12;sel.hidden=true;sel.after(inp);inp.focus();
  var done=false,fin=function(keep){if(done)return;done=true;var v=keep?inp.value.replace(/\s+/g,' ').trim():'';
    if(v&&v!=='__new'){if(![].some.call(sel.options,function(o){return o.value===v})){var o=document.createElement('option');o.textContent=v;sel.insertBefore(o,sel.querySelector('[value="__new"]'))}sel.value=v}
    else sel.value=prev&&prev!=='__new'?prev:sel.options[0].value;
    inp.remove();sel.hidden=false;sel.dataset.prev=sel.value;sel.dispatchEvent(new Event('change',{bubbles:true}));
    if(v)toast('加好分類「'+v+'」',false)};
  inp._fin=fin;
  inp.addEventListener('blur',function(){fin(true)})}
// remember what was picked before, so backing out of 新分類 goes back to it
addEventListener('focusin',function(e){var s=e.target;if(s&&s.tagName==='SELECT'&&s.querySelector('option[value="__new"]'))s.dataset.prev=s.value},true);
addEventListener('change',function(e){var s=e.target;if(!s||s.tagName!=='SELECT'||s.value!=='__new')return;
  e.stopPropagation();e.stopImmediatePropagation();tcNewBox(s)},true);
// Enter / Esc in the name box: handled here first, so Enter doesn't also add or save the to-do
addEventListener('keydown',function(e){var i=e.target;if(!i||!i._fin||e.isComposing)return;
  if(e.key==='Enter'){e.preventDefault();e.stopPropagation();i._fin(true)}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();i._fin(false)}},true);
