// Final Caserta - regia delle scene: dialoghi con ritratto e targhetta, narratore, voci,
// fumetti di emozione, bande cinematografiche e cartelli dei capitoli.
(function(){
const FC=window.FC, D=FC.D, W=FC.W, H=FC.H, Font=FC.Font, In=FC.Input;
const mk=(w,h)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); x.imageSmoothingEnabled=false; return [c,x]; };

// ---------------- RITRATTI ----------------
// chi parla -> aspetto da cui ricavare il busto (stessi sprite della mappa, quindi stesso stile)
const NAMES={
  'Giuvann':{npc:'giuvann'}, 'Locandiere':{npc:'oste'}, 'Nonna Concetta':{npc:'tombola'}, 'Nonna':{npc:'nonna'},
  'Van Vitell':{npc:'vanvitell'}, 'Ufficiale del Natale':{npc:'ufficiale'}, 'Cavaliere delle Strisce Blu':{npc:'strisce1'},
  'Don Mario del Canestro':{npc:'donmario'}, 'Mercante Svuotacantine':{npc:'svuota'}, 'Dama delle Fate':{npc:'dama'},
};
const cache={};
function frameBG(x,w,h,col){ const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,col[0]); g.addColorStop(1,col[1]); x.fillStyle=g; x.fillRect(0,0,w,h); }
function bust(fieldFrame,stone){ // 48x48 frontale -> busto 32x32 ingrandito a 64x64
  const [c,x]=mk(64,64); frameBG(x,64,64,stone?['#5a5f6e','#2a2d38']:['#2c3c78','#10163a']);
  // alone morbido dietro la testa
  x.fillStyle='rgba(255,255,255,.07)'; x.beginPath(); x.arc(32,26,22,0,7); x.fill();
  // trova la cima della testa e ritaglia 21x21 pixel (testa e spalle), ingranditi 3x
  const d=fieldFrame.getContext('2d').getImageData(0,0,fieldFrame.width,fieldFrame.height).data, fw=fieldFrame.width;
  let top=0, xs=[]; outer: for(let y=0;y<fieldFrame.height;y++) for(let xx=0;xx<fw;xx++) if(d[(y*fw+xx)*4+3]>100){ top=y; break outer; }
  for(let y=top;y<top+14;y++) for(let xx=0;xx<fw;xx++) if(d[(y*fw+xx)*4+3]>100) xs.push(xx);
  const mid=xs.length?Math.round((Math.min(...xs)+Math.max(...xs))/2):fw/2;
  x.drawImage(fieldFrame,mid-10,Math.max(0,top-2),21,21,0,0,63,63);
  return c; }
function monsterBust(img){
  const [c,x]=mk(64,64); frameBG(x,64,64,['#4a1c2c','#160810']);
  const s=Math.min(64/img.width,72/img.height)*1.15; const w=Math.round(img.width*s), h=Math.round(img.height*s);
  x.imageSmoothingEnabled=s<1; x.drawImage(img,Math.round(32-w/2),Math.round(70-h)); return c; }
function moonBust(){ // Lukhà: la luna che guida l'eroe (pixel art disegnata qui, 32x32 -> 64x64)
  const [s,sx]=mk(32,32); sx.fillStyle='#1a1040'; sx.fillRect(0,0,32,32);
  const st=[[4,5],[26,4],[6,26],[27,24],[22,13],[9,15]]; sx.fillStyle='#c8b8ff'; st.forEach(([a,b])=>sx.fillRect(a,b,1,1));
  for(let y=0;y<32;y++) for(let x=0;x<32;x++){ const d1=Math.hypot(x-15.5,y-16), d2=Math.hypot(x-20,y-12.5);
    if(d1<10.5&&d2>8.2){ const l=(x-6)/16-(y-8)/30; sx.fillStyle=l>.75?'#fff6d8':l>.45?'#ffe6a0':l>.2?'#f2c870':'#c89850'; sx.fillRect(x,y,1,1); }
    else if(d1<12.5&&d1>=10.5&&d2>8.6){ sx.fillStyle='rgba(255,230,160,.18)'; sx.fillRect(x,y,1,1); } }
  sx.fillStyle='#5a3a1c'; sx.fillRect(10,15,2,1); sx.fillRect(10,20,1,1); sx.fillRect(11,21,2,1); // occhio chiuso e sorrisetto
  const [c,x]=mk(64,64); x.drawImage(s,0,0,64,64); return c; }
