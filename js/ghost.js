/* ---------- the ghost ---------- */
// In single play the best recorded climb plays along: a pale crab that does what the player once did. Every climb is written
// down in legs, from one flag to the next, ten samples a second. Both start a leg at the same moment, so the ghost waits at a
// flag it reaches first, and turns up beside the player when it comes second. Races between friends have no ghost.
const GHOST='crabtower.ghost',BEAT=.1,PALE='#d8f6fb';
const LONG=3000,MANY=80;                         // samples in a leg and legs in a climb: what goes on for longer is not kept
// best: the climb that haunts. run: the one going on now. q: the ghost on screen. t: the clock of this leg, which starts (go) with the first move.
const ghost={best:null,run:null,q:null,key:'',log:null,t:0,due:0,go:false,lead:0,slain:false,word:''};
// A climb on paper: {id, s: score, n, m: how far, w: what he wore, won: he beat his ghost, legs: {'1.0': samples, then a ! if he made it to the flag}}
const ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',DIGIT=new Uint8Array(128);[...ABC].forEach((c,i)=>DIGIT[c.charCodeAt(0)]=i);
const legKey=(n,z)=>n+'.'+z;
const MARK=(()=>{let h=7;const s=JSON.stringify([1,4,8].map(n=>build(n).pl));for(let i=0;i<s.length;i++)h=Math.imul(h,31)+s.charCodeAt(i)|0;return h})();      // other towers need other ghosts
try{
  const was=window.nativeGhost||JSON.parse(localStorage.getItem(GHOST)||'null');
  const read=o=>o&&Number.isFinite(o.id)?{id:o.id,s:real(o.s,0,1e9),n:real(o.n,1,1e4),m:real(o.m,0,-TOP/10),w:dress(clothes(o.w)),won:o.won?1:0,
    legs:Object.fromEntries(Object.entries(o.legs||{}).filter(([k,v])=>/^\d+\.[0-3]$/.test(k)&&typeof v==='string'&&/^([\w-]{5})+!?$/.test(v)).slice(0,MANY))}:null;
  if(was&&was.mark===MARK){
    if(was.towers!==LAYOUTS)for(const o of[was.best,was.run])for(const k in o?.legs)if(parseInt(k)>10)delete o.legs[k];      // from when the towers after the tenth looked different
    ghost.best=read(was.best);ghost.run=read(was.run)}
}catch(e){}
function keepGhost(){
  if(acting)return;const s=JSON.stringify({mark:MARK,towers:LAYOUTS,best:ghost.best,run:ghost.run});
  if(bridge().ghost)return native('ghost',s);try{localStorage.setItem(GHOST,s)}catch(e){}
}

