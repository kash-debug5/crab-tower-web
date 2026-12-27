/* ---------- older browsers ---------- */
// Three things that browsers from before 2021 cannot do yet. The rest of the game may take them for granted.
for(const[home,name,act]of[[Array.prototype,'at',function(i){return this[i<0?this.length+i:i]}],[String.prototype,'replaceAll',function(a,b){return this.split(a).join(b)}],
  [Element.prototype,'replaceChildren',function(...l){this.textContent='';this.append(...l)}]])if(!home[name])Object.defineProperty(home,name,{value:act,writable:true,configurable:true});

/* ---------- a page that stays put ---------- */
// The game is always exactly as big as the window. To a browser, two busy thumbs, a fast double tap or two fingers on a trackpad look
// like a wish to read something in large print. So everything that zooms a page is turned down here. If a browser zooms all the same,
// the page makes itself that much smaller, follows the part that can be seen, and fills the window again. And a window that is too
// small for the game, or a page that was enlarged in the browser's menu, shows all of it in a smaller size.
const pane=(()=>{
  const LEAST=[280,454],old=!window.CSS?.supports('height','100dvh'),eye=window.visualViewport,root=document.documentElement,body=document.body,me={w:0,h:0,dots:1,scale:1,x:0,y:0};     // LEAST: the smallest size the pages are made for
  let h=0,size=1;                                                           // how high the window is, and what the style rules go by
  // The style rules for small screens look at the window. When everything is drawn smaller, they go by the size the game believes in.
  const rules=[...document.styleSheets].flatMap(s=>{try{return[...s.cssRules]}catch{return[]}}).filter(r=>/\dpx/.test(r.media?.mediaText)&&!/orientation/.test(r.media.mediaText)).map(r=>[r.media,r.media.mediaText]);
  function follow(k){if(k===size)return;size=k;for(const[m,text]of rules)m.mediaText=text.replace(/([\d.]+)px/g,(_,n)=>+(n*k).toFixed(3)+'px')}
  function fit(){
    // How far the browser has zoomed: the width of the page against the width of the part that can be seen. (iPhones are late with eye.scale.)
    const wide=root.clientWidth,seen=eye?.width?wide/eye.width:1,z=Math.abs(seen-1)>.01?seen:1;
    // A phone that is told to ask for the desktop site lays it out about 980 wide and shows it small. The game goes by the room there is on the glass.
    const far=eye?.scale/z<.95?eye.scale/z:1,w=Math.round((z===1?innerWidth:wide)*far),high=Math.round((z===1?innerHeight:eye.height*z)*far);
    if(!w||!high)return;if(z===1||Math.abs(high-h)>2)h=high;
    // Whatever has room for the smallest pages keeps its full size. Below that, half steps of the screen's own dots keep the pixels of letters and frames even.
    // On a huge screen, or on a page that was made smaller in the browser's menu, buttons and letters would be tiny. There they get twice the size, or more.
    const d=devicePixelRatio||1,room=Math.min(w/LEAST[0],h/LEAST[1]),even=Math.floor(room*d*2)/d/2,k=room>=1?Math.max(1,Math.floor(Math.min(w/1280,h/800))):even>room*.8?even:room,was=me.w+'x'+me.h;follow(k/far);
    Object.assign(me,{w:Math.round(w/k),h:Math.round(h/k),dots:d*k,scale:k/z/far,x:z===1?0:eye.offsetLeft,y:z===1?0:eye.offsetTop});
    Object.assign(body.style,me.scale===1?{width:'',height:old?h+'px':'',transform:''}:{width:me.w+'px',height:me.h+'px',transform:`translate(${me.x}px,${me.y}px) scale(${me.scale})`});root.classList.toggle('scaled',me.scale!==1);
    root.style.setProperty('--vh',me.scale===1?'1vh':me.h/100+'px');
    return was!==me.w+'x'+me.h;
  }
  // where something is, in the game's own pixels
  me.box=e=>{const r=e.getBoundingClientRect(),s=me.scale,left=(r.left-me.x)/s,top=(r.top-me.y)/s,width=r.width/s,height=r.height/s;return{left,top,width,height,right:left+width,bottom:top+height}};
  fit();addEventListener('resize',fit);
  for(const t of['resize','scroll'])eye?.addEventListener(t,()=>{if(fit())dispatchEvent(new Event('resize'))});

  const no=e=>{if(e.cancelable)e.preventDefault();return e.defaultPrevented},here={passive:false,capture:true};
  // two fingers on a trackpad: Safari has events of its own for them, and the others call it the mouse wheel with Ctrl
  for(const t of['gesturestart','gesturechange','gestureend','dblclick'])addEventListener(t,no,here);
  addEventListener('wheel',e=>{if(e.ctrlKey)no(e)},here);
  // Ctrl or Cmd with plus and minus. With zero the browser goes back to normal, so that one still works.
  addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&(/^(Equal|Minus|Numpad(Add|Subtract))$/.test(e.code)||/^[-+=_]$/.test(e.key)))no(e)},here);
  // Fingers. On the tower and on the buttons for walking and jumping, the browser gets to know nothing. Anywhere else it does not hear
  // of a second finger, nor of a second tap in the same place. Such a tap still presses the button under it.
  // Whoever taps or clicks twice means one thing. If the page has changed under the finger in between, the second one would press
  // something that nobody has seen yet, so it does not count. Typing fast is fine, because the digits stay where they are.
  const downs=new Map(),fresh=()=>({t:-1e9,x:0,y:0,on:null}),near=(q,e,time,way)=>e.timeStamp-q.t<time&&Math.hypot(e.x-q.x,e.y-q.y)<way*me.scale,key=on=>on?.closest?.('button')||null;
  const blind=(q,e,on)=>near(q,e,350,30)&&key(on)!==key(q.on)&&document.elementFromPoint(q.x,q.y)!==q.on;let last=fresh(),was=fresh();
  addEventListener('touchstart',e=>{
    for(const f of e.changedTouches){
      const at={timeStamp:e.timeStamp,x:f.clientX,y:f.clientY},ours=e.touches.length>1||near(last,at,450,60)||!!f.target.closest?.('#pad,main>canvas');
      downs.set(f.identifier,{...at,on:f.target,ours:ours&&no(e),blind:blind(last,at,f.target)});
    }
  },here);
  addEventListener('touchmove',e=>{if(e.touches.length>1)no(e)},here);
  for(const t of['touchend','touchcancel'])addEventListener(t,e=>{
    for(const f of e.changedTouches){
      const d=downs.get(f.identifier);downs.delete(f.identifier);if(!d||t!=='touchend'||Math.hypot(f.clientX-d.x,f.clientY-d.y)>14*me.scale)continue;
      last={t:e.timeStamp,x:d.x,y:d.y,on:d.on};if(!d.ours)continue;
      no(e);const button=key(d.on);if(button&&!d.blind&&!button.closest('#pad'))button.click();
    }
  },here);
  addEventListener('click',e=>{
    if(!e.isTrusted||!e.detail)return;                                      // keys press buttons as well, and so does the game
    const lost=blind(was,e,e.target);was={t:e.timeStamp,x:e.x,y:e.y,on:e.target};if(lost){no(e);e.stopImmediatePropagation()}
  },here);
  return me;
})();
