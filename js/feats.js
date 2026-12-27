/* ---------- achievements ---------- */
// What stays for good, unlike the goals of a single climb. The game keeps the list itself, so it needs no account. If the player shares
// scores, Game Center gets the achievements too (see Leaderboard.swift). App Store Connect needs the same names, texts and points:
// AppStore/game-center.md has them all. Each achievement pays one pearl a point.
const solo=()=>G.mode!=='title'&&!race.on&&!G.day,tall=()=>Math.max(save.far.n,solo()?G.n:1),peak=()=>Math.max(best(),solo()?G.score:0);
const FEATS=[
  ['cellar','Out of the Cellar','Climb out of the Tide cellar.',10,1,()=>+(save.far.n>1||save.far.m>=ZH/10||G.mode==='play'&&!race.on&&G.cp>0)],
  ['lamp','Let There Be Light','Light the lamp at the top of a tower.',25,1,'lamps'],
  ['lamps10','Lighthouse Keeper','Light 10 lamps.',40,10,'lamps'],
  ['lamps50','Star of the Coast','Light 50 lamps.',80,50,'lamps'],
  ['tower3','Some Like It Hot','Reach tower 3 in one climb.',25,3,tall],
  ['tower6','High Tide','Reach tower 6 in one climb.',40,6,tall],
  ['tower10','Above the Clouds','Reach tower 10 in one climb.',80,10,tall],
  ['score25','Snappy Climber','Score 25,000 points in one climb.',25,25000,peak],
  ['score100','Crowned Crab','Score 100,000 points in one climb.',80,100000,peak],
  ['streak','Crabtastic','Get a x5 streak.',20,5,'streak'],
  ['rave','Crab Rave','Start a crab rave.',10,1,'raves'],
  ['raves50','Party Animal','Start 50 crab raves.',30,50,'raves'],
  ['gulls','Mind the Gulls','Bop 100 gulls.',30,100,'gulls'],
  ['gold','Golden Moment','Bop a golden gull.',20,1,'gold'],
  ['trio','Shell Seeker','Find all three golden shells in one tower.',20,1,'trio'],
  ['chef','Too Many Cooks','Beat the chef 10 times.',30,10,'chef'],
  ['clean','Not a Scratch','Climb 300 m without a hit.',40,300,'clean'],
  ['close','Close Shave','Escape the soup at the last moment 10 times.',20,10,'close'],
  ['wall','Off the Wall','Jump off walls 250 times.',15,250,'wall'],
  ['ghost','Boo to You','Beat your own ghost.',20,1,'ghosts'],
  ['jokes','Great Audience','Listen to 50 jokes.',20,50,'jokes'],
  ['style','Best Dressed','Own 15 things from the wardrobe.',30,15,()=>['shell','eyes','trail'].reduce((n,k)=>n+save.own[k].length-1,0)+hatFor(best())],
  ['goals','Goal Getter','Finish 20 goals.',30,20,()=>save.done.length],
  ['day','Soup of the Day','Climb the daily tower.',10,1,'day'],
  ['week','Crab of the Week','Climb the daily tower 7 days in a row.',40,7,'row'],
  ['race','Fastest Claws','Win a race against friends.',20,1,'wins'],
  ['hop','Crabapult','Bounce off a friend in a race.',10,1,'bounces']
].map(([id,name,text,pts,n,now])=>({id,name,text,pts,n,now:typeof now==='string'?()=>save.sum[now]:now}));
const part=q=>Math.min(1,q.now()/q.n);
// Looks once a second whether something new has been reached. `quiet`: what was reached before there were achievements comes without a fuss.
let glance=0;
function feats(quiet){
  const news=FEATS.filter(q=>!save.feats.includes(q.id)&&part(q)>=1);if(!news.length)return;
  for(const q of news){save.feats.push(q.id);earn(q.pts)}
  save.proud=1;store();boast(quiet?[]:news);if(quiet)return;
  G.cups+=news.length;sfx.goal();buzz('success');if(!sharing())note(`Achievement!\n${news[0].name}`);quip('feat',.8,true);if(G.mode==='title')title();
}
const sharing=()=>club.state==='in'&&club.share>0&&club.owner;      // then Game Center shows its own banner
// Tells Game Center how far the player is, in percent. Only what has grown goes out, and a ! marks what was reached just now.
function boast(news=[]){
  if(!sharing())return;
  const list=FEATS.map(q=>[q.id,Math.floor(part(q)*100),news.includes(q)?'!':'']).filter(([id,v])=>v>(club.told[id]||0));if(!list.length)return;
  for(const[id,v]of list)club.told[id]=v;rank('feats '+list.map(([id,v,now])=>id+':'+v+now).join(' '));
}
// The page behind Goals has two tabs. The achievements closest to done come first, the finished ones last.
let aim=0;
function goalsPage(){
  $('aims').replaceChildren(...['Goals','Achievements'].map((name,i)=>{const b=document.createElement('button');b.textContent=name;b.className=i===aim?'on':'';b.setAttribute('aria-pressed',i===aim);b.onclick=()=>{aim=i;sfx.tap();goalsPage();$('sheet').scrollTop=0};return b}));
  $('gls').hidden=!!aim;$('fts').hidden=!aim;$('center').hidden=!aim||club.state!=='in';
  if(!aim){$('gls').innerHTML=goalRows(goalsNow(),{});$('gln').textContent=(save.done.length?`${save.done.length} done so far. `:'')+'Each one counts within a single climb.';return}
  if(save.proud){save.proud=0;store()}
  const has=q=>save.feats.includes(q.id),list=[...FEATS].sort((a,b)=>has(a)-has(b)||part(b)-part(a));
  $('gln').textContent=`${save.feats.length} of ${FEATS.length} achievements`;
  $('fts').replaceChildren(...list.map(q=>{
    const li=document.createElement('li'),add=(tag,text,to=li)=>{const e=document.createElement(tag);if(text)e.textContent=text;to.append(e);return e},v=has(q)?1:part(q);li.className=has(q)?'':'off';
    const pic=medal(q.id,true);pic.setAttribute('aria-hidden','true');li.append(pic);const d=add('span');add('b',q.name,d);add('i',q.text,d);const pay=add('em',has(q)?'Done':String(q.pts));
    if(!has(q)){const i=add('i','',pay);i.className='ic pearl';i.setAttribute('role','img');i.setAttribute('aria-label','pearls');
      if(q.n>1){const bar=add('u'),far=Math.floor(v*100)+'%';bar.setAttribute('role','img');bar.setAttribute('aria-label',far+' done');add('i','',bar).style.width=far}}
    return li}));
}
$('center').onclick=()=>{sfx.tap();rank('achievements')};

