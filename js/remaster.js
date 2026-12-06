// Final Caserta - Pixel Remaster: caricamento atlanti e composizione grafica a runtime.
// Il vecchio renderer procedurale resta come riserva se un asset non è disponibile.
(function(){
const FC=window.FC, D=FC.D;
const BASE='assets/rm/';
const RM={ready:false, img:{}, W:null, C:null};
FC.RM=RM;
const OUTL=[26,18,28];

// ---------- utilità colore ----------
function hex2rgb(h){ if(Array.isArray(h)) return h; h=String(h||'#808080').replace('#',''); if(h.length===3) h=h.split('').map(x=>x+x).join(''); const n=parseInt(h.slice(0,6),16); return [(n>>16)&255,(n>>8)&255,n&255]; }
function rgb2hls(r,g,b){ r/=255; g/=255; b/=255; const mx=Math.max(r,g,b), mn=Math.min(r,g,b); let h=0,s=0; const l=(mx+mn)/2;
  if(mx!==mn){ const d=mx-mn; s=l>0.5?d/(2-mx-mn):d/(mx+mn); h=mx===r?((g-b)/d+(g<b?6:0)):mx===g?((b-r)/d+2):((r-g)/d+4); h/=6; } return [h,l,s]; }
function hls2rgb(h,l,s){ if(s===0) return [l*255,l*255,l*255]; const q=l<0.5?l*(1+s):l+s-l*s, p=2*l-q;
  const f=t=>{ t=(t+1)%1; if(t<1/6) return p+(q-p)*6*t; if(t<1/2) return q; if(t<2/3) return p+(q-p)*(2/3-t)*6; return p; }; return [f(h+1/3)*255,f(h)*255,f(h-1/3)*255]; }
// rampa di 4 toni (scuro -> chiaro), come nel generatore Python
function ramp(base){ const [r,g,b]=hex2rgb(base); const [h,l,s]=rgb2hls(r,g,b); const out=[];
  for(let i=0;i<4;i++){ const t=i/3; const ll=Math.max(.05,Math.min(.95,l*(.45+.95*t))); const ss=Math.min(1,s*(1.1-.25*t)); const hh=(h+.02*(1-t))%1; out.push(hls2rgb(hh,ll,ss).map(Math.round)); } return out; }
RM.ramp=ramp;
const HAIRBASE={nero:'#403848',castano:'#784424',biondo:'#ecc458',rosso:'#d04824',grigio:'#9c9ca8',bianco:'#e4e4ec',blu:'#3c5cd0',rosa:'#f474b4',verde:'#48a850'};
const SKINBASE=['#fcd8b4','#e8b088','#d09868','#aa6e46','#7a4a30'];

function loadImg(src){ return new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=()=>rej(new Error('img '+src)); i.src=src; }); }
async function loadJSON(src){ const r=await fetch(src); if(!r.ok) throw new Error(src); return r.json(); }
function cut(atlas,rect){ const [x,y,w,h]=rect; const [c,cx]=FC.makeCanvas(w,h); cx.drawImage(RM.img[atlas],x,y,w,h,0,0,w,h); return c; }
function pixels(c){ return c.getContext('2d').getImageData(0,0,c.width,c.height); }

RM.load=async function(){
  try{
    const [W,C]=await Promise.all([loadJSON(BASE+'world.json'),loadJSON(BASE+'chars.json')]);
    RM.W=W; RM.C=C;
    const names=['tiles','props','monsters','ui','bodies','bodyskin','heads','acc','companions','civil'];
    const bgs=W.bgs.map(k=>'bg_'+k);
    const imgs=await Promise.all(names.concat(bgs).map(n=>loadImg(BASE+n+'.png')));
    names.concat(bgs).forEach((n,i)=>RM.img[n]=imgs[i]);
    installWorld(); installChars(); installUI();
    RM.ready=true;
  }catch(e){ console.warn('Remaster non caricato, uso la grafica di riserva:',e); RM.ready=false; }
};

