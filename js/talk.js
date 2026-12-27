/* ---------- talk ---------- */
// Everything the crab says: clean lines first, then lines for grown-ups, which are only ever used while adult jokes are on.
// The jokes themselves are in jokes.js.
const LINES={...JOKES,
  // what he does after a joke, and after a double meaning
  laugh:[['Ha ha ha!','Ha ha ha ha ha!','Hee hee hee!','Ha ha ha! Gets me every time.','Bwa ha ha ha!','Ah ha ha ha!',"Ha ha ha! Oh, I'm good.","Hee hee hee! I've still got it.","Ha ha ha ha! Write that one down!","Hee hee! I've been saving that one.","Ha ha ha! Even my legs are laughing.","Bwa ha ha! I'm wasted on soup.","Hee hee hee hee!","Ah ha ha! Too good!"],['Heh heh heh heh!',"Ha ha ha! Oh, I'm going to hell.",'Bwa ha ha! Filthy.',"Ha ha! Oh, that's awful. Ha ha ha!","Bwa ha ha ha! I need a drink.","Hee hee hee! Put that on my gravestone.","Ha ha ha! Bloody hell, I'm funny."]],
  smirk:[[],["Ha ha ha! What? What did you think I meant?","Hee hee hee! You've got a dirty mind.","Ha ha ha! Don't look at me like that.","Bwa ha ha ha! I saw you smile.","Ha ha ha! Get your mind out of the gutter.","Hee hee hee! I'm talking about cooking. Mostly.","Ha ha ha! Shame on you.","Hee hee hee! Go and wash your ears.","Bwa ha ha! Your face!","Ha ha ha! You went there. Not me.","Hee hee! Somebody needs a cold shower.","Ha ha ha! Completely innocent, that one.","Heh heh heh heh! Naughty."]],
  // every so often a joke falls flat: crickets, and then this
  crowd:[["Tough crowd.","Nothing? That one took me a week.","I'll wait. You'll get it.","That one killed in the rock pool.","Wow. I can hear the soup.","My mum laughed at that. Once.","Is this thing on?"],["Tough bloody crowd.","Nothing? I've had more laughs at funerals.","Fine. My ex never laughed either."]],
  // said to the player in the quiet stretches of a climb
  banter:[[
    "Be honest. Have you ever climbed anything?","You're doing great. I'm lying, but you're doing great.","Do you talk to all your dinners this much?",
    "Quick question. Are you steering, or is it the cat?","My left claw thinks you're brilliant. My right claw has seen you play.","Is this your first tower? It's fine. It shows.",
    "If we make it, I'm telling everyone I did it alone.","What's the plan? I'm hearing nothing. Love that for us.","I've got ten legs and you're managing none of them.",
    "Unpopular opinion: gravity is a bit much.","Hot take: the soup started it.","Tell me you've never climbed without telling me you've never climbed.",
    "Could I beat a swan in a fight? Spiritually, yes.","Stairs are just lazy ladders. Think about it. Not too hard.","Soup is just wet lunch. And I refuse to be lunch.",
    "How do fish know it's Monday? They don't. That's why they're happy.","I'm not lost. I'm exploring with confidence.","Did you just sneeze? That jump looked like a sneeze.",
    "I'd high five you, but you'd lose the hand.","If you drop me, I'm telling your mum.","Do you even like me, or am I just red?",
    "Fun fact: I'm not a strong swimmer. We don't talk about it.","What's seven times eight? Quick! See? Pressure's horrible.","You've got lovely thumbs. Use them faster.",
    "I once beat a clam at chess. He never opened.","Somebody's getting a big head. Relax, it was one ledge.","Can crabs get dizzy? Asking for a crab.",
    "This is the highest I've ever been. I'm fine. Everything's fine.","I bet you press the lift button twice.","Skill issue? No, no. Thumb issue.",
    "I was told there'd be a lift.","Do you think gulls have hobbies? Besides me?","Keep going. If you stop, I'll have to think about my life.",
    "Say something nice about me. I'll wait. Wow. Okay.","My mum thinks I'm a dentist. Please don't ruin this.","You're the brains of this operation. That's why I'm worried.",
    "I'm not scared of heights. I'm scared of you near heights.","How many crabs does it take to climb a tower? One, and a very patient friend.","We're a team. I climb, you panic.",
    "A horse has one toe on each foot. I just thought you should know.","I've seen barnacles with quicker reflexes. They send their love.","Your thumbs and my legs should really talk to each other.",
    "Are we there yet? Are we there yet? Are we there yet?","If I had shoulders, you'd be a weight on them.","You're my favourite person. You're the only person. But still."],[
    "You play like my ex kisses. No rhythm and far too much thumb.","Are you drunk, or is this the good version?","I've had one-night stands with better hand-eye coordination.",
    "Jump, you beautiful idiot.","What the hell was that? No, seriously. Talk me through it.","You're on the toilet right now, aren't you? Respect.",
    "I'd call that jump shit, but shit lands better.","Is this what you're doing instead of texting them back?","My nan climbs faster than this, and we scattered her in March.",
    "I'm going to need you to sober up by about fifteen percent.","If I die tonight, delete everything. Especially the folder called Taxes.","You've got the reflexes of a sofa. A really stoned sofa.",
    "Hot take: naps are just free drugs.","Is it cheating if I flirt with the chef? Asking for survival reasons.","You ever cried in a car park? No? Just me, then. Great. Keep climbing.",
    "I look amazing from down there. Don't lie. You looked.","Bloody hell, we're high. Not like that. Well. A bit like that.","Your driving test must've been a pity pass.",
    "Last time I was this sweaty and scared, I was getting married.","If you drop me, I'm haunting your bathroom.","I've made some awful decisions, and one of them is holding the phone.",
    "Do you kiss your mother with those thumbs?","I don't need luck. I need a stiff drink and a new pilot.","You know what's sexy? Confidence. You know what isn't? That jump.",
    "My horoscope said avoid idiots. Then you downloaded me.","I've seen better climbing from a drunk uncle on a bouncy castle.","Focus! Go to your happy place. Bloody hell, put some clothes on.",
    "I'd trust you with my life. I just wouldn't trust you with my drink.","If this goes wrong, tell my wife I was brave. Tell my girlfriend I was rich.","Hear me out. What if we just punched the soup?",
    "Do I look fat in this shell? Careful. I've got claws and trust issues.","That wasn't a jump. That was a cry for help.","You're not bad at this. You're shit at it, in a lovely way.",
    "I've been ghosted by better players.","This tower has more levels than my divorce.","Unpopular opinion: you should be paying me for this shit.",
    "Tell me you're single without telling me. Oh wait. You're playing this at night.","Could I fight a gorilla? Mate, I'd be engaged to the bastard by Tuesday.",
    "Press the big red button and I go straight up. My wife's been looking for that button for years.","Left a bit. Right a bit. Yes! There! Oh, you've lost it again. Typical.","Harder! Faster! Don't stop! What? I'm talking to your thumbs.",
    "Your thumb's been on me all night and you haven't even asked my name.","Slow down. It's not a race. Let's get to the top together.","Use both hands. There you go. Isn't that better for both of us?",
    "Don't just sit there holding it. Do something with it!","Ooh, that's a firm grip. Somebody's had practice.","Don't you dare finish without me. That's just rude."]],
  start:[['Right. Cardio.','Up we go. Sideways.','Who puts a tower in soup?','I stretched for this. Once.','Last one up is dinner!','Legs, all ten of you, with me!'],["I'm too sober for this.","Let's get the hell out of here.",'Who built this bloody tower?','Hold my beer.',"Let's see if you can get it up. The crab, I mean."]],
  // the daily tower: at the start and at its lamp. And a new achievement
  daily:[['One tower for the whole world today. No pressure!','Everyone on Earth is climbing this one. Smile!',"Today's tower! Fresh from the oven."],['One tower for the whole bloody world. Let\'s show them who\'s boss.','Everybody gets this tower today. Most of them are crap at it.']],
  dayup:[["Today's tower, done! I'm taking the rest of the day off.",'The whole world climbed this one. But who did it sideways? Me!'],["Done for today! The pub's open somewhere."]],
  feat:[['An achievement! Frame it! Frame me!','Somebody write this down. I was brilliant!','I did a thing! A big, shiny thing!'],["An achievement! And they said I'd amount to bugger all."]],
  hot:[['Is it hot in here or is it dinner?','That soup looks faster. Is it faster?',"I don't like how it smells of me."],['Who turned the damn heat up?','That soup is moving like hell!']],
  gull:[['Rude!','Feathery menace!',"I'm telling the pigeons!",'Not the face!','Chip thief!'],['You winged bastard!','Damn flying rat!','Piss off, chicken!','Oi! Feathered arsehole!']],
  urchin:[['Ow! Who left that there?','Right in the toes. All ten.','That is not a cushion!',"Spiky! It's spiky!"],['Ow, my ass!','Son of a beach!','Shit, that stings!','Ow! That is not where that goes!']],
  cog:[['Health and safety!','That came out of nowhere!','My lucky dent!'],['What the hell, gravity?','Who dropped that, dammit?']],
  pan:[['Pan-demonium!','I felt that in my shell.','Bad cook! Bad!'],['Who the hell throws a pan?','Go fry yourself!']],
  soup:[['HOT! Hot hot hot!','My good side!','Too much pepper!','Nope! Nope nope nope!',"I'm not a bath person!"],["Shit, that's hot!",'My ass is al dente!','Holy shiitake!','Bloody hell, onions!',"It's in all my crevices!"]],
  chef:[['You call that a hat?','That ladle has seen things.',"I'm off the menu, pal!"],['Come get some, soup boy!','Nice hat, dickhead!']],
  order:[['Order up!','Compliments to the chef!','Taste my tiny feet!'],['Eat that, you salty git!','Kiss my claws!',"Who's on top now, chef?"]],
  stomp:[['Boop.','No chips for you!','Air traffic control!','Boing. Sorry. Not sorry.'],['Get plucked!','Later, bird brain!',"That's for 2019, bitch!",'Ooh, bouncy! Same time tomorrow?']],
  spring:[['Whee! Do it again!','I regret nothing!','Mum, look!'],['Oh shiiiiit!','Holy craaab!','Whoa! Buy me a drink first!']],
  close:[['Too close!','I smelled garlic!','I saw a crouton up there!'],['I nearly crapped a pearl!','That was too damn close!',"That's the closest I've come in months!"]],
  rave:[['This is my jam!','Everybody do the me!','Ten left feet, zero shame!'],["Shots! Shots! Shots!","I'm a bloody legend!",'Grab something and shake it!']],
  floor:[['Nice view. Bad smell.','I can see my rock from here!','Flag! I love a flag.'],['Halfway to the bar.','Suck it, stairs!','Still up, and not a single pill!']],
  low:[["I've had better Mondays.",'Tell my mum I was tall.','One heart. No pressure.'],['Oh crap, oh crap, oh crap.',"I'm too pretty to die, dammit!","Be gentle. I'm very tender."]],
  idle:[["Take your time. I'm only boiling.",'Are we posing? I can pose.','Hello? Is this thing on?','My legs have legs. Use them.'],['Move your ass. Mine is cooking.','Did you go for a wee?','Is that it? I was just getting warm.']],
  shell:[['Finders, pinchers!','Shiny! Mine!'],['Hell yes, shiny!']],
  gold:[['Golden nugget!',"I'm rich! In feathers!"],["I'm filthy rich, baby!"]],
  power:[['Ooh, shiny powers!','Science!'],['Now we are bloody talking!']],
  // last words: when the soup gets him, and when anything else does
  boiled:[['How could you let me die so easily?',"Don't you love me enough?",'Please don\'t eat me!',"Don't boil me! I'm ticklish!",'I trusted you. With all my legs.','I thought we had something special.','You let go of the button, didn\'t you?','No butter! Promise me, no butter!',
    'And you call yourself my best friend?','You didn\'t even say goodbye.','I had plans on Tuesday!','This is how you treat family?','Were you even looking at me?','Not the {soup}! Anything but the {soup}!','Tell my mum I was delicious.',"I'm a friend, not a flavour!"],[
    'Shit! Shit! Hot shit!','What the fuck was that?',"Oh, for fuck's sake!",'You bastard, you let me boil!','Fuck this {soup}!','Son of a bisque! No, sod it. Son of a bitch!','You had one fucking job!',"Holy shit, there's onions in it!",
    'Bollocks! Boiled bollocks!','Are you shitting me? Soup? Again?',"Well, I'm screwed. And seasoned.",'Damn it! Damn you! Damn the chef!','My ass is bloody al dente!',"Piss off, carrot! I'm dying here!",'Fuckity fuck, that is spicy!','I hope you choke on me, you absolute arse!',"I'm hot, I'm wet and I'm bloody furious!"]],
  die:[['I was two weeks from retirement!','Avenge me. Or don\'t. I\'m not bossy.','Water my seaweed!','I blame the stairs. There are no stairs.','You promised to look after me!','Tell the kelp I loved her.','Is that a light? Oh. It\'s the fridge.','I expected better from both of us.'],[
    'Well, shit.','At least I die drunk.','Tell my ex I looked hot.','Killed by that? How bloody embarrassing!','Oh, you useless git!','Screw this, I want a lawyer!','Balls. Absolute balls.','That was your fault, dumbass!',"Finished already? It's fine. Happens to everyone."]],
  win:[["I'm on top of the world! It's sticky up here.",'Somebody get the light. Oh. That was me.','I did it! We did it! Mostly me!'],["Drinks are on the chef!","I'm the king of the bloody world!",'Phew! Was it good for you too?']],
  buy:[['Ooh, very slimming.','I look expensive.','Do I look rich? Be honest.'],["Hot damn, I'm gorgeous.",'I look bloody fantastic.','Does this make my claw look bigger?']],
  // the world leaderboard: asking the player to sign in, and once they have
  join:[['Psst! Sign in, up at the top. I want to be famous.',"There's a world ranking, you know. Sign in and make my mum proud.",'Sign in! The whole world should see how you treat me.'],['Sign in, mate. The whole bloody world needs to see this.',"Sign in. I didn't get naked for an audience of one."]],
  welcome:[["We're in! Now the whole world can watch you drop me.","We're in! Somebody tell my mum I'm international."],["We're in! Don't screw this up in front of the whole world."]],
  grown:[["Ooh, a grown-up. Fancy."],["Finally. I've been holding in so much shit."]],
  // races with friends: in the waiting room, at the start and in the quiet stretches
  // roasts, for a player who gives him a reason. fall: drops a lot. stuck: gets nowhere. clumsy: two hearts in a row.
  roast:[["I've met barnacles with better reflexes.",'Are you steering with your elbows?','Is your screen on? Just checking.',"I've seen seaweed with more ambition.",'Even the soup feels sorry for us.',"You play like you've got flippers.",'Somewhere, a tutorial is crying.',
    'Did you lose a bet, or is this just you?',"I'm the one with claws. What's your excuse?",'That was brave. Not good. Brave.','Bold plan! Terrible, but bold.',"I've got ten left feet. What have you got?",'Try using your thumbs. Both of them.',"If this was a cooking show, we'd be winning.","We're making history. The sad kind."],
    ["I've seen drunk pigeons climb better than this shit.",'Are you playing with your arse? Be honest.',"You couldn't climb a kerb, mate.","For fuck's sake, I'm carrying this whole relationship.",'Put the beer down. Both hands. Thank you.','Is this your first day with thumbs, you muppet?',
    "I've had hangovers with more direction.",'You play like shit, but with such confidence.','Bloody hell. Delete me. Do the decent thing.','That was so bad, I sobered up.']],
  fall:[['Up! The other down!','Gravity sends its thanks.','We live at the bottom now. Nice place.','You missed. The ledge was huge.','That ledge was right there. It waved!',"I'm a crab, not a lift. Stop going down!",'Falling with style? No. Just falling.','The floor called. It says welcome back.'],
    ['Up, you absolute doughnut! Up!','You go down faster than I do on a Friday.','Oh good, the bottom. My favourite shithole.','That ledge was as big as my arse!','Stop falling, you clumsy bastard!']],
  stuck:[['Same ledge again? Shall we hang curtains?',"I've named this ledge. We live here now.",'Are we stuck, or is this art?','Moss climbs faster than this.','I can hear the soup yawning.',"There's a jump button. It's not a decoration.",'Paint dries faster than we climb.'],
    ['Are you busy with your other hand, or what?',"I've had shits that moved faster.",'Same bloody ledge. I should vote here.','Do something! Anything! Even something stupid!',"I'll die of old age here, you lazy sod."]],
  clumsy:[["You're collecting bruises. Mine!",'Did you aim for that? Be honest.','There was one thing to avoid. One!',"That's twice! Is it a hobby?",'The danger goes around us. Not through me!',"I'm not a pinball!"],
    ['Ow! Ow! Are you paid to get me killed?',"That's two, dickhead! Are you collecting them?","Dodge, you muppet! It's one bloody button!",'Why not just kick me in the pearls?']],
  // said after his last words, when the climb was a bad one. quick: over in no time. again: the same spot as last time. retry: off we go once more.
  flop:[["I've had sneezes that lasted longer.","The chef didn't even get to salt me.",'That was the trailer, right? Not the film?','We peaked at the start button.',"I'd say good game, but I was there.",'At least the soup had fun.','My expectations were low. You dug.','I want a word with your thumbs.','Please tell nobody I was with you.'],
    ['That was shorter than my last relationship, and just as sad.',"I've lasted longer in bed, and I was asleep.",'What a load of bollocks. Proud of you.','Well, that was a shitshow. Short, though.','I faked it. The whole climb. I felt nothing.','Go on, blame the lag, you coward.',"You didn't lose. You pissed it away."]],
  quick:[["Was that it? I hadn't finished stretching!","I've had baths that took longer. And they were soup.",'Speedrun! Wrong direction.','Blink, and you miss us.','That was a snack, not a meal.','New record! For giving up.'],
    ["That's it? My ex warned me about people like you.","Done already? That's what she said.",'Seconds! You lasted bloody seconds!',"I hadn't even got my shell off yet."]],
  again:[["The same spot! They'll put up a plaque.",'We die here so often, I get mail here.','Again? The soup knows my name now.',"I'm starting to think it's not the tower.",'This bit again. I packed a lunch.'],
    ['Same spot, same arse, same soup.','Again? Are you doing this on purpose, you sadist?',"You've killed me here so often, it's a bloody hobby."]],
  retry:[['Back for more? I like your courage. Only that.','This time with your eyes open, please.',"Round two! Let's lower our expectations.",'Okay. Same crab. Better thumbs.',"Did you practise? Don't lie to me.","I believe in you. It's a very small belief."],
    ['Round two. Try not to be shit this time.','Right, you beautiful disaster. Again.',"I've had a drink. Now you look skilled."]],
  // the ghost of the best climb. lead: he overtakes it. trail: it overtakes him. flag and lag: who was first at a flag. poof: where it ended. slay: he got further.
  meet:[["See that ghost? That's our best climb. Beat it!","That's me on my best day. I hate him. Go!","We're racing our own ghost! Don't lose to a dead crab.","Look, it's us, but good. Catch him!"],["See that ghost? That's us, sober. Beat the bastard!","Look, it's us on our best day. Smug git. Get him!"]],
  lead:[['Bye bye, old me!','Eat my bubbles, yesterday!',"Look at us! We're better than us!",'Boo! Ha! I scared a ghost!','Too slow, see-through!'],['Suck my bubbles, dead boy!','Out of the way, you transparent tosser!','You can haunt my big red arse!']],
  trail:[["We're losing to a memory!","He's dead, and he's still faster than you.","You're being beaten by yourself. From before.",'The ghost waved at me. Rudely.','Even our past has moved on.'],["We're losing to a dead bloke. Bloody brilliant.","He's got no pulse and better thumbs, you muppet.",'Look at that smug, see-through prick go.']],
  flag:[["First at the flag! Ghosts can't hold flags anyway.",'We beat us! Well done, us!',"The ghost is furious. He's gone all white."],['First! In your pale, dead face!','Boo yourself, you slow bastard!']],
  lag:[["The ghost was here first. He's bored.",'Second place. Out of you and you.',"He had time for a nap, and he's dead!"],['He waited so long, he haunted the place. Move your arse!',"Beaten by yourself. That's a new low, mate."]],
  poof:[["And that's where we died. Memories!","Pop! That's the end of him. Don't copy that.",'Into the soup. Typical me.'],["And that's where we died. What a shit way to go.",'Pop! Off he fucks. Again.']],
  slay:[["We beat the ghost! He's dead to me. Again.",'Past the ghost! Rest in pieces, old me!',"We got further than the ghost! I can see my future. It's not soup!"],['We killed the ghost! Twice dead, the smug git!',"We beat the ghost! I could kiss you. I won't. You're sweaty."]],
  alone:[['Come on! Who wants to lose to a crab?','Hello? I would like to beat somebody, please.','Get a friend. I need someone to laugh at.'],['Come on, who wants their arse kicked?',"Find me a victim. I'm in the mood."]],
  joined:[['Ooh, fresh shrimp!','A rival! I can smell the fear.',"Welcome! You'll hate it here."],['Fresh meat! Hello, gorgeous.',"Look who's here to get their arse kicked."]],
  ready:[['Last one up is soup of the day!',"I've seen snails with better legs. Let's go!",'Look at your little legs! Ready to lose?','No shoving! Well, a little shoving.',"I don't race to win. I race to gloat."],
    ['Last one up is a soggy little bastard!',"I'm going to kick your arse. With ten legs.","I've had three beers and I'll still beat you.",'Hope you like the view of my arse!','Kiss my shell goodbye, losers!']],
  taunt:[["Do you need a map? It's up!","My gran climbs faster, and she's a fossil!","I could do this with my eyes shut, if I had eyelids.",'Is that your top speed? Bless you.',"Don't look up. It's just me, winning.","I'm not saying you're slow, but the soup just yawned.",'Want a head start? Too late!',
    'I trained for this. I walked to the fridge twice!','You climb like a potato!',"First place is mine. I've already named it.","I'd wait for you, but I don't want to.",'Are you stuck, or is that your strategy?',"Smell that? That's the smell of second place.",'You bring the bowl, the soup brings the you!'],
    ["You climb like you're still drunk!",'Move your arse, or the soup will!',"I've had hangovers faster than you.","Is that all you've got? That's what she said.","You're going down! And not in the fun way.",'My ex finished faster than you, and nobody was happy then either.',"You couldn't climb out of a bloody bathtub!","Keep staring at my behind. It's the closest you'll get.",'I like my rivals like my beer. Flat, and behind me.']],
  // overtaking a friend, and being overtaken
  pass:[['Beep beep! Crab coming through!',"On your left! And your right! I'm wide!",'Bye bye, slowpoke!','Excuse me, winner coming through!',"See you at the top! I'll send a postcard!",'Is this spot taken? It is now!'],
    ['Out of my way, bitches!','Mind your arse, loser coming down!','Eat my dust, you lazy bastard!','I like it on top!',"Was that your top speed? Shit, that's sad."]],
  passed:[['Hey! No pushing in!',"That's cheating! I don't know how, but it is!",'I let you do that!',"Enjoy it. It won't last!",'Come back here, you cheeky shrimp!',"Oh, so that's how it is!"],
    ['Oi! Get back here, you sneaky bastard!','You absolute arse!','What the hell was that?',"Fine! I'll take you from behind!","Oh, you're so bloody dead!"]],
  // the crab trampoline: using a friend, and being used
  hop:[['Thanks for the lift!',"Best trampoline I've ever met!",'Boing! Stay right there!','Nice head! Very springy!','Five stars! Would bounce again!','You make a lovely doormat!'],
    ["Best bounce I've had in months!","Thanks, sexy! Don't move!","Nobody's let me on top in years!","Damn, you're springy!",'Stay just like that! Oh yes!']],
  step:[["I'm a crab, not a trampoline!",'Ow! That was my good head!',"Get off! I'm not a bus stop!",'Do I look like a staircase?','Rude! I was standing there!',"That's the last time I stand still!"],
    ['Oi! Buy me a drink first!','Get your arse off my face!','Who the hell wiped their feet on me?','Bloody hell! Warn me before you mount me!',"I've been used. Again."]],
  // a friend falls in the soup, and he comes back from it himself
  sunk:[['Mmm! Smells like second place!','Enjoy the bath!','One soup to go!',"I'd help, but I'm winning.","That's what you get for looking down!"],['Boil, you bastard!','Did somebody order a hot arse?','Shit, that looked painful. Anyway, bye!',"Soup's on, bitch!"]],
  back:[["I'm back! Did you miss me?","That was a snack break. Now I'm serious.",'I only stopped for soup!'],["Right. Now I'm pissed off.",'That soup was hot as hell, and so am I.','Who the hell lets a guest boil?']],
  first:[["First! I'd like to thank me!",'Winner! Kneel before the crab!',"I'm the king of the tower! Where's my crown?",'Too easy! Same time tomorrow?',"Did you even start? I've been here for ages!",'Victory! It smells of your tears. And garlic.'],
    ['First! Suck on that, losers!','I won! Drinks are on you, you slow bastards!','Number one! Kiss my shiny red arse!','Fastest crab alive! In a tower. Not in bed.',"Hell yes! Who's the daddy now?"]],
  last:[['I want a rematch! And a snack!','I slipped! Everybody saw me slip!','I let you win. You looked sad.','The sun was in my eyes. Both of them.','Best of three? Best of fifty?',"I'm not crying. It's steam."],
    ['Bollocks! Again! Right now!','You cheating bastard! Rematch!','I always finish last. Ladies love it.','Shit! I was distracted by your arse!','I demand a recount, and a bloody big drink.']]
};
const talk={on:false,s:'',t:0,len:0,w:0,quiet:0,next:1.6,n:0,seen:-1,last:'',busy:false,ask:null,fun:false,ha:0,sting:'',hold:0,told:0};
const voiced=()=>!!bridge().say&&save.voice&&!save.mute;
const decks={};
const grownUp=()=>save.adult>0&&(!race.crew.length||race.grown);      // with friends around, only if every one of them has adult jokes on
function line(k){
  const[clean,grown]=LINES[k],adult=grownUp()&&(!clean.length||k==='boiled'||k==='die'||Math.random()<.7),pile=adult?grown:clean,key=k+(adult?'!':'');
  if(!pile.length)return line(k==='wink'?'joke':'laugh');            // a list for grown-ups only: anyone else gets the clean one
  if(!decks[key]?.length)decks[key]=pile.map((_,i)=>[Math.random(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);   // shuffled, so nothing repeats until all are used
  return pile[decks[key].pop()].replaceAll('{soup}',SOUPS[(G.n-1)%5].name.toLowerCase());
}
// Says a line out loud, with a bubble that types itself out.
function say(...lines){
  const text=lines.join(' ');
  Object.assign(talk,{on:true,small:false,s:text,t:0,seen:-1,len:voiced()?3.5+text.length*.11:1.5+text.length*.062,busy:true,quiet:race.on?4:7,fun:false,ha:0,sting:'',hold:0});p.rig.laugh=0;if(race.on&&!race.done)shout(text);
  if(voiced()){native('say',lines.join('\n'));duck(true)}
}
function hush(){if(!talk.on&&!talk.busy)return;talk.on=talk.busy=talk.fun=false;talk.hold=p.rig.laugh=0;$('say').hidden=true;native('say','');duck(false)}
function spoken(){                          // the app calls this when the voice stops
  talk.busy=false;if(talk.on&&talk.fun)return punch();
  p.rig.laugh=0;duck(false);if(talk.on)talk.len=Math.min(talk.len,talk.t+.9);
}
// After a joke comes a sting from the band, with a face to match, and then he cracks himself up. The words stay on screen meanwhile.
// Every eighth joke falls flat instead: crickets, and a word about the audience.
const STINGS={joke:['badum','badum','honk'],wink:['wolf','boing'],confess:['wah']},SECONDS={badum:.8,honk:.55,wolf:1,boing:.6,wah:1.1,crickets:1.7};
const tell=(text,laugh='laugh',sting='')=>{say(text);talk.fun=laugh;talk.sting=sting};
function joke(k){
  save.sum.jokes++;  if(k==='wink'&&!grownUp())k='joke';
  const s=STINGS[k]||[''],flat=k!=='wink'&&s[0]&&++talk.told%8===0;
  tell(line(k),flat?'crowd':k==='wink'?'smirk':'laugh',flat?'crickets':s[Math.floor(Math.random()*s.length)]);
}
function punch(){
  const s=talk.sting,r=p.rig;if(!s)return giggle();
  talk.sting='';talk.hold=SECONDS[s];talk.len=talk.t+talk.hold+.3;duck(false);sfx[s]();
  if(s==='wolf'||s==='boing')r.wink=talk.hold;else if(s==='wah')r.blush=4;else if(s!=='crickets')r.cheer=.45;
}
function giggle(){
  const laugh=talk.fun;if(laugh==='crowd'){const small=talk.small;say(line(laugh));talk.small=small;return}
  talk.fun=false;talk.ha=1;talk.len=talk.t+(voiced()?4.5:1.6);p.rig.laugh=talk.len-talk.t;
  if(voiced()){talk.busy=true;native('say',line(laugh));duck(true)}else sfx.laugh();
}
const learning=()=>!race.on&&save.seen<LESSONS.length&&G.n===1;
// In the quiet stretches of a climb he talks to the player, but not while the soup is at his heels or the chef is in the way.
function smallTalk(dt){
  if(race.on)return taunting(dt);
  if(talk.quiet>0||p.dead||learning()||G.soup-p.y<105||p.y<TOP+130||G.rave>0||(talk.next-=dt)>0)return;
  talk.next=2.5+Math.random()*4;const r=Math.random();if(r<.18)return riddle();
  if(r<.5)(Math.random()<.35?joke:k=>say(line(k)))('banter');else joke(r<.62?'confess':save.adult>0&&r<.88?'wink':'joke');
  talk.small=true;
}
// A remark on what just happened. It cuts off small talk, but he never talks over another remark, and he keeps quiet during the first lesson.
function quip(k,odds=1,rush){
  if(G.mode!=='play'||p.dead||learning()||talk.quiet>(rush?talk.small?9:race.on?2:4:0)||Math.random()>odds)return false;say(line(k));return true;
}
function lastWords(why){
  const k=why==='soup'?'boiled':'die',lines=[line(k)];flub.bad=flop();
  if(flub.bad)lines.push(line(flub.bad));else if(save.adult>0&&why==='soup')lines.push(line(k));     // a bad climb gets a roast, and grown-up soup deaths deserve two
  talk.last=lines.join(' ');say(...lines);
}
/* ---------- roasts ---------- */
// He makes fun of the player, but only for a reason, not all the time, and never in the first lesson. Friends get the trash talk instead.
const flub={falls:[],hits:[],m:0,same:0,since:0,last:0,from:0,low:0,bad:'',grave:null};
const freshStart=()=>Object.assign(flub,{falls:[],hits:[],m:G.topm,same:0,since:G.time,last:G.time-6,from:G.time,low:G.topm});
function roast(k){
  if(race.on||G.time-flub.last<13||!quip(Math.random()<.4?'roast':k,1,true))return false;
  Object.assign(flub,{last:G.time,since:G.time,falls:[],hits:[],same:0});talk.small=true;if(Math.random()<.5)talk.fun='laugh';return true;                  // small: anything urgent may cut in
}
const lately=(list,s)=>{while(list.length&&G.time-list[0]>s)list.shift();list.push(G.time);return list.length};
function landed(l){                         // called before the landing counts
  const m=Math.round(-l.y/10),was=flub.m;flub.m=m;if(race.on)return;
  if(m>G.topm){flub.since=G.time;flub.same=0}
  else if(m<was-4){if(lately(flub.falls,25)>2)roast('fall')}
  else if(m===was&&++flub.same>5)roast('stuck');
}
const jinx=()=>!race.on&&lately(flub.hits,10)>1&&roast('clumsy');          // two hearts in ten seconds
const dawdle=()=>{if(G.time-flub.since>22&&p.y>TOP+130)roast('stuck')};
// Was that a bad climb? The same spot again, over in no time, or nowhere near what this player can do.
function flop(){
  if(acting)return'';const g=flub.grave,time=G.time-flub.from,same=g&&g[0]===G.n&&Math.abs(g[1]-G.topm)<=6;flub.grave=[G.n,G.topm];
  if(race.on||G.beat||learning())return'';
  return same&&time<90?'again':time<22?'quick':G.topm-flub.low<25||G.goal>=800&&G.score<G.goal*.35?'flop':'';
}
// Asks a riddle and leaves the player three seconds to think, counted from the moment he has finished asking.
function riddle(){save.sum.jokes++;const[q,a]=line('riddle').split('|');say(q);talk.small=G.mode==='play';talk.ask={q,a,left:3,asked:false,mode:G.mode}}
function ponder(dt){
  const r=talk.ask,mine=talk.on&&talk.s===r.q;
  if(G.mode==='pause'||view)return;                                 // the clock stops with the game
  if(G.mode!==r.mode||p.dead||!mine&&!r.asked){talk.ask=null;return}
  if(!r.asked)r.asked=voiced()?!talk.busy||talk.t>talk.len-.1:talk.t*34>=r.q.length;
  if(!r.asked||talk.on&&!mine)return;                               // something urgent got in first: the answer follows it
  const n=Math.ceil(r.left);if(mine&&r.left>1&&r.left-dt<=1)sfx.roll();r.left-=dt;talk.quiet=Math.max(talk.quiet,1);
  if(r.left<=0){talk.ask=null;tell(r.a);talk.small=r.mode==='play';return}
  if(mine){talk.len=talk.t+.5;if($('sc').textContent!==String(n)){$('sc').textContent=n;sfx.tap()}}
}
const chat=()=>{
  if(talk.ask?.asked)return;                                        // no peeking: poking him does not bring the answer any sooner
  talk.next=8+Math.random()*4;talk.ask=null;if(nagging())return say(line('join'));
  if(flub.bad){flub.bad='';return tell(line('roast'))}               // back from a bad climb
  const list=save.adult>0?['riddle','wink','joke','wink','confess']:['riddle','joke','confess','joke'],k=list[talk.n++%list.length];k==='riddle'?riddle():joke(k);
};
// Runs every frame: types the bubble out, closes it, and starts the next joke on the title screen.
function chatter(dt){
  if(club.away)return;
  if(talk.quiet>0)talk.quiet-=dt;
  if(talk.ask)ponder(dt);
  if(!talk.on){if(talk.ask)return;if(view==='race')loiter(dt);else if(G.mode==='play')smallTalk(dt);else if(G.mode==='title'&&!view&&arrived&&(talk.next-=dt)<=0)chat();return}
  talk.t+=dt;if(talk.hold>0&&(talk.hold-=dt)<=0){talk.hold=0;return giggle()}
  const e=$('say'),n=Math.min(talk.s.length,Math.floor(talk.t*34)),show=G.mode==='title'&&!view||G.mode==='play';
  if(n!==talk.seen){
    if(!voiced()&&n%2&&/[a-z0-9]/i.test(talk.s[n-1]||''))sfx.blip();
    const fresh=talk.seen<0;if(fresh){e.className=G.mode==='title'?'':'low';e.style.left=e.style.marginBottom=''}
    talk.seen=n;$('sa').textContent=talk.s.slice(0,n);$('sb').textContent=talk.s.slice(n);if(fresh)$('sc').textContent='';if(fresh)e.setAttribute('aria-label',talk.s);e.hidden=!show;
    if(fresh&&G.mode==='title'){                                  // on a short phone a long joke slides down a little, so the buttons stay free
      talk.w=e.offsetWidth||0;e.style.marginBottom=-Math.max(0,Math.ceil($('go').getBoundingClientRect().bottom+14-e.getBoundingClientRect().top))+'px'}
  }
  e.hidden=!show;
  if(show&&G.mode==='title'){const w=talk.w,x=(OX+p.x)*S-PORT,l=clamp(x-w/2,12,Math.max(12,ROOM-w-12));e.style.left=l+'px';e.style.setProperty?.('--tail',clamp(x-l,22,Math.max(22,w-22))+'px')}
  if(talk.ha&&p.rig.laugh>.3&&talk.t*3.4>=talk.ha){const n=talk.ha=Math.floor(talk.t*3.4)+1;pop('HA',p.x+(n&1?21:-21),p.y-12,'#ffe07a')}
  if(talk.t>talk.len&&talk.fun&&!talk.hold)punch();
  if(talk.t>talk.len){p.rig.laugh=0;talk.on=talk.busy=false;e.hidden=true;duck(false)}
}
const mouthing=()=>talk.on&&!talk.hold&&talk.t<talk.len-.7&&(!voiced()||talk.busy)&&Math.floor(talk.t*13)%3>0;
