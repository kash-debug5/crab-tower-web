/* ---------- races with friends ---------- */
// Everybody plays on their own device and sees the others climb the same tower. Whoever opens a game is its host and gets a code for
// it, and meet.js carries the messages. The host's device picks the tower, stirs the soup and decides who was first, and what the
// others send goes through it. Nothing that arrives is trusted: names come from NAMES, remarks from LINES, and every number is
// checked, so a stranger who guesses a code can bring a crab along and nothing else.
const NAMES=['Pinchy','Snappy','Clawdia','Sheldon','Barnacle','Nipper','Bubbles','Scuttle','Pickles','Biscuit','Noodle','Turbo','Wobbles','Ziggy','Peanut','Waffles','Nacho','Tank','Duchess','Pebbles','Salty','Captain','Crusty','Sir Claw','Big Red','Tiny','Rocket','Muffin','Spud','Bandit','Dumpling','Gizmo'];
const CREW=4,PLACES=['1st','2nd','3rd','4th'];
const T0=100,READY=3.6;                      // the race clock starts at T0, and everybody may go READY seconds later
const BEHIND=[.12,.35];                      // friends are shown this many seconds late, so that a slow message is not seen as a jerk. How many depends on the line
// state: '' (not here), look (open a game or join one), dial (typing a code), join (knocking) or room. code: of this game, typed: what
// has been typed so far. crew: everybody in the room, the host first. on: a race is running or its result is on show, done: it has
// been decided. link: a guest's line to the host. nobody: there is no game with this code right now. misses: failed tries to get online.
// tally: how often everybody has won, so that friends who drop out and come back keep their wins.
const race={state:'',host:false,me:0,crew:[],others:[],code:'',typed:'',past:'',again:false,link:0,nobody:false,misses:0,tally:new Map(),long:false,trouble:'',who:'',quote:'',knock:0,on:false,done:false,menu:false,n:0,count:0,tick:0,quiet:0,soup:0,frost:0,claims:[],verdict:0,claimed:false,winner:-1,order:[],show:0,place:1,last:null,yell:null};
// Two devices can only race with the same towers and the same lines, so each sends this mark of its version along.
let mark='';
const version=()=>mark=mark||(()=>{let h=7;const s=JSON.stringify([SHOUTS,NAMES,LAYOUTS,[1,4,8,15,20].map(n=>build(n).pl)]);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(36)})();
const linked=()=>meet.able;
const all=m=>meet.all(m),to=(link,m)=>meet.to(link,m);
const crabNo=id=>race.crew.find(q=>q.id===id),nameOf=q=>q?NAMES[q.name]:'Your friend';
const real=(v,a,b)=>Number.isFinite(v)?clamp(v,a,b):a,whole=(v,n)=>Number.isInteger(v)&&v>=0&&v<n?v:0;
const dress=w=>[w.shell,w.eyes,w.hat,w.trail];
const clothes=w=>{const[a,b,c,d]=Array.isArray(w)?w:[];return{shell:whole(a,SHELLS.length),eyes:whole(b,EYES.length),hat:whole(c,HATS.length),trail:whole(d,TRAILS.length)}};
// No two crabs in a race have the same colour. Whoever came later gets another shell for the day, and everybody sees it that way.
const paint=i=>SHELLS[i].c||['#7ff0e0','','#7ff0e0'],tint=q=>paint(q.wear.shell)[2],attire=()=>crabNo(race.me)?.wear||save.wear;
function repaint(){
  const used=[];
  for(const q of race.crew){let i=q.own.shell;if(used.includes(paint(i)[0]))i=SHELLS.findIndex((_,k)=>!used.includes(paint(k)[0]));used.push(paint(i)[0]);q.wear={...q.own,shell:i}}
}
const newcomer=(id,name,wear,wins)=>({...statue(),x:88,y:0,id,name:whole(name,NAMES.length),own:clothes(wear),wear:clothes(wear),wins:whole(wins,1e4),bench:false,link:0,pass:'',log:[],raw:null,lag:null,behind:BEHIND[0],jitter:0,quiet:0,f:0,still:false,ahead:false,bub:false,rave:false,mouth:false});
// What this browser keeps until the tab is closed. After a reload the host gets the same code again, and a guest his old wins.
const stash=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem('crabtower.'+k)||'';v?sessionStorage.setItem('crabtower.'+k,v):sessionStorage.removeItem('crabtower.'+k)}catch(e){}return''};
const myPass=()=>{let s=stash('pass')||race.pass;if(!s)stash('pass',s=meet.dice(20));return race.pass=s};
// A copy of this tab starts with the same memory, although somebody else is going to play there. So every page asks around in this
// browser first, and forgets what it knows if the answer is that the first one is still open.
try{
  const hall=new BroadcastChannel('crabtower'),mine=stash('pass');
  hall.onmessage=({data:[word,pass]})=>{if(!pass||pass!==stash('pass'))return;if(word==='who')hall.postMessage(['me',pass]);else if(pass===mine&&!race.state){stash('pass','');stash('host','')}};
  if(mine)hall.postMessage(['who',mine]);
}catch(e){}

