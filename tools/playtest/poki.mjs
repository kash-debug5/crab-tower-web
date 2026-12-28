// The copy for Poki, with a stand-in for Poki's own script: node tools/poki.mjs && node tools/playtest/poki.mjs
// And the one for a website of its own:                     node tools/poki.mjs web && node tools/playtest/poki.mjs web
import {browser,nap,SHOTS} from './browser.mjs';import {createServer} from 'node:http';import {readFileSync,existsSync,readdirSync} from 'node:fs';import {join} from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=fileURLToPath(new URL('../..',import.meta.url)),WEB=process.argv[2]==='web',GAME=join(HERE,WEB?'poki/web':'poki/game'),TYPES={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',png:'image/png',m4a:'audio/mp4'},lost=[];let bad=0,n=0;
const ok=(what,yes,more='')=>{n++;if(!yes)bad++;console.log(yes?'  ok   ':'  BAD  ',what,yes?'':more)};
const FAKE=`window.said=[];window.PokiSDK={init:()=>window.blocked?Promise.reject():Promise.resolve(),gameLoadingFinished(){said.push('loaded')},gameplayStart(){said.push('start')},gameplayStop(){said.push('stop')},
  commercialBreak(f){said.push('ad');f();return new Promise(r=>{window.over=()=>{said.push('over');r()}})}};`;
const s=createServer((q,r)=>{const u=new URL(q.url,'http://x'),f=join(GAME,u.pathname==='/'?'index.html':u.pathname),send=(d,t)=>{r.writeHead(200,{'content-type':t});r.end(d)};
  if(u.pathname==='/sdk.js')return send(FAKE,TYPES.js);if(u.pathname==='/host')return send('<body style="margin:0;height:3000px"><iframe src="/" width="836" height="470" style="border:0" allow="autoplay"></iframe>',TYPES.html);
  if(!existsSync(f)){if(u.pathname!=='/favicon.ico')lost.push(u.pathname);r.writeHead(404);return r.end()}
  send(u.pathname==='/web/poki.js'?readFileSync(f,'utf8').replace(/https:\/\/game-cdn\.poki\.com[^']+/,'/sdk.js'):readFileSync(f),TYPES[f.split('.').pop()]||'application/octet-stream')});
await new Promise(r=>s.listen(8671,'127.0.0.1',r));const at='http://localhost:8671/',b=await browser(8672,['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']);
// Notes every try to reach somebody else.
const SPY="window.calls=[];for(const k of['WebSocket','RTCPeerConnection']){const w=window[k];window[k]=function(...a){calls.push(k+' '+a[0]);return new w(...a)}}";
const enter=async p=>{const came=await p.until("!$('begin').hidden",15000);await p.press('Enter');if(came<0||await p.until('arrived')<0)throw Error('it does not open: '+p.logs[0]);return true},said=p=>p.run('said.join()');
const quit=async p=>{ok('no errors',!p.logs.length,p.logs.slice(0,3).join('\n'));await p.close()};
async function whole(){
  const p=await b.page(at,{apart:true,w:836,h:470,before:SPY});ok('it opens without asking for an age',await enter(p)&&await p.run("!document.getElementById('adults')"));ok('Poki hears that it has loaded',await said(p)==='loaded',await said(p));
  ok('no button for friends',await p.run("$('mrace').hidden"));ok('no 18+ anywhere',await p.run("[...document.querySelectorAll('*')].every(e=>![getComputedStyle(e,'::after').content,getComputedStyle(e,'::before').content,e.childElementCount?'':e.textContent].some(t=>/18/.test(t)))"));await nap(900);await p.shot('poki-title.png');
  await p.until('talk.on',9000);ok('he tells a joke, with his voice',await p.run("talk.on&&[...LINES.joke,...LINES.confess].includes(talk.s)&&voiced()"),await p.run('talk.s'));
  await p.press('Enter');ok('a climb starts without an advertisement',await p.until("G.mode==='play'")>=0&&!/ad|start/.test((await said(p)).replace('loaded','')),await said(p));
  await p.press('ArrowRight',300);ok('the first key counts as playing',await said(p)==='loaded,start',await said(p));await p.press('Space',150);await p.shot('poki-play.png');
  await p.press('KeyP');ok('a pause stops it',await said(p)==='loaded,start,stop',await said(p));await p.press('KeyP');await p.press('ArrowLeft',100);ok('and it goes on',(await said(p)).endsWith('stop,start'),await said(p));
  await p.run('G.hearts=1;p.inv=0;p.bub=false;G.rave=G.frost=0;hurt(1,"gull")');ok('he falls',await p.until("G.mode==='dead'",9000)>=0);ok('playing stops once',(await said(p)).endsWith('start,stop'),await said(p));await p.shot('poki-end.png');await nap(600);
  await p.run("$('again').click()");ok('an advertisement before the next climb',await p.until("said.at(-1)==='ad'")>=0&&await p.run("G.mode")==='dead');await nap(200);ok('the game is silent meanwhile',await p.run("ac.state==='suspended'&&!talk.on"),await p.run('ac.state'));
  await p.press('Enter');await p.press('Space');ok('and keys do nothing',await p.run("G.mode==='dead'&&said.filter(q=>q==='ad').length===1"));
  await p.run('over()');ok('then the climb starts, with sound',await p.until("G.mode==='play'&&ac.state==='running'")>=0,await p.run("G.mode+ac.state"));await p.press('ArrowRight',100);ok('and counts as playing',(await said(p)).endsWith('ad,over,start'),await said(p));
  await p.run("home();sheet('set')");await nap(200);ok('nothing about age in the settings',!/age|adult/i.test(await p.run("$('v-set').innerText")),await p.run("$('v-set').innerText"));await p.run("sheet('privacy')");ok('the privacy page is about Poki',/Poki/.test(await p.run("$('policy').textContent"))&&!/adult|GitHub|PeerJS/.test(await p.run("$('policy').textContent")));
  await p.run("sheet('goals');aim=1;goalsPage()");ok('no achievement needs friends',!/friend/i.test(await p.run("$('fts').textContent")));
  const far=await p.run("[...calls,...performance.getEntriesByType('resource').map(q=>q.name).filter(q=>!q.startsWith(location.origin)&&!/^(data|blob):/.test(q))].join()");ok('it reaches nobody else',far==='',far);await quit(p);
}
async function lines(){
  const p=await b.page(at,{apart:true,w:836,h:470});await enter(p);
  ok('every line has its voice',await p.run("(async()=>{const l=new TextEncoder(),name=t=>{let h=0xcbf29ce484222325n;for(const b of l.encode(t))h=(h^BigInt(b))*0x100000001b3n&0xffffffffffffffffn;return h.toString(16).padStart(16,'0')};for(const t of Object.values(LINES).flat()){const r=await fetch('voice/'+name(t)+'.m4a');if(!r.ok)return t;try{await ac.decodeAudioData(await r.arrayBuffer())}catch(e){return t}}return''})()")==='');
  ok('every remark works, with and without lines',await p.run("(()=>{G.mode='play';p.dead=0;save.seen=9;for(const k in LINES){talk.quiet=0;const r=quip(k,1,true);if(r!==LINES[k].length>0)return k}G.mode='title';return''})()")==='');await quit(p);
}
async function bare(){                                                      // an ad blocker, and no storage
  const p=await b.page(at,{apart:true,w:640,h:360,before:"window.blocked=true;for(const k of['localStorage','sessionStorage'])Object.defineProperty(window,k,{get(){throw new DOMException('no','SecurityError')}});"});ok('with an ad blocker and without storage it opens',await enter(p));
  await p.press('Enter');ok('and plays',await p.until("G.mode==='play'")>=0);await p.press('ArrowRight',200);await p.shot('poki-640.png');await quit(p);
  const q=await b.page(at,{apart:true,w:1031,h:580,before:"Object.defineProperty(window,'PokiSDK',{value:undefined,writable:false})"});await enter(q);await q.press('Enter');ok("without Poki's script it plays too",await q.until("G.mode==='play'")>=0);await nap(300);await q.shot('poki-1031.png');await q.close();
}
async function phone(){
  const p=await b.page(at,{apart:true,w:390,h:844,scale:2,touch:true});await p.until("!$('begin').hidden",15000);await p.tap(...await p.mid('begin'));await p.until('arrived');await nap(900);await p.shot('poki-phone.png');await p.tap(...await p.mid('go'));ok('it plays on a phone',await p.until("G.mode==='play'&&!$('pad').hidden")>=0);
  await nap(300);await p.tap(...await p.mid('bj'),150);ok('and a touch counts as playing',(await said(p)).endsWith('start'),await said(p));await quit(p);
  const h=await b.page(at+'host',{apart:true,w:900,h:600});await nap(2500);await h.cmd('Input.dispatchMouseEvent',{type:'mouseWheel',x:400,y:200,deltaX:0,deltaY:400});await nap(400);ok('the page around it does not scroll',await h.run('scrollY')===0,await h.run('scrollY'));await h.close();
}
async function site(){
  const p=await b.page(at,{apart:true,w:1280,h:720,before:SPY});ok('it opens',await enter(p));await p.press('Enter');ok('a climb starts',await p.until("G.mode==='play'")>=0);await p.press('ArrowRight',300);
  await p.run('G.hearts=1;p.inv=0;p.bub=false;G.rave=G.frost=0;hurt(1,"gull")');await p.until("G.mode==='dead'",9000);await p.run("$('again').click()");ok('and the next one without an advertisement',await p.until("G.mode==='play'")>=0);
  ok("Poki's script is not there",await p.run("!window.PokiSDK&&![...document.scripts].some(q=>/poki\\.com/.test(q.src))"));await p.run("home();sheet('privacy')");ok('the privacy page is about the website',await p.run("!/Poki|adult/.test($('policy').textContent)"));
  const far=await p.run("[...calls,...performance.getEntriesByType('resource').map(q=>q.name).filter(q=>!q.startsWith(location.origin)&&!/^(data|blob):/.test(q))].join()");ok('it reaches nobody else',far==='',far);await quit(p);
}
try{await Promise.all(WEB?[site(),lines()]:[whole(),lines(),bare(),phone()])}catch(e){ok('it ran to the end',false,e.stack)}
ok('nothing is missing',!lost.length,lost.slice(0,5).join());b.close();s.close();console.log(bad?`${bad} of ${n} WRONG`:`all ${n} fine`,SHOTS);setTimeout(()=>process.exit(bad?1:0),600);
