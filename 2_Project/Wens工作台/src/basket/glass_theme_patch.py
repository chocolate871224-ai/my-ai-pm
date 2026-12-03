# 12/1: desktop sidebar = floating glass panel; avatar opens a glass menu (名片 + 白天／夜晚); the 4 colour swatches go
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, a[:70]; s = s.replace(a, b)

# 1. swatches out of the side panel (keep the default palette)
i = s.index('    <div class="pick" role="group" aria-label="重點色比較">'); j = s.index('</div>\n', i) + len('</div>\n')
s = s[:i] + s[j:]
rep("""document.querySelector('.pick').addEventListener('click',function(e){var b=e.target.closest('[data-hl]');if(!b)return;
  document.documentElement.setAttribute('data-hl',b.dataset.hl);
  document.querySelectorAll('.pick button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});});""", "")

# 2. avatar becomes a button that opens the menu
rep('<span class="avatar" aria-label="Wendy">W</span>',
    '<button type="button" class="avatar" id="meBtn" aria-label="Wendy" aria-haspopup="true" aria-expanded="false">W</button>')

# theme: saved choice wins, otherwise follow the phone/computer setting
rep("document.documentElement.setAttribute('data-hl','plime');",
r"""document.documentElement.setAttribute('data-hl','plime');
/* 白天／夜晚: one switch in the avatar menu, remembered on this device */
function themeNow(){var t=document.documentElement.getAttribute('data-theme');if(t)return t;return matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}
function themeSet(t){document.documentElement.setAttribute('data-theme',t);try{localStorage.setItem('wd_theme',t)}catch(_){}
  var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='dark'?'#1a1b1a':'#ffffff');
  document.querySelectorAll('[data-themeset]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.themeset===t))})}
try{var wt=localStorage.getItem('wd_theme');if(wt==='light'||wt==='dark')document.documentElement.setAttribute('data-theme',wt)}catch(_){}
var mePop=null;
function mePopClose(){if(mePop){mePop.remove();mePop=null}var b=document.getElementById('meBtn');if(b)b.setAttribute('aria-expanded','false')}
function mePopOpen(){if(mePop){mePopClose();return}var nm=ME.name||(ME.email?ME.email.split('@')[0]:'Wendy'),t=themeNow();
  mePop=document.createElement('div');mePop.className='me-pop';mePop.setAttribute('role','menu');
  mePop.innerHTML='<button type="button" class="mp-me" data-mpedit role="menuitem"><span class="me-av">'+(ME.photo?'<img src="'+ME.photo+'" alt="">':esc((Array.from(nm)[0]||'W').toUpperCase()))+'</span><span class="mp-nm"><b>'+esc(nm)+'</b><small>'+esc(ME.email||'')+'</small></span></button>'+
    '<div class="mp-sep"></div>'+
    '<button type="button" class="mp-row" data-mpedit role="menuitem"><svg viewBox="0 0 20 20"><circle cx="10" cy="7" r="3.2"/><path d="M4 16.5c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/></svg>改名字和大頭貼</button>'+
    '<div class="mp-row mp-theme"><svg viewBox="0 0 20 20"><path d="M15.5 12.5A6 6 0 0 1 7.5 4.5a6 6 0 1 0 8 8z"/></svg>外觀<span class="mp-seg" role="group" aria-label="白天或夜晚"><button type="button" data-themeset="light" aria-pressed="'+(t==='light')+'">☀️ 白天</button><button type="button" data-themeset="dark" aria-pressed="'+(t==='dark')+'">🌙 夜晚</button></span></div>';
  document.body.appendChild(mePop);document.getElementById('meBtn').setAttribute('aria-expanded','true')}
document.getElementById('meBtn').addEventListener('click',function(e){e.stopPropagation();mePopOpen()});
document.addEventListener('click',function(e){if(!mePop)return;var b=e.target.closest('[data-themeset]');if(b&&mePop.contains(b)){themeSet(b.dataset.themeset);return}
  if(e.target.closest('[data-mpedit]')){mePopClose();meSheet();return}if(!mePop.contains(e.target))mePopClose()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')mePopClose()});""")

