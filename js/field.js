// Final Caserta - esplorazione mappe + menu di pausa
(function(){
const FC=window.FC, D=FC.D, W=256, H=224, TS=16, SW=FC.W, SH=FC.H;
const Font=FC.Font, In=FC.Input;
const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};

class Field{
  constructor(){ this.opaque=true; this.map=null; this.px=0; this.py=0; this.dir='down'; this.moving=0; this.mx=0; this.my=0; this.step=0; this.busy=false; this.snow=[]; this.t=0; this.npcs=[]; this.follow=[]; this.trail=[]; }
  enter(){}
  async load(id,x,y,dir){
    const M=FC.MAPS[id]; this.map=M; this.mapId=id; FC.G.map=id;
    this.tx=x; this.ty=y; this.dir=dir||this.dir; this.moving=0; this.trail=[];
    this.grid=M.tiles.map(r=>r.split(''));
    this.w=Math.max(...M.tiles.map(r=>r.length)); this.h=M.tiles.length;
    this.solid=[]; for(let yy=0;yy<this.h;yy++){ this.solid[yy]=[]; for(let xx=0;xx<this.w;xx++){ const ch=this.grid[yy][xx]||' '; const L=(M.legend||{})[ch]||FC.LEGEND[ch]; this.solid[yy][xx]=!L||!!L.s; } }
    this.baked=FC.RTP&&FC.RTP.ready?FC.RTP.bake(this):null; this.lights=null; this.lightsReady=false;
    this.props=(M.props||[]).filter(p=>!p.cond||p.cond());
    for(const p of this.props){ if(p.solid) for(const [xx,yy] of p.solid){ if(this.solid[yy]&&xx>=0&&xx<this.w) this.solid[yy][xx]=true; } } // caselle assolute
    for(const o of (M.open||[])){ if(!o.cond||o.cond()) this.solid[o.y][o.x]=false; }
    this.npcs=(M.npcs||[]).filter(n=>!n.cond||n.cond()).map(n=>Object.assign({},n,{look:n.look&&!n.look.comp&&!n.look.npc&&!n.look.spr?Object.assign({npc:n.id},n.look):n.look,fx:n.x*TS,fy:n.y*TS,dir:n.dir||'down',mv:0,tw:FC.rnd(60,200),ox:n.x,oy:n.y}));
    this.foes=(M.foes||[]).filter(f=>!FC.G.killed[id+':'+f.key]&&(!f.cond||f.cond())).map(f=>Object.assign({},f,{fx:f.x*TS,fy:f.y*TS}));
    this.updateFollowers();
    FC.Audio.play(typeof M.music==='function'?M.music():M.music);
    this.snowOn=M.snow?true:false;
  }
  async runEnter(){ const M=this.map; if(M.onEnter){ this.busy=true; await M.onEnter(this); this.busy=false; } }
  updateFollowers(){ this.follow=FC.G.party.map(id=>({id,fx:this.tx*TS,fy:this.ty*TS,dir:this.dir,look:Object.assign({weapon:D.COMPANIONS[id].weapon},D.COMPANIONS[id].look),cls:D.COMPANIONS[id].cls})); this.trail=[]; }
  blocked(x,y,self){
    if(x<0||y<0||x>=this.w||y>=this.h) return true;
    if(this.solid[y][x]) return true;
    for(const n of this.npcs){ if(n===self) continue; if(n.ghost||n.hidden) continue; const nx=Math.round(n.fx/TS), ny=Math.round(n.fy/TS); if(nx===x&&ny===y) return true; if(n.mv&&n.tx===x&&n.ty===y) return true; }
    if(self && self!=='player' && this.tx===x && this.ty===y) return true;
    return false;
  }
  npcAt(x,y){ return this.npcs.find(n=>!n.hidden&&Math.round(n.fx/TS)===x&&Math.round(n.fy/TS)===y); }
  update(){
    this.t++; FC.G.time=(FC.G.time||0)+1/60;
    this.updateNPCs();
    if(this.snowOn){ if(this.snow.length<90 && this.t%2===0) this.snow.push({x:Math.random()*SW,y:-4,v:.3+Math.random()*.5,s:Math.random()*6}); for(const s of this.snow){ s.y+=s.v; s.x+=Math.sin((this.t+s.s*30)/40)*.3; } this.snow=this.snow.filter(s=>s.y<SH); }
    if(this.moving){ this.advance(); return; }
    if(this.busy||FC.top()!==this) return;
    if(In.hit('menu')){ FC.Audio.sfx('ok'); FC.push(new PauseMenu(this)); return; }
    if(In.hit('a')){ this.interact(); return; }
    for(const d of ['up','down','left','right']){ if(In.down(d)){ this.tryMove(d); break; } }
  }
  tryMove(d){
    this.dir=d; const [dx,dy]=DIRS[d]; const nx=this.tx+dx, ny=this.ty+dy;
    const foe=this.foes.find(f=>f.x===nx&&f.y===ny); if(foe){ this.fight(foe); return; }
    if(this.blocked(nx,ny,'player')){ return; }
    this.trail.unshift({x:this.tx,y:this.ty,dir:d}); if(this.trail.length>this.follow.length+1) this.trail.pop();
    this.mx=dx; this.my=dy; this.moving=TS; this.step++;
  }
  advance(){
    const sp=In.down('b')?2:1; const n=Math.min(this.moving,sp*2);
    this.moving-=n; this.offx=(this.offx||0)+this.mx*n; this.offy=(this.offy||0)+this.my*n;
    if(this.moving<=0){ this.tx+=this.mx; this.ty+=this.my; this.offx=0; this.offy=0; this.mx=this.my=0; this.moving=0; this.arrive(); }
    this.placeFollowers(); // stessi passi del protagonista, nello stesso fotogramma
  }
  async arrive(){
    const M=this.map;
    for(const w of (M.warps||[])){ if(w.x===this.tx&&w.y===this.ty&&(!w.cond||w.cond())){ await this.warp(w.to,w.tx,w.ty,w.dir||this.dir); return; } }
    for(const e of (M.events||[])){ if(this.tx>=e.x&&this.tx<e.x+(e.w||1)&&this.ty>=e.y&&this.ty<e.y+(e.h||1)&&(!e.cond||e.cond())){ this.busy=true; await e.on(this); this.busy=false; return; } }
  }
  async warp(to,x,y,dir){ this.busy=true; FC.Audio.sfx('door'); await FC.fade(1,14); await this.load(to,x,y,dir); this.busy=true; await FC.fade(0,14); this.busy=false; await this.runEnter(); }
  async interact(){
    const [dx,dy]=DIRS[this.dir]; const x=this.tx+dx, y=this.ty+dy;
    const n=this.npcAt(x,y);
    if(n&&n.talk){ this.busy=true; const back=n.dir; if(!n.fixed) n.dir={up:'down',down:'up',left:'right',right:'left'}[this.dir]; await n.talk(this,n); if(!n.fixed&&!n.keepDir) n.dir=back; this.busy=false; return; }
    // oggetti/cartelli (anche al di là di un bancone)
    const spots=(this.map.spots||[]);
    let s=spots.find(s=>x>=s.x&&x<s.x+(s.w||1)&&y>=s.y&&y<s.y+(s.h||1)&&(!s.cond||s.cond()));
    if(!s){ const x2=x+dx,y2=y+dy; const n2=this.npcAt(x2,y2); const L=this.grid[y]&&((this.map.legend||{})[this.grid[y][x]]||FC.LEGEND[this.grid[y][x]]); if(n2&&n2.talk&&L&&L.counter){ this.busy=true; await n2.talk(this,n2); this.busy=false; return; } }
    if(s){ this.busy=true; await s.talk(this,s); this.busy=false; }
  }
  async fight(foe){
    this.busy=true; FC.Audio.sfx('enc');
    if(foe.pre){ await foe.pre(this); }
    // due impulsi morbidi (massimo 3 lampi al secondo) e un colpo di scossa: stessa durata di prima
    FC.addTrauma(.3); for(let i=0;i<2;i++){ FC.flash=7; await FC.wait(15); }
    const r=await FC.battle({enemies:foe.battle,bg:foe.bg||this.map.bg||'town',boss:!!foe.boss,music:foe.music});
    if(r==='win'){ FC.G.killed[this.mapId+':'+foe.key]=true; this.foes=this.foes.filter(f=>f!==foe); if(foe.post) await foe.post(this); }
    FC.Audio.play(typeof this.map.music==='function'?this.map.music():this.map.music);
    this.busy=false;
  }
  updateNPCs(){
    for(const n of this.npcs){
      if(n.mv){ const s=n.speed||1; n.fx+=n.vx*s; n.fy+=n.vy*s; n.mv-=s; n.anim=(n.anim||0)+1; if(n.mv<=0){ n.mv=0; n.fx=n.tx*TS; n.fy=n.ty*TS; if(n.res){ const r=n.res; n.res=null; r(); } } continue; }
      if(n.wander && !this.busy && FC.top()===this){ if(--n.tw<=0){ n.tw=FC.rnd(90,240); const d=FC.pick(['up','down','left','right']); const [dx,dy]=DIRS[d]; const cx=Math.round(n.fx/TS), cy=Math.round(n.fy/TS); const nx=cx+dx, ny=cy+dy;
        n.dir=d; if(Math.abs(nx-n.ox)<=n.wander&&Math.abs(ny-n.oy)<=n.wander&&!this.blocked(nx,ny,n)&&!(nx===this.tx&&ny===this.ty)&&!(this.moving&&nx===this.tx+this.mx&&ny===this.ty+this.my)){ this.moveNPCStep(n,d); } } }
    }
    this.placeFollowers();
  }
  placeFollowers(){ // seguaci
    // trail[0] è la casella che il protagonista sta lasciando (o ha appena lasciato): il seguace i
    // da fermo sta su trail[i]; durante un passo scivola da trail[i+1] a trail[i], in sincronia col protagonista
    const prog=this.moving?(TS-this.moving)/TS:1;
    this.follow.forEach((f,i)=>{ const to=this.trail[i]; let tx,ty,dir;
      if(!to){ const prev=i?this.follow[i-1]:null; tx=prev?prev.fx:this.tx*TS; ty=prev?prev.fy:this.ty*TS; dir=prev?prev.dir:this.dir; }
      else { const from=this.trail[i+1]; dir=from?from.dir:to.dir;
        if(this.moving&&from){ tx=(from.x+(to.x-from.x)*prog)*TS; ty=(from.y+(to.y-from.y)*prog)*TS; }
        else { tx=to.x*TS; ty=to.y*TS; } }
      f.fx=tx; f.fy=ty; f.dir=dir; });
  }
  moveNPCStep(n,d){ return new Promise(r=>{ const [dx,dy]=DIRS[d]; const cx=Math.round(n.fx/TS), cy=Math.round(n.fy/TS); n.dir=d; n.tx=cx+dx; n.ty=cy+dy; n.vx=dx; n.vy=dy; n.mv=TS; n.res=r; }); }
  async moveNPC(id,path){ const n=typeof id==='string'?this.npcs.find(x=>x.id===id):id; if(!n) return; for(const d of path.split(' ')){ if(!d) continue; if(d.startsWith('face')){ n.dir=d.slice(4).toLowerCase(); continue; } await this.moveNPCStep(n,d); } }
  async movePlayer(path){ for(const d of path.split(' ')){ if(!d) continue; this.dir=d; const [dx,dy]=DIRS[d]; this.trail.unshift({x:this.tx,y:this.ty,dir:d}); if(this.trail.length>this.follow.length+1) this.trail.pop(); this.mx=dx; this.my=dy; this.moving=TS; this.step++; while(this.moving) { this.advance(); await FC.nextFrame(); } } }
  addNPC(n){ const o=Object.assign({},n,{fx:n.x*TS,fy:n.y*TS,dir:n.dir||'down',mv:0,tw:999,ox:n.x,oy:n.y}); this.npcs.push(o); return o; }
  removeNPC(id){ this.npcs=this.npcs.filter(n=>n.id!==id); }
  // ---------- disegno ----------
  // mappe piccole (interni) a 2x come la battaglia; città e bosco a 1x
  get zoom(){ return this.map&&(this.map.zoom||(this.w<=16?2:1))||1; }
  cam(){ const z=this.zoom, VW=SW/z, VH=SH/z; const px=this.tx*TS+(this.offx||0), py=this.ty*TS+(this.offy||0); let cx=px-VW/2+8, cy=py-VH/2+8;
    cx=FC.clamp(cx,0,Math.max(0,this.w*TS-VW)); cy=FC.clamp(cy,0,Math.max(0,this.h*TS-VH));
    if(this.w*TS<VW) cx=-(VW-this.w*TS)/2; if(this.h*TS<VH) cy=-(VH-this.h*TS)/2; return [Math.round(cx),Math.round(cy)]; }
  draw(c){
    const M=this.map; if(!M) return; const [cx,cy]=this.cam(); this.cx=cx; this.cy=cy;
    const z=this.zoom, VW=SW/z, VH=SH/z;
    if(z>1&&(!this.zcv||this.zcv.width!==VW)){ this.zcv=document.createElement('canvas'); this.zcv.width=VW; this.zcv.height=VH; this.zcx=this.zcv.getContext('2d'); this.zcx.imageSmoothingEnabled=false; }
    const C=z>1?this.zcx:c;
    C.fillStyle=M.bgColor||'#000'; C.fillRect(0,0,VW,VH);
    const f=(this.t>>5);
    const x0=Math.max(0,Math.floor(cx/TS)), y0=Math.max(0,Math.floor(cy/TS)), x1=Math.min(this.w,x0+32), y1=Math.min(this.h,y0+19);
    if(this.baked) C.drawImage(this.baked[f%this.baked.length],-cx,-cy);
    else for(let y=y0;y<y1;y++) for(let x=x0;x<x1;x++){ const ch=this.grid[y][x]; if(ch===undefined||ch===' ') continue; const L=(M.legend||{})[ch]||FC.LEGEND[ch]; if(!L) continue;
      if(L.under) C.drawImage(FC.Tiles.get(L.under,f),x*TS-cx,y*TS-cy);
      C.drawImage(FC.Tiles.get(L.t,f),x*TS-cx,y*TS-cy); }
    // lista ordinata per y
    const list=[];
    for(const p of this.props){ const img=FC.Tiles.prop(typeof p.p==='function'?p.p():p.p,(this.t>>(p.slow?5:4))); if(!img) continue; const bx=p.x*TS+(p.ox||0)+(img._ox||0), by=(p.y+1)*TS+(p.oy||0)+(img._oy||0); list.push({y:by-(p.flat?100:0)+(p.z||0)-(img._oy||0),fn:()=>C.drawImage(img,bx-cx,by-img.height-cy)}); }
    for(const n of this.npcs){ if(n.hidden) continue; list.push({y:n.fy+TS,fn:()=>this.drawActor(C,n,n.fx-cx,n.fy-cy)}); }
    for(const fo of this.foes){ const img=FC.Monsters.get(fo.spr||D.ENEMIES[fo.battle[0]].spr); list.push({y:fo.fy+TS,fn:()=>{ const s=Math.min(1,22/Math.max(img.width,img.height)); const w=img.width*s,h=img.height*s; const bob=Math.sin(this.t/10+fo.x)*1.5; C.drawImage(img,Math.round(fo.fx-cx+8-w/2),Math.round(fo.fy-cy+14-h+bob),Math.round(w),Math.round(h)); }}); }
    this.follow.slice().reverse().forEach(fl=>list.push({y:fl.fy+TS-.5,fn:()=>{ const fr=FC.Chars.field(fl.look,fl.cls); const v=fr[fl.dir]; const walking=this.moving&&this.trail.length>this.follow.indexOf(fl)+1; const k=walking?(this.moving<8?(((this.step+this.follow.indexOf(fl)+1)%2)?1:Math.min(2,v.length-1)):0):0; C.drawImage(v[k],Math.round(fl.fx-cx-FC.Chars.OX),Math.round(fl.fy-cy-FC.Chars.OY)); }}));
    const px=this.tx*TS+(this.offx||0), py=this.ty*TS+(this.offy||0);
    if(!this.hidePlayer) list.push({y:py+TS+.1,fn:()=>{ const fr=FC.Chars.field(FC.look(),FC.G.cls); const v=fr[this.dir]; let k=0; if(this.moving){ const ph=this.moving<8?1:0; k=ph?(this.step%2?1:2):0; } C.drawImage(v[Math.min(k,v.length-1)],px-cx-FC.Chars.OX,py-cy-FC.Chars.OY); }});
    list.sort((a,b)=>a.y-b.y); for(const o of list) o.fn();
    // sovrapposizioni (tetti sopra)
    if(M.over){ for(const o of M.over){ const img=FC.Tiles.prop(o.p,this.t>>4); if(img) C.drawImage(img,o.x*TS+(o.ox||0)-cx,o.y*TS+(o.oy||0)-cy); } }
    // luce notturna sopra il mondo (calcolata alla prima occasione, dopo il caricamento degli oggetti)
    if(!this.lightsReady){ this.lightsReady=true; this.lights=FC.RTP&&FC.RTP.lightMap?FC.RTP.lightMap(this):null; }
    if(this.lights){ C.drawImage(this.lights.dark,-cx,-cy); C.globalCompositeOperation='lighter'; C.globalAlpha=.85+.15*Math.sin(this.t/22); C.drawImage(this.lights.glow,-cx,-cy); C.globalAlpha=1; C.globalCompositeOperation='source-over'; }
    if(FC.drawEmotes) FC.drawEmotes(this,C,cx,cy);
    if(z>1) c.drawImage(this.zcv,0,0,SW,SH);
    if(this.snowOn){ c.fillStyle='#ffffff'; for(const s of this.snow) c.fillRect(s.x|0,s.y|0,1,1); }
    if(M.tint){ c.fillStyle=M.tint; c.fillRect(0,0,SW,SH); }
    if(M.drawOver) M.drawOver(c,this);
    if(this.banner){ const b=this.banner; b.t--; if(b.t<=0) this.banner=null; else { const w=Font.width(b.s)+20; c.globalAlpha=Math.min(1,b.t/20); FC.drawWin(c,(SW-w)>>1,20,w,20); Font.draw(c,b.s,((SW-w)>>1)+10,25,'w'); c.globalAlpha=1; } }
    if(FC.drawCine) FC.drawCine(c);
  }
  drawActor(c,n,x,y){
    if(n.draw){ n.draw(c,x,y,this); return; }
    if(n.prop){ const img=FC.Tiles.prop(n.prop,this.t>>4); if(img) c.drawImage(img,Math.round(x+8-img.width/2),Math.round(y+TS-img.height)); return; }
    if(n.mon){ const img=FC.Monsters.get(n.mon); const s=n.scale||Math.min(1,24/Math.max(img.width,img.height)); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.drawImage(img,Math.round(x+8-img.width*s/2),Math.round(y+16-img.height*s),Math.round(img.width*s),Math.round(img.height*s)); c.imageSmoothingEnabled=false; return; }
    const fr=FC.Chars.field(n.look,n.cls||'civile'); const v=fr[n.dir]||fr.down; let k=0; if(n.mv){ n.stp=n.stp||0; if(n.mv===15||n.mv===16) n.stp++; const ph=n.mv<8?1:0; k=ph?(n.stp%2?1:Math.min(2,v.length-1)):0; }
    if(n.statue){ c.globalAlpha=.85; }
    c.drawImage(v[k],Math.round(x)-FC.Chars.OX,Math.round(y)-FC.Chars.OY); c.globalAlpha=1;
  }
}
FC.Field=Field;

// ---------------- MENU DI PAUSA ----------------
class PauseMenu{
  constructor(field){ this.opaque=false; this.legacy=true; this.dim=true; this.f=field; this.i=0; this.items=['Oggetti','Abilità','Equip','Compagni','Stato','Opzioni','Salva']; this.sub=null; }
  update(){
    if(this.sub){ this.sub.update(); return; }
    const n=this.items.length;
    if(In.nav('down')){ this.i=(this.i+1)%n; FC.Audio.sfx('move'); }
    if(In.nav('up')){ this.i=(this.i+n-1)%n; FC.Audio.sfx('move'); }
    if(In.hit('b')||In.hit('menu')){ FC.Audio.sfx('back'); FC.pop(this); return; }
    if(In.hit('a')){ FC.Audio.sfx('ok'); const k=this.items[this.i];
      if(k==='Oggetti') this.sub=new ItemMenu(this);
      else if(k==='Abilità') this.sub=new SkillView(this);
      else if(k==='Equip') this.sub=new EquipMenu(this);
      else if(k==='Compagni') this.sub=new CompMenu(this);
      else if(k==='Stato') this.sub=new StatusView(this);
      else if(k==='Opzioni') this.sub=new OptionsMenu(this);
      else if(k==='Salva') this.doSave();
    }
  }
  async doSave(){ if(this.f.map.noSave){ FC.Audio.sfx('buzz'); FC.notify('Non puoi salvare qui.'); return; } FC.G.x=this.f.tx; FC.G.y=this.f.ty; FC.G.dir=this.f.dir; this.saving=true; await FC.saveGame(); this.saving=false; FC.Audio.sfx('save'); }
  draw(c){
    if(this.sub&&this.sub.full){ this.sub.draw(c); return; }
    FC.drawWin(c,0,0,178,H);
    const G=FC.G; const s=FC.stats();
    // eroe
    drawMember(c,8,8,{name:G.name,cls:FC.className(),look:FC.look(),clsId:G.cls,hp:G.hp,maxhp:s.hp,mp:G.mp,maxmp:s.mp,lvl:G.lvl,gay:G.gay});
    G.party.forEach((id,i)=>{ const cs=FC.compStats(id); const cc=D.COMPANIONS[id]; drawMember(c,8,58+i*50,{name:cc.name,cls:cc.title,look:cc.look,clsId:cc.cls,hp:G.comp[id].hp,maxhp:cs.hp,mp:G.comp[id].mp,maxmp:cs.mp,lvl:G.lvl}); });
    FC.drawWin(c,176,0,80,this.items.length*12+12);
    this.items.forEach((t,i)=>Font.draw(c,t,192,6+i*12,'w')); FC.drawHand(c,178,6+this.i*12);
    FC.drawWin(c,176,H-56,80,56);
    Font.draw(c,'Guil',184,H-50,'y'); Font.draw(c,String(G.gil),184,H-40,'w');
    const t=Math.floor(G.time||0); Font.draw(c,'Tempo',184,H-28,'y'); Font.draw(c,Math.floor(t/60)+':'+String(t%60).padStart(2,'0'),184,H-18,'w');
    FC.drawWin(c,0,H-22,178,22); Font.draw(c,(this.f.map.name||'')+(this.saving?'  - salvataggio...':''),8,H-17,'c');
    if(this.sub) this.sub.draw(c);
  }
}
function drawMember(c,x,y,m){
  const p=FC.Chars.field(m.look,m.clsId).down[0]; c.drawImage(p,x-FC.Chars.OX,y-2-(FC.Chars.OY-10));
  Font.draw(c,m.name,x+24,y,m.gay?['r','o','y','n','c','p'][(FC.frame>>3)%6]:'w',true,110); Font.draw(c,m.cls,x+24,y+10,'g');
  Font.draw(c,'Lv '+m.lvl,x+138,y,'y');
  Font.draw(c,'HP',x+24,y+22,'y'); Font.draw(c,m.hp+'/'+m.maxhp,x+42,y+22,'w');
  if(m.maxmp) { Font.draw(c,'MP',x+102,y+22,'y'); Font.draw(c,m.mp+'/'+m.maxmp,x+120,y+22,'w'); }
  c.fillStyle='#101030'; c.fillRect(x+24,y+33,90,3); c.fillStyle='#60e070'; c.fillRect(x+24,y+33,Math.round(90*m.hp/m.maxhp),3);
}
FC.drawMember=drawMember;
class SubList{ // base generica
  constructor(pm){ this.pm=pm; this.i=0; }
  close(){ FC.Audio.sfx('back'); this.pm.sub=null; }
}
class ItemMenu extends SubList{
  constructor(pm){ super(pm); this.list=()=>Object.keys(FC.G.items).filter(k=>D.ITEMS[k]); this.full=false; this.target=null; }
  update(){ const L=this.list();
    if(this.target!==null){ const T=this.tlist(); if(In.nav('down')){ this.target=(this.target+1)%T.length; FC.Audio.sfx('move'); } if(In.nav('up')){ this.target=(this.target+T.length-1)%T.length; FC.Audio.sfx('move'); }
      if(In.hit('b')){ this.target=null; FC.Audio.sfx('back'); return; }
      if(In.hit('a')){ this.useOn(L[this.i],T[this.target]); } return; }
    if(!L.length){ if(In.hit('a')||In.hit('b')) this.close(); return; }
    if(In.nav('down')){ this.i=(this.i+1)%L.length; FC.Audio.sfx('move'); } if(In.nav('up')){ this.i=(this.i+L.length-1)%L.length; FC.Audio.sfx('move'); }
    if(In.hit('b')){ this.close(); return; }
    if(In.hit('a')){ const it=D.ITEMS[L[this.i]]; if(['heal','mp','cure','revive'].includes(it.use)){ this.target=0; FC.Audio.sfx('ok'); } else FC.Audio.sfx('buzz'); }
  }
  tlist(){ return ['hero',...FC.G.party]; }
  useOn(id,who){ const G=FC.G; const it=D.ITEMS[id];
    const tgts=it.tgt==='allies'?this.tlist():[who]; let used=false;
    for(const w of tgts){ const isH=w==='hero'; const max=isH?FC.stats():FC.compStats(w); const st=isH?G:G.comp[w];
      if(it.use==='heal'&&st.hp<max.hp){ st.hp=Math.min(max.hp,st.hp+it.pow); if(it.mp) st.mp=Math.min(max.mp,st.mp+it.mp); used=true; }
      if(it.use==='mp'&&st.mp<max.mp){ st.mp=Math.min(max.mp,st.mp+it.pow); used=true; }
      if(it.use==='heal'&&it.mp&&st.mp<max.mp){ st.mp=Math.min(max.mp,st.mp+it.mp); used=true; }
    }
    if(used){ FC.addItem(id,-1); FC.Audio.sfx('heal'); if(!FC.hasItem(id)){ this.target=null; this.i=0; } } else FC.Audio.sfx('buzz');
  }
  draw(c){ const L=this.list(); FC.drawWin(c,24,24,208,176); Font.draw(c,'Oggetti',36,30,'y');
    if(!L.length) Font.draw(c,'Lo zaino è vuoto.',36,48,'g');
    const per=12, start=Math.max(0,Math.min(this.i-5,L.length-per));
    L.slice(start,start+per).forEach((id,j)=>{ const it=D.ITEMS[id]; Font.draw(c,it.name,48,44+j*11,it.key?'c':'w'); Font.draw(c,'x'+FC.G.items[id],204,44+j*11,'w'); });
    if(L.length){ FC.drawHand(c,32,44+(this.i-start)*11); FC.drawWin(c,24,176,208,24); Font.draw(c,D.ITEMS[L[this.i]].desc||'',32,183,'w'); }
    if(this.target!==null){ const T=this.tlist(); FC.drawWin(c,120,60,130,T.length*12+12); T.forEach((w,j)=>{ const isH=w==='hero'; const st=isH?FC.G:FC.G.comp[w]; const mx=isH?FC.stats():FC.compStats(w); Font.draw(c,(isH?FC.G.name:D.COMPANIONS[w].name).slice(0,12),136,66+j*12,'w'); Font.draw(c,st.hp+'/'+mx.hp,206,66+j*12,'g'); }); FC.drawHand(c,122,66+this.target*12); }
  }
}
class SkillView extends SubList{
  update(){ if(In.hit('a')||In.hit('b')) this.close(); }
  draw(c){ FC.drawWin(c,16,16,224,192); const G=FC.G; const cl=D.CLASSES[G.cls]; Font.draw(c,'Abilità di '+G.name,28,24,'y');
    let y=40; for(const id of cl.skills){ const s=D.SKILLS[id]; Font.draw(c,s.name+(s.mp?'  ('+s.mp+' MP)':''),28,y,'w'); Font.draw(c,s.desc||'',36,y+10,'g'); y+=24; }
    const sp=D.SKILLS[cl.sup]; Font.draw(c,'★ '+sp.name,28,y,'y'); Font.draw(c,'Si carica dopo 4 azioni. Una volta per battaglia.',36,y+10,'g'); y+=26;
    for(const id of G.party){ const cc=D.COMPANIONS[id]; const s=D.SKILLS[cc.skill]; Font.draw(c,cc.name+': '+s.name,28,y,'c'); y+=12; } }
}
class StatusView extends SubList{
  update(){ if(In.hit('a')||In.hit('b')) this.close(); }
  draw(c){ FC.drawWin(c,16,16,224,192); const G=FC.G; const s=FC.stats(); Font.draw(c,G.name,28,24,G.gay?'p':'y'); Font.draw(c,FC.className(),28,34,'w');
    if(G.gay) Font.draw(c,'★ Benedetto dall\'Arcobaleno (+10%)',28,46,'p');
    const rows=[['Livello',G.lvl],['Esperienza',G.xp+(G.lvl<D.XP.length?' / '+D.XP[G.lvl]:'')],['HP',G.hp+'/'+s.hp],['MP',G.mp+'/'+s.mp],['Attacco',s.atk],['Difesa',s.def],['Magia',s.mag],['Dif. magica',s.mdef],['Velocità',s.spd]];
    rows.forEach(([k,v],i)=>{ Font.draw(c,k,32,62+i*12,'g'); Font.draw(c,String(v),120,62+i*12,'w'); });
    const w=G.equip.w?D.EQUIP[G.equip.w].name:'(base)'; const a=G.equip.a?D.EQUIP[G.equip.a].name:'(nessuno)';
    Font.draw(c,'Arma: '+w,32,176,'c'); Font.draw(c,'Accessorio: '+a,32,188,'c'); }
}
class EquipMenu extends SubList{
  constructor(pm){ super(pm); this.slot=0; this.pick=null; }
  opts(slot){ const G=FC.G; return [null].concat(G.owned.filter(id=>{ const e=D.EQUIP[id]; return e&&e.slot===slot&&(e.slot==='a'||e.cls==='*'||e.cls===G.cls); })); }
  update(){ const slots=['w','a'];
    if(this.pick!==null){ const L=this.opts(slots[this.slot]); if(In.nav('down')){ this.pick=(this.pick+1)%L.length; FC.Audio.sfx('move'); } if(In.nav('up')){ this.pick=(this.pick+L.length-1)%L.length; FC.Audio.sfx('move'); }
      if(In.hit('b')){ this.pick=null; FC.Audio.sfx('back'); return; }
      if(In.hit('a')){ const before=FC.stats(); FC.G.equip[slots[this.slot]]=L[this.pick]; const after=FC.stats(); // HP e MP mantengono la stessa proporzione: togliere e rimettere un oggetto non cura più
        const keep=(v,b,a)=>v<=0?v:Math.max(1,Math.min(a,Math.round(v*a/Math.max(1,b)))); FC.G.hp=keep(FC.G.hp,before.hp,after.hp); FC.G.mp=keep(FC.G.mp,before.mp,after.mp); FC.Audio.sfx('ok'); this.pick=null; } return; }
    if(In.nav('down')||In.nav('up')){ this.slot=1-this.slot; FC.Audio.sfx('move'); }
    if(In.hit('b')){ this.close(); return; } if(In.hit('a')){ this.pick=0; FC.Audio.sfx('ok'); } }
  draw(c){ FC.drawWin(c,16,16,224,192); const G=FC.G; Font.draw(c,'Equipaggiamento',28,24,'y');
    const nm=id=>id?D.EQUIP[id].name:'(niente)';
    Font.draw(c,'Arma',40,44,'g'); Font.draw(c,nm(G.equip.w),96,44,'w'); Font.draw(c,'Accessorio',40,58,'g'); Font.draw(c,nm(G.equip.a),96,58,'w');
    FC.drawHand(c,24,44+this.slot*14);
    const s=FC.stats(); Font.draw(c,'ATK '+s.atk+'  DIF '+s.def+'  MAG '+s.mag+'  VEL '+s.spd,28,78,'c');
    if(this.pick!==null){ const L=this.opts(['w','a'][this.slot]); FC.drawWin(c,24,92,208,L.length*11+14); L.forEach((id,j)=>{ Font.draw(c,nm(id),44,98+j*11,'w'); Font.draw(c,id?D.EQUIP[id].desc:'',150,98+j*11,'g'); }); FC.drawHand(c,28,98+this.pick*11); }
    else if(!G.owned.length) Font.draw(c,'Nessun equipaggiamento extra. Visita i mercanti!',28,100,'g'); }
}
class CompMenu extends SubList{
  update(){ const G=FC.G; const L=G.party; if(!L.length){ if(In.hit('a')||In.hit('b')) this.close(); return; }
    if(In.nav('down')||In.nav('up')){ this.i=(this.i+1)%L.length; FC.Audio.sfx('move'); }
    if(In.hit('b')){ this.close(); return; }
    if(In.hit('a')){ if(G.flags.partyLocked){ FC.Audio.sfx('buzz'); FC.notify('Nella Reggia il gruppo è bloccato.'); return; } this.ask(L[this.i]); } }
  async ask(id){ const pm=this.pm; const r=await FC.choose(['Congeda '+D.COMPANIONS[id].name,'Annulla'],{x:60,y:120}); if(r===0){ FC.dismiss(id); pm.f.updateFollowers(); const n=pm.f.npcs.find(x=>x.compId===id); if(n) n.hidden=false; FC.notify(D.COMPANIONS[id].name+' torna al suo posto.'); this.i=0; } }
  draw(c){ FC.drawWin(c,16,16,224,192); Font.draw(c,'Compagni (massimo due)',28,24,'y'); const G=FC.G;
    if(!G.party.length){ Font.draw(c,'Nessun compagno. Esplora Casertan:',28,44,'w'); Font.draw(c,'qualcuno potrebbe offrirsi di seguirti.',28,56,'w'); Font.draw(c,'Il locandiere della taverna sa tutto.',28,72,'g'); return; }
    G.party.forEach((id,j)=>{ const cc=D.COMPANIONS[id]; const s=D.SKILLS[cc.skill]; const y=44+j*40; c.drawImage(FC.Chars.field(cc.look,cc.cls).down[0],32-FC.Chars.OX,y-4-(FC.Chars.OY-10)); Font.draw(c,cc.name,56,y,'w'); Font.draw(c,cc.title,56,y+10,'g'); Font.draw(c,s.name+(s.desc?' - '+s.desc:''),56,y+20,'c'); });
    FC.drawHand(c,18,44+this.i*40); }
}
class OptionsMenu extends SubList{
  update(){ const n=5; if(In.nav('down')){ this.i=(this.i+1)%n; FC.Audio.sfx('move'); } if(In.nav('up')){ this.i=(this.i+n-1)%n; FC.Audio.sfx('move'); }
    if(In.hit('b')){ FC.saveSettings(); this.close(); return; }
    if(In.hit('a')||In.hit('left')||In.hit('right')){ const S=FC.settings; if(this.i===0) S.textSpeed=(S.textSpeed+(In.hit('left')?3:1))%4; if(this.i===1) FC.Audio.setMusic(!S.music); if(this.i===2) FC.Audio.setSfx(!S.sfx); if(this.i===3){ S.shake=((S.shake??2)+(In.hit('left')?2:1))%3; if(S.shake) FC.addTrauma(.5); } if(this.i===4) S.flash=S.flash===false; FC.Audio.sfx('ok'); FC.saveSettings(); } }
  draw(c){ FC.drawWin(c,8,40,240,126); Font.draw(c,'Opzioni',20,46,'y'); const S=FC.settings;
    const rows=[['Velocità testo',['Lenta','Normale','Veloce','Istantanea'][S.textSpeed]],['Musica',S.music?'Sì':'No'],['Effetti',S.sfx?'Sì':'No'],['Scossa schermo',['No','Ridotta','Piena'][S.shake??2]],['Lampi',S.flash===false?'Ridotti':'Normali']];
    rows.forEach(([k,v],i)=>{ Font.draw(c,k,40,64+i*14,'w'); Font.draw(c,v,160,64+i*14,'c'); }); FC.drawHand(c,22,64+this.i*14);
    const hl=FC.touch?['Comandi: croce, A conferma,','B annulla/corri, MENU apre il menu']:['Comandi: frecce, Z/Invio conferma,','X annulla/corri, C apre il menu'];
    hl.forEach((l,i)=>Font.draw(c,l,20,138+i*11,'g',true,220)); }
}
FC.PauseMenu=PauseMenu;
})();