FC.portrait=function(name,o){
  o=o||{}; if(o.portrait===false||!name) return null;
  const key=name+'|'+(o.look?JSON.stringify(o.look):'');
  if(cache[key]!==undefined) return cache[key];
  let p=null;
  try{
    const G=FC.G;
    if(name==='Lukhà') p=moonBust();
    else if(G&&(name===G.name||name===G.realName||name===G.gayName)) p=bust(FC.Chars.field(FC.look(),G.cls).down[0]);
    else {
      let look=o.look||NAMES[name]||null;
      if(!look){ const id=Object.keys(D.COMPANIONS).find(k=>D.COMPANIONS[k].name===name); if(id) look={comp:id}; }
      if(look) p=bust(FC.Chars.field(look,'civile').down[0],look.npc==='vanvitell');
      else { const e=Object.values(D.ENEMIES).find(e=>e.name===name||name.startsWith(e.name+' ')); const img=e&&FC.BM&&FC.BM.img[e.spr];
        if(img) p=monsterBust(img); }
    }
  }catch(e){ p=null; }
  // gli eroi cambiano (capelli, classe) solo a inizio partita: niente cache per loro
  if(!(FC.G&&name===FC.G.name)) cache[key]=p;
  return p; };

// voce: altezza e timbro per personaggio (le donne più acute, i mostri gravi, Lukhà eterea)
const VOICE={'Lukhà':[1.5,'sine'],'Giuvann':[.72,'square'],'Auroria Leone':[1.28,'square'],'Nonna Concetta':[1.2,'triangle'],'Nonna':[1.2,'triangle'],'Dama delle Fate':[1.35,'sine'],'Tessitrice di Leucyon':[1.25,'triangle'],'ZTL-01':[.9,'sawtooth']};
function voiceFor(name){ if(!name) return null; if(VOICE[name]) return VOICE[name]; if(Object.values(D.ENEMIES).some(e=>name.startsWith(e.name))) return [.6,'sawtooth'];
  let h=0; for(const ch of name) h=(h*31+ch.charCodeAt(0))|0; return [.85+(Math.abs(h)%30)/100,'square']; }

// ---------------- FINESTRA DI DIALOGO ----------------
const BOX_H=76, PX=14;
class Dialog{
  constructor(name,text,o){ this.opaque=false; this.o=o||{}; this.name=name; this.t=0;
    this.narr=!name&&!this.o.style; this.por=this.narr?null:FC.portrait(name,this.o);
    this.tw=this.por?W-16-PX-64-22:W-48; this.lines=Font.wrap(text,this.tw); this.per=this.narr?4:3; this.page=0; this.chars=0; this.res=null;
    this.voice=voiceFor(name); }
  get pageLines(){ return this.lines.slice(this.page*this.per,this.page*this.per+this.per); }
  total(){ return this.pageLines.join('').replace(/\{.\}/g,'').length; }
  update(){ this.t++;
    const total=this.total(), sp=[1,2,4,99][FC.settings.textSpeed]??2;
    if(this.chars<total){ const before=this.chars; this.chars+=(In.down('b')?99:sp); if(In.hit('a')) this.chars=total;
      if(this.voice&&sp<99&&this.chars<total&&FC.settings.sfx&&Math.floor(this.chars/3)!==Math.floor(before/3)) FC.Audio.voice&&FC.Audio.voice(this.voice[0],this.voice[1]);
      return; }
    if(In.hit('a')||In.hit('b')){ FC.Audio.sfx('tick');
      if((this.page+1)*this.per<this.lines.length){ this.page++; this.chars=0; }
      else { FC.pop(this); this.res&&this.res(); } } }
  y(){ return this.o.pos==='top'?6:H-BOX_H-6; }
  drawText(c,x,y,center){ let left=this.chars;
    for(const ln of this.pageLines){ let s='', vis=0;
      for(let i=0;i<ln.length;i++){ if(ln[i]==='{'&&ln[i+2]==='}'){ s+=ln.substr(i,3); i+=2; continue; } if(vis>=left) break; s+=ln[i]; vis++; }
      left-=vis; const lx=center?Math.round((W-Font.width(ln.replace(/\{.\}/g,'')))/2):x; Font.draw(c,s,lx,y,'w'); y+=13; if(left<=0) break; } }
  arrow(c,x,y){ if(this.chars<this.total()) return; const b=(this.t>>3)%4===3?1:0; c.fillStyle='#ffe9a8'; c.fillRect(x,y+b,7,1); c.fillRect(x+1,y+1+b,5,1); c.fillRect(x+2,y+2+b,3,1); c.fillRect(x+3,y+3+b,1,1); }
  draw(c){
    const y=this.y();
    if(this.narr){ // narratore: fascia scura senza cornice, testo centrato
      const h=this.per*13+18, yy=this.o.pos==='top'?6:H-h-6;
      c.fillStyle='rgba(6,8,24,.84)'; c.fillRect(0,yy,W,h); c.fillStyle='#c8a04a'; c.fillRect(40,yy,W-80,1); c.fillRect(40,yy+h-1,W-80,1);
      c.fillStyle='rgba(200,160,74,.35)'; c.fillRect(24,yy,16,1); c.fillRect(W-40,yy,16,1); c.fillRect(24,yy+h-1,16,1); c.fillRect(W-40,yy+h-1,16,1);
      const n=Math.min(this.per,this.pageLines.length); this.drawText(c,0,yy+Math.round((h-n*13)/2)+1,true); this.arrow(c,W/2-3,yy+h-7); return; }
    const style=this.o.style||'blue';
    FC.drawWin(c,8,y,W-16,BOX_H,style);
    let tx=24;
    if(this.por){ const px=8+PX-4, py=y+6; c.fillStyle='#0a0c1c'; c.fillRect(px-1,py-1,66,66); c.drawImage(this.por,px,py);
      c.fillStyle='rgba(255,255,255,.35)'; c.fillRect(px,py,64,1); c.fillStyle='rgba(0,0,0,.45)'; c.fillRect(px,py+63,64,1);
      tx=px+64+12; }
    if(this.name){ // targhetta col nome sopra il riquadro
      const nw=Font.width(this.name)+20, ny=this.o.pos==='top'?y+BOX_H-2:y-15; FC.drawWin(c,tx-8,ny,nw,17,style);
      Font.draw(c,this.name,tx+2,ny+4,'y'); }
    this.drawText(c,tx,y+12);
    this.arrow(c,W-26,y+BOX_H-12); }
}
FC.say=(name,text,o)=>new Promise(r=>{ const m=new Dialog(name,text,o); m.res=r; FC.push(m); });
FC.luca=(text)=>FC.say('Lukhà',text,{style:'purple'});
FC.narrate=(text,o)=>FC.say(null,text,o);
FC.ask=async(name,text,opts,o)=>{
  const m=new Dialog(name,text,o); m.per=Math.min(4,m.lines.length); m.chars=99999; m.update=function(){ this.t++; };
  FC.push(m); const h=opts.length*FC.Font.LINE+12;
  const r=await FC.choose(opts,Object.assign({cancel:false,x:W-16-Math.max(...opts.map(s=>Font.width(s)))-40,y:m.y()-h-(name?17:4)},o||{}));
  FC.pop(m); return r; };

