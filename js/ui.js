/* ---------- interface ---------- */
let shown='',rolled=0,pumped=0,arrived=false;                       // arrived: the loading screen has lifted
function hud(){
  if(G.mode!=='play'){if(shown!=='off'){shown='off';$('rv').hidden=true}return}
  gauge();
  if(rolled!==G.score)rolled=G.score<rolled?G.score:Math.min(G.score,rolled+Math.max(10,Math.ceil((G.score-rolled)/80)*10));
  const r=race.on?standing():haunting(),m=race.on?1:mult(),bar=G.combo&&!race.on?Math.ceil(clamp(G.ct/3.5,0,1)*12):0,beat=G.hearts===1?Math.floor(G.t*3)&1:0,rv=Math.round((G.rave>0?G.rave/8:G.heat)*24);
  const k=[G.hearts,beat,rolled,m,bar,rv,G.rave>0,G.beat,race.on&&race.place,r].join('|');if(k===shown)return;shown=k;
  const x=$('hh').getContext('2d');x.clearRect(0,0,39,11);for(let i=0;i<HP;i++)i<G.hearts&&!beat?x.drawImage(SPR.heart,i*10,1):(x.globalAlpha=.5,x.drawImage(SPR.empty,i*10+1,2),x.globalAlpha=1);
  if(pumped!==G.hearts){pumped=G.hearts;$('hp').setAttribute('aria-label',`${G.hearts} of ${HP} hearts`)}
  const n=race.on?PLACES[race.place-1]:num(rolled);$('pts').textContent=n;$('pts').setAttribute('aria-label',n+(race.on?' place':' points'));$('pts').className=(G.beat||race.on&&race.place===1?'gold ':'')+(n.length>7?'long':'');
  $('bst').textContent=race.on||r?r:G.goal?'Best '+num(G.goal):'';$('mx').textContent=m>1?'x'+m:'';$('mb').style.width=bar*4+'px';$('mb').className=bar?'on':'';
  $('rv').hidden=!rv;$('rv').className=G.rave>0?'on':'';$('rvb').style.width=rv*4+'px';
}
// Big words that fade by themselves, or at once with ''. Once out of sight they are gone, so VoiceOver never reads old ones.
const banner=(id,ms)=>{let T;const off=()=>{$(id).classList.remove('on');clearTimeout(T);T=setTimeout(()=>{$(id).textContent=''},300)};
  return s=>{if(!s)return off();$(id).textContent=s;$(id).classList.add('on');clearTimeout(T);T=setTimeout(off,ms)}};
const toast=banner('toast',1900),note=banner('note',2600);
let hinted='';
function hint(s){if(s===hinted)return;hinted=s;$('hint').textContent=s;$('hint').hidden=!s}
function ui(m){
  G.mode=m;const live=m==='play';
  $('hud').hidden=$('sub').hidden=$('ga').hidden=!live;$('title').hidden=m!=='title';$('end').hidden=live||m==='title';$('pad').hidden=!(live&&touch);
  if(!live){K.l=K.r=K.j=K.d=false;lit();hint('');toast('');note('')}
  if(m==='pause')holdOn(true);else if(m==='play')holdOn(false);else if(m!=='dead')moveOn();
  if(m==='title'){talk.next=1.6;title();if(arrived)rank('title');if(club.state==='in'&&!club.place&&club.share)fetchRanks('world')}else if(m==='play')rank('climb');
}
// the five best scores, with this run marked
function table(el,id){el.hidden=!save.tops.length;el.innerHTML=save.tops.map((t,i)=>`<li${t.id===id?' class="me"':''}><b>${i+1}</b><span>${num(+t.s)}</span><i>Tower ${+t.n}</i></li>`).join('')}
const goalRows=(open,tally)=>open.map(i=>{const q=goal(i),v=Math.min(1,(tally[q.k]||0)/q.n);return `<li><span>${q.text}</span><b>${q.pay}<i class="ic pearl" role="img" aria-label="pearls"></i></b><u role="img" aria-label="${Math.round(v*100)} percent done"><i style="width:${Math.round(v*100)}%"></i></u></li>`}).join('');
// how many pearls there are to spend, on the title and in the shop
const wealth=()=>{for(const[n,box]of[['prl','coin'],['prl2','purse']]){$(n).textContent=num(save.pearls);$(box).setAttribute('aria-label',num(save.pearls)+' pearls')}};
const canBuy=()=>[['shell',SHELLS],['eyes',EYES],['trail',TRAILS]].some(([k,l])=>l.some((q,i)=>!owns(k,i)&&save.pearls>=q.cost));
function title(){
  const r=save.run,b=best(),next=HATS[hatFor(b)+1];
  $('go').textContent=r?'Continue':'Start climbing';$('fresh').hidden=!r;wealth();
  $('ti').textContent=r?`Tower ${r.n}, ${ZONES[r.cp].toLowerCase()}\n${num(r.score)} points so far`:b?`Best ${num(b)}`+(next?`\n${next.name} at ${num(next.s)}`:''):'Hot soup is rising.\nHow high can you climb?';
  $('mcrab').className=canBuy()?'new':'';$('mgoals').className=save.proud?'new':'';$('daily').hidden=!ready();$('daily').className=dayNow().tries?'':'new';$('mrace').hidden=false;badge();
}

