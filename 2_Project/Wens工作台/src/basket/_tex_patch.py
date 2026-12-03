import urllib.parse
p='99_TEMP/basket/pickup_patches.py'
s=open(p).read()
NS='http'+'://www.w3.org/2000/svg'
svg=("<svg xmlns='"+NS+"' width='400' height='900' viewBox='0 0 400 900' preserveAspectRatio='none'>"
"<defs><filter id='f' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'>"
"<feTurbulence type='fractalNoise' baseFrequency='0.006 0.011' numOctaves='4' seed='23' result='n'/>"
"<feDiffuseLighting in='n' surfaceScale='2.4' lighting-color='#fff' result='l'><feDistantLight azimuth='230' elevation='64'/></feDiffuseLighting>"
"<feComponentTransfer><feFuncR type='linear' slope='0.36' intercept='0.655'/><feFuncG type='linear' slope='0.36' intercept='0.65'/><feFuncB type='linear' slope='0.36' intercept='0.64'/></feComponentTransfer>"
"</filter>"
"<linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#000' stop-opacity='0'/><stop offset='.42' stop-color='#000' stop-opacity='.025'/><stop offset='.5' stop-color='#000' stop-opacity='.06'/><stop offset='.53' stop-color='#000' stop-opacity='.01'/><stop offset='1' stop-color='#000' stop-opacity='0'/></linearGradient>"
"<linearGradient id='h' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#fff' stop-opacity='.55'/><stop offset='.35' stop-color='#fff' stop-opacity='1'/><stop offset='.7' stop-color='#fff' stop-opacity='.7'/><stop offset='1' stop-color='#fff' stop-opacity='.95'/></linearGradient>"
"<mask id='m'><rect width='400' height='900' fill='url(#h)'/></mask>"
"<linearGradient id='d' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#000' stop-opacity='0'/><stop offset='.5' stop-color='#000' stop-opacity='.06'/><stop offset='1' stop-color='#000' stop-opacity='0'/></linearGradient>"
"<linearGradient id='v' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#000' stop-opacity='0'/><stop offset='.45' stop-color='#000' stop-opacity='.012'/><stop offset='.5' stop-color='#000' stop-opacity='.03'/><stop offset='.54' stop-color='#000' stop-opacity='.004'/><stop offset='1' stop-color='#000' stop-opacity='0'/></linearGradient>"
"</defs>"
"<rect width='400' height='900' filter='url(#f)'/>"
"<g mask='url(#m)'>"
"<rect x='-30' y='306' width='460' height='36' fill='url(#g)' transform='rotate(-0.9 200 324)'/>"
"<rect x='-30' y='602' width='460' height='40' fill='url(#g)' transform='rotate(0.7 200 622)'/>"
"<rect x='183' y='-20' width='34' height='940' fill='url(#v)' transform='rotate(0.4 200 450)'/>"
"</g>"
"<rect x='250' y='-40' width='16' height='300' fill='url(#d)' transform='rotate(38 258 110)'/>"
"</svg>")
uri="data:image/svg+xml,"+urllib.parse.quote(svg,safe="/:= ")
a=s.index(".printer .paper{position:relative;background:#fff}")
b=s.index(".printer .paper-clip{filter")
s=s[:a]+".printer .paper{position:relative;background:#fff}\n.printer .paper::after{content:\"\";position:absolute;inset:0;background:url(\""+uri+"\") center/100% 100% no-repeat;mix-blend-mode:multiply;pointer-events:none}\n"+s[b:]
a=s.index('            "var RC_TEX=new Image();')
b=s.index('            "function rcptPNG(head,R,foot){", s)')
s=s[:a]+'            "var RC_TEX=new Image();RC_TEX.src=\\"'+uri+'\\";\\n"\n            "function rcCrease(cv){if(!RC_TEX.complete||!RC_TEX.naturalWidth)return cv;var x=cv.getContext(\'2d\');x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation=\'multiply\';x.drawImage(RC_TEX,0,0,cv.width,cv.height);x.globalCompositeOperation=\'destination-out\';var z=cv.width/26,hz=z*.55;x.beginPath();for(var i=0;i<26;i++){x.moveTo(i*z,0);x.lineTo(i*z+z/2,hz);x.lineTo(i*z+z,0);x.moveTo(i*z,cv.height);x.lineTo(i*z+z/2,cv.height-hz);x.lineTo(i*z+z,cv.height)}x.fill();x.restore();return cv}\\n"\n'+s[b:]
open(p,'w').write(s)
print('ok')
