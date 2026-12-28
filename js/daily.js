/* ---------- the daily tower ---------- */
// Once a day everybody gets the same tower, all over the world. The date picks it, so no server is needed. A try ends at the lamp
// or in the soup, there are as many as you like, and the best one counts. The day changes at midnight UTC, together with the
// daily leaderboard in Game Center. The big climb waits meanwhile, and neither its goals nor its ghost come along.
const today=()=>Math.floor(Date.now()/864e5);
const dayTower=d=>2+(d*7+Math.floor(d/19)*3)%19;                    // towers 2 to 20 take turns, and two days in a row never get the same
const dayEase=n=>Math.min(1,1.9/pace(n));                           // the soup is never faster than in tower 5
const reward=row=>5+Math.min(7,row)*5;                              // pearls for the first try of a day: 10, and more for every day in a row, up to 40
// What this player did today. d: the day, row: how many days in a row, lit: whether the lamp was lit.
function dayNow(){
  const d=today(),q=save.day;if(q.d!==d)save.day={d,best:0,tries:0,lit:false,row:q.d===d-1&&q.tries?q.row:0};
  return save.day;
}
const ready=()=>best()>0||save.seen>=LESSONS.length;                // the first lesson is in tower 1, so that comes first
function climbToday(){const d=today(),n=dayTower(d);start({day:d,n,cp:0,time:0,got:[],shells:[],score:0,topm:0,id:0,ease:dayEase(n)})}
// Puts a try on record. Returns the pearls it earned. If the day ended in the middle of it, a new tower is up and it no longer counts.
function bankDay(lit){
  const q=dayNow();if(G.day!==q.d||!G.score)return 0;
  const first=!q.tries++;q.best=Math.max(q.best,G.score);q.lit=q.lit||!!lit;
  if(first){q.row++;count('day');count('row',q.row,true);earn(reward(q.row))}
  store();if(club.share>0)rank('daily '+G.score);return first?reward(q.row):0;
}
function dayOver(lit){
  const q=dayNow(),was=q.best,late=q.d!==G.day,heart=G.hearts*300,speed=Math.max(0,Math.round(300-G.time))*20;
  if(lit){add(heart+speed,undefined,0,'',true);save.sum.lamps++;count('lamp')}
  save.sum.runs++;const pay=bankDay(lit),s=G.score,news=earned();store();
  const stats=`${num(s)} points`+(lit?`\nHearts +${num(heart)}`+(speed?`\nSpeed +${num(speed)}`:''):`\n${G.topm} m up`)+(late?'\nA new tower is up already!':s>was?was?`\n${num(s-was)} better than before`:'':`\nBest today ${num(was)}`)+(pay&&q.row>1?`\n${q.row} days in a row!`:'')+news;
  panel(lit?'Lamp lit!':!late&&was&&s>was?'New best!':'Crab soup',lit?'That was the daily tower. Can you do it faster?':`"${talk.last||line('die')}"`,stats,'Try again','Daily tower');
  if(lit)limelight();else sink();
}
// The page behind the Daily button on the title
function dayPage(){
  const q=dayNow(),n=dayTower(q.d),left=Math.max(1,Math.ceil((q.d+1)*24-Date.now()/36e5)),what=Object.keys(twists(n)).map(k=>TWISTS[k].toLowerCase()).join(' and '),list=club.lists.today,inside=club.state==='in'&&club.share>0;
  $('dwhat').textContent=`One tower a day,\nthe same for the whole world.\nToday: ${SOUPS[(n-1)%5].name.toLowerCase()}, ${what}.`;
  $('dmine').textContent=(q.tries?`Your best today ${num(q.best)}`:`First try today: ${reward(q.row+1)} pearls`)+(q.row>1?`\n${q.row} days in a row`:'')+`\nNext tower in ${left} ${left===1?'hour':'hours'}`;
  $('dgo').textContent=q.tries?'Try again':'Climb it';$('duel').hidden=!(club.state==='in'&&club.duels);
  if(inside&&!list)return fetchRanks('today'),dayPage();
  const some=inside&&list.state==='done'&&list.rows.length;$('dtops').hidden=!some;if(some)rows($('dtops'),nearMe(list.rows));
}
// five rows with the player in the middle, or the top five
const nearMe=l=>{const i=l.findIndex(r=>r.me),a=clamp(i-2,0,Math.max(0,l.length-5));return l.slice(a,a+5)};
// The list for today has come in: it goes on the page, or under the result of a try.
function todays(news){if(view==='day')dayPage();else if(G.day&&news.state==='done'&&(G.mode==='dead'||G.mode==='won')){rows($('list'),nearMe(news.rows));$('list').className='tops'}}
$('daily').onclick=()=>sheet('day');$('dgo').onclick=()=>{sheet('');climbToday()};$('duel').onclick=()=>{sfx.tap();rank('duel')};

/* ---------- visits from Apple's Games app ---------- */
// The Games app can send a player straight to a part of the game: the daily tower, a climb or the friends' page. While the loading
// screen is still up, the wish waits for the title.
let wish='';
function visit({what}){wish=what;if(arrived)grant()}
function grant(){
  const w=wish;wish='';if(!w)return;
  if(view)sheet('');if(G.mode!=='title')home();
  if(w==='daily')climbToday();else if(w==='race'&&linked())sheet('race');else if(w==='climb')start(save.run);
}
