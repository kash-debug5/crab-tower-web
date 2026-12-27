/* ---------- the world leaderboard ---------- */
// Apple's Game Center does the signing in and the ranking (see Leaderboard.swift). The page asks for a list and draws what
// comes back. state: off (no app around the page), wait, out, settings (Apple's sheet will not come again), closed, failed
// (no answer, or no internet) or in. share: whether this player wants to be on it: 1 yes, -1 no, 0 not asked yet.
const club={state:bridge().rank?'wait':'off',child:false,away:false,owner:true,share:0,lists:{},told:{},duels:false,place:0,tries:0,nagged:false,joining:false,clock:0};
const CLUBS=[['world','World'],['week','Week'],['friends','Friends'],['mine','Mine']];
let board='world';
const rank=ask=>native('rank',ask);
// No score leaves the device before the player has said yes. For a child, a grown-up has to. The app remembers the answer for
// each Game Center player, so on a shared iPad nobody answers for anybody else.
function share(yes){
  club.share=yes?1:-1;rank(yes?'yes':'no');club.lists={};badge();if(!yes)return;
  if(best())rank('best '+best());boast();if(G.mode==='title')say(line('welcome'));
}
function signedIn(news){
  const was=club.state;Object.assign(club,news,{away:false},was==='failed'&&news.state==='wait'&&{state:was});
  if(club.child&&save.adult){save.adult=0;store();title();mindYourLanguage();if(view==='set')settings()}         // a child's account never gets the grown-up jokes
  if(club.state==='in'&&was!=='in'){
    club.lists={};club.told={};boast();if(best()&&club.share>0)rank('best '+best());if(view!=='scores'&&club.share)fetchRanks('world');
    if(club.joining&&G.mode==='title'&&club.share>0)say(line('welcome'));
  }
  if(club.state!=='out')club.joining=false;patience();badge();if(view==='scores')scores();if(view==='day')dayPage();
}
// Game Center does not always answer. After 15 seconds the player can try again.
function patience(){
  if(club.state!=='wait'){clearTimeout(club.clock);club.clock=0}
  else club.clock||=setTimeout(()=>{club.clock=0;club.state='failed';badge();if(view==='scores')scores()},15000);
}
// The button at the top of the title: the way in, or the player's place in the world.
function badge(){
  const inside=club.state==='in',open=inside&&!club.share;$('mrank').hidden=!(inside?club.place||open:['out','settings','failed'].includes(club.state));
  $('place').textContent=open?'World':inside?'No. '+num(club.place):'Sign in';$('mrank').setAttribute('aria-label',open?'World leaderboard':inside?`Number ${num(club.place)} in the world`:'Sign in to the world leaderboard');
}
// He mentions the sign-in once and never again, and not at all after Apple's own sheet has asked.
function nagging(){
  if(club.nagged||save.nag||club.state!=='out'&&club.state!=='settings')return false;
  club.nagged=true;save.nag++;store();return true;
}
function away(){club.away=club.nagged=club.joining=true;hush()}                                                    // Apple's sheet is up: he waits quietly
addEventListener('pointerdown',()=>{club.away=false},true);
function ranking(news){
  const done=news.state==='done';if(!done&&club.lists[news.scope]?.state==='done')return;       // an old list is better than none
  club.lists[news.scope]=news;if(news.scope==='today')return todays(news);
  if(done&&news.scope==='world'){
    club.place=news.rank;badge();
    if(!club.place&&best()&&club.share>0&&club.owner&&club.tries++<3)setTimeout(()=>{if(!club.place&&G.mode==='title')rank('world')},4000);   // a first score takes a moment to count
  }
  if(view==='scores')scores();
}
// After a climb: the player between the nearest rivals, in place of the scores from this device.
function placed(news){club.place=news.rows.find(r=>r.me)?.rank||club.place;if(G.mode==='dead'&&!$('end').hidden)rows($('list'),news.rows)}
function fetchRanks(k){
  const mine={state:'wait'};club.lists[k]=mine;rank(k);
  setTimeout(()=>{if(club.lists[k]===mine)ranking({scope:k,state:'failed'})},15000);
}
// Other players choose their own names, so they are only ever written as plain text.
function rows(el,list){
  el.hidden=false;el.style.setProperty?.('--n',Math.max(0,...list.map(r=>num(r.rank).length))+'ch');el.replaceChildren(...list.map((r,i)=>{
    const li=document.createElement('li');li.className=(r.me?'me ':'')+(i&&r.rank>list[i-1].rank+1?'gap':'');
    li.append(...[['b',num(r.rank)],['span',r.me?'You':r.name],['i',num(r.score)]].map(([tag,text])=>{const e=document.createElement(tag);e.textContent=text;return e}));return li;
  }));
}
const ASK={
  wait:['Asking Game Center...'],
  out:['Sign in with your Apple Account and see how you rank against the whole world.','Sign in'],
  settings:['Open the Settings app, tap Game Center and sign in with your Apple Account.\nThen come back here.','Try again'],
  ask:['Put your scores on the world leaderboards?\nEveryone who plays can see them, with your Game Center name and picture. Your achievements go to Game Center too.','Yes, show them','No, just look'],
  askup:['Your scores can go on the world leaderboards. Everyone who plays can see them, with your Game Center name and picture. Your achievements go to Game Center too.\nA grown-up has to decide.','Ask a grown-up','No, just look'],
  closed:["The world leaderboard isn't open yet.\nYour scores are safe under Mine."],
  failed:["Game Center didn't answer.\nCheck your internet connection.",'Try again'],
  world:['Nobody is up here yet.\nOne good climb and the top spot is yours!'],week:['Nobody has climbed this week.\nThe top spot is all yours!'],friends:['None of your friends are up here yet.','Invite a friend']
};
function scores(){
  const off=club.state==='off',k=off?'mine':board,mine=k==='mine',list=club.lists[k];
  $('clubs').hidden=off;$('clubs').replaceChildren(...CLUBS.map(([id,name])=>{const b=document.createElement('button');b.textContent=name;b.className=id===k?'on':'';b.setAttribute('aria-pressed',id===k);b.onclick=()=>{sfx.tap();board=id;if(club.lists[id]?.state!=='wait')delete club.lists[id];scores()};return b}));
  if(!mine&&club.state==='in'&&club.share&&!list)return fetchRanks(k),scores();
  const what=mine?'':club.state!=='in'?club.state:!club.share?club.child?'askup':'ask':list.state!=='done'?list.state:list.rows.length?'':k,[text,button,other]=ASK[what]||[mine&&!save.tops.length?'No scores yet. Go and set one!':'',k==='friends'?'Invite a friend':''];
  $('ranks').className=mine||what?'':'long';if(mine)table($('tops'),0);else rows($('tops'),what?[]:list.rows);
  $('none').textContent=text;$('none').hidden=!text;$('join').textContent=button||'';$('join').hidden=!button;$('nope').textContent=other||'';$('nope').hidden=!other;$('join').className=other?'':'go';      // yes and no look alike
  $('nope').onclick=()=>{sfx.tap();share(false);scores()};
  $('join').onclick=()=>{sfx.tap();if(what==='ask'){share(true);scores()}else if(what==='askup'){sheet('set');ask('Grown-ups only.\nMay the scores be shown?',()=>{share(true);sheet('scores')})}else if(club.state!=='in')club.state==='closed'||(club.state='wait',club.joining=true,rank('signin'),patience(),scores());else if(what==='failed'){delete club.lists[k];scores()}else rank('invite')};
  const q=save.sum;$('sums').textContent=mine?save.tops.length?`Climbs ${num(q.runs)}, lamps lit ${num(q.lamps)}\nGulls bopped ${num(q.gulls)}, raves ${num(q.raves)}`:'':what?'':list.rank?`You are number ${num(list.rank)} of ${num(list.total)}`:club.share<0?'Your scores stay on this device.\nSettings can change that.':k!=='week'&&best()&&club.owner?'Your score is on its way up':'Finish a climb to get on the board';
}
