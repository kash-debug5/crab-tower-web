/* ---------- drawing ---------- */
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const SKY=[[0,['#2fa9bd','#8bdccb','#ffeab3']],[.38,['#3c8dbd','#ffc29c','#ffe1a0']],[.66,['#39407f','#cc6480','#ffab70']],[1,['#0d1738','#1f3a70','#4a7ca3']]].map(s=>[s[0],s[1].map(rgb)]);
let skyC=null,skyQ=-1,skyI=null;
function sky(q){
  const k=Math.round(q*70);if(k===skyQ&&skyC&&skyC.width===W&&skyC.height===H)return skyC;skyQ=k;q=k/70;
  if(!skyC||skyC.width!==W||skyC.height!==H){skyC=canvas(W,H);skyI=null}
  let i=0;while(i<SKY.length-2&&q>SKY[i+1][0])i++;
  const t=clamp((q-SKY[i][0])/(SKY[i+1][0]-SKY[i][0]),0,1),cs=[0,1,2].map(j=>mixa(SKY[i][1][j],SKY[i+1][1][j],t)),N=13,lv=[];
  for(let n=0;n<=N+1;n++){const u=clamp(n/N,0,1)*2,c=u<1?mixa(cs[0],cs[1],u):mixa(cs[1],cs[2],u-1);lv.push(255<<24|c[2]<<16|c[1]<<8|c[0])}
  const x=skyC.getContext('2d'),im=skyI||(skyI=x.createImageData(W,H)),d=new Uint32Array(im.data.buffer),hz=H*.8;
  for(let y=0;y<H;y++){const v=Math.min(1,y/hz)*N;for(let a=0;a<W;a++)d[y*W+a]=lv[Math.min(N,Math.floor(v+(BAY[(y&3)*4+(a&3)]+.5)/16))]}
  x.putImageData(im,0,0);return skyC;
}
// Round shapes, stars, the far island and springs are painted once and then stamped, which keeps a frame to a few hundred commands.
const discs=new Map();
function disc(x,y,r,c){
  const k=c+r;let s=discs.get(k);
  if(!s){if(discs.size>160)discs.clear();s=canvas(r*2+3,r*2+1);const q=s.getContext('2d');q.fillStyle=c;for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt(r*r-j*j+r*.6));q.fillRect(r+1-w,j+r,w*2+1,1)}discs.set(k,s)}
  g.drawImage(s,Math.round(x)-r-1,Math.round(y)-r);
}
let far1=null;
function backdrop(){
  if(far1&&far1.w===W&&far1.h===H)return far1;const f={w:W,h:H,stars:[canvas(W,H),canvas(W,H)],isle:new Map()};
  for(let i=0;i<70;i++){const x=f.stars[i&1].getContext('2d'),a=hash(i,1)*W|0,b=hash(i,2)*H*.78|0;x.fillStyle='#fff';x.fillRect(a,b,1,1);if(i%9===0){x.fillStyle='#cfe0ff';x.fillRect(a-1,b,3,1);x.fillRect(a,b-1,1,3)}}
  return far1=f;
}
function isle(f,q){let c=f.isle.get(q);if(!c){c=canvas(W,14);const x=c.getContext('2d');x.fillStyle=mix('#5fb3ad','#1c2f58',q/20);for(let i=0;i<W;i+=2){const h=Math.round(Math.max(0,Math.sin(i*.03+1)*9+Math.sin(i*.11)*3-3));if(h>0)x.fillRect(i,14-h,2,h)}f.isle.set(q,c)}return c}
const springs=[6,12].map(h=>recipe(()=>{const c=canvas(18,14),x=c.getContext('2d'),f=(a,b,w,k,col)=>{x.fillStyle=col;x.fillRect(a+9,b+13,w,k)};f(-9,-h+1,18,h-1,PAL.K);f(-7,-h,14,h,PAL.K);f(-8,-h+2,16,h-2,'#e8648a');f(-6,-h+1,12,2,'#ffb3c7');f(-5,-h+4,2,1,'#a93a62');f(2,-h+4,2,1,'#a93a62');f(-1,-h+3,1,1,'#a93a62');return c}));
const jets=new Map();
function jet(SC){let c=jets.get(SC);if(!c){c=canvas(16,128);const x=c.getContext('2d');for(let j=0;j<128;j++)for(let i=0;i<16;i++){const e=Math.min(i,15-i),k=hash(i>>1,((j+i*3&63)>>3)+3);x.fillStyle=e===0?SC[3]:e===1?SC[4]:k<.3?SC[4]:k>.9?SC[3]:SC[0];x.fillRect(i,j,1,1)}jets.set(SC,c)}return c}
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};