// ---------------- FUMETTI DI EMOZIONE ----------------
// FC.emote(chi, tipo): chi = 'player' | id del PNG | oggetto PNG; tipo = '!', '?', '...', 'nota', 'rabbia', 'cuore', 'goccia', 'idea'
const GLYPH={
  '!':['..#..','..#..','..#..','..#..','.....','..#..'],
  '?':['.###.','#...#','...#.','..#..','.....','..#..'],
  '...':['.....','.....','.....','.....','.....','#.#.#'],
  'nota':['..##.','..#.#','..#..','..#..','###..','##...'],
  'rabbia':['#.#.#','.###.','##.##','.###.','#.#.#','.....'],
  'cuore':['.....','##.##','#####','#####','.###.','..#..'],
  'goccia':['..#..','..#..','.###.','#####','#####','.###.'],
  'idea':['.###.','#####','#####','.###.','.###.','..#..'],
};
const GCOL={'!':'#e83a3a','?':'#3a6ae8','...':'#404050','nota':'#7a40c8','rabbia':'#e83a3a','cuore':'#e84a8a','goccia':'#3aa0e8','idea':'#e8b030'};
const bubbles={};
function bubble(kind){ if(bubbles[kind]) return bubbles[kind]; const [c,x]=mk(15,15);
  x.fillStyle='#101018'; x.fillRect(1,0,13,1); x.fillRect(0,1,1,10); x.fillRect(14,1,1,10); x.fillRect(1,11,13,1); x.fillRect(5,12,3,1); x.fillRect(6,13,1,1);
  x.fillStyle='#ffffff'; x.fillRect(1,1,13,10); x.fillRect(6,11,1,1); x.fillStyle='#d8d8e8'; x.fillRect(1,10,13,1);
  const g=GLYPH[kind]||GLYPH['!']; x.fillStyle=GCOL[kind]||'#e83a3a'; g.forEach((r,yy)=>{ for(let xx=0;xx<5;xx++) if(r[xx]==='#') x.fillRect(5+xx,3+yy,1,1); });
  return bubbles[kind]=c; }
