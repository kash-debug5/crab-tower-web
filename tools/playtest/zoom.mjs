// The page has to stay put, whatever fingers, trackpads and keys do to it: node zoom.mjs zoom.  And it has to look right in windows that
// are too small or much too big for it, or after somebody enlarged the page in the browser: node zoom.mjs tiny
import {server,browser,nap} from './browser.mjs';const part=process.argv[2]||'zoom',port=part==='tiny'?8528:8526,s=await server(port),two=await Promise.all([browser(port+200),browser(port+400)]),T0=Date.now();let bad=0,n=0;
const ok=(what,fine,more='')=>{n++;if(!fine)bad++;console.log(((Date.now()-T0)/1000).toFixed(1).padStart(5),fine?'ok  ':'BAD ',what,more===''?'':'['+more+']')};
const save={v:2,seen:9,met:9,mute:true,name:3,pearls:128},CALM="sessionStorage.setItem('crabtower.adult','1');window.crabMeet='ws://127.0.0.1:9/x?key=x';";
const open=async(b,o,before='')=>{const p=await b.page(s.url,{save,...o,before:CALM+before});await p.until('arrived',15000);await nap(300);return p};
const Z='(document.documentElement.clientWidth/visualViewport.width)',calm=async(p,what)=>{const z=await p.run(Z);ok(what,Math.abs(z-1)<.01,z?.toFixed(2))};
// how far the game's edges are from the edges of what can be seen, on the glass
const EDGES="(()=>{const v=visualViewport,z="+Z+",r=document.querySelector('main').getBoundingClientRect();return[r.left-v.offsetLeft,r.top-v.offsetTop,r.right-v.offsetLeft-v.width,r.bottom-v.offsetTop-v.height].map(n=>Math.round(n*z*10)/10)})()",fills=q=>q?.every(n=>Math.abs(n)<=2);
// the middle of something: where it is on the glass, or where Chrome wants to be told to put a finger
const place=(p,js,z)=>p.run(`(()=>{const e=${js},r=e.getBoundingClientRect(),v=visualViewport,z=${z};return[(r.left+r.width/2-v.offsetLeft)*z,(r.top+r.height/2-v.offsetTop)*z]})()`),glass=(p,js)=>place(p,js,Z),aim=(p,js)=>place(p,js,1);
const strange=p=>p.logs.filter(l=>!/WebSocket|voice\/|AudioContext|vibrate/.test(l)).join(' | ').slice(0,200);

