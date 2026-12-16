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

// ---------- TITOLO: la Reggia di notte, sotto la neve (illustrazione disegnata pixel per pixel) ----------
function px(x,c,a,b,w,h){ x.fillStyle=c; x.fillRect(a,b,w,h); }
function reggiaNight(x,W,H,golden){
  const r=rnd(1752);
  // cielo: notte profonda, bagliore caldo della città all'orizzonte
  const g=x.createLinearGradient(0,0,0,170); g.addColorStop(0,'#04061a'); g.addColorStop(.55,'#121a48'); g.addColorStop(.85,'#2a2c5c'); g.addColorStop(1,'#4a3a5e'); x.fillStyle=g; x.fillRect(0,0,W,H);
  for(let i=0;i<260;i++){ const sx=r()*W|0, sy=r()*140|0, b=r(); px(x,b>.93?'#ffffff':b>.6?'#aab8f0':'#5a68a8',sx,sy,1,1); if(b>.985){ px(x,'#8090d0',sx-1,sy,3,1); px(x,'#8090d0',sx,sy-1,1,3); px(x,'#ffffff',sx,sy,1,1); } }
  // luna con alone a bande (niente sfumature morbide: anelli in pixel)
  const mx=404, my=44; [[22,'rgba(255,240,200,.05)'],[17,'rgba(255,240,200,.07)'],[13,'rgba(255,240,200,.09)']].forEach(([rr,c])=>{ x.fillStyle=c; x.beginPath(); x.arc(mx,my,rr,0,7); x.fill(); });
  for(let yy=-10;yy<=10;yy++) for(let xx=-10;xx<=10;xx++){ const d=Math.hypot(xx,yy), d2=Math.hypot(xx-5,yy-3); if(d<=10&&d2>8){ const l=(-xx-yy)/20; px(x,l>.25?'#fff8e0':l>-.05?'#f4e2b0':'#d8c088',mx+xx,my+yy,1,1); } }
  // monti Tifata in lontananza
  for(let xx=0;xx<W;xx++){ const hgt=34+Math.sin(xx/37)*8+Math.sin(xx/13+1)*3+Math.sin(xx/91+2)*12; px(x,'#1a1e46',xx,138-hgt,1,hgt+80); px(x,'#283060',xx,138-hgt,1,1); }
  for(let xx=0;xx<W;xx++){ const hgt=12+Math.sin(xx/23+4)*4+Math.sin(xx/61)*6; px(x,'#141838',xx,170-hgt,1,hgt+40); }
  // ---- facciata ----
  const L=14, R=W-14, TOP=118, BASE=204;
  const wallHi='#6a6f9c', wall='#5a5e8c', wallLo='#4a4c78', ledge='#7e84b4', dark='#1a1c3a', lit=['#ffd884','#f4b65c','#ffe6a8'];
  const body=(a,b,top)=>{ px(x,wall,a,top,b-a,BASE-top); px(x,wallHi,a,top,b-a,2); px(x,wallLo,a,BASE-8,b-a,8); };
  body(L,R,TOP);
  // padiglioni d'angolo e corpo centrale, leggermente più alti e più chiari
  const pav=[[L,L+44],[R-44,R]], mid=[W/2-38,W/2+38];
  for(const [a,b] of pav){ px(x,'#62669a',a,TOP-8,b-a,BASE-TOP+8); px(x,wallHi,a,TOP-8,b-a,2); }
  px(x,'#666aa0',mid[0],TOP-16,mid[1]-mid[0],BASE-TOP+16); px(x,wallHi,mid[0],TOP-16,mid[1]-mid[0],2);
  // balaustra sul tetto
  const balu=(a,b,y)=>{ px(x,ledge,a,y-1,b-a,1); for(let xx=a;xx<b;xx+=3) px(x,'#545890',xx,y-4,1,3); px(x,ledge,a,y-5,b-a,1); };
  balu(L+44,R-44,TOP); balu(pav[0][0],pav[0][1],TOP-8); balu(pav[1][0],pav[1][1],TOP-8);
  // cupola mai costruita: al suo posto un cantiere con la gru (la Reggia incompiuta di Dissestus)
  const cx=W/2; if(!golden){ px(x,'#3a3e66',cx-30,TOP-20,60,4);
  for(let xx=cx-28;xx<=cx+28;xx+=7){ px(x,'#8a6a3a',xx,TOP-40,1,20); } for(let yy=TOP-40;yy<TOP-20;yy+=6) px(x,'#8a6a3a',cx-28,yy,57,1);
  px(x,'#c88a2a',cx+40,TOP-78,2,62); px(x,'#c88a2a',cx-6,TOP-78,70,2); px(x,'#c88a2a',cx+52,TOP-74,1,1);
  for(let xx=cx-4;xx<cx+64;xx+=4) px(x,'#a06a1a',xx,TOP-76,1,1); px(x,'#606080',cx+6,TOP-76,1,18); px(x,'#c8c8d8',cx+4,TOP-58,5,3);
  px(x,'#ff3a2a',cx+41,TOP-80,1,1); } // luce rossa sulla gru
  else { // età d'oro: il corpo centrale ha la sua corona di statue
    for(let k=-3;k<=3;k++){ px(x,'#9aa0d0',cx+k*9-1,TOP-24,3,8); px(x,'#b8bee8',cx+k*9,TOP-27,1,3); } }
  // cornicioni con la neve
  const snowLine=(a,b,y)=>{ for(let xx=a;xx<b;xx++){ if(r()<.88) px(x,'#e8eeff',xx,y,1,1); if(r()<.25) px(x,'#c8d0f0',xx,y+1,1,1); } };
  for(const y of [TOP,TOP+28,TOP+56]) { px(x,ledge,L,y+2,R-L,1); snowLine(L,R,y+1); }
  snowLine(pav[0][0],pav[0][1],TOP-9); snowLine(pav[1][0],pav[1][1],TOP-9); snowLine(mid[0],mid[1],TOP-17); snowLine(L+44,R-44,TOP-6);
  // finestre: tre ordini, timpani sul piano nobile, molte accese
  const winRow=(y,h,tymp)=>{ for(let xx=L+6;xx<R-6;xx+=10){ if(xx>W/2-16&&xx<W/2+12&&y>TOP+40) continue;
      const on=r()<.46, c=on?lit[(r()*3)|0]:dark; px(x,'#3c3e68',xx-1,y-1,6,h+2); px(x,c,xx,y,4,h); if(on){ px(x,'#fff2c8',xx+1,y+1,1,h-3); px(x,'rgba(255,200,110,.10)',xx-3,y-3,10,h+6); }
      if(tymp){ px(x,ledge,xx-1,y-3,6,1); px(x,ledge,xx,y-4,4,1); px(x,'#e8eeff',xx,y-5,4,1); } } };
  winRow(TOP+10,10,false); winRow(TOP+36,13,true); winRow(TOP+62,9,false);
  // lesene ogni cinque finestre
  for(let xx=L+3;xx<R;xx+=50) { px(x,'#70749e',xx,TOP+4,2,BASE-TOP-12); }
  // colonne del corpo centrale
  for(const cxx of [W/2-34,W/2-24,W/2+22,W/2+32]){ px(x,'#8288b8',cxx,TOP-12,3,74); px(x,'#a0a6d0',cxx,TOP-12,1,74); px(x,'#5a5e8c',cxx+2,TOP-12,1,74); px(x,'#a0a6d0',cxx-1,TOP-13,5,1); }
  // piano terra a bugnato
  for(let y=TOP+74;y<BASE;y+=4){ px(x,'#44467a',L,y,R-L,1); }
  // portale centrale: tre archi con la luce calda dell'atrio
  for(const ax of [W/2-26,W/2-7,W/2+12]){ px(x,'#2a1c18',ax,TOP+64,14,BASE-TOP-64); px(x,'#ffcf7a',ax+2,TOP+68,10,BASE-TOP-68); px(x,'#ffe6b0',ax+4,TOP+70,6,BASE-TOP-72);
    px(x,'#2a1c18',ax+1,TOP+63,12,1); px(x,'#2a1c18',ax+3,TOP+62,8,1); px(x,'#e8eeff',ax+3,TOP+61,8,1); }
  // ---- piazza innevata ----
  const gg=x.createLinearGradient(0,BASE,0,H); gg.addColorStop(0,'#aab4e4'); gg.addColorStop(.3,'#8e98cc'); gg.addColorStop(1,'#5c6498'); x.fillStyle=gg; x.fillRect(0,BASE,W,H-BASE);
  px(x,'#3a3c6a',0,BASE,W,2);
  // luce dell'atrio che si allunga sulla neve
  for(let i=0;i<40;i++){ const y=BASE+2+i, w=44+i*2.2; x.fillStyle=`rgba(255,214,140,${.22*(1-i/40)})`; x.fillRect(Math.round(W/2-w/2),y,Math.round(w),1); }
  // impronte e rilievi nella neve
  for(let i=0;i<180;i++){ const sx=r()*W|0, sy=BASE+4+(r()*(H-BASE-4))|0; px(x,r()<.5?'#c8d0f4':'#7a82b8',sx,sy,2,1); }
  for(let y=BASE+20;y<H;y+=7){ const sx=W/2-4+((y*7)%5)-2; px(x,'#6e76ac',sx,y,2,2); px(x,'#6e76ac',sx+7,y+3,2,2); }
}
Wd.title=function(){
  if(cache.title) return cache.title; if(!FC.RTP||!FC.RTP.ready) return null;
  const W=FC.W, H=FC.H; const [c,x]=mk(W,H);
  reggiaNight(x,W,H);
  // lampioni (pxl) con alone caldo, e due abeti illuminati ai lati
  for(const lx of [72,150,330,408]){ const im=prop(x,'lamp',lx,246); x.globalCompositeOperation='lighter'; const g=x.createRadialGradient(lx,246-(im?im.height:30)+4,1,lx,246-(im?im.height:30)+4,26); g.addColorStop(0,'rgba(255,200,110,.45)'); g.addColorStop(1,'rgba(255,200,110,0)'); x.fillStyle=g; x.fillRect(lx-30,180,60,70); x.globalCompositeOperation='source-over'; }
  prop(x,'fir',26,252); prop(x,'fir',454,252);
  vignette(x,W,H,.5);
  return cache.title=c;
};
// sfondo del prologo: la stessa veduta, al tramonto dorato del regno che fu
Wd.dusk=function(){
  if(cache.dusk) return cache.dusk; if(!FC.RTP||!FC.RTP.ready) return null; const W=FC.W,H=FC.H; const [c,x]=mk(W,H);
  reggiaNight(x,W,H,true); for(const lx of [72,150,330,408]) prop(x,'lamp',lx,246); prop(x,'fir',26,252); prop(x,'fir',454,252); x.globalCompositeOperation='overlay'; const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,'#c86a3a'); g.addColorStop(.6,'#e8a050'); g.addColorStop(1,'#6a4a6a'); x.fillStyle=g; x.fillRect(0,0,W,H);
  x.globalCompositeOperation='source-over'; return cache.dusk=c; };

