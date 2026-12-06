// Final Caserta - tile OpenRTP (finalbossblues, CC0) con autotile in stile RPG Maker 2000.
// Ogni mappa viene "cotta" una volta al caricamento in poche tele (una per fotogramma dell'acqua):
// il campo poi disegna solo quelle. Se qualcosa non si carica si torna ai tile Remaster.
(function(){
const FC=window.FC, TS=16, Q=8;
const RTP=FC.RTP={ready:false, img:{}};
const SHEETS={ext:'ext',int:'int',dun:'dun',wld:'wld',x:'extra'};
// foglio disegnato con pxl (assets/px/caserta.px.js): rettangoli per nome, con i fotogrammi delle animazioni
RTP.PX={};

// ---------- definizioni dei tile ----------
// a:[bx,by]  autotile 3x4 (bordi calcolati); edge: nomi che fanno da "bordo" (default: tutto ciò che non è lo stesso tile)
// t:[x,y]    tile fisso;  f:[[x,y],..] animato;  box:[bx,by] riquadro 3x3 (angoli/lati/centro);  o: oggetti sovrapposti
// base: tile da disegnare sotto;  rm: usa il tile Remaster con quel nome
const GRASSY=['grass','grass2','hedge','snowgrass','fence','dirt','water'];
const DEF={};
RTP.DEF=DEF;

function img(s){ return RTP.img[s]; }
function drawT(c,s,x,y,dx,dy){ c.drawImage(img(s),x*TS,y*TS,TS,TS,dx,dy,TS,TS); }
function drawQ(c,s,qx,qy,dx,dy){ c.drawImage(img(s),qx*Q,qy*Q,Q,Q,dx,dy,Q,Q); }

// quarto di autotile: v=vicino verticale uguale, h=orizzontale uguale, d=diagonale uguale
function autoQuarter(c,s,bx,by,qx,qy,v,h,d,dx,dy){
  let tx,ty,ix=qx,iy=qy;
  if(v&&h&&!d){ tx=2; ty=0; ix=1-qx; iy=1-qy; }      // angolo interno
  else { tx=h?1:(qx?2:0); ty=v?2:(qy?3:1); }
  drawQ(c,s,(bx+tx)*2+ix,(by+ty)*2+iy,dx+qx*Q,dy+qy*Q);
}
function boxTile(c,s,bx,by,same,dx,dy,rowsMap){
  const u=same(0,-1), d=same(0,1), l=same(-1,0), r=same(1,0);
  const tx=l&&r?1:(!l?0:2), ty=u&&d?1:(!u?0:2);
  drawT(c,s,bx+tx,by+(rowsMap?rowsMap[ty]:ty),dx,dy);
}

// disegna il tile `name` alla cella (x,y) della griglia nomi `N`, fotogramma f
function drawCell(c,N,x,y,name,f,dx,dy,depth=0){
  const D=DEF[name];
  if(!D){ const t=FC.Tiles&&FC.Tiles.get&&FC.Tiles._rmget?FC.Tiles._rmget(name,f):null; if(t) c.drawImage(t,dx,dy); return; }
  if(D.base && depth<3) drawCell(c,N,x,y,D.base,f,dx,dy,depth+1);
  const s=D.s||'ext';
  if(D.rm){ const t=FC.Tiles._rmget(D.rm,f); if(t) c.drawImage(t,dx,dy); }
  else if(D.a){
    const join=D.join||[], edge=D.edge;
    const same=(ox,oy)=>{ const row=N[y+oy]; if(!row) return true; const n=row[x+ox]; if(n===undefined) return true;
      if(n===name||join.includes(n)) return true; return edge?!edge.includes(n):false; };
    const [bx,by]=D.a;
    for(let qy=0;qy<2;qy++) for(let qx=0;qx<2;qx++){ const sx=qx?1:-1, sy=qy?1:-1;
      autoQuarter(c,s,bx,by,qx,qy,same(0,sy),same(sx,0),same(sx,sy),dx,dy); }
  }
  else if(D.box){ const join=D.join||[]; const same=(ox,oy)=>{ const row=N[y+oy]; if(!row) return true; const n=row[x+ox]; return n===undefined||n===name||join.includes(n); };
    boxTile(c,s,D.box[0],D.box[1],same,dx,dy,D.rows); }
  else if(D.pr){ const L=RTP.PX[D.pr]; if(L){ const r=L[f%L.length]; c.drawImage(img('px'),r.x,r.y,r.w,r.h,dx,dy,r.w,r.h); } }
  else if(D.f){ const fr=D.f[f%D.f.length]; drawT(c,s,fr[0],fr[1],dx,dy); }
  else if(D.t){ let t=D.t; if(D.v){ const h=((x*73856093)^(y*19349663))>>>0; if(h%D.vr===0) t=D.v[(h>>>4)%D.v.length]; } drawT(c,s,t[0],t[1],dx,dy); }
  if(D.o) for(const o of D.o) drawT(c,o[0],o[1],o[2],dx+(o[3]||0)*TS,dy+(o[4]||0)*TS);
  // decorazioni sparse e calpestabili (fiori, foglie), scelte in modo stabile per casella
  if(D.deco&&depth===0){ const h=((x*2654435761)^(y*40503)^0x5bd1e995)>>>0; if(h%D.dr===0){ const o=D.deco[(h>>>8)%D.deco.length]; drawT(c,o[0],o[1],o[2],dx,dy); } }
}
RTP.drawCell=drawCell;

// ---------- cottura di una mappa ----------
RTP.bake=function(field){
  if(!RTP.ready||!field.map) return null;
  const M=field.map; if(M.noRtp) return null;
  const w=field.w, h=field.h, L=ch=>(M.legend||{})[ch]||FC.LEGEND[ch];
  // due griglie: sotto (under) e principale
  const N=[], U=[];
  for(let y=0;y<h;y++){ N[y]=[]; U[y]=[]; for(let x=0;x<w;x++){ const ch=field.grid[y][x]; const l=(ch===undefined||ch===' ')?null:L(ch);
    N[y][x]=l?l.t:null; U[y][x]=l&&l.under?l.under:null; } }
  // per gli autotile conta il tile "visibile" sotto agli oggetti (es. recinzione sopra l'erba = erba)
  const NE=N.map((r,y)=>r.map((n,x)=>U[y][x]&&DEF[n]&&DEF[n].transparent?U[y][x]:n));
  let nf=1; for(const n of new Set(N.flat().concat(U.flat()))){ const D=n&&DEF[n]; if(D&&D.f) nf=Math.max(nf,D.f.length); if(n&&!D&&FC.Tiles._rmFrames) nf=Math.max(nf,Math.min(4,FC.Tiles._rmFrames(n))); }
  const frames=[];
  for(let f=0;f<nf;f++){
    const cv=document.createElement('canvas'); cv.width=w*TS; cv.height=h*TS; const c=cv.getContext('2d'); c.imageSmoothingEnabled=false;
    c.fillStyle=M.bgColor||'#000'; c.fillRect(0,0,cv.width,cv.height);
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){
      if(U[y][x]) drawCell(c,NE,x,y,U[y][x],f,x*TS,y*TS);
      if(N[y][x]) drawCell(c,NE,x,y,N[y][x],f,x*TS,y*TS);
    }
    if(M.decor) for(const d of M.decor){ const D=DEF[d.t]; if(D) drawCell(c,NE,d.x,d.y,d.t,f,d.x*TS,d.y*TS); }
    frames.push(cv);
  }
  return frames;
};

// ---------- luce notturna (dettaglio "firma"): buio blu con aloni caldi ----------
// sorgenti: lampioni, alberi di Natale, luminarie, bancarelle, fuoco, cristalli, finestre
const LIGHTS={lamp:[30,0,'#ffcf70'],fir:[34,.45,'#ffd890'],luminarie:[28,.3,'#ffe0a0'],casetta:[26,.4,'#ffc070'],fire:[40,.5,'#ff9a40'],crystalP:[30,.5,'#c080ff'],crystal:[30,.5,'#80c0ff'],star:[24,.4,'#fff0a0'],presepe:[22,.5,'#ffd080']};
RTP.NIGHT={casertan:.42,flora:.36};
RTP.lightMap=function(field){
  const a=RTP.NIGHT[field.mapId]; if(!a||!RTP.ready) return null;
  const w=field.w*TS, h=field.h*TS; const dark=document.createElement('canvas'); dark.width=w; dark.height=h; const d=dark.getContext('2d');
  const glow=document.createElement('canvas'); glow.width=w; glow.height=h; const g=glow.getContext('2d');
  d.fillStyle='rgba(14,18,58,'+a+')'; d.fillRect(0,0,w,h);
  const add=(x,y,r,col,k)=>{ d.globalCompositeOperation='destination-out'; let gr=d.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,'rgba(0,0,0,'+(.9*k)+')'); gr.addColorStop(1,'rgba(0,0,0,0)'); d.fillStyle=gr; d.fillRect(x-r,y-r,2*r,2*r);
    gr=g.createRadialGradient(x,y,0,x,y,r*.8); gr.addColorStop(0,col+'55'); gr.addColorStop(1,col+'00'); g.fillStyle=gr; g.fillRect(x-r,y-r,2*r,2*r); };
  for(const p of field.props){ const n=typeof p.p==='function'?p.p():p.p; const L=LIGHTS[n]; if(!L) continue; const img=FC.Tiles.prop(n,0); if(!img) continue;
    const bx=p.x*TS+(p.ox||0)+(img._ox||0)+img.width/2, top=(p.y+1)*TS+(p.oy||0)-img.height; add(bx,top+img.height*L[1]+4,L[0],L[2],1); }
  const M=field.map, Lg=ch=>(M.legend||{})[ch]||FC.LEGEND[ch];
  for(let y=0;y<field.h;y++) for(let x=0;x<field.w;x++){ const l=Lg(field.grid[y][x]); if(!l) continue; if(/^(win|regWin|shop)/.test(l.t)) add(x*TS+8,y*TS+8,14,'#ffd890',.7); }
  d.globalCompositeOperation='source-over';
  return {dark,glow};
};
// ---------- oggetti (props) dai chipset ----------
// p: [sheet, x, y, w, h] in tile; più fotogrammi: fr:[[x,y],...]
const PROPS={};
RTP.PROPS=PROPS;
const propCache={};
RTP.prop=function(name,f){
  const P=PROPS[name]; if(!P||!RTP.ready) return null;
  if(P.px){ const L=RTP.PX[P.px]; if(!L) return null; const fi=(f>>(P.slow||0))%L.length, k='px:'+name+':'+fi; if(propCache[k]) return propCache[k];
    const r=L[fi]; const cv=document.createElement('canvas'); cv.width=r.w; cv.height=r.h; const c=cv.getContext('2d'); c.drawImage(img('px'),r.x,r.y,r.w,r.h,0,0,r.w,r.h);
    cv._ox=P.ox||0; cv._oy=P.oy||0; return propCache[k]=cv; }
  const fr=P.fr?P.fr[(f>>(P.slow||0))%P.fr.length]:[P.x,P.y];
  const k=name+':'+fr[0]+','+fr[1]; if(propCache[k]) return propCache[k];
  const cv=document.createElement('canvas'); cv.width=P.w*TS; cv.height=P.h*TS; const c=cv.getContext('2d'); c.imageSmoothingEnabled=false;
  if(P.parts) for(const q of P.parts) c.drawImage(img(q[0]),q[1]*TS,q[2]*TS,(q[3]||1)*TS,(q[4]||1)*TS,(q[5]||0)*TS,(q[6]||0)*TS,(q[3]||1)*TS,(q[4]||1)*TS);
  else c.drawImage(img(P.s),fr[0]*TS,fr[1]*TS,P.w*TS,P.h*TS,0,0,P.w*TS,P.h*TS);
  cv._ox=P.ox||0; cv._oy=P.oy||0;
  return propCache[k]=cv;
};