async function computer(b){
  const p=await open(b,{w:1280,h:720});
  await p.cmd('Input.synthesizePinchGesture',{x:640,y:400,scaleFactor:2.5,relativeSpeed:1600,gestureSourceType:'mouse'});await nap(250);await calm(p,'two fingers on a trackpad');
  await p.run("window.stopped=null;for(const t of['wheel','keydown'])addEventListener(t,e=>setTimeout(()=>stopped=e.defaultPrevented));0");
  await p.cmd('Input.dispatchMouseEvent',{type:'mouseWheel',x:600,y:300,deltaX:0,deltaY:-100,modifiers:2});await nap(120);ok('Ctrl and the mouse wheel are caught',await p.run('stopped')===true);
  const key=async(code,key,modifiers)=>{await p.run('stopped=null');await p.cmd('Input.dispatchKeyEvent',{type:'rawKeyDown',code,key,modifiers,windowsVirtualKeyCode:key==='0'?48:187});await nap(50);await p.cmd('Input.dispatchKeyEvent',{type:'keyUp',code,key,modifiers});return p.run('stopped')};
  const caught=[await key('Equal','+',4),await key('Equal','=',2),await key('Minus','-',4),await key('NumpadAdd','+',2),await key('BracketRight','+',4)];ok('Cmd or Ctrl with plus and minus are caught',caught.every(Boolean),caught.join());
  ok('Cmd and zero still work: they bring an enlarged page back',await key('Digit0','0',4)===false);
  for(const z of[1.3,2,3]){await p.cmd('Emulation.setPageScaleFactor',{pageScaleFactor:z});await nap(200);const q=await p.run(EDGES);ok(`the browser zooms anyway, to ${z}: the game fills the window`,Math.abs(await p.run(Z)-z)<.03&&fills(q),q)}
  const at=await glass(p,"$('go')"),S=await p.run('S');ok('nothing has changed its size',S===3,S);await p.cmd('Emulation.setPageScaleFactor',{pageScaleFactor:1});await nap(200);
  ok('back to normal without a trace',await p.run("!document.body.style.transform&&!document.documentElement.classList.contains('scaled')"));const now=await glass(p,"$('go')");ok('and the button was where it always is',Math.hypot(at[0]-now[0],at[1]-now[1])<2,at.map(Math.round));
  // twice in the same place means one thing: the second click must not press what has just appeared there
  const m=await p.mid('mrace');for(const c of[1,2]){await p.cmd('Input.dispatchMouseEvent',{type:'mousePressed',x:m[0],y:m[1],button:'left',clickCount:c});await p.cmd('Input.dispatchMouseEvent',{type:'mouseReleased',x:m[0],y:m[1],button:'left',clickCount:c});await nap(40)}
  await nap(200);ok('a double click opens a page once',await p.run("view==='race'&&race.state==='look'"),await p.run("view+' '+race.state"));
  ok('computer: nothing in the console',!strange(p),strange(p));await p.close();
}
async function phone(b,name,before,locked){                                     // locked: does anything stop the zoom, or does the page have to put itself right?
  const p=await open(b,{w:390,h:664,scale:3,touch:true},before);
  if(before)await p.run("document.querySelector('meta[name=viewport]').content='width=device-width,initial-scale=1';document.head.append(Object.assign(document.createElement('style'),{textContent:'*{touch-action:auto!important}'}));0");await nap(100);
  const touch=(type,...f)=>p.cmd('Input.dispatchTouchEvent',{type,touchPoints:f.map(([x,y],id)=>({x,y,id}))});
  const spread=async(a,c)=>{await touch('touchStart',a,c);for(let i=1;i<=8;i++){await touch('touchMove',[a[0]-i*9,a[1]-i*6],[c[0]+i*9,c[1]+i*6]);await nap(16)}await touch('touchEnd');await nap(150)},twice=async(x,y)=>{await p.tap(x,y,20);await nap(50);await p.tap(x,y,20);await nap(320)};
  if(!locked){await spread([170,300],[215,340]);const z=await p.run(Z),q=await p.run(EDGES);ok(name+': the fingers do zoom, and the game fills the window all the same',z>1.2&&fills(q),z.toFixed(2)+' '+q);
    const[x,y]=await aim(p,"$('go')");await p.tap(x,y,30);ok(name+': a tap still finds its button',await p.until("G.mode==='play'",3000)>=0);await nap(200);ok(name+': and the climb fills the window, too',fills(await p.run(EDGES)),await p.run(EDGES));return p.close()}
  await spread([180,300],[210,330]);await twice(195,250);await calm(p,name+': title');
  for(const v of['crab','set','scores','goals','race']){await p.run(`sheet('${v}')`);await nap(80);await spread([180,250],[210,300]);await twice(195,300);await calm(p,`${name}: page "${v}"`);await p.run("home();sheet('')")}
  // the code keys: two fast taps on the same key are two digits, and the tap that opens a page does nothing else
  // but typing fast is fine: digits side by side, hit close to the edge between them
  await p.run("home();sheet('race');other();0");await nap(400);for(const[i,part]of[[0,.9],[1,.1],[1,.9],[2,.1],[4,.5]]){const q=await p.run(`(()=>{const r=$('digits').children[${i}].getBoundingClientRect();return[r.left+r.width*${part},r.top+r.height/2]})()`);await p.tap(...q,15);await nap(45)}
  ok(name+': every digit of fast typing counts',await p.run('race.typed')==='12235',await p.run('race.typed'));await p.run("quit();sheet('');0");await nap(400);
  await p.run("home();0");const m=await p.mid('mrace');await p.tap(...m,20);await nap(40);await p.tap(...m,20);await nap(250);ok(name+': a double tap opens a page once',await p.run("view==='race'&&race.state==='look'"),await p.run("view+' '+race.state"));
  await p.run('other()');await nap(80);const four=await aim(p,"[...$('digits').children].find(e=>e.textContent==='4')");for(let i=0;i<4;i++){await p.tap(...four,18);await nap(45)}await nap(120);ok(name+': four fast taps are four digits',await p.run('race.typed')==='4444',await p.run('race.typed'));await calm(p,name+': after typing');
  await p.run("quit();sheet('set')");await nap(100);await touch('touchStart',[195,520]);for(let y=510;y>250;y-=20){await touch('touchMove',[195,y]);await nap(16)}await touch('touchEnd');await nap(200);ok(name+': one finger still scrolls a long page',await p.run("$('sheet').scrollTop")>40,await p.run("$('sheet').scrollTop"));
  await p.run("home();sheet('');start(null)");await p.until("G.mode==='play'",4000);await p.run('p.inv=99;G.wait=99;0');await nap(500);const r=await p.mid('br'),j=await p.mid('bj'),x=await p.run('p.x');
  await touch('touchStart',r);await nap(250);await touch('touchStart',r,j);await nap(120);ok(name+': one thumb walks while the other one jumps',await p.run('p.x')>x+5&&await p.run('!p.on||p.vy<0'));await touch('touchEnd');await nap(500);
  await spread(r,j);for(let i=0;i<6;i++){await p.tap(...j,20);await nap(45)}await twice(195,250);await calm(p,name+': climbing');ok(name+': nothing in the console',!strange(p),strange(p));await p.close();
}
// What can be seen has to lie inside the window, and the buttons may not touch each other. A page that scrolls may hide some of its own.
const LOOK=`(()=>{const o=[],w=innerWidth,h=innerHeight,m=document.querySelector('main').getBoundingClientRect();if(Math.abs(m.left)+Math.abs(m.top)+Math.abs(m.right-w)+Math.abs(m.bottom-h)>2)o.push('the game is not as big as the window');
  if(pane.w<279||pane.h<453)o.push('believes in '+pane.w+'x'+pane.h);const all=[];
  for(const e of document.querySelectorAll('main button')){const r=e.getBoundingClientRect(),y=e.closest('.board');if(!r.width||e.closest('#title')&&view)continue;const name=e.id||e.textContent.slice(0,16);
    const words=document.createRange();words.selectNodeContents(e);if(words.getBoundingClientRect().width>r.width+1)o.push('cut '+name);if(r.left<-1||r.right>w+1||!y&&(r.top<-1||r.bottom>h+1))o.push('outside '+name);if(!y&&!$('end').offsetWidth&&!view)all.push([name,r])}
  for(const[a,r]of all)for(const[c,q]of all)if(a<c&&r.left<q.right-1&&q.left<r.right-1&&r.top<q.bottom-1&&q.top<r.bottom-1)o.push(a+' lies on '+c);
  const y=[$('sheet'),$('end')].find(e=>e.offsetWidth);if(y){const r=y.getBoundingClientRect();if(r.left<-1||r.top<-1||r.right>w+1||r.bottom>h+1)o.push('the page hangs out');if(y.scrollWidth>y.clientWidth+1)o.push('the page is too wide')}
  return o.join('; ')})()`;
