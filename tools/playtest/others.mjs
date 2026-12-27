// Other browsers can do less than Chrome. This takes away what they lack, goes through the whole game with what is left, and lets them
// race each other. It is no replacement for the real ones: CHROME=/path/to/brave (or Edge, Opera ...) runs every test in those.
import {table,nap} from './table.mjs';const t=await table(8524),{ok,seat}=t;
const gone=(home,...l)=>l.map(n=>`delete ${home}.${n};`).join('');
const NOISE="{HTMLCanvasElement.prototype.toDataURL=()=>'data:image/png;base64,AAAA';const can=CanvasRenderingContext2D.prototype,see=can.getImageData;can.getImageData=function(...a){const d=see.apply(this,a);for(let i=0;i<d.data.length;i++)d.data[i]=1+Math.random()*254;return d}}";
const FOX=gone('Navigator.prototype','connection','keyboard','vibrate','share','canShare','userAgentData','getInstalledRelatedApps')+gone('window','chrome','webkitAudioContext','webkitRTCPeerConnection','scheduler')+gone('Document.prototype','webkitFullscreenElement','webkitFullscreenEnabled')+gone('Element.prototype','webkitRequestFullscreen')+"addEventListener('beforeinstallprompt',e=>e.stopImmediatePropagation(),true);";
const OLD=gone('Array.prototype','at','findLast','toSorted')+gone('String.prototype','at','replaceAll')+gone('Element.prototype','replaceChildren','checkVisibility')+gone('Object','hasOwn','groupBy')+gone('window','structuredClone','visualViewport')+gone('Navigator.prototype','wakeLock')+gone('Crypto.prototype','randomUUID')+"CSS.supports=()=>false;document.addEventListener('DOMContentLoaded',()=>document.head.prepend(Object.assign(document.createElement('style'),{textContent:'body{height:130vh!important}'.replace('!important','')})));";
const APP=gone('Navigator.prototype','serviceWorker','clipboard','share','canShare','wakeLock','getGamepads','vibrate','storage')+gone('window','BroadcastChannel','RTCPeerConnection','webkitRTCPeerConnection','Notification')+"window.Worker=class{constructor(){throw Error('not here')}};for(const k of['fullscreenEnabled','webkitFullscreenEnabled'])Object.defineProperty(document,k,{value:false});";
const phone={w:390,h:664},UA='Mozilla/5.0 (Linux; Android 11; Phone) AppleWebKit/537.36 (KHTML, like Gecko) ';
const KINDS=[['Firefox on a computer',FOX,{w:1280,h:800,touch:false,ua:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:145.0) Gecko/20100101 Firefox/145.0'}],
  ['Firefox that hides from trackers',FOX+NOISE+gone('Navigator.prototype','serviceWorker'),{...phone,ua:'Mozilla/5.0 (Android 14; Mobile; rv:145.0) Gecko/145.0 Firefox/145.0'}],
  ['an engine from 2020',OLD,{...phone,ua:UA+'SamsungBrowser/14.0 Chrome/87.0.4280.141 Mobile Safari/537.36'}],
  ['a browser inside another app',APP,{...phone,ua:UA+'Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36 wv'}]];
const spot=(p,js)=>p.run(`(()=>{const r=(${js}).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()`);

const all=[];
for(const[name,less,o]of KINDS){
  const p=await seat(name,{...o,save:{adult:0,mute:false,name:all.length+4},before:less,begin:false}),hit=async js=>{const at=await spot(p,js);await(o.touch===false?p.click(...at):p.tap(...at,40));await nap(90)};all.push(p);p.on=hit;
  if(await p.until("!$('adults').hidden",15000)<0){ok(name+': the game loads',false,p.logs.join(' | '));continue}
  await hit("$('picks').firstChild");await p.run("window.right=(([x,y])=>x*y)($('at').textContent.match(/\\d+/g));0");await nap(400);await hit("[...$('picks').children].find(q=>q.textContent==right)");ok(name+': through the question for the age and in',await p.until('arrived',4000)>=0);await nap(400);
  ok('   sound is on',await p.until("ac?.state==='running'",3000)>=0,await p.run('ac?.state'));
  ok('   the game is as big as the window',await p.run("(()=>{const r=document.querySelector('main').getBoundingClientRect();return Math.abs(r.width-innerWidth)+Math.abs(r.height-innerHeight)<2})()"),await p.run("document.querySelector('main').getBoundingClientRect().height+' of '+innerHeight"));
  ok('   the small pictures are pictures',await p.run("getComputedStyle(document.documentElement).getPropertyValue('--pearl').includes('svg')"));
  const odd=[];for(const v of['crab','goals','scores','set','race']){await p.run(`sheet('${v}');0`);await nap(110);if(!await p.run("$('sheet').offsetWidth&&$('sheet').innerText.length>20"))odd.push(v)}ok('   every page opens',!odd.length,odd.join());
  await p.run("talk.on=false;sheet('');window.heard=0;const was=ac.createBufferSource;ac.createBufferSource=function(){heard++;return was.call(ac)};0");await nap(120);await hit("$('go')");ok('   the climb starts',await p.until("G.mode==='play'",3000)>=0);await p.run('p.inv=99;G.wait=99;0');await nap(200);
  const x=await p.run('p.x');
  if(o.touch===false){await p.down('ArrowRight');await nap(260);await p.press('Space',90);await nap(60)}else{const r=await spot(p,"$('br')"),j=await spot(p,"$('bj')"),send=(type,...l)=>p.cmd('Input.dispatchTouchEvent',{type,touchPoints:l.map(([x,y],id)=>({x,y,id}))});await send('touchStart',r);await nap(260);await send('touchStart',r,j);await nap(150)}
  ok('   he walks and jumps',await p.run('p.x')>x+5&&await p.run('!p.on||p.vy<0'));if(o.touch===false)await p.up('ArrowRight');else await p.cmd('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await nap(500);await hit("$('pz')");ok('   he pauses',await p.until("G.mode==='pause'",1500)>=0);await nap(650);await hit("$('again')");ok('   and goes on',await p.until("G.mode==='play'",1500)>=0);
  await p.run("home();sheet('');talk.on=talk.busy=false;0");await nap(300);await p.run("say(line('joke'));0");ok('   he can be heard, or at least read',await p.until("heard>0||talk.on",4000)>=0,await p.run('heard')+' sounds');await p.run("$('snd').click();0");
}
// all of them in one game, opened by an ordinary Chrome
const host=await seat('Chrome',{save:{name:1}}),code=await host.open(),[fox,strict,old,app]=all;
for(const p of[fox,strict,old]){await p.run("home();sheet('');0");await nap(80);await p.page();await p.on("$('other')");await nap(350);for(const d of code){await p.on(`[...$('digits').children].find(b=>b.textContent==='${d}')`)}}
ok('they all find the game with its code',await host.until('race.crew.length===4',12000)>=0,await host.crew());
await app.run("home();sheet('');0");await app.page();ok('without the means to connect, the page says so instead of failing',/cannot connect/.test(await app.news())&&!await app.run("$('open').offsetWidth+$('other').offsetWidth"),await app.news());
await app.run("sheet('');history.replaceState(null,'','?game=123456');0");ok('and an invitation leads to the same words',await app.run("invited()&&view==='race'")&&/cannot connect/.test(await app.news()));
await host.hit('open');const on=[];for(const p of[host,fox,strict,old])on.push(await p.until("race.on&&G.mode==='play'",5000)>=0);ok('and they race',on.every(Boolean),on.join());
await fox.until('race.count<=0',7000);const from=await host.run('race.others.length?1:0');await fox.down('ArrowRight');await nap(700);await fox.up('ArrowRight');ok('everybody sees the others move',from===1&&await host.until("race.others.some(q=>q.x>90||q.x<80)",3000)>=0,await host.run("race.others.map(q=>Math.round(q.x)).join()"));
t.end();
