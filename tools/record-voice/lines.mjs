// Prints every line the crab can say, with the moment it belongs to. record.py reads this.
import {readFileSync} from 'node:fs';import vm from 'node:vm';
const js=n=>readFileSync(new URL('../../js/'+n,import.meta.url),'utf8'),lines=vm.runInNewContext(js('jokes.js')+';LINES');
const soups=[...js('core.js').split('const SOUPS=')[1].split('];')[0].matchAll(/name:'([^']+)'/g)].map(m=>m[1].toLowerCase());
const out=[],seen=new Set(),add=(text,key,i)=>{if(!seen.has(text)){seen.add(text);out.push({text,key,i})}};
for(const k in lines)lines[k].forEach((t,i)=>t.includes('{soup}')?soups.forEach(s=>add(t.replaceAll('{soup}',s),k,i)):t.split('|').forEach((s,j)=>add(s,j?'answer':k,i)));
add('Is this thing on?','settings',0);
console.log(JSON.stringify(out));
