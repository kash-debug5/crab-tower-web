// Tests games with friends, the question for the age, zooming and how the pages look:   node tools/playtest.mjs  (about ten minutes)
// Or only some of it:                                                         node tools/playtest.mjs room race
//   room: codes, four seats, reloads, goodbyes      race: whole races        duel: two players climb, on a good line and a bad one
//   talk: he finishes every line, with his real voice
//   trouble: lines that break, hidden tabs          strangers: garbage       keys: the friends' page without a mouse
//   age: the question at the start                  small, middle, big: the pages on every kind of screen
//   zoom: fingers, trackpads and keys that try to enlarge the page       tiny: windows that are too small or much too big
//   others: browsers that can do less than Chrome, one after the other and then in a race
//   pc, phones, tablets: the whole game on one device after the other, 45 in all
//   climb: a robot climbs every tower layout, see there
//   online: one race over the public PeerJS server. Only runs if you ask for it, because it is the only part that needs the internet.
import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const ALL=['climb','room','race','duel','talk','trouble','strangers','keys','age','small','middle','big','zoom','tiny','others','pc','phones','tablets'],FILE={small:'screens',middle:'screens',big:'screens',tiny:'zoom',pc:'devices',phones:'devices',tablets:'devices'},ask=process.argv.slice(2),bad=[];
for(const part of ask.length?ask:ALL){
  console.log('\n'+part);const file=fileURLToPath(new URL(`playtest/${FILE[part]||part}.mjs`,import.meta.url));
  if(spawnSync(process.execPath,[file,part],{stdio:'inherit',timeout:120000}).status)bad.push(part);
}
console.log(bad.length?`\nSomething is wrong in: ${bad.join(', ')}`:'\nEverything is fine.');process.exitCode=bad.length?1:0;