RTP.load=async function(){
  try{
    const ld=(k,f)=>new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>{ RTP.img[k]=i; res(); }; i.onerror=rej; i.src='assets/rtp/'+f+'.png'; });
    await Promise.all(Object.entries(SHEETS).map(([k,f])=>ld(k,f)));
    const EX=await (await fetch('assets/rtp/extra.json')).json(); RTP.EX=EX;
    try{ const pj=await (await fetch('assets/px/pxprops.json')).json(); await ld('px','../px/pxprops');
      for(const [k,v] of Object.entries(pj.frames)){ const m=k.match(/^(.*?)(?:_(\d+))?$/); const n=m[1]; (RTP.PX[n]=RTP.PX[n]||[])[m[2]?+m[2]:0]=v.frame; } }catch(e){ console.warn('foglio pxl non caricato',e); }
    for(const n in DEF){ const D=DEF[n]; if(D.ex){ if(!EX[D.ex]){ delete DEF[n]; continue; } D.s='x'; D.t=EX[D.ex]; } }
    // il tile Remaster resta disponibile per i tile moderni (asfalto, strisce blu...)
    if(FC.Tiles && !FC.Tiles._rmget){ const g=FC.Tiles.get.bind(FC.Tiles); FC.Tiles._rmget=g; }
    const op=FC.Tiles.prop.bind(FC.Tiles); FC.Tiles._rmprop=op;
    FC.Tiles.prop=(n,f)=>RTP.prop(n,f)||op(n,f);
    RTP.ready=true;
  }catch(e){ console.warn('OpenRTP non caricato, uso i tile Remaster',e); RTP.ready=false; }
};
})();
