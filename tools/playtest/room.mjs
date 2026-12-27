// the waiting room: codes, four seats, strangers, reloads, goodbyes
import {table,nap} from './table.mjs';const t=await table(8511),{ok,seat,m}=t;
const [a,b]=await Promise.all([seat(0),seat(0)]);
const code=await a.open();ok('the host has a code of six digits',/^\d{6}$/.test(code),code);
ok('it is in the address too',await a.run('location.search')==='?game='+code);
ok('Start waits for a friend',await a.run("$('open').disabled&&$('open').textContent==='Start'"));
await b.dial(code);ok('a friend types it in and is in the room',await b.until("race.state==='room'")>=0);
await a.until('race.crew.length===2');ok('both see the same two crabs, and not two with one name',await a.crew()===await b.crew(),await a.crew());
ok('and not two with one colour',await a.run("new Set(race.crew.map(q=>paint(q.wear.shell)[0])).size")===2);
const [c,d]=await Promise.all([seat(5,{q:'?game='+code}),seat(9)]);ok('an invitation leads straight into the game',await c.until("race.state==='room'")>=0);
await d.run("sheet('race');$('other').click()");for(const k of code)await d.press('Digit'+k,20);ok('the code typed on a keyboard works',await d.until("race.state==='room'")>=0);
await a.until('race.crew.length===4');await nap(200);const all=await Promise.all([a,b,c,d].map(p=>p.crew()));ok('four crabs, the same list everywhere',new Set(all).size===1&&all[0].split(',').length===4,all[0]);
const e=await seat(3);await e.dial(code);ok('a fifth one is told that it is full',await e.until("race.trouble==='full'")>=0,await e.news());
await e.dial('111111');ok('a wrong code: it says so and keeps knocking',await e.until("race.nobody&&race.state==='join'")>=0,await e.news());
await e.hit('other');ok('and the code can be changed',await e.state()==='dial'&&await e.run("race.typed==='111111'"));
await e.press('Backspace');await e.press('Backspace');ok('Delete takes digits back',await e.run('race.typed')==='1111');
await e.run("quit();sheet('')");await e.run("sheet('race')");
await e.run(`(()=>{const d=new DataTransfer();d.setData('text','Race me! The code is ${code.slice(0,3)} ${code.slice(3)}.');dispatchEvent(new ClipboardEvent('paste',{clipboardData:d}))})()`);ok('a pasted message with the code works',await e.run(`race.typed==='${code}'`));
await a.run('window.least=9;setInterval(()=>{least=Math.min(least,race.crew.length)},5);0');await d.run("sheet('')");ok('one leaves, and the seat is free',await a.until('least===3')>=0);      // the fifth is knocking already and may be very quick
ok('so the fifth can come in',await e.until("race.state==='room'",12000)>=0,await a.crew());
// a copied tab: the browser copies its memory as well
{const mem=await b.run('JSON.stringify(Object.entries(sessionStorage))'),n=await a.run('race.crew.length');await e.run("sheet('')");await a.until('race.crew.length==='+(n-1));
 const f=await seat(7,{q:'?game='+code,before:`if(!sessionStorage.copied){sessionStorage.copied=1;for(const[k,v]of ${mem})sessionStorage.setItem(k,v)}`});ok('a copy of a tab is somebody else',await f.until("race.state==='room'",6000)>=0&&await a.run('race.crew.length')===n&&await b.state()==='room',await a.crew());
 await f.run("sheet('')");await a.until('race.crew.length==='+(n-1));await f.close();
 const g=await seat(7,{q:'?game='+code,before:`if(!sessionStorage.copied){sessionStorage.copied=1;for(const[k,v]of ${await a.run('JSON.stringify(Object.entries(sessionStorage))')})sessionStorage.setItem(k,v)}`});ok('a copy of the host becomes a friend',await g.until("race.state==='room'&&!race.host",6000)>=0&&await a.run('race.code')===code,await g.news());
 await g.run("sheet('')");await a.until('race.crew.length==='+(n-1));await g.close();await e.dial(code);await a.until('race.crew.length==='+n)}
// reloads
await b.run('location.reload()');await nap(500);await b.until('arrived',15000);ok('a friend reloads the page and is back in the game',await b.until("race.state==='room'",9000)>=0);await nap(300);
ok('without taking a second seat',await a.run('race.crew.length')===4,await a.crew());
await a.run('location.reload()');await nap(500);await a.until('arrived',15000);ok('the host reloads: the same code',await a.until('race.code',9000)>=0&&await a.run('race.code')===code);
ok('and everybody comes back by themselves',await a.until('race.crew.length===4',15000)>=0,await a.crew());
await a.run("sheet('')");await Promise.all([b,c,e].map(p=>p.until("race.trouble==='left'",4000)));const bye=await Promise.all([b,c,e].map(p=>p.news()));ok('the host leaves: everybody hears it',bye.every(s=>/left, so the game is over/.test(s)),bye[0]);
ok('and the address is clean again',await b.run('location.search')===''&&await a.run('location.search')==='');
const again=await a.open();ok('a new game has a new code',again!==code,again);
t.end();