// ---------- mondo: tile, prop, mostri ----------
function installWorld(){
  const W=RM.W;
  for(const id in W.tiles){ FC.Tiles.TILES[id]=W.tiles[id].map(k=>cut('tiles',W.rects.tiles[k])); }
  for(const id in W.props){ FC.Tiles.PROPS[id]=W.props[id].map(k=>cut('props',W.rects.props[k])); }
  for(const id in W.rects.monsters){ FC.Monsters.M[id]=cut('monsters',W.rects.monsters[id]); }
  for(const k of Object.keys(FC.Monsters.M)) if(k.startsWith('_w')) delete FC.Monsters.M[k];
}
RM.bg=kind=>RM.img['bg_'+kind]||RM.img.bg_default||null;
RM.ui=k=>{ const r=RM.W&&RM.W.rects.ui[k]; if(!r) return null; RM._ui=RM._ui||{}; return RM._ui[k]||(RM._ui[k]=cut('ui',r)); };

// ---------- teste ricolorabili ----------
const headCache={};
function headCanvas(style,view,size,hair,skin,beard){
  const key=[style,view,size,hair,skin,beard].join('|'); if(headCache[key]) return headCache[key];
  const v=view==='down'?'front':view==='up'?'back':'side';
  const mk=`${style}/${v}/${size}`; const meta=RM.C.heads[mk]||RM.C.heads[`corti/${v}/${size}`];
  const rect=RM.C.rects.heads[RM.C.heads[mk]?mk:`corti/${v}/${size}`];
  const w=meta.w,h=meta.h; const src=cut('heads',rect); const sd=pixels(src).data;
  const [c,x]=FC.makeCanvas(w,h); const out=x.createImageData(w,h); const o=out.data;
  const hr=ramp(hair), sr=ramp(skin); const cls=new Uint8Array(w*h);
  for(let yy=0;yy<h;yy++) for(let xx=0;xx<w;xx++){
    const i=(yy*src.width+xx)*4, j=(yy*src.width+xx+w)*4, k=(yy*w+xx)*4;
    if(sd[i+3]>0){ const t=Math.round(sd[i]/80), lv=Math.max(0,Math.min(3,Math.round((sd[i+1]-20)/60))); const col=t===1?hr[lv]:sr[lv]; o[k]=col[0];o[k+1]=col[1];o[k+2]=col[2];o[k+3]=255; cls[yy*w+xx]=t; }
    else if(sd[j+3]>0){ o[k]=sd[j];o[k+1]=sd[j+1];o[k+2]=sd[j+2];o[k+3]=255; cls[yy*w+xx]=3; }
  }
  // barba: pixel di pelle nella parte bassa del viso
  if(beard&&beard!=='nessuna'&&v!=='back'){ const ax=Math.round(meta.ax), ay=Math.round(meta.ay); const s=size==='b'?1.4:1;
    for(let yy=0;yy<h;yy++) for(let xx=0;xx<w;xx++){ if(cls[yy*w+xx]!==2) continue; const dy=ay-yy, dx=xx-ax; let on=false;
      if(beard==='barba') on=dy<=Math.round(3*s)&&!(dy>=Math.round(1.5*s)&&Math.abs(dx)<=Math.round(0.6*s)&&v==='front');
      else if(beard==='pizzetto') on=dy<=Math.round(1.2*s)&&Math.abs(dx+(v==='side'?Math.round(1.5*s):0))<=Math.round(1*s);
      else if(beard==='baffi') on=dy===Math.round(2*s)&&Math.abs(dx+(v==='side'?Math.round(1.5*s):0))<=Math.round(2*s);
      if(on){ const col=hr[dy<=1?0:1]; const k=(yy*w+xx)*4; o[k]=col[0];o[k+1]=col[1];o[k+2]=col[2]; } } }
  x.putImageData(out,0,0);
  const res={c,ax:meta.ax,ay:meta.ay,w,h,cls}; headCache[key]=res; return res;
}
// accessori
function accSprite(name,size,tint){
  const key=name+'/'+size+'/'+(tint||''); RM._acc=RM._acc||{}; if(RM._acc[key]) return RM._acc[key];
  const mk=`${name}/${size}`; const r=RM.C.rects.acc[mk]; if(!r) return null;
  let c=cut('acc',r); const m=RM.C.acc[mk];
  if(tint){ const rr=ramp(tint); const ctx=c.getContext('2d'); const d=ctx.getImageData(0,0,c.width,c.height); const a=d.data;
    for(let i=0;i<a.length;i+=4){ if(!a[i+3]) continue; const L=a[i]*.3+a[i+1]*.59+a[i+2]*.11; if(L<45) continue; const lv=Math.max(0,Math.min(3,Math.floor((L-60)/170*4))); a[i]=rr[lv][0];a[i+1]=rr[lv][1];a[i+2]=rr[lv][2]; } ctx.putImageData(d,0,0); }
  return RM._acc[key]={c,ax:m.ax,ay:m.ay};
}
function headTop(hd){ for(let y=0;y<hd.h;y++) for(let x=0;x<hd.w;x++) if(hd.cls[y*hd.w+x]) return y; return 0; }
function rowSpan(hd,y){ let a=-1,b=-1; for(let x=0;x<hd.w;x++) if(hd.cls[y*hd.w+x]){ if(a<0) a=x; b=x; } return [a,b]; }
// disegna testa + accessorio con il mento in (cx,cy)
function drawHead(ctx,look,cls,view,size,cx,cy,flip){
  let style=look.hair||'corti', hair=HAIRBASE[look.hairColor]||HAIRBASE.castano;
  if(look.acc==='velo'){ style='lunghi'; hair=(look.custom&&look.custom.c)||'#c03040'; }
  const skin=look.skinC?look.skinC[0]:SKINBASE[look.skin||0];
  const hd=headCanvas(style,view,size,hair,skin,look.beard);
  const s=size==='b'?1.4:1;
  const [tc,tx]=FC.makeCanvas(hd.w+24,hd.h+24); const OX=12,OY=12; // tela con margine per i cappelli
  tx.drawImage(hd.c,OX,OY);
  const ax=hd.ax+OX, ay=hd.ay+OY; const top=headTop(hd)+OY;
  const a=look.acc; const v=view==='down'?'front':view==='up'?'back':'side';
  const px=(x,y,col)=>{ tx.fillStyle=col; tx.fillRect(x,y,1,1); };
  const rr=(x,y,w,h,col)=>{ tx.fillStyle=col; tx.fillRect(x,y,w,h); };
  if(a==='natale'||a==='mago'||a==='coppola'){
    let nm=a; let tint=null;
    if(a==='mago') nm='mago_'+(cls==='magobianco'?'bianco':cls==='magonero'?'viola':(look.custom&&look.custom.a==='#8050a0')?'viola':'blu');
    if(a==='coppola'){ if(look.bcol){ nm='coppola_crema'; tint=look.bcol[0]; } else nm='coppola_blu'; }
    const sp=accSprite(nm,size,tint); if(sp) tx.drawImage(sp.c,Math.round(ax-sp.ax),Math.round(ay-sp.ay));
  } else if(a==='occhiali'&&v!=='back'){
    const ey=Math.round(ay-4*s); const g=Math.round(1.6*s);
    if(v==='front'){ for(const d of [-1,1]){ const x0=Math.round(ax+d*g*1.4-g/2-(d<0?1:0)); rr(x0,ey,g+1,Math.max(2,Math.round(1.6*s)),'#1a1220'); rr(x0+1,ey,Math.max(1,g-1),1,'#a8d8ff'); } }
    else { const x0=Math.round(ax+2*s); rr(x0,ey,Math.round(2*s)+1,Math.max(2,Math.round(1.6*s)),'#1a1220'); px(x0+1,ey,'#a8d8ff'); rr(x0-Math.round(3*s),ey,Math.round(3*s),1,'#1a1220'); }
  } else if(a==='fascia'){
    const by=Math.round(ay-6*s); const hgt=Math.max(2,Math.round(1.6*s)); const R=ramp((look.custom&&look.custom.c)||'#d02830');
    for(let y=by;y<by+hgt;y++){ const [l,r]=rowSpan(hd,y-OY); if(l<0) continue; for(let x=l;x<=r;x++) px(x+OX,y,`rgb(${R[y===by?2:1]})`); px(l+OX,y,'#1a1220'); px(r+OX,y,'#1a1220'); }
    if(v!=='front'){ const kx=v==='back'?Math.round(ax):Math.round(ax+(flip?1:-1)*6*s*(flip?1:1)); rr(kx-1,by+hgt,2,Math.round(3*s),`rgb(${R[1]})`); }
  } else if(a==='corona'){
    const w=Math.round(9*s), hh=Math.round(4*s); const x0=Math.round(ax-w/2), y0=top-Math.round(2*s);
    rr(x0,y0+Math.round(hh/2),w,hh-Math.round(hh/2),'#f0c040'); for(let i=0;i<w;i+=Math.max(2,Math.round(3*s))) rr(x0+i,y0,Math.max(1,Math.round(s)),Math.round(hh/2)+1,'#f0c040');
    rr(x0,y0+hh-1,w,1,'#a07020'); px(x0+Math.round(w/2),y0+Math.round(hh/2)+1,'#d02830'); tx.strokeStyle='#1a1220';
  } else if(a==='elmo'){
    const by=Math.round(ay-6*s);
    for(let y=top-1;y<=by;y++){ const [l,r]=rowSpan(hd,Math.max(0,y-OY)); if(l<0) continue; for(let x=l;x<=r;x++) px(x+OX,y,y===by?'#303848':(y-top<2?'#ffffff':'#d8dce8')); px(l+OX,y,'#1a1220'); px(r+OX,y,'#1a1220'); }
  } else if(a==='cuoco'){
    const w=Math.round(9*s), hh=Math.round(7*s); const x0=Math.round(ax-w/2), y0=top-hh+Math.round(2*s);
    rr(x0-1,y0-1,w+2,hh+1,'#1a1220'); rr(x0,y0,w,hh,'#f4f4f8'); rr(x0,y0+hh-Math.round(2*s),w,Math.round(2*s),'#c8ccd8'); rr(x0+1,y0,Math.max(1,Math.round(s)),hh-2,'#ffffff');
  }
  ctx.save(); if(flip){ ctx.translate(Math.round(cx),0); ctx.scale(-1,1); ctx.drawImage(tc,-ax,Math.round(cy-ay)); } else ctx.drawImage(tc,Math.round(cx-ax),Math.round(cy-ay)); ctx.restore();
}
RM.drawHead=drawHead;

