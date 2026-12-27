/* ---------- setup ---------- */
const $=id=>document.getElementById(id);
// Two layers: the sky stands still while the tower slides over it. `g` is the layer being painted.
const cv=$('c'),skyG=$('s').getContext('2d',{alpha:false}),towerG=cv.getContext('2d');let g=towerG;
let lite=0;                                // 0 shows everything; 1 and 2 drop decorations on a phone that cannot keep up
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// What surrounds the game: in the app its message handlers (see GameView.swift), on the web the web version's own (see web/browser.js
// there). Without either, the game does everything itself or leaves it out.
const bridge=()=>window.crabBridge||window.webkit?.messageHandlers||{};
// W and H: the screen in game pixels. S: points per game pixel. OX: where the tower starts. PORT and ROOM: the safe area's left edge and width in points.
let W=300,H=230,S=3,OX=62,PORT=0,ROOM=900,touch=!!bridge().haptic||matchMedia('(pointer:coarse)').matches;

// Tower space: x 0..176 with 16px walls. The ground is y=0 and up is negative.
const TW=176,WALL=16,L0=WALL,R0=TW-WALL,ZH=900,ZN=4,TOP=-ZH*ZN;
const ZONES=['Tide cellar','Gull gallery','Clockworks','Lantern room','The roof'];
const HP=4;                               // hearts
const RISE=[6,7,8,9];                     // soup speed per zone, px/s
const pace=n=>n<3?1+.1*(n-1):Math.min(5,1.5+.2*(n-3));   // towers 1 and 2 are gentle, then it gets hot
// one soup per tower: body colours, then the bright surface
const SOUPS=[
  {name:'Carrot soup',menu:'CARROT',c:['#ec8a32','#d96c2a','#b9502a','#ffe3a0','#ffb552'],tint:null},
  {name:'Pea soup',menu:'PEA',c:['#7fb83a','#5f9a30','#437a2c','#eefbb4','#b4dc62'],tint:'#2f7a3c'},
  {name:'Beet soup',menu:'BEET',c:['#c93a72','#a52a62','#7d1f52','#ffd0e2','#ee74a4'],tint:'#7d1f52'},
  {name:'Berry soup',menu:'BERRY',c:['#5a62cf','#454bae','#33378a','#d3d8ff','#8b93ee'],tint:'#2c3fae'},
  {name:'Squid ink',menu:'INK',c:['#4a3f66','#382f50','#281f3c','#cbb8f0','#7d6ca6'],tint:'#1f1a30'}];
const FROZEN=['#9fd8e8','#7cc3dc','#5aa3c4','#ffffff','#d8f6fb'];
// The wardrobe. Hats come with high scores, everything else is bought with pearls from the climb.
const HATS=[{name:'No hat',s:0},{name:'Flower',s:2500},{name:'Party hat',s:5000},{name:'Sailor cap',s:12000},{name:'Top hat',s:18000},{name:'Chef hat',s:25000},{name:'Headphones',s:35000},{name:'Pirate hat',s:50000},{name:'Viking helmet',s:75000},{name:'Crown',s:100000},{name:'Halo',s:200000}];
// shell colours: body, shade, shine; dots are painted on the back
const SHELLS=[{name:'Classic red',cost:0,c:['#e8402f','#a9202d','#ff8a5c']},{name:'Blue crab',cost:30,c:['#3f86d8','#2a4f9c','#8fc8ff']},{name:'Lime',cost:30,c:['#78bf3c','#3f7f2e','#c8f07c']},
  {name:'Bubblegum',cost:50,c:['#f07ab8','#b0447f','#ffc3e0']},{name:'Grape',cost:50,c:['#9a5fd4','#5d3590','#d0a8ff']},{name:'Toadstool',cost:90,c:['#e8402f','#a9202d','#ff8a5c'],dot:'#ffffff',at:'4,1 5,1 9,1 10,1 9,2 10,2 6,3 7,3 2,3 12,3'},
  {name:'Ghost',cost:90,c:['#e6ecf7','#9fb0d0','#ffffff']},{name:'Midnight',cost:120,c:['#3d4474','#22264a','#7f8fd8'],dot:'#ffe07a',at:'4,2 9,1 11,3 7,3 2,4'},
  {name:'Tiger',cost:150,c:['#f09a2c','#a85a1a','#ffd27a'],dot:'#4a2418',at:'4,1 4,2 4,3 7,0 7,1 7,2 10,1 10,2 10,3 12,3 1,3'},{name:'Solid gold',cost:300,c:['#f4bf34','#b07818','#fff2a8'],shine:true},{name:'Rainbow',cost:500,hue:true}];
