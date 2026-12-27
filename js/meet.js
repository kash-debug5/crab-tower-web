/* ---------- games with a code ---------- */
// Whoever opens a game gets a code of six digits, and whoever types it in is connected to that device, wherever it is. Two devices
// that have never met need somebody to introduce them: the free server of PeerJS passes on their first few messages
// (github.com/peers/peerjs-server), and one of Cloudflare tells each of them how it can be reached from outside. From then on they
// talk directly to each other, encrypted, and nobody in between takes part. What happens here is told to party() in race.js.
// at: the server. Anybody can run their own (npx peer --port 9000) and write its address here. room: all our names there start with
// this, so we never run into another program. reach: who tells a device its address.
const MEET={at:window.crabMeet||'wss://0.peerjs.com/peerjs?key=peerjs&version=1.5.4',room:'q7x2m',reach:['stun:stun.cloudflare.com:3478']};
const meet=(()=>{
  const able=!!(window.RTCPeerConnection&&window.WebSocket&&window.crypto?.getRandomValues);
  const dice=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>(b%36).toString(36)).join('');
  const links=new Map();let last=0;                                // the devices on the line, by number
  let job=null,line=null,clock=0,beat=0,watch=0;                   // job: the game we opened or knock at. line: the server, for as long as we need it

  /* the server that introduces */
  const write=m=>{if(line?.readyState===1)line.send(JSON.stringify(m))};
  const fresh=o=>{if(o.host)o.code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);return Object.assign(o,{me:o.host?`${MEET.room}-${o.code}`:dice(16),key:dice(16)})};
  function hang(){clearTimeout(clock);clearInterval(beat);const ws=line;line=null;if(ws){ws.onmessage=ws.onclose=ws.onerror=null;ws.close()}}
  function ring(){
    hang();let ws=null;
    const miss=()=>{if(line!==ws||!job)return;hang();clock=setTimeout(ring,Math.min(8000,500*2**job.misses++));party({k:'line',misses:job.misses})};      // once more, after a pause that gets longer every time
    try{ws=line=new WebSocket(`${MEET.at}&id=${job.me}&token=${job.key}`)}catch(e){return miss()}
    ws.onclose=ws.onerror=miss;ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}if(m)hear(m)};clock=setTimeout(miss,9000);
  }
  function hear({type,src,payload:q}){
    if(type==='OPEN'){
      clearTimeout(clock);job.misses=0;clearInterval(beat);beat=setInterval(()=>write({type:'HEARTBEAT'}),5000);
      party({k:'line',misses:0});job.host?party({k:'code',code:job.code,key:job.key}):knock();
    }
    else if(type==='ID-TAKEN'||type==='ID-TAKEOVER'){fresh(job);ring()}                         // somebody else has this code, so we get another
    else if(type==='OFFER'){if(job.host&&q?.sdp)greet(String(src),q)}
    else if(type==='EXPIRE'){                                                               // there is no game with this code, or it is away for a moment
      if(job.host||[...links.values()].some(o=>o.met))return;clearTimeout(clock);clock=setTimeout(knock,2000);party({k:'nobody'});
    }
    else if(type==='ANSWER'||type==='CANDIDATE'){
      const o=[...links.values()].find(o=>o.peer===src&&o.tie===q?.connectionId);if(!o)return;
      if(type==='CANDIDATE')o.met?way(o,q.candidate):o.early.push(q.candidate);
      else if(!job.host&&!o.up){clearTimeout(clock);clock=setTimeout(()=>broke(o),15000);accept(o,q.sdp).catch(()=>broke(o))}
    }
  }
  const way=(o,c)=>o.pc.addIceCandidate(c).catch(()=>{});                                     // one more address where the other device may be found
  const accept=async(o,sdp)=>{await o.pc.setRemoteDescription(sdp);o.met=true;for(const c of o.early.splice(0))way(o,c)};
  const plain=pc=>({type:pc.localDescription.type,sdp:pc.localDescription.sdp});
  // a guest: asks for the game with this code, again and again
  async function knock(){
    clearTimeout(clock);if(!job||job.host||line?.readyState!==1)return;for(const o of[...links.values()])bury(o);
    clock=setTimeout(knock,7000);let o;
    try{
      o=connect(`${MEET.room}-${job.code}`,'dc_'+dice(11));await o.pc.setLocalDescription(await o.pc.createOffer());
      write({type:'OFFER',dst:o.peer,payload:{sdp:plain(o.pc),type:'data',connectionId:o.tie,label:o.tie,reliable:false,serialization:'binary'}});
    }catch(e){if(o)bury(o)}
  }
  // the host: somebody knocks
  async function greet(peer,q){
    for(const o of[...links.values()])if(o.peer===peer)o.up?broke(o):bury(o);                   // he asks again, so his first try went wrong
    if(links.size>7)return;let o;
    try{
      o=connect(peer,String(q.connectionId));await accept(o,q.sdp);await o.pc.setLocalDescription(await o.pc.createAnswer());
      write({type:'ANSWER',dst:peer,payload:{sdp:plain(o.pc),type:'data',connectionId:o.tie}});
    }catch(e){if(o)bury(o)}
  }

  /* from device to device */
  function connect(peer,tie){
    const pc=new RTCPeerConnection({iceServers:[{urls:MEET.reach}]}),o={id:++last,peer,tie,pc,up:false,met:false,early:[],quiet:0,many:0};
    o.sure=pc.createDataChannel('sure',{negotiated:true,id:1});                                 // everything arrives, and in order
    o.fast=pc.createDataChannel('fast',{negotiated:true,id:2,ordered:false,maxRetransmits:0});  // for where everybody is, 20 times a second: what gets lost is old news anyway
    pc.onicecandidate=e=>{if(e.candidate)write({type:'CANDIDATE',dst:peer,payload:{candidate:e.candidate,type:'data',connectionId:tie}})};
    pc.oniceconnectionstatechange=()=>{if(pc.iceConnectionState==='failed')broke(o)};
    o.sure.onopen=()=>{o.up=true;o.quiet=0;if(!job?.host)hang();party({k:'up',id:o.id})};         // a guest needs the server no longer, the host waits for more friends
    o.sure.onclose=()=>broke(o);o.sure.onmessage=o.fast.onmessage=e=>heard(o,e.data);
    links.set(o.id,o);watch=watch||setInterval(check,2000);return o;
  }
  function heard(o,text){
    if(typeof text!=='string'||text.length>4000||++o.many>400)return broke(o);                  // no friend talks that much
    o.quiet=0;let m;try{m=JSON.parse(text)}catch(e){return}if(Array.isArray(m)&&m.length)party({k:'got',id:o.id,m});
  }
  function send(o,text,quick){
    const by=quick&&o.fast.readyState==='open'?o.fast:o.sure;if(by.readyState!=='open'||quick&&by.bufferedAmount>3000)return;
    try{by.send(text)}catch(e){}
  }
  // Every two seconds each side gives a sign of life. Nothing for twelve seconds means that the other device is gone.
  function check(){
    for(const o of[...links.values()]){o.many=0;if(++o.quiet>(o.up?6:12))broke(o);else if(o.up)send(o,'[]')}
    if(!links.size){clearInterval(watch);watch=0}
  }
  // A connection ended, or never came about. When both devices know of each other and still find no way, twice is enough.
  function broke(o){
    if(!links.has(o.id))return;bury(o);if(o.up)return party({k:'down',id:o.id});
    if(job&&!job.host)o.met&&++job.blocked>1?party({k:'blocked'}):knock();
  }
  function bury(o){
    links.delete(o.id);o.sure.onopen=o.sure.onclose=o.sure.onmessage=o.fast.onmessage=o.pc.onicecandidate=o.pc.oniceconnectionstatechange=null;
    setTimeout(()=>o.pc.close(),500);                                                            // his last words still have to get through
  }
  function start(what){job=null;hang();for(const o of[...links.values()])bury(o);if(what&&able){job={misses:0,blocked:0,...what};if(!job.me)fresh(job);ring()}}

  // A phone that slept or showed another app has lost the line and does not know it. Whoever is still waiting calls again at once.
  const stir=()=>{if(job&&(job.host||![...links.values()].some(o=>o.up)))ring()};let left=0;
  addEventListener('online',stir);document.addEventListener('visibilitychange',()=>{if(document.hidden)left=Date.now();else if(Date.now()-left>5000)stir()});
  return{able,dice,open:old=>start({host:true,...old&&{code:old.code,key:old.key,me:`${MEET.room}-${old.code}`}}),join:code=>start({host:false,code}),close:()=>start(null),
    all(m){const text=JSON.stringify(m),quick=m[0]==='s'||m[0]==='w';for(const o of links.values())if(o.up)send(o,text,quick)},
    to(id,m){const o=links.get(id);if(o?.up)send(o,JSON.stringify(m))},drop(id){const o=links.get(id);if(o)bury(o)}};
})();