/* ---------- sheets: wardrobe, goals, friends, scores, settings, privacy ---------- */
let view='';
function sheet(v){
  if(view==='race'&&v!=='race')quit();
  view=v;$('sheet').hidden=!v;$('title').hidden=!!v||G.mode!=='title';moveOn();sfx.tap();if(!v)return title();
  for(const k of['day','crab','goals','race','scores','set','privacy'])$('v-'+k).hidden=k!==v;
  $('sh').textContent={day:'Daily',crab:'My crab',goals:'Goals',race:'Friends',scores:'Scores',set:'Settings',privacy:'Privacy'}[v];$('purse').hidden=!['day','crab','goals'].includes(v);wealth();
  if(v==='crab'){look={...save.wear};rack()}
  if(v==='day')dayPage();
  if(v==='goals'){if(save.proud)aim=1;goalsPage()}
  if(v==='race')enterLobby();
  if(v==='scores'){club.lists={};scores()}
  if(v==='set')settings();
  if(v==='privacy')papers();
  $('sheet').scrollTop=0;
}
const back=()=>{if(view!=='race'||!undial())sheet(view==='privacy'?'set':'')};
const PARTS=[['shell','Shell',SHELLS],['eyes','Eyes',EYES],['hat','Hats',HATS],['trail','Trail',TRAILS]];
const statue=()=>({on:true,vx:0,vy:0,walk:0,look:0,face:1,inv:0,dead:0,grip:0,rig:newRig(),trace:[]});
let tab=0,look=null;
const shots=new Map();                       // finished pictures for the wardrobe, so switching tabs is instant
function portrait(wear,part){
  const k=part+Object.values(wear).join();let c=shots.get(k);if(c)return c;c=canvas(30,28);shots.set(k,c);
  const x=c.getContext('2d'),q=statue();x.imageSmoothingEnabled=false;
  if(part==='trail'&&wear.trail){q.vx=60;const l=[];for(let k=0;k<60;k++){q.x=k*.42-3;q.y=27;wake(wear.trail,q,l,1/20,k/20);for(const a of l){a.l-=1/110;a.x+=a.vx/140;a.y+=a.vy/140}}specks(x,l.filter(a=>a.l>0),v=>v,true);return c}
  puppet(q,wear,.5,'');x.drawImage(fullC,15-MID,27-FOOT);return c;
}
function rack(){
  const[part,,list]=PARTS[tab],i=look[part],q=list[i],mine=owns(part,i),worn=save.wear[part]===i,make1=(cls,txt,fn)=>{const b=document.createElement('button');b.className=cls;b.setAttribute('aria-pressed',/^on/.test(cls));if(txt)b.textContent=txt;b.onclick=fn;return b};
  $('tabs').replaceChildren(...PARTS.map(([,name],k)=>make1(k===tab?'on':'',name,()=>{tab=k;look={...save.wear};sfx.tap();rack()})));
  $('rack').replaceChildren(...list.map((o,k)=>{
    const has=owns(part,k),b=make1((k===i?'on ':'')+(has?'':'locked'),'',()=>{look={...save.wear,[part]:k};if(has){save.wear[part]=k;store()}sfx.tap();rack()});
    b.append(portrait({shell:look.shell,eyes:part==='eyes'||part==='shell'?save.wear.eyes:0,hat:0,trail:0,[part]:k},part));
    if(!has){const t=document.createElement('i');t.textContent=part==='hat'?o.s>=1000?o.s/1000+'k':o.s:o.cost;b.append(t)}
    b.setAttribute('aria-label',o.name+(has?'':part==='hat'?`, needs ${num(o.s)} points`:`, ${o.cost} pearls`));return b}));
  $('item').textContent=q.name+(mine?'':part==='hat'?`\nBest score ${num(q.s)}`:save.pearls>=q.cost?`\n${q.cost} pearls`:`\n${q.cost-save.pearls} more pearls`);
  const can=!mine&&part!=='hat'&&save.pearls>=q.cost;$('buy').textContent=mine?worn?'Wearing':'Wear':can?'Buy':'Locked';$('buy').disabled=!can;wealth();
  $('doll').setAttribute('aria-label','Your crab trying on: '+PARTS.map(([k,,l])=>l[look[k]].name).join(', '));
}
// the crab trying things on: runs about, somersaults and dances
const doll=Object.assign(statue(),{x:70,y:54,t:0,parts:[]});let stage=null;
function rehearse(dt){
  const q=doll,c=q.t%7;q.t+=dt;
  if(q.on){q.vx=c<1.5?58:c<3.3?-58:c<4.2?clamp((70-q.x)*6,-58,58):0;if(c>4.3&&c<4.4){q.on=null;q.vy=-225;q.rig.spin=1;q.rig.sv-=6;q.vx=0}}
  else{q.vy+=700*dt;q.y+=q.vy*dt;if(q.y>=54){q.y=54;q.on=true;q.vy=0;q.rig.sv+=7}}
  q.x=clamp(q.x+q.vx*dt,18,122);q.look=Math.sign(q.vx);q.face=q.look||q.face;q.walk+=Math.abs(q.vx)*.16*dt;pose(q,dt);wake(look.trail,q,q.parts,dt,q.t);
  for(const a of q.parts){a.l-=dt;a.vy+=a.g*dt;a.x+=a.vx*dt;a.y+=a.vy*dt}q.parts=q.parts.filter(a=>a.l>0);
  const x=$('doll').getContext('2d');x.imageSmoothingEnabled=false;
  if(!stage){stage=canvas(140,64);const w=stage.getContext('2d'),f=(a,b,k,h,col)=>{w.fillStyle=col;w.fillRect(a,b,k,h)};
    for(let r=0;r<7;r++)for(let a=-16;a<140;a+=16){const b=a+(r&1?8:0),h=hash(b,r+40);f(b,r*8,16,8,h<.2?'#2f7480':'#26606b');f(b,r*8+7,16,1,'#1d4b55');f(b+15,r*8,1,8,'#1d4b55')}
    f(0,54,140,10,'#d9b27c');f(0,54,140,2,'#f8e0ab');f(0,53,140,1,PAL.K);for(let a=9;a<140;a+=14)f(a,57,1,7,'#a87850');for(let a=3;a<136;a+=9)if(hash(a,9)<.5)f(a,53,5,2,'#6fb552')}
  x.drawImage(stage,0,0);specks(x,q.parts,v=>v,true);q.talk=mouthing();puppet(q,look,q.t,c>5.2?'dance':'');blit(x,q.x,q.y,q);
}
function settings(news){
  const rows=[['snd','Music and sound',!save.mute],['voice','Crab voice',save.voice],['ghost','Race my ghost',save.ghost]];if(club.state==='in')rows.push(['share','Share my scores',club.share>0]);rows.push(['check','Age check',save.adult<2]);
  const more=document.createElement('button');more.textContent='Privacy';more.onclick=()=>sheet('privacy');
  $('rows').replaceChildren(...rows.map(([k,name,on])=>{const b=document.createElement('button'),s=document.createElement('b');b.textContent=name;s.textContent=on?'On':'Off';b.className=on?'on':'';b.setAttribute('aria-pressed',on);b.append(s);b.onclick=()=>flick(k);return b}),more);
  $('about').textContent=news||(save.adult>1?'The game starts without asking for your age. Switch the check on if children use this device.':'This game is for adults only, so it asks for your age every time you come back.');
  $('gate').hidden=true;$('rows').hidden=$('about').hidden=false;
}
function flick(k){
  sfx.tap();
  if(k==='snd')mute();
  if(k==='ghost')save.ghost=!save.ghost;
  if(k==='voice'){save.voice=!save.voice;hush();if(save.voice)say('Is this thing on?')}
  if(k==='share'){if(club.share<1){club.share=0;board='world';return sheet('scores')}share(false);return settings('New scores stay on this device. Privacy says how to have the old ones removed.')}
  if(k==='check')save.adult=save.adult>1?0:2;
  store();settings();
}
// The grown-ups' check: a sum with one chance. A wrong answer locks it for a minute, even if the game is restarted.
let gate=null;
function ask(why,then){
  gate=[why,then];
  const wait=Math.ceil((save.wait-Date.now())/1000);$('rows').hidden=$('about').hidden=true;$('gate').hidden=false;$('answers').replaceChildren();
  if(wait>0){$('sum').textContent=`Locked for ${wait} seconds.\nPlease ask a grown-up.`;return}
  const a=13+Math.floor(Math.random()*7),b=6+Math.floor(Math.random()*4),right=a*b;
  $('sum').textContent=`${why}\n\nWhat is ${a} x ${b}?`;
  $('answers').replaceChildren(...[right,right+10,right-b,right+a].sort(()=>Math.random()-.5).map(v=>{const o=document.createElement('button');o.textContent=v;o.onclick=()=>answer(v===right);return o}));
}
function answer(ok){
  if(ok)gate[1]();
  else{save.wait=Date.now()+60000;store();sfx.no();ask(...gate)}
}