/* ---------- the waiting room ---------- */
const TROUBLE={
  nobody:'There is no game with this code.\nPlease check it with your friend.',answer:'That game did not answer.\nPlease try again.',lost:'The connection was lost.',left:'{who} left, so the game is over.',empty:'Everybody has left.',
  full:'That game is full.',version:'Your friend has another version of Crab Tower.\nPlease reload the page, both of you.',
  blocked:'Your networks keep the two of you apart.\nTry it on the same Wi-Fi, or switch one of you to another network.',
  unable:'This browser cannot connect friends.\nPlease open the game in another one.'};
const spaced=code=>code.slice(0,3)+' '+code.slice(3);
function enterLobby(){
  if(!linked())race.trouble='unable';
  if(!(save.name>=0)){save.name=Math.floor(Math.random()*NAMES.length);store()}
  if(!race.state)race.state='look';lobby();
}
function quit(){
  if(race.state==='room')all(['bye']);meet.close();address('');$('yell').hidden=true;
  Object.assign(race,{state:'',host:false,me:0,crew:[],others:[],code:'',typed:'',link:0,trouble:'',quote:'',on:false,done:false,menu:false,yell:null});vigil();
}
// The code of the game stands in the address of the page as well, so the address is an invitation, and a reload leads back into the game.
function address(code,key){if(acting)return;stash('host',key?code+' '+key:'');try{history.replaceState(null,'',location.pathname+(code?'?game='+code:''))}catch(e){}}
// Somebody followed an invitation, or loaded the page again in the middle of a game.
function invited(){
  const code=/[?&]game=(\d{6})\b/.exec(location.search)?.[1];if(!code)return false;if(!linked()){sheet('race');return true}
  const[mine,key]=stash('host').split(' ');sheet('race');mine===code&&key?openRoom({code,key}):join(code);return true;
}
// who is in the race
function roll(){
  if(!race.on||race.done)repaint();
  race.others=race.crew.filter(q=>q.id!==race.me&&!q.bench);
  if(race.yell&&!race.others.includes(race.yell.q)){race.yell=null;$('yell').hidden=true}
}
function openRoom(old){
  myPass();Object.assign(race,{state:'room',host:true,me:0,code:'',misses:0,trouble:'',quote:'',tally:new Map(),crew:[newcomer(0,save.name,dress(save.wear),0)]});roll();
  meet.open(old);talk.next=5;lobby();
}
// Knocks at the game with this code for up to a minute. again: we have been in there and lost the line.
function join(code,again=false){
  Object.assign(race,{state:'join',host:false,code,typed:code,past:'',again,link:0,nobody:false,misses:0,crew:[],others:[],trouble:'',quote:''});meet.join(code);lobby();
  const n=++race.knock;setTimeout(()=>{if(race.state==='join'&&race.knock===n)lost(race.nobody?'nobody':again?'lost':'answer')},60000);
}
// A digit of a code: from the buttons, the keyboard or the clipboard. -1 takes the last one back.
function dialled(d){
  if(race.state!=='dial')return;
  race.trouble='';race.typed=d<0?race.typed.slice(0,-1):(race.typed+d).slice(0,6);sfx.tap();race.typed.length>5&&d>=0?join(race.typed):lobby();
}
// Back from typing or knocking to the start of the page. Tells whether there was anything to go back from.
function undial(to='look'){
  if(race.state!=='dial'&&race.state!=='join')return false;
  meet.close();address('');Object.assign(race,{state:to,trouble:'',quote:''});sfx.tap();lobby();return true;
}
// The host tells everybody who is in the room.
function announce(){
  roll();const list=race.crew.map(q=>[q.id,q.name,dress(q.own),q.wins,q.bench]);
  for(const q of race.crew)if(q.link)to(q.link,['room',q.id,list,race.long,race.on&&!race.done]);
  lobby();
}
// The host is gone, or never answered. If only the line broke, it knocks again. The celebration may always be finished in peace.
function lost(why){
  const who=nameOf(race.crew[0]),{on,done,code,state}=race;
  if(done){meet.close();address('');Object.assign(race,{state:'',host:false,past:why==='lost'?code:''});return results()}
  quit();if(on)backToTitle();if(view==='race')enterLobby();else sheet('race');
  if(why==='lost'&&state==='room')return join(code,true);
  Object.assign(race,{trouble:why,who});lobby();
}
// A line broke. In the middle of a race everybody waits a few seconds, because most of the time it is back at once.
function gone(link){
  if(race.host){const q=race.crew.find(q=>q.id&&q.link===link);if(!q)return;q.link=0;if(!race.on)farewell(q);return}
  race.link=0;if(race.state==='join')return meet.join(race.code);if(race.state!=='room')return;if(!race.on)return lost('lost');
  meet.join(race.code);const n=++race.knock;setTimeout(()=>{if(race.knock===n&&race.state==='room'&&!race.link)lost('lost')},60000);
}
// Somebody has left for good.
function farewell(q){
  if(!race.crew.includes(q))return;race.tally.set(q.pass,q.wins);if(q.link)meet.drop(q.link);
  race.crew=race.crew.filter(o=>o!==q);race.claims=race.claims.filter(c=>c[1]!==q.id);roll();
  const alone=race.on&&!race.done&&!race.others.length;if(alone){Object.assign(race,{on:false,menu:false});backToTitle()}else leaves(q);
  announce();if(race.done)results();if(alone||race.crew.length<2&&!race.on){race.trouble=race.crew.length<2?'empty':'';alone?sheet('race'):lobby()}
}
const leaves=q=>{if(race.on&&!race.done&&!q.bench)toast(nameOf(q)+' left')};
// He says something in the waiting room, where there is no bubble, so his words go on the page.
function brag(k){say(line(k));race.quote=talk.s;lobby()}
function loiter(dt){if(race.state==='room'&&race.host&&race.crew.length<2&&(talk.next-=dt)<=0){talk.next=16;brag('alone')}}
// A phone that falls asleep loses the line, so its screen stays on while friends are around.
let lantern=null;
async function vigil(){
  if(race.state!=='room'&&race.state!=='join'){lantern?.release().catch(()=>{});lantern=null}
  else if((!lantern||lantern.released)&&!document.hidden)try{lantern=await navigator.wakeLock?.request('screen')}catch(e){}
}
document.addEventListener('visibilitychange',vigil);
// The invitation is a link into this very game. While the game is only on this computer nobody else could open it, so then it is the code.
const online=()=>location.protocol==='https:',sheeted=()=>touch&&!!navigator.share;     // sheeted: a phone has its own sheet for sending things
let copied=0;
async function invite(){
  const link=online()?`${location.origin+location.pathname}?game=${race.code}`:'',text=`Race me up the Crab Tower! For adults only. The code is ${spaced(race.code)}.`;
  if(sheeted())try{return await navigator.share(link?{text,url:link}:{text})}catch(e){if(e.name==='AbortError')return}
  const what=link||race.code;let ok=true;
  try{await navigator.clipboard.writeText(what)}catch(e){const t=document.createElement('textarea');t.value=what;t.style.cssText='position:fixed;opacity:0;user-select:text';document.body.append(t);t.select();try{ok=document.execCommand('copy')}catch(x){ok=false}t.remove()}
  $('invite').textContent=ok?'Copied!':'Not copied';clearTimeout(copied);copied=setTimeout(()=>{copied=0;lobby()},1800);
}
const DIGITS=['1','2','3','4','5','6','7','8','9','Back','0','Delete'];
$('digits').append(...DIGITS.map(k=>{const b=document.createElement('button');b.textContent=k;b.onclick=()=>k==='Back'?undial():dialled(k==='Delete'?-1:k);return b}));
$('laps').append(...['Short race','Whole tower'].map((name,i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>{sfx.tap();race.long=!!i;announce()};return b}));
addEventListener('paste',e=>{if(view!=='race'||race.state!=='look'&&race.state!=='dial')return;const s=(e.clipboardData?.getData('text')||'').replace(/[\s-]/g,''),code=(/game=(\d{6})\b/.exec(s)||/(?:^|\D)(\d{6})(?!\d)/.exec(s))?.[1];if(code)join(code)});
function lobby(){
  vigil();if(view!=='race')return;
  const{state,host,crew,code,misses}=race,room=state==='room',alone=crew.length<2,lead=nameOf(crew[0]),make1=(tag,cls,...kids)=>{const e=document.createElement(tag);e.className=cls;e.append(...kids);return e};
  const face=w=>{const c=canvas(30,28);c.getContext('2d').drawImage(portrait({...w,trail:0},''),0,0);c.setAttribute('aria-hidden','true');return c};
  $('who').hidden=state!=='look';$('mug').replaceChildren(face(save.wear));$('nick').textContent='You are\n'+NAMES[save.name];
  $('ticket').hidden=!room;$('code').textContent=code?spaced(code):'... ...';$('code').setAttribute('aria-label','Code '+[...code].join(' '));$('invite').disabled=!code;if(!copied)$('invite').textContent=sheeted()?'Send it':online()?'Copy link':'Copy';
  $('slots').hidden=state!=='dial'&&state!=='join';$('slots').replaceChildren(...Array.from({length:6},(_,i)=>make1('i',i===race.typed.length?'on':'',race.typed[i]||'')));$('slots').setAttribute('aria-label',race.typed?'Typed so far: '+[...race.typed].join(' '):'Nothing typed yet');
  $('digits').hidden=state!=='dial';
  $('crew').hidden=!room;$('crew').replaceChildren(...Array.from({length:CREW},(_,i)=>{const q=crew[i],b=document.createElement('b');b.textContent=q?q.id===race.me?'You':nameOf(q):'';return make1('div',q?'':'free',q?face(q.wear):'?',b)}));
  $('laps').hidden=!(room&&host);[...$('laps').children].forEach((b,i)=>{b.className=race.long===!!i?'on':'';b.setAttribute('aria-pressed',race.long===!!i)});
  $('brag').textContent=race.trouble?TROUBLE[race.trouble].replace('{who}',race.who):race.quote?`"${race.quote}"`:'';$('brag').hidden=!$('brag').textContent;
  const dark=navigator.onLine===false?'No connection to the internet.\nI keep trying...':'The server that connects friends does not answer.\nI keep trying...';
  $('news').textContent=state==='look'?'Race up to three friends to the lamp, wherever they are.\nEverybody plays on their own device.':state==='dial'?"Type in the code of your friend's game.":
    state==='join'?misses>1?dark:race.nobody?race.again?'Your friend is away for a moment.\nI keep knocking...':'There is no game with this code right now.\nI keep knocking...':race.again?'The connection was lost.\nGetting you back in...':'Knocking on the door...':
    host?alone?!code||misses>1?misses>1?dark:'Getting a code for you...':'Send your friends this code.\nThey tap Friends, then Enter a code.':'Land on a friend who stands still and you bounce sky-high!':
    race.busy?"They're racing right now.\nYou are in the next one!":`Waiting for ${lead} to start.\nLand on a friend who stands still and you bounce sky-high!`;
  $('moves').hidden=!linked()||state==='dial'||room&&!host;$('open').hidden=!(state==='look'||room&&host);$('open').textContent=room?'Start':'New game';$('open').disabled=room&&alone;
  $('other').hidden=state!=='look'&&state!=='join';$('other').textContent=state==='join'?'Change the code':'Enter a code';
}
// the button beside it: from the start to typing, and from knocking back to typing
function other(){sfx.tap();if(race.state==='look'){Object.assign(race,{state:'dial',typed:'',trouble:''});lobby()}else undial('dial')}