const BACK=[['#1f4f5a','#255c66','#17404a'],['#33597f','#3b668f','#284869'],['#4b3750','#573f5b','#3a2a40'],['#25315f','#2c3b70','#1a244a']];
const LEDGE=[['#f8e0ab','#d9b27c','#a87850','#6d4636'],['#f8e0ab','#d9b27c','#a87850','#6d4636'],['#f3cf86','#c79a55','#8f6440','#553528'],['#e3eaf7','#a9b8d8','#6f80ab','#3c4871']];
const zAt=y=>clamp(Math.floor(-y/ZH),0,ZN-1);
const windows=[];for(let i=0;i<26;i++){const y=-70-i*140;if(Math.abs((y%ZH+ZH)%ZH-450)<400&&y>TOP+60)windows.push([i%2?112:42,y])}
const torches=[];for(let i=0;i<24;i++){const y=-120-i*150;if(y>TOP+30)torches.push([i%2?40:134,y])}
const cogs=[];for(let i=0;i<7;i++){cogs.push([i%2?58:118,-1900-i*118,0,i%2?1:-1],[i%2?95:78,-1940-i*118,1,i%2?-1:1])}
const chunks=new Map(),CH=128,PADX=8;
function chunk(i){
  if(chunks.has(i))return chunks.get(i);
  const c=canvas(TW+PADX*2,CH),x=c.getContext('2d'),y0=-(i+1)*CH,{tint,menu}=SOUPS[(G.n-1)%5];x.translate(PADX,-y0);
  const f=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
  for(let y=y0;y<y0+CH;y+=8){
    if(y<TOP)continue;
    const row=Math.round(y/8),z=zAt(y+4),B=tint?BACK[z].map(c=>mix(c,tint,.34)):BACK[z];
    if(y>=0){for(let a=-8;a<TW+8;a+=16){const o=row&1?8:0;f(a+o-8,y,16,8,hash(a+o,row)<.4?'#a87850':'#946544');f(a+o-8,y+7,16,1,'#6d4636');f(a+o+7,y,1,8,'#6d4636')}continue}
    for(let a=L0-8;a<R0;a+=16){const bx=a+(row&1?8:0),h=hash(bx,row);f(bx,y,16,8,h<.16?B[1]:B[0]);f(bx,y+7,16,1,B[2]);f(bx+15,y,1,8,B[2]);if(h>.9)f(bx+3,y+2,4,1,B[1])}
    f(L0,y,7,8,B[2]);f(L0+7,y,1,8,B[2]);f(R0-3,y,3,8,B[2]);
    const cold=z===3,WL=cold?['#c3cbe0','#98a4c6','#6f7ca5']:['#f3d49a','#dfb77f','#b98a5c'],WR=cold?['#8492b8','#6b79a3','#4c5883']:['#cf9f6b','#b98a5c','#8f6446'];
    for(const [sx,Q]of[[0,WL],[R0,WR]]){
      f(sx,y,WALL,8,Q[1]);const o=row&1?5:11;f(sx,y,WALL,1,Q[0]);f(sx,y+7,WALL,1,Q[2]);f(sx+o,y,1,8,Q[2]);if(hash(sx+3,row)<.25)f(sx+2,y+3,3,2,Q[0]);
    }
    f(0,y,1,8,WL[0]);f(TW-1,y,1,8,WR[2]);f(L0-2,y,2,8,WL[2]);f(R0,y,1,8,WR[0]);
  }
  const inC=(y,h)=>y+h>y0&&y<y0+CH;
  for(const[wx,wy]of windows)if(inC(wy-30,70)){
    const z=zAt(wy),Q=LEDGE[z];
    f(wx-14,wy-14,28,40,Q[2]);f(wx-12,wy-18,24,4,Q[2]);f(wx-9,wy-21,18,3,Q[2]);f(wx-14,wy-14,2,40,Q[1]);f(wx-9,wy-21,18,1,Q[1]);
    x.clearRect(wx-10,wy-13,20,36);x.clearRect(wx-8,wy-16,16,3);x.clearRect(wx-5,wy-18,10,2);
    f(wx-1,wy-18,2,41,Q[3]);f(wx-10,wy+2,20,2,Q[3]);f(wx-16,wy+23,32,3,Q[0]);f(wx-16,wy+26,32,2,Q[3]);
  }
  for(let k=0;k<60;k++){ // zone dressing
    const y=-20-k*60;if(!inC(y-10,60)||y<TOP+30)continue;const z=zAt(y),r=hash(k,77),sx=k%2?L0:R0-1,s=k%2?1:-1;
    if(z===0){for(let j=0;j<16+r*18;j++){const o=Math.round(Math.sin(j*.5+k)*1.5+2);f(sx+s*o,y+j,2,1,j%3?'#4f9b4a':'#8bc85a');if(j%4===1)f(sx+s*(o+2),y+j,2,1,'#6fb552')}
      f(k%2?4:R0+6,y+4,4,3,'#eadfcb');f(k%2?5:R0+7,y+5,2,1,'#5b4a48')}
    if(z===1&&k%3===0){const bx=88-9;f(bx-2,y-8,22,2,'#6d4636');f(bx,y-6,18,28,'#f6ead0');f(bx+3,y-6,4,28,'#c6473c');f(bx+11,y-6,4,28,'#c6473c');f(bx,y+22,4,3,'#f6ead0');f(bx+14,y+22,4,3,'#f6ead0');f(bx+14,y-6,4,28,'rgba(42,20,36,.18)')}
    if(z===3)for(let j=0;j<4;j++){const a=L0+14+hash(k,j)*(R0-L0-28)|0,b=y+(hash(j,k)*50|0);f(a,b,1,1,'#dfe8ff');if(j<2){f(a-1,b,3,1,'#8fa6dc');f(a,b-1,1,3,'#8fa6dc');f(a,b,1,1,'#fff')}}
  }
  if(inC(-46,40)){ // the menu
    f(112,-45,38,27,'#6d4636');f(113,-44,36,25,'#a87850');f(115,-42,32,21,'#22332f');tiny(x,'TODAY',121,-40,'#fff3d9');tiny(x,menu,132-menu.length*2,-33,'#ff8a5c');tiny(x,'SOUP',123,-27,'#ff8a5c');
  }
  for(let z=1;z<=ZN;z++){const y=-z*ZH;if(inC(y-12,30)){const Q=LEDGE[Math.min(z-1,3)];f(-6,y,TW+12,4,Q[0]);f(-6,y+4,TW+12,5,Q[1]);f(-6,y+9,TW+12,2,Q[3]);f(-4,y+11,TW+8,2,Q[2]);for(let a=-4;a<TW+4;a+=8)f(a,y+13,4,3,Q[2])}}
  if(inC(TOP-12,14)){for(const a of[-6,6,R0+0,R0+12]){f(a,TOP-11,9,11,'#a9b8d8');f(a,TOP-11,9,2,'#e3eaf7');f(a+7,TOP-9,2,9,'#6f80ab')}}
  chunks.set(i,c);return c;
}
const pcache=new Map();
function ledge(l){
  const k=l.type+l.w+'|'+l.z;if(pcache.has(k))return pcache.get(k);
  const w=l.w,c=canvas(w,16),x=c.getContext('2d'),f=(a,b,ww,h,col)=>{x.fillStyle=col;x.fillRect(a,b,ww,h)},cold=l.type==='ice',Q=cold?['#ffffff','#bfeaf5','#7cc3dc','#3f7fa6']:LEDGE[l.z];
  if(l.type==='move'){ // hanging plank
    f(0,0,w,8,PAL.K);f(1,1,w-2,6,'#c08a55');f(1,1,w-2,2,'#e9bd80');f(1,6,w-2,1,'#8b5a3a');for(let a=9;a<w-3;a+=12)f(a,1,1,6,'#8b5a3a');f(3,3,2,2,'#fff3d9');f(w-5,3,2,2,'#fff3d9');
  }else if(l.type==='crumble'){
    f(0,0,w,7,PAL.K);f(1,1,w-2,5,Q[1]);f(1,1,w-2,1,Q[0]);
    for(let a=5;a<w-4;a+=9){const d=hash(a,w)<.5?1:-1;f(a,1,1,2,PAL.K);f(a+d,3,1,2,PAL.K);f(a+2*d,5,1,1,PAL.K)}
    for(let a=2;a<w-3;a+=7){f(a,7,3,2,PAL.K);f(a+1,7,1,1,Q[2])}
  }else{
    f(1,0,w-2,10,PAL.K);f(0,1,w,8,PAL.K);f(1,1,w-2,8,Q[1]);f(1,1,w-2,2,Q[0]);f(1,7,w-2,2,Q[2]);
    for(let a=8;a<w-3;a+=12)f(a,3,1,6,Q[2]);
    for(const a of[3,w-9]){f(a,9,6,4,PAL.K);f(a+1,9,4,3,Q[2]);f(a+2,13,2,1,PAL.K)}
    if(cold){for(let a=5;a<w-6;a+=9){f(a,9,3,2+hash(a,w)*5|0,PAL.K);f(a+1,9,1,1+hash(a,w)*5|0,'#d8f6fb')}f(5,3,6,1,'#fff');f(w-14,4,5,1,'#fff')}
    else if(l.z===0)for(let a=2;a<w-3;a+=5)if(hash(a,w)<.6){f(a,0,4,2,'#6fb552');f(a+1,2,1,1+hash(w,a)*3|0,'#4f9b4a')}
  }
  pcache.set(k,c);return c;
}
// how the crab feels right now
function mood(){
  if(G.mode==='won')return race.on&&race.winner!==race.me?'':'dance';
  if(G.mode==='title'){const c=G.t%11;return c>6.4&&c<10.3?'dance':'idle'}
  if(p.dead)return '';if(G.rave>0)return 'rave';
  if(p.on&&Math.abs(p.vx)<5&&p.on.type!=='floor'&&(p.x<p.on.x+1||p.x>p.on.x+p.on.w-1))return 'teeter';
  return G.soup-p.y<44&&G.frost<=0?'scared':p.rig.still>2.5?'idle':'';
}
function specks(x,list,Y,back){for(const q of list)if(!!q.b===!!back){const a=Math.round(q.x),b=Math.round(Y(q.y));x.fillStyle=q.c;if(q.n){x.fillRect(a,b-4,1,5);x.fillRect(a+1,b-4,2,1);x.fillRect(a+2,b-3,1,2);x.fillRect(a-2,b,3,2)}else x.fillRect(a,b,q.s,q.s)}}
function crab(Y){
  const t=G.t,m=mood(),X=p.x,y=Y(p.y);p.talk=mouthing();
  if(p.dead)return fallen(Y,X,y,t);
  const w=attire();puppet(p,w,t,m);
  if(lite<2)echo(g,p.trace,e=>[e.x,Y(e.y)],p,G.rave>0?i=>`hsl(${Math.round(t*300+i*45)%360},90%,66%)`:skin(w.shell,t).L);
  if(p.inv>0&&Math.floor(G.t*14)&1)g.globalAlpha=.45;
  blit(g,X,y,p);g.globalAlpha=1;
  if(m==='scared')for(const s of[-1,1]){const c=(t*2.4+(s>0?.5:0))%1;R(X+s*(9+c*7),y-16+c*c*12,1,2,'#d8f6fb')}
  if(p.bub){g.globalAlpha=.22;disc(X,y-8,15,'#7fd0e4');g.globalAlpha=1;for(let a=0;a<40;a++)R(X+Math.cos(a/40*6.283)*16,y-8+Math.sin(a/40*6.283)*16,1,1,'#d8f6fb');R(X-9,y-17,3,1,'#fff');R(X-10,y-16,1,3,'#fff')}
  [['ice',G.frost/8],['magnet',G.mag/12]].filter(q=>q[1]>0).forEach(([k,v],i)=>{const a=y-36-i*11-(save.wear.hat?8:0);g.drawImage(SPR[k],Math.round(X)-14,a);R(X-3,a+3,16,4,PAL.K);R(X-2,a+4,Math.ceil(14*v),2,'#7fd0e4')});
}
// The last act: a frozen flash, a tumble, then floating in the soup while his ghost looks on.
function fallen(Y,X,y,t){
  const soup=G.mode==='dead',c=p.dead,spin=a=>Math.round(a/(Math.PI/4))*Math.PI/4;
  puppet(p,{...attire(),hat:0},t,'');X=Math.round(X);
  if(c<.01){                                                    // the hit: a white crab in a burst of light
    ix.globalCompositeOperation='source-in';ix.fillStyle='#fff';ix.fillRect(0,0,CRW,CRH);const k=1-clamp(G.freeze/.36,0,1);
    for(let i=0;i<12;i++){const a=i/12*6.283+.2,r0=16+k*14,r1=r0+(i&1?16:26)*(1-k*.6);for(let r=r0;r<r1;r+=2)R(X+Math.cos(a)*r,y-8+Math.sin(a)*r,i&1?2:3,i&1?2:3,i&1?'#ffe07a':'#fff')}
    g.drawImage(fullC,X-MID,Math.round(y)-FOOT);g.globalAlpha=1-k*.7;g.drawImage(inkC,X-MID,Math.round(y)-FOOT);g.globalAlpha=1;return;
  }
  g.save();
  if(soup){g.translate(X,Math.round(y));g.rotate(Math.sin(t*1.3)*.08);g.scale(1,-1);g.drawImage(fullC,-MID,8-FOOT)}
  else{g.translate(X,Math.round(y)-9);g.rotate(spin(c*11*Math.sign(p.vx||1)));g.drawImage(fullC,-MID,9-FOOT)}
  g.restore();
  if(p.cap){const h=SPR['hat'+save.wear.hat],q=p.cap;if(h&&!soup){g.save();g.translate(Math.round(q.x),Math.round(Y(q.y)));g.rotate(spin(q.a));g.drawImage(h,-(h.width>>1),-(h.height>>1));g.restore()}}
  const up=soup?1:clamp((c-.55)/.5,0,1);if(up<=0)return;
  const gx=Math.round((soup?X:p.gx)+Math.sin(t*2.2)*7),gy=Math.round(soup?y-40+Math.sin(t*3)*3:Y(p.gy)-10-(c-.55)*30);
  g.globalAlpha=up*.88;g.drawImage(SPR.ghost,gx-7,gy-4);g.drawImage(SPR.hat10,gx-6,gy-14);g.globalAlpha=1;
}
// A cartoon iris: everything outside the circle goes dark
function iris(X,Y,r){
  const h=H+1,top=clamp(Math.ceil(Y-r),0,h),end=clamp(Math.floor(Y+r),top,h);X=Math.round(X);
  g.fillStyle='#170a18';g.fillRect(0,0,W,top);g.fillRect(0,end,W,h-end);
  for(let j=top;j<end;j++){const w=Math.round(Math.sqrt(Math.max(0,r*r-(j-Y)**2))),a=Math.max(0,X-w),b=Math.min(W,X+w);g.fillRect(0,j,a,1);g.fillRect(b,j,W-b,1)}
}
// Lights out: a dark sheet with soft holes around everything that glows
const shadeC=canvas(1,1),stamps=new Map();
function glow(r){
  let c=stamps.get(r);if(c)return c;c=canvas(r*2,r*2);const x=c.getContext('2d'),im=x.createImageData(r*2,r*2);
  for(let j=0;j<r*2;j++)for(let i=0;i<r*2;i++)im.data[(j*r*2+i)*4+3]=Math.min(4,Math.floor(clamp((1-Math.hypot(i-r+.5,j-r+.5)/r)*2.4,0,1)*4+(BAY[(j&3)*4+(i&3)]+.5)/16))*63;
  x.putImageData(im,0,0);stamps.set(r,c);return c;
}
function darkness(Y,vis,ox){
  if(shadeC.width!==W||shadeC.height!==H+1){shadeC.width=W;shadeC.height=H+1}
  const x=shadeC.getContext('2d'),t=G.t,hole=(a,b,r)=>x.drawImage(glow(r),Math.round(a)-r,Math.round(b)-r);
  x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,W,H+1);x.translate(ox,0);x.fillStyle='rgba(10,8,30,.93)';x.fillRect(0,0,TW,Math.max(0,Y(0)));
  x.globalCompositeOperation='destination-out';
  hole(p.x,Y(p.y)-8,G.rave>0?110:58+(Math.floor(t*7)&1));
  for(const[a,b]of torches)if(vis(b))hole(a+1,Y(b)-6,30+(Math.floor(t*9+b)&1)*2);
  for(const q of level.pearls)if(!G.got.has(q.id)&&!q.p&&vis(q.y))hole(q.x,Y(q.y),9);
  level.shells.forEach((q,i)=>{if(!G.shells.has(i)&&vis(q.y))hole(q.x,Y(q.y),14)});
  for(const q of level.items)if(!q.got&&vis(q.y))hole(q.x,Y(q.y),14);
  for(const h of level.hearts)if(!h.got&&vis(h.y))hole(h.x,Y(h.y),12);
  if(G.pan)hole(G.pan.x,Y(G.pan.y),18);
  if(ghost.q&&vis(ghost.q.y))hole(ghost.q.x,Y(ghost.q.y)-9,30);                 // a ghost is its own lantern
  if(Y(G.soup)<H+40)for(let a=0;a<=TW;a+=22)hole(a,Y(G.soup)+6,34);
  if(vis(TOP,90))hole(88,Y(TOP)-24,G.lamp>.1?110:44);
  g.drawImage(shadeC,-ox,0);
  // eyes in the dark give the dangers away
  for(const u of level.urch)if(!u.dead&&vis(u.y)){R(u.x-3,Y(u.y)-3,1,1,'#fff');R(u.x+1,Y(u.y)-3,1,1,'#fff')}
  for(const u of level.gulls)if(!u.dead&&vis(u.y))R(u.x+u.d*4,Y(u.y)-3,2,1,'#fff');
}
function drawChef(y){
  const B=level.boss,t=G.t;if(B.st==='sleep'||B.fy>220)return;
  const s=SPR[B.d>0?'chef':'chefF'],w=B.st==='wind',x=Math.round(B.x+(w?Math.sin(t*60):0)),bob=B.st==='walk'?Math.floor(t*6)&1:B.st==='charge'?Math.floor(t*14)&1:0,Y=Math.round(y+B.fy)-24+bob;
  if(B.st==='gone'){g.save();g.translate(x,Y+12);g.rotate(B.fy*.03);g.drawImage(s,-8,-12);g.restore();return}
  const lx=x+B.d*(w?6:10),ly=Y+(w?-6:8);R(lx-1,ly,3,13,PAL.K);R(lx,ly,1,12,'#c9ced8');R(lx-4,ly-4,9,6,PAL.K);R(lx-3,ly-3,7,4,'#7c8496');R(lx-3,ly-3,7,1,'#c9ced8');
  if(B.st==='stun'&&B.hit&&Math.floor(t*16)&1)g.globalAlpha=.5;
  g.drawImage(s,x-8,Y);g.globalAlpha=1;
  if(w){R(x-1,Y-10,3,6,PAL.K);R(x-1,Y-3,3,3,PAL.K);R(x,Y-9,1,4,'#e8402f');R(x,Y-2,1,1,'#e8402f')}
  if(B.st==='stun')for(let i=0;i<3;i++){const a=t*6+i*2.1;R(x+Math.cos(a)*10,Y-2+Math.sin(a)*3,2,2,'#ffe07a')}
  if(B.st!=='drop')for(let i=0;i<B.max;i++){const a=x+2-B.max*3.5+i*7;R(a-1,Y-17,5,5,PAL.K);R(a,Y-16,3,3,i<B.hp?'#e8402f':'#7c8496')}
}
function heavens(t,ox){
  const up=clamp((-G.cam-H*.6)/-TOP,0,1);g=skyG;
  g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.drawImage(sky(up),0,0);
  const hz=Math.round(H*.62+up*H*.3),night=clamp((up-.62)/.3,0,1);
  const back=backdrop();
  if(night>0){back.stars.forEach((c,i)=>{g.globalAlpha=night*(.55+.45*Math.sin(t*1.6+i*3));g.drawImage(c,0,0)});g.globalAlpha=1}
  const sunY=lerp(H*.2,hz+16,clamp(up/.62,0,1)),sunX=W>300?W-(W-TW)/4:W*.68;
  if(up<.66){g.globalAlpha=.25;disc(sunX,sunY,21,'#fff6cf');g.globalAlpha=1;disc(sunX,sunY,15,mix('#fffbe0','#ff8a5c',Math.round(up*20)/12));}
  if(up>.6){const my=lerp(hz,H*.2,clamp((up-.6)/.4,0,1)),mx=W>300?(W-TW)/4:W*.3;disc(mx,my,12,'#f4efd8');disc(mx-3,my-2,2,'#d5cfb8');disc(mx+4,my+4,3,'#d5cfb8');disc(mx+3,my-6,1,'#d5cfb8')}
  for(let i=0;i<9;i++){const sp=2+hash(i,5)*3,x=((hash(i,6)*(W+90)+t*(calm?0:sp))%(W+90))-70,y=((hash(i,7)*(H+40)-G.cam*.14)%(H+40))-28;if(y<hz-20){g.globalAlpha=lerp(.95,.22,night);g.drawImage(cloud[i%3],Math.round(x),Math.round(y))}}
  g.globalAlpha=1;
  // sea
  const sea=mix(up<.6?'#1f93a3':'#2b5f8c','#122b52',up<.6?up*.5:(up-.4)/.6);
  g.drawImage(isle(back,Math.round(up*20)),0,hz-14);
  R(0,hz,W,H-hz,sea);R(0,hz,W,1,mix('#d9fbe9','#6f9cc9',up));
  for(let i=0,n=lite?16:ox<40?26:56;i<n;i++){const d=hash(i,8),y=hz+2+Math.floor(d*d*(H-hz)),x=(hash(i,9)*W+Math.sin(t*.6+i)*5)|0;if(Math.sin(t*1.4+i*2)>-.2)R(x,y,3+(d*7|0),1,mix('#8fe3d6','#3f6ea5',up))}
}
let slid=-1,turn=0;
function draw(){
  const t=G.t,ox=OX,shake=G.shake>0?Math.round(Math.sin(t*90)*3*G.shake/.3):0,whole=Math.floor(G.cam),cam=whole+shake,Y=w=>w-cam;
  if(!lite||(turn=(turn+1)%3)===0)heavens(t,ox);
  // The tower is painted on whole game pixels, then its layer slides by the rest in screen pixels, so the climb scrolls smoothly.
  const d=devicePixelRatio||1,rest=Math.round((G.cam-whole)*S*d)/d;if(rest!==slid){slid=rest;cv.style.transform=`translate3d(0,${-rest}px,0)`}
  g=towerG;g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.clearRect(0,0,W,H+1);
  // island foot
  if(Y(-70)<H){
    for(let i=0;i<W;i+=2){const d=i<ox?ox-i:i-(ox+TW);if(d<0)continue;const h=2+d*.13+Math.sin(i*.21)*1.6+Math.sin(i*.07)*2,y=Math.round(Y(h));if(d<150){R(i,y,2,H,'#8a5b45');R(i,y,2,7,'#d9ad6d');R(i,y,2,3,'#fbe3ab');if(hash(i,4)<.12)R(i,y+12+hash(i,3)*14,4,2,'#6d4636')}}
    R(0,Y(30),W,H,'#17707f');for(let i=0;i<W;i+=4)R(i,Y(29)+Math.round(Math.sin(i*.12+t*2)),4,2,'#d9fbe9');
    for(let i=0;i<24;i++)R(hash(i,11)*W+Math.sin(t+i)*4,Y(36+hash(i,12)*60),6,1,'#3fa3a8');
    if(ox>46){const bx=ox-34;for(let j=0;j<46;j++)R(bx-Math.round((j/46)**2*12),Y(6-j),4,1,j%5?'#a5714a':'#7a4d36');
      const lx=bx-11,ly=Y(-41);for(const[dx,dr]of[[-1,1],[1,1],[-1,.35],[1,.35]])for(let j=0;j<22;j++){const yy=ly+Math.round((j*j)/22*dr*.9-j*.45+Math.sin(t*1.2)*j*.03);R(lx+dx*j,yy,2,j<4?2:4-(j/8|0),j%4<2?'#3f8f4c':'#6fb552')}
      R(lx-2,ly+2,4,4,'#7a4d36');R(lx+3,ly+3,4,4,'#8b5a3a')}
    if(ox>40){const bx=ox+TW+18;R(bx,Y(-12),20,18,PAL.K);R(bx+1,Y(-11),18,16,'#a5714a');for(let a=0;a<4;a++)R(bx+2+a*4.5,Y(-11),3,16,'#c99763');R(bx+1,Y(-9),18,2,'#7a4d36');R(bx+1,Y(1),18,2,'#7a4d36')}
  }
  // tower
  g.translate(ox,0);
  const i0=Math.floor(-(cam+H)/CH)-1,i1=Math.floor(-cam/CH);
  for(let i=Math.max(-2,i0);i<=i1;i++)if(-(i)*CH>TOP-20)g.drawImage(chunk(i),-PADX,Y(-(i+1)*CH));
  const vis=(y,m=40)=>y>cam-m&&y<cam+H+m;
  for(const[x,y,k,d]of cogs)if(vis(y)){const c=gears[k],f=Math.floor(t*4*(k?1.5:1))%6,s=c[d>0?f:5-f];g.drawImage(s,x-(s.width>>1),Y(y)-(s.height>>1))}
  for(const[x,y]of torches)if(vis(y)){const f=Math.floor(t*9+y)%3,h=7+f;g.globalAlpha=.13;disc(x+1,Y(y)-6,15+(f&1),'#ffd98a');g.globalAlpha=1;R(x-1,Y(y),4,7,'#6d4636');R(x-2,Y(y)-1,6,2,'#c79a55');R(x-1,Y(y)-h+1,4,h-2,'#f7a325');R(x,Y(y)-h-1+(f&1),2,h-2,'#ffe07a')}
  if(G.rave>0){ // stage lights sweep the wall
    const k=Math.min(1,G.rave,(8.2-G.rave)*3)*.17;
    g.save();g.beginPath();g.rect(L0,0,R0-L0,H+1);g.clip();g.globalAlpha=k;
    for(let i=0;i<5;i++){const a=Math.sin(t*1.6+i*1.3)*.4*H,x=88+(i-2)*18;g.fillStyle=`hsl(${Math.round(t*80+i*72)%360},95%,62%)`;g.beginPath();g.moveTo(x-5,0);g.lineTo(x+5,0);g.lineTo(x+a+5+H*.09,H+1);g.lineTo(x+a-5-H*.09,H+1);g.fill()}g.restore();
  }
  // floors: flag at each checkpoint, lamp at the top
  for(let z=1;z<ZN;z++){const y=-z*ZH;if(vis(y)){const on=G.cp>=z,fx=134;R(fx,Y(y-34),2,34,PAL.K);const w=on?Math.round(Math.sin(t*5)):0;for(let a=0;a<16;a++)R(fx-1-a,Y(y-(on?33:14))+Math.round(Math.sin(a*.5+t*5)*(on?1:0)),1,10-(a>12?(a-12)*2:0),a%16<2?'#a9202d':on?'#e8402f':'#8f7480')}}
  if(vis(TOP,80)){
    const y=Y(TOP),l=G.lamp;
    if(l>0)for(const s of[-1,1])for(let a=10;a<W;a+=2){g.globalAlpha=.42*l*(1-a/W*.7);R(88+s*a-(s<0?2:0),y-37-a*.13+Math.sin(t*.8)*a*.12*s,2,Math.round(6+a*.26),'#fff2b0')}
    g.globalAlpha=1;
    R(72,y-8,32,8,PAL.K);R(73,y-7,30,7,'#a9b8d8');R(73,y-7,30,2,'#e3eaf7');R(77,y-18,22,10,PAL.K);R(78,y-17,20,9,'#c79a55');R(78,y-17,20,2,'#f3cf86');
    R(75,y-46,26,29,PAL.K);R(77,y-44,22,25,l>.1?'#fff6cf':'#46618f');if(l<=.1){R(79,y-42,3,18,'#8fb0d8');R(86,y-32,4,8,'#c79a55')}else R(82,y-38,12,14,'#ffffff');
    R(81,y-44,1,25,PAL.K);R(94,y-44,1,25,PAL.K);R(72,y-49,32,4,PAL.K);R(73,y-48,30,2,'#e8402f');R(77,y-54,22,5,PAL.K);R(78,y-53,20,4,'#cf2b27');R(83,y-58,10,4,PAL.K);R(84,y-57,8,4,'#e8402f');R(87,y-62,2,5,PAL.K);
  }
  // ledges
  // how high the farthest run got
  if(G.far.n===G.n&&G.far.m>12&&vis(-G.far.m*10)){const y=Y(-G.far.m*10);for(let a=L0;a<R0;a+=8)R(a,y,4,1,'#ffe07a');g.drawImage(word('BEST','#ffe07a'),L0+2,y-9)}
  for(const l of level.pl){
    if(l.type==='floor'||!vis(l.y,20))continue;
    if(l.gone){if(l.gone<.5&&Math.floor(t*12)&1){g.globalAlpha=.5;g.drawImage(ledge(l),l.x,Y(l.y));g.globalAlpha=1}continue}
    const jx=l.t?Math.round(Math.sin(t*70)):0;
    if(l.type==='move'){const y=Y(l.y);for(const a of[4,l.w-5])for(let j=2;j<14;j+=3)R(l.x+a,y-j,1,2,'#e9bd80');}
    g.drawImage(ledge(l),Math.round(l.x)+jx,Y(l.y)+(l.t>.6?1:0));
    if(l.spring!==undefined)g.drawImage(springs[l.sq>0?1:0],Math.round(l.x+l.spring)-9,Y(l.y)-13);
  }
  for(const u of level.urch)if(!u.dead&&vis(u.y))g.drawImage(SPR.urchin,Math.round(u.x)-6,Y(u.y)-8);
  for(const q of level.pearls)if(!G.got.has(q.id)&&vis(q.y)){const u=(q.pull||0)**2,x=lerp(q.p?q.x+q.p.x-q.p.cx:q.x,p.x,u);g.drawImage(SPR.pearl,Math.round(x)-4,Math.round(Y(lerp(q.y,p.y-6,u)))-4+Math.round(Math.sin(t*3+q.id)))}
  level.shells.forEach((q,i)=>{if(!G.shells.has(i)&&vis(q.y)){const y=Y(q.y)+Math.round(Math.sin(t*2.6+i)*1.5);g.drawImage(SPR.shell,q.x-5,y-4);if((t*1.5+i)%2<.25)R(q.x-3,y-3,2,2,'#fff')}});
  for(const q of level.items)if(!q.got&&vis(q.y)){const y=Y(q.y)+Math.round(Math.sin(t*3+q.x)*1.5);g.globalAlpha=.25;disc(q.x,y,8,'#d8f6fb');g.globalAlpha=1;g.drawImage(SPR[q.k],q.x-4,y-4)}
  for(const h of level.hearts)if(!h.got&&vis(h.y))g.drawImage(SPR.heart,h.x-4,Y(h.y)-4+Math.round(Math.sin(t*4)*1.4));
  for(const d of level.drops)if(vis(d.y,200)){
    R(d.x-8,Y(d.y)-12,16,8,PAL.K);R(d.x-7,Y(d.y)-11,14,6,'#7c8496');R(d.x-7,Y(d.y)-11,14,2,'#c9ced8');
    if(d.wob||d.live)g.drawImage(SPR.cog,d.x-5+(d.wob?Math.round(Math.sin(t*50)):0),Math.round(Y(d.cy))-5);
  }
  for(const u of level.gulls)if(vis(u.y,120)){const s=SPR[(u.gold?'gold':'gull')+(Math.floor(t*7+u.ph)&1)+(u.d<0?'F':'')];if(u.gold&&!u.dead&&(t*3+u.ph)%1<.3)R(u.x-6+(t*40)%14,Y(u.y)-7,2,2,'#fff');if(u.dead){if(u.dead<1.5){g.save();g.translate(Math.round(u.x),Math.round(Y(u.y+u.fy)));g.scale(1,-1);g.drawImage(s,-9,-5);g.restore()}}else g.drawImage(s,Math.round(u.x)-9,Y(u.y)-5)}
  if(vis(TOP,220))drawChef(Y(TOP));
  const sy=G.soup,SC=G.frost>0&&(G.frost>1.5||Math.floor(t*8)&1)?FROZEN:SOUPS[(G.n-1)%5].c;
  if(Math.abs(G.wind)>1)for(let i=0;i<16;i++){ // gusts
    const k=G.wind/34,x=L0-20+((hash(i,33)*190+t*(110+hash(i,31)*120)*Math.sign(k))%190+190)%190,l=Math.max(L0,x),e=Math.min(R0,x+8+hash(i,32)*18);g.globalAlpha=.45*Math.abs(k);if(e>l)R(l,(hash(i,34)*H+Math.sin(t*3+i)*3)|0,Math.round(e-l),1,'#fff');g.globalAlpha=1;
  }
  if(G.gey){ // a geyser: the soup bulges, then bursts
    const q=G.gey,h=spout(q.t),y=Math.round(Y(sy)),x=Math.round(q.x);
    if(q.t<1.1){const k=q.t/1.1;for(let a=-10;a<=10;a++){const b=Math.round(Math.sqrt(100-a*a)*.9*k+Math.sin(t*20+a)*1.3);R(x+a,y-b,1,b+3,SC[4]);R(x+a,y-b,1,2,SC[3])}
      if(Math.floor(t*6)&1){R(x-1,y-30,3,9,'#fff3d9');R(x-3,y-29,7,1,'#fff3d9');R(x-2,y-30,5,1,'#fff3d9');R(x,y-31,1,1,'#fff3d9')}}
    else if(h>0){const c=jet(SC);for(let j=0;j<h;j+=6){const n=Math.min(6,h-j);g.drawImage(c,0,((Math.floor(t*150)-j)%64+64)%64,16,n,x-8+Math.round(Math.sin(j*.05-t*13)*1.6),y-j-n,16,n)}disc(x,y-h,9,SC[4]);disc(x-4,y-h-3,5,SC[3]);disc(x+5,y-h-2,4,SC[3])}
  }
  specks(g,G.parts,Y,true);race.on?friends(Y):phantom(Y);crab(Y);
  if(G.pan){
    const q=G.pan,y=Math.round(Y(q.y));
    if(q.t>0){for(let a=L0+16;a<R0-14;a+=10){g.globalAlpha=.3;R(a,y,5,1,'#fff')}g.globalAlpha=1;if(Math.floor(t*6)&1){const x=q.d>0?L0+3:R0-12;R(x,y-7,9,15,PAL.K);R(x+1,y-6,7,13,'#e8402f');R(x+3,y-4,3,6,'#fff');R(x+3,y+3,3,2,'#fff')}}
    else{g.save();g.translate(Math.round(q.x),y);g.rotate(Math.round(q.a/(Math.PI/4))*Math.PI/4);g.drawImage(SPR.pan,-6,-4);g.restore()}
  }
  // soup
  if(sy<0&&Y(sy)<H+20){
    const bot=Math.min(H+1,Y(0)),iw=R0-L0;
    for(let k=0;k<4;k++){g.globalAlpha=.09;R(L0,Y(sy)-10-k*11,iw,10+k*11,SC[4])}g.globalAlpha=1;
    const top=Y(sy),low=(y,c)=>{if(y<bot)R(L0,y,iw,bot-y,c)};low(Math.round(top)+4,SC[0]);
    for(const[d,c]of[[22,SC[1]],[48,SC[2]]])low(Math.round(top)+d+4,c);
    for(let a=0,from=0,was=null;a<=iw;a+=2){                      // neighbours of the same height are drawn together
      const y=a<iw?Math.round(top+Math.sin(a*.09+t*2.4)*1.6+Math.sin(a*.21-t*1.7)*1.1):null;if(was===null){was=y;continue}if(y===was)continue;
      const x=L0+from,w=a-from,f=(yy,h,c)=>{const e=Math.min(bot,yy+h);if(e>yy)R(x,yy,w,e-yy,c)};
      f(was+5,3,SC[0]);f(was,2,SC[3]);f(was+2,3,SC[4]);f(was+22,8,SC[1]);f(was+48,8,SC[2]);from=a;was=y;
    }
    for(let k=0;k<14;k++){const c=(t*(.25+hash(k,21)*.3)+hash(k,22))%1,x=L0+6+hash(k,23)*(iw-12),y=Y(sy)+60*(1-c)+3;if(y<bot-3){R(x,y,2,2,SC[3]);if(k%3===0)R(x-1,y-1,4,4,SC[4])}}
    [['carrot',.12],['pea',.3],['lemon',.47],['pea',.58],['carrot',.72],['pea',.9]].forEach(([n,u],k)=>{const a=u*iw+Math.sin(t*.5+k*2)*6,y=Y(sy)+Math.sin(a*.09+t*2.4)*1.6-1;if(y<bot-4)g.drawImage(SPR[n],Math.round(L0+a-3),Math.round(y))});
  }
  specks(g,G.parts,Y,false);
  if(G.tw.dark&&G.mode!=='title'&&G.mode!=='won')darkness(Y,vis,ox);
  for(const q of G.pops){const c=word(q.str,q.col);g.globalAlpha=Math.min(1,q.l*3);g.drawImage(c,Math.round(q.x)-(c.width>>1),Math.round(Y(q.y)))}g.globalAlpha=1;
  race.on?signs(Y):omen();
  g.translate(-ox,0);
  if(p.dead&&!race.on&&(G.mode==='play'||G.mode==='dead')){const big=Math.hypot(W,H),c=p.dead,open=G.mode==='dead'?clamp((c-2)/.7,0,1)**2:clamp((1.8-c)/.7,0,1)**1.6;if(open<1)iris(ox+(G.mode==='dead'?p.x:p.gx),Math.round(Y(G.mode==='dead'?p.y:p.gy))-10,big*open)}
}


