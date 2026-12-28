// Makes the copy of the game for itch.io:   node tools/itch.mjs
// It writes itch/crab-tower-itch.zip and touches nothing else, so the website stays as it is. itch.io runs a game inside a frame on
// its own page and takes at most 1000 files. So here the recordings travel in packs of one or two, nothing is kept for playing
// without internet, there is no installing, and friends are invited with the code instead of a link.
import {readFileSync,readdirSync,writeFileSync,mkdirSync,rmSync,cpSync,statSync} from 'node:fs';import {execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {join} from 'node:path';
const HERE=fileURLToPath(new URL('..',import.meta.url)),OUT=join(HERE,'itch'),TO=join(OUT,'game'),PACKS=800;
rmSync(TO,{recursive:true,force:true});rmSync(join(OUT,'crab-tower-itch.zip'),{force:true});mkdirSync(join(TO,'voice'),{recursive:true});
for(const f of['index.html','font.css','style.css','logo.png','js','web'])cpSync(join(HERE,f),join(TO,f),{recursive:true,filter:f=>!f.endsWith('.DS_Store')});
mkdirSync(join(TO,'icons'));cpSync(join(HERE,'icons/icon-32.png'),join(TO,'icons/icon-32.png'));

// Each change has to find its place exactly once. If the game has moved on, this stops instead of making a broken copy.
function change(f,...pairs){let s=readFileSync(join(TO,f),'utf8');for(const[a,b]of pairs){if(s.split(a).length!==2)throw Error(`${f}: cannot find this exactly once: ${a}`);s=s.replace(a,()=>b)}writeFileSync(join(TO,f),s)}
change('index.html',['<link rel="manifest" href="manifest.webmanifest">\n',''],['<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">\n',''],['<link rel="apple-touch-icon" href="icons/icon-180.png">\n',''],
  ['<meta property="og:image" content="https://kash-debug5.github.io/crab-tower-web/icons/icon-512.png">\n','']);
change('web/browser.js',
  ["c=fetch(`voice/${name}.m4a`,later?{priority:'low'}:{}).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()});",
   `c=fetch(\`voice/\${parseInt(name.slice(0,8),16)%${PACKS}}.bin\`,later?{priority:'low'}:{}).then(r=>{if(!r.ok)throw Error(r.status===403?404:r.status);return r.arrayBuffer()}).then(b=>{
      const v=new DataView(b);for(let i=0;i<b.byteLength;){const n=v.getUint32(i+8);if(v.getBigUint64(i).toString(16).padStart(16,'0')===name)return b.slice(i+12,i+12+n);i+=12+n}throw Error(404)});`],
  ["if('serviceWorker'in navigator&&(location.protocol==='https:'||trial))","if(false)"]);
// A frame in a tab at the back can be 0 wide at first. The game then starts with a usual size and takes the real one when it comes.
change('web/steady.js',['if(!w||!high)return;','if(!w||!high){if(!me.w)Object.assign(me,{w:960,h:720});return}']);
change('web/site.js',['else if(apple&&!web.installed())','else if(false)']);
change('js/race.js',["const online=()=>location.protocol==='https:',sheeted=()=>touch&&!!navigator.share;","const online=()=>false,sheeted=()=>false;"]);
change('js/privacy.js',[" The game\\'s own files are kept here too, so that it can start without internet.",''],[" The game\\'s own files go when you clear this site\\'s data.",'']);

// A pack: for every recording its name (8 bytes), its length (4 bytes) and the recording itself.
const packs=new Map();
for(const f of readdirSync(join(HERE,'voice')).filter(f=>f.endsWith('.m4a')).sort()){
  const name=f.slice(0,-4),k=parseInt(name.slice(0,8),16)%PACKS,data=readFileSync(join(HERE,'voice',f)),head=Buffer.alloc(12);head.writeBigUInt64BE(BigInt('0x'+name));head.writeUInt32BE(data.length,8);packs.set(k,[...packs.get(k)||[],head,data]);
}
for(const[k,l]of packs)writeFileSync(join(TO,'voice',k+'.bin'),Buffer.concat(l));

const all=readdirSync(TO,{recursive:true}).filter(f=>statSync(join(TO,f)).isFile()),size=all.reduce((n,f)=>n+statSync(join(TO,f)).size,0);
if(all.length>1000||size>5e8)throw Error(`too much for itch.io: ${all.length} files, ${size} bytes`);
execFileSync('zip',['-qrX','../crab-tower-itch.zip','.'],{cwd:TO});
console.log(`itch/crab-tower-itch.zip: ${all.length} files, ${(size/1e6).toFixed(1)} MB`);
