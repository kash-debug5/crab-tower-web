/* ---------- privacy ---------- */
// The privacy policy is written here, once. The game shows it under Settings, Privacy, and Tools/make-pages.mjs turns it into
// the web pages that the App Store asks for, so they always say the same. {erase} is worded differently on the web.
// Who publishes the game and where players can write to. The web pages need both. Address and phone only go on the support
// page, for places where the law asks for them.
const OWNER={name:'',mail:'',address:'',phone:''};
const POLICY={date:'27 December 2026',ask:'Questions or requests? Open the game\'s page in the App Store and tap App Support.',parts:[
  ['In short','No ads, no tracking, no cookies and no in-app purchases. You need no account to play, and we collect no data about you.'],
  ['On this device','Your scores, pearls, outfits, goals, achievements, settings and a recording of your best climb stay on this device, and in your own backup if you make one. Once you have answered whether your scores may go on the world leaderboards, that answer is kept here too, with your Game Center player ID. All of it is kept until you erase it or delete the game.'],
  ['World leaderboards','Only if you say yes. Then your best scores, your scores from the daily tower and your achievements go to Apple\'s Game Center. Everyone who plays can see the scores there with your Game Center name and picture, and so can we. Who sees your achievements is up to your Game Center settings. Apple keeps all of it under its own privacy policy. You can stop at any time in Settings: whatever is new then stays on this device.'],
  ['Races with friends','Devices close to each other talk directly, without a server. They send a crab name from a fixed list, an outfit, where the crab is and what he says. None of it is kept.'],
  ['Adult jokes','They start switched off, and turning them on takes an age check. On newer devices Apple asks whether you want to share your age range. On others there is a question for grown-ups. The game only learns whether you are 18 or over, and keeps nothing but the switch.'],
  ['Children','We collect no data about children either. While a child\'s Game Center account is signed in, adult jokes stay off, and a grown-up has to agree before a score goes on the world leaderboards.'],
  ['Deleting your data','{erase} deletes everything the game has stored on this device. To have your scores taken off the world leaderboards, write to us with your Game Center name. We use your message only to answer you.'],
  ['Good to know','The crab\'s voice is computer-made and copies no real person. Apple\'s standard licence for apps applies to this game.']
]};
const contact=()=>OWNER.name&&OWNER.mail?`Crab Tower is made by ${OWNER.name}.\nQuestions and requests: ${OWNER.mail}`:POLICY.ask;
function papers(){
  const add=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e},parts=[...POLICY.parts,['Contact',contact()]];
  $('policy').replaceChildren(...parts.flatMap(([h,t])=>[add('h3',h),add('p',t.replace('{erase}','The button below'))]),add('p','Last changed '+POLICY.date+'.'));
  doubt(false);
}
// Erasing takes two taps, because there is no way back.
function doubt(on){$('policy').hidden=$('erase').hidden=on;$('sure').hidden=!on;$('sheet').scrollTop=on?0:1e6}
function erase(){
  sfx.no();hush();
  if(bridge().erase)native('erase','all');                    // the app forgets everything and loads the game afresh
  else{try{for(const k of[KEY,GHOST])localStorage.removeItem(k)}catch(e){}location.reload()}
  acting=true;                                                                       // nothing may be saved any more
}
$('erase').onclick=()=>{sfx.tap();doubt(true);$('keep').focus()};                   // so pressing Return twice erases nothing
$('keep').onclick=()=>{sfx.tap();doubt(false);$('erase').focus()};$('gone').onclick=erase;