// fondali di battaglia: 240x135; terreno da y=46 in giù (i personaggi stanno tra 46 e 96)
// ---------- fondali di battaglia: scene in prospettiva (240x135, a 2x) ----------
// orizzonte a y≈44; i piedi di eroi e nemici stanno tra 50 e 96
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
// pavimento in prospettiva: fn(wx,wz) -> [r,g,b]; nebbia verso l'orizzonte
function persp(x,W,H,hz,fog,fn){ const d=x.getImageData(0,hz,W,H-hz), p=d.data, F=hex(fog);
  for(let y=0;y<H-hz;y++){ const z=120/(y+1.5); const fo=Math.min(1,Math.pow(z/60,.7));
    for(let xx=0;xx<W;xx++){ // 2x2 campioni per pixel: niente moiré verso l'orizzonte
      let r=0,g=0,b=0; for(const [ox,oy] of [[.25,.25],[.75,.25],[.25,.75],[.75,.75]]){ const zz=120/(y+oy+1); const wx=(xx+ox-W/2)*zz/40; const q=fn(wx,zz,xx,y+hz); r+=q[0]; g+=q[1]; b+=q[2]; }
      let c=[r/4,g/4,b/4]; c=mix(c,F,fo*.85); const k=(y*W+xx)*4; p[k]=c[0]; p[k+1]=c[1]; p[k+2]=c[2]; p[k+3]=255; } }
  x.putImageData(d,0,hz); }
