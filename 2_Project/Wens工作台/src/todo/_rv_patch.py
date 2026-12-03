import shutil
p = '99_TEMP/todo/home_module.js'
shutil.copy(p, '99_TEMP/todo/home_module.pre_rvday.js')
s = open(p, encoding='utf-8').read()
R = [
 ("function hmRvDone(){var tk=isoD(TODAY),",
  "/* 12/4 she writes the evening review after midnight: before 06:00 the review belongs to the day before */\n"
  "function hmRvDay(){var d=new Date();d.setHours(0,0,0,0);if(new Date().getHours()<6)d=addDays(d,-1);return d}\n"
  "function hmDay(tk){var d=WL.filter(function(x){return x.d===tk})[0];if(!d){d={d:tk,items:[]};WL.push(d);WL.sort(function(a,b){return a.d<b.d?1:-1})}return d}\n"
  "function hmRvDone(){var tk=isoD(hmRvDay()),"),
 ("function hmNight(){var h=new Date().getHours();return h>=21||h<4}", "function hmNight(){var h=new Date().getHours();return h>=21||h<6}"),
 ("function hmReview(evs){var tk=isoD(TODAY),now=new Date();", "function hmReview(evs){var R=hmRvDay(),tk=isoD(R),now=new Date();if(tk!==isoD(TODAY))evs=null;"),
 ("<h2>🌙 今日復盤</h2><small>'+(TODAY.getMonth()+1)+' 月 '+TODAY.getDate()+' 日</small>", "<h2>🌙 今日復盤</h2><small>'+(R.getMonth()+1)+' 月 '+R.getDate()+' 日</small>"),
 ("var to=p[1]==='1'?addDays(TODAY,1):addDays(TODAY,Math.max(1,6-TODAY.getDay()));", "var B=hmRvDay(),to=p[1]==='1'?addDays(B,1):addDays(B,Math.max(1,6-B.getDay()));"),
 ("hmToday().items.push({s:'復盤',t:txt||'收工 ✓',src:'me',key:'',edited:false,hide:false});",
  "hmDay(isoD(hmRvDay())).items.push({s:'復盤',t:txt||'收工 ✓',src:'me',key:'',edited:true,hide:false});"),
]
for a, b in R:
    assert s.count(a) == 1, a[:60]
    s = s.replace(a, b)
open(p, 'w', encoding='utf-8').write(s)
print('ok')
