// how the new pages look on every screen: node screens.mjs small, middle or big
import {server,browser,nap} from './browser.mjs';const SIZES={small:[[280,560,1],[320,454,1],[320,568,1],[360,640,1],[375,553,1]],middle:[[390,664,1],[430,932,1],[768,1024,1],[844,390,1]],big:[[1024,600,0],[1440,789,0],[1920,1080,0],[3840,2160,0]]}[process.argv[2]||'small'];
const port=8530+(process.argv[2]||'small').length,s=await server(port),b=await browser(port+200);let bad=0,n=0;const T0=Date.now();
const LOOK=`(()=>{const o=[],s=$('sheet'),r=s.getBoundingClientRect();if(s.scrollWidth>s.clientWidth+1)o.push('too wide '+s.scrollWidth+'>'+s.clientWidth);if(r.left<0||r.right>innerWidth+1||r.bottom>innerHeight+1)o.push('off screen');
  for(const e of $('v-race').querySelectorAll('button,p,b,#crew div')){const q=e.getBoundingClientRect();if(!q.width)continue;if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline')o.push('cut: '+e.textContent.slice(0,20)+' '+e.scrollWidth+'>'+e.clientWidth);if(q.right>r.right-6||q.left<r.left+6)o.push('over the edge: '+(e.id||e.textContent.slice(0,20)))}
  if(!$('turn')?.hidden&&$('turn')?.offsetWidth)return'';const g=$('open'),q=g.getBoundingClientRect();if(q.width&&(q.bottom>innerHeight||document.elementFromPoint(q.left+q.width/2,q.top+q.height/2)!==g))o.push('button out of view');return o.join('; ')})()`;
const GATE=`(()=>{const o=[],s=$('adults'),r=s.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight+1||r.left<0||r.right>innerWidth)o.push('off screen');if(s.scrollHeight>s.clientHeight+1)o.push('has to scroll '+s.scrollHeight+'>'+s.clientHeight);for(const e of s.querySelectorAll('button'))if(!e.hidden&&e.scrollWidth>e.clientWidth+1)o.push('cut '+e.textContent);return o.join('; ')})()`;
try{for(const[w,h,touch]of SIZES){
  const p=await b.page(s.url,{w,h,touch:!!touch,save:{v:2,seen:9,met:9,name:23,wear:{shell:0,eyes:0,hat:3,trail:0}}}),id=`${w}x${h}`;
  const see=async(what,js,look)=>{await p.run(js);await nap(140);n++;const o=await p.run(look);if(o!==''){bad++;console.log('BAD',id,what,o)}await p.shot(`${id}-${what}.png`)};
  if(await p.until("!$('adults').hidden",15000)<0){console.log('no question',id);bad++;continue}await nap(250);
  await see('gate1','1',GATE);await see('gate2',"$('picks').firstChild.click()",GATE);
  await p.run("(()=>{const[x,y]=$('at').textContent.match(/\\d+/g).map(Number);[...$('picks').children].find(q=>q.textContent==x*y).click()})()");await p.until('arrived',3000);await nap(500);
  await see('look',"meet.open=meet.join=()=>{};sheet('race')",LOOK);await nap(350);await see('dial',"other();race.typed='4829';lobby()",LOOK);
  await see('host',`undial();openRoom();party({k:'code',code:'808888',key:'x'});for(const[i,q]of[[1,4],[2,18],[3,30]]){race.crew.push(newcomer(i,q,[i*2,i,i*3,0],i))}roll();race.quote=[...LINES.joined,...LINES.alone].sort((a,b)=>b.length-a.length)[0];lobby()`,LOOK);
  await see('guest',"race.host=false;race.me=1;lobby()",LOOK);await see('blocked',"quit();enterLobby();race.trouble='blocked';lobby()",LOOK);
  const odd=p.logs.filter(l=>!/voice\/|AudioContext|vibrate/.test(l));if(odd.length){bad++;console.log('ERR',id,odd[0])}await p.close();
}}finally{b.close();s.close()}
console.log(process.argv[2]||'small',bad?bad+' of '+n+' WRONG':'all '+n+' fine',((Date.now()-T0)/1000).toFixed(0)+' s');process.exitCode=bad?1:0;