/* ---------- a climb from start to finish ---------- */
function panel(h,txt,stats,btn,alt){$('over').hidden=!alt;$('over').textContent=alt||'';$('list').hidden=$('gl').hidden=true;$('eh').textContent=h;$('ep').textContent=txt;$('stats').textContent=stats;$('stats').hidden=!stats;$('again').textContent=btn;$('again').disabled=false;$('home').textContent='Home'}
function start(run){
  audio();moveOn();newRun(run);newTrail();ui('play');
  const first=ghost.q&&save.met<3;if(first){save.met++;store()}
  toast(first?'Race your\nghost!':G.day?'Daily\ntower':G.cp?ZONES[G.cp]:`Tower ${G.n}\n${G.n===3?'It gets hot':Object.keys(G.tw).length?TWISTS[Object.keys(G.tw)[0]]:SOUPS[(G.n-1)%5].name}`);
  freshStart();talk.quiet=0;talk.next=6;const again=flub.bad&&!run;flub.bad='';
  quip(G.day?'daily':ghost.q&&(first||Math.random()<.25)?'meet':again?'retry':G.n>2&&!G.cp?'hot':'start',first||again?1:.8,true);document.activeElement?.blur();
}
const earned=()=>{if(!acting)feats();return(G.earned?`\nPearls +${G.earned}`:'')+(G.won.length?`\nGoals done ${G.won.length}`:'')+(G.cups?`\nAchievements ${G.cups}`:'')};
function lose(){
  if(G.day)return dayOver(false);
  const haunted=ghostNews(),hat=bank(),s=G.score,first=!G.goal,keep=G.cp>0||G.n>1;save.sum.runs++;
  // carrying on costs half the points, and the soup eases off a little each time
  G.ease=Math.max(.45,G.ease-.14);save.run=keep?{...runState(),score:Math.floor(s/20)*10}:null;store();
  panel(G.beat?'New best!':'Crab soup',hat?`${HATS[hat].name} unlocked!`:`"${talk.last||line('die')}"`,`${num(s)} points`+(G.beat||first?`\n${G.topm} m up tower ${G.n}`:`\n${num(G.goal-s)} short of your best`)+haunted+earned(),'Play again',keep?'Carry on, half points':'');
  table($('list'),G.id);$('list').className=club.state==='in'&&club.share>0?'tops five':'tops';sink();
}
// the soup closes over him behind the panel
function sink(){
  ui('dead');focusLater('again');boast();
  p.dead=2;p.on=null;p.vx=0;G.pan=G.gey=null;G.soup=Math.max(TOP+26,Math.min(-18,(p.gy??p.y)+34));G.cam=camGoal();sfx.plop();burst(p.x,G.soup,16,['#fff3d9','#ffe3a0'],60,60);talk.last='';
}
function win(){
  talk.quiet=9;if(G.day)return dayOver(true);                        // he saves his breath for the lamp
  const heart=G.hearts*300,tower=1000*G.n;add(heart+tower,undefined,0,'',true);count('lamp');count('tower',G.n+1,true);save.sum.lamps++;outshine();
  const haunted=ghost.slain?ghostNews():'',hat=bank();save.run={...runState(),n:G.n+1,cp:0,got:[],shells:[],topm:0,ease:1};store();
  const next=twists(G.n+1),what=Object.keys(next).find(k=>!G.tw[k])||Object.keys(next)[0];
  panel(`Tower ${G.n} lit`,hat?`${HATS[hat].name} unlocked!`:G.n===2?'Next up: it gets hot from here.':what?`Next up: ${TWISTS[what].toLowerCase()}.`:'The next soup rises faster.',`${num(G.score)} points\nHearts +${num(heart)}\nTower +${num(tower)}\nShells ${G.shells.size} of 3`+haunted+earned(),'Next tower');limelight();
}
// He dances at the lamp, and the panel waits until it is lit.
function limelight(){
  p.vx=0;sfx.win();buzz('success');ui('won');boast();$('end').hidden=true;setTimeout(()=>{if(G.mode==='won'){$('end').hidden=false;focusLater('again');soon(G.day?'dayup':'win')}},1600);
}
function pause(){if(race.on)return raceMenu(true);if(G.mode==='play'&&!p.dead){panel('Paused',`${G.day?'Daily tower':'Tower '+G.n}, ${ZONES[p.y<TOP+2?ZN:zone()].toLowerCase()}`,`${num(G.score)} points\nShells ${G.shells.size} of 3`,'Keep climbing',G.day?'Start over':'New climb');$('gl').hidden=!G.open.length;$('gl').innerHTML=goalRows(G.open,G.tally);store();ui('pause');focusLater('again')}}
// clears the screen for the dying scene
function curtain(){$('hud').hidden=$('sub').hidden=$('rv').hidden=$('ga').hidden=$('pad').hidden=true;hint('');K.l=K.r=K.j=K.d=false}
let calmed=0;                                     // until then the panel takes no keys, so nobody who is still mashing them misses it
function focusLater(id){calmed=performance.now()+450;setTimeout(()=>{if(!$('end').hidden)$(id).focus({preventScroll:true})},450)}
$('go').onclick=()=>start(save.run);
$('fresh').onclick=()=>{if(save.run)bank(save.run);start(null)};
$('over').onclick=()=>{if(G.day){if(G.mode==='pause'){bank();climbToday()}else{home();sheet('day')}}else if(G.mode==='dead')start(save.run);else{bank();start(null)}};
function backToTitle(){if(G.mode==='pause')bank();newRun(save.run);atGround();ui('title')}
function home(){quit();backToTitle()}
$('home').onclick=home;
$('again').onclick=()=>{
  if(race.on)return race.done?another():raceMenu(false);
  if(G.mode==='pause'){audio();ui('play')}
  else if(G.day)climbToday();
  else if(G.mode==='dead')start(null);
  else if(G.mode==='won')start(save.run);
};
$('mcrab').onclick=()=>sheet('crab');$('mgoals').onclick=()=>sheet('goals');$('mrace').onclick=()=>sheet('race');$('mtops').onclick=()=>sheet('scores');$('mrank').onclick=()=>{board='world';sheet('scores')};$('mset').onclick=()=>sheet('set');$('shut').onclick=back;
$('buy').onclick=()=>{const k=PARTS[tab][0];if(buy(k,look[k])){sfx.buy();buzz('success');doll.rig.cheer=1;soon('buy');rack()}else sfx.no()};
const halt=()=>race.on?raceMenu(!race.menu):G.mode==='pause'?ui('play'):pause();
$('pz').onclick=()=>{halt();$('pz').blur()};
$('open').onclick=()=>{sfx.tap();race.state==='room'?startRace():openRoom()};$('other').onclick=other;$('invite').onclick=()=>{sfx.tap();invite()};$('dub').onclick=()=>{sfx.tap();save.name=(save.name+1)%NAMES.length;store();lobby()};
const loud=()=>{$('wav').style.display=save.mute?'none':'';$('snd').setAttribute('aria-pressed',!save.mute)};
const mute=()=>{save.mute=!save.mute;store();if(save.mute)hush();audio();loud();$('snd').blur()};
$('snd').onclick=mute;loud();

