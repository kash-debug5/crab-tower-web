// once for real: two separate browsers, the public PeerJS server and Cloudflare's STUN server
import {server,browser,nap} from './browser.mjs';const T0=Date.now(),say=(...x)=>console.log(((Date.now()-T0)/1000).toFixed(1).padStart(5),...x);
const s=await server(8517),[b1,b2]=await Promise.all([browser(8717),browser(8718)]);const save=n=>({v:2,adult:2,seen:9,met:9,mute:true,name:n,wear:{shell:0,eyes:0,hat:0,trail:0}}),o={w:390,h:760,touch:true};let bad=0;const ok=(w,y,m='')=>{if(!y)bad++;say(y?'ok  ':'BAD ',w,m?`[${m}]`:'')};
try{
  const[a,b]=await Promise.all([b1.page(s.url,{...o,save:save(3)}),b2.page(s.url,{...o,save:save(8)})]);await Promise.all([a.until('arrived',15000),b.until('arrived',15000)]);
  let t=Date.now();await a.run("sheet('race');openRoom()");ok('a code from the public server',await a.until('race.code',10000)>=0,(Date.now()-t)+' ms');const code=await a.run('race.code');
  t=Date.now();await b.run(`sheet('race');join('${code}')`);ok('the friend is in',await b.until("race.state==='room'",15000)>=0,(Date.now()-t)+' ms, '+await b.run("$('news').textContent"));
  await a.until('race.crew.length===2');await a.run('startRace()');ok('the race runs',await b.until("race.on&&race.count<=0",8000)>=0);await nap(800);
  const c=await Promise.all([a,b].map(p=>p.run('G.t-performance.timeOrigin/1000-performance.now()/1000')));ok('clocks agree',Math.abs(c[0]-c[1])<.2,((c[0]-c[1])*1000).toFixed(0)+' ms');
  ok('which way the data goes',true,await b.run("(async()=>{const o=[...Array(1)];return 'crab seen '+race.others[0].behind.toFixed(2)+' s late, '+race.others[0].log.length+' reports'})()"));
  await a.run("quit();backToTitle();sheet('')");ok('goodbye arrives',await b.until("race.trouble==='left'",5000)>=0);
  await b.run("sheet('race');join('100001')");ok('a code nobody has',await b.until('race.nobody',9000)>=0,await b.run("$('news').textContent"));await b.run("quit()");
  for(const p of[a,b]){const odd=p.logs.filter(l=>!/voice\/|AudioContext|vibrate/.test(l));if(odd.length)ok('no errors',false,odd.join('\n'))}
}finally{b1.close();b2.close();s.close()}
say(bad?bad+' WRONG':'all fine');process.exitCode=bad?1:0;
