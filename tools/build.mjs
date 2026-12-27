// Run this after every change, before you put the website online:   node tools/build.mjs
// It gives every file a mark of what is in it, so that a browser never mixes files of two versions, and lists the files in sw.js,
// which keeps the game in the browser. index.html only gets new marks. sw.js is written anew, so change it here.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';import {createHash} from 'node:crypto';import {fileURLToPath} from 'node:url';import {join} from 'node:path';
const HERE=fileURLToPath(new URL('..',import.meta.url)),read=f=>readFileSync(join(HERE,f)),print=(...parts)=>{const h=createHash('sha256');for(const q of parts)h.update(q);return h.digest('hex').slice(0,10)};

/* ---------- the page ---------- */
const old=read('index.html').toString(),marks=new Set();
let page=old.replace(/((?:src|href|data-scene)=")([^"?:]+\.(?:js|css|png))(?:\?v=\w+)?"/g,(all,name,f)=>{
  if(f.startsWith('icons/'))return all;const m=`${f}?v=${print(read(f))}`;marks.add(m);return `${name}${m}"`});
const of=kind=>[...marks].filter(m=>m.split('?')[0].endsWith(kind)),lost=readdirSync(join(HERE,'js')).filter(f=>!of('.js').some(m=>m.startsWith(`js/${f}?`)));
if(lost.length)throw Error(`index.html does not load js/${lost.join(', js/')}`);
page=page.replace(/data-parts="\d+"/,`data-parts="${of('.css').length+of('.js').length}"`);      // how many files the loading bar waits for
if(page!==old)writeFileSync(join(HERE,'index.html'),page);

/* ---------- without internet ---------- */
const core=['./',...of('.css'),...of('.js'),...of('.png'),'manifest.webmanifest','icons/icon-32.png','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'],
  lines=readdirSync(join(HERE,'voice')).sort(),version=print(page,...core.slice(-5).map(read)),takes=print(...lines.flatMap(f=>[f,read('voice/'+f)]));
writeFileSync(join(HERE,'sw.js'),`// Made by tools/build.mjs. Keeps the game in the browser, so that it starts at once and without internet.
const CORE='crabtower-core-${version}',VOICE='crabtower-voice-${takes}',FILES=${JSON.stringify(core,null,1)};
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
`);
console.log(`Version ${version}: ${of('.js').length} scripts, ${of('.css').length} style sheets, ${lines.length} recordings.`);
