/* ---------- the game on Poki ---------- */
// Tells Poki when the game has loaded and when somebody plays, and lets Poki show an advertisement before a new climb, but never
// before the first one and never during a climb. If Poki's script does not arrive or an ad blocker stops it, the game goes on without.
const poki=(()=>{
  let sdk=null,loaded=false,playing=false,busy=false,begun=false;
  const tell=what=>{try{sdk?.[what]()}catch(e){}};
  const ready=()=>{sdk=window.PokiSDK;if(loaded)tell('gameLoadingFinished')};
  const tag=document.createElement('script');tag.src='https://game-cdn.poki.com/scripts/v2/poki-sdk.js';
  tag.onload=()=>{try{Promise.resolve(window.PokiSDK.init()).then(ready,ready)}catch(e){}};document.head.append(tag);

  const stop=()=>{if(playing){playing=false;tell('gameplayStop')}};
  const go=()=>{if(sdk&&loaded&&!playing&&!busy&&arrived&&!acting&&G.mode==='play'&&!p.dead){playing=true;tell('gameplayStart')}};
  async function rest(then){
    if(busy)return;if(!sdk||!begun){begun=true;return then()}
    busy=true;stop();hush();
    try{await sdk.commercialBreak(()=>{ac?.suspend().catch(()=>{})})}catch(e){}
    busy=false;if(ac&&!save.mute)await Promise.race([ac.resume().catch(()=>{}),new Promise(r=>setTimeout(r,400))]);then();
  }
  // While an advertisement runs, the game hears nothing. Whatever Poki puts on the page itself still works.
  for(const t of['keydown','keyup','pointerdown','pointerup','touchstart','touchend','click'])addEventListener(t,e=>{
    const on=e.target;if(busy&&(on===window||on===document||on===document.body||on.closest?.('main'))){e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()}
  },{capture:true,passive:false});
  // The page around the game must not scroll along.
  addEventListener('wheel',e=>{const page=e.target.closest?.('.board');if(e.cancelable&&(!page||page.scrollHeight<=page.clientHeight))e.preventDefault()},{passive:false});
  // The game's own files have arrived by now. A climb counts as played from the first key or touch on.
  addEventListener('DOMContentLoaded',()=>{
    const climb=window.start,show=window.ui;window.start=run=>rest(()=>climb(run));window.ui=mode=>{show(mode);if(mode!=='play')stop()};
    addEventListener('keydown',e=>{if(MAP[e.code])go()});addEventListener('pointerdown',e=>{if(!e.target.closest?.('#hud'))go()});
  });
  return{loaded(){loaded=true;tell('gameLoadingFinished')}};
})();
