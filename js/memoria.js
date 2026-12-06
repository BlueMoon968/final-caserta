// Final Caserta - personaggi "Memoria" di SeraphCircle (mappa 48x48, battaglia SV 48x48).
// Sostituisce FC.Chars.field/battle; se i fogli non si caricano restano quelli Remaster.
(function(){
const FC=window.FC, D=FC.D;
const MEM=FC.MEM={ready:false,img:{},sv:{},G:{}};
const SHEETS=['Actor1','Actor2','Actor3','People1','People3','Evil1'];

// ---------- chi usa quale sprite ----------
// eroe: varianti di "aspetto" per classe (tutte con pose di battaglia complete)
MEM.HERO={cavaliere:['Actor1:0'],dragone:['Evil1:6'],monaco:['Actor1:2','Actor3:5'],magonero:['Actor1:5'],magobianco:['Actor1:7','People1:1'],ladro:['Actor1:4','Actor3:7']};
MEM.COMP={marko:'Evil1:7',auroria:'Actor2:3',servillo:'Evil1:2',peppe:'Actor1:6',kaos:'People1:2',tatanka:'Actor1:3',nandor:'Actor2:0',enzinus:'Evil1:0'};
// PNG: sprite + ricolorazioni facoltative (hair: colore capelli, hue: rotazione abito 0..1, sat: saturazione abito, stone: statua)
MEM.NPC={
  giuvann:{s:'Evil1:1'}, strisce1:{s:'People3:5',hue:.55}, strisce2:{s:'People3:5',hue:.55}, vanvitell:{s:'People3:0',stone:1},
  oste:{s:'People3:4'}, tombola:{s:'Actor2:1'}, bardo:{s:'Actor2:5'}, sciacallo:{s:'Actor2:4'}, vigile:{s:'Actor3:6'},
  turista:{s:'People3:2',hue:.85}, anziano:{s:'Actor2:6',hair:'bianco'}, giovane1:{s:'People1:0',hair:'nero'}, giovane2:{s:'People3:3'},
  mago:{s:'Actor2:2'}, pendolare:{s:'Actor3:0'}, operaio:{s:'Actor3:4',hue:.12}, nonna:{s:'Actor3:1',hair:'grigio'}, babbo:{s:'People3:0',hue:.9,hair:'bianco'},
  zampognaro:{s:'Actor2:7'}, ufficiale:{s:'Actor3:6',hue:.42}, ufficiale2:{s:'Actor3:6',hue:.42}, guardiano:{s:'People3:7'}, tifoso:{s:'People3:5',hue:.95},
  outlet:{s:'People3:2',hue:.62}, marcyrival:{s:'Actor2:4',hue:.5}, custode:{s:'People3:4',hue:.3}, pendolare2:{s:'Actor3:0',hair:'grigio'},
  funzionario:{s:'People3:5'}, donmario:{s:'Actor2:7',sat:.15}, svuota:{s:'Actor3:4'}, dama:{s:'People3:3',hair:'rosa',hue:.4},
};
const POOL=['People3:1','People3:4','People3:6','Actor2:1','Actor2:6','Actor3:0','Actor3:1','People1:0','Actor2:7','People3:7'];
const HAIRBASE={nero:'#403848',castano:'#784424',biondo:'#ecc458',rosso:'#d04824',grigio:'#9c9ca8',bianco:'#e4e4ec',blu:'#3c5cd0',rosa:'#f474b4',verde:'#48a850'};
const SKINBASE=['#fcd8b4','#e8b088','#d09868','#aa6e46','#7a4a30'];
MEM.HAIRBASE=HAIRBASE; MEM.SKINBASE=SKINBASE;
MEM.OUTFITS=[0,.33,.6,.85]; MEM.OUTFIT_NAMES=['Colori originali','Variante smeraldo','Variante zaffiro','Variante rubino'];

// ---------- colori ----------
const hex2=h=>{ h=h.replace('#',''); return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]; };
function rgb2hls(r,g,b){ r/=255; g/=255; b/=255; const mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=(mx+mn)/2; let h=0,s=0;
  if(mx!==mn){ const d=mx-mn; s=l>.5?d/(2-mx-mn):d/(mx+mn); h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4; h/=6; } return [h,l,s]; }
function hls2rgb(h,l,s){ h=((h%1)+1)%1; l=Math.max(0,Math.min(1,l)); s=Math.max(0,Math.min(1,s)); if(s===0){ const v=Math.round(l*255); return [v,v,v]; }
  const q=l<.5?l*(1+s):l+s-l*s, p=2*l-q, f=t=>{ t=((t%1)+1)%1; return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p; };
  return [Math.round(f(h+1/3)*255),Math.round(f(h)*255),Math.round(f(h-1/3)*255)]; }
// mappa colore->colore per un personaggio con le opzioni date
function colorMap(key,o){
  const g=MEM.G[key]; const m=new Map(); if(!g) return m;
  const ramp=(list,target,mm)=>{ if(!list||!list.length||!mm) return; const [th,tl,ts]=rgb2hls(...hex2(target)); const [Lm,Sm]=mm;
    for(const h of list){ const [r,gg,b]=hex2(h); const [,l,s]=rgb2hls(r,gg,b); const nl=Math.max(.04,Math.min(.97,l+(tl-Lm))); const ns=Math.min(1,ts*(Sm>.05?s/Sm:1));
      m.set((r<<16)|(gg<<8)|b,hls2rgb(th,nl,ns)); } };
  if(o.hair&&HAIRBASE[o.hair]) ramp(g.hair,HAIRBASE[o.hair],g.m.hair);
  if(o.skin!=null&&o.skin>=0&&SKINBASE[o.skin]) ramp(g.skin,SKINBASE[o.skin],g.m.skin);
  if(o.hue||o.sat!=null){ for(const h of g.cloth){ const [r,gg,b]=hex2(h); const [hh,l,s]=rgb2hls(r,gg,b); m.set((r<<16)|(gg<<8)|b,hls2rgb(hh+(o.hue||0),l,s*(o.sat!=null?o.sat:1))); } }
  return m;
}
function recolor(cv,m,stone){
  if(!m.size&&!stone) return cv;
  const c=cv.getContext('2d'); const d=c.getImageData(0,0,cv.width,cv.height); const p=d.data;
  for(let i=0;i<p.length;i+=4){ if(p[i+3]<128) continue; const k=(p[i]<<16)|(p[i+1]<<8)|p[i+2];
    if(stone){ const l=(p[i]*.3+p[i+1]*.59+p[i+2]*.11); p[i]=Math.min(255,l*.82+40); p[i+1]=Math.min(255,l*.9+44); p[i+2]=Math.min(255,l*.86+40); continue; }
    const t=m.get(k); if(t){ p[i]=t[0]; p[i+1]=t[1]; p[i+2]=t[2]; } }
  c.putImageData(d,0,0); return cv;
}
const mk=(w,h)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d',{willReadFrequently:true}); x.imageSmoothingEnabled=false; return [c,x]; };

// ---------- quale sprite e quali colori per un "look" ----------
function hsh(s){ let h=0; for(const ch of s) h=(h*31+ch.charCodeAt(0))|0; return Math.abs(h); }
MEM.resolve=function(look,cls){
  look=look||{};
  if(look.spr) return {key:look.spr,o:look};
  if(look.comp&&MEM.COMP[look.comp]) return {key:MEM.COMP[look.comp],o:{}};
  if(look.npc&&MEM.NPC[look.npc]){ const n=MEM.NPC[look.npc]; return {key:n.s,o:n}; }
  const H=MEM.HERO[cls];
  if(H){ const key=H[Math.max(0,Math.min(H.length-1,look.aspect|0))];
    return {key,o:{hair:look.hairColor&&look.hairColor!=='orig'?look.hairColor:null, skin:look.skinTone!=null&&look.skinTone>=0?look.skinTone:null, hue:MEM.OUTFITS[look.outfit|0]||0}}; }
  return {key:POOL[hsh(JSON.stringify(look))%POOL.length],o:{}};
};

// ---------- fotogrammi ----------
const fcache={}, bcache={};
MEM.field=function(look,cls){
  const {key,o}=MEM.resolve(look,cls); const ck=key+'|'+JSON.stringify([o.hair,o.skin,o.hue,o.sat,o.stone]); if(fcache[ck]) return fcache[ck];
  const [s,i]=key.split(':'); const im=MEM.img[s]; const cx=(i%4)*144, cy=Math.floor(i/4)*192;
  const m=colorMap(key,o); const res={};
  ['down','left','right','up'].forEach((d,r)=>{ res[d]=[1,0,2].map(col=>{ const [c,x]=mk(48,48); x.drawImage(im,cx+col*48,cy+r*48,48,48,0,0,48,48); return recolor(c,m,o.stone); }); });
  return fcache[ck]=res;
};
// pose di battaglia: indice di movimento SV di RPG Maker MZ
const MOT={walk:0,wait:1,chant:2,guard:3,damage:4,evade:5,thrust:6,swing:7,missile:8,skill:9,spell:10,item:11,escape:12,victory:13,dying:14,abnormal:15,sleep:16,dead:17};
const POSE={stand:['wait',[0,1,2,1]],windup:['swing',[0]],strike:['swing',[1,2]],cast:['spell',[0,1,2]],victory:['victory',[0,1,2,1]],kneel:['dying',[0,1,2,1]],dead:['dead',[0]],chant:['chant',[0,1,2,1]],hurt:['damage',[0,1,2]],guard:['guard',[0,1,2,1]]};
const THRUST={dragone:1,monaco:1};
MEM.battle=function(look,cls){
  const {key,o}=MEM.resolve(look,cls); const g=MEM.G[key]; if(!g||!g.sv||!MEM.sv[key]) return null;
  const ck=key+'|'+cls+'|'+JSON.stringify([o.hair,o.skin,o.hue,o.sat]); if(bcache[ck]) return bcache[ck];
  const im=MEM.sv[key]; const m=colorMap(key,o); const res={};
  const cell=(mot,f)=>{ const idx=MOT[mot]; const col=Math.floor(idx/6), row=idx%6; const [c,x]=mk(48,48);
    x.drawImage(im,(col*3+f)*48,row*48,48,48,0,0,48,48); return recolor(c,m); };
  for(const [pose,[mot0,frames]] of Object.entries(POSE)){
    let mot=mot0; if((pose==='windup'||pose==='strike')&&THRUST[cls]) mot='thrust';
    let fr=frames.map(f=>cell(mot,f));
    // fogli incompleti: se la posa è vuota usa l'attesa
    if(!fr.some(c=>{ const d=c.getContext('2d').getImageData(0,0,48,48).data; for(let i=3;i<d.length;i+=16) if(d[i]>0) return true; return false; })) fr=[0,1,2,1].map(f=>cell('wait',f));
    fr.forEach(c=>{ c.ax=24; c.ay=46; });
    const first=fr[0]; first.frames=fr; res[pose]=first;
  }
  return bcache[ck]=res;
};

MEM.load=async function(){
  try{
    MEM.G=await (await fetch('assets/chars/groups.json')).json();
    const ld=(src)=>new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=src; });
    await Promise.all(SHEETS.map(async s=>{ MEM.img[s]=await ld('assets/chars/'+s+'.png'); }));
    await Promise.all(Object.entries(MEM.G).filter(([k,g])=>g.sv).map(async([k,g])=>{ MEM.sv[k]=await ld('assets/chars/sv/'+g.sv); }));
    // effetti di battaglia SC Pixel Animation (SeraphCircle)
    try{ const meta=await (await fetch('assets/fx/fx.json')).json(); const FX={meta,img:{}};
      await Promise.all(Object.keys(meta).map(async k=>{ FX.img[k]=await ld('assets/fx/'+k+'.png'); })); FC.FX=FX; }catch(e){ console.warn('effetti SC non caricati',e); }
    // aggancio: il resto del gioco continua a chiamare FC.Chars.field/battle
    const Ch=FC.Chars, oldF=Ch.field.bind(Ch), oldB=Ch.battle.bind(Ch);
    Ch.field=(look,cls)=>{ try{ return MEM.field(look,cls); }catch(e){ return oldF(look,cls); } };
    Ch.battle=(look,cls)=>{ try{ return MEM.battle(look,cls)||oldB(look,cls); }catch(e){ return oldB(look,cls); } };
    Ch.OX=16; Ch.OY=32;
    // pose animate: drawBattlePose accetta un'immagine con .frames
    const dbp=FC.drawBattlePose;
    FC.drawBattlePose=(c,img,ox,oy)=>{ if(img&&img.frames){ const fr=img.frames[Math.floor(FC.frame/12)%img.frames.length]; return dbp(c,fr,ox,oy); } return dbp(c,img,ox,oy); };
    // compagni e PNG: segna i look
    for(const id in D.COMPANIONS) D.COMPANIONS[id].look=Object.assign({},D.COMPANIONS[id].look,{comp:id});
    MEM.ready=true;
  }catch(e){ console.warn('Personaggi Memoria non caricati',e); }
};
})();
