// Brings the web version up to date with the game:   node tools/sync.mjs [folder of the game]
// The game itself is made in the app project, in CrabTower/Game. This copies it here unchanged and builds the page around it.
// Made by this tool: index.html, sw.js, style.css, font.css, logo.png, js/ and voice/. Change those in the app project.
// Made by hand: everything in web/ and icons/, manifest.webmanifest and README.md.
import {copyFileSync,existsSync,mkdirSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';import {fileURLToPath} from 'node:url';import {join,resolve} from 'node:path';

const HERE=fileURLToPath(new URL('..',import.meta.url)),GAME=resolve(process.argv[2]||join(HERE,'../CrabTower/CrabTower/Game'));
if(!existsSync(join(GAME,'js/ui.js'))){console.error(`There is no game in ${GAME}. Say where it is: node tools/sync.mjs path/to/CrabTower/Game`);process.exit(1)}
const read=f=>readFileSync(join(HERE,f)),print=(...parts)=>{const h=createHash('sha256');for(const q of parts)h.update(q);return h.digest('hex').slice(0,10)};

/* ---------- the game's files ---------- */
let copied=0,removed=0;
const copy=f=>{const from=join(GAME,f),to=join(HERE,f);if(existsSync(to)&&readFileSync(from).equals(readFileSync(to)))return;copyFileSync(from,to);copied++};
for(const f of['style.css','font.css','logo.png'])copy(f);
for(const[dir,kind]of[['js','.js'],['voice','.m4a']]){
  mkdirSync(join(HERE,dir),{recursive:true});const now=readdirSync(join(GAME,dir)).filter(f=>f.endsWith(kind));
  for(const f of readdirSync(join(HERE,dir)))if(!now.includes(f)){rmSync(join(HERE,dir,f));removed++}
  for(const f of now)copy(`${dir}/${f}`);
}

/* ---------- the page ---------- */
// Every file is asked for with a mark of what is in it, so a browser never mixes files of two versions.
const marked=f=>`${f}?v=${print(read(f))}`;
let page=readFileSync(join(GAME,'index.html'),'utf8');
const swap=(a,b)=>{const n=page.split(a).length-1;if(n!==1)throw Error(`"${String(a).slice(0,60)}" is ${n} times in the game's page, not once`);page=page.replace(a,()=>b)};
const about='A pixel crab, a tall tower and soup that keeps rising. Climb as high as you can with a crab who never stops talking. Free, without ads, on phones, tablets and computers.';
const sheets=['font.css','style.css','web/web.css'],scripts=[...page.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
page=page.replace(/<head>[\s\S]*<\/head>/,()=>`<head>
<!-- Made by tools/sync.mjs from the page of the app -->
<meta charset="utf-8">
<title>Crab Tower</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="description" content="${about}">
<meta name="theme-color" content="#2fa9bd">
<meta name="color-scheme" content="only light">
<meta property="og:type" content="website">
<meta property="og:title" content="Crab Tower">
<meta property="og:description" content="${about}">
<meta property="og:image" content="icons/icon-512.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Crab Tower">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<script>
// Notices when a file of the game gets lost on its way, or when the browser is too old to read it. The end of the page then says so.
window.addEventListener('error',function(e){
  var file=e.filename||e.target&&(e.target.src||e.target.href)||'',here=location.href.split(/[?#]/)[0].replace(/[^\\/]*$/,'');
  if(file.indexOf(here)===0&&/\\.(js|css)(\\?|$)/.test(file))window.crabLost=true;
},true);
</script>
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="32x32" href="icons/icon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<link rel="preload" as="image" href="${marked('web/scene.png')}">
${sheets.map(f=>`<link rel="stylesheet" href="${marked(f)}">`).join('\n')}
</head>`);
const all=['web/browser.js',...scripts,'web/site.js'];
swap('<body>\n',`<body>
<div id="load" role="progressbar" aria-label="Loading Crab Tower" aria-valuemin="0" aria-valuemax="100" data-parts="${sheets.length+all.length}">
  <canvas id="lc" data-scene="${marked('web/scene.png')}" aria-hidden="true"></canvas>
  <p id="tip"></p>
  <button id="begin" class="go" hidden>Play</button>
  <noscript>Crab Tower needs JavaScript. Please switch it on in your browser and load the page again.</noscript>
</div>
<div id="turn" role="status"><i></i>Please hold your phone upright.<br>The tower is tall!</div>
`);
const arrow=d=>`<kbd><svg viewBox="0 0 9 9" role="img" aria-label="${d[0]}"><path d="${d[1]}"/></svg></kbd>`,cap=c=>`<kbd data-key="Key${c}">${c}</kbd>`;
const LEFT=arrow(['Left arrow','M5 0h2v9H5zM3 2h2v5H3zM1 4h2v1H1zM2 3h1v3H2z']),RIGHT=arrow(['Right arrow','M2 0h2v9H2zM4 2h2v5H4zM6 4h2v1H6zM6 3h1v3H6z']),
  UP=arrow(['Up arrow','M0 5h9v2H0zM2 3h5v2H2zM4 1h1v2H4zM3 2h3v1H3z']),DOWN=arrow(['Down arrow','M0 2h9v2H0zM2 4h5v2H2zM4 6h1v2H4zM3 6h3v1H3z']);
swap('<div id="pad" hidden>',`<aside id="guide" aria-label="Keys" hidden>
  <dl>
    <dt>${LEFT}${RIGHT}<span class="more">or ${cap('A')}${cap('D')}</span></dt><dd>Walk</dd>
    <dt><kbd>Space</kbd><span class="more">or ${UP}${cap('W')}</span></dt><dd>Jump</dd>
    <dt>${DOWN}<span class="more">or ${cap('S')}</span></dt><dd>Drop down</dd>
    <dt class="more">${cap('P')} Pause</dt><dd class="more">${cap('M')} Sound</dd>
    <dt id="kfull" class="more">${cap('F')} Full screen</dt>
  </dl>
</aside>

<div id="pad" hidden>`);
swap('outfits and ghost on this device will be gone','outfits and ghost in this browser will be gone');
swap('src="logo.png"',`src="${marked('logo.png')}"`);
page=page.replace(/(<script src="[^"]+"><\/script>\n?)+/,()=>all.map(f=>`<script src="${marked(f)}"></script>`).join('\n')+`
<script>
if(window.crabLost||!window.crabReady)(function(){
  var load=document.getElementById('load'),tip=document.getElementById('tip');load.className='lost';load.removeAttribute('role');document.getElementById('lc').style.display='none';
  tip.innerHTML='The game could not start.<br>Please load this page again. If that does not help, update your browser.';tip.style.top='40%';
})();
</script>
`);
if(page.split('<script ').length-1!==all.length)throw Error('Some scripts of the game did not make it into the page');
writeFileSync(join(HERE,'index.html'),page);

/* ---------- without internet ---------- */
const core=['./',...sheets.map(marked),...all.map(marked),marked('logo.png'),marked('web/scene.png'),'manifest.webmanifest','icons/icon-32.png','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'],
  lines=readdirSync(join(HERE,'voice')).sort(),version=print(page,...core.slice(-5).map(read)),takes=print(...lines.flatMap(f=>[f,read('voice/'+f)]));
writeFileSync(join(HERE,'sw.js'),`// Made by tools/sync.mjs. Keeps the game in the browser, so that it starts at once and without internet.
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
console.log(`${copied} files copied, ${removed} removed. ${scripts.length} scripts of the game, ${lines.length} recordings, version ${version}.`);