function stars(x,W,h,n,seed){ const r=rnd(seed); for(let i=0;i<n;i++){ const b=r(); px(x,b>.9?'#ffffff':b>.5?'#9aa8e8':'#5a64a0',r()*W|0,r()*h|0,1,1); } }
function glow(x,cx,cy,rad,col,a){ x.save(); x.globalCompositeOperation='lighter'; const g=x.createRadialGradient(cx,cy,0,cx,cy,rad); g.addColorStop(0,`rgba(${col},${a})`); g.addColorStop(1,`rgba(${col},0)`); x.fillStyle=g; x.fillRect(cx-rad,cy-rad,rad*2,rad*2); x.restore(); }
function skyline(x,W,base,hMin,hMax,col,winCol,seed,winP){ const r=rnd(seed); let xx=-4;
  while(xx<W){ const w=14+(r()*16|0), h=hMin+(r()*(hMax-hMin)|0); px(x,col,xx,base-h,w,h+2); px(x,'rgba(255,255,255,.06)',xx,base-h,w,1);
    if(winCol) for(let wy=base-h+3;wy<base-3;wy+=5) for(let wx=xx+2;wx<xx+w-2;wx+=4) if(r()<winP) px(x,winCol[(r()*winCol.length)|0],wx,wy,2,2);
    xx+=w+(r()*3|0); } }
