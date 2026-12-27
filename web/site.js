/* ---------- what belongs to a website ---------- */
// This file comes last and gives a few functions of the game an addition: a guide to the keys, full screen and installing
// the game.
(()=>{
  const after=(name,add)=>{const was=window[name];window[name]=(...a)=>{const r=was(...a);add();return r}};
  const filled=()=>document.fullscreenElement||document.webkitFullscreenElement,mayFill=document.fullscreenEnabled||document.webkitFullscreenEnabled;
  const root=document.documentElement;

  if(web.installed())navigator.storage?.persist?.().catch(()=>{});             // an installed game keeps its scores even if the browser needs room

  /* ---------- keys ---------- */
  // The guide hangs on the sky beside the tower, on the title and while the game is paused. It is as big as there is room for, and
  // without any it stays away: the first climb explains the keys anyway.
  const guide=$('guide');
  function hang(){
    guide.hidden=touch||!arrived||!(G.mode==='title'&&!view||G.mode==='pause');if(guide.hidden)return;
    const free=G.mode==='pause'?Math.min(OX*S,$('end').getBoundingClientRect().left):OX*S;let w=0;
    for(const k of innerHeight<900?['','slim']:['big','','slim']){guide.className=k;w=guide.offsetWidth;if(w+24<=free)break}
    guide.hidden=w+24>free;guide.style.left=Math.round((free-w)/2)-PORT+'px';
  }
  for(const f of['ui','sheet','size','enter'])after(f,hang);
  // The keys are where they are on an English keyboard. Browsers that know the keyboard tell what is printed there.
  navigator.keyboard?.getLayoutMap?.().then(map=>{for(const k of guide.querySelectorAll('[data-key]')){const c=map.get(k.dataset.key)?.toUpperCase();if(/^[\x21-\x7e]$/.test(c||''))k.textContent=c}hang()}).catch(()=>{});
  // On a tablet or a laptop with a touch screen the last thing used counts: a key puts the buttons on the screen away, and a finger brings them back.
  // While somebody climbs with the keys, the mouse pointer is out of the way too.
  addEventListener('keydown',e=>{
    if(!e.isTrusted&&e.key==='')return;
    if(e.code==='KeyF'&&arrived&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)fill();
    if(G.mode!=='play'||!MAP[e.code])return;root.classList.add('nomouse');if(touch){touch=false;size();$('pad').hidden=true}
  },true);
  addEventListener('mousemove',()=>root.classList.remove('nomouse'));

  /* ---------- full screen ---------- */
  async function fill(){
    if(!mayFill)return;
    try{
      if(filled())return await(document.exitFullscreen||document.webkitExitFullscreen).call(document);
      await(root.requestFullscreen||root.webkitRequestFullscreen).call(root);if(touch&&Math.min(screen.width,screen.height)<600)await screen.orientation?.lock?.('portrait');
    }catch(e){}
  }
  for(const t of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(t,()=>{if(view==='set'&&$('gate').hidden)settings()});
  $('kfull').hidden=!mayFill;

  /* ---------- settings ---------- */
  const apple=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
  after('settings',()=>{
    const rows=$('rows'),last=rows.lastChild;
    const row=(name,on,act)=>{const b=document.createElement('button');b.textContent=name;if(on!==null){const s=document.createElement('b');s.textContent=on?'On':'Off';b.className=on?'on':'';b.setAttribute('aria-pressed',on);b.append(s)}b.onclick=()=>{sfx.tap();act()};rows.insertBefore(b,last)};
    if(mayFill&&!web.installed())row('Full screen',!!filled(),fill);
    if(web.offer)row('Install the game',null,async()=>{const o=web.offer;web.offer=null;try{o.prompt();await o.userChoice}catch(e){}settings()});
    else if(apple&&!web.installed())row('Add to Home Screen',null,()=>settings('Press the Share button of your browser and choose Add to Home Screen. The game then opens like an app, and keeps its own scores there.'));
  });
  window.crabReady=true;                                                    // everything has arrived, see the end of the page
})();
