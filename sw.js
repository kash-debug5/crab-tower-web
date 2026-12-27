// Made by tools/sync.mjs. Keeps the game in the browser, so that it starts at once and without internet.
const CORE='crabtower-core-4deb408eae',VOICE='crabtower-voice-10305c3ef5',FILES=[
 "./",
 "font.css?v=d6c35bceeb",
 "style.css?v=6f7868af05",
 "web/web.css?v=9638336b10",
 "web/browser.js?v=287534318f",
 "js/core.js?v=89a427208f",
 "js/crab.js?v=5b6cb7dc30",
 "js/level.js?v=05d96c2739",
 "js/state.js?v=d000baa014",
 "js/sound.js?v=534af7bca9",
 "js/play.js?v=868064de94",
 "js/draw.js?v=aea2b3b077",
 "js/jokes.js?v=680dde8a5d",
 "js/talk.js?v=b60644fc9f",
 "js/rank.js?v=80b2949adf",
 "js/race.js?v=5845d3556a",
 "js/ghost.js?v=16b48979d6",
 "js/daily.js?v=fcdff5cb56",
 "js/feats.js?v=d3014a22cf",
 "js/privacy.js?v=9e136e299b",
 "js/ui.js?v=5d2b2f3c26",
 "web/site.js?v=7f3d8b39c5",
 "logo.png?v=b7d943d1e1",
 "web/scene.png?v=8159c637b6",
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
