/* ---------- privacy ---------- */
// The privacy policy, shown under Settings, Privacy. It has to stay true, so change it whenever the game starts to keep or send
// something new.
const POLICY={date:'28 December 2026',ask:'Questions or requests? Open an issue at github.com/kash-debug5/crab-tower-web.',parts:[
  ['In short','No ads, no tracking, no cookies and nothing to buy. You need no account to play, and we collect no data about you.'],
  ['Adults only','The crab swears and tells filthy jokes, so this game is for people of 18 and over. It asks for your age before it starts. Your answer goes nowhere. This browser only remembers that you passed, until you close the tab, or for good if you switch the question off.'],
  ['In this browser','Your scores, pearls, outfits, goals, achievements, settings and a recording of your best climb are kept in this browser, on this device only. The game\'s own files are kept here too, so that it can start without internet. All of it stays until you erase it or clear this site\'s data. Some browsers also clear it by themselves when you have not visited for a while.'],
  ['Games with friends','Two devices that have never met need somebody to introduce them. So when you open a game or enter a code, your browser contacts the free server of the PeerJS project and a server of Cloudflare. Both see the internet address of your device, and they handle it under their own privacy policies.\nAfter that the devices talk directly to each other, and encrypted. They have to know each other\'s internet address for that, so only play with people you trust. What they send is a made-up name, the outfit and the position of your crab, and which of his lines he says. You cannot write to each other, and nothing of it is kept.'],
  ['The website','As on any website, the company that runs the web server sees the internet address of your device and which browser you use. It handles them under its own privacy policy. As long as you play alone, the game sends nothing about you, and it contacts no other company.'],
  ['Children','This game is not for children, and we collect no data about them either.'],
  ['Deleting your data','{erase} deletes everything the game has stored about you and your climbs in this browser. The game\'s own files go when you clear this site\'s data.'],
  ['Good to know','The crab\'s voice is computer-made and copies no real person.']
]};
function papers(){
  const add=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e},parts=[...POLICY.parts,['Contact',POLICY.ask]];
  $('policy').replaceChildren(...parts.flatMap(([h,t])=>[add('h3',h),add('p',t.replace('{erase}','The button below'))]),add('p','Last changed '+POLICY.date+'.'));
  doubt(false);
}
// Erasing takes two taps, because there is no way back.
function doubt(on){$('policy').hidden=$('erase').hidden=on;$('sure').hidden=!on;$('sheet').scrollTop=on?0:1e6}
function erase(){
  sfx.no();hush();
  if(bridge().erase)native('erase','all');                    // the app forgets everything and loads the game afresh
  else{try{for(const k of[KEY,GHOST])localStorage.removeItem(k);for(const k of Object.keys(sessionStorage))if(k.startsWith('crabtower.'))sessionStorage.removeItem(k)}catch(e){}location.reload()}
  acting=true;                                                                       // nothing may be saved any more
}
$('erase').onclick=()=>{sfx.tap();doubt(true);$('keep').focus()};                   // so pressing Return twice erases nothing
$('keep').onclick=()=>{sfx.tap();doubt(false);$('erase').focus()};$('gone').onclick=erase;
