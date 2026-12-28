// He finishes every line. Whatever comes up while he talks waits for its turn, and only dying, a pause and the sound switch stop him.
// This takes the real recordings and real time, because that is the only way to hear whether one of them was cut off.
import {table,nap} from './table.mjs';import {readFileSync} from 'node:fs';const t=await table(8520),{ok,seat}=t;
// writes down when a recording starts and how much of it was played
const EAR=`(()=>{const B=(window.BaseAudioContext||AudioContext).prototype,dec=B.decodeAudioData,mk=B.createBufferSource;window.heard=[];
  B.decodeAudioData=async function(...a){const r=await dec.apply(this,a);r.voice=true;return r};
  B.createBufferSource=function(){const c=this,s=mk.call(c),go=s.start,no=s.stop;let e=null;
    s.start=function(...a){if(s.buffer?.voice){e={text:talk.s,len:s.buffer.duration,skip:a[1]||0,at:c.currentTime,end:0};heard.push(e)}return go.apply(s,a)};
    s.stop=function(...a){if(e&&!e.end){e.end=e.skip+c.currentTime-e.at;if(e.end<e.len-.1){e.cut=true;e.dead=!!p.dead;e.held=talk.held;e.by=talk.s}}return no.apply(s,a)};return s}})();`;
const PILOT=/var pilot=[\s\S]*?\n {6}\}\};/.exec(readFileSync(new URL('climb.mjs',import.meta.url),'utf8'))[0].replace(/const risk=[^;]*;/,'const risk=false;');      // this one jumps right into the gulls
const come=async(name,o={})=>{const p=await seat(name,{touch:false,begin:false,save:{mute:false,voice:true},before:EAR,...o});await p.until("document.querySelector('#load.set')",15000);await p.press('Enter');await p.until("arrived&&ac?.state==='running'",6000);return p};
const talking="talk.busy&&heard.length&&!heard.at(-1).end&&ac.currentTime-heard.at(-1).at<heard.at(-1).len-.4",cuts="heard.filter(e=>e.cut&&!e.held).length",LONG="[...LINES.joke].sort((a,b)=>b.length-a.length)[0]";
const again=(p,js)=>p.run(`hush();talk.quiet=0;talk.next=99;heard.length=0;${js};0`);

async function pages(){
  const p=await come(1);await again(p,`tell(${LONG})`);ok('he tells a joke',await p.until(talking,4000)>=0);
  await p.run('chat()');await nap(200);await p.run("sheet('goals')");await nap(200);await p.run("sheet('')");await nap(200);ok('poked, and off to the goals and back: he goes on',await p.run(`${talking}&&heard.length===1`));
  await p.run('start(null)');await nap(400);ok('a climb starts: he goes on',await p.run(`G.mode==='play'&&heard.length===1&&!${cuts}`));
  ok('and only then has he a word about it',await p.until('heard.length>1',14000)>=0&&await p.run(`!${cuts}&&heard[0].at+heard[0].len<=heard[1].at+.1`),await p.run('(heard[1].at-heard[0].at-heard[0].len).toFixed(2)')+' s later');
}
async function pauses(){
  const p=await come(2);await p.run('start({n:2,cp:1,time:0,got:[],shells:[],score:0,topm:90,id:1})');await again(p,`G.wait=99;say(${LONG})`);await p.until(talking,4000);await nap(900);
  await p.run('pause()');await nap(60);const quiet=await p.run("heard[0].cut&&heard[0].held&&$('say').hidden");await nap(1500);ok('a pause silences him at once',quiet&&await p.run('heard.length')===1);
  await p.run("$('again').onclick()");ok('afterwards he goes on from there',await p.until('heard.length===2',1500)>=0&&await p.run('Math.abs(heard[1].skip-heard[0].end)<.2&&heard[1].text===heard[0].text'),await p.run('heard[1]?.skip.toFixed(2)')+' s into it');
  ok('to the end',await p.until('!talk.busy',9000)>=0&&await p.run('!heard[1].cut&&heard.length===2'));
  await again(p,`ui('title');say(${LONG})`);await p.until(talking,4000);await nap(500);const hide=on=>p.run(`Object.defineProperty(document,'hidden',{value:${on},configurable:true});document.dispatchEvent(new Event('visibilitychange'));0`);
  await hide(true);await nap(900);const still=await p.run('[heard.length,heard[0].cut,ac.state].join()');await hide(false);ok('another tab: silence, and back here he goes on',still==='1,true,suspended'&&await p.until('heard.length===2',2500)>=0&&await p.run('heard[1].skip>.2'),still);
  await p.run('mute()');await nap(100);ok('the sound switch silences him for good',await p.run('!talk.on&&!talk.busy&&heard[1].end>0'));
}
// robots in a hurry: they run into everything, and press "Play again" and "Next tower" the moment they can
async function climbs(n,i){
  const p=await come(3+i),who=`tower ${n}`;await p.run(`var DT=1/120;${PILOT};(()=>{const S=step;let fly=pilot(${[.1,.25][i%2]}),wait=0;step=h=>{if(G.mode==='play'){wait=0;fly()}else if((wait+=h)>.7&&!$('end').hidden){wait=0;$('again').onclick();fly=pilot(.1)}S(h)};heard.length=0;start({n:${n},cp:${i%3},time:0,got:[],shells:[],score:0,topm:0,id:1})})();0`);
  await nap(38000);const r=JSON.parse(await p.run("JSON.stringify(heard.filter(e=>e.cut&&!e.dead).map(e=>[e.text,e.by]))"));ok(`${who}, climbed in a hurry: every line to its end`,!r.length&&await p.run('heard.length')>3,await p.run('heard.length')+' lines'+(r.length?', cut off: '+JSON.stringify(r.slice(0,3)):''));
}
async function race(){
  const a=await come(8),b=await come(9),code=await a.open();await b.page();await b.run(`join('${code}');0`);await a.until('race.crew.length===2',8000);
  for(const p of[a,b])await p.run(`var DT=1/120;${PILOT};(()=>{const S=step,fly=pilot(${p===a?.12:.3});step=h=>{if(G.mode==='play')fly();S(h)}})();0`);await a.run('heard.length=0;startRace();0');await nap(27000);
  const r=await Promise.all([a,b].map(async p=>JSON.parse(await p.run("JSON.stringify([heard.length,heard.filter(e=>e.cut&&!e.dead).map(e=>[e.text,e.by])])"))));ok('a race: trash talk to the end of the line',r.every(q=>q[0]>2&&!q[1].length),r.map(q=>q[0]+' lines'+(q[1].length?' '+JSON.stringify(q[1].slice(0,2)):'')).join(', '));
}
await Promise.all([pages(),pauses(),race(),...[2,4,7,11].map(climbs)]);
t.end();