FC.emote=function(who,kind,frames=50){ const f=FC.field; if(!f) return Promise.resolve();
  const target=who==='player'?'player':typeof who==='string'?f.npcs.find(n=>n.id===who):who; if(!target) return Promise.resolve();
  f.emotes=(f.emotes||[]).filter(e=>e.who!==target); FC.Audio.sfx(kind==='!'?'beep':'tick');
  return new Promise(r=>{ f.emotes.push({who:target,kind,t:0,n:frames,r}); }); };
FC.drawEmotes=function(f,C,cx,cy){ if(!f.emotes||!f.emotes.length) return;
  for(const e of f.emotes){ e.t++;
    const px=e.who==='player'?f.tx*TS()+(f.offx||0):e.who.fx, py=e.who==='player'?f.ty*TS()+(f.offy||0):e.who.fy;
    const pop=e.t<4?[-3,-5,-4,-2][e.t]:e.t<7?1-(e.t-4):0;
    if(e.t<e.n-6||(e.t>>1)%2) C.drawImage(bubble(e.kind),Math.round(px-cx+1),Math.round(py-cy-44+pop)); }
  f.emotes=f.emotes.filter(e=>{ if(e.t>=e.n){ e.r&&e.r(); return false; } return true; }); };
const TS=()=>16;

// ---------------- BANDE CINEMATOGRAFICHE ----------------
// FC.cine(true) durante le scene: due bande nere scorrono dentro; FC.cine(false) le ritira
FC.cineA=0; let cineTo=0;
FC.cine=(on)=>{ cineTo=on?1:0; return FC.wait(14); };
FC.drawCine=function(c){ FC.cineA+=(cineTo-FC.cineA)*.18; if(Math.abs(cineTo-FC.cineA)<.01) FC.cineA=cineTo; if(FC.cineA<=0) return;
  const h=Math.round(22*FC.cineA); c.fillStyle='#000'; c.fillRect(0,0,W,h); c.fillRect(0,H-h,W,h); };

// ---------------- CARTELLO DI CAPITOLO ----------------
const ROMAN=['','I','II','III','IV','V','VI','VII'];
class ChapterCard{
  constructor(n,title,sub){ this.opaque=true; this.n=n; this.title=title; this.sub=sub||''; this.t=0; this.res=null; this.out=0; }
  update(){ this.t++; if(this.out){ this.out++; if(this.out>28){ FC.pop(this); this.res&&this.res(); } return; }
    if(this.t>200||(this.t>50&&(In.hit('a')||In.hit('b')))) this.out=1; }
  draw(c){ const a=Math.min(1,this.t/30)*(this.out?Math.max(0,1-this.out/28):1);
    c.fillStyle='#04050c'; c.fillRect(0,0,W,H);
    // fiocchi lenti sullo sfondo
    for(let i=0;i<40;i++){ const x=(i*97+this.t*.3*(1+i%3))%W, y=(i*53+this.t*.5*(1+i%2))%H; c.fillStyle=`rgba(200,210,255,${.15+.25*((i%4)/4)})`; c.fillRect(x|0,y|0,1,1); }
    c.globalAlpha=a; const cy=H/2;
    const lab='Capitolo '+ROMAN[this.n];
    Font.draw(c,lab,Math.round((W-Font.width(lab))/2),cy-34,'c');
    const lw=Math.min(180,40+this.t*3); c.fillStyle='#c8a04a'; c.fillRect(Math.round(W/2-lw/2),cy-18,lw,1); c.fillRect(Math.round(W/2-lw/2),cy+22,lw,1);
    c.fillStyle='#ffe9a8'; c.fillRect(W/2-1,cy-20,3,1); c.fillRect(W/2,cy-21,1,3); c.fillRect(W/2-1,cy+20,3,1); c.fillRect(W/2,cy+19,1,3);
    if(FC.bigText){ c.save(); c.translate(0,0); FC.bigText(c,this.title,W/2,cy-8,2,['#fff6d8','#e8c070']); c.restore(); }
    else Font.draw(c,this.title,Math.round((W-Font.width(this.title))/2),cy-4,'y');
    if(this.sub) Font.draw(c,this.sub,Math.round((W-Font.width(this.sub))/2),cy+32,'g');
    c.globalAlpha=1; }
}
FC.chapter=(n,title,sub)=>new Promise(r=>{ FC.G.chapter=Math.max(FC.G.chapter||1,n); const s=new ChapterCard(n,title,sub); s.res=r; FC.Audio.sting&&FC.Audio.sting(); FC.push(s); });
})();
