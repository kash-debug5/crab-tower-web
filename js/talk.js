/* ---------- how he talks ---------- */
// What he says is in jokes.js. This is when he says it, and how.
const talk={on:false,s:'',t:0,len:0,w:0,quiet:0,next:1.6,n:0,seen:-1,last:'',busy:false,ask:null,fun:false,ha:0,sting:'',hold:0,told:0};
const voiced=()=>!!bridge().say&&save.voice&&!save.mute;
const decks={};
// Every pile is shuffled, so nothing repeats until all of it has been used.
function shuffle(k){if(!decks[k]?.length)decks[k]=LINES[k].map((_,i)=>[Math.random(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1])}
function line(k){
  shuffle(k);return LINES[k][decks[k].pop()].replaceAll('{soup}',SOUPS[(G.n-1)%5].name.toLowerCase());
}
// Says a line out loud, with a bubble that types itself out.
function say(...lines){
  const text=lines.join(' ');
  Object.assign(talk,{on:true,small:false,s:text,t:0,seen:-1,len:voiced()?3.5+text.length*.11:1.5+text.length*.062,busy:true,quiet:race.on?4:7,fun:false,ha:0,sting:'',hold:0});p.rig.laugh=0;if(race.on&&!race.done)shout(text);
  if(voiced()){native('say',lines.join('\n'));duck(true)}
}
function hush(){if(!talk.on&&!talk.busy)return;talk.on=talk.busy=talk.fun=false;talk.hold=p.rig.laugh=0;$('say').hidden=true;native('say','');duck(false)}
function spoken(){                          // browser.js calls this when the voice stops
  talk.busy=false;if(talk.on&&talk.fun)return punch();
  p.rig.laugh=0;duck(false);if(talk.on)talk.len=Math.min(talk.len,talk.t+.9);
}
// After a joke comes a sting from the band, with a face to match, and then he cracks himself up. The words stay on screen meanwhile.
// Every eighth joke falls flat instead: crickets, and a word about the audience.
const STINGS={joke:['badum','badum','honk'],wink:['wolf','boing'],confess:['wah']},SECONDS={badum:.8,honk:.55,wolf:1,boing:.6,wah:1.1,crickets:1.7};
const tell=(text,laugh='laugh',sting='')=>{say(text);talk.fun=laugh;talk.sting=sting};
function joke(k){
  save.sum.jokes++;const s=STINGS[k]||[''],flat=k!=='wink'&&s[0]&&++talk.told%8===0;
  tell(line(k),flat?'crowd':k==='wink'?'smirk':'laugh',flat?'crickets':s[Math.floor(Math.random()*s.length)]);
}
function punch(){
  const s=talk.sting,r=p.rig;if(!s)return giggle();
  talk.sting='';talk.hold=SECONDS[s];talk.len=talk.t+talk.hold+.3;duck(false);sfx[s]();
  if(s==='wolf'||s==='boing')r.wink=talk.hold;else if(s==='wah')r.blush=4;else if(s!=='crickets')r.cheer=.45;
}
function giggle(){
  const laugh=talk.fun;if(laugh==='crowd'){const small=talk.small;say(line(laugh));talk.small=small;return}
  talk.fun=false;talk.ha=1;talk.len=talk.t+(voiced()?4.5:1.6);p.rig.laugh=talk.len-talk.t;
  if(voiced()){talk.busy=true;native('say',line(laugh));duck(true)}else sfx.laugh();
}
const learning=()=>!race.on&&save.seen<LESSONS.length&&G.n===1;
// In the quiet stretches of a climb he talks to the player, but not while the soup is at his heels or the chef is in the way.
function smallTalk(dt){
  if(race.on)return taunting(dt);
  if(talk.quiet>0||p.dead||learning()||G.soup-p.y<105||p.y<TOP+130||G.rave>0||(talk.next-=dt)>0)return;
  talk.next=2.5+Math.random()*4;const r=Math.random();if(r<.15)return riddle();
  if(r<.42)(Math.random()<.35?joke:k=>say(line(k)))('banter');else joke(r<.58?'confess':r<.78?'wink':'joke');
  talk.small=true;
}
// A remark on what just happened. It cuts off small talk, but he never talks over another remark, and he keeps quiet during the first lesson.
function quip(k,odds=1,rush){
  if(G.mode!=='play'||p.dead||learning()||talk.quiet>(rush?talk.small?9:race.on?2:4:0)||Math.random()>odds)return false;say(line(k));return true;
}
function lastWords(why){
  const k=why==='soup'?'boiled':'die',lines=[line(k)];flub.bad=flop();
  if(flub.bad)lines.push(line(flub.bad));else if(why==='soup')lines.push(line(k));     // a bad climb gets a roast, and soup deserves two swear words
  talk.last=lines.join(' ');say(...lines);
}
/* ---------- roasts ---------- */
// He makes fun of the player, but only for a reason, not all the time, and never in the first lesson. Friends get the trash talk instead.
const flub={falls:[],hits:[],m:0,same:0,since:0,last:0,from:0,low:0,bad:'',grave:null};
const freshStart=()=>Object.assign(flub,{falls:[],hits:[],m:G.topm,same:0,since:G.time,last:G.time-6,from:G.time,low:G.topm});
function roast(k){
  if(race.on||G.time-flub.last<13||!quip(Math.random()<.4?'roast':k,1,true))return false;
  Object.assign(flub,{last:G.time,since:G.time,falls:[],hits:[],same:0});talk.small=true;if(Math.random()<.5)talk.fun='laugh';return true;                  // small: anything urgent may cut in
}
const lately=(list,s)=>{while(list.length&&G.time-list[0]>s)list.shift();list.push(G.time);return list.length};
function landed(l){                         // called before the landing counts
  const m=Math.round(-l.y/10),was=flub.m;flub.m=m;if(race.on)return;
  if(m>G.topm){flub.since=G.time;flub.same=0}
  else if(m<was-4){if(lately(flub.falls,25)>2)roast('fall')}
  else if(m===was&&++flub.same>5)roast('stuck');
}
const jinx=()=>!race.on&&lately(flub.hits,10)>1&&roast('clumsy');          // two hearts in ten seconds
const dawdle=()=>{if(G.time-flub.since>22&&p.y>TOP+130)roast('stuck')};
// Was that a bad climb? The same spot again, over in no time, or nowhere near what this player can do.
function flop(){
  if(acting)return'';const g=flub.grave,time=G.time-flub.from,same=g&&g[0]===G.n&&Math.abs(g[1]-G.topm)<=6;flub.grave=[G.n,G.topm];
  if(race.on||G.beat||learning())return'';
  return same&&time<90?'again':time<22?'quick':G.topm-flub.low<25||G.goal>=800&&G.score<G.goal*.35?'flop':'';
}
// Asks a riddle and leaves the player three seconds to think, counted from the moment he has finished asking.
function riddle(){save.sum.jokes++;const[q,a]=line('riddle').split('|');say(q);talk.small=G.mode==='play';talk.ask={q,a,left:3,asked:false,mode:G.mode}}
function ponder(dt){
  const r=talk.ask,mine=talk.on&&talk.s===r.q;
  if(G.mode==='pause'||view)return;                                 // the clock stops with the game
  if(G.mode!==r.mode||p.dead||!mine&&!r.asked){talk.ask=null;return}
  if(!r.asked)r.asked=voiced()?!talk.busy||talk.t>talk.len-.1:talk.t*34>=r.q.length;
  if(!r.asked||talk.on&&!mine)return;                               // something urgent got in first: the answer follows it
  const n=Math.ceil(r.left);if(mine&&r.left>1&&r.left-dt<=1)sfx.roll();r.left-=dt;talk.quiet=Math.max(talk.quiet,1);
  if(r.left<=0){talk.ask=null;tell(r.a);talk.small=r.mode==='play';return}
  if(mine){talk.len=talk.t+.5;if($('sc').textContent!==String(n)){$('sc').textContent=n;sfx.tap()}}
}
const chat=()=>{
  if(talk.ask?.asked)return;                                        // no peeking: poking him does not bring the answer any sooner
  talk.next=8+Math.random()*4;talk.ask=null;if(nagging())return say(line('join'));
  if(flub.bad){flub.bad='';return tell(line('roast'))}               // back from a bad climb
  const list=['joke','wink','riddle','confess','joke','wink'],k=list[talk.n++%list.length];k==='riddle'?riddle():joke(k);
};
// Runs every frame: types the bubble out, closes it, and starts the next joke on the title screen.
function chatter(dt){
  if(club.away)return;
  if(talk.quiet>0)talk.quiet-=dt;
  if(talk.ask)ponder(dt);
  if(!talk.on){if(talk.ask)return;if(view==='race')loiter(dt);else if(G.mode==='play')smallTalk(dt);else if(G.mode==='title'&&!view&&arrived&&(talk.next-=dt)<=0)chat();return}
  talk.t+=dt;if(talk.hold>0&&(talk.hold-=dt)<=0){talk.hold=0;return giggle()}
  const e=$('say'),n=Math.min(talk.s.length,Math.floor(talk.t*34)),show=G.mode==='title'&&!view||G.mode==='play';
  if(n!==talk.seen){
    if(!voiced()&&n%2&&/[a-z0-9]/i.test(talk.s[n-1]||''))sfx.blip();
    const fresh=talk.seen<0;if(fresh){e.className=G.mode==='title'?'':'low';e.style.left=e.style.marginBottom=''}
    talk.seen=n;$('sa').textContent=talk.s.slice(0,n);$('sb').textContent=talk.s.slice(n);if(fresh)$('sc').textContent='';if(fresh)e.setAttribute('aria-label',talk.s);e.hidden=!show;
    if(fresh&&G.mode==='title'){                                  // on a short phone a long joke slides down a little, so the buttons stay free
      talk.w=e.offsetWidth||0;e.style.marginBottom=-Math.max(0,Math.ceil($('go').getBoundingClientRect().bottom+14-e.getBoundingClientRect().top))+'px'}
  }
  e.hidden=!show;
  if(show&&G.mode==='title'){const w=talk.w,x=(OX+p.x)*S-PORT,l=clamp(x-w/2,12,Math.max(12,ROOM-w-12));e.style.left=l+'px';e.style.setProperty?.('--tail',clamp(x-l,22,Math.max(22,w-22))+'px')}
  if(talk.ha&&p.rig.laugh>.3&&talk.t*3.4>=talk.ha){const n=talk.ha=Math.floor(talk.t*3.4)+1;pop('HA',p.x+(n&1?21:-21),p.y-12,'#ffe07a')}
  if(talk.t>talk.len&&talk.fun&&!talk.hold)punch();
  if(talk.t>talk.len){p.rig.laugh=0;talk.on=talk.busy=false;e.hidden=true;duck(false)}
}
const mouthing=()=>talk.on&&!talk.hold&&talk.t<talk.len-.7&&(!voiced()||talk.busy)&&Math.floor(talk.t*13)%3>0;
