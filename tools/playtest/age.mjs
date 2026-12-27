// the question for the player's age
import {table,nap} from './table.mjs';const t=await table(8515),{ok,seat,s}=t,V=()=>s.log.filter(f=>f.includes('/voice/')).length;
const fresh={adult:0,mute:false,voice:true};
const a=await seat('keys',{w:1280,h:800,touch:false,begin:false,save:fresh});ok('it asks',await a.until("!$('adults').hidden",12000)>=0);
await nap(1200);ok('nothing to hear before the answer',await a.run("!talk.on&&!talk.busy&&!arrived&&ac?.state!=='running'"),V()+' recordings are ready, none is playing');
await a.press('Space');await nap(150);ok('a key does not start the game',await a.run('!arrived'));
await a.press('Tab');await a.press('Tab');await a.press('Tab');ok('Tab stays inside the question',await a.run("$('adults').contains(document.activeElement)"));
await a.run('document.activeElement.blur()');await a.press('ArrowRight');ok('the arrows choose an answer',await a.run('document.activeElement.textContent')==='Yes',await a.run('document.activeElement.textContent'));await a.press('Enter');await nap(120);
ok('then comes the sum',/What is \d+ x \d+/.test(await a.run("$('at').textContent")),await a.run("$('at').textContent.split('\\n')[1]+' '+[...$('picks').children].map(b=>b.textContent)"));
const right=p=>p.run("(()=>{const[x,y]=$('at').textContent.match(/\\d+/g).map(Number);return[...$('picks').children].findIndex(b=>b.textContent==x*y)})()");
let i=await right(a);await a.run(`$('picks').children[${i}].focus()`);await a.press('Enter');ok('the right answer opens the door',await a.until('arrived',2500)>=0);
ok('and he has something to say',await a.until("talk.on&&LINES.grown.includes(talk.s)",2500)>=0,await a.run('talk.s'));ok('with his voice',await a.until("true",10)>=0&&(await nap(800),V()>0),V()+' recordings fetched');ok('the sound runs',await a.run("ac?.state")==='running');
await a.run('location.reload()');await nap(400);ok('a reload does not ask again',await a.until("!$('begin').hidden",12000)>=0&&await a.run("$('adults').hidden"));
// a wrong answer
await a.run("sessionStorage.removeItem('crabtower.adult');location.reload()");await nap(400);await a.until("!$('adults').hidden",12000);await a.run("$('picks').firstChild.click()");i=await right(a);await a.run(`$('picks').children[${(i+1)%4}].click()`);await nap(200);
ok('a wrong answer locks the door',/locked\nfor (60|59) seconds/.test(await a.run("$('at').textContent"))&&await a.run("$('picks').children.length")===0,(await a.run("$('at').textContent")).split('\n').join(' '));
await a.run('location.reload()');await nap(400);await a.until("!$('adults').hidden",12000);await nap(200);ok('loading the page again does not help',/locked/.test(await a.run("$('at').textContent")));
await a.run('save.wait=Date.now()+900;store()');await nap(1700);ok('after the minute it asks again',/18 or over/.test(await a.run("$('at').textContent")));
await a.run("$('picks').lastChild.click()");await nap(100);ok('under 18: a friendly no',/when you are 18/.test(await a.run("$('at').textContent"))&&await a.run('!arrived'),(await a.run("$('at').textContent")).split('\n').join(' '));await a.shot('gate-no.png');await a.close();
// remembering, fingers, sound off
const b=await seat('phone',{begin:false,save:{...fresh,mute:true}});await b.until("!$('adults').hidden",12000);await nap(200);const tapOn=async js=>b.tap(...await b.run(`(()=>{const r=(${js}).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()`));
ok('it asks with the sound off too',await b.run('!arrived'));await tapOn("$('picks').firstChild");await nap(150);await tapOn("$('mind')");ok('"Don\'t ask me again" can be switched on',await b.run("$('mind').textContent")==="Don't ask me againOn",await b.run("$('mind').textContent"));i=await right(b);await tapOn(`$('picks').children[${i}]`);ok('fingers work as well',await b.until('arrived',2500)>=0);ok('and it is kept',await b.run("JSON.parse(localStorage.getItem('crabtower.v1')).adult")===2);
await b.run("sessionStorage.removeItem('crabtower.adult');location.reload()");await nap(400);ok('next time it starts without asking',await b.until('arrived',12000)>=0);
await b.run("sheet('set')");const row=await b.run("[...$('rows').querySelectorAll('button')].map(b=>b.textContent).join(' | ')");ok('the settings have a switch for it, and none for the jokes',/Age check/.test(row)&&!/joke/i.test(row),row);
await b.run("[...$('rows').querySelectorAll('button')].find(b=>/Age check/.test(b.textContent)).click()");ok('switched on again',await b.run("save.adult")===0,await b.run("$('about').textContent"));await b.close();
// a controller
const c=await seat('pad',{w:1280,h:800,touch:false,begin:false,save:fresh,before:"window.PAD={buttons:Array.from({length:17},()=>({pressed:false,value:0})),axes:[0,0,0,0],connected:true,index:0,mapping:'standard',id:'pad'};navigator.getGamepads=()=>[PAD];"});await c.until("!$('adults').hidden",12000);
const push=async n=>{await c.run(`PAD.buttons[${n}].pressed=true`);await nap(120);await c.run(`PAD.buttons[${n}].pressed=false`);await nap(120)};await push(0);ok('a controller: the first button only chooses',await c.run('!arrived')&&await c.run("document.activeElement.textContent")==='Yes',await c.run("document.activeElement.textContent"));await push(0);ok('the second one answers',/What is/.test(await c.run("$('at').textContent")));
i=await right(c);await push(15);for(let k=0;k<8&&await c.run("[...$('picks').children].indexOf(document.activeElement)")!==i;k++)await push(15);await push(0);ok('and it gets in',await c.until('arrived',2500)>=0);
t.end();
