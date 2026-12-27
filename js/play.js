/* ---------- simulation ---------- */
const zone=()=>clamp(Math.floor((-p.y+2)/ZH),0,ZN-1);
// removes what has expired without making a new list
function prune(a){let n=0;for(const q of a)if(q.l>0)a[n++]=q;a.length=n}
function burst(x,y,n,cols,v=60,up=30,grav=200){if(lite)n=Math.ceil(n/2);for(let i=0;i<n&&G.parts.length<(lite?90:200);i++){const a=Math.random()*6.28,s=Math.random()*v;G.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-up,l:.35+Math.random()*.5,c:cols[i%cols.length],s:Math.random()<.4?2:1,g:grav})}}
function hurt(kx,why){
  if(p.dead||G.mode!=='play')return;
  const soup=why==='soup',R=p.rig;
  if(p.inv>0||G.rave>0||soup&&G.frost>0){           // already hit, or the soup is ice: bounce off it unharmed
    if(soup){p.vy=-320;p.boost=true;R.sv-=6;p.on=null;p.coy=p.buf=0;sfx.wall();burst(p.x,G.soup,8,['#fff3d9'],50,50)}
    return;
  }
  if(soup)p.coy=p.buf=0;                  // a late jump press must not cut the launch short
  G.freeze=.07;buzz('heavy');p.close=false;R.sv+=soup?-9:7;
  if(p.bub){
    p.bub=false;p.inv=1.6;sfx.bub();burst(p.x,p.y-8,18,['#d8f6fb','#7fd0e4','#fff'],80,20,60);p.on=null;
    p.vy=soup?-430:-150;p.boost=soup;return;
  }
  G.hearts--;G.combo=0;G.heat*=.5;G.hit=G.topm;p.inv=soup?3:2.2;G.shake=calm?0:.3;
  if(soup){p.vy=-430;p.boost=true;sfx.boil();burst(p.x,G.soup,26,SOUPS[(G.n-1)%5].c.slice(3).concat('#fff3d9'),90,90)}
  else{p.vy=-130;p.vx=kx*120;p.lock=.18;sfx.hurt();burst(p.x,p.y-6,10,['#ff8a5c','#fff3d9'],70)}
  p.on=null;p.used=[false,false];
  if(G.hearts<=0){                        // the end: a frozen instant, then he tumbles and his hat flies off
    Object.assign(p,{dead:.001,gx:p.x,gy:p.y,vy:-300,vx:(kx||(p.x<88?1:-1))*44,lock:9,boost:false});G.freeze=calm?.1:.36;R.spin=0;
    if(save.wear.hat)p.cap={x:p.x,y:p.y-22,vx:-Math.sign(p.vx)*34,vy:-230,a:0};
    if(race.on){sfx.boil();say(line(why==='soup'?'boiled':'die'));return}            // in a race he will be back
    sfx.die();lastWords(why);curtain();return;
  }
  if(!jinx())quip(G.hearts===1?'low':why,.8,true);
}
function boing(l){p.rig.spin=1;p.rig.sv-=9;count('spring');p.vy=-385;p.boost=true;p.on=null;p.coy=0;l.sq=.25;sfx.spring();buzz('medium');quip('spring',.12);burst(p.x,p.y,8,['#ffb3c7','#fff'],60,30)}
// The chef guards the lamp: he stalks, winds up, charges, then sees stars. Three stomps send him off.
function chef(dt){
  const B=level.boss,n=Math.min(G.n-1,6),on=p.y<TOP+2;B.t-=dt;
  if(B.st==='sleep'){if(p.on&&on){B.st='drop';B.x=p.x<88?134:42;B.d=p.x<88?-1:1;toast('Stomp the chef!');quip('chef',1,true)}return}
  if(B.st==='gone'){B.vf+=600*dt;B.fy+=B.vf*dt;B.x+=B.d*-50*dt;return}
  if(B.st==='drop'){B.vf+=700*dt;B.fy+=B.vf*dt;if(B.fy>=0){B.fy=0;B.st='walk';B.t=1.2;G.shake=calm?0:.25;sfx.chef();burst(B.x,TOP,12,['#fff3d9','#a9b8d8'],70,20)}return}
  if(B.st==='walk'){if(Math.abs(p.x-B.x)>6)B.d=p.x<B.x?-1:1;B.x+=B.d*(16+n*2)*dt;if(B.t<=0){B.st='wind';B.t=.85-n*.05}}
  else if(B.st==='wind'){if(B.t<=0){B.st='charge';sfx.chef()}}
  else if(B.st==='charge'){B.x+=B.d*(92+n*5)*dt;if(B.x<L0+14||B.x>R0-14){B.st='stun';B.hit=false;B.t=1.5;G.shake=calm?0:.2;sfx.land()}}
  else if(B.t<=0){B.st='walk';B.t=1.3-n*.08}
  B.x=clamp(B.x,L0+13,R0-13);
  if(Math.abs(p.x-B.x)>=16||p.y<TOP-26||!on||p.dead)return;
  if(p.vy>10&&p.y<TOP-8&&!(B.st==='stun'&&B.hit)){
    B.hp--;B.hit=true;B.st='stun';B.t=1.4;p.vy=-270;p.boost=true;p.rig.spin=1;p.used=[false,false];G.freeze=.08;sfx.stomp();buzz('heavy');G.combo+=2;G.ct=3.5;
    burst(B.x,TOP-22,16,['#fff','#ffe07a','#ffd0b0'],90,30);add(250,B.x,TOP-40,'#ffe07a');quip('order',.6);
    if(B.hp<=0){B.st='gone';B.vf=-240;B.d=p.x<B.x?-1:1;add(2000*G.n,88,TOP-54,'#ffe07a',true);count('chef');toast('Light the lamp!');sfx.flag();buzz('success')}
  }else if(B.st!=='stun')hurt(p.x<B.x?-1:1,'chef');
}
function step(dt){
  G.t+=dt;pose(p,dt);if(race.on)together(dt);
  for(const q of p.trace)q.l-=dt;prune(p.trace);
  if(G.shake>0)G.shake-=dt;
  for(const q of G.parts){q.l-=dt;q.vy+=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt}
  prune(G.parts);
  for(const q of G.pops){q.l-=dt;q.y-=20*dt}prune(G.pops);
  if(G.freeze>0){G.freeze-=dt;return}
  for(const l of level.pl){
    if(l.type==='move'){const nx=l.cx+Math.sin(G.t*l.sp+l.ph)*l.r;l.dx=nx-l.x;l.x=nx}
    if(l.type==='crumble'){
      if(l.gone>0){l.gone-=dt;if(l.gone<=0){l.gone=0;l.t=0}}
      else if(l.t>0){l.t+=dt;if(l.t>1.1){l.gone=2.6;sfx.crack();burst(l.x+l.w/2,l.y+4,12,['#d9b27c','#8c5f41'],50,0);if(p.on===l)p.on=null}}
    }
    if(l.sq>0)l.sq-=dt;
  }
  for(const u of level.gulls){
    if(u.dead){u.dead+=dt;u.fy+=u.vf*dt;u.vf+=500*dt;continue}      // a stomped gull stays gone
    const span=112,q=(G.t*u.sp+u.ph*60)%(span*2);u.x=32+(q<span?q:span*2-q);u.d=q<span?1:-1;
  }
  for(const d of level.drops){
    const c=(G.t+d.ph)%3.6;d.wob=c<1;const f=c-1,was=d.live,fall=f<.5?180*f*f:45+140*(f-.5);d.live=f>0&&fall<68;d.cy=d.live?d.y+fall:d.y;
    if(was&&!d.live&&Math.abs(d.y-p.y)<H)burst(d.x,d.y+70,7,['#c9ced8','#7c8496'],55,40);
  }
  if(G.mode==='title'||G.mode==='won'){idle(dt);if(G.mode==='won')G.lamp=Math.min(1,G.lamp+dt*.8);moveCam(dt);return}
  if(G.mode==='dead'){                      // crab soup: he bobs about on his back under the scoreboard
    p.dead+=dt;p.x+=(88+Math.sin(G.t*.5)*26-p.x)*dt;p.y=G.soup-4+Math.sin(G.t*2)*1.5;simmer(dt,26);moveCam(dt);return}
  player(dt);
  if(G.mode!=='play')return;
  chef(dt);
  if(!p.dead){
    if(!race.on){trail(dt);dawdle()}weather(dt);if(!race.on)lesson();if(p.rig.still>6){p.rig.still=0;quip('idle',.8)}
    if(G.rave>0&&(G.rave-=dt)<=0){p.inv=Math.max(p.inv,1.5);pop('PHEW',p.x,p.y-30)}
    G.time+=dt;
    if(G.mag>0)G.mag-=dt;
    // a slow patch drops the streak one level at a time
    if(G.combo&&(G.ct-=dt)<=0){G.combo=mult()>1?(mult()-2)*5:0;G.ct=1.5;G.heat=Math.max(0,G.heat-.12)}
    // soup
    if(!race.on){                          // in a race the host stirs it for everybody
      if(G.drain>0){const d=Math.min(G.drain,420*dt);G.drain-=d;G.soup+=d}
      if(G.frost>0)G.frost-=dt;
      else if(G.wait>0)G.wait-=dt;
      else if(p.y>TOP+1){const lag=G.soup-p.y;G.soup-=RISE[zone()]*pace(G.n)*G.ease*(lag>260?3:1)*dt}
    }
    const gap=G.soup-p.y;
    if(gap<-3)hurt(0,'soup');
    else if(gap<20&&p.inv<=0&&G.rave<=0&&G.frost<=0&&p.y<-30)p.close=true;
    else if(p.close&&gap>62){p.close=false;add(150,p.x,p.y-20,'#7ff0e0');pop('CLOSE CALL',p.x,p.y-30,'#7ff0e0');count('close');quip('close',.9,true)}
  }
  G.soup=Math.max(G.soup,TOP+26);
  simmer(dt,9);
  moveCam(dt);
}
const simmer=(dt,n)=>{if(Math.random()<dt*n){const x=L0+4+Math.random()*(R0-L0-8);G.parts.push({x,y:G.soup-1,vx:(Math.random()-.5)*8,vy:-14-Math.random()*16,l:.8+Math.random()*.7,c:'#fff3d9',s:1,g:-6})}};
function moveCam(dt){const t=camGoal();G.cam+=(t-G.cam)*Math.min(1,dt*(p.vy>200?9:5.5))}
function idle(dt){
  const won=G.mode==='won';
  if(won)p.vx=0;
  else if(p.on){                                // the title act: shuffle about, somersault, dance
    const c=G.t%11,to=88+(c<5?Math.sin(c/5*6.283)*36:0);p.vx=c<5?clamp((to-p.x)*6,-62,62):0;if(p.vx)p.face=p.vx<0?-1:1;p.look=Math.abs(p.vx)>12?p.face:0;
    if(c>5.6&&c<5.7||c>10.3&&c<10.4&&!calm){p.on=null;p.vy=-236;p.rig.spin=1;p.rig.sv-=6;p.vx=0}
  }
  p.x+=p.vx*dt;p.walk+=(won?7:Math.abs(p.vx)*.16)*dt;wake(save.wear.trail,p,G.parts,dt,G.t);
  if(!p.on){p.vy+=700*dt;p.y+=p.vy*dt;const f=won?TOP:0;if(p.y>=f){p.y=f;p.vy=0;p.on=level.pl[0];p.rig.sv+=7}}
  if(won&&Math.random()<dt*(calm?2:26))G.parts.push({x:L0+Math.random()*(R0-L0),y:TOP-120,vx:(Math.random()-.5)*20,vy:20+Math.random()*30,l:2.6,c:['#ff8a5c','#ffe07a','#9bd75c','#fff','#7fd6e0'][Math.random()*5|0],s:2,g:12});
}
// What a tower adds on top of its ledges: gusts of wind, flying pans and geysers of soup. Each one warns before it strikes.
const spout=t=>t<1.1?0:t<1.35?(t-1.1)*760:t<1.9?190:Math.max(0,190-(t-1.9)*480);
function weather(dt){
  const T=G.tw,open=p.y>TOP+90&&p.y<-60;
  if(T.wind){const c=G.t%8,e=c<2?0:c<3?(c-2)*.25:c<3.6?.25+(c-3)*1.25:c<6.6?1:c<7.4?1-(c-6.6)/.8:0;G.wind=open?(Math.floor(G.t/8)&1?-34:34)*e:0}
  if(T.pans){
    const q=G.pan;
    if(!q){if(open&&(G.pt-=dt)<=0&&p.on){const d=hash(Math.floor(G.t*10),3)<.5?1:-1;G.pan={d,x:d>0?L0+6:R0-6,y:p.y-8,t:1.1,a:0,dead:0};sfx.warn()}}
    else if(q.dead){q.vy+=600*dt;q.y+=q.vy*dt;q.x+=q.d*-60*dt;q.a+=dt*9;if((q.dead+=dt)>1.2)G.pan=null}
    else if(q.t>0){q.t-=dt;if(q.t<=0)sfx.fling()}
    else{
      q.x+=q.d*(104+Math.min(G.n,10)*4)*dt;q.a+=dt*11;
      if(q.x<L0-4||q.x>R0+4)G.pan=null;
      else if(Math.abs(p.x-q.x)<12&&Math.abs(p.y-6-q.y)<9){
        if(G.rave>0||p.vy>10&&p.y<q.y+4||p.boost&&p.vy<-120){q.dead=.001;q.vy=-90;bop(q.x,q.y,150,'pan')}else hurt(q.d,'pan')}
    }
    if(!G.pan&&q)G.pt=Math.max(4.5,9.5-G.n*.5);
  }
  if(T.geyser){
    const q=G.gey,gap=G.soup-p.y;
    if(!q){if(open&&gap<300&&G.wait<=0&&G.frost<=0&&(G.gt-=dt)<=0){G.gey={x:clamp(p.x+(hash(Math.floor(G.t*10),5)-.5)*60,L0+10,R0-10),t:0};sfx.warn()}}
    else{const was=q.t;q.t+=dt;const h=spout(q.t);if(was<1.1&&q.t>=1.1)sfx.boil();if(h>6&&Math.abs(p.x-q.x)<11&&p.y>G.soup-h+4)hurt(0,'soup');if(q.t>2.4){G.gey=null;G.gt=4.5}}
  }
}
// Landing on something that flies
function bop(x,y,pts,k){
  G.combo+=2;G.ct=3.5;add(pts,x,y-10,'#ffe07a');warm(3);count(k);if(pts<1000)quip('stomp',.3);
  if(!(G.rave>0&&p.vy<=10)){p.vy=Math.min(p.vy,-250);p.on=null;p.boost=true;p.rig.spin=1;p.used=[false,false]}
  G.freeze=.05;sfx.stomp();buzz('medium');burst(x,y,12,['#fff','#a9b9c9'],70,10,90);
}
// The first climb teaches the moves one at a time, and the soup waits until the crab can jump.
const LESSONS=[()=>touch?'Slide on the arrows to scuttle':'Arrow keys to scuttle',()=>touch?'Tap the red button to jump.\nHold it to go higher':'Space to jump.\nHold it to go higher',()=>'Keep landing on new ledges.\nA streak multiplies your points',()=>'Lean on a wall to grip it,\nthen jump off'];
function lesson(){
  if(save.seen>=LESSONS.length||G.n>1)return;
  const k=save.seen,done=[()=>Math.abs(p.x-88)>26,()=>G.topm>=5,()=>G.combo>=5||G.topm>=30,()=>G.tally.wall||G.topm>=60][k]();
  if(k<2)G.wait=Math.max(G.wait,3);
  if(done){save.seen++;hint('');store()}else hint(LESSONS[k]());
}
function player(dt){
  if(p.dead){
    p.dead+=dt;p.buf-=dt;p.vy+=640*dt;p.y+=p.vy*dt;p.x=clamp(p.x+p.vx*dt,L0+8,R0-8);
    if(p.cap){const c=p.cap;c.vy+=420*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.a+=dt*8}
    if(!p.wet&&p.vy>0&&p.y>G.soup+4){p.wet=true;sfx.plop();burst(p.x,G.soup,30,SOUPS[(G.n-1)%5].c.slice(3).concat('#fff3d9'),110,80)}
    if(race.on){if(p.dead>1.7)comeBack()}
    else if(p.dead>1.95||p.dead>.7&&p.buf>0)lose();                 // a tap on jump skips the show
    return;
  }
  if(p.inv>0)p.inv-=dt;if(p.drop>0)p.drop-=dt;
  const held=race.on&&race.count>0;if(held)p.buf=0;                 // nobody starts before GO
  const ax=held?0:(K.r?1:0)-(K.l?1:0),MAX=86,slick=p.on&&p.on.type==='ice';
  if(ax&&p.on&&ax*p.vx<-55)burst(p.x,p.y,4,['#fff3d9','#d9b27c'],34,6);      // skid
  if(ax){p.look=ax;p.face=ax}else p.look=0;
  if(G.wind&&(!p.on||Math.abs(p.vx)>8))p.x+=G.wind*(p.on?.3:1)*dt;      // a crab who stands still holds on
  if((p.boost||G.rave>0||mult()===5&&Math.abs(p.vx)>30)&&!(p.trace.at(-1)?.l>.2))p.trace.push({x:p.x,y:p.y,l:.24});
  if(p.on&&Math.abs(p.vx)>60&&Math.random()<dt*7)G.parts.push({x:p.x-p.face*6,y:p.y-1,vx:-p.face*14,vy:-12,l:.3,c:'#fff3d9',s:1,g:40});
  wake(save.wear.trail,p,G.parts,dt,G.t);
  if(p.lock>0)p.lock-=dt;
  else if(ax){const a=(slick?420:p.on?1000:700)*dt;if(ax*p.vx<MAX)p.vx=ax>0?Math.min(MAX,p.vx+a):Math.max(-MAX,p.vx-a);else p.vx-=ax*300*dt}
  else{const f=(slick?190:p.on?1100:380)*dt;p.vx=Math.abs(p.vx)<f?0:p.vx-Math.sign(p.vx)*f}
  p.buf-=dt;p.coy-=dt;
  if(p.on){p.coy=.13;if(p.on.type==='move')p.x+=p.on.dx||0}
  if(p.on&&K.d&&p.on.type!=='floor'&&!held){p.on=null;p.drop=.2;p.y+=2;p.coy=0}
  // wall grip: once per wall until the next landing
  const side=p.x<=L0+8.5?0:p.x>=R0-8.5?1:-1;
  const pushing=side===0?ax<0:side===1?ax>0:false;
  p.grip=0;
  if(!p.on&&side>=0&&!p.used[side]&&p.lock<=0&&p.drop<=0){
    if(pushing&&p.vy>-20){p.grip=side?1:-1;p.vy=Math.min(p.vy,20);if(Math.random()<dt*14)G.parts.push({x:p.x+(side?7:-7),y:p.y-8,vx:0,vy:20,l:.3,c:'#e8d0a0',s:1,g:60})}
    if(p.buf>0&&p.coy<=0&&p.vy>-200&&(pushing||p.grip)){
      p.vy=-236;p.vx=side?-112:112;p.lock=.13;p.used[side]=true;p.used[1-side]=false;p.buf=0;p.boost=false;p.grip=0;p.face=side?-1:1;p.rig.sv-=6;count('wall');sfx.wall();burst(p.x+(side?7:-7),p.y-5,6,['#fff3d9','#d9b27c'],40,0);
    }
  }
  if(p.buf>0&&p.coy>0){p.vy=-236;p.on=null;p.coy=0;p.buf=0;p.boost=false;p.rig.sv-=6;sfx.jump();burst(p.x,p.y,5,['#fff3d9','#d9b27c'],35,4)}
  const grav=p.vy<0?(K.j||p.boost?610:1350):760;
  if(!p.on){p.vy=Math.min(270,p.vy+grav*dt);if(p.vy>=0)p.boost=false}
  const oy=p.y;p.x+=p.vx*dt;
  if(p.x<L0+8){p.x=L0+8;if(p.vx<0)p.vx=0}if(p.x>R0-8){p.x=R0-8;if(p.vx>0)p.vx=0}
  if(p.on){
    const l=p.on;p.y=l.y;p.vy=0;p.walk+=Math.abs(p.vx)*dt*.16;
    if(l.gone||p.x+5<=l.x||p.x-5>=l.x+l.w)p.on=null;
    else if(l.spring!==undefined&&Math.abs(p.x-l.x-l.spring)<6&&Math.abs(p.vx)>20)boing(l);
  }else p.y+=p.vy*dt;
  if(race.on&&!p.on&&p.vy>0)trampoline(oy);
  if(!p.on&&p.vy>=0){
    for(const l of level.pl){
      if(l.gone||p.drop>0&&l.type!=='floor')continue;
      if(oy<=l.y+.5&&p.y>=l.y&&p.x+5>l.x&&p.x-5<l.x+l.w){
        landed(l);const hard=p.vy>120;p.rig.sv+=Math.min(9,p.vy*.035);p.rig.spin=0;p.y=l.y;p.vy=0;p.on=l;p.used=[false,false];
        if(l.spring!==undefined&&Math.abs(p.x-l.x-l.spring)<11){climbed(l);boing(l);break}
        if(hard){sfx.land();for(const s of[-1,1])for(let i=0;i<3;i++)G.parts.push({x:p.x+s*5,y:p.y-1,vx:s*(26+i*16),vy:-8-i*5,l:.28,c:i?'#fff3d9':'#d9b27c',s:i?1:2,g:60})}
        if(l.type==='crumble'&&!l.t)l.t=.001;
        climbed(l);if(l.type==='stone'||l.type==='floor')race.last=l;
        if(l.type==='floor'&&l.z>G.cp){
          const news=race.on?'':toFlag();G.cp=l.z;G.ease=G.day?dayEase(G.n):1;G.hearts=HP;G.drain=Math.max(0,l.y+180-G.soup);if(l.z<ZN)toast(ZONES[l.z]+(news&&'\n'+news));else if(news)note(news);sfx.flag();buzz('success');p.rig.cheer=1;quip(news&&Math.random()<.7?ghost.word:'floor',.8,true);count('floor',(G.n-1)*ZN+l.z,true);burst(134,l.y-26,18,['#e8402f','#ffe07a','#fff'],70,40);if(!race.on&&!G.day){newLeg(true);save.run=runState();store();keepGhost()}
        }
        break;
      }
    }
  }
  if(p.on&&p.on.type==='crumble'&&!p.on.t)p.on.t=.001;
  // pickups and hazards
  const near=(x,y,rx,ry)=>Math.abs(p.x-x)<rx&&Math.abs(p.y-6-y)<ry;
  for(const q of level.pearls)if(!G.got.has(q.id)){
    const x=q.p?q.x+q.p.x-q.p.cx:q.x;
    if(q.pull||G.mag>0&&Math.hypot(p.x-x,p.y-6-q.y)<64)q.pull=Math.min(1,(q.pull||0)+dt*3.5);
    if(q.pull===1||near(x,q.y,12,11)){G.got.add(q.id);earn(1);count('pearl');warm(.5);p.rig.snap=.2;p.rig.side=x<p.x?-1:1;G.ct=Math.max(G.ct,2);add(50,x,q.y-8,'#fde6ee');sfx.pearl();buzz('light');burst(q.pull?p.x:x,q.pull?p.y-6:q.y,8,['#fff','#fde6ee','#c793b2'],50,10,60)}
  }
  level.shells.forEach((q,i)=>{if(!G.shells.has(i)&&near(q.x,q.y,13,12)){
    G.shells.add(i);count('shell');warm(3);p.rig.cheer=.5;quip('shell',.6);G.ct=Math.max(G.ct,3);add(500,q.x,q.y-8,'#ffe07a');sfx.shell();buzz('medium');burst(q.x,q.y,16,['#ffe07a','#e0a93c','#fff'],70,20,60);
    if(G.shells.size===3){count('trio');add(1500,q.x,q.y-20,'#ffe07a',true);toast('All 3 shells!')}else toast('Shell '+G.shells.size+' of 3');
  }});
  for(const q of level.items)if(!q.got&&near(q.x,q.y,13,12)){
    q.got=true;p.rig.cheer=.4;quip('power',.5);sfx.power();buzz('medium');burst(q.x,q.y,14,['#d8f6fb','#7fd0e4','#fff'],70,20,60);
    if(q.k==='bubble'){p.bub=true;toast('Bubble shield')}else if(q.k==='ice'){if(race.on&&!race.host)all(['ice']);else G.frost=8;toast('Soup frozen')}else{G.mag=12;toast('Pearl magnet')}
  }
  for(const h of level.hearts)if(!h.got&&G.hearts<HP&&near(h.x,h.y,12,12)){h.got=true;G.hearts++;sfx.heart();add(100,h.x,h.y-8,'#ff8a5c',true);burst(h.x,h.y,10,['#e8402f','#ff8a5c','#fff'],50,10,60)}
  for(const u of level.urch)if(!u.dead&&p.y<=u.y+1&&near(u.x,u.y-3,9.5,8)){
    if(G.rave>0){u.dead=true;add(100,u.x,u.y-12,'#ffe07a');sfx.stomp();burst(u.x,u.y-4,14,['#5c2b70','#a566bd','#fff'],80,30)}else hurt(p.x<u.x?-1:1,'urchin')}
  for(const u of level.gulls)if(!u.dead&&near(u.x,u.y,13,10)){
    if(G.rave>0||p.vy>10&&p.y<u.y+4||p.boost&&p.vy<-120){
      u.dead=.001;u.vf=-60;save.sum.gulls++;bop(u.x,u.y,u.gold?1000:200,'gull');
      if(u.gold){earn(10);count('gold');quip('gold',1,true);toast('Golden gull!');pop('+10 PEARLS',u.x,u.y-20,'#fde6ee');burst(u.x,u.y,24,['#ffe07a','#fff','#e0a93c'],100,40)}
    }
    else hurt(p.x<u.x?-1:1,'gull');
  }
  for(const d of level.drops)if(d.live&&!(p.boost&&p.vy<-120)&&G.rave<=0&&near(d.x,d.cy,11,10))hurt(p.x<d.x?-1:1,'cog');
  if(p.on&&p.y<=TOP+1&&level.boss.hp<=0&&Math.abs(p.x-88)<24)race.on?touchLamp():win();
}

