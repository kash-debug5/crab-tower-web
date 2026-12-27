/* ---------- sound ---------- */
let ac,out,nextT=0,beat=0;
// In a browser there is no sound before the first press, so there is nothing to build until then (see web/browser.js in the web version).
function audio(){
  if(!ac){if(typeof web!=='undefined'&&!web.begun)return;try{if(navigator.audioSession)navigator.audioSession.type='ambient';ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.connect(ac.destination);hiss();tuneUp()}catch(e){return}}
  if(save.mute)ac.suspend?.().catch(()=>{});else if(ac.state!=='running')ac.resume().catch(()=>{});      // a muted game does no sound work at all
  out.gain.value=save.mute?0:1;
}
// the music steps back while the crab is speaking
function duck(on){if(!ac||save.mute)return;out.gain.setTargetAtTime?.(on?.4:1,ac.currentTime,on?.04:.25)}
// Who gets the next note: nobody, the loudspeaker, or the tape machine below. `till` remembers when a sound is over.
let desk=null,dry=false,till=0;
const ears=end=>{till=Math.max(till,end);return dry?null:desk||(ac&&!save.mute?ac:null)},into=c=>c===ac?out:c.destination;
function tone(f0,f1,d,type='square',v=.05,at=0){
  const c=ears(at+d);if(!c)return;const t=c.currentTime+at,o=c.createOscillator(),a=c.createGain();
  o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+d);
  a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(a).connect(into(c));o.start(t);o.stop(t+d+.02);
}
let nbuf;
function hiss(){nbuf=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate);const a=nbuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
// The band: four voices made once and retuned for every note, and three ready-made drums.
// Nothing is built while you play, so the music costs next to nothing.
let band=null;
function tuneUp(){
  const n=ac.sampleRate,voice=()=>{const o=ac.createOscillator(),a=ac.createGain();a.gain.value=0;o.connect(a).connect(out);o.start();return{o,a:a.gain,w:'sine'}},
    drum=(d,f)=>{const b=ac.createBuffer(1,Math.ceil(n*d),n),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=f(i/n);return b};
  // An inaudible hum fills the silence between notes. Without it iOS signs the game in and out as "playing audio" at every note.
  const hum=ac.createConstantSource?.();if(hum){hum.offset.value=1e-5;hum.connect(ac.destination);hum.start()}
  let was=0,low=0,ph=0;
  band={lead:voice(),high:voice(),bass:voice(),arp:voice(),
    hat:drum(.03,t=>{const r=Math.random()*2-1,q=r-was;was=r;return q*.012*Math.exp(-t*107)}),
    kick:drum(.12,t=>{ph+=6.283*150*.3**(t/.12)/n;return Math.sin(ph)*.13*Math.exp(-t*42)}),
    snare:drum(.09,t=>{low+=(Math.random()*2-1-low)*.3;return low*.04*Math.exp(-t*42)})};
}
function pluck(v,f,d,w,vol,t){
  if(v.w!==w)v.o.type=v.w=w;
  v.o.frequency.setValueAtTime(f,t);v.a.setValueAtTime(vol,t);v.a.exponentialRampToValueAtTime(.0008,t+d);v.a.setValueAtTime(0,t+d);
}
function strike(b,t){const s=ac.createBufferSource();s.buffer=b;s.connect(out);s.start(t)}
function noise(d,v=.05,f=1200,at=0,type='lowpass'){
  const c=ears(at+d);if(!c||!nbuf)return;
  const s=c.createBufferSource(),q=c.createBiquadFilter(),a=c.createGain(),t=c.currentTime+at;s.buffer=nbuf;q.type=type;q.frequency.value=f;
  a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(q).connect(a).connect(into(c));s.start(t);s.stop(t+d);
}
// One voice that slides through a list of [seconds, hertz], for whistles, horns and springs.
function slide(path,type,v,at=0){
  const end=path.at(-1)[0],c=ears(at+end);if(!c)return;const t=c.currentTime+at,o=c.createOscillator(),a=c.createGain();o.type=type;
  path.forEach(([s,f],i)=>i?o.frequency.exponentialRampToValueAtTime(f,t+s):o.frequency.setValueAtTime(f,t+s));
  a.gain.setValueAtTime(.0008,t);a.gain.exponentialRampToValueAtTime(v,t+.03);a.gain.setValueAtTime(v,t+end-.07);a.gain.exponentialRampToValueAtTime(.0008,t+end);
  o.connect(a).connect(into(c));o.start(t);o.stop(t+end+.02);
}
const sfx={
  // the comedy band: ba-dum-tss, a clown horn, a cheeky whistle, a spring, a sad trombone, a drum roll for the riddles, and crickets
  badum:()=>{tone(200,125,.12,'triangle',.2);noise(.05,.06,1100);tone(150,85,.15,'triangle',.22,.14);noise(.05,.06,800,.14);tone(230,150,.08,'triangle',.12,.36);noise(.5,.09,6200,.36,'highpass')},
  honk:()=>[[330,.15,0],[262,.24,.2]].forEach(([f,d,at])=>{slide([[0,f*.9],[.04,f],[d,f*.94]],'sawtooth',.085,at);slide([[0,f*1.8],[.04,f*2],[d,f*1.9]],'square',.028,at)}),
  wolf:()=>{slide([[0,820],[.26,1950]],'sine',.1);slide([[0,820],[.2,1650],[.52,640]],'sine',.1,.38)},
  boing:()=>slide([[0,150],[.05,460],[.11,190],[.17,400],[.23,205],[.3,350],[.38,220],[.5,280]],'triangle',.13),
  wah:()=>[[311,304,.2,0],[294,287,.2,.24],[277,215,.55,.48]].forEach(([a,b,d,at])=>{slide([[0,a*.93],[.05,a],[d,b]],'sawtooth',.05,at);slide([[0,a/2],[d,b/2]],'triangle',.1,at)}),
  roll:()=>{for(let i=0;i<14;i++)noise(.055,.018+i*.004,1900,i*.066,'bandpass');tone(190,90,.13,'triangle',.16,.95);noise(.45,.07,6000,.95,'highpass')},
  crickets:()=>{for(let g=0;g<3;g++)for(let i=0;i<4;i++)tone(4350,4200,.032,'sine',.085,g*.52+i*.05)},
  jump:()=>tone(260,560,.13,'square',.045),wall:()=>tone(330,740,.13,'square',.045),land:()=>noise(.06,.05,700),
  pearl:()=>{tone(988,988,.07,'square',.04);tone(1319,1319,.16,'square',.04,.07)},heart:()=>[523,659,784].forEach((f,i)=>tone(f,f,.12,'square',.045,i*.07)),
  hurt:()=>{tone(420,90,.3,'sawtooth',.06);noise(.2,.06)},spring:()=>tone(180,900,.26,'triangle',.12),stomp:()=>{tone(700,200,.12,'square',.05);noise(.08,.06,2500)},
  crack:()=>noise(.18,.07,900),flag:()=>[392,523,659,784].forEach((f,i)=>tone(f,f,.16,'square',.05,i*.09)),
  shell:()=>[784,988,1175,1568].forEach((f,i)=>tone(f,f,.13,'square',.045,i*.06)),power:()=>tone(300,1200,.35,'triangle',.11),
  streak:m=>[1,1.5].forEach((k,i)=>tone(330*k*(1+m*.12),330*k*(1+m*.12),.1,'square',.04,i*.07)),bub:()=>{tone(900,300,.15,'triangle',.1);noise(.1,.05,3000)},
  chef:()=>{noise(.2,.1,500);tone(140,70,.25,'sawtooth',.07)},
  rave:()=>{[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,f*1.02,.18,'sawtooth',.035,i*.055));noise(.5,.05,5000,0,'highpass')},goal:()=>[784,1047,1319,1568].forEach((f,i)=>tone(f,f,.14,'triangle',.1,i*.08)),
  buy:()=>{[1319,1568,2093].forEach((f,i)=>tone(f,f,.12,'square',.035,i*.06));noise(.05,.04,6000,0,'highpass')},no:()=>tone(200,150,.14,'square',.04),tap:()=>tone(660,700,.05,'square',.03),
  laugh:()=>[620,590,550,520,480,450].forEach((f,i)=>tone(f,f*.72,.1,'square',.03,i*.17)),
  blip:()=>{const f=430+Math.random()*260;tone(f,f*1.15,.045,'square',.018)},
  // the last act: a thump, a sad trombone that gives up on its last note, a splash, and a ghost whistling away
  die:()=>{noise(.18,.14,2600);tone(220,38,.34,'sawtooth',.1);tone(1200,200,.2,'square',.03);
    [[233,226,.24,.4],[220,213,.24,.68],[208,201,.24,.96],[196,148,.85,1.24]].forEach(([a,b,d,at])=>{tone(a,b,d,'sawtooth',.045,at);tone(a/2,b/2,d,'triangle',.1,at)});
    for(let i=0;i<5;i++)tone(196-i*8,186-i*8,.1,'square',.012,1.4+i*.13);[784,988,1175,1568,1976].forEach((f,i)=>tone(f,f*1.03,.3,'sine',.03,2.1+i*.13))},
  plop:()=>{noise(.35,.1,900);tone(420,90,.22,'sine',.14);tone(160,420,.12,'sine',.07,.16);tone(200,520,.1,'sine',.05,.3)},
  warn:()=>[880,880].forEach((f,i)=>tone(f,f,.08,'square',.04,i*.16)),fling:()=>{noise(.3,.05,1500);tone(500,220,.25,'triangle',.07)},
  boil:()=>{noise(.45,.12,1800);tone(300,60,.5,'sawtooth',.06)},win:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,f,.24,'square',.055,i*.13))
};
// While the game loads, every effect is played once onto tape. Setting one off later is a single "play", however many notes it
// has, so not even the drum roll can make the climb stutter. Until its tape is ready, an effect is played live.
const tapes={},TAKES={streak:[1,2,3,4,5],blip:[1,1,1,1,1,1]};
for(const k in sfx){const live=sfx[k];sfx[k]=n=>{const r=tapes[k];if(!r)return live(n);if(ac&&!save.mute)strike(r[k==='blip'?Math.random()*r.length|0:clamp((n|0)-1,0,r.length-1)],ac.currentTime)};sfx[k].live=live}
async function studio(){
  const Desk=window.OfflineAudioContext;if(!ac||!Desk)return;
  for(const k in sfx){
    const reel=[];
    for(const n of TAKES[k]||[1]){
      dry=true;till=0;sfx[k].live(n);dry=false;                       // a dry run tells how long it is
      try{desk=new Desk(1,Math.ceil((till+.03)*ac.sampleRate),ac.sampleRate);sfx[k].live(n);const take=desk.startRendering();desk=null;reel.push(await take)}catch(e){desk=null;return}
    }
    tapes[k]=reel;
  }
}
// Tunes are written as text, one character a step: c is the key note, letters and digits climb in semitones, a dot rests.
const note1=c=>c==='.'?null:parseInt(c,36)-12;
const TUNES={
  title:{key:392,len:.2,third:4,wave:'triangle',v:.035,lead:'c...g...j...g...l...j...g.......h...l...o...l...j...g...e.......',bass:'c...j...c...j...9...g...9...g...h...o...h...o...7...e...7...e...'},
  0:{key:523.25,len:.155,third:4,lead:'c.g.j.gl.j.ge.g.c.g.j.on.j.lj...h.l.o.lj.g.ce.g.j.jlj.ge.c.7c...',bass:'c..j..c.c..j..g.c..j..c.7..e..7.h..c..h.c..j..c.7..e..7.c..7..c.'},
  1:{key:587.33,len:.15,third:4,lead:'j..j.l.o..o.l.j.g..g.j.l..j.g.e.h..h.l.o..q.o.l.j.g.e.g.c.......',bass:'c..c..j.c..c..j.9..9..g.9..9..g.h..h..o.h..h..o.7..7..e.7.9.b...'},
  2:{key:440,len:.142,third:3,lead:'c.c.f.c.j.j.k.j.c.c.f.c.m.k.j.f.k.k.o.k.j.j.m.j.h.f.e.f.c...c.c.',bass:'c.o.c.o.c.o.c.o.8.k.8.k.8.k.8.k.5.h.5.h.5.h.5.h.7.j.7.j.7.j.7.b.'},
  3:{key:493.88,len:.15,third:3,lead:'c...f...j.h.f.e.f.......e.c.a.c.h...k...o.m.k.j.j.......h.f.e.c.',bass:'c..j..o.c..j..o.a..h..m.a..h..m.8..f..k.8..f..k.7..e..j.7..e..j.'},
  4:{key:369.99,len:.17,third:3,lead:'c.....f...i...h.f.....c.........k.....j...h...f.e.....b.........',bass:'c...j...c...i...c...j...c...7...8...f...8...f...7...e...7...b...'},
  boss:{key:329.63,len:.128,third:3,lead:'c.cdc.c.c.cdc.f.c.cdc.c.i.h.f.d.c.cdc.c.c.cdc.f.k.j.i.h.g.f.e.d.',bass:'c.c.d.c.c.c.f.e.c.c.d.c.i.h.f.d.c.c.d.c.c.c.f.e.8.8.7.7.6.6.5.5.'}
};
let song='';
// The band grows with the streak: hats at x2, a kick at x3, a snare at x4, and everything at once in a rave.
function music(){
  if(!ac||save.mute||!arrived||ac.state!=='running')return;
  const live=G.mode==='play'&&!p.dead,B=level.boss.st,key=live?B!=='sleep'&&B!=='gone'?'boss':(G.n-1)%5:G.mode==='title'?'title':'';
  if(key===''){nextT=0;return}
  if(key!==song){song=key;beat=0}
  if(nextT<ac.currentTime-.3)nextT=ac.currentTime+.05;
  const U=TUNES[key],m=live?mult():1,hot=live&&G.rave>0,len=U.len*(live?(1-zone()*.045-Math.min(G.n-1,8)*.018)*(hot?.8:1):1);
  while(nextT<ac.currentTime+.2){                                 // far enough ahead that a busy moment never breaks the rhythm
    const t=nextT,i=beat%64,a=note1(U.lead[i]),b=note1(U.bass[i]),hz=(k,oct)=>U.key*oct*2**(k/12);
    if(a!==null){pluck(band.lead,hz(a,1),Math.min(.15,len*.97),hot?'sawtooth':U.wave||'square',U.v||.013,t);if(m>4||hot)pluck(band.high,hz(a+12,1),Math.min(.1,len*.97),'square',.005,t)}
    if(b!==null)pluck(band.bass,hz(b,.25),Math.min(.2,len*1.9),'triangle',.07,t);
    if((m>1||hot)&&i%4===2)strike(band.hat,t);
    if((m>2||hot)&&i%(hot?4:8)===0)strike(band.kick,t);
    if((m>3||hot)&&i%8===4)strike(band.snare,t);
    if(m>4||hot)pluck(band.arp,hz(note1(U.bass[i-i%16])+[0,U.third,7,12][i%4],.5),Math.min(.09,len*.97),'square',.009,t);
    nextT+=len;beat++;
  }
}

