// whole races between three players
import {table,nap} from './table.mjs';const t=await table(8512),{ok,seat,m}=t;
const [a,b,c]=await Promise.all([seat(0),seat(4),seat(8)]);const code=await a.open();await Promise.all([b.dial(code),c.dial(code)]);await a.until('race.crew.length===3');await nap(200);
await a.hit('open');const on=await Promise.all([a,b,c].map(p=>p.until("race.on&&G.mode==='play'",3000)));ok('Start starts the race for everybody',on.every(x=>x>=0));
const tower=await Promise.all([a,b,c].map(p=>p.run("[G.n,G.cp,level.pl.length].join()")));ok('in the same tower',new Set(tower).size===1,tower[0]);
await nap(1500);const clocks=await Promise.all([a,b,c].map(p=>p.run('G.t-performance.timeOrigin/1000-performance.now()/1000')));ok('the clocks agree',Math.max(...clocks)-Math.min(...clocks)<.15,((Math.max(...clocks)-Math.min(...clocks))*1000).toFixed(0)+' ms apart');
await Promise.all([a,b,c].map(p=>p.until('race.count<=0',6000)));await a.shot('race-a.png');
const x0=await b.run("crabNo(0).x");await a.run('K.r=true');await nap(700);await a.run('K.r=false');await nap(500);const x1=await b.run('crabNo(0).x'),xa=await a.run('p.x');ok('the others see him walk',x1-x0>15&&Math.abs(x1-xa)<2.5,`${x0.toFixed(0)} to ${x1.toFixed(0)}, he is at ${xa.toFixed(0)}`);
ok('delay on the line',await b.run('crabNo(0).behind')<.36,'shown '+Math.round(await b.run('crabNo(0).behind')*1000)+' ms late');
// trampoline: the host stands still, the friend drops on him
await nap(500);await b.run("(()=>{const q=crabNo(0);Object.assign(p,{x:q.x,y:q.y-22,vx:0,vy:60,on:null})})()");ok('landing on a friend who stands still: up you go',await b.until('p.vy<-300',1500)>=0&&await b.run('save.sum.bounces')>0);
ok('and the one below feels it',await a.until('p.rig.sv!==0',900)>=0);
// a remark travels as a number. He gets off his friend first, because the one below complains about every bounce
await b.run("(()=>{const q=crabNo(0),l=level.pl.filter(l=>l.type==='stone'&&l.spring===undefined&&l.y<q.y-60).sort((a,b)=>b.y-a.y)[0];Object.assign(p,{x:l.x+l.w/2,y:l.y-2,vx:0,vy:0,on:null})})()");await a.run('hush()');await b.run("hush();say(LINES.taunt[0])");await b.run('G.mode');ok('trash talk arrives',await a.until("race.yell&&!$('yell').hidden&&$('yell').textContent.length>9",6000)>=0,await a.run("$('yell').textContent"));
// race menu
await b.press('KeyP');await nap(200);ok('the race menu shows the code',await b.run("!$('end').hidden&&$('end').textContent").then(s=>s?.includes(code.slice(0,3)+' '+code.slice(3))));ok('and the others go on',await a.run("G.mode==='play'&&!race.menu"));await b.press('KeyP');await nap(200);ok('back into the race',await b.run("G.mode==='play'&&!race.menu"));
// the lamp
await c.run("Object.assign(p,{x:88,y:TOP-1,vy:10,vx:0,on:null})");const fin=await Promise.all([a,b,c].map(p=>p.until("race.done&&G.mode==='won'",4000)));ok('somebody reaches the lamp: over for everybody',fin.every(x=>x>=0),fin.join());
ok('the same winner everywhere',new Set(await Promise.all([a,b,c].map(p=>p.run('race.winner+":"+race.order.join()')))).size===1,await a.run('race.winner+":"+race.order.join()'));
await nap(2100);ok('results are on the page',await a.run("!$('end').hidden&&$('list').textContent").then(s=>/1 win/.test(s)),await a.run("$('eh').textContent+' '+$('again').textContent"));ok('the friends wait for the host',/Waiting for/.test(await b.run("$('again').textContent")));await a.shot('race-b.png');await c.shot('race-c.png');
await a.hit('again');ok('next race',(await Promise.all([a,b,c].map(p=>p.until("race.on&&!race.done&&G.mode==='play'",3000)))).every(x=>x>=0));ok('wins are kept',await b.crew()===await a.crew()&&/:1/.test(await a.crew()),await a.crew());
// one leaves in the middle, then the other
await nap(300);await c.run("home()");ok('one leaves in the middle: the race goes on',await a.until('race.crew.length===2',3000)>=0&&await a.run('race.on&&!race.done'));
await b.run('home()');ok('the last friend leaves: back to the room, same code',await a.until("race.trouble==='empty'",3000)>=0&&await a.run("view==='race'&&race.code")===code,await a.news());
ok('and friends can come back into it',(await b.dial(code),await b.until("race.state==='room'",6000)>=0));
t.end();