function fir(x,cx,base,h,col,snow){ // abete a tre palchi, neve sul lato in luce
  for(let t=0;t<3;t++){ const top=base-h+t*Math.round(h*.28), th=Math.round(h*.45), wmax=Math.round(h*(.22+t*.1));
    for(let k=0;k<th;k++){ const w=Math.max(0,Math.round(wmax*k/th)); px(x,col,cx-w,top+k,w*2+1,1); if(snow&&k>1) px(x,snow,cx-w,top+k,Math.max(1,Math.round(w*.5)),1); } }
  px(x,'#2a1a14',cx-1,base,3,3); }

Wd.battle=function(kind){
  if(!FC.RTP||!FC.RTP.ready) return null; if(cache['b_'+kind]) return cache['b_'+kind];
  const W=240, H=135, HZ=44; const [c,x]=mk(W,H);
  const sk=(top,bot)=>{ const g=x.createLinearGradient(0,0,0,HZ); g.addColorStop(0,top); g.addColorStop(1,bot); x.fillStyle=g; x.fillRect(0,0,W,HZ+2); };
  if(kind==='town'){ // Corso di Casertan, notte di Vigilia
    sk('#05061e','#2a2c5c'); stars(x,W,30,60,3); moon(x,206,10,4);
    skyline(x,W,HZ,10,22,'#1c2048',['#f0c060','#d89040'],11,.35);
    skyline(x,W,HZ+2,16,30,'#2a2e5e',['#ffd884','#f4b65c','#40406a'],12,.45);
    // luminarie spente appese tra i palazzi
    for(let k=0;k<3;k++){ const y0=12+k*6; for(let xx=0;xx<W;xx+=2){ const yy=Math.round(y0+Math.sin(xx/W*Math.PI)*8); px(x,'#3a3a5a',xx,yy,1,1); if(xx%8===0) px(x,'#5a5a7a',xx,yy+1,1,1); } }
    const A=hex('#6a6488'),B=hex('#565274'),S=hex('#c8d0f0'),Lw=hex('#3a3858');
    persp(x,W,H,HZ,'#2a2c5c',(wx,z,xx,y)=>{ const cx=Math.floor(wx*2), cz=Math.floor(z*2); let col=((cx+cz)&1)?A:B;
      if(Math.abs(wx)>7.5) col=mix(col,S,.65); else if(z<10&&(((wx*2)%1+1)%1<.08||((z*2)%1)<.06)) col=Lw; return col; });
    for(const lx of [8,232]){ prop(x,'lamp',lx,HZ+30); glow(x,lx,HZ+2,34,'255,200,110',.32); }
  } else if(kind==='gate'){ // il varco della ZTL davanti alla Reggia
    sk('#05061e','#2a2c5c'); stars(x,W,26,50,5);
    // la Reggia in fondo, lunga e bassa
    px(x,'#4a4e7c',0,HZ-20,W,22); px(x,'#5a5e8c',W/2-22,HZ-26,44,28); px(x,'#6a6f9c',0,HZ-20,W,1); px(x,'#e8eeff',0,HZ-21,W,1);
    const r=rnd(9); for(let yy=HZ-17;yy<HZ-2;yy+=5) for(let xx=3;xx<W;xx+=5) if(!(xx>W/2-6&&xx<W/2+6&&yy>HZ-10)) px(x,r()<.45?'#ffd884':'#22244a',xx,yy,2,3);
    px(x,'#ffcf7a',W/2-4,HZ-9,8,9); glow(x,W/2,HZ-4,30,'255,200,120',.25);
    const A=hex('#9aa2d4'),B=hex('#8a92c6'),BL=hex('#2a5ad0'),WH=hex('#e0e6ff');
    persp(x,W,H,HZ,'#3a3c6a',(wx,z)=>{ let col=(((Math.floor(wx*3)+Math.floor(z*3))&1)?A:B);
      // strisce blu dei parcheggi, in prospettiva
      const lane=((wx%3)+3)%3; if(Math.abs(wx)>2&&lane<.12) col=BL; if(Math.abs(wx)>2&&((z%2.5)+2.5)%2.5<.1) col=BL;
      if(Math.abs(wx)<.08&&((z*1.5)%2)<1) col=WH; return col; });
    for(const lx of [20,220]) prop(x,'cone',lx,HZ+22);
  } else if(kind==='forest'){ // il Bosco Incantato della Flora
    sk('#061030','#1e3060'); stars(x,W,24,40,7); moon(x,34,10,4);
    for(let xx=-6;xx<W+10;xx+=11) fir(x,xx,HZ-2,22+(xx*7%9),'#10203e','#2a3c6a');
    for(let xx=-2;xx<W+10;xx+=17) fir(x,xx+5,HZ+4,32+(xx*5%11),'#16284a','#3a5288');
    // lucine fatate sugli alberi
    const r=rnd(21); for(let k=0;k<46;k++){ const lx=r()*W|0, ly=10+r()*34|0, col=['255,90,90','255,220,90','120,220,255','160,255,140'][k%4]; px(x,`rgb(${col})`,lx,ly,1,1); glow(x,lx,ly,4,col,.35); }
    const S1=hex('#dfe6fa'),S2=hex('#c6d0ee'),P=hex('#8a7a8a');
    persp(x,W,H,HZ,'#3a4a78',(wx,z)=>{ const n=(Math.sin(wx*3.1+z*1.7)+Math.sin(wx*1.3-z*2.9))*.25; let col=mix(S1,S2,.5+n); if(Math.abs(wx+Math.sin(z*.5)*1.2)<1.1) col=mix(col,P,.55); return col; });
    for(const lx of [12,228]){ prop(x,'fir',lx,HZ+30); }
    x.fillStyle='rgba(180,200,255,.10)'; x.fillRect(0,HZ-4,W,10);
  } else if(kind==='palace'){ // saloni della Reggia
    const g=x.createLinearGradient(0,0,0,HZ); g.addColorStop(0,'#5a3a1a'); g.addColorStop(1,'#b08040'); x.fillStyle=g; x.fillRect(0,0,W,HZ+2);
    for(let xx=8;xx<W;xx+=40){ px(x,'#e8c070',xx,0,8,HZ); px(x,'#fff0b0',xx+1,0,1,HZ); px(x,'#8a5a24',xx+7,0,1,HZ); // lesene dorate
      px(x,'#3a2410',xx+14,6,18,HZ-6); px(x,'#c89850',xx+14,5,18,1); x.fillStyle='#3a2410'; x.beginPath(); x.arc(xx+23,6,9,Math.PI,0); x.fill(); // archi con quadri scuri
      px(x,'#6a4a8a',xx+17,14,12,16); px(x,'#d8b060',xx+16,13,14,1); px(x,'#d8b060',xx+16,30,14,1); }
    for(const lx of [60,180]){ px(x,'#d8b060',lx,0,1,8); for(let k=-6;k<=6;k+=3){ px(x,'#ffe6a0',lx+k,9,1,2); } glow(x,lx,10,26,'255,220,150',.4); } // lampadari
    const M1=hex('#e8e2d4'),M2=hex('#5a4e46'),R=hex('#a8241e'),GD=hex('#e0b050');
    persp(x,W,H,HZ,'#8a6a40',(wx,z)=>{ let col=((Math.floor(wx*1.5)+Math.floor(z*1.5))&1)?M1:M2; const a=Math.abs(wx); if(a<1.6) col=R; else if(a<1.75) col=GD; return col; });
  } else if(kind==='throne'){ // sala del trono, presa da Dissestus
    const g=x.createLinearGradient(0,0,0,HZ); g.addColorStop(0,'#0a0614'); g.addColorStop(1,'#2a1440'); x.fillStyle=g; x.fillRect(0,0,W,HZ+2);
    for(let xx=6;xx<W;xx+=34){ px(x,'#3a2a54',xx,0,9,HZ); px(x,'#5a4478',xx+1,0,1,HZ); px(x,'#1a1028',xx+8,0,1,HZ); }
    // il trono in fondo, sotto una luce malata
    px(x,'#3a1a1a',W/2-9,HZ-24,18,24); px(x,'#c89850',W/2-9,HZ-25,18,1); px(x,'#7a1a24',W/2-6,HZ-18,12,14);
    glow(x,W/2,HZ-14,46,'160,60,255',.35);
    const D1=hex('#2a2040'),D2=hex('#1a1428'),R=hex('#5a1424'),GD=hex('#8a6a30');
    persp(x,W,H,HZ,'#2a1440',(wx,z)=>{ let col=((Math.floor(wx)+Math.floor(z))&1)?D1:D2; const a=Math.abs(wx); if(a<1.2) col=R; else if(a<1.32) col=GD; return col; });
    for(const lx of [24,216]){ prop(x,'crystalP',lx,HZ+26); glow(x,lx,HZ+8,30,'180,80,255',.35); }
  } else {
    sk('#3a6ab0','#9cc8f0'); px(x,'#5a8a5a',0,HZ-6,W,8);
    const A=hex('#6aa060'),B=hex('#5a9050'); persp(x,W,H,HZ,'#9cc8f0',(wx,z)=>((Math.floor(wx*2)+Math.floor(z*2))&1)?A:B);
  }
  vignette(x,W,H,.4);
  return cache['b_'+kind]=c;
};


// mostri ridisegnati per la scena di battaglia (dagli originali in alta risoluzione)
const BM_IDS=['aperitivoro','bucavor','burocrat','dissestus','golem','krampus','leone','luminarion','marcyanese','mozzarellan','omega','pendolaris','piccionazzo','struffolimp','turistus','ztl'];
FC.BM={img:{},wh:{},white(id){ if(this.wh[id]) return this.wh[id]; const s=this.img[id]; const [c,x]=mk(s.width,s.height); x.drawImage(s,0,0); x.globalCompositeOperation='source-in'; x.fillStyle='#fff'; x.fillRect(0,0,s.width,s.height); return this.wh[id]=c; }};
Wd.load=async function(){ await Promise.all(BM_IDS.map(id=>new Promise(res=>{ const i=new Image(); i.onload=()=>{ FC.BM.img[id]=i; res(); }; i.onerror=()=>res(); i.src='assets/bm/'+id+'.png'; }))); };
})();
