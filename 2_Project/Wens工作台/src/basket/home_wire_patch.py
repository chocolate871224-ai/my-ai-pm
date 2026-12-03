# 12/1: 今天 home page wiring + calendar 本週→本月 month fix
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, a[:70]; s = s.replace(a, b)

rep("var NAV1=[['todo','待辦清單','i-todo'],", "var NAV1=[['today','今天','i-home'],['todo','待辦清單','i-todo'],")
rep("nav.innerHTML=[['todo','待辦清單','i-todo'],", "nav.innerHTML=[['today','今天','i-home'],['todo','待辦清單','i-todo'],")
rep("var TAB_ORDER=['todo','calendar','worklog','bread','spending'];", "var TAB_ORDER=['today','todo','calendar','worklog','bread','spending'];")
rep("function current(){return PAGES[curPage]?curPage:'bread'}", "function current(){return PAGES[curPage]?curPage:'today'}")
rep('<button class="icon-btn home-btn" aria-label="首頁"><svg class="ic"><use href="#i-home"/></svg></button>', '<a class="icon-btn home-btn" href="#today" aria-label="今天"><svg class="ic"><use href="#i-home"/></svg></a>')
# home also re-renders when this month's calendar arrives
rep("google.script.run.withSuccessHandler(function(r){calBusy[k]=0;calCache[k]=r;if(current()==='calendar')render()})\n    .withFailureHandler(function(){calBusy[k]=0}).getEvents(y,m)}",
    "google.script.run.withSuccessHandler(function(r){calBusy[k]=0;calCache[k]=r;if(current()==='calendar'||current()==='today')render()})\n    .withFailureHandler(function(){calBusy[k]=0}).getEvents(y,m)}")
# 本週 → 本月／演出售票: open the month you are actually in (this week = today's month; other weeks = the month most of the week is in)
rep("}else if(calView==='week'){calY=calWk.getFullYear();calM=calWk.getMonth()+1}calView=nv;",
    "}else if(calView==='week'){var tk2=isoD(TODAY),mid=(tk2>=isoD(calWk)&&tk2<isoD(addDays(calWk,7)))?TODAY:addDays(calWk,3);calY=mid.getFullYear();calM=mid.getMonth()+1}calView=nv;")
open(p, 'w', encoding='utf-8').write(s)
print('patched')