const MAP={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'j',KeyW:'j',Space:'j',ArrowDown:'d',KeyS:'d'};
const press=k=>{if(k==='j'&&!K.j)p.buf=.16;K[k]=true};
// On iPhone and iPad the app passes the keys on (see GameWebView). From then on the page's own key events are ignored, and one
// that comes from both sides counts once.
let relayed=false,own=null;
function key({code,down,shift}){
  relayed=true;const type=down?'keydown':'keyup';if(own?.type===type&&own.code===code&&performance.now()-own.at<200)return;
  dispatchEvent(new KeyboardEvent(type,{code,shiftKey:shift,cancelable:true}));
}
const echoed=e=>{if(!e.isTrusted)return false;if(relayed){e.preventDefault();return true}own={type:e.type,code:e.code,at:performance.now()};return false};
addEventListener('keydown',e=>{
  if(echoed(e)||e.ctrlKey||e.metaKey||e.altKey||!arrived)return;
  if(e.code==='KeyM')return mute();
  if(e.code==='Escape'&&view)return refocus(back);
  if(view==='race'&&race.state==='dial'){const d=/^(?:Digit|Numpad)(\d)$/.exec(e.code);if(d||e.code==='Backspace'){e.preventDefault();return dialled(d?d[1]:-1)}}      // a code can be typed as well
  if(e.code==='KeyP'||e.code==='Escape')return halt();
  const k=MAP[e.code],box=front();
  if(box)return browse(e,box);
  if(k&&G.mode==='play'){e.preventDefault();if(!e.repeat)press(k)}
});
addEventListener('keyup',e=>{if(echoed(e))return;const k=MAP[e.code];if(k)K[k]=false;held=''});
/* ---------- menus without touching the screen ---------- */
// The arrows go to the nearest button that way and scroll long pages, Tab goes through all of them, Return and Space press one,
// Escape goes back. The ring around a button only shows while somebody uses the keys.
const WAYS={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
const front=()=>!$('end').hidden?$('end'):view?$('sheet'):G.mode==='title'?$('title'):null;                // the menu that is open, if any
const stops=box=>[...box.querySelectorAll('button')].filter(b=>!b.disabled&&b.getClientRects().length);
const favourite=box=>{const l=stops(box);return box===$('sheet')?view!=='privacy'&&l[1]||l[0]:l.find(b=>b.classList.contains('go'))||l[0]};
const keyed=on=>document.documentElement.classList.toggle('keys',on);
let held='';                                                       // a key that was already down when the menu opened does nothing
function browse(e,box){
  const at=document.activeElement,l=stops(box),i=l.indexOf(at),way=WAYS[e.code],hit=/^(Space|(Numpad)?Enter)$/.test(e.code);
  if(box===$('end')&&performance.now()<calmed||e.repeat&&(hit||held!==e.code)){if(way||hit||e.code==='Tab')e.preventDefault();return}
  held=e.code;
  if(e.code==='Tab'){e.preventDefault();keyed(true);(i<0?favourite(box):l[(i+(e.shiftKey?-1:1)+l.length)%l.length])?.focus()}
  else if(way){e.preventDefault();keyed(true);if(i<0)favourite(box)?.focus();else walk(box,at,l,way)}
  else if(hit){e.preventDefault();keyed(true);const f=favourite(box);i>=0?at.click():box===$('title')?f?.click():f?.focus()}
}
function walk(box,at,l,[dx,dy]){
  const mid=r=>[r.left+r.width/2,r.top+r.height/2],own=pane.box(at),[x,y]=mid(own);let to=null,near=1e9;
  for(const b of l){const r=pane.box(b),[u,v]=mid(r);if(dx&&(r.bottom<=own.top||r.top>=own.bottom)||dy>0&&b===$('shut'))continue;   // left and right stay in the row, and the cross stays at the top
    const far=(u-x)*dx+(v-y)*dy,off=Math.abs((u-x)*dy)+Math.abs((v-y)*dx);if(far>4&&far+off*2<near){near=far+off*2;to=b}}
  if(dy)for(const page of[$('ranks'),box]){                          // is there more to read before the next button?
    const r=pane.box(page),top=r.top+(page===$('sheet')?$('shut').parentElement.offsetHeight:0),room=dy>0?page.scrollHeight-page.clientHeight-page.scrollTop:page.scrollTop;
    const unseen=()=>{const t=to&&pane.box(to);return!t||(dy>0?t.bottom>r.bottom:t.top<top)};
    if(r.height&&room>2&&unseen()){page.scrollTop+=dy*Math.min(room,120);if(unseen())return}
  }
  to?.focus({preventScroll:true});
}
// A button is often redrawn when it is pressed, and pages come and go. The keys then go on from the same place, from the button
// that opened the page, or from the first one of a new page. VoiceOver goes along.
let opener='';
function refocus(act){
  const box=front(),was=view,i=box?stops(box).indexOf(document.activeElement):-1;act?.();
  setTimeout(()=>{
    const now=front(),at=document.activeElement;if(!now||now.contains(at)&&at.getClientRects().length)return;
    const l=stops(now);(now===box&&view===was&&l[i]||now===$('title')&&l.find(b=>b.id===opener)||favourite(now))?.focus({preventScroll:now!==box||view!==was});
  },0);
}
addEventListener('click',e=>{
  const b=e.target.closest?.('button');if(!b)return;
  if(front()===$('title'))opener=b.id;refocus();
},true);
addEventListener('pointerdown',()=>keyed(false),true);
/* ---------- game controllers ---------- */
// Stick or cross to walk, any of the four big buttons to jump, the menu button to pause. In a menu they do what the arrow keys,
// Space and Escape do, and one button is always picked. Nobody is asked before a controller says hello, so it costs players
// without one nothing.
let pads=false,wired=new Set();
function controller(){
  if(!pads)return;const c=[...navigator.getGamepads()].find(q=>q?.connected);if(!c)return;
  const b=i=>!!c.buttons[i]?.pressed,[x=0,y=0]=c.axes,menu=front(),now=new Set(),on=(is,k)=>is&&now.add(k);
  on(b(14)||x<-.4,'ArrowLeft');on(b(15)||x>.4,'ArrowRight');on(b(13)||y>.6,'ArrowDown');on(menu&&(b(12)||y<-.6),'ArrowUp');
  on(b(0)||!menu&&(b(1)||b(2)||b(3)),'Space');on(menu&&b(1),'Escape');on(b(8)||b(9),'KeyP');
  if(now.size)keyed(true);if(now.size&&touch&&!menu){touch=false;size();$('pad').hidden=true}      // the buttons on the screen come back with the first touch
  const send=(type,code)=>dispatchEvent(new KeyboardEvent(type,{code,cancelable:true})),was=wired;wired=now;
  for(const k of was)if(!now.has(k))send('keyup',k);for(const k of now)if(!was.has(k))send('keydown',k);
  const box=front();if(box&&!box.contains(document.activeElement)&&document.documentElement.classList.contains('keys'))favourite(box)?.focus({preventScroll:true});
}
addEventListener('gamepadconnected',()=>{pads=true});
addEventListener('gamepaddisconnected',()=>{wired=new Set();K.l=K.r=K.j=K.d=false;pause()});
const lit=()=>{$('bl').classList.toggle('on',K.l);$('br').classList.toggle('on',K.r);$('bj').classList.toggle('on',K.j)};
let thumb=null;
let half=0;const steer=e=>{const left=e.clientX<half;if(left===K.l&&K.r===!left)return;K.l=left;K.r=!left;lit()};
const drag=$('lr'),hop=$('bj');
drag.addEventListener('pointerdown',e=>{e.preventDefault();thumb=e.pointerId;const b=drag.getBoundingClientRect();half=b.left+b.width/2;drag.setPointerCapture(e.pointerId);steer(e)});
drag.addEventListener('pointermove',e=>{if(e.pointerId===thumb)steer(e)});
for(const n of['pointerup','pointercancel','lostpointercapture'])drag.addEventListener(n,e=>{if(e.pointerId===thumb){thumb=null;K.l=K.r=false;lit()}});
hop.addEventListener('pointerdown',e=>{e.preventDefault();hop.setPointerCapture(e.pointerId);press('j');lit()});
for(const n of['pointerup','pointercancel','lostpointercapture'])hop.addEventListener(n,()=>{K.j=false;lit()});
cv.addEventListener('pointerdown',()=>{if(G.mode==='play'&&p.dead)p.buf=.16;if(G.mode==='title'&&!view&&arrived){audio();p.rig.cheer=.5;chat()}});      // poke him for another joke
addEventListener('contextmenu',e=>{if(e.target.closest('#pad,canvas'))e.preventDefault()});
addEventListener('touchstart',()=>{if(!touch){touch=true;size();if(G.mode==='play')$('pad').hidden=false}},{passive:true});
addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});

