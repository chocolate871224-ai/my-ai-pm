/* ---------- 12/2 心得筆記本 on the phone: fewer rows above the notes, notes as a compact list ---------- */
// the freezer tools (資料庫／貼上清單／進貨單) have nothing to do with notes: not shown on the 心得 tab
var _bpNb=breadPage;breadPage=function(){var h=_bpNb();if(bTab==='nb')h=h.replace(/<div class="hbtns">[\s\S]*?<\/div>/,'');return h};PAGES.bread=breadPage;
// a phone can't show a 6-column table: the phone always uses the list
function nbPhone(){return matchMedia('(max-width:720px)').matches}
var _nbHTMLp=notebookHTML;notebookHTML=function(){var v=nbView;if(nbPhone())nbView='card';var h=_nbHTMLp();nbView=v;
  // the browser's own <select> looked out of place: sorting is a two-way switch
  h=h.replace(/<label class="nb-sort">[\s\S]*?<\/label>/,'<div class="homeseg nb-sortsw" role="group" aria-label="排序">'+[['new','最近吃的'],['rate','評分高']].map(function(o){return '<button type="button" data-nbsort="'+o[0]+'" aria-pressed="'+(nbSort===o[0])+'">'+o[1]+'</button>'}).join('')+'</div>');
  return h};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-nbsort]');if(!b)return;nbSort=b.dataset.nbsort;render()});
