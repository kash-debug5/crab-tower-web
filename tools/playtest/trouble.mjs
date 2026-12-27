// trouble on the line
import {table,nap} from './table.mjs';const t=await table(8513),{ok,seat,m}=t;
const [a,b,g]=await Promise.all([seat(0),seat(4),seat(6)]);
m.down=true;await a.page();await a.hit('open');ok('no server: it says so',await a.until("/I keep trying/.test($('news').textContent)",6000)>=0,await a.news());m.down=false;ok('and gets a code once it is back',await a.until('race.code',9000)>=0);const code=await a.run('race.code');
await Promise.all([b.dial(code),g.dial(code)]);await a.until('race.crew.length===3');
m.cut('q7x2m-'+code);await nap(1200);ok('the host calls the server again with the same code',m.ids.has('q7x2m-'+code)&&await a.run('race.code')===code);
await a.hit('open');await Promise.all([a,b,g].map(p=>p.until('race.on&&race.count<=0',7000)));
const B=await b.run('race.me');
// the line of a friend breaks in the middle of the race
await b.run("(()=>{const l=level.pl.filter(l=>l.type==='stone'&&l.spring===undefined&&l.y<G.soup-200)[1];Object.assign(p,{x:l.x+l.w/2,y:l.y-4,vx:0,vy:0,on:null})})()");await nap(500);const y=await b.run('p.y');
const was=await b.run('race.link');await a.run(`meet.drop(crabNo(${B}).link)`);const t1=Date.now();ok('a broken line in the race is mended',await b.until(`race.link>${was}&&race.on`,9000)>=0,((Date.now()-t1)/1000).toFixed(1)+' s');
await nap(700);ok('he is still where he was, and in the race',await b.run('race.on&&G.mode==="play"')&&Math.abs(await b.run('p.y')-y)<2&&await a.run(`race.crew.length===3&&!crabNo(${B}).bench`));ok('and the others see him there',Math.abs(await a.run(`crabNo(${B}).y`)-y)<3);
// a hidden tab goes on racing
await b.run("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});window.keepRaf=requestAnimationFrame;window.requestAnimationFrame=()=>0;document.dispatchEvent(new Event('visibilitychange'))");await nap(1500);
const t2=await b.run('G.t');await nap(1000);const t3=await b.run('G.t');ok('another tab in front: the clock goes on',Math.abs(t3-t2-1)<.25,(t3-t2).toFixed(2)+' s in one');ok('and the host still hears him',await a.run(`crabNo(${B}).quiet`)<1);
await b.run("Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});window.requestAnimationFrame=window.keepRaf;document.dispatchEvent(new Event('visibilitychange'));requestAnimationFrame(n=>{last=n;frame(n)})");await nap(400);ok('and drawing works again',await b.run("race.on&&G.mode==='play'"));
// a device dies without a word
const t4=Date.now();await g.close();ok('a device that dies is let go',await a.until('race.crew.length===2',20000)>=0,((Date.now()-t4)/1000).toFixed(1)+' s');ok('and the race goes on',await a.run('race.on&&!race.done'));
// the host dies
const t5=Date.now();await a.close();ok('the host dies: the friend is told, and it knocks again',await b.until("race.state==='join'&&race.again||/lost/i.test($('brag').textContent+$('news').textContent)&&view==='race'",75000)>=0,((Date.now()-t5)/1000).toFixed(1)+' s '+await b.news());
for(const p of[a,b,g])p.logs.splice(0,99,...p.logs.filter(l=>!/WebSocket connection/.test(l)));t.end();
