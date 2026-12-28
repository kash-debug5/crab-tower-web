// The copy for itch.io, inside a frame on somebody else's page: node tools/itch.mjs && node tools/playtest/itch.mjs
import {browser,nap,SHOTS} from './browser.mjs';import {meetserver} from './meetserver.mjs';import {createServer} from 'node:http';import {readFileSync,existsSync,readdirSync,writeFileSync} from 'node:fs';import {join} from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=fileURLToPath(new URL('../..',import.meta.url)),GAME=join(HERE,'itch/game'),TYPES={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',png:'image/png'},meet=await meetserver(8661),lost=[];let bad=0,n=0;
const ok=(what,yes,more='')=>{n++;if(!yes)bad++;console.log(yes?'  ok   ':'  BAD  ',what,more)};
const serve=(port,f)=>new Promise(r=>{const s=createServer(f);s.listen(port,'127.0.0.1',()=>r(s))});
const game=await serve(8662,(q,r)=>{const u=new URL(q.url,'http://x'),f=join(GAME,u.pathname==='/'?'index.html':u.pathname);if(!existsSync(f)){lost.push(u.pathname);r.writeHead(403);return r.end()}
  let d=readFileSync(f);if(u.pathname==='/')d=d.toString().replace('<head>',`<head><script>window.crabMeet='${meet.at}';${u.search==='?bare'?"for(const k of['localStorage','sessionStorage'])Object.defineProperty(window,k,{get(){throw new DOMException('no','SecurityError')}});":''}</script>`);r.writeHead(200,{'content-type':TYPES[f.split('.').pop()]||'application/octet-stream'});r.end(d)});
const host=await serve(8663,(q,r)=>{const u=new URL(q.url,'http://x'),[w,h]=(u.searchParams.get('size')||'960x720').split('x');r.writeHead(200,{'content-type':'text/html'});r.end(`<meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;height:3000px;background:#333"><iframe src="http://127.0.0.1:8662/${u.searchParams.has('bare')?'?bare':''}" width="${w}" height="${h}" style="border:0;display:block" allowfullscreen scrolling="no" allow="autoplay; fullscreen *; gamepad; midi"></iframe>`)});
const b=await browser(8664,['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']);
async function frame(p,seen){                                               // the game inside the frame is a page of its own to Chrome
  let t;for(let i=0;i<60&&!t;i++){t=(await(await fetch('http://127.0.0.1:8664/json')).json()).find(t=>t.type==='iframe'&&t.url.includes(':8662')&&!seen.has(t.id));await nap(100)}if(!t)throw Error('no frame');seen.add(t.id);
  const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const wait={},logs=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id)wait[m.id]?.(m);else if(m.method==='Runtime.exceptionThrown')logs.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text)};
  const cmd=(method,params={})=>new Promise(r=>{wait[++id]=r;ws.send(JSON.stringify({id,method,params}))});await cmd('Runtime.enable');
  const run=async s=>(await cmd('Runtime.evaluate',{expression:s,awaitPromise:true,returnByValue:true})).result?.result?.value;
  const until=async(s,ms=12000)=>{const t0=Date.now();while(Date.now()-t0<ms){if(await run(`(()=>{try{return !!(${s})}catch(e){return false}})()`))return true;await nap(50)}return false};
  const hit=async js=>{const c=await run(`(()=>{const r=(${js}).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()`);await p.click(...c);await nap(400)};
  const enter=async()=>{if(!await until("!$('adults').hidden"))return false;await nap(400);await hit("$('picks').firstChild");await hit("[...$('picks').children].find(q=>{const[x,y]=$('at').textContent.match(/\\d+/g).map(Number);return q.textContent==x*y})");return until('arrived')};
  return{run,until,hit,enter,logs};
}
try{
  const seen=new Set(),a=await b.page('http://localhost:8663/',{apart:true,w:960,h:720}),f=await frame(a,seen);
  ok('it asks for the age and opens',await f.enter());ok('he speaks',await f.until('talk.on')&&await nap(1500)===undefined&&await f.run('ac.state')==='running');
  const names=readdirSync(join(HERE,'voice')).map(f=>f.slice(0,-4)),sizes=Object.fromEntries(names.map(q=>[q,readFileSync(join(HERE,'voice',q+'.m4a')).length]));
  const wrong=await f.run(`(async()=>{const s=${JSON.stringify(sizes)},no=[];for(const q in s){const b=await(await fetch('voice/'+parseInt(q.slice(0,8),16)%800+'.bin')).arrayBuffer(),v=new DataView(b);let g=-1;for(let i=0;i<b.byteLength;){const n=v.getUint32(i+8);if(v.getBigUint64(i).toString(16).padStart(16,'0')===q){g=n;try{await ac.decodeAudioData(b.slice(i+12,i+12+n))}catch(e){g=-2}break}i+=12+n}if(g!==s[q])no.push(q)}return no.length})()`);
  ok('every recording is there and can be played',wrong===0,names.length+' recordings');
  await a.press('Space');ok('a key starts a climb',await f.until("G.mode==='play'"));await nap(500);const x0=await f.run('p.x');await a.down('ArrowRight');await nap(350);await a.up('ArrowRight');ok('walking',await f.run('p.x')!==x0);
  const y0=await f.run('p.y');await a.down('Space');await nap(180);const y1=await f.run('p.y');await a.up('Space');ok('jumping',y1!==y0);await a.press('ArrowDown');ok('the page around it does not scroll',await a.run('scrollY')===0);await a.shot('itch-play.png');
  await f.run("sheet('set')");ok('nothing about installing',!/Install|Home Screen/.test(await f.run("$('rows').textContent")));ok('full screen is offered',/Full screen/.test(await f.run("$('rows').textContent")));
  await a.run('location.reload()');await nap(500);const f1=await frame(a,new Set());await f1.until("$('begin')&&arrived!==undefined");ok('scores are kept',await f1.run("!!localStorage.getItem('crabtower.v1')"));
  // a frame that has no size at first
  const none0=new Set((await(await fetch('http://127.0.0.1:8664/json')).json()).filter(t=>t.type==='iframe').map(t=>t.id)),z=await b.page('http://localhost:8663/?size=0x0',{apart:true,w:960,h:720}),gz=await frame(z,none0);await nap(2500);
  await z.run("Object.assign(document.querySelector('iframe').style,{width:'960px',height:'720px'})");ok('it starts in a frame without a size',await gz.until("pane.w===960&&(!$('begin').hidden||!$('adults').hidden)"),await gz.run("pane.w+' '+innerWidth"));ok('without errors',!gz.logs.length,gz.logs[0]||'');await z.shot('itch-zero.png');await z.close();
  // two friends
  const p1=await b.page('http://localhost:8663/',{apart:true,w:960,h:720}),s2=new Set((await(await fetch('http://127.0.0.1:8664/json')).json()).filter(t=>t.type==='iframe').map(t=>t.id));void s2;
  await nap(1200);const every=async()=>(await(await fetch('http://127.0.0.1:8664/json')).json()).filter(t=>t.type==='iframe').map(t=>t.id),none=new Set(await every());await p1.close();await nap(500);
  const q1=await b.page('http://localhost:8663/',{apart:true,w:960,h:720}),g1=await frame(q1,none),q2=await b.page('http://localhost:8663/?bare&size=390x700',{apart:true,w:390,h:700}),g2=await frame(q2,none);
  const pass="save.seen=9;save.met=9;1";ok('both come in, one without any storage',(await g1.run('arrived')||await g1.until("!$('begin').hidden||!$('adults').hidden"))&&true);
  if(await g1.run("$('adults').hidden"))await g1.hit("$('begin')");else await g1.enter();await g2.enter();{const x=await g1.until('arrived'),y=await g2.until('arrived');ok('and are on the title',x&&y,x+' '+y)}await g1.run(pass);await g2.run(pass);
  await g1.run("sheet('race')");await nap(400);await g1.hit("$('open')");ok('a code',await g1.until('race.code'),await g1.run('race.code'));ok('the button copies the code',await g1.run("$('invite').textContent")==='Copy');
  const code=await g1.run('race.code');await g2.run("sheet('race')");await nap(300);await g2.run(`join('${code}')`);ok('they meet',await g1.until('race.crew.length===2')&&await g2.until("race.state==='room'"));
  await g1.hit("$('open')");ok('the race runs on both',await g1.until("race.on&&G.mode==='play'")&&await g2.until("race.on&&G.mode==='play'"));await nap(4500);await q1.shot('itch-race.png');await q2.shot('itch-phone.png');
  ok('nothing is missing',!lost.length,lost.slice(0,5).join());const odd=[f,f1,g1,g2].flatMap(q=>q.logs);ok('no errors',!odd.length,odd.slice(0,3).join('\n'));
}catch(e){ok('it ran to the end',false,e.stack)}
b.close();game.close();host.close();meet.close();console.log(bad?`${bad} of ${n} WRONG`:`all ${n} fine`,SHOTS);setTimeout(()=>process.exit(bad?1:0),600);
