const fs=require('fs'),path=require('path');const MOCK=path.join(__dirname,'..','..','2_Project','Wens工作台','mockups');
let ws,seq=0;const wait={};function send(m,p={}){const id=++seq;ws.send(JSON.stringify({id,method:m,params:p}));return new Promise(r=>wait[id]=r)}
(async()=>{const l=await (await fetch('http://127.0.0.1:9333/json/list')).json();ws=new WebSocket(l.find(p=>p.type==='page').webSocketDebuggerUrl);
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&wait[m.id]){wait[m.id](m.result);delete wait[m.id]}};await new Promise(r=>ws.onopen=r);await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride',{width:1400,height:1500,deviceScaleFactor:1,mobile:false});
await send('Page.navigate',{url:'http://localhost:8765/notebook-unified.html?'+Date.now()});await new Promise(r=>setTimeout(r,1500));
const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(MOCK,'shots','nbmock.png'),Buffer.from(r.data,'base64'));ws.close()})();
