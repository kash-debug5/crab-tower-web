/* ---------- crab ---------- */
// The crab is a puppet: legs, claws, body, eyes and hat are drawn apart, and springs let the loose parts trail behind.
const CRW=60,CRH=56,MID=30,FOOT=46;
const crabC=canvas(CRW,CRH),cx=crabC.getContext('2d'),inkC=canvas(CRW,CRH),ix=inkC.getContext('2d'),fullC=canvas(CRW,CRH),fullX=fullC.getContext('2d');
// eyes e, claws c, squash s; each has a position and a speed. spin runs from 1 to 0 during a somersault.
const newRig=()=>({ex:0,evx:0,ey:0,evy:0,cx:0,cvx:0,cy:0,cvy:0,s:0,sv:0,spin:0,snap:0,side:1,cheer:0,still:0,laugh:0,wink:0,blush:0});
function pose(q,dt){
  const r=q.rig,pull=(k,v,to,stiff,damp)=>{r[v]+=((to-r[k])*stiff-r[v]*damp)*dt;r[k]+=r[v]*dt};
  pull('ex','evx',clamp(-q.vx*.03,-3,3),300,12);pull('ey','evy',q.on?0:clamp(-q.vy*.014,-4,3),300,12);
  pull('cx','cvx',clamp(-q.vx*.035,-3,3),170,10);pull('cy','cvy',q.on?0:clamp(-q.vy*.016,-4,3),170,10);
  pull('s','sv',0,520,17);
  r.spin=Math.max(0,r.spin-dt*2.5);r.snap=Math.max(0,r.snap-dt);r.cheer=Math.max(0,r.cheer-dt);
  if(r.wink>0)r.wink-=dt;if(r.blush>0)r.blush-=dt;
  if(r.laugh>0){const was=Math.floor(r.laugh*6);r.laugh=Math.max(0,r.laugh-dt);if(Math.floor(r.laugh*6)!==was)r.sv+=5}     // every ha shakes him
  r.still=q.on&&Math.abs(q.vx)<5?r.still+dt:0;
}
const skins=new Map(),RAINBOW=SHELLS.findIndex(s=>s.hue),SPOOK=-1;            // the ghost's shell is not in the wardrobe
function skin(i,t){
  const s=i===SPOOK?{c:['#9fd0e2','#6fa6c0','#d3f1f8']}:SHELLS[i]||SHELLS[0],n=s.hue?Math.floor(t*8)%16:0,key=i+'|'+n;let k=skins.get(key);
  if(!k){
    const[R,D,L]=s.hue?[[85,58],[70,36],[100,78]].map(v=>`hsl(${n*22.5},${v[0]}%,${v[1]}%)`):s.c,pal={...PAL,R,D,L};k={R,D,L};
    for(const a in ART)k[a]=make(ART[a],0,pal);
    if(s.at){const x=k.body.getContext('2d');x.fillStyle=s.dot;for(const a of s.at.split(' ')){const[u,v]=a.split(',');x.fillRect(+u,+v,1,1)}}
    k.clawOF=flip(k.clawO);k.clawCF=flip(k.clawC);skins.set(key,k);
  }
  return k;
}
// Paints one crab into fullC. q is the crab (the player, or the one in the wardrobe), mood picks how it behaves.
function puppet(q,wear,t,mood){
  const r=q.rig,C=MID,B=FOOT,k=skin(mood==='rave'?RAINBOW:wear.shell,t),air=!q.on,up=air&&q.vy<0,fast=q.on&&Math.abs(q.vx)>10,beat=Math.floor(t*4)&1,f=Math.floor(q.walk*2)&3;
  const box=(x,y,w,h,c)=>{cx.fillStyle=c;cx.fillRect(Math.round(x),Math.round(y),w,h)},dance=(mood==='dance'||mood==='rave')&&!air&&!fast,shiver=mood==='scared'?Math.floor(t*24)&1:0;
  cx.clearRect(0,0,CRW,CRH);
  let by=B-12+(fast?f&1:0)+(q.on&&!fast&&Math.sin(t*3.2)>.2?1:0)+(dance?beat:0);if(air)by-=1;
  // legs: a rolling gait on the ground, tucked on the way up, kicking on the way down
  for(let i=0;i<3;i++)for(const s of[-1,1]){
    const hx=C+(s<0?-1:0)+s*(3+i*2),ph=f+i*2+(s>0?1:0)&3,lift=fast?[2,1,0,0][ph]:dance?i+beat&1:0,out=air?up?1:3:2,kx=hx+s*out,fy=air?up?B-4-(i&1):B-2-(Math.floor(t*16+i)&1):B-1-lift;
    box(Math.min(hx,kx),by+6,out+1,1,k.D);box(kx,by+6,1,Math.max(1,fy-by-6),k.D);box(kx,fy,1,1,PAL.K);
  }
  // claws
  const ox=Math.round(r.cx);let lx=C-14+ox,rx=C+7+ox,ly=by-1+Math.round(r.cy),ry=ly,lo=false,ro=false;
  if(air&&!q.grip){const u=up?-2:-4-(Math.floor(t*14)&1);ly+=u;ry+=u;lo=ro=!up}
  if(fast){ly+=[0,-2,-4,-2][f];ry+=[-4,-2,0,-2][f]}
  if(mood==='scared'){ly=ry=by-6;lx+=shiver;rx-=shiver;lo=ro=true}
  if(mood==='teeter'){const w=Math.sin(t*18)*4;ly=by-5+w;ry=by-5-w;lo=ro=true}
  if(mood==='idle'&&q.on){const c=t%2.4;if(c<1){ry-=2;ro=(c*6&1)===0}else if(c>1.2&&c<2.2){ly-=2;lo=((c-1.2)*6&1)===0}}
  if(dance){ly=by-(beat?10:3);ry=by-(beat?3:10);lo=ro=true}
  if(r.cheer>0){ly=ry=by-9-(Math.floor(t*10)&1);lo=ro=(Math.floor(t*10)&1)===0}
  if(r.laugh>0&&!air){const h=Math.floor(r.laugh*12)&1;ly=ry=by-2-h*3;lo=ro=h>0}
  if(r.snap>0){const open=r.snap>.1;if(r.side>0){ry=by-8;rx+=1;ro=open}else{ly=by-8;lx-=1;lo=open}}
  if(q.grip<0){ly=by-7;lx=C-15;lo=true}if(q.grip>0){ry=by-7;rx=C+8;ro=true}
  if(q.dead){ly=ry=by-8;lo=ro=true}
  ly=Math.round(ly);ry=Math.round(ry);const a=Math.round(ox/2);
  box(C-9+a,Math.min(by+3,ly+4),3,Math.abs(by+3-ly-4)+2,k.D);box(C+6+a,Math.min(by+3,ry+4),3,Math.abs(by+3-ry-4)+2,k.D);
  cx.drawImage(lo?k.clawO:k.clawC,lx,ly);cx.drawImage(ro?k.clawOF:k.clawCF,rx,ry);
  cx.drawImage(k.body,C-7,by);
  if(r.blush>0&&!q.dead){box(C-6,by+5,2,2,'#ff9db0');box(C+4,by+5,2,2,'#ff9db0')}
  if(r.wink>0&&!q.dead&&!r.laugh){box(C-2,by+6,5,1,PAL.K);box(C+3,by+5,1,1,PAL.K)}                                // a smirk
  else if(r.laugh>0&&!q.dead){const h=Math.floor(r.laugh*12)&1;box(C-4,by+4,8,3+h,k.D);box(C-3,by+4,6,2+h,PAL.K);box(C-2,by+5+h,4,1,'#ff8a9c')}       // laughing out loud
  else if(!q.talk&&(r.cheer>0||dance||mood==='rave')){box(C-3,by+5,6,2,PAL.K);box(C-2,by+5,4,1,PAL.W)}           // a grin
  else if(q.talk){box(C-3,by+5,6,2,k.R);box(C-2,by+5,4,2,PAL.K);box(C-1,by+6,2,1,'#ff8a9c')}                    // mid sentence
  else if(mood==='scared'||mood==='teeter'||q.inv>1.7||air&&q.vy>210){box(C-4,by+5,7,2,k.R);box(C-2,by+5,3,2,PAL.K)}   // oh no
  if(SHELLS[wear.shell]?.shine&&t%1.6<.3)box(C-4+(t%1.6)*24,by+1,1,3,PAL.W);
  // eyes on their stalks
  const ey=by-5+Math.round(clamp(r.ey+(q.on&&r.s>.1?1:0),-4,2)),sway=Math.round(r.ex),hurtNow=q.dead||q.inv>1.7,wide=mood==='scared'||mood==='teeter';
  const one=wear.eyes===7,look=q.look||(q.on&&r.still>1.2&&Math.floor(t*.8)%5===1?1:q.on&&r.still>1.2&&Math.floor(t*.8)%5===3?-1:0),blink=t%3.4>3.26,py=air?up?0:1:1;
  for(const s of one?[0]:[-1,1]){
    const base=one?C-1:s<0?C-4:C+3,m=base+sway,e=wear.eyes;                                       // m is the middle of the eye
    box(base+Math.round(sway/2),ey+3,1,by-ey-2,k.D);if(one)box(base+1+Math.round(sway/2),ey+3,1,by-ey-2,k.D);
    if(r.laugh>0&&!hurtNow&&e!==4){for(const[u,v]of[[-1,1],[-1,2],[0,0],[0,1],[1,1],[1,2]])box(m+u,ey+v,1,1,PAL.W);continue}    // eyes squeezed shut
    if(r.wink>0&&s>=0&&!hurtNow&&e!==4){box(m-1,ey,3,3,k.L);box(m-1,ey+1,3,1,PAL.K);box(m-1,ey+2,3,1,k.R);continue}                      // the wink
    if(hurtNow&&e!==4){for(const[u,v]of[[-1,0],[1,0],[0,1],[-1,2],[1,2]])box(m+u,ey+v,1,1,PAL.W);continue}
    if(e===1||wide&&e<3){box(m-2,ey-1,5,4,PAL.W);box(m-1,ey-2,3,6,PAL.W);if(blink&&!wide)box(m-2,ey-1,5,3,k.R);else if(wide)box(m,ey+1,1,1,PAL.K);else{box(m-1+look,ey+py-1,2,3,PAL.K);box(m-1+look,ey+py-1,1,1,PAL.W)}}
    else if(e===2){box(m-1,ey,3,3,PAL.W);box(m-1,ey,3,blink?3:1,k.L);if(!blink)box(m+look,ey+2,1,1,PAL.K)}
    else if(e===3){box(m-1,ey,3,3,PAL.W);box(m+look,ey+1,1,2,'#d02030');box(m-1,ey+(s<0?-1:0),2,1,PAL.K);box(m+(s<0?0:-1),ey+(s<0?0:0),2,1,PAL.K);box(m+(s<0?1:-1),ey,1,1,PAL.K)}
    else if(e===4){box(m-2,ey,5,3,PAL.K);box(m-1,ey+1,1,1,'#7fd0e4');box(m,ey,1,1,'#7fd0e4');if(s<0)box(m+3,ey,2,1,PAL.K)}
    else if(e===5){box(m,ey-1,1,5,'#ffe07a');box(m-2,ey+1,5,1,'#ffe07a');box(m-1,ey,3,3,'#ffe07a');box(m,ey+1,1,1,PAL.W)}
    else if(e===6){const g=beat;box(m-2,ey,2,2,'#ff5a8c');box(m+1,ey,2,2,'#ff5a8c');box(m-2,ey+1,5,1,'#ff5a8c');box(m-1,ey+2,3,1,'#ff5a8c');box(m,ey+3,1,1,'#ff5a8c');if(g)box(m-1,ey,1,1,PAL.W)}
    else if(e===7){box(m-2,ey-3,6,6,PAL.W);box(m-1,ey-4,4,8,PAL.W);if(blink)box(m-2,ey-3,6,4,k.R);else{box(m+look,ey-1+(py?0:-1),2,3,PAL.K);box(m+look,ey-1+(py?0:-1),1,1,PAL.W)}}
    else if(e===8){box(m-1,ey,3,3,'#7ff0e0');box(m,ey-1,1,5,'#7ff0e0');box(m-2,ey+1,5,1,'#7ff0e0');box(m,ey+1,1,1,PAL.W)}
    else{box(m-1,ey,3,3,PAL.W);if(blink)box(m-1,ey,3,2,k.R);else box(m+look,ey+py,1,2,PAL.K)}
  }
  if(wear.hat&&!q.dead){const h=SPR['hat'+wear.hat];cx.drawImage(h,C-(h.width>>1)+Math.round(r.ex*.6),ey-h.height+(one?0:2)+(wear.hat===6?4:0)+Math.round(r.ey*.35))}
  ix.globalCompositeOperation='source-over';ix.clearRect(0,0,CRW,CRH);ix.drawImage(crabC,0,0);ix.globalCompositeOperation='source-in';ix.fillStyle=PAL.K;ix.fillRect(0,0,CRW,CRH);
  fullX.clearRect(0,0,CRW,CRH);for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]])fullX.drawImage(inkC,u,v);fullX.drawImage(crabC,0,0);
}
// Puts the painted crab on screen with its feet at X,Y: squashed, leaning into a run, or mid somersault.
function blit(x,X,Y,q,img=fullC){
  const r=q.rig,s=clamp(r.s,-.26,.38),lean=clamp(q.vx*.05,-4,4)*(q.on?1:.5);X=Math.round(X);Y=Math.round(Y);
  if(r.spin>0){x.save();x.translate(X,Y-9);x.rotate(Math.round((1-r.spin)*8)*Math.PI/4*(q.face||1));x.drawImage(img,-MID,9-FOOT);x.restore();return}
  if(Math.abs(s)<.04&&Math.abs(lean)<1){x.drawImage(img,X-MID,Y-FOOT);return}
  const w=Math.round(MID*(1+s*.8))*2,h=Math.round(FOOT*(1-s)),row=d=>d<h?Math.floor(d/h*FOOT):FOOT+d-h,tilt=d=>Math.round(lean*(h-d)/20);
  // Every row may shift or drop out on its own. Rows that stay together are copied in one piece, so this takes a handful of copies, not forty.
  for(let a=0,d=1;d<=h+4;d++)if(d===h+4||row(d)!==row(a)+d-a||tilt(d)!==tilt(a)){x.drawImage(img,0,row(a),CRW,d-a,X-w/2+tilt(a),Y-h+a,w,d-a);a=d}
}
// Copies of the crab left behind on fast moves, tinted
function echo(x,list,at,q,tint){
  if(!list.length)return;
  ix.globalCompositeOperation='source-in';let dye='';
  list.forEach((e,i)=>{const c=typeof tint==='function'?tint(i):tint;if(c!==dye){dye=ix.fillStyle=c;ix.fillRect(0,0,CRW,CRH)}x.globalAlpha=clamp(e.l*2.2,0,.5);const[X,Y]=at(e);blit(x,X,Y,q,inkC)});x.globalAlpha=1;
}
// What the crab leaves in its wake, chosen in the wardrobe
function wake(kind,q,list,dt,t){
  if(!kind||lite>1||q.on&&Math.abs(q.vx)<20||list.length>160)return;
  const x=q.x,y=q.y,R1=Math.random(),R2=Math.random(),put=(o)=>list.push({x:x+(R1-.5)*10,y:y-3-R2*8,vx:-q.vx*.12+(R2-.5)*14,vy:0,l:.6,s:1,g:0,c:'#fff',b:1,...o});
  if(kind===7){if(R1<dt*60)['#e8402f','#f7a325','#ffe07a','#78bf3c','#3f86d8','#9a5fd4'].forEach((c,i)=>put({x,y:y-13+i*2,vx:0,l:.45,s:2,c}));return}
  if(R1>dt*26)return;
  if(kind===1)put({x:x+(R2-.5)*12,vy:-12,g:-30,l:.9,s:R2<.4?2:1,c:R2<.5?'#d8f6fb':'#7fd0e4'});
  else if(kind===2)put({x:x+(R2-.5)*16,vy:-4,l:.55,s:R2<.3?2:1,c:R2<.5?'#ffe07a':'#fff'});
  else if(kind===3)put({x:x+(R2-.5)*14,vy:-10,g:50,l:1.1,s:2,c:R2<.5?'#ff8fc0':'#fde6ee'});
  else if(kind===4)put({x:x+(R2-.5)*10,l:.8,s:R2<.5?3:2,c:R2<.5?'#4a3f66':'#7d6ca6'});
  else if(kind===5)for(let i=0;i<2;i++)put({x:x+(Math.random()-.5)*10,y:y-2-Math.random()*6,vy:-20,g:-90,l:.2+Math.random()*.3,s:2,c:['#ffe07a','#f7a325','#e8402f'][Math.random()*3|0]});
  else if(kind===6&&R2<.45)put({x:x+(R2*2.2-.5)*10,vy:-26,l:1,n:1,c:`hsl(${Math.floor(t*200)%360},90%,72%)`});
}
