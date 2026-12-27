/* ---------- state ---------- */
const KEY='crabtower.v1';
// tops: the five best scores. pearls: what is left to spend. own and wear: the wardrobe. done: finished goals. seen: how far the first lesson got. nag: whether he has mentioned the sign-in. name: which of NAMES he goes by in races. ghost: whether the best climb plays along. met: how often the ghost was introduced. day: the daily tower (see daily.js). feats: achievements (see feats.js), proud: there is a new one to look at. sum: counts that stay for good.
let save={v:2,tops:[],far:{n:1,m:0},mute:false,run:null,pearls:0,own:{shell:[0],eyes:[0],trail:[0]},wear:{shell:0,eyes:0,hat:0,trail:0},done:[],seen:0,voice:true,adult:0,wait:0,nag:0,name:-1,ghost:true,met:0,day:{d:0,best:0,tries:0,lit:false,row:0},feats:[],proud:0,
  sum:{runs:0,lamps:0,gulls:0,raves:0,ghosts:0,wins:0,bounces:0,jokes:0,day:0,row:0,gold:0,trio:0,chef:0,close:0,wall:0,streak:0,clean:0}};
let acting=false;                            // true during the dress rehearsal, when nothing may be saved, said or felt
const native=(name,body)=>{if(!acting)bridge()[name]?.postMessage(body)};
const buzz=k=>native('haptic',k);
try{
  const was=window.nativeSave||JSON.parse(localStorage.getItem(KEY)||'{}');
  if(!was.v){was.wear={hat:[0,2,3,5,7,9][was.hat]||0};if(was.tops?.length)was.seen=9;delete was.best;delete was.hat;delete was.v}   // saves from before the wardrobe
  for(const k in was)save[k]=was[k]&&typeof was[k]==='object'&&!Array.isArray(was[k])&&save[k]?{...save[k],...was[k]}:was[k];
}catch(e){}
if(save.adult===1)save.adult=0;           // 2: this device need not be asked for the player's age again. 1 comes from older versions and means nothing now
if(save.run&&!save.run.id)Object.assign(save.run,{n:1,score:0,shells:[],topm:save.run.cp*ZH/10,id:1});
const store=()=>{if(acting)return;const s=JSON.stringify(save);if(bridge().save)return native('save',s);try{localStorage.setItem(KEY,s)}catch(e){}};
const K={l:false,r:false,j:false,d:false};
const G={mode:'title',n:1,t:0,cam:0,soup:60,wait:2,drain:0,cp:0,hearts:3,time:0,got:new Set(),shells:new Set(),freeze:0,shake:0,lamp:0,parts:[],pops:[],ease:1,
  score:0,topm:0,combo:0,ct:0,goal:0,beat:false,far:{n:1,m:0},frost:0,mag:0,id:0,
  tw:{},heat:0,rave:0,wind:0,pan:null,pt:0,gey:null,gt:0,tally:{},open:[],won:[],earned:0,hit:0,day:0,cups:0};
const p={rig:newRig(),trace:[]};
function place(z){
  level=build(G.n);if(drawnTower!==G.n){chunks.clear();drawnTower=G.n}
  Object.assign(p,{bub:false,x:z?60:88,y:-z*ZH,vx:0,vy:0,on:null,coy:0,buf:0,lock:0,grip:0,used:[false,false],inv:0,walk:0,boost:false,look:0,drop:0,dead:0,cap:null,wet:false,face:1,close:false,rig:newRig(),trace:[]});
  G.cp=z;G.hearts=HP;G.soup=-z*ZH+(z?170:60);G.wait=z?3:5;G.parts.length=G.pops.length=0;G.lamp=G.drain=G.combo=G.ct=G.frost=G.mag=G.heat=G.rave=G.wind=0;G.pan=G.gey=null;G.pt=6;G.gt=3;G.hit=G.topm;G.tw=twists(G.n);G.cam=camGoal();
}
let drawnTower=0;
let lift=44,stand=44;                     // ground height on the title, clear of the buttons; and in a climb, where a two-line tip fits under his feet
const camGoal=()=>G.mode==='title'?lift-H:G.mode==='won'?TOP+30-H:G.mode==='dead'?G.soup-H*.84:Math.min((p.dead?p.gy:p.y)-H*(touch?.52:.6),stand-H);
function newRun(run){
  if(G.mode==='won')G.mode='play';
  const o=run||{n:1,cp:0,time:0,got:[],shells:[],score:0,topm:0,id:Date.now()};
  Object.assign(G,{day:o.day||0,cups:0,tally:{...o.tally},won:[...o.won||[]],earned:o.earned||0,open:o.day?[]:goalsNow(),n:o.n,ease:o.ease||1,time:o.time,got:new Set(o.got),shells:new Set(o.shells),score:o.score,topm:o.topm,id:o.id,far:o.day?{n:0,m:0}:{...save.far}});
  G.goal=o.day?dayNow().best:Math.max(0,...save.tops.filter(t=>t.id!==o.id).map(t=>t.s));G.beat=!!G.goal&&G.score>G.goal;rolled=G.score;
  place(o.cp);if(!run){save.run=null;store()}
}
const runState=()=>({n:G.n,cp:G.cp,ease:G.ease,time:G.time,got:[...G.got],shells:[...G.shells],score:G.score,topm:G.topm,id:G.id,tally:{...G.tally},won:[...G.won],earned:G.earned});

