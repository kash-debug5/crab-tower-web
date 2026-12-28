/* ---------- level ---------- */
let level;
const dice=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// Twenty layouts, each one climbed by a robot in tools/playtest/climb.mjs. Later towers reuse them with faster soup.
// The first ten are all of one kind. Each of the others has a character of its own, named here. ice, crumble, move, urchin and
// spring: how much more likely those are than usual. turn: how often the way up changes its side (.35 is usual). wide: ledges this
// much wider, or narrower. pearls: how likely a pearl is above a ledge (.36 is usual).
// seed: another roll of the dice, where the first one gave a tower with a nasty corner.
const STYLES=[
  {name:'the ice palace',ice:.2,seed:6},{name:'the ferry',move:.2},{name:'the ruin',crumble:.22},{name:'the bouncy castle',spring:.2},{name:'the switchback',turn:.8},
  {name:'the long way round',turn:.06,pearls:.5},{name:'the needle',wide:-8,pearls:.5},{name:'the urchin garden',urchin:.2,wide:8},{name:'the treasury',pearls:.8,move:.08},{name:'the madhouse',ice:.12,move:.1,crumble:.1,spring:.06,urchin:.06,turn:.55}];
const LAYOUTS=10+STYLES.length;
function build(n=1){
  const lay=(n-1)%LAYOUTS,more=Math.min(lay,4)*.02,style=STYLES[lay-10]||{},rnd=dice(20260+lay*7919+(style.seed||0)),{turn=.35,wide=0,pearls:rich=.36}=style,add=k=>style[k]||0,ice=lay?.1+more+add('ice'):0;
  const pl=[],pearls=[],hearts=[],urch=[],gulls=[],drops=[];
  const step=[28,30,31,32],wid=[[56,72],[48,64],[48,64],[48,56]],odds=[[.06,.04],[.08,.2],[.14,.22],[.16,.24]];
  const gullAt=(z,i)=>(z===1&&i%8===4)||(z===2&&i%14===7)||(z===3&&i%10===5),cogAt=(z,i)=>(z===2&&i%9===4)||(z===3&&i%12===8);
  for(let z=0;z<ZN;z++){
    const y0=-z*ZH,n=Math.round(ZH/step[z]),gap=ZH/n;
    pl.push({x:L0,y:y0,w:R0-L0,type:'floor',z});
    let px=88,pw=40,dir=z%2?-1:1,last='stone';
    for(let i=1;i<n;i++){
      const y=Math.round(y0-gap*i+(rnd()-.5)*4),w=Math.round(lerp(wid[z][0],wid[z][1],rnd())/8)*8+wide;
      if(rnd()<turn)dir=-dir;
      const off=()=>px+dir*(pw/2+w/2+lerp(-14,18,rnd()));
      let c=off();if(c-w/2<L0+2||c+w/2>R0-2){dir=-dir;c=off()}
      c=clamp(c,L0+w/2,R0-w/2);
      let type='stone';const r=rnd();
      if(!(z===0&&i<8)&&i<n-1){const a=odds[z][0]+more+add('crumble'),b=a+odds[z][1]+more+add('move');if(r<a)type='crumble';else if(r<b)type='move';else if(r<b+ice)type='ice'}
      if(last!=='stone')type='stone';                 // solid ground after every tricky ledge
      // never make the player wait out a gull or a cog on a ledge that is collapsing
      if(cogAt(z,i)||type==='crumble'&&[i,i+1].some(k=>gullAt(z,k)||cogAt(z,k)))type='stone';
      const p={x:Math.round(c-w/2),y,w,type,z,t:0,gone:0};
      if(type==='move'){p.r=Math.min(18+rnd()*14,Math.min(c-w/2-L0,R0-c-w/2)+14);p.cx=clamp(c-w/2,L0+p.r,R0-w-p.r);p.sp=.7+z*.1+rnd()*.2;p.ph=rnd()*6.3}
      let busy=false;
      if(type==='stone'&&i>3&&rnd()<.14+add('spring')&&i<n-4){p.spring=clamp(p.w/2+(rnd()-.5)*(p.w-24),10,p.w-10);p.sq=0;busy=true}
      // urchins take the far end of a wide ledge, so there is always room to land
      if(!busy&&type==='stone'&&w>=48&&i>(z?3:9)&&rnd()<.12+z*.05+more+add('urchin')){urch.push({x:p.x+(c>=px?w-6:6),y});busy=true}
      if(rnd()<rich)pearls.push({x:Math.round(clamp(c+(rnd()-.5)*30,L0+8,R0-8)),y:y-14-Math.round(rnd()*8),id:pearls.length,p:type==='move'?p:null});
      if(i===Math.round(n*.35)||i===Math.round(n*.7))hearts.push({x:Math.round(c),y:y-14});
      if(gullAt(z,i))gulls.push({y:y-20,sp:26+z*4+rnd()*6,ph:rnd()*9,dead:0,fy:0,x:88,d:1});
      if(cogAt(z,i)&&y-100>TOP&&type==='stone'&&!busy)drops.push({x:Math.round(clamp(c+(c>=px?1:-1)*w*.32,L0+10,R0-10)),y:y-74,ph:rnd()*3,cy:0,live:false});
      pl.push(p);px=c;pw=w;last=type;
    }
  }
  pl.push({x:L0,y:TOP,w:R0-L0,type:'floor',z:ZN});
  // an urchin must never sit between the crab and the next ledge
  const fair=urch.filter(u=>{
    const i=pl.findIndex(l=>l.y===u.y&&l.type==='stone'),l=pl[i],q=pl[i+1],m=q.r||0;if(q.type==='floor')return true;
    return u.x>l.x+l.w/2?q.x+m+6<=u.x-11:q.x-m+q.w-6>=u.x+11});
  urch.splice(0,urch.length,...fair);
  // extras, placed after the ledges: one power-up per floor and three golden shells off the easy route
  const pick=dice(977+lay*131),plain=pl.filter(l=>l.type==='stone'&&l.spring===undefined&&!urch.some(u=>u.y===l.y)&&!drops.some(d=>Math.abs(d.y+74-l.y)<2));
  const items=[],shells=[],kinds=['bubble','ice','magnet'];
  for(let z=0;z<ZN;z++){
    const at=-z*ZH-ZH*(.5+pick()*.08),l=plain.filter(q=>q.z===z).sort((a,b)=>Math.abs(a.y-at)-Math.abs(b.y-at))[0];
    const side=pearls.some(q=>!q.p&&Math.abs(q.y-l.y+18)<10&&q.x>l.x+l.w/2)?.22:.78;
    items.push({x:Math.round(l.x+l.w*side),y:l.y-15,k:kinds[(z+lay)%3]});
  }
  for(let j=0;j<3;j++){
    const at=TOP*(.2+j*.29),c=[];
    for(const l of plain)for(const d of[-1,1]){
      const e=d<0?l.x-L0:R0-l.x-l.w,x=d<0?l.x-23:l.x+l.w+23,y=l.y-30;
      if(e<34||items.some(q=>q.y===l.y-15)||gulls.some(q=>Math.abs(q.y-y)<34)||drops.some(q=>q.y<l.y&&q.y>l.y-150&&Math.abs(q.x-x)<26))continue;
      if(pl.some(q=>q!==l&&q.y>y-12&&q.y<y+20&&x+14>q.x-(q.r||0)&&x-14<q.x+q.w+(q.r||0)))continue;
      c.push({x,y,up:30});
    }
    shells.push(c.sort((a,b)=>Math.abs(a.y-at)-Math.abs(b.y-at))[0]);
  }
  gulls[Math.floor(dice(41+n*17)()*gulls.length)].gold=true;      // one golden gull a tower, worth ten pearls
  return{pl,pearls,hearts,urch,gulls,drops,items,shells,boss:{x:130,hp:n<4?3:n<8?4:5,max:n<4?3:n<8?4:5,st:'sleep',t:0,d:-1,fy:-190,vf:0}};
}