// Paints wall pieces before they scroll into view, one a frame, so the climb never waits for them.
function prepare(){const i=Math.floor(-G.cam/CH);for(let k=0;k<5;k++){const j=i+k;if(-j*CH>TOP-20&&!chunks.has(j)){chunk(j);return}}}

// The climb gauge has a small canvas of its own and is only repainted when something on it moves.
let gauged='';
function gauge(){
  const h=Math.round(H*.42),at=v=>Math.round(1+h*(1-clamp(v/TOP,0,1))),SC=G.frost>0?FROZEN:SOUPS[(G.n-1)%5].c,s=at(Math.min(0,G.soup)),c=at(p.y),f=G.far.n===G.n&&G.far.m>12?at(-G.far.m*10):-9,mates=race.on?race.others.map(q=>[at(q.y),paint(q.wear.shell)[0]]):ghost.q?[[at(ghost.q.y),PALE]]:[],k=[h,s,c,f,SC[0],mates].join();
  if(k===gauged)return;gauged=k;const e=$('ga'),x=e.getContext('2d'),box=(a,b,w,q,col)=>{x.fillStyle=col;x.fillRect(a,b+3,w,q)};
  if(e.height!==h+8)e.height=h+8;x.clearRect(0,0,8,h+8);
  box(1,0,6,h+2,PAL.K);box(2,1,4,h,'#fff3d9');for(let z=1;z<ZN;z++)box(2,at(-z*ZH),4,1,PAL.K);
  box(2,s,4,h+1-s,SC[0]);if(f>0)box(0,f,8,1,'#ffe07a');for(const[a,col]of mates){box(0,a-3,8,5,PAL.K);box(1,a-2,6,3,col)}box(0,c-3,8,5,PAL.K);box(1,c-2,6,3,race.on?paint(attire().shell)[0]:'#e8402f');
}
