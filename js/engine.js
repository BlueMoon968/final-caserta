// Final Caserta - motore: canvas, input, scene, finestre, messaggi
(function(){
const FC=window.FC;
const W=480, H=270;
FC.W=W; FC.H=H;
// schermate composte per 256x224 (menu, PIN, classe...): centrate sullo schermo largo
const LW=256, LH=224, LX=(W-LW)>>1, LY=(H-LH)>>1; FC.LX=LX; FC.LY=LY;
// il gioco disegna su una tela nascosta 480x270; la tela visibile la ingrandisce a ogni frame.
// Ingrandimento "nitido": prima x N intero (pixel perfetti), poi un ritocco morbido fino alla misura esatta
// dello schermo, così con fattori non interi (telefoni, tablet) tutti i pixel restano uguali e il testo è pulito.
const view=document.getElementById('screen'), vctx=view.getContext('2d');
const cv=document.createElement('canvas'); cv.width=W; cv.height=H;
const ctx=cv.getContext('2d'); ctx.imageSmoothingEnabled=false;
const up=document.createElement('canvas'), uctx=up.getContext('2d');
FC.ctx=ctx; FC.cv=cv; FC.view=view;
let VW=W, VH=H, UPK=1;
function present(){
  if(view.width!==VW||view.height!==VH){ view.width=VW; view.height=VH; }
  const exact = VW%W===0 && VH%H===0 && VW/W===VH/H;
  if(exact || UPK<=1){ vctx.imageSmoothingEnabled=!exact && VW<W; vctx.drawImage(cv,0,0,VW,VH); return; }
  if(up.width!==W*UPK){ up.width=W*UPK; up.height=H*UPK; }
  uctx.imageSmoothingEnabled=false; uctx.drawImage(cv,0,0,up.width,up.height);
  vctx.imageSmoothingEnabled=true; vctx.imageSmoothingQuality='medium'; vctx.drawImage(up,0,0,VW,VH);
}
FC.frame=0;
FC.settings={textSpeed:2, music:true, sfx:true, shake:2, flash:true}; // shake: 0 no, 1 ridotta, 2 piena; flash false = lampi ridotti
try{ Object.assign(FC.settings, JSON.parse(localStorage.getItem('fc_settings')||'{}')); }catch(e){}
FC.saveSettings=()=>{ try{localStorage.setItem('fc_settings',JSON.stringify(FC.settings));}catch(e){} };

// layout: desktop = canvas centrato; telefono verticale = schermo sopra e comandi sotto (stile portatile);
// telefono orizzontale = schermo al centro, croce a sinistra e tasti a destra
const PAD_H=200;
function resize(){
  const ww=window.innerWidth, wh=window.innerHeight, b=document.body;
  let s, land=false;
  if(FC.touch){
    land = ww>wh;
    b.classList.toggle('landscape',land); b.classList.toggle('portrait',!land);
    if(land){ // la scena sta tra la croce e i tasti (aree sicure); sugli schermi stretti si accetta una lieve sovrapposizione
      const full=Math.min(wh/H, ww/W), dp=document.querySelector('#touch .dpad'), bt=document.querySelector('#touch .btns');
      let avail=ww; if(dp&&bt){ const l=dp.getBoundingClientRect().right, r=bt.getBoundingClientRect().left; if(r>l) avail=2*Math.min(ww/2-l, r-ww/2)-8; }
      s=Math.min(full, Math.max(full*0.72, avail/W)); }
    else s=Math.min(ww/W, (wh-PAD_H)/H);
    if(s>=3) s=Math.floor(s);
  } else {
    s=Math.min(ww/W, wh/H);
    if(s>=2) s=Math.floor(s);
  }
  s=Math.max(s,FC.touch?0.5:1);
  if(FC.touch&&!land&&!resize.hinted&&FC.notify){ resize.hinted=true; setTimeout(()=>FC.notify('Ruota il telefono per giocare a schermo pieno',240),2500); }
  // misura in pixel reali del dispositivo, poi la stessa misura esatta in CSS: nessun ricampionamento del browser
  const dpr=window.devicePixelRatio||1;
  VW=Math.round(W*s*dpr); VH=Math.round(VW*H/W);
  view.style.width=(VW/dpr)+'px'; view.style.height=(VH/dpr)+'px';
  UPK=Math.max(1,Math.ceil(VW/W));
  const wrap=document.getElementById('wrap');
  if(FC.touch && !land) wrap.style.height=Math.max(H*s, wh-PAD_H)+'px'; else wrap.style.height='';
}
FC.resize=resize;
window.addEventListener('resize',resize);
window.addEventListener('orientationchange',()=>setTimeout(resize,150));
if(window.visualViewport) window.visualViewport.addEventListener('resize',resize);

// ---------------- INPUT ----------------
const KEYMAP={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',
  KeyZ:'a',Enter:'a',Space:'a',KeyX:'b',Escape:'b',Backspace:'b',KeyC:'menu',KeyM:'menu',ShiftLeft:'run',ShiftRight:'run'};
const held={}, pressed={}, rep={};
const Input={
  held, pressed,
  down(k){ return !!held[k]; },
  hit(k){ return !!pressed[k]; },
  // ripetizione per i menu
  nav(k){ if(pressed[k]) return true; if(held[k]){ rep[k]=(rep[k]||0)+1; if(rep[k]>18 && rep[k]%5===0) return true; } else rep[k]=0; return false; },
  press(k){ if(!held[k]) pressed[k]=true; held[k]=true; FC.Audio&&FC.Audio.unlock(); },
  release(k){ held[k]=false; rep[k]=0; },
  clear(){ for(const k in pressed) pressed[k]=false; }
};
FC.Input=Input;
window.addEventListener('keydown',e=>{ const k=KEYMAP[e.code]; if(k){ e.preventDefault(); if(!e.repeat) Input.press(k); } FC.Audio&&FC.Audio.unlock(); if(FC.onKeyChar) FC.onKeyChar(e); });
window.addEventListener('keyup',e=>{ const k=KEYMAP[e.code]; if(k){ e.preventDefault(); Input.release(k);} });
function releaseAll(){ for(const k in held){ held[k]=false; rep[k]=0; } document.querySelectorAll('#touch .on').forEach(e=>e.classList.remove('on')); }
FC.releaseAll=releaseAll;
window.addEventListener('blur',releaseAll);
document.addEventListener('visibilitychange',()=>{ if(document.hidden){ releaseAll(); FC.Audio&&FC.Audio.suspend&&FC.Audio.suspend(); } });

// ---------------- CONTROLLI TOUCH ----------------
// si attivano su schermi touch (o al primo tocco, per i portatili con touchscreen)
FC.touch = window.matchMedia ? window.matchMedia('(pointer: coarse)').matches : ('ontouchstart' in window);
// nomi dei tasti da mostrare nei suggerimenti
FC.keyName = k => FC.touch ? ({a:'A',b:'B',menu:'MENU'}[k]||k) : ({a:'Z',b:'X',menu:'C'}[k]||k);
const buzz=()=>{ try{ navigator.vibrate&&navigator.vibrate(8); }catch(e){} };
let touchReady=false;
function setupTouch(){
  const pad=document.getElementById('touch');
  if(!FC.touch){ pad.style.display='none'; window.addEventListener('touchstart',()=>{ if(!FC.touch){ FC.touch=true; setupTouch(); resize(); } },{once:true,passive:true}); return; }
  if(touchReady) return; touchReady=true;
  document.body.classList.add('touch'); pad.style.display='';
  // croce direzionale: una sola area, si può far scorrere il dito senza staccarlo
  const dp=pad.querySelector('.dpad'), arms={up:dp.querySelector('.u'),down:dp.querySelector('.d'),left:dp.querySelector('.l'),right:dp.querySelector('.r')};
  let dpId=null, dpDir=null;
  const setDir=d=>{ if(d===dpDir) return; if(dpDir){ Input.release(dpDir); arms[dpDir].classList.remove('on'); } dpDir=d; if(d){ Input.press(d); arms[d].classList.add('on'); buzz(); } };
  const dirAt=e=>{ const r=dp.getBoundingClientRect(); const x=e.clientX-(r.left+r.width/2), y=e.clientY-(r.top+r.height/2);
    if(Math.hypot(x,y)<r.width*0.12) return dpDir; // zona morta centrale: mantiene la direzione
    return Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down'); };
  dp.addEventListener('pointerdown',e=>{ e.preventDefault(); dpId=e.pointerId; try{dp.setPointerCapture(e.pointerId);}catch(_){} setDir(dirAt(e)); });
  dp.addEventListener('pointermove',e=>{ if(e.pointerId!==dpId) return; e.preventDefault(); setDir(dirAt(e)); });
  const dpEnd=e=>{ if(e.pointerId!==dpId) return; dpId=null; setDir(null); };
  dp.addEventListener('pointerup',dpEnd); dp.addEventListener('pointercancel',dpEnd); dp.addEventListener('lostpointercapture',dpEnd);
  // tasti A, B, MENU
  pad.querySelectorAll('.btns [data-k]').forEach(b=>{
    const k=b.dataset.k; let id=null;
    b.addEventListener('pointerdown',e=>{ e.preventDefault(); id=e.pointerId; try{b.setPointerCapture(e.pointerId);}catch(_){} Input.press(k); b.classList.add('on'); buzz(); });
    const off=e=>{ if(e.pointerId!==id) return; id=null; Input.release(k); b.classList.remove('on'); };
    b.addEventListener('pointerup',off); b.addEventListener('pointercancel',off); b.addEventListener('lostpointercapture',off);
  });
  // schermo intero (Android/desktop; su iPhone si usa "Aggiungi a Home")
  const fs=document.getElementById('fs'), de=document.documentElement;
  if(fs){ if(de.requestFullscreen||de.webkitRequestFullscreen){ fs.hidden=false;
    fs.addEventListener('click',()=>{ const d=document; if(d.fullscreenElement||d.webkitFullscreenElement){ (d.exitFullscreen||d.webkitExitFullscreen).call(d); } else { const p=(de.requestFullscreen||de.webkitRequestFullscreen).call(de,{navigationUI:'hide'}); if(p&&p.catch) p.catch(()=>{}); } }); } }
}
// sblocco audio: iOS lo accetta solo alla fine di un tocco
['touchend','pointerup','click'].forEach(ev=>window.addEventListener(ev,()=>FC.Audio&&FC.Audio.unlock(),{passive:true}));
// niente zoom, menu contestuale o selezione con tocchi lunghi/doppi
document.addEventListener('contextmenu',e=>{ if(!e.target.closest||!e.target.closest('.selectable')) e.preventDefault(); });
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('dblclick',e=>e.preventDefault());

// ---------------- SCENE ----------------
const stack=[];
FC.scenes=stack;
FC.push=s=>{ stack.push(s); s.enter&&s.enter(); return s; };
FC.pop=s=>{ const i=s?stack.lastIndexOf(s):stack.length-1; if(i>=0){ const [x]=stack.splice(i,1); x.exit&&x.exit(); } };
FC.replace=s=>{ while(stack.length){ const x=stack.pop(); x.exit&&x.exit(); } return FC.push(s); };
FC.top=()=>stack[stack.length-1];

// coda di promesse a frame
const waiters=[];
FC.wait=frames=>new Promise(r=>waiters.push({t:frames,r}));
FC.nextFrame=()=>FC.wait(1);

// fade globale
FC.fadeA=0; let fadeT=null;
FC.fade=(to,frames=20,color='#000')=>new Promise(r=>{ FC.fadeColor=color; fadeT={from:FC.fadeA,to,t:0,n:frames,r}; });
FC.shake=0;
FC.flash=0; FC.flashColor='#fff';
// ---- feedback (game-feel): trauma che decade in tempo reale + hit-stop con un'unica scadenza ----
FC.trauma=0; FC.stopUntil=0; let lastDraw=0, shakeT=0;
FC.addTrauma=(a)=>{ FC.trauma=Math.min(1,FC.trauma+Math.max(0,a)); };
FC.hitStop=(ms)=>{ if(ms>0) FC.stopUntil=Math.max(FC.stopUntil,performance.now()+Math.min(ms,150)); };
FC.feedback=(tier)=>{ const T={small:[.14,0],medium:[.32,50],large:[.7,110]}[tier]; if(!T) return; FC.addTrauma(T[0]); FC.hitStop(T[1]); };

function update(){
  // hit-stop: il mondo resta fermo, i tasti premuti restano in memoria e valgono alla ripresa
  if(FC.stopUntil){ if(performance.now()<FC.stopUntil) return; FC.stopUntil=0; }
  if(FC.shake>0){ FC.addTrauma(Math.min(1,FC.shake/30)); FC.shake=0; } // vecchie chiamate FC.shake=N
  FC.frame++;
  for(let i=waiters.length-1;i>=0;i--){ if(--waiters[i].t<=0){ const w=waiters.splice(i,1)[0]; w.r(); } }
  if(fadeT){ fadeT.t++; FC.fadeA=fadeT.from+(fadeT.to-fadeT.from)*Math.min(1,fadeT.t/fadeT.n); if(fadeT.t>=fadeT.n){ const r=fadeT.r; fadeT=null; r(); } }
  const top=stack[stack.length-1];
  if(top && top.update) top.update();
  Input.clear();
  if(FC.flash>0) FC.flash--;
}
let frameWins=[];
FC.textLimit=(x,y)=>{ for(let i=frameWins.length-1;i>=0;i--){ const q=frameWins[i]; if(x>=q[0]&&x<q[0]+q[2]&&y>=q[1]&&y<q[1]+q[3]) return q[0]+q[2]-3; } return W-1; }; // vale la finestra disegnata per ultima (quella in primo piano)
function draw(){
  frameWins.length=0;
  ctx.setTransform(1,0,0,1,0,0);
  ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);
  { const now=performance.now(), dt=Math.min(.1,(now-(lastDraw||now))/1000); lastDraw=now;
    if(FC.trauma>0){ FC.trauma=Math.max(0,FC.trauma-1.5*dt); shakeT+=dt*30;
      const k=FC.trauma*FC.trauma*[0,.4,1][FC.settings.shake??2];
      const ox=Math.round(5*k*Math.sin(shakeT*1.7)), oy=Math.round(3*k*Math.sin(shakeT*2.3)); if(ox||oy) ctx.translate(ox,oy); } }
  // disegna dalla prima scena opaca in su
  let start=0; for(let i=stack.length-1;i>=0;i--){ if(stack[i].opaque!==false){ start=i; break; } }
  for(let i=start;i<stack.length;i++){ const s=stack[i]; if(!s.draw) continue;
    if(s.legacy){ if(s.dim){ ctx.fillStyle='rgba(4,6,20,.62)'; ctx.fillRect(-8,-8,W+16,H+16); } ctx.save(); ctx.translate(LX,LY); s.draw(ctx); ctx.restore(); }
    else s.draw(ctx); }
  ctx.setTransform(1,0,0,1,0,0);
  if(FC.flash>0){ ctx.globalAlpha=Math.min(FC.settings.flash===false?.22:1,FC.flash/6); ctx.fillStyle=FC.flashColor; ctx.fillRect(0,0,W,H); ctx.globalAlpha=1; }
  if(FC.fadeA>0){ ctx.globalAlpha=FC.fadeA; ctx.fillStyle=FC.fadeColor||'#000'; ctx.fillRect(0,0,W,H); ctx.globalAlpha=1; }
  if(FC.toast){ const t=FC.toast; t.t--; if(t.t<=0) FC.toast=null; else { const w=FC.Font.width(t.s)+12; FC.drawWin(ctx,(W-w)>>1,4,w,18); FC.Font.draw(ctx,t.s,((W-w)>>1)+6,8,'w'); } }
}
let last=performance.now(), acc=0;
function loop(now){
  acc+=Math.min(100, now-last); last=now;
  let n=0; while(acc>=1000/60 && n<4){ update(); acc-=1000/60; n++; }
  draw(); present();
  requestAnimationFrame(loop);
}
FC.start=()=>{ setupTouch(); resize(); requestAnimationFrame(loop); };
FC.notify=(s,t=150)=>{ FC.toast={s,t}; };

// ---------------- FINESTRE stile SNES ----------------
const STYLES={
  blue:['#3858d8','#1c2ca0','#08107a'],
  purple:['#8a48c8','#5a2898','#2c0c5c'],
  dark:['#303048','#1c1c30','#0c0c18'],
  red:['#c84848','#902020','#500c0c'],
  gold:['#b8902c','#80601c','#40300c'],
};
let rawWin=null;
Object.defineProperty(FC,'drawWin',{configurable:true,get(){ return trackWin; },set(f){ rawWin=f; }});
FC.rawDrawWin=()=>rawWin;
function trackWin(c,x,y,w,h){ const t=c.getTransform(); if(c===ctx&&t.a===1&&t.d===1) frameWins.push([x+t.e,y+t.f,w,h]); return rawWin.apply(this,arguments); }
FC.drawWin=(c,x,y,w,h,style='blue')=>{
  const s=STYLES[style]||STYLES.blue;
  const g=c.createLinearGradient(0,y,0,y+h); g.addColorStop(0,s[0]); g.addColorStop(.5,s[1]); g.addColorStop(1,s[2]);
  c.fillStyle=g; c.fillRect(x+2,y+2,w-4,h-4);
  // bordo: nero esterno, bianco, grigio
  c.fillStyle='#000'; c.fillRect(x+1,y,w-2,1); c.fillRect(x+1,y+h-1,w-2,1); c.fillRect(x,y+1,1,h-2); c.fillRect(x+w-1,y+1,1,h-2);
  c.fillStyle='#f0f0f8'; c.fillRect(x+2,y+1,w-4,1); c.fillRect(x+1,y+2,1,h-4); c.fillRect(x+2,y+h-2,w-4,1); c.fillRect(x+w-2,y+2,1,h-4);
  c.fillStyle='#9898b0'; c.fillRect(x+2,y+2,w-4,1); c.fillRect(x+2,y+2,1,h-4);
  c.fillStyle='#606078'; c.fillRect(x+2,y+h-3,w-4,1); c.fillRect(x+w-3,y+2,1,h-4);
};
// cursore a mano (originale)
const HAND=['..........','.####.....','#wwww#....','#wwwww####','#wwwwwwwww#','#wwwwww###.','#wwwwwww#..','.#wwwww#...','..#####....'];
let handCv=null;
FC.drawHand=(c,x,y)=>{
  if(!handCv){ handCv=document.createElement('canvas'); handCv.width=12; handCv.height=10; const h=handCv.getContext('2d');
    HAND.forEach((r,yy)=>{ for(let xx=0;xx<r.length;xx++){ const ch=r[xx]; if(ch==='#'){h.fillStyle='#202030';h.fillRect(xx,yy,1,1);} else if(ch==='w'){h.fillStyle=(yy<4?'#ffffff':'#d8d8e8');h.fillRect(xx,yy,1,1);} } }); }
  c.drawImage(handCv,x+((FC.frame>>4)&1),y);
};

// ---------------- MESSAGGI ----------------
// FC.say(nome, testo, {style:'purple', pos:'bottom'|'top'}) -> Promise
class MsgScene{
  constructor(name,text,o){ this.opaque=false; this.o=o||{}; this.name=name;
    const maxW=W-24; this.lines=FC.Font.wrap(text,maxW); this.page=0; this.chars=0; this.per=3; this.done=false; this.res=null; }
  get pageLines(){ return this.lines.slice(this.page*this.per,this.page*this.per+this.per); }
  update(){
    const total=this.pageLines.join('').replace(/\{.\}/g,'').length;
    const sp=[1,2,4,99][FC.settings.textSpeed]??2;
    if(this.chars<total){ this.chars+= (Input.down('b')?99:sp); if(Input.hit('a')) this.chars=total; return; }
    if(Input.hit('a')||Input.hit('b')){
      FC.Audio&&FC.Audio.sfx('tick');
      if((this.page+1)*this.per<this.lines.length){ this.page++; this.chars=0; }
      else { FC.pop(this); this.res&&this.res(); }
    }
  }
  draw(c){
    const h=this.per*FC.Font.LINE+12+(this.name?FC.Font.LINE:0);
    const y=this.o.pos==='top'?4:H-h-4;
    FC.drawWin(c,4,y,W-8,h,this.o.style||'blue');
    let ty=y+6;
    if(this.name){ if(this.o.style==='purple') FC.drawMoon(c,10,ty); FC.Font.draw(c,this.name,this.o.style==='purple'?22:10,ty,'y'); ty+=FC.Font.LINE; }
    let left=this.chars;
    for(const ln of this.pageLines){
      let s=''; let vis=0;
      for(let i=0;i<ln.length;i++){ if(ln[i]==='{'&&ln[i+2]==='}'){ s+=ln.substr(i,3); i+=2; continue; } if(vis>=left) break; s+=ln[i]; vis++; }
      left-=vis; FC.Font.draw(c,s,12,ty,'w'); ty+=FC.Font.LINE;
      if(left<=0) break;
    }
    const total=this.pageLines.join('').replace(/\{.\}/g,'').length;
    if(this.chars>=total && (FC.frame>>4)&1){ c.fillStyle='#fff'; c.fillRect(W-18,y+h-9,5,1); c.fillRect(W-17,y+h-8,3,1); c.fillRect(W-16,y+h-7,1,1); }
  }
}
function drawMoon(c,x,y){ c.fillStyle='#78a8ff'; c.beginPath(); c.arc(x+4,y+4,4,0,7); c.fill(); c.fillStyle='#3c1c6c'; c.beginPath(); c.arc(x+6,y+3,3.4,0,7); c.fill(); }
FC.drawMoon=drawMoon;
FC.say=(name,text,o)=>new Promise(r=>{ const m=new MsgScene(name,text,o); m.res=r; FC.push(m); });
FC.luca=(text)=>FC.say('Lukhà',text,{style:'purple'});
FC.sayAll=async(list)=>{ for(const [n,t,o] of list) await FC.say(n,t,o); };

// ---------------- MENU A LISTA ----------------
// FC.choose(opzioni, {x,y,w,cancel:true,title}) -> Promise<index|-1>
class ChoiceScene{
  constructor(opts,o){ this.opaque=false; this.opts=opts; this.o=o||{}; this.i=this.o.start||0; this.res=null; }
  update(){
    const n=this.opts.length;
    if(Input.nav('down')){ this.i=(this.i+1)%n; FC.Audio.sfx('move'); }
    if(Input.nav('up')){ this.i=(this.i+n-1)%n; FC.Audio.sfx('move'); }
    if(Input.hit('a')){ const op=this.opts[this.i]; if(op && op.disabled){ FC.Audio.sfx('buzz'); return; } FC.Audio.sfx('ok'); FC.pop(this); this.res(this.i); }
    else if(Input.hit('b') && this.o.cancel!==false){ FC.Audio.sfx('back'); FC.pop(this); this.res(-1); }
  }
  draw(c){
    const labels=this.opts.map(o=>typeof o==='string'?o:o.label);
    const need=Math.max(...labels.map(l=>FC.Font.width(FC.Font.strip(l))))+30;
    const w=Math.min(W-8,Math.max(this.o.w||0,need));
    const th=this.o.title?FC.Font.LINE+2:0;
    const h=labels.length*FC.Font.LINE+12+th;
    const x=Math.max(4,Math.min(this.o.x??(W-w-8),W-w-4)), y=this.o.y??(H-h-80);
    FC.drawWin(c,x,y,w,h,this.o.style);
    if(this.o.title) FC.Font.draw(c,this.o.title,x+8,y+5,'y');
    labels.forEach((l,i)=>{ const dis=this.opts[i]&&this.opts[i].disabled; FC.Font.draw(c,l,x+20,y+6+th+i*FC.Font.LINE,dis?'g':'w'); });
    FC.drawHand(c,x+5,y+6+th+this.i*FC.Font.LINE);
  }
}
FC.choose=(opts,o)=>new Promise(r=>{ const s=new ChoiceScene(opts,o); s.res=r; FC.push(s); });
FC.ask=async(name,text,opts,o)=>{ // domanda con messaggio visibile
  const m=new MsgScene(name,text,o); m.per=Math.min(4,m.lines.length); m.chars=99999; m.update=function(){};
  FC.push(m); const r=await FC.choose(opts,Object.assign({cancel:false,y:H-(m.per*FC.Font.LINE+16+(name?FC.Font.LINE:0))-8-(opts.length*FC.Font.LINE+12)},o||{}));
  FC.pop(m); return r;
};

// util
FC.rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
FC.pick=a=>a[Math.floor(Math.random()*a.length)];
FC.clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
FC.shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
FC.makeCanvas=(w,h)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); x.imageSmoothingEnabled=false; return [c,x]; };
FC.loadImg=src=>new Promise(r=>{ const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=src; });
})();