// ---------- corpi ----------
function skinRecolor(c,skinAtlasKey,skin){
  const r=RM.C.rects.bodyskin[skinAtlasKey]; if(!r) return;
  const m=cut('bodyskin',r); const md=pixels(m).data; const ctx=c.getContext('2d'); const d=ctx.getImageData(0,0,c.width,c.height); const a=d.data; const sr=ramp(skin);
  for(let i=0;i<md.length;i+=4){ if(!md[i+3]||!a[i+3]) continue; const lv=Math.max(0,Math.min(3,Math.round((md[i]-40)/60))); a[i]=sr[lv][0];a[i+1]=sr[lv][1];a[i+2]=sr[lv][2]; }
  ctx.putImageData(d,0,0);
}
function civilRecolor(src,look){
  const c=look.custom||{a:'#7c6450',p:'#384060',f:'#302020',c:'#c8b090'}; const skin=look.skinC?look.skinC[0]:SKINBASE[look.skin||0];
  const R=[null,ramp(skin),ramp(c.a||'#808080'),ramp(c.p||c.a||'#505050'),ramp(c.f||'#302020'),ramp(c.c||c.a||'#c0c0c0')];
  const [o,ox]=FC.makeCanvas(src.width,src.height); const sd=pixels(src).data; const out=ox.createImageData(src.width,src.height); const a=out.data;
  for(let i=0;i<sd.length;i+=4){ if(!sd[i+3]) continue; const g=Math.round(sd[i]/40), lv=Math.max(0,Math.min(3,Math.round((sd[i+1]-20)/60)));
    const col=g===0?OUTL:R[g][g===1?lv:Math.min(3,lv)]; a[i]=col[0];a[i+1]=col[1];a[i+2]=col[2];a[i+3]=255; }
  ox.putImageData(out,0,0); return o;
}
const FW=24,FH=32,BX=4,BY=10; // tela di campo e posizione del corpo 16x22
function fieldFrameCanvas(){ return FC.makeCanvas(FW,FH); }
function classField(look,cls){
  const C=RM.C, cm=C.classes[cls]; const variant=(look.outfit||0)%4; const custom=look.acc!=='classe';
  const res={}; const skin=look.skinC?look.skinC[0]:SKINBASE[look.skin==null?1:look.skin];
  for(const d of ['down','left','right','up']){
    res[d]=[];
    for(let i=0;i<3;i++){
      const [c,x]=fieldFrameCanvas(); const k=`${cls}/f/${d}/${i}/${variant}/${custom?'hl':'full'}`;
      const body=cut('bodies',C.rects.bodies[k]); skinRecolor(body,`${cls}/f/${d}/${i}/${custom?'hl':'full'}`,skin);
      x.drawImage(body,BX,BY);
      if(custom){ const [cx,cy]=cm.field[d].chin; drawHead(x,look,cls,d,'f',BX+cx,BY+cy,d==='left'); }
      res[d].push(c);
    }
  }
  res.side=res.left; return res;
}
function civilField(look){
  const tpl=(look.custom&&look.custom.p&&look.custom.p===look.custom.a)?'veste':'tunica';
  const res={};
  for(const d of ['down','left','right','up']){
    res[d]=[];
    for(let i=0;i<3;i++){ const [c,x]=fieldFrameCanvas(); const src=cut('civil',RM.C.rects.civil[`${tpl}/f/${d}/${i}`]);
      x.drawImage(civilRecolor(src,look),BX,BY); const [cx,cy]=RM.C.civil[`${tpl}/${d}`]; drawHead(x,look,'civile',d,'f',BX+cx,BY+cy,d==='left'); res[d].push(c); }
  }
  res.side=res.left; return res;
}
function compField(id){
  const res={};
  for(const d of ['down','left','right','up']){ res[d]=[]; for(let i=0;i<3;i++){ const [c,x]=fieldFrameCanvas(); x.drawImage(cut('companions',RM.C.rects.companions[`${id}/f/${d}/${i}`]),BX,BY); res[d].push(c); } }
  res.side=res.left; return res;
}
// battaglia: ogni posa ha anchor (ax,ay) = centro testa / piedi
function withAnchor(c,ax,ay){ c.ax=ax; c.ay=ay; return c; }
function topCentroid(c){ const d=pixels(c).data; const h=c.height, w=c.width; let sx=0,n=0; const lim=Math.max(4,Math.floor(h*0.3));
  for(let y=0;y<lim;y++) for(let x=0;x<w;x++) if(d[(y*w+x)*4+3]){ sx+=x; n++; } return n?sx/n:w/2; }