/* ---------- messages ---------- */
// from meet.js: how the call is going, who came and went, and what they sent
function party({k,id,m,code,key,misses}){
  if(k==='got')race.host?fromGuest(m,id):fromHost(m);
  else if(k==='up'){
    if(race.host)setTimeout(()=>{if(race.host&&!race.crew.some(q=>q.link===id))meet.drop(id)},10000);          // whoever does not say hello has no business here
    else{race.link=id;race.nobody=false;all(['hi',version(),save.name,dress(save.wear),myPass(),race.on&&!race.done])}
  }
  else if(k==='down')gone(id);
  else if(k==='code'){race.code=code;address(code,key);lobby()}
  else if(k==='line'){race.misses=misses;lobby()}
  else if(k==='nobody'){race.nobody=true;lobby()}
  else if(k==='blocked'&&race.state==='join')lost('blocked');
}
function fromGuest([k,...m],link){
  let q=race.crew.find(q=>q.id&&q.link===link);
  if(k==='hi'){
    if(q)return;const[mark,name,wear,word,racing]=m,pass=typeof word==='string'&&word.length>15?word.slice(0,40):'',old=pass&&race.crew.find(q=>q.id&&q.pass===pass),busy=race.on&&!race.done;
    if(old&&(!busy||racing===true)){                                                          // a friend whose line broke is back
      if(old.link)meet.drop(old.link);old.link=link;old.quiet=0;if(race.done)to(link,['end',race.order,race.crew.map(q=>[q.id,q.wins])]);return announce();
    }
    if(old)farewell(old);const why=mark!==version()?'version':race.crew.length>=CREW?'full':'';if(why){to(link,['no',why]);return meet.drop(link)}
    q=newcomer([1,2,3].find(i=>!crabNo(i)),name,wear,race.tally.get(pass)||0);q.link=link;q.pass=pass;while(race.crew.some(o=>o.name===q.name))q.name=(q.name+1)%NAMES.length;       // no two crabs with one name
    q.bench=race.on&&!race.done;race.crew.push(q);race.trouble='';announce();sfx.flag();buzz('success');if(!race.on)brag('joined');if(race.done)results();return;
  }
  if(!q)return;q.quiet=0;
  if(k==='s'){if(race.on)hear(q,m)}
  else if(k==='hop'){const id=whole(m[0],CREW);all(['hop',q.id,id]);hopped(q.id,id)}
  else if(k==='say'){const i=whole(m[0],SHOUTS.length);for(const o of race.crew)if(o.link&&o!==q)to(o.link,['say',q.id,i]);yell(q,i)}
  else if(k==='ice'){if(race.on)G.frost=8}
  else if(k==='top')claim(q.id,m[0]);
  else if(k==='bye')farewell(q);
}
function fromHost([k,...m]){
  race.quiet=0;
  if(k==='room'){
    const first=race.state==='join',[me,list,long,busy]=m;if(!Array.isArray(list)||!first&&race.state!=='room')return;
    const were=race.crew,crew=list.slice(0,CREW).filter(Array.isArray).map(([id,name,wear,wins,bench])=>Object.assign(crabNo(id)||newcomer(whole(id,CREW),name,wear,wins),{name:whole(name,NAMES.length),wins:whole(wins,1e4),bench:bench===true}));
    Object.assign(race,{state:'room',me:whole(me,CREW),crew,long:long===true,busy:busy===true});roll();were.filter(q=>!crew.includes(q)).forEach(leaves);
    if(first){address(race.code);sfx.flag();brag('joined')}
    if(race.on&&!race.done&&(!race.busy||crabNo(race.me)?.bench)){Object.assign(race,{on:false,menu:false});backToTitle();sheet('race')}      // the race ended while our line was broken
    lobby();if(race.on&&race.done)results();
  }else if(k==='bye')lost('left');
  else if(k==='no')lost(m[0]==='full'||m[0]==='version'?m[0]:'answer');
  else if(race.state!=='room')return;
  else if(k==='go'){const[n,cp,order]=m,ids=Array.isArray(order)?order.filter((id,i)=>crabNo(id)&&order.indexOf(id)===i):[];if(ids.includes(race.me)&&ids.length>1)setOff(1+whole(n-1,LAYOUTS),whole(cp,ZN),ids)}
  else if(!race.on)return;
  else if(k==='w'){
    const t=real(m[0],0,1e6),d=t-G.t;G.t+=Math.abs(d)>.4?d:d*.05;                             // everybody follows the host's clock, so that moving ledges agree
    race.soup=real(m[1],TOP+26,200);race.frost=real(m[2],0,8);if(Array.isArray(m[3]))for(const s of m[3])if(Array.isArray(s)&&s[0]!==race.me){const q=crabNo(s[0]);if(q)hear(q,s.slice(1))}
  }
  else if(k==='hop')hopped(m[0],m[1]);
  else if(k==='say'){const q=crabNo(m[0]);if(q)yell(q,m[1])}
  else if(k==='end'){const ids=Array.isArray(m[0])?m[0].filter((id,i)=>crabNo(id)&&m[0].indexOf(id)===i):[];if(!race.done&&ids.length)finale(ids,Array.isArray(m[1])?m[1]:[])}
}