const EYES=[{name:'Round eyes',cost:0},{name:'Big eyes',cost:40},{name:'Sleepy eyes',cost:40},{name:'Angry eyes',cost:60},{name:'Shades',cost:120},{name:'Star eyes',cost:160},{name:'Heart eyes',cost:160},{name:'Cyclops',cost:220},{name:'Lantern eyes',cost:260}];
const TRAILS=[{name:'No trail',cost:0},{name:'Bubbles',cost:40},{name:'Sparkles',cost:80},{name:'Petals',cost:80},{name:'Ink',cost:120},{name:'Flames',cost:160},{name:'Music',cost:160},{name:'Rainbow',cost:350}];
// Goals: three are open at a time and each counts within one climb. k is what gets counted, n how many, pay is in pearls.
const GOALS=[['Climb 60 m','m',60,15],['Collect 5 pearls','pearl',5,15],['Get a x2 streak','streak',2,15],['Bop a gull','gull',1,20],['Reach the Gull gallery','floor',1,25],['Jump off a wall 3 times','wall',3,20],
  ['Collect 12 pearls','pearl',12,25],['Get a x3 streak','streak',3,25],['Bounce on 3 springs','spring',3,20],['Find a golden shell','shell',1,30],['Score 5,000 points','score',5000,30],['Start a crab rave','rave',1,40],
  ['Escape the soup just in time','close',1,25],['Reach the Clockworks','floor',2,35],['Bop 4 gulls','gull',4,35],['Climb 100 m without a hit','clean',100,35],['Get a x5 streak','streak',5,40],['Bop the golden gull','gold',1,40],
  ['Score 12,000 points','score',12000,40],['Reach the Lantern room','floor',3,45],['Find all 3 shells in a tower','trio',1,60],['Beat the chef','chef',1,60],['Light the lamp','lamp',1,70],['Collect 30 pearls','pearl',30,50],
  ['Start 3 crab raves','rave',3,60],['Score 25,000 points','score',25000,60],['Reach tower 3','tower',3,80],['Bop 3 flying pans','pan',3,60],['Climb 200 m without a hit','clean',200,70],['Score 50,000 points','score',50000,100],['Reach tower 5','tower',5,120],['Score 100,000 points','score',100000,150]]
  .map(([text,k,n,pay])=>({text,k,n,pay}));
const goal=i=>GOALS[i]||(n=>({text:`Score ${num(n)} points`,k:'score',n,pay:100}))(110000+10000*(i-GOALS.length));
// What makes each tower different. The first two are gentle; from tower 3 the soup races and the chef throws pans.
const TWISTS={ice:'Icy ledges',pans:'Flying pans',wind:'Wild wind',dark:'Lights out',geyser:'Soup geysers'};
const twists=n=>{const T=n<2?[]:n===2?['ice']:n===3?['pans']:n===4?['wind','pans']:n===5?['dark','pans']:n===6?['geyser','pans']:[['wind','dark'],['geyser','wind'],['dark','geyser']][n%3].concat('pans');return Object.fromEntries(T.map(t=>[t,true]))};
const num=n=>n.toLocaleString('en-US');
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const hash=(a,b=0)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mixa=(a,b,t)=>a.map((v,i)=>Math.round(lerp(v,b[i],t)));
const mix=(a,b,t)=>`rgb(${mixa(rgb(a),rgb(b),clamp(t,0,1))})`;
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// A picture that is painted once and kept. It remembers how it was painted, because iOS can restart its graphics
// process at any time (after a long spell in the background, say), and then every kept picture is blank. See revive().
const recipe=again=>Object.assign(again(),{again});
const canaries=[1,160].map(n=>recipe(()=>{const c=canvas(n,n);c.getContext('2d').fillRect(0,0,n,n);return c}));    // two to check: small and large ones may be kept in different places