/* ---------- writing a climb down ---------- */
const UP=1,OUCH=2,WILD=4,GRIPL=8,GRIPR=16,WEST=32;
// One moment in 30 bits. On a moving ledge x counts from its edge, because next time the ledge is somewhere else.
function sample(){
  const l=p.on,i=l?level.pl.indexOf(l):-1,on=i>=0,x=on&&l.type==='move'?p.x-l.x+20:p.x;
  const f=(p.boost?UP:0)|(p.inv>0?OUCH:0)|(G.rave>0?WILD:0)|(p.grip<0?GRIPL:p.grip>0?GRIPR:0)|(p.face<0?WEST:0);
  return clamp(Math.round(x*2),0,511)|(on?512:0)|(on?i:clamp(Math.round(-G.cp*ZH-p.y)+128,0,4095))<<10|f<<22;
}
const pack=v=>{let s='';for(let i=0;i<5;i++){s+=ABC[v&63];v>>>=6}return s};
const tape=log=>log.map(pack).join('');
// A climb starts, or goes on from its last flag. The part that gets climbed again is wiped.
function newTrail(){
  if(G.day)return Object.assign(ghost,{log:null,q:null,t:0,due:0,go:false,lead:0});       // the daily tower has no ghost, and the big climb keeps its trail
  const o=ghost.run;
  if(!o||o.id!==G.id)ghost.run={id:G.id,s:0,n:G.n,m:0,w:dress(save.wear),won:0,legs:{}};
  else for(const k in o.legs){const[n,z]=k.split('.');if(+n>G.n||+n===G.n&&+z>=G.cp)delete o.legs[k]}
  ghost.slain=!!ghost.run.won;ghost.q=null;newLeg(false);
}
function newLeg(go){
  const key=ghost.key=legKey(G.n,G.cp),was=ghost.q,old=G.cp<ZN&&save.ghost&&!ghost.slain&&!learning()&&ghost.best?.legs[key];     // he stays away until the first lesson is over
  Object.assign(ghost,{log:G.cp<ZN&&Object.keys(ghost.run.legs).length<MANY?[]:null,t:0,due:0,go,lead:0,q:old?spirit(old):null});
  if(was&&Math.abs(was.y-p.y)>30){puff(was);if(ghost.q)puff(ghost.q)}
}
// Called for every step of a climb while he is alive
function trail(dt){
  if(!ghost.go){if(!p.vx&&p.on)return drift(dt);ghost.go=true}
  if(ghost.log&&ghost.t>=ghost.due){ghost.due+=BEAT;ghost.log.push(sample());if(ghost.log.length>LONG)ghost.log=null}
  ghost.t+=dt;drift(dt);
}
// He has just landed on the next flag. Returns what there is to say about the ghost.
function toFlag(){
  const q=ghost.q,o=ghost.run;
  if(ghost.log&&o){ghost.log.push(sample());o.legs[ghost.key]=tape(ghost.log)+'!'}
  if(!q?.whole)return'';
  const late=ghost.t-(q.log.length-1)*BEAT;ghost.word=late<=0?'flag':'lag';
  if(late<=0){earn(3);pop('+3 PEARLS',p.x,p.y-44,'#fde6ee');return"You're first!"}
  return`Ghost +${Math.max(1,Math.round(late))} s`;
}
// The climb ends or is put away: if it is the best one so far, it becomes the ghost.
const reach=o=>o.n*1e4+o.m;
function newGhost(run){
  const o=ghost.run,b=ghost.best;if(acting||race.on||!o||o.id!==run.id)return;
  if(run===G&&ghost.log?.length>1&&!o.legs[ghost.key])o.legs[ghost.key]=tape(ghost.log);
  Object.assign(o,{s:Math.max(o.s,run.score),n:run.n,m:run.topm});
  const won=reach(o)>10012&&(!b||!b.legs['1.0']&&!!o.legs['1.0']||(o.id===b.id?reach(o)>reach(b):o.s>b.s));     // one that starts on the ground beats one that does not
  if(won)ghost.best=JSON.parse(JSON.stringify(o));
  if(b)patch(ghost.best,won?b:o);keepGhost();
}
// A floor that is missing from the best climb is borrowed from another one, so the ghost never skips any.
function patch(to,from){
  for(const k in from.legs){const[n,z]=k.split('.');if(!to.legs[k]&&from.legs[k].endsWith('!')&&n*1e4+(+z+1)*ZH/10<=reach(to))to.legs[k]=from.legs[k]}
}