/* ---------- the race ---------- */
function startRace(){
  if(!race.host)return;for(const q of race.crew.slice(1))if(!q.link)farewell(q);if(race.crew.length<2)return;
  let n;do n=1+Math.floor(Math.random()*LAYOUTS);while(n===race.n);
  for(const q of race.crew)q.bench=false;race.on=false;announce();
  const go=[n,race.long?0:2,race.crew.map(q=>[Math.random(),q.id]).sort((a,b)=>a[0]-b[0]).map(q=>q[1])];all(['go',...go]);setOff(...go);
}
// Everybody lines up on the same floor of the same tower. A race has no chef, no score and no twists, and leaves the player's own climb alone.
function setOff(n,cp,order){
  view='';$('sheet').hidden=true;hush();audio();const y=-cp*ZH;
  newRun({n,cp,time:0,got:[],shells:[0,1,2],score:0,topm:-y/10,id:0});
  Object.assign(G,{t:T0,open:[],goal:0,beat:false,far:{n:0,m:0},tw:{},wait:0,soup:y+(cp?170:60)});Object.assign(level.boss,{st:'gone',hp:0,fy:999});
  for(const q of race.crew)q.bench=!order.includes(q.id);roll();
  Object.assign(race,{on:true,done:false,menu:false,busy:false,n,count:READY,tick:0,quiet:0,soup:G.soup,frost:0,claims:[],verdict:0,claimed:false,winner:-1,place:1,last:level.pl.find(l=>l.y===y),yell:null});$('yell').hidden=true;
  order.forEach((id,i)=>{const q=id===race.me?p:crabNo(id);Object.assign(q,{x:88+(i-(order.length-1)/2)*26,y,on:race.last});if(q!==p)Object.assign(q,{vx:0,vy:0,dead:0,inv:0,log:[],raw:null,lag:null,behind:BEHIND[0],jitter:0,quiet:0,f:1,ahead:false,still:false,rig:newRig(),trace:[]})});
  ui('play');G.cam=camGoal();toast('Get ready');say(line('ready'));talk.next=5;
}
// What the others need to know about this crab, 20 times a second. The last number is the ledge he stands on.
const ON=1,STILL=2,DEAD=4,BUBBLE=8,HURT=16,RAVE=32,LEFT=64,RIGHT=128,BOOST=256,MOUTH=512,LAUGH=1024;
const r1=v=>Math.round(v*10)/10;
function report(){
  const f=(p.on?ON:0)|(p.on&&p.rig.still>.15?STILL:0)|(p.dead?DEAD:0)|(p.bub?BUBBLE:0)|(p.inv>0?HURT:0)|(G.rave>0?RAVE:0)|(p.grip<0?LEFT:p.grip>0?RIGHT:0)|(p.boost?BOOST:0)|(talk.on&&talk.t<talk.len-.7?MOUTH:0)|(p.rig.laugh>0?LAUGH:0);
  const s=[Math.round(G.t*1000)/1000,r1(p.x),r1(p.y),Math.round(p.vx),Math.round(p.vy),f,G.hearts,p.on?level.pl.indexOf(p.on):-1];
  if(!race.host)return all(['s',...s]);
  all(['w',s[0],r1(G.soup),r1(Math.max(0,G.frost)),[[0,...s],...race.others.filter(q=>q.raw).map(q=>[q.id,...q.raw])]]);
}
function hear(q,m){
  const s=q.raw=[real(m[0],0,1e6),real(m[1],L0,R0),real(m[2],TOP-400,400),real(m[3],-400,400),real(m[4],-600,600),whole(m[5],2048),whole(m[6],HP+1),Number.isInteger(m[7])&&level.pl[m[7]]?m[7]:-1],[t,x,y,vx,vy,f,,l]=s,end=q.log.at(-1);
  if(end&&t<=end.t){if(t>end.t-.5)return;q.log.length=0}                                      // late or repeated news, unless his clock was put back
  q.log.push({t,x,y,vx,vy,f,l});if(q.log.length>14)q.log.shift();
  const lag=G.t-t;q.lag=q.lag===null||lag<q.lag||lag>q.lag+1?lag:q.lag+(lag-q.lag)*.03;        // how long his fastest messages take
  q.jitter=Math.max(lag-q.lag,q.jitter*.985);q.behind+=(clamp(q.jitter+.07,...BEHIND)-q.behind)*.04;        // and how much longer the slow ones
}
// Moves a friend's crab along what he reported, a moment behind, and lets the springs do the rest.
function follow(q,dt){
  const log=q.log,r=q.rig;pose(q,dt);for(const e of q.trace)e.l-=dt;prune(q.trace);if(!log.length)return;
  const T=G.t-q.lag-q.behind;let i=log.length-1;while(i>0&&log[i].t>T)i--;
  const a=log[i],b=log[i+1],{f}=a,was=q.f,l=level.pl[a.l];let x=a.x,y=a.y;
  if(b&&T>a.t){if(Math.abs(b.y-a.y)<70){const u=(T-a.t)/(b.t-a.t);x=lerp(x,b.x,u);y=lerp(y,b.y,u)}}
  else if(!b&&!(f&DEAD)){const e=clamp(T-a.t,0,.15);x=clamp(x+a.vx*e,L0+8,R0-8);if(!(f&ON))y+=a.vy*e}
  if(f&ON&&l?.type==='move')x+=l.x-l.cx-Math.sin(T*l.sp+l.ph)*l.r;                            // he rides the ledge as it is drawn here
  if(was&ON&&!(f&ON)&&a.vy<-100)r.sv-=6;if(!(was&ON)&&f&ON){r.sv+=clamp(q.vy*.035,0,9);r.spin=0}if(f&BOOST&&!(was&BOOST))r.spin=1;
  if(f&DEAD&&!(was&DEAD)&&quip('sunk',.75,true))talk.fun='laugh';
  if(f&ON&&l?.type==='crumble'&&!l.t&&!l.gone)l.t=.001;
  Object.assign(q,{x,y,f,vx:a.vx,vy:a.vy,on:!!(f&ON),still:!!(f&ON&&f&STILL),bub:!!(f&BUBBLE),inv:f&HURT?1:0,rave:!!(f&RAVE),grip:f&LEFT?-1:f&RIGHT?1:0,look:Math.abs(a.vx)>8?Math.sign(a.vx):0,dead:f&DEAD?q.dead+dt:0,mouth:!!(f&MOUTH)});
  q.face=q.look||q.face;q.walk+=Math.abs(q.vx)*.16*dt;r.laugh=f&LAUGH?Math.max(r.laugh,.2):0;
  if((f&BOOST||q.rave)&&!(q.trace.at(-1)?.l>.2))q.trace.push({x,y,l:.24});
  if(Math.abs(y-p.y)<H)wake(q.wear.trail,q,G.parts,dt,G.t);
}
function together(dt){
  if(G.mode!=='play'){
    for(const q of race.others)pose(q,dt);
    if(race.show>0&&(race.show-=dt)<=0){$('end').hidden=false;focusLater('again');race.winner===race.me?tell(line('first')):say(line('last'))}      // first the podium, then the list
    return;
  }
  for(const q of race.others)follow(q,dt);
  if(race.count>0){
    const was=Math.ceil(race.count),n=Math.ceil(race.count=T0+READY-G.t);          // by the shared clock, so that GO comes at once everywhere
    if(n<was&&n<4){toast(n>0?n:'GO!');n>0?tone(440,440,.12,'square',.05):tone(880,880,.35,'square',.05)}
  }
  if((race.tick-=dt)<=0){race.tick=.05;report()}
  if(race.host)preside(dt);
  else{
    G.soup+=(race.soup-G.soup)*Math.min(1,dt*9);G.frost=race.frost;
    if((race.quiet+=dt)>12)return lost('lost');if(race.quiet>3.5&&race.link)gone(race.link);      // in a race there is news 20 times a second, so this line is dead: he calls again
    hint(race.quiet>2.5?`Waiting for ${nameOf(race.crew[0])}...`:'');
  }
  let place=1;const y=p.dead?p.gy:p.y,early=G.t<T0+READY+3;
  for(const q of race.others){
    if(q.ahead?q.y-y>18:y-q.y>18){q.ahead=!q.ahead;if(!early&&!p.dead&&!q.dead)quip(q.ahead?'passed':'pass',.7,true)}
    if(q.ahead)place++;
  }
  race.place=place;
}
// Only the host does this. The soup chases the lowest crab, so nobody is left far behind, and friends who fell silent are let go.
function preside(dt){
  for(const q of[...race.others])if((q.quiet+=dt)>10){farewell(q);if(!race.on)return}
  if(race.verdict>0&&(race.verdict-=dt)<=0)return decide();
  if(G.frost>0){G.frost-=dt;return}
  if(G.t<T0+READY+3)return;
  let low=p.dead?-1e9:p.y;for(const q of race.others)if(!q.dead)low=Math.max(low,q.y);
  if(low>TOP+1)G.soup=Math.max(TOP+26,G.soup-RISE[clamp(Math.floor((2-low)/ZH),0,ZN-1)]*1.25*(G.soup-low>220?4:1)*dt);
}
// Crab on crab: a friend who stands still is a trampoline. One who moves is not.
function trampoline(oy){
  for(const q of race.others){
    const top=q.y-11;if(!q.still||q.dead||oy>top+1.5||p.y<top||Math.abs(p.x-q.x)>13)continue;
    Object.assign(p,{y:top,vy:-420,boost:true,on:null,coy:0,used:[false,false]});p.rig.spin=1;p.rig.sv-=9;
    q.rig.sv+=11;sfx.spring();buzz('medium');burst(p.x,top,12,[tint(q),'#fff'],80,20);pop('BOING',p.x,top-16,'#ffe07a');
    save.sum.bounces++;all(race.host?['hop',0,q.id]:['hop',q.id]);quip('hop',.85,true);return;
  }
}
function hopped(from,on){
  const top=crabNo(from);if(!race.on||!top||from===race.me)return;if(on!==race.me){const q=crabNo(on);if(q)q.rig.sv+=11;return}
  p.rig.sv+=11;sfx.stomp();buzz('medium');burst(p.x,p.y-12,8,['#fff',tint(top)],60,10);quip('step',.9,true);
}
// Out of hearts: a dip in the soup costs time, not the race. He floats back in a bubble to the last solid ledge he stood on.
function comeBack(){
  const safe=l=>l.y>TOP&&l.y<G.soup-80&&(l.type==='floor'||l.type==='stone'&&l.spring===undefined),l=safe(race.last)?race.last:level.pl.filter(safe).sort((a,b)=>b.y-a.y)[0]||level.pl.at(-2);
  Object.assign(p,{dead:0,cap:null,wet:false,x:l.x+l.w/2,y:l.y-24,vx:0,vy:0,on:null,inv:2.5,bub:true,boost:false,lock:0,buf:0,coy:0,drop:0,grip:0,used:[false,false]});G.hearts=HP;sfx.power();quip('back',1,true);
}
function touchLamp(){if(race.claimed)return;race.claimed=true;race.host?claim(0,G.t):all(['top',Math.round(G.t*1000)/1000])}
function claim(id,t){if(!race.on||race.done)return;race.claims.push([real(t,G.t-1,G.t+1),id]);if(!race.verdict)race.verdict=.35}      // a moment for a photo finish
function decide(){
  race.verdict=0;const first=race.claims.sort((a,b)=>a[0]-b[0])[0];if(!first)return;
  const high=q=>q.id===race.me?p.y:q.y,order=[first[1],...race.crew.filter(q=>!q.bench&&q.id!==first[1]).sort((a,b)=>high(a)-high(b)).map(q=>q.id)];
  crabNo(first[1]).wins++;const wins=race.crew.map(q=>[q.id,q.wins]);all(['end',order,wins]);finale(order,wins);
}
// Everybody meets on the roof: the winner dances in front of the lamp and the others have to watch.
function finale(order,wins){
  const time=Math.max(0,G.t-T0-READY),short=Math.round((p.y-TOP)/10),mine=order[0]===race.me,roof=level.pl.at(-1);
  for(const w of wins)if(Array.isArray(w)&&crabNo(w[0]))crabNo(w[0]).wins=whole(w[1],1e4);
  Object.assign(race,{done:true,menu:false,winner:order[0],order,yell:null});$('yell').hidden=true;G.pops.length=0;G.freeze=G.rave=G.frost=0;
  order.forEach((id,i)=>Object.assign(id===race.me?p:crabNo(id),{x:[88,58,118,30][i],y:TOP,vx:0,vy:0,on:roof,dead:0,inv:0,bub:false,rave:false,grip:0,still:false,look:0,face:1,cap:null,boost:false,mouth:false,trace:[]}));
  const found=G.earned;if(mine){earn(20);save.sum.wins++}store();hush();mine?sfx.win():sfx.flag();buzz('success');ui('won');$('end').hidden=true;G.cam=Math.min(G.cam,camGoal()+H);
  panel(mine?'You win!':nameOf(crabNo(order[0]))+' wins!',mine?'The lamp is yours!':short>0?`You were ${short} m away`:'So close!',`${Math.floor(time/60)}:${String(Math.floor(time%60)).padStart(2,'0')} to the lamp`+(mine?'\nWinner +20 pearls':'')+(found?`\nPearls found +${found}`:''),'');results();
  race.show=1.7;
}
// the order in which they finished and how often each has won
function results(){
  const order=race.order.map(crabNo).filter(Boolean),e=$('list');e.hidden=false;e.className='tops';
  e.innerHTML=order.map((q,i)=>`<li${q.id===race.me?' class="me"':''}><b>${i+1}</b><span>${q.id===race.me?'You':nameOf(q)}</span><i>${q.wins} ${q.wins===1?'win':'wins'}</i></li>`).join('');
  const wait=race.state==='room'&&!race.host;$('again').textContent=wait?`Waiting for ${nameOf(race.crew[0])}`:race.crew.length>1&&race.host?'Next race':race.past?'Back to the game':'Find friends';$('again').disabled=wait;$('home').textContent='Leave';
}
// the button under the result
function another(){
  if(race.host&&race.crew.length>1)return startRace();
  const{host,past}=race;if(host){Object.assign(race,{on:false,done:false});backToTitle()}else home();sheet('race');if(past)join(past,true);
}
// A race waits for nobody, so this is a menu and not a pause.
function raceMenu(on){
  if(race.done||G.mode!=='play')return;race.menu=on;K.l=K.r=K.j=K.d=false;lit();
  if(on){panel('Race','The others keep climbing!',`Code ${spaced(race.code)}`,'Keep racing');$('home').textContent='Leave race';focusLater('again')}$('end').hidden=!on;$('pad').hidden=on||!touch;
}