/* ---------- sprites ---------- */
const PAL={K:'#2a1424',R:'#e8402f',D:'#a9202d',L:'#ff8a5c',W:'#ffffff',G:'#a9b9c9',O:'#f7a325',V:'#5c2b70',v:'#a566bd',w:'#fde6ee',g:'#c793b2',
  C:'#ff8b2b',c:'#ffb563',P:'#5fae3a',p:'#9bd75c',Y:'#ffe07a',y:'#e0a93c',B:'#8b5a3a',b:'#c08a55',S:'#c9ced8',s:'#7c8496',T:'#ffd0b0',I:'#7fd0e4',i:'#4f9fc0',q:'#d8f6fb',N:'#2f4f9a',M:'#ff8fc0',m:'#d9548f'};
const make=(rows,outline,pal=PAL)=>Object.assign(recipe(()=>{
  const o=outline?1:0,w=Math.max(...rows.map(r=>r.length)),c=canvas(w+2*o,rows.length+2*o),x=c.getContext('2d');
  const put=(dx,dy,col)=>rows.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch!=='.'){x.fillStyle=col||pal[ch];x.fillRect(i+dx,j+dy,1,1)}}));
  if(o){put(0,1,PAL.K);put(2,1,PAL.K);put(1,0,PAL.K);put(1,2,PAL.K)}
  put(o,o);return c;
}),{rows,rim:outline?1:0,pal});
// the crab's own parts, painted in any shell colour by skin()
const ART={
  body:['...LLLLLLLL...','..LRRRRRRRRR..','.LRLRRRRRRRRD.','LRRRRRRRRRRRRD','RRRRRRRRRRRRRD','.RRKRRRRRKRRD.','..DRKKKKKRDD..','....DDDDDD....'],
  clawO:['.LR...R','LRR..RR','LRR..RD','LRRRRRD','.RRRRD.','..RRD..'],
  clawC:['..LRR..','.LR.RR.','LRR.RRD','LRRRRRD','.RRRRD.','..RRD..']
};
const GULL=[['.....GG.........','....GWWG........','....WWWG........','.....WWWG..WWW..','.....WWWWWWWKWOO','..WWWWWWWWWWWWO.','GWWWWWWWWWWWW...','..GGWWWWWWWG....','.....GGGGG......'],
  ['...........WWW..','..........WWKWOO','..WWWWWWWWWWWWO.','GWWWWWWWWWWWW...','..GGWWWWWWWG....','....WWWGGGG.....','....WWWG........','.....WWG........','......G.........']];
