// Makes the copy of the game for Poki:   node tools/poki.mjs
// Or the same game for a website of its own, without Poki's script and hidden from search engines:   node tools/poki.mjs web
// It writes poki/crab-tower-poki.zip and touches nothing else, so the website stays as it is. Poki is for all ages. So here he only
// says what stands in tools/poki/lines.txt, and nobody is asked for their age. Poki lets a game talk to no other server, so there are no
// games with friends, nothing is kept for playing without internet, and there is no installing. tools/poki/poki.js talks to Poki.
import {readFileSync,readdirSync,writeFileSync,mkdirSync,rmSync,cpSync,statSync,existsSync} from 'node:fs';import {execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {join} from 'node:path';import vm from 'node:vm';
const HERE=fileURLToPath(new URL('..',import.meta.url)),OUT=join(HERE,'poki'),WEB=process.argv[2]==='web',ZIP=WEB?'crab-tower-family.zip':'crab-tower-poki.zip',TO=join(OUT,WEB?'web':'game');
rmSync(TO,{recursive:true,force:true});rmSync(join(OUT,ZIP),{force:true});mkdirSync(join(TO,'voice'),{recursive:true});
for(const f of['index.html','font.css','style.css','logo.png','js','web'])cpSync(join(HERE,f),join(TO,f),{recursive:true,filter:f=>!f.endsWith('.DS_Store')});
mkdirSync(join(TO,'icons'));cpSync(join(HERE,'icons/icon-32.png'),join(TO,'icons/icon-32.png'));cpSync(join(HERE,'tools/poki/poki.js'),join(TO,'web/poki.js'));

/* ---------- what he says ---------- */
const box={};vm.createContext(box);vm.runInContext(readFileSync(join(HERE,'js/jokes.js'),'utf8')+';this.all=LINES',box);
const lines=Object.fromEntries(Object.keys(box.all).map(k=>[k,[]]));let at='';
for(const row of readFileSync(join(HERE,'tools/poki/lines.txt'),'utf8').split('\n').map(r=>r.trim())){
  if(!row||row.startsWith('# '))continue;if(row.startsWith('## ')){at=row.slice(3);if(!lines[at])throw Error(`there is no moment called ${at}`);continue}
  if(!box.all[at].includes(row))throw Error(`js/jokes.js does not have this under ${at}: ${row}`);lines[at].push(row);
}
for(const k of['joke','confess','banter','laugh','crowd','roast','boiled','die','win','buy','dayup'])if(!lines[k].length)throw Error(`${k} needs at least one line`);
writeFileSync(join(TO,'js/jokes.js'),`// Made by tools/poki.mjs from tools/poki/lines.txt\nconst LINES=${JSON.stringify(lines,null,1)};\n`);
const nameOf=line=>{let h=0xcbf29ce484222325n;for(const b of new TextEncoder().encode(line))h=(h^BigInt(b))*0x100000001b3n&0xffffffffffffffffn;return h.toString(16).padStart(16,'0')};
let mute=[];for(const line of[...Object.values(lines).flat(),'Is this thing on?']){const f=`voice/${nameOf(line)}.m4a`;existsSync(join(HERE,f))?cpSync(join(HERE,f),join(TO,f)):mute.push(line)}

/* ---------- what is different ---------- */
// Each change has to find its place exactly once. If the game has moved on, this stops instead of making a broken copy.
function change(f,...pairs){let s=readFileSync(join(TO,f),'utf8');for(const[a,b]of pairs){if(s.split(a).length!==2)throw Error(`${f}: cannot find this exactly once: ${a}`);s=s.replace(a,()=>b)}writeFileSync(join(TO,f),s)}
// The same for everything from one mark up to another.
function swap(f,from,to,by){const s=readFileSync(join(TO,f),'utf8'),a=s.indexOf(from),b=s.indexOf(to,a+1);if(a<0||b<0||s.indexOf(from,a+1)>=0)throw Error(`${f}: cannot find ${from}`);writeFileSync(join(TO,f),s.slice(0,a)+by+s.slice(b))}
const ABOUT='A pixel crab, a tall tower and soup that keeps rising. How high can you climb?';
swap('index.html','<meta name="description"','<meta name="theme-color"',`<meta name="description" content="${ABOUT}">\n`);
swap('index.html','<meta property="og:type"','<meta name="mobile-web-app-capable"','');
swap('index.html','<link rel="manifest"','<link rel="icon" type="image/png" sizes="32x32"','');
swap('index.html','<link rel="icon" type="image/png" sizes="192x192"','<link rel="preload"','');
swap('index.html','  <section id="adults"','  <noscript>','');
change('index.html',['<button id="mset" class="grown" aria-label="Settings, this game is for adults only">','<button id="mset" aria-label="Settings">'],['<script src="web/steady.js','<script src="web/poki.js"></script>\n<script src="web/steady.js']);
{const f=join(TO,'index.html'),s=readFileSync(f,'utf8');writeFileSync(f,s.replace(/data-parts="(\d+)"/,(_,n)=>`data-parts="${+n+1}"`))}
swap('web/browser.js','  /* ---------- adults only ---------- */',"  box.addEventListener('click',begin);",'  const known=()=>true,check=()=>{},choose=()=>{};let asking=false,passed=false,holding=new Set();\n');
change('web/browser.js',['ready:{postMessage(){ready=true;stock()}}','ready:{postMessage(){ready=true;poki.loaded();stock()}}'],["if('serviceWorker'in navigator&&(location.protocol==='https:'||trial))",'if(false)'],
  ['shuffle(k);for(const line of LINES[k]','if(!LINES[k].length)continue;shuffle(k);for(const line of LINES[k]']);
change('web/steady.js',['if(!w||!high)return;','if(!w||!high){if(!me.w)Object.assign(me,{w:960,h:720});return}']);
change('web/site.js',['else if(apple&&!web.installed())','else if(false)']);
// No riddles and no double meanings here, and a moment without a line passes in silence.
change('js/talk.js',['if(r<.15)return riddle();',''],["r<.78?'wink':'joke'","'joke'"],["const list=['joke','wink','riddle','confess','joke','wink'],k=list[talk.n++%list.length];k==='riddle'?riddle():joke(k);","joke(['joke','confess','joke'][talk.n++%3]);"],
  ['function quip(k,odds=1,rush){','function quip(k,odds=1,rush){\n  if(!LINES[k].length)return false;'],['     // a bad climb gets a roast, and soup deserves two swear words','']);
// No games with friends
change('js/meet.js',["window.crabMeet||'wss://0.peerjs.com/peerjs?key=peerjs&version=1.5.4'","''"],["'stun:stun.cloudflare.com:3478'","''"],['const able=!!(window.RTCPeerConnection&&window.WebSocket&&window.crypto?.getRandomValues);','const able=false;']);
change('js/race.js',['if(!code)return false;if(!linked()){',"return false;if(!linked()){"],[' For adults only.','']);
change('js/ui.js',["$('mrace').hidden=false;","$('mrace').hidden=true;"],["rows.push(['check','Age check',save.adult<2]);",''],
  ["(save.adult>1?'The game starts without asking for your age. Switch the check on if children use this device.':'This game is for adults only, so it asks for your age every time you come back.')","''"]);
swap('js/feats.js',"  ['race','Fastest Claws'",'].map(([id,name,text,pts,n,now])','');
swap('js/privacy.js','const POLICY=','function papers(){',`const POLICY={date:'28 December 2026',parts:[
  ['In this browser','Your scores, pearls, outfits, goals, achievements, settings and a recording of your best climb are kept in this browser, on this device only. The game itself sends them to nobody.'],
  ${WEB?"['The website','No ads and no tracking. As on any website, the company that runs the web server sees the internet address of your device and which browser you use, and handles them under its own privacy policy.']":"['Poki','The game runs on Poki. Poki shows the advertisements and handles them under its own privacy policy.']"},
  ['Deleting your data','{erase} deletes everything the game has stored about you and your climbs in this browser.'],
  ['Good to know','The crab\\'s voice is computer-made and copies no real person.']
]};
`);
change('js/privacy.js',["parts=[...POLICY.parts,['Contact',POLICY.ask]];",'parts=POLICY.parts;']);

if(WEB){
  change('web/poki.js',["document.head.append(tag);",'']);change('index.html',['<meta name="theme-color"','<meta name="robots" content="noindex">\n<meta name="theme-color"']);writeFileSync(join(TO,'.nojekyll'),'');
}

/* ---------- a last look ---------- */
// Notes that fill a row of their own stay at home: some of them talk about the website and its grown-up jokes.
for(const d of['js','web'])for(const f of readdirSync(join(TO,d)).filter(f=>f.endsWith('.js')))writeFileSync(join(TO,d,f),readFileSync(join(TO,d,f),'utf8').replace(/^[ \t]*\/\/.*\n/gm,''));
const all=readdirSync(TO,{recursive:true}).filter(f=>statSync(join(TO,f)).isFile()),size=all.reduce((n,f)=>n+statSync(join(TO,f)).size,0);
const NO=/fuck|shit|\barse|\bass\b|bastard|bitch|bollock|\bpiss|wank|\btits?\b|bloody|\bcrap\b|\bdamn|filth|\bsex|porn|naked|adult|\bswear|\bbeer|\bpub\b|\bdrunk|\bwine\b|cigar|peerjs\.com|cloudflare|github|18 or over/i;
for(const f of all.filter(f=>/\.(js|html|css)$/.test(f)))readFileSync(join(TO,f),'utf8').replace(/url\(data:[^)]*\)/g,'').split('\n').forEach((row,i)=>{const m=NO.exec(row.replace(/save\.adult|\badult:0|#adults/g,''));if(m)throw Error(`not for Poki: "${m[0]}" in ${f}, line ${i+1}`)});
if(size>8e6)throw Error(`too much for Poki: ${(size/1e6).toFixed(1)} MB`);
execFileSync('zip',['-qrX','../'+ZIP,'.'],{cwd:TO});
console.log(`poki/${ZIP}: ${all.length} files, ${(size/1e6).toFixed(1)} MB, ${Object.values(lines).flat().length} lines`+(mute.length?`, without a voice: ${mute.join(' | ')}`:''));
