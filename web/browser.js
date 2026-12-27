/* ---------- the browser as the game's home ---------- */
// On iPhone and iPad an app surrounds the game: it shows the loading screen, plays the crab's recordings and moves the little motor
// in the phone. Here the browser does all that. This file comes first and answers the messages the game sends to its app, so the
// game itself is the same in both.
const web=(()=>{
  const at=id=>document.getElementById(id),still=matchMedia('(prefers-reduced-motion:reduce)').matches,fingers=matchMedia('(pointer:coarse)').matches,local=location.protocol==='file:',trial=/[?&]offline\b/.test(location.search);
  const me={begun:false,offer:null,installed:()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true};

  /* ---------- the voice ---------- */
  // Every line has its recording in the folder "voice", named after the text it holds (64-bit FNV-1a, the same way the app does it).
  const letters=new TextEncoder(),nameOf=line=>{let h=0xcbf29ce484222325n;for(const b of letters.encode(line))h=(h^BigInt(b))*0x100000001b3n&0xffffffffffffffffn;return h.toString(16).padStart(16,'0')};
  const clips=new Map();                                                    // recordings on their way or already here, by name
  function get(line,later){
    const name=nameOf(line);let c=clips.get(name);if(c)return c;
    c=fetch(`voice/${name}.m4a`,later?{priority:'low'}:{}).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()});c.catch(()=>clips.delete(name));
    clips.set(name,c);if(clips.size>150)clips.delete(clips.keys().next().value);return c;
  }
  let turn=0,stop=()=>{},later;
  // Says one or more lines, one per row, and cuts off whatever he was saying. An empty text just stops him.
  async function say(text){
    const mine=++turn,lines=text.split('\n').filter(Boolean);stop();stop=()=>{};if(!lines.length)return;
    for(const line of lines){
      const sound=await Promise.race([load(line).catch(()=>null),new Promise(r=>setTimeout(r,3500))]);if(mine!==turn)return;
      const said=sound&&await play(sound);if(mine!==turn)return;if(!said)return speechless(line);
    }
    spoken();setTimeout(stock,400);
  }
  // No recording, because there is no internet or the browser cannot play it: for a while the game goes on as it does without a
  // voice, with a blip for every other letter.
  function speechless(line){
    delete app.say;clearTimeout(later);later=setTimeout(()=>{app.say=voice},20000);
    duck(false);if(talk.on)talk.len=Math.max(talk.t+1.2,talk.t+1.5+(line.length-talk.t*34)*.062);
  }
  // Opened straight from the disk, a page may not read files, but it may still play them.
  const player=local&&new Audio();
  const load=async line=>local?`voice/${nameOf(line)}.m4a`:ac.decodeAudioData((await get(line)).slice(0));
  const play=sound=>new Promise(done=>{                                      // tells whether it could be heard
    const yes=()=>done(true),no=()=>done(false);
    if(local){player.src=sound;player.onended=yes;player.onerror=no;stop=()=>player.pause();player.play().catch(no);return}
    const s=ac.createBufferSource();s.buffer=sound;s.connect(ac.destination);s.onended=yes;stop=()=>{s.onended=null;try{s.stop()}catch(e){}};
    if(ac.state==='running')s.start();else Promise.race([ac.resume(),new Promise(r=>setTimeout(r,400))]).then(()=>ac.state==='running'?s.start():no(),no);
  });
  // He takes his lines from shuffled piles, so the next line of every pile is known. It is fetched while nothing else needs the
  // connection, and he never has to wait for his voice.
  const SOON=['riddle','laugh','start','joke','confess','die','boiled','banter'],
    NEVER=['join','welcome','alone','joined','ready','taunt','pass','passed','hop','step','sunk','back','first','last'];      // about friends and world rankings, which need the app
  let busy=false;
  async function stock(){
    if(busy||local||!ready||save.mute||!save.voice||navigator.connection?.saveData)return;busy=true;
    try{for(const k of new Set([...SOON,...Object.keys(LINES)]))if(!NEVER.includes(k))for(const grown of grownUp()?[true,false]:[false]){
      const pile=LINES[k][grown?1:0],key=k+(grown?'!':'');if(!pile?.length)continue;
      if(!decks[key]?.length)decks[key]=pile.map((_,i)=>[Math.random(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
      for(const line of pile[decks[key][decks[key].length-1]].replaceAll('{soup}',SOUPS[(G.n-1)%5].name.toLowerCase()).split('|'))await get(line,true).catch(()=>{});
    }}finally{busy=false}
  }

  // An installed game gets all of his lines, about 15 MB, so he also talks without internet. It happens between climbs, never on a
  // mobile connection, and the lines for adults only come along if they are switched on.
  const nap=ms=>new Promise(r=>setTimeout(r,ms));
  async function hoard(){
    const net=navigator.connection;if(!(trial||me.installed())||!navigator.serviceWorker?.controller||net?.saveData||net?.type==='cellular'||save.mute||!save.voice)return;
    const lines=Object.keys(LINES).filter(k=>!NEVER.includes(k)).flatMap(k=>grownUp()?LINES[k].flat():LINES[k][0]).flatMap(l=>l.includes('{soup}')?SOUPS.map(q=>l.replaceAll('{soup}',q.name.toLowerCase())):[l]).flatMap(l=>l.split('|'));
    const box=(await caches.keys()).find(n=>n.startsWith('crabtower-voice-')),had=new Set(box?(await(await caches.open(box)).keys()).map(q=>q.url):[]);
    for(const l of lines){
      const u=new URL(`voice/${nameOf(l)}.m4a`,location).href;if(had.has(u))continue;
      while(G.mode==='play'||document.hidden)await nap(2000);
      const r=await fetch(u,{priority:'low'}).catch(()=>null);if(!r)return;await r.blob();await nap(30);
    }
  }

  /* ---------- the bridge ---------- */
  let ready=false;const voice={postMessage:say},app={say:voice,ready:{postMessage(){ready=true;stock()}}};
  if(fingers&&navigator.vibrate)app.haptic={postMessage:k=>{if(me.begun)navigator.vibrate({light:8,medium:15,heavy:28}[k]||[12,50,22])}};
  window.crabBridge=app;

  /* ---------- the loading screen ---------- */
  // The same picture as in the app, 4 points to a pixel and measured from the middle: torches, dust, and a crab who runs along a bar
  // that fills with soup. Browsers stay silent until somebody presses something, so it ends with a button.
  const box=at('load'),cv=at('lc'),x=cv.getContext('2d'),scene=new Image();scene.src=cv.dataset.scene;
  const INK='#2a1424',GOLD='#ffe07a',FLAME='#f7a325',SOUP='#ec8a32',BROTH='#d96c2a',FOAM='#ffe3a0',GLASS='#46324a',SHELL={R:'#e8402f',D:'#a9202d',L:'#ff8a5c',W:'#fff',K:INK};
  const CRAB=['R.R.......R.R','RRR.W...W.RRR','.R..K...K..R.','.D.LLLLLLL.D.','..LRRRRRRRD..','..RRKRRRKRD..','...DRKKKRD...'],LEGS=['..D.D...D.D..','.D..D...D..D.'];
  const TIPS=['Bop a gull for 200 points','Lean on a wall to grip it','Three stomps beat the chef','Golden shells hide off the path','Keep landing to build a streak','Hold jump to go higher'];
  let X=0,Y=0,mid=0,full=0,open=false,gone=false;const born=performance.now();at('tip').textContent=TIPS[Math.floor(Math.random()*TIPS.length)];
  const rect=(a,b,w,h,c,o=1)=>{x.globalAlpha=o;x.fillStyle=c;x.fillRect(X+Math.round(a),Y+Math.round(b),Math.round(w),Math.round(h))};
  const crab=(a,b,step,up)=>{for(const[dx,dy,ink]of[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[0,0,0]])[...CRAB,LEGS[step]].forEach((row,j)=>[...row].forEach((k,i)=>{if(k!=='.')rect(a+i+dx,b+j+dy-(up&&j<3&&(i<3||i>9)?1:0),1,1,ink?INK:SHELL[k])}))};
  function fit(){
    const w=innerWidth,h=innerHeight;mid=Math.min(h/2,Math.max(h-236,130));X=Math.ceil(w/8);Y=Math.ceil(Math.max(mid,h-mid)/4);
    cv.width=X*2;cv.height=Y*2;cv.style.cssText=`width:${X*8}px;height:${Y*8}px;left:${w/2-X*4}px;top:${mid-Y*4}px`;box.style.setProperty('--mid',mid+'px');box.classList.toggle('low',h-mid<262);
  }
  function backdrop(){
    x.globalAlpha=1;x.imageSmoothingEnabled=false;if(!scene.naturalWidth){x.clearRect(0,0,cv.width,cv.height);return}
    x.drawImage(scene,X-172,Y-172);
    for(let i=0;X-172-i*112>0;i++)for(const side of[-1,1]){                 // on a wide window sky and sea go on, mirrored at every seam
      x.save();const from=side<0?0:344-112,to=side<0?X-172-(i+1)*112:X+172+i*112;if(i%2){x.drawImage(scene,from,0,112,344,to,Y-172,112,344)}else{x.translate(to+112,0);x.scale(-1,1);x.drawImage(scene,from,0,112,344,0,Y-172,112,344)}x.restore();
    }
    if(Y>172){x.drawImage(cv,0,Y-172,X*2,1,0,0,X*2,Y-172);x.drawImage(cv,0,Y+171,X*2,1,0,Y+172,X*2,Y-172)}
  }
  function paint(time){
    backdrop();
    for(let i=0;i<34;i++){const up=(time*(3+i%5)+i*37)%200;rect(i*23.7%76-38+Math.sin(time*.7+i)*2,100-up,1,1,FOAM,.2+.25*Math.abs(Math.sin(time+i)))}
    for(const a of[-36,34]){
      const f=Math.abs(Math.floor(time*9+a)%3);for(let i=0;i<3;i++){const s=22-i*6+f;rect(a+1-s/2,39-s/2,s,s,GOLD,.06)}
      rect(a-1,37-f,4,5+f,FLAME);rect(a,35-f,2,5+f,GOLD);rect(a+(f===1?1:0),33-f,1,2,GOLD);
    }
    if(open)return crab(-6,33-(Math.sin(time*5)>.6?1:0),0,Math.sin(time*5)>.6);          // he waits on the button
    const wide=Math.round(54*full);rect(-29,42,58,8,INK);rect(-28,41,56,10,INK);rect(-27,43,54,6,GLASS);
    for(let i=0;i<wide;i++){const top=Math.sin(i*.45+time*5)>.35?44:43;rect(i-27,top,1,49-top,SOUP);rect(i-27,top,1,1,FOAM);rect(i-27,47,1,2,BROTH)}
    for(let i=0;i<6;i++){const a=Math.round(i*9.3+3),up=(time*.9+i*.37)%1;if(a<wide-1)rect(a-27,48-up*4,1,1,FOAM)}
    const step=Math.floor(time*10)%2;crab(wide-34,33-step,step);
  }
  const parts=+box.dataset.parts;                                           // how many style sheets and scripts make up the game
  let was=0;
  function tick(now){
    if(gone||box.className==='lost')return;requestAnimationFrame(tick);if(now-was<60)return;was=now;const time=Math.max(0,now-born)/1000;
    if(typeof arrived!=='undefined'&&arrived)return lift();                 // the game found its own way in
    if(!open){
      const here=performance.getEntriesByType('resource').filter(q=>/\.(js|css)(\?|$)/.test(q.name)).length/parts,goal=ready?1:.9*Math.max(Math.min(1,here)*.8,1-Math.exp(-time/4));
      full=Math.min(goal,full+Math.max(.015,(goal-full)*.25));box.setAttribute('aria-valuenow',Math.round(full*100));
      if(ready&&full>=1){
        if(save.mute){lift();return enter(mid)}                               // nothing to wake up, so nothing to press
        open=true;box.classList.add('set');for(const a of['role','aria-label','aria-valuenow'])box.removeAttribute(a);at('begin').hidden=false;if(!fingers)at('tip').textContent='or press any key';
      }
      else if(time>25&&!ready)at('tip').textContent='Still loading. Try reloading the page.';
    }else if([...navigator.getGamepads?.()||[]].some(p=>p?.buttons.some(b=>b.pressed)))return begin();
    paint(still?0:time);
  }
  function lift(){gone=true;box.classList.add('off');setTimeout(()=>box.remove(),450)}
  // The first press wakes up the sound, and the effects are put on tape once the logo is in its place. The press must not reach a button of the title as well.
  function rouse(){if(!me.begun){me.begun=true;setTimeout(studio,1100)}audio()}
  function begin(e){
    if(!open||gone)return;e?.preventDefault();e?.stopImmediatePropagation();
    if(local)player.play().catch(()=>{});rouse();lift();enter(mid);
  }
  box.addEventListener('click',begin);
  addEventListener('keydown',e=>{if(gone||e.ctrlKey||e.metaKey||e.altKey||/^(Tab|Escape|F\d+|(Shift|Control|Alt|Meta|OS).*|CapsLock)$/.test(e.code))return;if(!e.repeat)begin(e)},true);
  addEventListener('resize',()=>{if(!gone){fit();paint(0)}});fit();requestAnimationFrame(tick);

  /* ---------- keys ---------- */
  // Remote controls of television sets and some keyboards only say what is printed on the key, and the game asks where it is.
  const CODES={Enter:'Enter',Escape:'Escape',Tab:'Tab',' ':'Space',ArrowLeft:'ArrowLeft',ArrowRight:'ArrowRight',ArrowUp:'ArrowUp',ArrowDown:'ArrowDown',a:'KeyA',d:'KeyD',w:'KeyW',s:'KeyS',p:'KeyP',m:'KeyM',f:'KeyF'};
  for(const t of['keydown','keyup'])addEventListener(t,e=>{
    const code=!e.code&&CODES[e.key?.length===1?e.key.toLowerCase():e.key];if(!code)return;
    e.preventDefault();e.stopImmediatePropagation();dispatchEvent(new KeyboardEvent(t,{code,key:e.key,shiftKey:e.shiftKey,repeat:e.repeat,cancelable:true}));
  },true);

  /* ---------- in and out of sight ---------- */
  // Phones and other tabs may take the sound away at any time. The next press brings it back.
  const wake=()=>{if(!gone)return;if(!me.begun)rouse();else if(ac&&!save.mute&&ac.state!=='running')ac.resume().catch(()=>{})};
  for(const t of['pointerup','touchend','keydown'])addEventListener(t,wake,true);
  document.addEventListener('visibilitychange',()=>{if(!gone)return;if(document.hidden){hush();ac?.suspend().catch(()=>{})}else if(ac)wake()});
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();me.offer=e;if(typeof view!=='undefined'&&view==='set')settings()});
  addEventListener('appinstalled',()=>{me.offer=null});
  // Once the game is here it also starts without internet (see sw.js). While working on the game on this computer that would only be in the way.
  if('serviceWorker'in navigator&&(location.protocol==='https:'||trial))addEventListener('load',()=>setTimeout(()=>{
    const crew=navigator.serviceWorker;if(crew.controller)setTimeout(hoard,8000);
    else crew.addEventListener('controllerchange',()=>{for(const n of clips.keys())fetch(`voice/${n}.m4a`,{priority:'low'}).catch(()=>{});setTimeout(hoard,8000)},{once:true});       // what is here already is kept as well
    crew.register('sw.js').catch(()=>{});
  },1500));
  return me;
})();