function deadFrom(kneel){ const [c,x]=FC.makeCanvas(kneel.height+4,kneel.width); x.translate(0,kneel.width); x.rotate(-Math.PI/2); x.drawImage(kneel,0,0);
  const ctx=c.getContext('2d'); const d=ctx.getImageData(0,0,c.width,c.height); for(let i=0;i<d.data.length;i+=4){ d.data[i]*=.8; d.data[i+1]*=.75; d.data[i+2]*=.85; } ctx.putImageData(d,0,0);
  return withAnchor(c,c.width/2,c.height); }
function classBattle(look,cls){
  const C=RM.C, cm=C.classes[cls]; const variant=(look.outfit||0)%4; const custom=look.acc!=='classe'; const res={};
  const skin=look.skinC?look.skinC[0]:SKINBASE[look.skin==null?1:look.skin];
  for(const p of ['stand','strike','cast','kneel']){
    const k=`${cls}/b/${p}/${variant}/${custom?'hl':'full'}`; const body=cut('bodies',C.rects.bodies[k]); skinRecolor(body,`${cls}/b/${p}/${custom?'hl':'full'}`,skin);
    const PADT=16; const [c,x]=FC.makeCanvas(body.width+16,body.height+PADT); x.drawImage(body,8,PADT);
    const [chx,chy]=cm.battle[p].chin;
    if(custom) drawHead(x,look,cls,'left','b',8+chx,PADT+chy,true);
    res[p]=withAnchor(c,8+chx,c.height);
  }
  res.windup=res.stand; res.victory=res.cast; res.dead=deadFrom(res.kneel); return res;
}
function compBattle(id){
  const res={};
  for(const p of ['stand','strike','cast','kneel']){ const im=cut('companions',RM.C.rects.companions[`${id}/b/${p}`]); res[p]=withAnchor(im,topCentroid(im),im.height); }
  res.windup=res.stand; res.victory=res.cast; res.dead=deadFrom(res.kneel); return res;
}
function civilBattle(look){
  const res={};
  for(const p of ['stand','cast']){ const src=cut('civil',RM.C.rects.civil[`tunica/b/${p}`]); const body=civilRecolor(src,look); const [chx,chy]=RM.C.civil[`tunica/b/${p}`];
    const [c,x]=FC.makeCanvas(body.width+16,body.height+16); x.drawImage(body,8,16); drawHead(x,look,'civile','left','b',8+chx,16+chy,true); res[p]=withAnchor(c,8+chx,c.height); }
  res.strike=res.cast; res.windup=res.stand; res.victory=res.cast; res.kneel=res.stand; res.dead=deadFrom(res.stand); return res;
}