const GOLD={...PAL,W:'#ffe07a',G:'#e0a93c',O:'#ffffff'};
const SPR={
  gold0:make(GULL[0],1,GOLD),gold1:make(GULL[1],1,GOLD),
  pan:make(['.sSSSSs......','sKKKKKKs.....','sKKKKKKsBBBBB','sKKKKKKsbbbbb','.ssssss......'],1),
  mini:make(['R.R.......R.R','RRR.W...W.RRR','.R..K...K..R.','.D.LLLLLLL.D.','..LRRRRRRRD..','..RRKRRRKRD..','...DRKKKRD...','..D.D...D.D..'],1),
  duo:make(['.W..W...W..W.','.R..R...I..I.','RLRRRR.IqIIII','RRRRRR.IIIIII','RKRRKR.IKIIKI','.DRRD...iIIi.','D.DD.D.i.ii.i'],1),
  ghost:make(['R.R.......R.R','RRR.W...W.RRR','.R..K...K..R.','.D.LLLLLLL.D.','..LRRRRRRRD..','..RRRKKKRRD..','..RRRRRRRRR..','..R.RR.RR.R..'],0,{...PAL,R:'#e6ecf7',D:'#c3d0e8',L:'#ffffff'}),
  star:make(['....Y....','....Y....','...YYY...','YYYYYYYYy','.YYYYYyy.','..YYYYy..','..YYYyy..','.YYy.yyy.','.Yy...yy.'],1),
  cup:make(['YYYYYYYYY','Y.YYYYy.y','Y.YYYYy.y','.YYYYYyy.','..YYYyy..','...Yyy...','....y....','...yyy...','..yyyyy..'],1),
  note:make(['..YYYY','..Y..Y','..Y..Y','.YY.YY','YYYYYY','.Y..Y.'],1),
  gull0:make(GULL[0],1),gull1:make(GULL[1],1),
  urchin:make(['..V..V..V.','V..VvvV..V','.VvvVVVVV.','..vVVVVV..','VVvVVVVVVV','.VVWVVWVV.','V.VVVVVV.V'],1),
  pearl:make(['..WWW..','.WwwwG.','WwWWwwg','WwWwwwg','Wwwwwwg','.wwwwg.','..ggg..'],1),
  heart:make(['.RR.RR.','RLRRRRR','RLRRRRR','RRRRRRD','.RRRRD.','..RRD..','...D...'],1),
  empty:make(['.KK.KK.','KKKKKKK','KKKKKKK','KKKKKKK','.KKKKK.','..KKK..','...K...']),
  cog:make(['..SS.SS..','.SSSSSSS.','SSSSSSSSS','SSS...SSS','.SS...SSs','SSS...SSs','SSSSSSSss','.SSsssss.','..ss.ss..'],1),
  shell:make(['...YYY...','..YyYyY..','.YyYyYyY.','YyYyYyYyY','YyYyYyYyY','.yYyYyYy.','...yyy...'],1),
  bubble:make(['..III..','.IqqqI.','IqWqqqI','IqqqqqI','IqqqqiI','.IqqiI.','..III..'],1),
  ice:make(['IIIIIII','IqqqqqI','IqWqqiI','IqqqqiI','IqqqiiI','IqiiiiI','IIIIIII'],1),
  magnet:make(['SS...SS','SS...SS','RL...RD','RR...RD','RRR.RRD','.RRRRD.','..RRD..'],1),
  chef:make(['....WWWWWW....','...WWWWWWWW...','..WWWWWWWWWW..','..WWGWWGWWWW..','...WWWWWWWW...','...GGGGGGGG...','...TTTTTTTT...','..TKKTTKKTTT..','..TTKTOKTTTT..','..TBBBBBBBTT..','...BTBBTBTT...','..RRRRRRRRRR..','.WWWWWWWWWWWW.','WWWWKWWWWWWWWW','WWWWWWWWWWWWWW','TTWWKWWWWWWWTT','TTWWWWWWWWWWTT','..WWKWWWWWWW..','..GGGGGGGGGG..','..VVVV..VVVV..','..VVVV..VVVV..','.KKKKK..KKKKK.'],1),
  hat1:make(['.MM.MM.','MMMYMMM','.MYYYM.','MMMYMMM','.mm.mm.'],1),
  hat2:make(['....Y....','...VVV...','...YVV...','..VVYYV..','..YYVVV..','.VVVVYYV.'],1),
  hat3:make(['...WWWWW..','..WWWWWWW.','..NNNNNNN.','.WWWWWWWWW'],1),
  hat4:make(['..VVVVVV..','..VvVVVV..','..VvVVVV..','..VvVVVV..','..RRRRRR..','VVVVVVVVVV'],1),
  hat5:make(['..WWW.WW..','.WWWWWWWW.','.WWWWWWWW.','..WWGWGW..','..WWWWWW..','..GGGGGG..'],1),
  hat6:make(['.....SSSSSSS.....','...SS.......SS...','..S...........S..','.RR...........RR.','RRD...........DRR','RRD...........DRR','.DD...........DD.'],1),
  hat7:make(['....sssss....','..sssWsWsss..','.ssssWWWssss.','ssYYYYYYYYYss'],1),
  hat8:make(['W.........W','Ww.......wW','WW.sSSSs.WW','.WsSSSSSsW.','..SSSYSSS..','..yyyyyyy..'],1),
  hat9:make(['Y...Y...Y','YY.YYY.YY','YYYYYYYYY','YRYYIYYRY','yyyyyyyyy'],1),
  hat10:make(['..YYYYY..','.Y.....Y.','..yyyyy..','.........','.........'],1),
  carrot:make(['..CCCC..','CCcCCcCC','CCCccCCC','..CCCC..']),
  pea:make(['.pP.','ppPP','.PP.']),
  lemon:make(['.YYYYYY.','YWYWYWYY','.yyyyyy.'])
};
const flip=s=>recipe(()=>{const c=canvas(s.width,s.height),x=c.getContext('2d');x.scale(-1,1);x.drawImage(s,-s.width,0);return c});
for(const k of['gull0','gull1','gold0','gold1','chef'])SPR[k+'F']=flip(SPR[k]);
const gears=[26,17].map(r=>[0,1,2,3,4,5].map(f=>recipe(()=>{
  const c=canvas(r*2+1,r*2+1),x=c.getContext('2d'),n=r>20?12:9;
  for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
    const d=Math.hypot(i,j),a=Math.atan2(j,i),spoke=Math.cos((a+f/6*Math.PI*2/n)*3)>.86;
    const solid=d<r-4?(d>r*.62||d<r*.26||spoke):(d<=r&&Math.cos((a+f/6*Math.PI*2/n)*n)>-.1);
    if(solid&&d>r*.1){x.fillStyle=i+j<-r*.35?'#94707a':i+j>r*.6?'#5a3f56':'#775665';x.fillRect(i+r,j+r,1,1)}
  }return c})));