/* ---------- score ---------- */
const best=()=>save.tops[0]?save.tops[0].s:0;
const hatFor=b=>{let i=0;while(HATS[i+1]&&b>=HATS[i+1].s)i++;return i};
const mult=()=>Math.min(5,1+Math.floor(G.combo/5));   // five new ledges in a row raise it by one
function pop(str,x,y,col='#fff'){G.pops.push({str,x:clamp(x,L0+str.length*2+2,R0-str.length*2-2),y,l:.95,col});if(G.pops.length>12)G.pops.shift()}
function add(pts,x,y,col,flat){
  if(race.on)return;                      // a race is about who is first, not about points
  const v=pts*(flat?1:mult()*(G.rave>0?2:1));G.score+=v;count('score',G.score,true);if(x!==undefined)pop('+'+v,x,y,col);
  if(G.goal&&!G.beat&&G.score>G.goal){G.beat=true;toast('New best!');sfx.flag();buzz('success');burst(p.x,p.y-10,26,['#ffe07a','#fff','#ff8a5c'],90,60)}
}
function climbed(l){                      // landed on l: new height scores, and keeps the streak going
  const m=Math.round(-l.y/10);if(m<=G.topm)return;
  const was=mult();G.combo++;G.ct=3.5;add((m-G.topm)*10,p.x,p.y-24);G.topm=m;warm(1);
  count('m',(G.n-1)*ZN*ZH/10+m,true);count('clean',m-G.hit,true);
  if(mult()>was&&!race.on){pop(['X2 NICE','X3 GREAT','X4 WOW','X5 CRABTASTIC'][mult()-2],p.x,p.y-34,'#ffe07a');sfx.streak(mult());count('streak',mult(),true)}
}
// Keeps one entry per run, its highest. Returns the hat it unlocked, if any.
function bank(run=G){
  if(run.day){bankDay();return 0}
  const had=hatFor(best()),o=save.tops.find(t=>t.id===run.id);
  if(o){if(run.score>o.s)Object.assign(o,{s:run.score,n:run.n})}else if(run.score>0)save.tops.push({s:run.score,n:run.n,id:run.id});
  save.tops.sort((a,b)=>b.s-a.s);save.tops.length=Math.min(5,save.tops.length);
  if(run.n>save.far.n||run.n===save.far.n&&run.topm>save.far.m)save.far={n:run.n,m:run.topm};
  const hat=hatFor(best())>had?hatFor(best()):0;if(hat)save.wear.hat=hat;store();newGhost(run);if(run.score>0&&club.share>0)rank('score '+run.score);return hat;
}

/* ---------- rewards ---------- */
// A long streak warms up the rave meter. When it is full nothing can hurt the crab and everything pays double.
function warm(v){if(G.rave>0||mult()<2)return;G.heat=Math.min(1,G.heat+v/26);if(G.heat===1)rave()}
function rave(){G.heat=0;G.rave=8;p.rig.cheer=.8;save.sum.raves++;count('rave');toast('Crab rave!');sfx.rave();buzz('success');quip('rave',1,true);burst(p.x,p.y-10,30,['#ff5a8c','#ffe07a','#7ff0e0','#9a5fd4','#fff'],110,60)}
function earn(n){save.pearls+=n;G.earned+=n}
// the first three goals not yet done
function goalsNow(){const o=[];for(let i=0;o.length<3;i++)if(!save.done.includes(i))o.push(i);return o}
function count(k,v=1,top){
  const c=G.tally,l=save.sum;c[k]=top?Math.max(c[k]||0,v):(c[k]||0)+v;if(k in l)l[k]=top?Math.max(l[k],v):l[k]+v;
  for(const i of[...G.open]){const q=goal(i);if(q.k!==k||c[k]<q.n)continue;
    G.open=G.open.filter(j=>j!==i);G.won.push(i);save.done.push(i);earn(q.pay);note(`Goal done!\n+${q.pay} pearls`);sfx.goal();buzz('success')}
}
// what a wardrobe item needs: hats a score, the rest pearls
const owns=(part,i)=>part==='hat'?best()>=HATS[i].s:save.own[part].includes(i);
function buy(part,i){
  const q={shell:SHELLS,eyes:EYES,trail:TRAILS}[part]?.[i];if(!q||owns(part,i)||save.pearls<q.cost)return false;
  save.pearls-=q.cost;save.own[part].push(i);save.wear[part]=i;store();return true;
}