async function tiny(b,w,h,scale,touch){
  const p=await open(b,{w,h,scale,touch}),id=`${w}x${h} at ${scale}`,wrong=[],see=async(what,js)=>{await p.run(js+';0');await nap(110);const o=await p.run(LOOK);if(o!=='')wrong.push(what+': '+o);if(o!==''||/title|climb|pause/.test(what))await p.shot(`tiny-${w}x${h}-${what}.png`)};
  await see('title','1');for(const v of['crab','set','scores','goals','race'])await see(v,`sheet('${v}')`);await p.run("sheet('')");await nap(80);
  const at=await p.mid('go');await(touch?p.tap(...at):p.click(...at));if(await p.until("G.mode==='play'",3000)<0)wrong.push('"Start climbing" does not start');
  await see('climb','p.inv=99;G.wait=99');await see('pause','pause()');await nap(250);if(!touch){const q=await p.mid('again');await p.click(...q);if(await p.until("G.mode==='play'",2000)<0)wrong.push('"Keep climbing" is out of reach')}
  const odd=strange(p);if(odd)wrong.push(odd);ok(`${id}: drawn at ${await p.run('Math.round(pane.scale*100)')} %, as if it were ${await p.run("pane.w+'x'+pane.h")}`,!wrong.length,wrong.join(' | '));await p.close();
}
// Phones can be told to ask for the desktop site, and big tablets do it by themselves. Then the page is laid out 980 wide and shown small.
// The game has to look as it does without that: everything in the same place on the glass.
async function desktopSite(b,w,h,scale){
  const PLACES=`(()=>{const v=visualViewport,s=v.scale,o={};for(const e of document.querySelectorAll('main,main button,main .row,#hh,#pts,#ga,h1,h2')){const r=e.getBoundingClientRect();if(!r.width)continue;let k=e.id||e.tagName+e.textContent.slice(0,12);while(o[k])k+='+';o[k]=[r.left-v.offsetLeft,r.top-v.offsetTop,r.width,r.height].map(n=>n*s)}return o})()`,seen=[];
  for(const meta of['','width=980']){
    const p=await open(b,{w,h,scale,touch:true},meta&&`new MutationObserver(l=>{for(const m of l)for(const n of m.addedNodes)if(n.name==='viewport')n.content='${meta}'}).observe(document,{childList:true,subtree:true});`),all=[await p.run(PLACES)];
    for(const js of["sheet('crab')","sheet('race')","sheet('');start(null);p.inv=99;G.wait=99","pause()"]){await p.run(js+';0');await nap(150);all.push(await p.run(PLACES))}
    await p.run("G.mode==='pause'&&unpause()");const q=await p.run('visualViewport.scale');seen.push({all,q,S:await p.run('S')});if(meta)await p.shot(`desktop-site-${w}.png`);await p.close();
  }
  const[x,y]=seen,off=[];x.all.forEach((o,i)=>{for(const k in o){const d=y.all[i][k]?Math.max(...o[k].map((n,j)=>Math.abs(n-y.all[i][k][j]))):99;if(d>1.5)off.push(`${i} ${k} ${d.toFixed(1)}`)}});
  ok(`${w}x${h} asking for the desktop site: shown at ${y.q.toFixed(2)}, everything in its usual place`,y.q<.9&&!off.length&&x.S===y.S,off.slice(0,5).join(', '));
}
const DEAF="for(const t of['touchstart','touchmove','touchend','gesturestart','gesturechange','dblclick'])addEventListener(t,e=>e.stopImmediatePropagation(),true);";
try{
  const jobs=part==='tiny'?[[640,360,4],[427,240,6],[256,144,10],[400,300,1],[700,300,2],[240,420,2],[260,900,2],[200,330,4,true],[195,332,6,true],[279,560,3,true],[3840,2017,1],[3840,1906,.5],[5120,2657,1]].map(q=>b=>tiny(b,...q))
    :[b=>phone(b,'phone','',true),b=>phone(b,'only the page itself can stop it','/* */',true),computer,b=>phone(b,'nothing stops it',DEAF,false),b=>desktopSite(b,390,664,3),b=>desktopSite(b,360,640,3),b=>desktopSite(b,800,1180,2)];
  await Promise.all(two.map(async b=>{while(jobs.length)await jobs.shift()(b)}));                               // two browsers share the work
}finally{for(const b of two)b.close();s.close()}
console.log(part,bad?bad+' of '+n+' WRONG':'all '+n+' fine',((Date.now()-T0)/1000).toFixed(0)+' s');process.exitCode=bad?1:0;