/* ---------- a picture for each ---------- */
// Painted with the game's own sprites, 32 by 32. Game Center shows them in a circle (AppStore/game-center has them as files), and so does the list.
const PICS={
  cellar:({F,crab,soup})=>{F('#2fa9bd','#8bdccb');crab(16,20);soup(20,0)},
  lamp:({F,lamp})=>{F('#22264a','#3d4474');lamp(16,25)},
  lamps10:({F,lamp,W})=>{F('#5c2b70','#9a5fd4');lamp(16,21);W('10',16,25)},
  lamps50:({F,f,lamp,W})=>{F('#17142e','#22264a');for(const[x,y]of[[6,9],[9,18],[24,7],[27,16],[5,22],[22,3],[10,4]])f(x,y,1,1,'#ffe07a');lamp(16,21);W('50',16,25,'#ffe07a')},
  tower3:({F,tower,W,soup})=>{F('#a9202d','#ff8a5c');tower();soup(24,0);W('3',16,14,'#ffe07a',2)},
  tower6:({F,tower,W,soup})=>{F('#2a4f9c','#8fc8ff');tower();soup(24,3);W('6',16,14,'#ffe07a',2)},
  tower10:({F,x,tower,W})=>{F('#2fa9bd','#d8f6fb');tower();x.drawImage(cloud[0],0,2,60,20,-6,19,48,16);W('10',16,13,'#ffe07a',2)},
  score25:({F,S,W})=>{F('#3f7f2e','#78bf3c');S('star',16,12,2);W('25K',16,25)},
  score100:({F,S,W})=>{F('#5d3590','#d0a8ff');S('hat9',16,13,2);W('100K',16,23)},
  streak:({F,W,f})=>{F('#d96c2a','#ffb552');W('X5',16,16,'#fff',2);for(const[x,y]of[[8,6],[24,26],[25,7],[7,25]]){f(x,y-1,1,3,'#fff3d9');f(x-1,y,3,1,'#fff3d9')}},
  rave:({f,crab})=>{['#ff5a8c','#f7a325','#ffe07a','#7ff0e0','#3f86d8','#9a5fd4'].forEach((c,i)=>f(i*6-2,0,6,32,c));crab(16,25,{shell:RAINBOW,eyes:4},'rave')},
  raves50:({F,S,W})=>{F('#281f3c','#a566bd');S('note',9,11,2);S('note',23,10,2);W('50',16,23,'#7ff0e0',2)},
  gulls:({F,S,W})=>{F('#2fa9bd','#8bdccb');S('gull0',16,12);S('gull1',9,20);S('gull1F',24,20);W('100',16,27)},
  gold:({F,f,S})=>{F('#22264a','#5d3590');for(let k=0;k<8;k++){const a=k*Math.PI/4;for(let r=9;r<15;r++)f(Math.round(16+Math.cos(a)*r),Math.round(16+Math.sin(a)*r),1,1,'#ffe07a')}S('gold0',16,16)},
  trio:({F,S})=>{F('#1d4b55','#34808a');S('shell',16,10);S('shell',9,20);S('shell',23,20)},
  chef:({F,S})=>{F('#b9502a','#ffb552');S('chef',16,17)},
  clean:({F,S,f})=>{F('#3f7f2e','#c8f07c');S('heart',16,16,2);for(const[x,y]of[[7,9],[25,10],[8,23],[24,22]]){f(x,y-1,1,3,'#fff');f(x-1,y,3,1,'#fff')}},
  close:({F,crab,soup,W})=>{F('#2a1424','#5c2b70');crab(16,21);soup(22,2);W('!',26,9,'#ffe07a',2)},
  wall:({F,f,crab})=>{F('#26606b','#26606b');for(let r=0;r<8;r++)for(let a=-8;a<32;a+=8){f(a+(r&1?4:0),r*4+3,8,1,'#1d4b55');f(a+(r&1?4:0),r*4,1,4,'#1d4b55')}f(0,0,6,32,'#94707a');for(let r=0;r<8;r++)f(0,r*4+3,6,1,'#5a3f56');for(const[x,y]of[[7,24],[9,22],[11,23]])f(x,y,2,2,'#fff3d9');crab(19,20)},
  ghost:({F,S})=>{F('#17142e','#3d4474');S('ghost',16,16,2)},
  jokes:({F,f,W})=>{F('#d9548f','#ffc3e0');f(5,7,22,14,PAL.K);f(6,6,20,16,PAL.K);f(6,8,20,12,'#fff3d9');f(7,7,18,14,'#fff3d9');f(10,21,5,2,PAL.K);f(11,20,3,2,'#fff3d9');f(9,23,3,2,PAL.K);W('HA',16,14,'#ff8a5c',2)},
  style:({F,crab})=>{F('#5c2b70','#f07ab8');crab(16,27,{shell:1,eyes:4,hat:4})},
  goals:({F,S,f})=>{F('#b07818','#fff2a8');S('star',16,15,2);for(const[x,y]of[[11,15],[12,16],[13,17],[14,18],[15,17],[16,16],[17,15],[18,14],[19,13],[20,12]]){f(x-1,y,3,3,PAL.K)}for(const[x,y]of[[11,15],[12,16],[13,17],[14,18],[15,17],[16,16],[17,15],[18,14],[19,13],[20,12]])f(x,y,1,2,'#9bd75c')},
  day:({F,disk,crab,f})=>{F('#f7a325','#ffeab3');disk(16,15,9,'#ffe07a');disk(16,15,7,'#fff6cf');f(0,24,32,8,'#2f4f9a');f(4,26,8,1,'#8fc8ff');f(20,28,8,1,'#8fc8ff');crab(16,25)},
  week:({F,f,W})=>{F('#2a4f9c','#8fc8ff');f(7,7,18,19,PAL.K);f(8,8,16,17,'#fff');f(8,8,16,4,'#e8402f');f(11,6,2,4,PAL.K);f(19,6,2,4,PAL.K);W('7',16,19,'#ffe07a',2)},
  race:({F,f,S})=>{F('#78bf3c','#c8f07c');for(let j=0;j<4;j++)for(let i=0;i<8;i++)f(i*4,22+j*4,4,4,(i+j)&1?'#fff':PAL.K);S('cup',16,13,2)},
  hop:({F,f,crab})=>{F('#2fa9bd','#ffeab3');crab(16,31,{shell:1});crab(16,17);for(const x of[5,26]){f(x,12,1,5,'#fff');f(x-1,13,3,1,'#fff')}}
};
const pics=new Map();
function medal(id,round){
  if(round&&pics.has(id))return pics.get(id);
  const c=canvas(32,32),x=c.getContext('2d'),f=(X,Y,w,h,col)=>{x.fillStyle=col;x.fillRect(X,Y,w,h)};x.imageSmoothingEnabled=false;
  const put=(i,X,Y,z)=>x.drawImage(i,Math.round(X-i.width*z/2),Math.round(Y-i.height*z/2),i.width*z,i.height*z),disk=(X,Y,r,col)=>{for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt(r*r-j*j+r*.6));f(X-w,Y+j,w*2+1,1,col)}};
  PICS[id]({x,f,disk,F:(a,b)=>{f(0,0,32,32,a);for(let j=12;j<32;j++)for(let i=0;i<32;i++)if((j-12)/20>(((i&1)*2+(j&1)^(i&1))+.5)/4)f(i,j,1,1,b)},S:(k,X,Y,z=1)=>put(SPR[k],X,Y,z),W:(s,X,Y,col='#fff',z=1)=>put(word(s,col),X,Y,z),
    crab:(X,Y,wear,mood='')=>{puppet(statue(),{shell:0,eyes:0,hat:0,trail:0,...wear},.5,mood);x.drawImage(fullC,X-MID,Y-FOOT)},
    soup:(y,k)=>{const C=SOUPS[k].c;for(let i=0;i<32;i++){const h=Math.round(Math.sin(i*.6)*1.4);f(i,y+h,1,32,C[0]);f(i,y+h,1,1,C[3]);f(i,y+h+1,1,1,C[4])}f(6,y+5,3,2,C[4]);f(20,y+6,4,2,C[4])},
    tower:()=>{f(8,8,16,24,PAL.K);f(9,9,14,23,'#775665');for(let r=0;r<6;r++)for(let i=0;i<3;i++)f(9+i*5+(r&1)*2,11+r*4,4,1,'#5a3f56');for(const X of[7,14,21]){f(X,4,4,6,PAL.K);f(X+1,5,2,5,'#94707a')}},
    lamp:(X,Y)=>{for(let k=1;k<12;k++)for(const s of[-1,1]){x.globalAlpha=.5-k*.03;f(X+s*(4+k)-(s<0?1:0),Y-9-Math.floor(k*.45),1,6+Math.floor(k*.9),'#fff2b0')}x.globalAlpha=1;f(X-5,Y-1,10,3,PAL.K);f(X-4,Y-1,8,2,'#c79a55');f(X-4,Y-12,8,11,PAL.K);f(X-3,Y-11,6,10,'#fff6cf');f(X-1,Y-9,2,6,'#fff');f(X-5,Y-14,10,3,PAL.K);f(X-4,Y-14,8,2,'#e8402f');f(X-1,Y-17,2,3,PAL.K)}});
  if(round){const m=canvas(32,32),w=m.getContext('2d');for(let j=-15;j<=15;j++){const r=Math.floor(Math.sqrt(234-j*j));w.fillRect(16-r,16+j,r*2,1)}x.globalCompositeOperation='destination-in';x.drawImage(m,0,0);x.globalCompositeOperation='source-over';pics.set(id,c)}
  return c;
}
