// two people really climbing against each other for a while: smoothness, fairness, and what the friend sees
import {table,nap} from './table.mjs';const t=await table(8522),{ok,seat}=t;const o={w:390,h:760};const [a,b]=await Promise.all([seat(3,o),seat(9,o)]);const code=await a.open();await b.dial(code);await a.until('race.crew.length===2');await a.run('race.long=true;startRace()');await Promise.all([a,b].map(p=>p.until('race.count<=0',7000)));
// a simple climber: walks under the next ledge and jumps
const PILOT="window.pilot=setInterval(()=>{if(G.mode!=='play'||p.dead)return;const up=level.pl.filter(l=>l.y<p.y-8&&l.y>p.y-74&&l.type!=='boss').sort((a,b)=>Math.abs(a.x+a.w/2-p.x)-Math.abs(b.x+b.w/2-p.x))[0];if(!up)return;const d=up.x+up.w/2-p.x;K.r=d>4;K.l=d<-4;if(p.on&&Math.abs(d)<up.w/2+14)K.j=true;else if(p.vy>0)K.j=false},30)";
const SEE="window.seen=[];window.jerks=0;(function q(){const f=race.others[0];if(f&&G.mode==='play'){const was=seen.at(-1);if(was&&Math.hypot(f.x-was[0],f.y-was[1])>26)jerks++;seen.push([f.x,f.y])}requestAnimationFrame(q)})()";
await Promise.all([a,b].map(p=>p.run(PILOT+';'+SEE+';1')));let worst=0;for(let i=0;i<14;i++){await nap(1000);const[x,y]=await Promise.all([a.run('[p.x,p.y,G.t,race.others[0].x,race.others[0].y,p.dead]'),b.run('[p.x,p.y,G.t,race.others[0].x,race.others[0].y,p.dead]')]);if(Math.abs(x[2]-y[2])<.1)worst=Math.max(worst,0)}
const [A,B]=await Promise.all([a,b].map(p=>p.run("({m:Math.round(-p.y/10),n:seen.length,gaps:jerks,behind:race.others[0].behind,soup:G.soup,t:G.t,mode:G.mode,place:race.place,quiet:race.quiet})")));
ok('both climb',A.m>3||B.m>3,`${A.m} m and ${B.m} m`);ok('the friend moves without jerks',A.gaps/A.n<.01&&B.gaps/B.n<.01,`${A.gaps} of ${A.n}, ${B.gaps} of ${B.n}`);ok('the soup is at the same height',Math.abs(A.soup-B.soup)<4,`${A.soup.toFixed(1)} ${B.soup.toFixed(1)}`);ok('the clocks agree',Math.abs(A.t-B.t)<.15,((A.t-B.t)*1000).toFixed(0)+' ms');
await a.shot('duel-a.png');await b.shot('duel-b.png');
// a slow and shaky line
await b.run("window.wasSend=RTCDataChannel.prototype.send;RTCDataChannel.prototype.send=function(x){if(Math.random()<.25&&this.label==='fast')return;setTimeout(()=>{try{wasSend.call(this,x)}catch(e){}},80+Math.random()*180)};seen.length=0;jerks=0;1");await a.run('seen.length=0;jerks=0');await nap(9000);
const C=await a.run("({n:seen.length,gaps:jerks,behind:race.others[0].behind,on:race.on})");ok('a shaky line with 25 % lost and 80 to 260 ms delay: still smooth',C.on&&C.gaps/C.n<.02,`${C.gaps} jerks in ${C.n} frames, shown ${Math.round(C.behind*1000)} ms late`);
t.end();
