/* ---------- 12/3 復原 for every desk delete (she deleted 三創報到準備 by mistake and had no way back) ----------
   Same toast + 復原 button the bagel page already has. Just before any delete click runs, the to-do / reading / work-log
   lists are copied; the delete's own toast then shows 復原, and 復原 puts the copies back and saves.
   window capture runs before every document handler, so the copy is always taken before the delete happens. */
var DK_SEL='[data-tdel],[data-dxtdel],[data-dxdel],[data-wdel],[data-rdel],[data-rtdel],[data-rtdelit],[data-hmmove$="|x"]';
var dkArm=null,dkHit=false,dkU=null;
function dkCopy(){return {td:JSON.stringify(TD||[]),rd:JSON.stringify(RD||[]),wl:JSON.stringify(WL||[])}}
addEventListener('click',function(e){var t=e.target.closest&&e.target.closest(DK_SEL);if(!t||typeof TD==='undefined')return;
  dkArm=dkCopy();dkHit=false;setTimeout(function(){dkArm=null;dkHit=false},0)},true);
// the delete's own toast gets 復原; a second message in the same tap (e.g. 「本機預覽」) must not push it away
var _dkToast=toast;toast=function(msg,canUndo,extra){
  if(dkArm&&!dkHit&&/刪|收掉/.test(String(msg))){dkU=dkArm;dkHit=true;return _dkToast(msg,true,extra)}
  if(dkHit)return;
  dkU=null;return _dkToast(msg,canUndo,extra)};
var _dkUndo=undo;undo=function(){if(!dkU){_dkUndo();return}var c=dkU;dkU=null;
  var td=JSON.parse(c.td),rd=JSON.parse(c.rd),wl=JSON.parse(c.wl);
  TD.length=0;Array.prototype.push.apply(TD,td);RD.length=0;Array.prototype.push.apply(RD,rd);WL.length=0;Array.prototype.push.apply(WL,wl);
  try{deskSave()}catch(_){}render();try{if(typeof dxOpen!=='undefined'&&dxOpen)dxDraw()}catch(_){}
  toast('↩️ 復原了',false)};
