// Made by tools/build.mjs. Keeps the game in the browser, so that it starts at once and without internet.
const CORE='crabtower-core-21393a2ca5',VOICE='crabtower-voice-289ae77e2c',FILES=[
 "./",
 "font.css?v=d6c35bceeb",
 "style.css?v=e7e2632b5a",
 "web/web.css?v=2c0791a13f",
 "web/steady.js?v=d12daf93b5",
 "web/browser.js?v=6725014cd2",
 "js/core.js?v=b74f5410cf",
 "js/crab.js?v=5b6cb7dc30",
 "js/level.js?v=05d96c2739",
 "js/state.js?v=88df295c0e",
 "js/sound.js?v=534af7bca9",
 "js/play.js?v=868064de94",
 "js/draw.js?v=07b05395a4",
 "js/jokes.js?v=18b6db64ce",
 "js/talk.js?v=796c00e0c9",
 "js/rank.js?v=9f90198465",
 "js/meet.js?v=307808c95e",
 "js/race.js?v=ffa2fb86e5",
 "js/ghost.js?v=16b48979d6",
 "js/daily.js?v=fcdff5cb56",
 "js/feats.js?v=d3014a22cf",
 "js/privacy.js?v=f85698c84c",
 "js/ui.js?v=543024ad34",
 "web/site.js?v=3ad7b97942",
 "web/scene.png?v=8159c637b6",
 "logo.png?v=b7d943d1e1",
 "manifest.webmanifest",
 "icons/icon-32.png",
 "icons/icon-180.png",
 "icons/icon-192.png",
 "icons/icon-512.png"
];
addEventListener('install',e=>e.waitUntil(caches.open(CORE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'no-cache'})))).then(()=>skipWaiting())));
// Other games may live on the same address, so only this game's old files go.
addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(n=>n.startsWith('crabtower-')&&n!==CORE&&n!==VOICE).map(n=>caches.delete(n)))).then(()=>clients.claim())));
const home=new URL('./',location).href;
addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET'||!u.href.startsWith(home))return;
  if(q.mode==='navigate')e.respondWith(fresh(q));
  else if(u.pathname.endsWith('.m4a'))e.respondWith(kept(q,VOICE));                       // his lines are kept once he has said them
  else e.respondWith(kept(q,CORE));
});
// The page comes from the internet if that answers within three seconds, so an update shows at once. Otherwise it is the kept one.
async function fresh(q){
  const own=()=>caches.match(home,{cacheName:CORE});
  try{const r=await Promise.race([fetch(q.url,{cache:'no-cache'}),new Promise((_,no)=>setTimeout(no,3000))]);return r.ok?r.redirected?Response.redirect(r.url):r:await own()||r}catch(e){return await own()||fetch(q)}
}
async function kept(q,name){
  const c=await caches.open(name),had=await c.match(q);if(had)return had;
  const r=await fetch(q);if(r.status===200)c.put(q,r.clone()).catch(()=>{});return r;
}
