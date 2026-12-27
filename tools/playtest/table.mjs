// A table with several players: everybody has a window of their own, and meetserver.mjs introduces them to each other.
import {server,browser,nap} from './browser.mjs';import {meetserver} from './meetserver.mjs';
export {nap};const T0=Date.now();
export async function table(port){
  const s=await server(port),m=await meetserver(port+100),b=await browser(port+200,['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']),bad=[];let n=0;for(const k of['uncaughtException','unhandledRejection','SIGTERM'])process.on(k,e=>{console.log('STOPPED '+(e?.stack||e));b.close();process.exit(1)});const pages=[];
  const ok=(what,yes,more='')=>{n++;if(!yes)bad.push(what+' '+more);console.log(((Date.now()-T0)/1000).toFixed(1).padStart(5)+(yes?'  ok   ':'  BAD  ')+what+(more!==''?'  ['+more+']':''))};
  async function seat(name,{q='',w=390,h=700,save={},before='',begin=true,...o}={}){
    const p=await b.page(s.url+q,{apart:true,w,h,scale:1,touch:true,before:`window.crabMeet='${m.at}';`+before,save:{v:2,adult:2,seen:9,met:9,mute:true,name,wear:{shell:0,eyes:0,hat:0,trail:0},...save},...o});p.name=name;pages.push(p);
    p.hit=async id=>{const c=await p.mid(id);await p.tap(...c);await nap(60)};if(begin)await p.until('arrived',15000);
    p.crew=()=>p.run("race.crew.map(q=>q.name+':'+q.wins).join()");p.news=()=>p.run("$('brag').textContent+' / '+$('news').textContent");p.state=()=>p.run('race.state');
    p.dial=async code=>{await p.page();await p.hit('other');await nap(350);/* nobody types before seeing the digits */for(const d of code){const c=await p.run(`(()=>{const r=[...$('digits').children].find(b=>b.textContent==='${d}').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()`);await p.tap(...c,20)}};
    p.page=async()=>{if(await p.run("view!=='race'&&(sheet('race'),true)"))await nap(400)};
    p.open=async()=>{await p.page();await p.hit('open');if(await p.until('race.code')<0){console.log('no code: '+await p.news()+p.logs.join());process.exit(1)}return p.run('race.code')};
    return p;
  }
  return{s,m,b,ok,seat,end(){const odd=pages.flatMap(p=>p.logs.map(l=>p.name+': '+l)).filter(l=>!/voice\/|AudioContext|vibrate/.test(l)).concat(m.log.filter(l=>/BAD/.test(l)));ok('no errors on any page',!odd.length,odd.slice(0,4).join('\n        '));b.close();s.close();m.close();console.log(bad.length?`\n${bad.length} of ${n} WRONG`:`\nall ${n} fine`);setTimeout(()=>process.exit(bad.length?1:0),600)}};
}