function installChars(){
  const Ch=FC.Chars; const old={field:Ch.field.bind(Ch),battle:Ch.battle.bind(Ch),portrait:Ch.portrait.bind(Ch)};
  RM.oldChars=old; const cache={};
  for(const id in D.COMPANIONS) D.COMPANIONS[id].look.comp=id;
  for(const cls in RM.C.classes){ const names=RM.C.classes[cls].outfits; Ch.OUTFITS[cls]=names.map((n,i)=>Object.assign({},Ch.OUTFITS[cls][i]||{},{name:n})); }
  const key=(look,cls)=>JSON.stringify([look,cls]);
  Ch.OX=4; Ch.OY=20; // offset di disegno sul campo
  Ch.field=function(look,cls){ const k='F'+key(look,cls); if(cache[k]) return cache[k];
    let r; try{ if(look.comp&&RM.C.companions[look.comp]) r=compField(look.comp); else if(RM.C.classes[cls]) r=classField(look,cls); else r=civilField(look); }
    catch(e){ console.warn(e); r=wrapOldField(old.field(look,cls)); } return cache[k]=r; };
  Ch.battle=function(look,cls){ const k='B'+key(look,cls); if(cache[k]) return cache[k];
    let r; try{ if(look.comp&&RM.C.companions[look.comp]) r=compBattle(look.comp); else if(RM.C.classes[cls]) r=classBattle(look,cls); else r=civilBattle(look); }
    catch(e){ console.warn(e); r=old.battle(look,cls); for(const p in r) withAnchor(r[p],15,30); } return cache[k]=r; };
  Ch.portrait=function(look,cls){ return Ch.field(look,cls).down[0]; };
  function wrapOldField(o){ const res={}; for(const d of ['down','up','left','right']){ res[d]=o[d].slice(0,3).map(f=>{ const [c,x]=fieldFrameCanvas(); x.drawImage(f,BX,BY-6); return c; }); while(res[d].length<3) res[d].push(res[d][0]); } res.side=res.left; return res; }
}
// disegno di una posa di battaglia rispetto all'origine "vecchia" (ox,oy) = angolo della tela 32x40
FC.drawBattlePose=(c,img,ox,oy)=>{ const ax=img.ax!=null?img.ax:15, ay=img.ay!=null?img.ay:30; c.drawImage(img,Math.round(ox+15-ax),Math.round(oy+30-ay)); };

