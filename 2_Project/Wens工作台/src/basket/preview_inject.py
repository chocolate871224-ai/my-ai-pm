# Preview only: build mockups/_preview_tmp.html (+ _before_tmp.html) from interaction-demo.html
# with a real-data loader (window.__imp) and, for the "after" copy, the 12/2 notebook fixes.
import os
here = os.path.dirname(os.path.abspath(__file__))
mk = os.path.join(here, '..', '..', '2_Project', 'Wens工作台', 'mockups')
src = open(os.path.join(mk, 'interaction-demo.html'), encoding='utf-8').read()
a = 'function importState(s){'
assert src.count(a) == 1
src = src.replace(a, 'window.__imp=function(x){importState(x);render()};window.__exp=function(){return exportState()};window.__wl=function(){return WL};window.__got=function(r){deskGot(r)};window.__om=function(a){OM=a;omDone=null;if(typeof omTrackSync==="function")omTrackSync();render()};window.__calSet=function(f){var o=calSample;calSample=function(){return f(o())}};window.__st=function(){return {TD:TD,MAILS:MAILS,RD:RD,meta:deskMeta}};window.__dx=function(o){if(o){deskInit();TD=o.todos;MAILS=o.mails;WL=wlGroup(o.worklog);RD=o.reads;deskMeta=o.meta;render()}return {TD:TD,MAILS:MAILS,RD:RD,WL:WL}};' + a)
open(os.path.join(mk, '_before_tmp.html'), 'w', encoding='utf-8').write(src)
open(os.path.join(mk, '_preview_tmp.html'), 'w', encoding='utf-8').write(src)
print('ok')