/* ---------- playing it back ---------- */
function spirit(old){
  const b=ghost.best,whole=old.endsWith('!'),n=Math.floor(old.length/5),log=[],y0=-G.cp*ZH;
  for(let i=0;i<n;i++){
    let v=0;for(let k=4;k>=0;k--)v=v<<6|DIGIT[old.charCodeAt(i*5+k)];
    const on=!!(v&512),k=v>>10&4095,l=on?level.pl[k]:null,x=(v&511)/2;
    log.push(l?{l,x:l.type==='move'?x-20:x,y:l.y,f:v>>22}:{l:null,x,y:on?y0:y0-(k-128),f:v>>22,a:null,b:null,xa:0,xb:0,u:0});
  }
  // In the air he glides from where a moving ledge is now to where the next one will be, instead of where they were then.
  for(let i=0;i<n;i++)if(!log[i].l){
    let j=i;while(j<n&&!log[j].l)j++;const a=log[i-1],z=log[j],d=(k,e)=>log[k+e]&&!log[k+e].l?log[k].x-log[k+e].x:0;
    for(let k=i;k<j;k++)Object.assign(log[k],{a:a?.l?.type==='move'?a:null,b:z?.l?.type==='move'?z:null,xa:log[i].x+d(i,1),xb:log[j-1].x+d(j-1,-1),u:(k-i+1)/(j-i+1)});
    i=j;
  }
  const l=level.pl.find(l=>Math.round(-l.y/10)===b.m)||level.pl[0],crest={l,x:(l.type==='move'?0:l.x)+l.w/2,y:l.y};         // the highest ledge of a climb that ends on this floor
  return Object.assign({...statue(),log,whole,peak:b.m,crest,f:0,end:false,gone:false,out:0,wear:{...clothes(b.w),shell:SPOOK}},where(log[0]));
}
const where=s=>s.l?{x:s.l.type==='move'?s.l.x+s.x:s.x,y:s.y}:{x:clamp(s.x+(s.a?(s.a.l.x+s.a.x-s.xa)*(1-s.u):0)+(s.b?(s.b.l.x+s.b.x-s.xb)*s.u:0),L0+8,R0-8),y:s.y};
function drift(dt){
  const q=ghost.q;if(!q)return;
  if(q.gone){Object.assign(q,where(q.crest));return duel(q)}
  const r=q.rig,n=q.log.length-1,T=ghost.t/BEAT,i=Math.min(n,Math.floor(T)),a=q.log[i],b=q.log[Math.min(n,i+1)],A=where(a),B=where(b),u=a===b?0:T-i,was=q.f,stood=q.on,vy=q.vy;
  pose(q,dt);for(const e of q.trace)e.l-=dt;prune(q.trace);
  Object.assign(q,{x:lerp(A.x,B.x,u),y:lerp(A.y,B.y,u),vx:ghost.go?clamp((B.x-A.x)/BEAT,-120,120):0,vy:(B.y-A.y)/BEAT,f:a.f,on:!!(a.l&&b.l),inv:a.f&OUCH?1:0,rave:!!(a.f&WILD),grip:a.f&GRIPL?-1:a.f&GRIPR?1:0,face:a.f&WEST?-1:1});
  if(a.l?.type==='move'&&b.l===a.l)q.vx=(b.x-a.x)/BEAT;q.look=Math.abs(q.vx)>8?Math.sign(q.vx):0;q.walk+=q.on?Math.abs(q.vx)*.16*dt:0;
  if(stood&&!q.on&&q.vy<0)r.sv-=6;if(!stood&&q.on){r.sv+=clamp(vy*.035,0,9);r.spin=0}if(a.f&UP&&!(was&UP))r.spin=1;
  if((a.f&UP||q.rave)&&!(q.trace.at(-1)?.l>.07))q.trace.push({x:q.x,y:q.y,l:.11});
  if(!lite&&Math.abs(q.y-p.y)<H&&Math.random()<dt*5)G.parts.push({x:q.x+(Math.random()-.5)*16,y:q.y-4-Math.random()*8,vx:0,vy:-8,l:.5,c:PALE,s:1,g:-20});
  if(T>=n&&!q.end){q.end=true;if(!q.whole){puff(q);q.gone=true;if(!q.out)quip('poof',.8)}}           // here the best climb ended. A wisp marks the highest ledge
  duel(q);
}
// Who is ahead? It counts when the player stands on something, and a step or two makes no difference.
function duel(q){
  if(!q.whole&&G.topm>q.peak)return slay(q);
  if(q.gone||!p.on||!ghost.go||ghost.t<1.5)return;const d=q.y-p.y,now=d>14?1:d<-14?-1:0;
  if(!now||now===ghost.lead)return;const was=ghost.lead;ghost.lead=now;if(was||now<0)quip(now>0?'lead':'trail',.5);
}
// Further than the best climb: the ghost has nothing left to show.
function slay(q){
  outlive();toast('Ghost beaten!');pop('+10 PEARLS',p.x,p.y-44,'#fde6ee');sfx.flag();buzz('success');puff(q);
  burst(p.x,p.y-10,22,[PALE,'#fff','#ffe07a'],90,50);quip('slay',1,true);
}
function outlive(){ghost.slain=true;save.sum.ghosts++;ghost.run.won=1;ghost.q=null;earn(10)}
// The lamp is lit. If the best climb ended in this tower, that settles it.
const outshine=()=>{const b=ghost.best;if(b&&!acting&&save.ghost&&!ghost.slain&&b.id!==G.id&&b.n===G.n)outlive()};
function puff(q){if(Math.abs(q.y-p.y)<H)burst(q.x,q.y-8,14,[PALE,'#fff','#a9d7e6'],46,16,-30)}
const haunting=()=>{const q=ghost.q;if(!q)return'';const m=Math.round((p.y-q.y)/10);return`Ghost ${m>0?'+':''}${m} m`};
// What the scoreboard says about the ghost after a climb. Asked before the climb itself can become the ghost.
function ghostNews(){
  const b=ghost.best;if(ghost.slain)return'\nYou beat your ghost!';if(!save.ghost||!b||b.id===G.id||learning())return'';
  if(b.n>G.n)return`\nGhost: up to tower ${b.n}`;const m=b.m-G.topm;return m>0?`\nGhost: ${m} m higher`:'';
}
// He is drawn see-through and pale, floating a little, behind the player's own crab
function phantom(Y){
  const q=ghost.q;if(!q||p.dead||G.mode!=='play'&&G.mode!=='pause')return;
  const t=G.t,x=Math.round(q.x),y=Math.round(Y(q.y)-1+Math.sin(t*3)*1.4),roof=Math.ceil(roofline/S)+12,tag=y-(q.gone?30:32+(q.wear.hat?9:0));
  q.out=y<roof?-1:y>H-6?1:0;if(y<-40||y>H+40)return;
  if(q.gone){g.globalAlpha=.75;g.drawImage(SPR.ghost,x-7,y-13);g.drawImage(SPR.hat10,x-6,y-23)}
  else{
    puppet(q,q.wear,t+.7,q.rave?'rave':q.end?'dance':'');if(lite<2)echo(g,q.trace,e=>[e.x,Y(e.y)],q,PALE);
    ix.globalCompositeOperation='source-in';ix.fillStyle=PALE;ix.fillRect(0,0,CRW,CRH);
    const a=q.inv>0&&Math.floor(t*14)&1?.5:1;g.globalAlpha=.55*a;blit(g,x,y,q);g.globalAlpha=.3*a;blit(g,x,y,q,inkC);
  }
  g.globalAlpha=1;if(!q.out&&tag>roof-14&&Math.abs(x-p.x)+Math.abs(q.y-p.y)>16)nametag(x,tag);
}
const nametag=(x,y)=>{const c=word('GHOST',PALE);g.drawImage(c,clamp(Math.round(x)-(c.width>>1),L0,R0-c.width),Math.round(y))};
// beyond the edge of the screen an arrow shows where he is
function omen(){
  const q=ghost.q;if(!q?.out||p.dead||G.mode!=='play')return;const x=clamp(Math.round(q.x),L0+20,R0-20),top=Math.ceil(roofline/S)+4,end=H-lift-16;
  if(q.out<0){arrow(x,top+1,-1,PALE);nametag(x,top+8)}else{arrow(x,end+11,1,PALE);nametag(x,end)}
}