# 3. CSS: desktop glass side panel + the menu
rep("@media (min-width:721px){.side{position:fixed;top:56px;bottom:0;left:0;width:232px;height:auto;z-index:15}.app>.canvas{grid-column:2}}",
r"""@media (min-width:721px){.side{position:fixed;top:56px;bottom:0;left:0;width:232px;height:auto;z-index:15}.app>.canvas{grid-column:2}}
/* 12/1 desktop: the side panel floats as frosted glass over the grey canvas (same family as the phone panel) */
@media (min-width:721px) and (not ((pointer:coarse) and (max-height:520px))){
  .app .side{top:68px;bottom:12px;left:12px;width:216px;border:0;border-radius:22px;padding:12px 10px 10px;gap:10px;overflow-y:auto;
    background:color-mix(in srgb,var(--shell) 62%,transparent);-webkit-backdrop-filter:blur(24px) saturate(1.5);backdrop-filter:blur(24px) saturate(1.5);
    box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--shell) 80%,transparent),0 10px 32px rgba(0,0,0,.08)}
  .side .search{border-radius:16px;background:var(--sheet)}
}
.top .avatar{border:0;padding:0;cursor:pointer;font-family:inherit}
.top .avatar:focus-visible{outline:2px solid var(--em);outline-offset:2px}
.me-pop{position:fixed;top:calc(60px + env(safe-area-inset-top,0px));right:max(12px,env(safe-area-inset-right,0px));z-index:70;width:min(300px,calc(100vw - 24px));padding:8px;border-radius:20px;
  background:color-mix(in srgb,var(--shell) 72%,transparent);-webkit-backdrop-filter:blur(24px) saturate(1.6);backdrop-filter:blur(24px) saturate(1.6);
  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--shell) 80%,transparent),0 18px 44px rgba(0,0,0,.16);display:flex;flex-direction:column;gap:2px;
  animation:mpIn .18s cubic-bezier(.2,.8,.3,1)}
@keyframes mpIn{from{opacity:0;transform:translateY(-6px) scale(.98)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.me-pop{animation:none}}
.mp-me{display:flex;align-items:center;gap:10px;padding:8px;border:0;border-radius:14px;background:transparent;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
.mp-me:hover,.mp-row[data-mpedit]:hover{background:color-mix(in srgb,var(--ink) 6%,transparent)}
.mp-me .me-av{width:40px;height:40px;font-size:15px}
.mp-nm{display:flex;flex-direction:column;gap:2px;min-width:0}
.mp-nm b{font-size:15px;line-height:20px}
.mp-nm small{font-size:12px;line-height:16px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mp-sep{height:1px;background:color-mix(in srgb,var(--ink) 8%,transparent);margin:4px 8px}
.mp-row{display:flex;align-items:center;gap:10px;min-height:42px;padding:0 10px;border:0;border-radius:12px;background:transparent;color:var(--ink);font:inherit;font-size:14px;line-height:1;text-align:left;cursor:pointer;width:100%}
.mp-row svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;flex:none;color:var(--muted)}
.mp-theme{cursor:default}
.mp-seg{margin-left:auto;display:inline-flex;gap:2px;padding:3px;border-radius:12px;background:color-mix(in srgb,var(--ink) 7%,transparent)}
.mp-seg button{height:28px;padding:0 10px;border:0;border-radius:9px;background:transparent;color:var(--muted);font:inherit;font-size:12px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;white-space:nowrap}
.mp-seg button[aria-pressed="true"]{background:var(--sheet);color:var(--ink);font-weight:700;box-shadow:0 1px 4px rgba(0,0,0,.12)}""")
open(p, 'w', encoding='utf-8').write(s)
print('patched')