// Sky and sea fill the whole screen. The tower and everything to read or press keep to the safe area, wherever the camera is.
const box=cv.parentNode;
function size(){
  const{w,h,dots:d}=pane;ROOM=box?.clientWidth||w;PORT=box?.offsetLeft||0;
  S=Math.max(1,Math.floor(Math.min(ROOM/182,h/214)*d)/d);
  W=Math.ceil(w/S);H=Math.ceil(h/S);OX=Math.round((W-TW)/2+(PORT*2+ROOM-w)/2/S);const c=$('s');c.width=cv.width=W;c.height=H;cv.height=H+1;slid=-1;gauged='';
  c.style.width=cv.style.width=W*S+'px';c.style.height=H*S+'px';cv.style.height=(H+1)*S+'px';
  const ga=$('ga'),beside=(PORT+ROOM)/S-OX-TW>13;ga.width=8;ga.height=0;ga.style.width=8*S+'px';ga.style.left=(OX+TW+(beside?6:-10)-2)*S-PORT+'px';ga.style.top=(Math.round(H*.24)-4)*S+'px';
  const pad=parseFloat(getComputedStyle($('pad')).paddingBottom)+parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pad'));
  lift=touch?Math.max(44,Math.round(pad/S)+14):44;
  const low=touch?pad+22:16,line=parseFloat(getComputedStyle($('hint')).lineHeight)||25;
  stand=Math.max(lift,Math.ceil((low+line*2+30)/S));document.documentElement.style?.setProperty('--low',low+'px');
  roofline=(parseFloat(getComputedStyle($('sub')).top)||70)+30;
  document.documentElement.style?.setProperty('--mouth',Math.round((lift+(save.wear.hat?46:38))*S)+'px');
  if(level)G.cam=camGoal();
}
// Nobody has a thumb free while they turn the device, or open and close a folding one. So the climb waits, unless friends are racing on.
let shape=[pane.w,pane.h];
addEventListener('resize',()=>{
  const[a,b]=shape,{w,h}=pane;shape=[w,h];size();
  if(!race.on&&(a>b!==w>h||Math.abs(w*h/(a*b)-1)>.2))pause();
});
// iOS reports the camera and the home bar a moment after the page starts, and without a resize. `edge` is as big as they are.
let edges='0,0,0,0';
if(window.ResizeObserver){
  const watch=new ResizeObserver(()=>{const e=$('edge'),k=[e.offsetWidth,e.offsetHeight,box.offsetLeft,pane.w-box.offsetLeft-box.clientWidth].join();if(k!==edges){edges=k;size()}});
  watch.observe($('edge'));watch.observe(box);
}

