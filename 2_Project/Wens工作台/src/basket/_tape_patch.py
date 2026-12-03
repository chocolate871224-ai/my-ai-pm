p='99_TEMP/basket/pickup_patches.py'
s=open(p).read()
add = r'''
    # --- receipt v3 (11/26): bagel washi tape on top, barcode under the thank-you, a vertical fold ---
    s = s.replace("<div class=\"paper\"><div class=\"rbrand\">'+RC_BAGEL_SVG+'", "<div class=\"paper\">'+RC_TAPE_HTML+'<div class=\"rbrand\">'+RC_BAGEL_SVG+'")
    s = s.replace("<div class=\"bye\">好好吃，下次再來 =^.^=</div><div class=\"c\">wens.desk</div>", "<div class=\"bye\">好好吃，下次再來 =^.^=</div>'+rcBarsHTML(no)+'<div class=\"c\">wens.desk</div>")
    s = rep("function rcptPNG(head,R,foot){",
            "function rcBars(seed){var h=0,str=String(seed||'0');for(var i=0;i<str.length;i++)h=(h*31+str.charCodeAt(i))>>>0;var b=[[2,1],[1,1]],k=h||7;for(var j=0;j<34;j++){k=(k*1103515245+12345)>>>0;b.push([1+(k>>>8)%3,1+(k>>>16)%2])}b.push([1,1],[2,1]);return b}\n"
            "function rcBarsHTML(no){var x=0,r='';rcBars(no).forEach(function(p){r+='<rect x=\"'+x+'\" y=\"0\" width=\"'+p[0]+'\" height=\"30\"/>';x+=p[0]+p[1]});return '<div class=\"rc-bars\"><svg viewBox=\"0 0 '+x+' 30\" preserveAspectRatio=\"none\" aria-hidden=\"true\">'+r+'</svg><span>No. '+no+'</span></div>'}\n"
            "var RC_TAPE_HTML='<span class=\"rc-tape\" aria-hidden=\"true\">'+[0,1,2,3].map(function(){return '<svg viewBox=\"0 0 24 24\"><path d=\"'+RC_BAGEL_D+'\"/></svg>'}).join('')+'</span>';\n"
            "function rcTapePNG(x,W){x.save();x.translate(W/2,20);x.rotate(-0.035);x.fillStyle='rgba(226,219,201,.9)';x.beginPath();var w=190,h=36;x.moveTo(-w/2,-h/2);for(var i=0;i<=6;i++)x.lineTo(w/2+(i%2?3:-2),-h/2+i*h/6);x.lineTo(-w/2,h/2);for(i=6;i>=0;i--)x.lineTo(-w/2+(i%2?-3:2),-h/2+i*h/6);x.closePath();x.fill();\n"
            "  x.strokeStyle='rgba(40,34,28,.75)';x.lineWidth=1.3;x.lineCap='round';x.lineJoin='round';for(var k=0;k<4;k++){x.save();x.translate(-w/2+18+k*44,-13);x.scale(26/24,26/24);x.stroke(new Path2D(RC_BAGEL_D));x.restore()}x.restore()}\n"
            "function rcBarsPNG(x,W,y,no){var B=rcBars(no),tw=0;B.forEach(function(p){tw+=p[0]+p[1]});var sc=200/tw,cx=W/2-100;x.save();x.fillStyle='#111';B.forEach(function(p){x.fillRect(cx,y,p[0]*sc,40);cx+=(p[0]+p[1])*sc});x.restore();x.font='12px ui-monospace,\"SF Mono\",Menlo,monospace';x.textAlign='center';x.fillStyle='#555';x.fillText('No. '+no,W/2,y+56);x.fillStyle='#111';return y+76}\n"
            "function rcptPNG(head,R,foot){", s)
    s = rep("foot.forEach(function(t){x.fillText(t,W/2,y);y+=lh});",
            "foot.forEach(function(t,fi){if(fi===1){var _no=(/No\\. (\\d+)/.exec(head[0])||[])[1]||'0';y=rcBarsPNG(x,W,y-8,_no)}x.fillText(t,W/2,y);y+=lh});rcTapePNG(x,W);", s)
    s = rep("var y=50,mono=", "var y=78,mono=", s)
    s = rep("c.height=(n*lh+100)*s;", "c.height=(n*lh+220)*s;", s)
'''
css = r"""
/* receipt v3: tape + barcode */
.printer .paper{padding-top:52px}
.paper .rc-tape{position:absolute;left:50%;top:6px;width:190px;height:34px;margin-left:-95px;transform:rotate(-2deg);background:rgba(226,219,201,.9);display:flex;align-items:center;justify-content:space-around;padding:0 8px;z-index:1;
  -webkit-mask:linear-gradient(90deg,#000 0 0) content-box,conic-gradient(from -45deg at left,#0000 90deg,#000 0) left/6px 6px repeat-y,conic-gradient(from 135deg at right,#0000 90deg,#000 0) right/6px 6px repeat-y;
  mask:linear-gradient(90deg,#000 0 0) padding-box,conic-gradient(from -45deg at left,#0000 90deg,#000 0) left/6px 6px repeat-y,conic-gradient(from 135deg at right,#0000 90deg,#000 0) right/6px 6px repeat-y;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.paper .rc-tape svg{width:28px;height:28px;fill:none;stroke:rgba(40,34,28,.75);stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round}
.paper .rc-bars{display:flex;flex-direction:column;align-items:center;gap:2px;margin:10px 0 4px}
.paper .rc-bars svg{width:190px;height:38px;fill:#111}
.paper .rc-bars span{font-size:11px;color:#555;line-height:14px}
"""
s=s.replace("    j = s.rindex('</style>')", add+"    j = s.rindex('</style>')",1)
s=s.replace('/* receipt v2 (11/26): bagel mark + fold creases */', '/* receipt v2 (11/26): bagel mark + fold creases */'+css,1)
open(p,'w').write(s)
# vertical fold in the paper texture
t=open('99_TEMP/basket/_tex_patch.py').read()
old="\"</g>\"\n\"<rect x='250'"
assert t.count(old)==1
t=t.replace(old,"\"<rect x='183' y='-20' width='34' height='940' fill='url(#v)' transform='rotate(0.4 200 450)'/>\"\n\"</g>\"\n\"<rect x='250'")
t=t.replace("\"</defs>\"","\"<linearGradient id='v' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#000' stop-opacity='0'/><stop offset='.45' stop-color='#000' stop-opacity='.045'/><stop offset='.5' stop-color='#000' stop-opacity='.09'/><stop offset='.54' stop-color='#000' stop-opacity='.01'/><stop offset='1' stop-color='#000' stop-opacity='0'/></linearGradient>\"\n\"</defs>\"",1)
t=t.replace('a=s.index(".printer .paper{background-color:#fff;background-image:none}")','a=s.index(".printer .paper{position:relative;background:#fff}")')
t=t.replace("""a=s.index('            "function rcCrease(cv){')""","""a=s.index('            "var RC_TEX=new Image();')""")
open('99_TEMP/basket/_tex_patch.py','w').write(t)
print('ok')