/* ---------- on screen ---------- */
let roofline=100;                            // where the row with place and hearts ends
// Every line he can say has a number, and only the number travels.
const SHOUTS=Object.values(LINES).flat();
function shout(text){const i=SHOUTS.indexOf(text);if(i>=0)all(race.host?['say',0,i]:['say',i])}
function yell(q,i){
  const s=SHOUTS[whole(i,SHOUTS.length)];if(!race.on||race.done)return;
  const b=document.createElement('b');b.textContent=nameOf(q)+':';b.style.color=tint(q);$('yell').replaceChildren(b,' '+s);
  race.yell={q,t:1.4+s.length*.05,end:0,late:G.t+4};talk.next=Math.max(talk.next,3);
}
function taunting(dt){
  if(race.count>0||race.menu||race.quiet>2.5||talk.quiet>0||p.dead||G.rave>0||(talk.next-=dt)>0)return;
  talk.next=2+Math.random()*4;say(line('taunt'));talk.small=true;if(Math.random()<.35)talk.fun='laugh';
}
const standing=()=>{const near=race.others.filter(q=>q.ahead===race.place>1).sort((a,b)=>Math.abs(a.y-p.y)-Math.abs(b.y-p.y))[0];const m=near?Math.round(Math.abs(near.y-p.y)/10):0;return near?`${nameOf(near)} ${m?near.ahead?'+':'-':''}${m} m`:''};
// the friends' crabs, behind the player's own
function friends(Y){
  const t=G.t,won=G.mode==='won',row=race.count>0,roof=Math.ceil(roofline/S)+12;let nth=0;
  for(const q of race.others){
    const y=Y(q.y),x=Math.round(q.x),tag=y-31-(q.wear.hat?9:0)-(row?nth++%2*8:0);q.out=won?0:y<roof?-1:y>H-6?1:0;if(y<-40||y>H+40)continue;q.talk=q.mouth&&Math.floor(t*13)%3>0;
    puppet(q,q.wear,t+q.id*.7,q.rave?'rave':won?q.id===race.winner?'dance':'':q.rig.still>2.5?'idle':'');
    if(lite<2)echo(g,q.trace,e=>[e.x,Y(e.y)],q,q.rave?i=>`hsl(${Math.round(t*300+i*45)%360},90%,66%)`:skin(q.wear.shell,t).L);
    if(q.inv>0&&Math.floor(t*14)&1)g.globalAlpha=.45;
    if(q.dead){g.save();g.translate(x,Math.round(y)-9);g.rotate(Math.round(q.dead*14)*Math.PI/4);g.drawImage(fullC,-MID,9-FOOT);g.restore()}else blit(g,x,y,q);g.globalAlpha=1;
    if(q.bub){g.globalAlpha=.22;disc(x,y-8,15,'#7fd0e4');g.globalAlpha=1;for(let a=0;a<40;a++)R(x+Math.cos(a/40*6.283)*16,y-8+Math.sin(a/40*6.283)*16,1,1,'#d8f6fb')}
    if(!won&&tag>roof-14&&!q.out){label(q,x,tag);if(q.still&&race.count<=0)arrow(x,Math.round(tag-3-Math.abs(Math.sin(t*6))*4),1,'#ffe07a')}      // jump here
  }
  if(race.count>0){const c=word('YOU','#fff');g.drawImage(c,Math.round(p.x)-(c.width>>1),Y(p.y)-31-(save.wear.hat?9:0))}
}
const label=(q,x,y)=>{const c=word(nameOf(q).toUpperCase(),tint(q));g.drawImage(c,clamp(Math.round(x)-(c.width>>1),L0,R0-c.width),Math.round(y))};
// an arrow with its tip at x, y: d is 1 for down and -1 for up
function arrow(x,y,d,col){R(x,y+d,1,1,PAL.K);R(x-4,y-d*4,9,1,PAL.K);for(let i=0;i<4;i++){R(x-i-1,y-d*i,i*2+3,1,PAL.K);R(x-i,y-d*i,i*2+1,1,col)}}
// friends beyond the edge of the screen get an arrow and their name, and what they shout goes where he talks, as soon as he is quiet
function signs(Y){
  const top=Math.ceil(roofline/S)+4,end=H-lift-16;let up=0,down=0;
  if(G.mode==='play')for(const q of race.others){
    if(!q.out)continue;const x=clamp(Math.round(q.x),L0+20,R0-20);
    if(q.out<0){if(!up)arrow(x,top+1,-1,tint(q));label(q,x,top+8+9*up++)}else{if(!down)arrow(x,end+11,1,tint(q));label(q,x,end-9*down++)}
  }
  const o=race.yell;if(!o)return;const e=$('yell'),busy=!$('say').hidden||race.quiet>2.5;
  if(e.hidden!==busy)e.hidden=busy;
  if(!busy)o.end=o.end||G.t+o.t;if(G.mode!=='play'||G.t>(o.end||o.late)){race.yell=null;e.hidden=true}
}
