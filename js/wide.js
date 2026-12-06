// Final Caserta - sfondi in vera pixel art composti con i tile OpenRTP:
// sfondo largo del titolo (480x270) e fondali di battaglia (240x135, mostrati a 2x).
(function(){
const FC=window.FC, TS=16;
const Wd=FC.Wide={};
const cache={};
function mk(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); x.imageSmoothingEnabled=false; return [c,x]; }
function T(x,s,tx,ty,dx,dy){ const im=FC.RTP.img[s]; if(im) x.drawImage(im,tx*TS,ty*TS,TS,TS,dx,dy,TS,TS); }
function EXT(x,name,dx,dy){ const p=FC.RTP.EX&&FC.RTP.EX[name]; if(p) T(x,'x',p[0],p[1],dx,dy); }
function RM(x,name,dx,dy){ const t=FC.Tiles._rmget&&FC.Tiles._rmget(name,0); if(t) x.drawImage(t,dx,dy); }
function prop(x,name,dx,footY){ const im=FC.Tiles.prop(name,0); if(im) x.drawImage(im,Math.round(dx-im.width/2),footY-im.height); return im; }
function rnd(seed){ let s=seed>>>0; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
function sky(x,w,h,top,bot,stars){ const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,top); g.addColorStop(1,bot); x.fillStyle=g; x.fillRect(0,0,w,h);
  const r=rnd(7); for(let i=0;i<stars;i++){ const sx=r()*w|0, sy=r()*h|0, b=r(); x.fillStyle=b>.85?'#ffffff':b>.5?'#b8c8ff':'#6878b8'; x.fillRect(sx,sy,1,1); } }
function moon(x,cx,cy,r){ x.fillStyle='#fff4d0'; x.beginPath(); x.arc(cx,cy,r,0,7); x.fill(); x.fillStyle='rgba(255,244,208,.12)'; x.beginPath(); x.arc(cx,cy,r*2.2,0,7); x.fill(); x.fillStyle='#e8d8a8'; x.fillRect(cx-2,cy-1,2,2); x.fillRect(cx+2,cy+3,1,1); }
function depth(x,w,y0,y1,a){ const g=x.createLinearGradient(0,y0,0,y1); g.addColorStop(0,'rgba(0,0,20,'+a+')'); g.addColorStop(1,'rgba(0,0,20,0)'); x.fillStyle=g; x.fillRect(0,y0,w,y1-y0); }
function vignette(x,w,h,a){ const g=x.createRadialGradient(w/2,h*.45,h*.35,w/2,h*.45,w*.75); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,10,'+a+')'); x.fillStyle=g; x.fillRect(0,0,w,h); }
function floor(x,w,y0,h,fn){ for(let y=y0;y<h;y+=TS) for(let xx=0;xx<w;xx+=TS) fn(xx,y); }

// facciata della Reggia larga quanto serve
function reggia(x,w,y0,gate){
  const cols=Math.ceil(w/TS);
  for(let i=0;i<cols;i++) EXT(x,'regTop',i*TS,y0);
  for(let r=1;r<=3;r++) for(let i=0;i<cols;i++){ const col=i%5===0; EXT(x,col?'regCol':(r!==2&&i%5!==2?'regWin':'regWall'),i*TS,y0+r*TS); }
  for(let i=0;i<cols;i++) EXT(x,'regBase',i*TS,y0+4*TS);
  if(gate){ const gx=((cols>>1)-1)*TS; for(let r=2;r<=4;r++){ RM(x,'regGate',gx,y0+r*TS); RM(x,'regGate',gx+TS,y0+r*TS); } }
}
// fila di palazzi casertani con colori alternati
function palazzi(x,w,y0){
  const K=['Y','P','W','Y','W','P']; const cols=Math.ceil(w/TS);
  for(let i=0;i<cols;i++){ const k=K[Math.floor(i/4)%K.length];
    EXT(x,'roofE',i*TS,y0); EXT(x,i%2?'win'+k:'winb'+k,i*TS,y0+TS); EXT(x,i%2?'wall'+k:'win'+k,i*TS,y0+2*TS); EXT(x,'wall'+k+'base',i*TS,y0+3*TS); }
}

Wd.title=function(){
  if(cache.title) return cache.title; if(!FC.RTP||!FC.RTP.ready) return null;
  const W=FC.W, H=FC.H; const [c,x]=mk(W,H);
  sky(x,W,H,'#03041a','#1c2462',220); moon(x,404,44,9);
  reggia(x,W,138,true);
  floor(x,W,218,H,(xx,y)=>T(x,'ext',12,11,xx,y));
  depth(x,W,218,250,.45);
  for(const lx of [64,160,320,416]) prop(x,'lamp',lx,236);
  vignette(x,W,H,.55);
  return cache.title=c;
};

// fondali di battaglia: 240x135; terreno da y=46 in giù (i personaggi stanno tra 46 e 96)
Wd.battle=function(kind){
  if(!FC.RTP||!FC.RTP.ready) return null; if(cache['b_'+kind]) return cache['b_'+kind];
  const W=240, H=135; const [c,x]=mk(W,H); const G=40;
  if(kind==='town'){
    sky(x,W,G,'#05061e','#1a2058',40); palazzi(x,W,-18);
    floor(x,W,G-4,H,(xx,y)=>T(x,'ext',12,11,xx,y));
    x.fillStyle='rgba(0,0,0,.25)'; x.fillRect(0,G-4,W,2);
    for(const lx of [28,124,212]) prop(x,'lamp',lx,G+2);
    depth(x,W,G-4,G+26,.5);
  } else if(kind==='gate'){
    sky(x,W,G,'#05061e','#1a2058',40); reggia(x,W,-34,true);
    floor(x,W,G-4,H,(xx,y)=>T(x,'ext',10,6,xx,y));
    for(const lx of [40,200]) prop(x,'cone',lx,G+4);
    depth(x,W,G-4,G+28,.5);
  } else if(kind==='forest'){
    sky(x,W,30,'#071028','#22305c',30); moon(x,200,12,5);
    for(let y=6;y<G;y+=TS) for(let xx=-8;xx<W;xx+=TS) T(x,'wld',7,10,xx,y);
    for(let i=0;i<W;i+=TS) T(x,'wld',7,8+3,i,G-2);
    floor(x,W,G+8,H,(xx,y)=>T(x,'wld',10,6,xx,y));
    for(const lx of [14,226]) prop(x,'fir',lx,G+10);
    depth(x,W,G,G+30,.45);
  } else if(kind==='palace'){
    for(let r=0;r<3;r++) for(let i=0;i<W;i+=TS) EXT(x,r===1&&(i/TS)%4===1?'goldWallTop':'goldWall',i,r*TS-6);
    floor(x,W,G-6,H,(xx,y)=>T(x,'ext',13,11,xx,y));
    // tappeto rosso orizzontale con bordo dorato
    for(let i=0;i<W;i+=TS){ T(x,'dun',19,4,i,G+14); T(x,'dun',19,5,i,G+30); T(x,'dun',19,7,i,G+46); }
    for(const px of [8,72,152,216]){ T(x,'int',29,2,px,G-38); T(x,'int',29,3,px,G-22); }
    depth(x,W,G-6,G+20,.4);
  } else if(kind==='throne'){
    x.fillStyle='#0c0a18'; x.fillRect(0,0,W,H);
    for(let r=0;r<3;r++) for(let i=0;i<W;i+=TS) T(x,'dun',22,r%2,i,r*TS-4);
    floor(x,W,G-4,H,(xx,y)=>T(x,'dun',7,6,xx,y));
    for(let y=G-4;y<H;y+=TS){ T(x,'dun',18,5,104,y); T(x,'dun',19,5,120,y); }
    for(const lx of [30,210]) prop(x,'crystalP',lx,G+6);
    depth(x,W,G-4,G+30,.55);
  } else {
    sky(x,W,G,'#3a6ab0','#9cc8f0',0);
    for(let i=-8;i<W;i+=TS) T(x,'int',1,13,i,G-30), T(x,'int',1,14,i,G-14);
    floor(x,W,G,H,(xx,y)=>T(x,'ext',1,10,xx,y));
    depth(x,W,G,G+20,.3);
  }
  vignette(x,W,H,.45);
  return cache['b_'+kind]=c;
};

// mostri ridisegnati per la scena di battaglia (dagli originali in alta risoluzione)
const BM_IDS=['aperitivoro','bucavor','burocrat','dissestus','golem','krampus','leone','luminarion','marcyanese','mozzarellan','omega','pendolaris','piccionazzo','struffolimp','turistus','ztl'];
FC.BM={img:{},wh:{},white(id){ if(this.wh[id]) return this.wh[id]; const s=this.img[id]; const [c,x]=mk(s.width,s.height); x.drawImage(s,0,0); x.globalCompositeOperation='source-in'; x.fillStyle='#fff'; x.fillRect(0,0,s.width,s.height); return this.wh[id]=c; }};
Wd.load=async function(){ await Promise.all(BM_IDS.map(id=>new Promise(res=>{ const i=new Image(); i.onload=()=>{ FC.BM.img[id]=i; res(); }; i.onerror=()=>res(); i.src='assets/bm/'+id+'.png'; }))); };
})();
