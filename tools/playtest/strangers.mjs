// strangers who send garbage
import {table,nap} from './table.mjs';const t=await table(8516),{ok,seat}=t;const [h,g]=await Promise.all([seat('host'),seat('guest')]);await h.run("race.state");
const SETUP="meet.open=meet.join=meet.close=()=>{};meet.all=meet.to=m=>{};";await h.run(SETUP+"meet.drop=()=>{};sheet('race');openRoom();party({k:'code',code:'123456',key:'k'});1");
const FUZZ=n=>`(()=>{const junk=[null,undefined,NaN,Infinity,-1e99,1e99,'x','<img src=x onerror=window.HACKED=1>',[],{},[[[]]],true,-1,3.5,'__proto__',{length:9},[null],()=>1,'a'.repeat(3000)],pick=()=>junk[Math.floor(Math.random()*junk.length)];
  const kinds=['hi','s','hop','say','ice','top','bye','room','go','w','end','no','__proto__','constructor',''];let thrown=[];
  for(let i=0;i<${n};i++){const m=[Math.random()<.95?kinds[Math.floor(Math.random()*kinds.length)]:pick(),...Array.from({length:Math.floor(Math.random()*9)},pick)];try{party({k:'got',id:Math.floor(Math.random()*6),m:JSON.parse(JSON.stringify(m))})}catch(e){thrown.push(m[0]+': '+e.message)}}
  return [...new Set(thrown)].join(' | ')})()`;
ok('a host survives 4000 garbage messages',await h.run(FUZZ(4000))==='',await h.run(FUZZ(400)));ok('nobody got in with them',await h.run('race.crew.length<=4&&race.crew.every(q=>NAMES[q.name]&&Number.isFinite(q.x)&&SHELLS[q.wear.shell])'));
// a friend who got in properly and then sends garbage, in the room and in a race
const HI=`party({k:'got',id:7,m:['hi',version(),4,[1,1,1,0],'abcdefghijklmnopqrst',false]})`;await h.run(`for(const q of[...race.crew])if(q.id)farewell(q);race.crew.length>1||${HI}`);ok('a real one gets in',await h.run('race.crew.length')===2,await h.crew());
await h.run('startRace()');await nap(300);const F2=n=>FUZZ(n).replace('id:Math.floor(Math.random()*6)','id:7').replace("'bye',","");ok('garbage from inside the race',await h.run(F2(4000))==='');await nap(700);
ok('the race still makes sense',await h.run("race.others.every(q=>[q.x,q.y,q.vx,q.vy].every(Number.isFinite))&&Number.isFinite(G.soup)&&Number.isFinite(p.x)&&Number.isFinite(G.t)"),await h.run("JSON.stringify([G.mode,race.on,race.done,G.t,G.soup])"));
ok('no code from outside runs',await h.run('window.HACKED===undefined&&!document.querySelector("img[src=x]")'));
// a guest whose host sends garbage
await g.run(SETUP+"sheet('race');join('123456');party({k:'up',id:1});1");await g.run(`party({k:'got',id:1,m:['room',1,[[0,3,[0,0,0,0],0,false],[1,4,[1,0,0,0],0,false]],false,false]})`);ok('a guest in a room',await g.state()==='room');
const F3=n=>FUZZ(n).replace("'bye',","").replace("'no',","").replace('id:Math.floor(Math.random()*6)','id:1');ok('garbage from the host',await g.run(F3(3000))==='');await nap(300);
await g.run(`party({k:'got',id:1,m:['room',1,[[0,3,[0,0,0,0],0,false],[1,4,[1,0,0,0],0,false]],false,false]});party({k:'got',id:1,m:['go',3,2,[0,1]]})`);await nap(300);ok('the race starts',await g.run("race.on&&G.mode==='play'"));ok('garbage in the race',await g.run(F3(3000).replace("'end',",""))==='');await nap(600);
ok('and he can still play',await g.run("Number.isFinite(p.x+p.y+G.t+G.soup)&&race.others.every(q=>Number.isFinite(q.x+q.y))&&race.crew.every(q=>NAMES[q.name])"),await g.run("JSON.stringify([G.mode,race.state,race.on,G.soup,G.t])"));ok('no code from outside runs here either',await g.run('window.HACKED===undefined&&!document.querySelector("img[src=x]")'));
t.end();
