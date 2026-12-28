// Climbs every layout with a robot that plays the real game code, without a browser:   node tools/playtest/climb.mjs
// Or only some towers:   node tools/playtest/climb.mjs 11 20
// Every ledge has to be within reach of the one below at half of all moments or more, every golden shell has to be reachable, and robots that
// need .3 and .7 seconds to react have to get to the lamp. One that needs 1.1 seconds only shows how hard a tower is.
import {readFileSync} from 'node:fs';import {spawn} from 'node:child_process';import {fileURLToPath} from 'node:url';import {cpus} from 'node:os';import {join} from 'node:path';import vm from 'node:vm';
const ROOT=fileURLToPath(new URL('../..',import.meta.url)),code=[...readFileSync(join(ROOT,'index.html'),'utf8').matchAll(/<script src="(js\/[^"?]+)/g)].map(m=>({name:m[1],text:readFileSync(join(ROOT,m[1]),'utf8')}));
function load(old,more){
  const paint=new Proxy({},{get:(t,k)=>k in t?t[k]:k==='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4)}):()=>{},set:(t,k,v)=>(t[k]=v,true)});
  const el=id=>({id,style:{},dataset:{},hidden:false,textContent:'',innerHTML:'',children:[],width:0,height:0,classList:{toggle(){},add(){},remove(){}},addEventListener(){},getContext:()=>paint,focus(){},blur(){},append(){},replaceChildren(){},offsetWidth:200,setAttribute(){},querySelectorAll:()=>[],setPointerCapture(){},getBoundingClientRect:()=>({left:0,top:0,width:100,height:50}),click(){if(!this.hidden)this.onclick?.({detail:1})}});
  const els={},store={...old&&{'crabtower.v1':JSON.stringify(old)},...more};
  const c={console,Date,Math,JSON,Uint32Array,Uint8ClampedArray,Set,Map,Object,Array,String,Number,isNaN,setTimeout:()=>0,clearTimeout(){},performance,devicePixelRatio:3,innerWidth:393,innerHeight:852,requestAnimationFrame(){},addEventListener(){},matchMedia:()=>({matches:false}),localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v},getComputedStyle:()=>({paddingBottom:'20px',getPropertyValue:()=>'72px'}),
    document:{getElementById:id=>els[id]??=el(id),createElement:()=>{const e=el('');e.toDataURL=()=>'';return e},addEventListener(){},documentElement:{style:{setProperty(){}}},hidden:false,activeElement:null}};
  c.window=c;c.TextEncoder=TextEncoder;c.crypto=crypto;c.sessionStorage={getItem:()=>null,setItem(){},removeItem(){}};c.location={protocol:'http:',search:'',pathname:'/',origin:''};c.navigator={};c.document.styleSheets=[];c.document.body=el('body');c.pane={w:393,h:852,dots:3,scale:1,x:0,y:0,box:e=>({left:0,top:0,width:100,height:50,right:100,bottom:50})};vm.createContext(c);for(const f of code)vm.runInContext(f.text,c,{filename:f.name});vm.runInContext(HELP,c);return Object.assign(s=>vm.runInContext(s,c),{store});
}
const HELP=`
var DT=1/120, many=typeof SOUPS!=='undefined';
var begin=(n,z=0)=>{save.mute=true;save.seen=9;if(many)start({n,cp:z,time:0,got:[],shells:[],score:0,topm:z*ZH/10,id:1});else{newRun(null);ui('play');if(z){place(z);ui('play')}}};
var put=(l,f,t)=>{G.t=t;G.freeze=0;G.wait=99;G.hearts=HP;G.soup=l.y+400;G.mode='play';G.parts.length=0;G.pan=G.gey=null;G.pt=G.gt=99;G.wind=0;G.rave=G.heat=0;for(const q of level.pl){q.gone=0;q.t=0}for(const u of level.gulls){u.dead=0;u.fy=0}
  Object.assign(p,{vx:0,vy:0,on:null,inv:0,dead:0,lock:0,buf:0,coy:0,drop:0,boost:false,bub:false,used:[true,true]});K.l=K.r=K.j=K.d=false;if(l.type==='move')l.x=l.cx+Math.sin(t*l.sp+l.ph)*l.r;p.x=clamp(l.x+l.w*f,L0+8,R0-8);p.y=l.y;p.on=l};
// a robot that climbs like a player who needs this many seconds to react; call it before every step
var pilot=delay=>{let tgt=null,react=0,need=delay;
      const span=q=>{let a=q.x+6,b=q.x+q.w-6;for(const u of level.urch)if(u.y===q.y&&u.x>=q.x&&u.x<=q.x+q.w){if(u.x-q.x>q.x+q.w-u.x)b=u.x-11;else a=u.x+11}return[Math.max(a,L0+8),Math.min(b,R0-8)]};
      return()=>{
        const B=level.boss;
        if(p.y<=TOP+60&&B&&B.hp>0&&p.y<TOP+2&&(p.on||p.air)){ // fight the chef
          react+=DT;const d=B.x-p.x,calm=B.st==='stun';
          if(p.on){K.j=false;K.l=K.r=false;p.air=0;if(calm){K.l=d>0&&d<50;K.r=d<0&&d>-50}else if(Math.abs(d)<46&&react>delay){press('j');react=0;p.air=1}else if(Math.abs(d)>40){K.r=d>0;K.l=d<0}}
          else{K.j=true;K.r=d>3;K.l=d<-3}
        }else if(p.on&&!p.dead){const l=p.on;K.j=K.l=K.r=false;if(p.y<=TOP+1){K.r=p.x<86;K.l=p.x>90}else{
          const D=q=>{const s=span(q);return Math.max(0,s[0]-p.x,p.x-s[1])};
          tgt=level.pl.filter(q=>!q.gone&&q!==l&&l.y-q.y>6&&l.y-q.y<41).sort((a,b)=>D(a)-D(b)||a.y-b.y)[0]||null;
          if(tgt){const s=span(tgt),d=clamp(p.x,s[0],s[1])-p.x,mine=l.type==='ice'?[L0,R0]:span(l);
            const risk=level.gulls.some(u=>!u.dead&&u.y<p.y&&u.y>p.y-60&&[0,.2,.4,.6,.8].some(t=>Math.abs(u.x+u.d*u.sp*t-p.x-Math.sign(d)*Math.min(Math.abs(d),86*t))<19))||level.drops.some(q=>Math.abs(q.x-p.x-d)<20&&(q.wob||q.live&&q.cy<p.y+4)&&q.y<p.y&&q.y>p.y-150);
            react+=DT;const edge=d>0?mine[1]+4-p.x:p.x-mine[0]+4;
            if(react>need&&!(risk&&l.type!=='crumble'&&G.soup-p.y>40)&&Math.abs(d)<34){press('j');react=0;need=delay*(.6+Math.random()*.8)}
            if(Math.abs(d)>3&&(edge>1||K.j)){K.r=d>0;K.l=d<0}}}
        }else if(tgt&&!p.dead){react=0;const s=span(tgt),d=clamp(p.x,s[0],s[1])-p.x;K.j=true;K.r=d>2;K.l=d<-2}
      }};
`;
const T={
  ledges:`(()=>{begin(N);const pl=level.pl,bad=[],noSafe=[],F=[.08,.3,.5,.7,.92];let sum=0,n=0,min=1;if(level.items)level.items=[];
    for(let i=0;i<pl.length-1;i++){const l=pl[i];
      if(l.type!=='crumble'&&!F.some(f=>{put(l,f,1);for(let k=0;k<800&&p.inv<=0;k++)step(DT);return p.inv<=0}))noSafe.push(-l.y/10+'m');
      let good=0;for(let a=0;a<20;a++){let win=false;for(const f of F){for(const q of[pl[i+1],pl[i+2]]){if(!q||l.y-q.y>42||win)continue;put(l,f,1+a*.43);if(l.type==='floor')p.x=clamp(q.x+q.w*f,L0+8,R0-8);press('j');
        for(let k=0;k<110;k++){const d=clamp(p.x,q.x+7,q.x+q.w-7)-p.x;K.j=true;K.r=d>1.5;K.l=d<-1.5;step(DT);if(p.inv>0)break;if(p.boost&&p.vy<-370){win=true;break}if(p.on&&p.on!==l){win=p.on.y<l.y;break}if(p.y>l.y+20)break}}if(win)break}if(win)good++}
      n++;sum+=good/20;min=Math.min(min,good/20);if(good<13)bad.push(-l.y/10+'m '+l.type+' '+good*5+'%')}
    let shells='';if(level.shells){begin(N);shells=level.shells.map(s=>{const l=pl.find(q=>q.y===s.y+s.up);let ok=false;for(const f of[.1,.5,.9])for(const w of[0,14,26,40]){begin(N);const L=level.pl.find(q=>q.y===l.y&&q.x===l.x)||l;put(L,f,2);G.shells=new Set();for(let k=0;k<w+100;k++){K.r=s.x>p.x+1;K.l=s.x<p.x-1;if(k===w)press('j');step(DT);if(G.shells.size)ok=true}}return ok?'ok':'UNREACHABLE at '+-s.y/10+'m'}).join(',')}
    begin(N);return JSON.stringify({ledges:n,avg:+(sum/n).toFixed(3),min,bad,noSafe,shells,gulls:level.gulls.length,urchins:level.urch.length,cogs:level.drops.length,items:level.items?.length,pearls:level.pearls.length})})()`,
  climb:`(()=>{const run=(delay,phase)=>{begin(N);G.t=phase;let T=0,tries=1;const at={},H0=hurt;
      hurt=(kx,why)=>{if(p.inv<=0&&!p.dead&&G.mode==='play'&&!p.bub){const k=why+' '+Math.round(-p.y/10)+'m';at[k]=(at[k]||0)+1}return H0(kx,why)};
      let fly=pilot(delay);
      while(T<900&&G.mode!=='won'){
        if(G.mode==='dead'){tries++;place(G.cp);ui('play');fly=pilot(delay)}
        fly();step(DT);T+=DT}
      hurt=H0;return[delay+'s',G.mode,Math.round(T)+'s','tries '+tries,'score '+(G.score||0),'pearls '+G.got.size,'shells '+(G.shells?.size||0),JSON.stringify(at)].join(' | ')};
    return[.3,.7,1.1].flatMap(d=>[0,1.9].map(s=>run(d,s))).join('\\n')})()`,
};
const ask=process.argv.slice(2).map(Number).filter(Boolean);
if(process.env.ONE){
  const N=ask[0],go=k=>load()(T[k].replace(/\bN\b/g,N)),l=JSON.parse(go('ledges')),c=go('climb').split('\n'),bad=[...l.bad.filter(q=>parseInt(q.split(' ').pop())<50),...l.noSafe.map(q=>'no safe place at '+q),...l.shells.split(',').filter(q=>q!=='ok'),...c.slice(0,4).filter(q=>!q.includes('| won |'))];
  console.log((bad.length?'  BAD  ':'  ok   ')+`tower ${N}: ${l.ledges} ledges, hardest ${Math.round(l.min*100)}%, average ${Math.round(l.avg*100)}%, lives `+c.map(q=>/tries (\d+)/.exec(q)[1]).join(' ')+', seconds '+c.map(q=>/(\d+)s \|/.exec(q.slice(5))[1]).join(' ')+(bad.length?'\n         '+bad.join('\n         '):''));process.exitCode=bad.length?1:0;
}else{
  const layouts=load()('LAYOUTS'),list=ask.length?ask:Array.from({length:layouts},(_,i)=>i+1);let bad=0,n=list.length;
  const work=async()=>{while(list.length){const k=list.shift();await new Promise(r=>spawn(process.execPath,[fileURLToPath(import.meta.url),k],{stdio:'inherit',env:{...process.env,ONE:1}}).on('exit',c=>{if(c)bad++;r()}))}};
  await Promise.all(Array.from({length:Math.max(2,Math.min(6,cpus().length-2))},work));console.log(bad?`${bad} of ${n} towers WRONG`:`all ${n} towers fine`);process.exitCode=bad?1:0;
}
