// Opens the game from a small web server of its own in a hidden Chrome, the way a visitor does: normal rules for sound, real keys,
// fingers and mouse. Nothing to install: it needs Node 22 or later and Google Chrome. CHROME=/path/to/chrome if yours is elsewhere.
import {spawn} from 'node:child_process';import {writeFileSync,mkdirSync,rmSync,mkdtempSync,readFileSync,existsSync,statSync} from 'node:fs';import {join,extname} from 'node:path';import {tmpdir} from 'node:os';import {fileURLToPath} from 'node:url';import {createServer} from 'node:http';
export const SHOTS=join(tmpdir(),'crab-tower-playtest');mkdirSync(SHOTS,{recursive:true});                     // where the pictures go
const HERE=fileURLToPath(new URL('../..',import.meta.url)),CHROME=process.env.CHROME||['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);
export const nap=ms=>new Promise(r=>setTimeout(r,ms));
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.m4a':'audio/mp4','.webmanifest':'application/manifest+json'};
export async function server(port=8440,sub=''){                             // sub: serve it from a folder, as GitHub Pages does
  const me={log:[],delay:0,down:false,broken:null};
  const s=createServer(async(q,r)=>{
    let f=decodeURIComponent(new URL(q.url,'http://x').pathname);me.log.push(f);if(me.down)return q.socket.destroy();if(me.delay)await nap(me.delay);
    if(!f.startsWith(sub+'/')){r.writeHead(404);return r.end('no')}f=join(HERE,f.slice(sub.length));if(existsSync(f)&&statSync(f).isDirectory())f=join(f,'index.html');
    if(!existsSync(f)||me.broken?.test(f)){r.writeHead(404);return r.end('no')}r.writeHead(200,{'content-type':TYPES[extname(f)]||'application/octet-stream','cache-control':'max-age=600'});r.end(readFileSync(f));
  });
  await new Promise(r=>s.listen(port,'127.0.0.1',r));me.close=()=>{s.closeAllConnections?.();s.close()};me.url=`http://localhost:${port}${sub}/`;return me;
}
const KEYS={Space:[' ',32],Enter:['Enter',13],Escape:['Escape',27],Tab:['Tab',9],ArrowLeft:['ArrowLeft',37],ArrowUp:['ArrowUp',38],ArrowRight:['ArrowRight',39],ArrowDown:['ArrowDown',40]};
export async function browser(port=9340,more=[]){
  const dir=mkdtempSync(join(tmpdir(),'crab-tower-chrome-')),ch=spawn(CHROME,['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+dir,'--mute-audio','--no-first-run',...more,'about:blank'],{stdio:'ignore'});
  for(let i=0;i<80;i++){try{await fetch(`http://127.0.0.1:${port}/json/version`);break}catch{await nap(150)}}
  // apart: a window of its own, so that several players are all in front, as they are on real devices
  let ready=null;const hire=async()=>{const w=new WebSocket((await(await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl);w.n=0;w.wait={};w.onmessage=e=>{const m=JSON.parse(e.data);w.wait[m.id]?.(m.result)};await new Promise(r=>w.onopen=r);return w};
  const windowed=async()=>{const boss=await(ready||=hire());
    const n=++boss.n,{targetId}=await new Promise(r=>{boss.wait[n]=r;boss.send(JSON.stringify({id:n,method:'Target.createTarget',params:{url:'about:blank',newWindow:true}}))});
    return{id:targetId,webSocketDebuggerUrl:`ws://127.0.0.1:${port}/devtools/page/${targetId}`};
  };
  return{async page(url,{apart=false,w=1440,h=789,scale=1,touch=false,save=null,slow=1,before='',wait=0,ua}={}){
    const t=apart?await windowed():await(await fetch(`http://127.0.0.1:${port}/json/new?about:blank`,{method:'PUT'})).json(),ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
    let id=0;const pend={},logs=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id)pend[m.id]?.(m);
      else if(m.method==='Runtime.exceptionThrown')logs.push('EXC '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text));
      else if(m.method==='Runtime.consoleAPICalled'&&/error|warning/.test(m.params.type))logs.push(m.params.type+' '+m.params.args.map(a=>a.value??a.description).join(' '));
      else if(m.method==='Log.entryAdded'&&/error|warning/.test(m.params.entry.level))logs.push('LOG '+m.params.entry.level+' '+m.params.entry.text+' '+(m.params.entry.url||''))};
    const cmd=(method,params={})=>new Promise(r=>{const n=++id,T=setTimeout(()=>{logs.push('STUCK '+method+' '+JSON.stringify(params).slice(0,90));r({})},9000);pend[n]=m=>{clearTimeout(T);r(m)};ws.send(JSON.stringify({id:n,method,params}))});
    for(const c of['Runtime.enable','Page.enable','Log.enable','Network.enable'])await cmd(c);
    await cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:scale,mobile:touch});if(touch)await cmd('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});if(ua)await cmd('Emulation.setUserAgentOverride',ua.userAgent?ua:{userAgent:ua});
    if(save||before)await cmd('Page.addScriptToEvaluateOnNewDocument',{source:before+(save?`;if(!sessionStorage.seeded){sessionStorage.seeded=1;localStorage.setItem('crabtower.v1',${JSON.stringify(JSON.stringify(save))})}`:'')});
    if(slow>1)await cmd('Emulation.setCPUThrottlingRate',{rate:slow});await cmd('Page.navigate',{url});if(wait)await nap(wait);
    const run=async s=>{const r=await cmd('Runtime.evaluate',{expression:s,awaitPromise:true,returnByValue:true});if(r.result?.exceptionDetails)logs.push('RUN '+r.result.exceptionDetails.exception?.description);return r.result?.result?.value};
    const until=async(s,ms=8000)=>{const t0=Date.now();while(Date.now()-t0<ms){if(await run(`(()=>{try{return !!(${s})}catch(e){return false}})()`))return Date.now()-t0;await nap(40)}return -1};
    const k=(type,code)=>{const[key,vk]=KEYS[code]||[code.replace(/^(Key|Digit)/,'').toLowerCase(),code.replace(/^(Key|Digit)/,'').charCodeAt(0)];return cmd('Input.dispatchKeyEvent',{type:type==='down'?(key.length===1?'keyDown':'rawKeyDown'):'keyUp',code,key,text:type==='down'&&key.length===1?key:type==='down'&&code==='Enter'?'\r':undefined,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk})};
    const down=c=>k('down',c),up=c=>k('up',c),press=async(c,ms=60)=>{await down(c);await nap(ms);await up(c)};
    const tap=async(x,y,ms=60)=>{await cmd('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});await nap(ms);await cmd('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
    const click=async(x,y)=>{await cmd('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await cmd('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await cmd('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1})};
    const mid=id=>run(`(()=>{const r=document.getElementById('${id}').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()`);
    return{run,until,logs,cmd,down,up,press,tap,click,mid,shot:async f=>{const r=await cmd('Page.captureScreenshot',{format:'png'});writeFileSync(join(SHOTS,f),Buffer.from(r.result.data,'base64'))},close:()=>fetch(`http://127.0.0.1:${port}/json/close/${t.id}`)}},
    close(){ch.kill();setTimeout(()=>{try{rmSync(dir,{recursive:true,force:true})}catch{}},400)}};
}