// Repaints every kept picture and empties every cache, so the climb goes on as if nothing had happened.
function revive(){
  for(const c of[...canaries,...Object.values(SPR),...gears.flat(),...cloud,...springs]){const fresh=c.again();c.width=c.width;c.getContext('2d').drawImage(fresh,0,0)}
  for(const m of[words,skins,discs,jets,chunks,pcache,stamps,shots,pics])m.clear();
  for(const c of[crabC,inkC,fullC,shadeC,$('hh'),$('doll')])c.width=c.width;
  skyC=far1=stage=null;shown='';icons();const at=G.cam;size();G.cam=at;if(view==='crab')rack();if(view==='goals')goalsPage();
}
const probe=canvas(1,1);
const blank=()=>canaries.some(c=>{probe.width=1;const x=probe.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0);return x.getImageData(0,0,1,1)?.data[3]===0});
let looks=0,rest=2,futile=0;
// Looks at a test pixel: a few times after any long gap between frames, and every two seconds while nobody is climbing.
function guard(gap){
  if(gap>.12){looks=5;rest=0}
  rest-=Math.min(gap,.1);if(rest>0||!looks&&G.mode==='play'||futile>2)return;
  rest=looks?.5:2;if(looks)looks--;
  if(blank()){revive();futile=blank()?futile+1:0}
}
// The small pictures on buttons go to the style sheet as squares of colour. Browsers that hide people from trackers would hand out noise if
// the page read them back from a canvas.
const squares=({rows,rim,pal,width,height})=>{
  const at=new Map(),put=(a,b,ink)=>rows.forEach((r,j)=>[...r].forEach((q,i)=>{if(q!=='.')at.set(`${i+a} ${j+b}`,ink||pal[q])})),by={};
  if(rim)for(const[a,b]of[[0,1],[2,1],[1,0],[1,2]])put(a,b,PAL.K);put(rim,rim);for(const[xy,ink]of at)by[ink]=(by[ink]||'')+`M${xy}h1v1h-1z`;
  return`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" shape-rendering="crispEdges">${Object.entries(by).map(([ink,d])=>`<path fill="${ink}" d="${d}"/>`).join('')}</svg>`;
};
const icons=()=>{for(const k of['pearl','mini','star','cup','duo'])document.documentElement.style?.setProperty('--'+k,`url("data:image/svg+xml,${encodeURIComponent(squares(SPR[k]))}")`)};
let last=0,acc=0,slow=0,calmFor=0,halves=0,late=.024;
// The safety net: if frames keep arriving late, decorations go first. They come back after a good stretch.
function keepUp(dt){
  slow=Math.max(0,slow+(dt>late?1:-.12));calmFor=dt>.024?0:calmFor+dt;halves=dt>.029&&dt<.038?halves+1:Math.max(0,halves-3);
  if(slow>14&&lite<2){lite++;slow=0;calmFor=0}else if(lite&&calmFor>25){lite--;calmFor=0}
  // An even 30 a second although everything is left out: that is Low Power Mode, not a slow phone. Everything comes back, and only slower frames count as late.
  if(halves>90&&lite===2&&late<.03){late=.04;lite=slow=0}else if(calmFor>3)late=.024;
}
// Screens show 30 to 240 frames a second, and the game has to run at the same speed on all of them. pulse: how long a frame lasts on
// this one. Of the last 60 gaps between frames the typical short ones count, so a few late frames don't spoil it.
let pulse=1/60,debt=0;const gaps=[];
function measure(dt){
  if(gaps.push(dt)<60)return;
  const low=gaps.sort((a,b)=>a-b)[20],near=gaps.filter(q=>q>low*.75&&q<low*1.25);pulse=near.reduce((a,b)=>a+b)/near.length;gaps.length=0;
}
// What a frame is worth: how many steps, how long each one is, and the time they make up.
function portion(dt){
  const beats=pulse*120,whole=Math.round(beats);
  if(whole&&Math.abs(beats/whole-1)<.025){                         // 30, 40, 60 or 120 frames: a whole number of steps, and rounding away the clock's jitter keeps the motion even
    const n=Math.round(dt*120);if(n&&Math.abs(dt*120-n)<.4){dt=n/120;acc=1e-6}acc+=dt;
    const m=Math.floor(acc*120);acc-=m/120;return[m,1/120,dt];
  }
  const k=Math.round(dt/pulse),even=Math.max(0,(k&&Math.abs(dt/pulse-k)<.4?k*pulse:dt)+debt*.1);debt=clamp(debt+dt-even,-.05,.05);      // 75, 90, 144 or 165: steps cut to fit the frame
  const m=Math.max(1,Math.ceil(even*120-.05));return[m,even/m,even];
}
function frame(now){
  requestAnimationFrame(frame);controller();
  const gap=(now-last)/1000;last=now;guard(gap);if(gap<.25){keepUp(gap);measure(gap)}
  const[n,h,dt]=portion(Math.min(.1,gap));if(G.mode!=='pause')for(let i=0;i<n;i++)step(h);
  draw();if(view==='crab')rehearse(dt);
  chatter(dt);music();hud();prepare();if((glance+=dt)>1){glance=0;feats()}
}
// While another tab is in front, the browser draws no frames. A game with friends goes on all the same: a worker keeps the time for it.
let shift=null;
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden||!race.state){shift?.terminate();shift=null;return}
  try{shift=shift||new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'])));shift.onmessage=()=>{const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;for(let n=Math.round(dt*120);n-->0;)step(1/120)}}catch(e){}
});
const atGround=()=>{const c=G.cp;if(c){place(0);G.cp=c}};       // the title always shows the foot of the tower
// The logo glides from where the loading screen left it to its place on the title. The app calls this when the loading screen lifts.
function enter(mid=pane.h/2){
  if(arrived)return;arrived=true;const l=$('logo'),r=pane.box(l);
  if(!calm&&r.width){l.style.transition='none';l.style.transform=`translateY(${mid-r.top-r.height/2}px) scale(${256/r.width})`;l.offsetWidth;l.style.transition='';l.style.transform=''}
  $('title').classList.add('in');audio();rank('title');grant();
}
// A dress rehearsal behind the loading screen. The first time anything is drawn, laid out or played costs several times
// more than the next, so every scene and sheet is used once before the player sees a thing. On a phone that is busy
// with something else it stops when its time is up: a short wait matters more than a perfect first minute.
async function rehearsal(until){
  const keep=JSON.stringify(save),loud=out,next=()=>new Promise(r=>requestAnimationFrame(r)),
    climb=(n,cp)=>{newRun({n,cp,time:0,got:[],shells:[],score:0,topm:0,id:0});ui('play');const q=level.pl.filter(q=>q.z===cp)[9];p.x=q.x+q.w/2;p.y=q.y;p.on=q;G.cam=camGoal();G.soup=p.y+70;G.wait=9;p.inv=0},
    acts=[()=>{sfx.tap();for(let i=0;i<16;i++)skin(RAINBOW,i/8)},()=>{climb(1,0);G.combo=20;rave();note('Goal done');hint('Swipe')},()=>{climb(5,1);G.pan={d:1,x:60,y:p.y-8,t:0,a:0,dead:0}},()=>{climb(6,3);G.gey={x:88,t:1.3};say(line('joke'));chatter(.1)},()=>chatter(.4),
      ()=>{climb(1,1);ghost.q={...statue(),x:60,y:p.y,wear:{...save.wear,shell:SPOOK},trace:[{x:50,y:p.y,l:.2}]}},()=>{ghost.q.gone=true},()=>{ghost.q=null;pause()},()=>{climb(1,1);G.hearts=1;hurt(1,'gull')},()=>{for(let i=0;i<99;i++)step(1/120)},()=>lose(),()=>{for(let i=0;i<40;i++)step(1/120)},()=>{climb(1,3);win();$('end').hidden=false},
      ()=>{ui('title');sheet('goals')},()=>{aim=1;goalsPage()},()=>sheet('day'),()=>sheet('race'),()=>sheet('scores'),()=>sheet('set'),()=>sheet('privacy'),()=>{sheet('crab');rehearse(.02)},...[1,2,3].map(k=>()=>{tab=k;rack();rehearse(.02)})];
  acting=true;if(ac)out=ac.createGain();                                    // the sounds go nowhere
  try{for(const act of acts){if(arrived||performance.now()>until)break;act();draw();hud();await next()}}catch(e){console.error(e)}
  tab=aim=0;sheet('');out=loud;for(const k in save)delete save[k];Object.assign(save,JSON.parse(keep));hint('');toast('');note('');ghost.q=null;Object.assign(talk,{on:false,busy:false,held:false,fun:false,hold:0,ask:null,due:null});$('say').hidden=true;look=null;chunks.clear();acting=false;
}
function boot(){
  icons();size();feats(true);newRun(save.run);atGround();ui('title');
  // everything slow happens now, behind the loading screen: sound, art for the first floor, every ledge and hat
  audio();draw();const reels=studio();for(let i=0;i<8;i++)prepare();for(const l of level.pl)if(l.type!=='floor')ledge(l);for(const r of[9,12,14,30,32,34,58,59])glow(r);
  const app=!!bridge().ready,open=()=>requestAnimationFrame(n=>{last=n;frame(n)});if(!app)open();
  // tell the app to lift its loading screen once the font is in and a frame is on screen
  Promise.resolve(document.fonts?.ready).then(async()=>{
    const next=()=>new Promise(r=>requestAnimationFrame(r));
    if(app){
      const until=performance.now()+2500;await rehearsal(until);await Promise.race([reels,new Promise(r=>setTimeout(r,Math.max(0,until-performance.now())))]);newRun(save.run);atGround();ui('title');open();
      for(let calm=0,was=await next(),end=was+1000;calm<6&&was<end;){const now=await next();calm=now-was<24?calm+1:0;was=now}     // and wait a moment until frames arrive evenly
      if(blank())revive();
    }
    else{await next();await next()}
    app?native('ready','ready'):enter();
  });
}
boot();