const cloud=[0,1,2].map(k=>recipe(()=>{
  const c=canvas(64,24),x=c.getContext('2d'),blobs=[[14,15,8],[26,11,10],[40,13,9],[52,16,6]].map((b,i)=>[b[0]+hash(k,i)*6-3,b[1]+hash(i,k)*4-2,b[2]-hash(k+9,i)*2]);
  for(let j=0;j<21;j++)for(let i=0;i<64;i++)if(blobs.some(b=>Math.hypot(i-b[0],(j-b[1])*1.15)<b[2])){
    x.fillStyle=blobs.some(b=>Math.hypot(i-b[0]+1.5,(j-b[1]+3)*1.15)<b[2]-1)?'#fffaf0':'#ffd9c2';x.fillRect(i,j,1,1)}
  return c}));
// 3x5 letters for the chalkboard and the points that float up
const GLY={A:'75755',B:'65656',C:'74447',D:'65556',O:'75557',P:'75744',R:'75765',S:'74717',T:'72222',U:'55557',Y:'55722',E:'74647',I:'72227',K:'55655',N:'65555',X:'55255','+':'02720',F:'74644',G:'74557',H:'55755',J:'11157',L:'44447',M:'57755',Q:'75571',V:'55552',W:'55775',Z:'71247','!':'22202',
  0:'75557',1:'26227',2:'71747',3:'71717',4:'55711',5:'74717',6:'74757',7:'71122',8:'75757',9:'75717'};
function tiny(x,str,px,py,col){x.fillStyle=col;for(const ch of str){if(ch===' '){px+=3;continue}[...GLY[ch]].forEach((d,j)=>{for(let i=0;i<3;i++)if(d&(4>>i))x.fillRect(px+i,py+j,1,1)});px+=4}}
const words=new Map();
function word(str,col){
  const k=str+col;if(words.has(k))return words.get(k);if(words.size>240)words.clear();
  const c=canvas(str.length*4+1,7),x=c.getContext('2d');for(const[a,b]of[[0,1],[2,1],[1,0],[1,2]])tiny(x,str,a,b,PAL.K);tiny(x,str,1,1,col);words.set(k,c);return c;
}

