// Tests games with friends, the question for the age and how the pages look:   node tools/playtest.mjs           (about four minutes)
// Or only some of it:                                                         node tools/playtest.mjs room race
//   room: codes, four seats, reloads, goodbyes      race: whole races        duel: two players climb, on a good line and a bad one
//   trouble: lines that break, hidden tabs          strangers: garbage       keys: the friends' page without a mouse
//   age: the question at the start                  small, middle, big: the pages on every kind of screen
//   online: one race over the public PeerJS server. Only runs if you ask for it, because it is the only part that needs the internet.
import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const ALL=['room','race','duel','trouble','strangers','keys','age','small','middle','big'],ask=process.argv.slice(2),bad=[];
for(const part of ask.length?ask:ALL){
  console.log('\n'+part);const screen=['small','middle','big'].includes(part),file=fileURLToPath(new URL(`playtest/${screen?'screens':part}.mjs`,import.meta.url));
  if(spawnSync(process.execPath,[file,...screen?[part]:[]],{stdio:'inherit',timeout:120000}).status)bad.push(part);
}
console.log(bad.length?`\nSomething is wrong in: ${bad.join(', ')}`:'\nEverything is fine.');process.exitCode=bad.length?1:0;