// ---------- interfaccia ----------
const WINFILL={blue:['#2c48b8','#1a2c8c','#0c1660'],purple:['#7040b0','#4c2488','#28104e'],dark:['#303048','#1c1c30','#0c0c18'],red:['#b04040','#802020','#480c0c'],gold:['#a88028','#705414','#382808']};
function installUI(){
  const slices={blue:RM.ui('window_blue_9slice'),purple:RM.ui('window_purple_9slice'),red:RM.ui('window_red_9slice')};
  const oldWin=FC.rawDrawWin?FC.rawDrawWin():FC.drawWin;
  FC.drawWin=(c,x,y,w,h,style='blue')=>{
    const sl=slices[style==='dark'||style==='gold'?'blue':style]||slices.blue; if(!sl||w<10||h<10) return oldWin(c,x,y,w,h,style);
    const f=WINFILL[style]||WINFILL.blue; const g=c.createLinearGradient(0,y,0,y+h); g.addColorStop(0,f[0]); g.addColorStop(.55,f[1]); g.addColorStop(1,f[2]);
    c.fillStyle=g; c.fillRect(x+3,y+3,w-6,h-6);
    const m=4, S=24; // 9-slice: angoli fissi, lati estesi, centro gia' riempito
    c.drawImage(sl,0,0,m,m,x,y,m,m); c.drawImage(sl,S-m,0,m,m,x+w-m,y,m,m); c.drawImage(sl,0,S-m,m,m,x,y+h-m,m,m); c.drawImage(sl,S-m,S-m,m,m,x+w-m,y+h-m,m,m);
    c.drawImage(sl,m,0,S-2*m,m,x+m,y,w-2*m,m); c.drawImage(sl,m,S-m,S-2*m,m,x+m,y+h-m,w-2*m,m);
    c.drawImage(sl,0,m,m,S-2*m,x,y+m,m,h-2*m); c.drawImage(sl,S-m,m,m,S-2*m,x+w-m,y+m,m,h-2*m);
  };
  const cur=RM.ui('cursor'), curA=RM.ui('cursor_active');
  if(cur){ FC.drawHand=(c,x,y)=>{ const b=(FC.frame>>4)&1; c.drawImage(b&&curA?curA:cur,x+b,y+1); }; }
  const moon=RM.ui('moon'); if(moon) FC.drawMoon=(c,x,y)=>c.drawImage(moon,x-2,y-2);
}
// effetti (4 frame da 32x32)
RM.fx=(type)=>RM.ui('fx_'+type);
RM.statusIcon=(st)=>{ const map={poison:'poison',sleep:'sleep',seal:'silence',confuse:'confuse',blind:'break',slow:'ice',atkdown:'break',defdown:'break',prot:'buff',atkup:'buff',focus:'buff'}; return map[st]?RM.ui('st_'+map[st]):null; };
})();
