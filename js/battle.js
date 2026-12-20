// Final Caserta - battaglia ATB (modalità attesa) in stile 16 bit
(function(){
const FC=window.FC, D=FC.D, W=FC.W, H=FC.H, LW=240, LH=135, BH=200; // schermo 480x270, scena logica 240x135 mostrata a 2x
const Font=FC.Font, In=FC.Input;

// ---------------- calcoli (usati anche dal simulatore) ----------------
const Calc={
  phys(a,t,pow,opt={}){ let atk=a.atk*(a.st.atkup?1.3:1)*(a.st.atkdown?.85:1); let def=opt.pierce?0:t.def*(t.st.prot?1.5:1)*(t.st.defdown?.85:1);
    let d=atk*2.4*pow*(40/(40+def)); if(opt.focus) d*=2; d*=0.92+Math.random()*.16;
    if(t.weak&&t.weak.includes('fisico')) d*=1.5; if(opt.elem) d*=Calc.elemMul(t,opt.elem); return d; },
  magic(a,t,pow,elem){ let d=(a.mag*3.2*pow+10)*(40/(40+t.mdef*(t.st.prot?1.3:1))); d*=0.95+Math.random()*.1; if(elem) d*=Calc.elemMul(t,elem); return d; },
  elemMul(t,elem){ if(t.weak&&t.weak.includes(elem)) return 1.7; if(t.res&&t.res.includes(elem)) return .5; return 1; },
  heal(a,pow){ return pow+a.mag*2.2; },
  rate(u){ return (u.spd+16)*0.45*(u.st.slow?.5:1); },
};
FC.Calc=Calc;

// ---------------- sfondi ----------------
function makeBG(kind){
  const [c,x]=FC.makeCanvas(W,BH); const r=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
  const grad=(cols)=>{ const g=x.createLinearGradient(0,0,0,BH); cols.forEach((cc,i)=>g.addColorStop(i/(cols.length-1),cc)); x.fillStyle=g; x.fillRect(0,0,W,BH); };
  let s=7; const rnd=()=>{ s=(s*16807)%2147483647; return s/2147483647; };
  if(kind==='town'||kind==='gate'){
    grad(['#101838','#283868','#485888']); for(let i=0;i<40;i++) r(rnd()*W|0,rnd()*60|0,1,1,'#ffffffa0');
    if(kind==='gate'){ r(0,30,W,62,'#c8a870'); for(let i=0;i<16;i++){ r(i*16+4,38,8,20,'#283850'); r(i*16+4,64,8,20,'#283850'); r(i*16+3,36,10,2,'#e8d8b0'); } r(100,50,56,42,'#141018'); r(0,26,W,6,'#e8d8b0'); }
    else for(let i=0;i<9;i++){ const h=40+rnd()*40|0, w=24+rnd()*20|0, xx=i*30-8; r(xx,92-h,w,h,['#3c3048','#40384c','#483c50'][i%3]); for(let j=0;j<4;j++) r(xx+4+(j%2)*10,92-h+6+(j>>1)*12,5,6,rnd()<.5?'#f0c868':'#202030'); }
    // luminarie
    for(let xx=0;xx<W;xx++){ const yy=18+Math.round(Math.sin(xx/40)*4); if(xx%6===0){ r(xx,yy,2,2,['#ff6060','#ffe060','#60c0ff'][(xx/6|0)%3]); } }
    r(0,92,W,52,'#6c6870'); for(let y=92;y<BH;y+=6){ r(0,y,W,1,'#5a5660'); } for(let xx=-60;xx<W+60;xx+=20){ x.strokeStyle='#5a5660'; x.beginPath(); x.moveTo(128+(xx-128)*.4,92); x.lineTo(xx,BH); x.stroke(); }
  } else if(kind==='forest'){
    grad(['#081820','#103028','#184030']); for(let i=0;i<14;i++){ const xx=i*20-6, h=50+rnd()*30|0; x.fillStyle='#0c2418'; x.beginPath(); x.moveTo(xx,96); x.lineTo(xx+12,96-h); x.lineTo(xx+24,96); x.fill(); for(let j=0;j<5;j++) r(xx+6+rnd()*12|0,96-h*rnd()|0,1,1,['#ff6060','#ffe060','#60c0ff','#ffffff'][j%4]); }
    r(0,96,W,48,'#284828'); for(let i=0;i<120;i++) r(rnd()*W|0,96+rnd()*48|0,1,1,'#ffffff60');
  } else if(kind==='palace'){
    grad(['#5c4020','#8c6c38','#b89858']); for(let i=0;i<6;i++){ r(i*48+6,0,14,96,'#f0e4c8'); r(i*48+6,0,4,96,'#fff8e8'); r(i*48+16,0,4,96,'#c8b088'); r(i*48+28,20,16,40,'#d8a838'); r(i*48+30,22,12,36,'#e8d0a0'); }
    r(0,96,W,48,'#e8e0d0'); for(let y=96;y<BH;y+=8) for(let xx=((y/8)%2)*8;xx<W;xx+=16) r(xx,y,8,8,'#c8bcac'); r(96,96,64,48,'#a82028'); r(96,96,4,48,'#e0b040'); r(156,96,4,48,'#e0b040');
  } else if(kind==='throne'){
    grad(['#100818','#281838','#402850']); for(let i=0;i<5;i++){ r(i*56+10,0,12,100,'#3c2c50'); r(i*56+10,0,3,100,'#5c4870'); }
    x.fillStyle='#8040c0'; x.globalAlpha=.25; x.beginPath(); x.arc(128,40,60,0,7); x.fill(); x.globalAlpha=1;
    r(0,98,W,46,'#2c2038'); for(let y=98;y<BH;y+=8) for(let xx=((y/8)%2)*8;xx<W;xx+=16) r(xx,y,8,8,'#382848'); r(100,98,56,46,'#701830');
  } else { grad(['#202040','#404070']); r(0,96,W,48,'#505060'); }
  return c;
}

// ---------------- effetti ----------------
function fxBurst(type,x,y){ const P=[]; const n=type==='boom'?30:16;
  for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2, sp=type==='heal'?.3:(.6+Math.random()*1.8);
    P.push({x,y,vx:Math.cos(a)*sp,vy:type==='heal'?-(.6+Math.random()):Math.sin(a)*sp,life:20+Math.random()*18|0,t:0,type,c:FXC[type]?FXC[type][i%FXC[type].length]:'#fff'}); }
  return P; }
const FXC={fire:['#ff4010','#ffa020','#ffe060'],ice:['#c0f0ff','#80c8ff','#ffffff'],thunder:['#ffff80','#ffffff','#80c0ff'],holy:['#ffffff','#fff0a0','#a0e0ff'],
  magic:['#e080ff','#80a0ff','#ffffff'],heal:['#80ff90','#c0ffd0','#ffffff'],hit:['#ffffff','#ffe060'],slash:['#ffffff','#d0e0ff'],boom:['#ff6020','#ffd040','#ffffff','#a040ff'],
  rainbow:['#ff4040','#ff9020','#ffe040','#40d040','#40a0ff','#a040ff']};

// ---------------- unità ----------------
function heroUnit(){ const s=FC.stats(); const G=FC.G; const c=D.CLASSES[G.cls];
  return {side:'p',hero:true,id:'hero',name:G.name,look:FC.look(),cls:G.cls,hp:G.hp,maxhp:s.hp,mp:G.mp,maxmp:s.mp,atk:s.atk,def:s.def,mag:s.mag,mdef:s.mdef,spd:s.spd,crit:s.crit,res:s.res,
    skills:c.skills.slice(),sup:c.sup,sp:0,supUsed:false,atb:Math.random()*400+300,st:{},cd:{},alive:G.hp>0}; }
function compUnit(id){ const c=D.COMPANIONS[id]; const s=FC.compStats(id); const cs=FC.G.comp[id];
  return {side:'p',comp:id,id,name:c.name,look:Object.assign({weapon:c.weapon},c.look),cls:c.cls,hp:cs.hp,maxhp:s.hp,mp:cs.mp,maxmp:s.mp,atk:s.atk,def:s.def,mag:s.mag,mdef:s.mdef,spd:s.spd,crit:.05,res:[],
    skills:[c.skill],passive:c.passive,atb:Math.random()*400+200,st:{},cd:{},alive:cs.hp>0}; }
function enemyUnit(id,i,scale){ const e=D.ENEMIES[id]; const hp=Math.round(e.hp*(e.boss?scale:1));
  return {side:'e',eid:id,id:id+i,name:e.name,spr:e.spr,boss:!!e.boss,hp,maxhp:hp,mp:0,atk:e.atk,def:e.def,mag:e.mag,mdef:e.mdef,spd:e.spd,res:e.res||[],weak:(e.weak||[]).slice(),
    act:e.act,atb:Math.random()*500,st:{},once:{},alive:true,xp:e.xp,gil:e.gil,drop:e.drop,stolen:false,turns:0}; }

// ---------------- scena battaglia ----------------
class Battle{
  constructor(o,res){ this.o=o; this.res=res; this.opaque=true;
    this.bg=(FC.RM&&FC.RM.ready&&FC.RM.bg(o.bg||'town'))||makeBG(o.bg||'town'); this.anims=[]; this.t=0; this.state='intro'; this.queue=[]; this.inputQ=[]; this.busy=false; this.pops=[]; this.parts=[]; this.msg=null; this.menu=null;
    const nComp=FC.G.party.length; const scale=1+0.4*nComp;
    this.P=[heroUnit()].concat(FC.G.party.map(compUnit));
    this.E=o.enemies.map((id,i)=>enemyUnit(id,i,o.scale||scale));
    const mem=FC.G.cmdMem||{}; for(const u of this.P){ const m=mem[u.id]; if(m){ u.lastCmd=m.c; u.lastSkill=m.s; } }
    this.layout();
    this.snapshot=FC.snapshot(); this.heroGay=FC.G.gay; if(window.FAST) this.E.forEach(e=>{ e.hp=(window.FAST===2&&e.eid==='omega')?400:1; });
  }
  // sprite dei nemici: versione ridisegnata per la scena (assets/bm) se c'è
  espr(u,white){ const B=FC.BM; if(B&&B.img[u.spr]) return white?B.white(u.spr):B.img[u.spr]; return white?FC.Monsters.white(u.spr):FC.Monsters.get(u.spr); }
  layout(){
    // piedi in coordinate della scena 240x135 (terreno da y=46, interfaccia da y=97)
    const feet=this.P.length===1?[[198,76]]:this.P.length===2?[[194,64],[212,92]]:[[190,74],[212,52],[216,96]];
    this.P.forEach((u,i)=>{ const f=feet[i]; u.hx=f[0]-7; u.hy=f[1]-22; u.x=u.hx; u.y=u.hy; u.pose='stand'; });
    const sprs=this.E.map(u=>this.espr(u));
    const n=this.E.length, boss=this.E.some(u=>u.boss);
    const spots=n===1?[[76,boss?96:86]]:boss?[[48,84],[120,96]]:[[54,70],[110,94]];
    this.E.forEach((u,i)=>{ const s=sprs[i], f=spots[i]||[60+i*40,86]; u.x=Math.round(Math.max(4,f[0]-s.width/2)); u.y=Math.round(Math.max(2,f[1]-s.height)); });
    this.E.forEach((u,i)=>{ const s=sprs[i]; u.cx=u.x+s.width/2; u.cy=u.y+s.height/2; u.w=s.width; u.h=s.height; });
  }
  enter(){ FC.Audio.play(this.o.music||'battle',{restart:true}); }
  alive(side){ return (side==='p'?this.P:this.E).filter(u=>u.alive); }
  // ---------- loop ----------
  update(){
    this.t++;
    if(this.tally){ const T=this.tally; T.t++; if(T.t<=42&&T.t%3===0&&(T.xp||T.gil)) FC.Audio.sfx('tick'); if(T.t===48){ if(T.up) FC.Audio.sfx('level'); else if(T.drops.length) FC.Audio.sfx('item'); }
      if(T.t>50&&In.hit('a')){ T.closed=true; FC.Audio.sfx('ok'); } else if(T.t<40&&In.hit('a')) T.t=40; }
    for(const p of this.pops) p.t++; this.pops=this.pops.filter(p=>p.t<56);
    // barre HP: la scia segue gli HP con un attimo di ritardo
    for(const u of this.P){ if(u.ghost==null||u.ghost<u.hp){ u.ghost=u.hp; u.gd=0; } else if(u.ghost>u.hp){ if(u.gd<18) u.gd++; else u.ghost=Math.max(u.hp,u.ghost-Math.max(.6,(u.ghost-u.hp)*.07)); } }
    for(const p of this.parts){ p.t++; p.x+=p.vx; p.y+=p.vy; if(p.type!=='heal') p.vy+=.04; } this.parts=this.parts.filter(p=>p.t<p.life); for(const a of this.anims) a.t++; this.anims=this.anims.filter(a=>a.sc?a.t<a.n*2:a.t<20);
    if(this.heroGay && this.t%14===0){ const h=this.P[0]; if(h.alive) this.parts.push(...fxBurst('rainbow',h.x+16,h.y+24).slice(0,2).map(p=>Object.assign(p,{vy:-.5,vx:p.vx*.3}))); }
    if(this.state==='intro'){ if(this.t>40){ this.state='main'; if(this.o.intro) this.runScript(this.o.intro); } return; }
    if(this.state!=='main') return;
    if(this.menu){ this.updateMenu(); return; }
    if(this.busy) return;
    if(this.queue.length){ const a=this.queue.shift(); if(!a.actor.alive){ return; } this.busy=true; this.perform(a).then(()=>{ this.busy=false; this.check(); }); return; }
    if(this.inputQ.length){ const u=this.inputQ[0]; if(!u.alive){ this.inputQ.shift(); return; } this.openMenu(u); return; }
    // tempo
    for(const u of [...this.P,...this.E]){ if(!u.alive||u.waiting) continue; u.atb+=Calc.rate(u); if(u.atb>=1000){ u.atb=1000; u.waiting=true; this.ready(u); } }
  }
  ready(u){
    if(u.side==='e'){ this.queue.push(this.enemyAI(u)); return; }
    if(u.jumping){ this.queue.push({actor:u,kind:'land',targets:[u.jumpT]}); return; }
    if(u.st.sleep){ this.queue.push({actor:u,kind:'sleep'}); return; }
    if(u.st.confuse){ this.queue.push({actor:u,kind:'confused'}); return; }
    this.inputQ.push(u);
  }
  endTurn(u){ u.atb=0; u.waiting=false; this.tickStatus(u); }
  tickStatus(u){ for(const k in u.st){ if(k==='defend') { delete u.st[k]; continue; } if(typeof u.st[k]==='number'){ u.st[k]--; if(u.st[k]<=0) delete u.st[k]; } }
    for(const k in u.cd){ if(u.cd[k]>0) u.cd[k]--; } }
  check(){
    if(this.state!=='main') return;
    if(!this.alive('e').length){ this.victory(); return; }
    if(!this.alive('p').length){ this.defeat(); return; }
  }
  // ---------- IA nemica ----------
  enemyAI(u){
    u.turns++;
    if(u.eid==='omega'){ if(this.bigbang===1){ return {actor:u,kind:'bigbang'}; } if(!this.passUsed && u.turns%3===0) return {actor:u,kind:'charge'}; }
    let pool=u.act.filter(([id])=>{ const a=D.EACT[id]; if(a.once&&u.once[id]) return false; if(a.type==='healself'&&u.hp>u.maxhp*.6) return false; return true; });
    if(!pool.length) pool=[['morso',1]];
    const tot=pool.reduce((s,a)=>s+a[1],0); let r=Math.random()*tot; let pick=pool[0][0]; for(const [id,w] of pool){ r-=w; if(r<=0){ pick=id; break; } }
    const a=D.EACT[pick]; let targets;
    const ps=this.alive('p').filter(p=>!p.jumping);
    if(a.all) targets=ps; else if(a.type==='healself'||a.type==='rules') targets=[u]; else targets=ps.length?[FC.pick(ps)]:[];
    return {actor:u,kind:'eact',id:pick,targets};
  }
  // ---------- menu comandi ----------
  openMenu(u){ const cmds=[];
    cmds.push({id:'attacca',label:'Attacca'});
    const hasSkills=u.skills.length; if(hasSkills) cmds.push({id:'skill',label:u.hero?'Abilità':D.SKILLS[u.skills[0]].name,dis:!!u.st.seal||(!u.hero&&u.cd[u.skills[0]]>0)||(!u.hero&&D.SKILLS[u.skills[0]].mp>u.mp)});
    if(u.hero && u.sp>=4 && !u.supUsed) cmds.push({id:'sup',label:'{y}SUPREMA'});
    if(this.bigbang===1 && !this.passUsed && u.hero) cmds.unshift({id:'pass',label:'{c}Pass di Giuvann'});
    cmds.push({id:'item',label:'Oggetti'});
    cmds.push({id:'difendi',label:'Difendi'});
    if(!this.o.boss && u.hero) cmds.push({id:'fuga',label:'Fuga'});
    u.pose='stand'; u.x=u.hx-8;
    // il cursore ricorda l'ultimo comando di ogni eroe
    let i0=Math.max(0,cmds.findIndex(c=>c.id===u.lastCmd&&!c.dis)); this.menu={u,level:'cmd',cmds,i:i0};
    FC.Audio.sfx('tick');
  }
  updateMenu(){ const m=this.menu, u=m.u;
    const navList=(len)=>{ if(In.nav('down')){ m.i=(m.i+1)%len; FC.Audio.sfx('move'); } if(In.nav('up')){ m.i=(m.i+len-1)%len; FC.Audio.sfx('move'); } };
    if(m.level==='cmd'){ navList(m.cmds.length);
      if(In.hit('a')){ const c=m.cmds[m.i]; if(c.dis){ FC.Audio.sfx('buzz'); return; } FC.Audio.sfx('ok'); if(c.id!=='pass'&&c.id!=='sup') u.lastCmd=c.id;
        if(c.id==='attacca') this.targetSel('enemy',t=>this.commit({actor:u,kind:'skill',id:'attacca',targets:t}));
        else if(c.id==='difendi') this.commit({actor:u,kind:'defend'});
        else if(c.id==='fuga') this.commit({actor:u,kind:'flee'});
        else if(c.id==='pass') this.commit({actor:u,kind:'pass',targets:this.alive('e')});
        else if(c.id==='sup'){ const sk=D.SKILLS[u.sup]; this.targetSel(sk.tgt,t=>this.commit({actor:u,kind:'skill',id:u.sup,targets:t})); }
        else if(c.id==='skill'){ if(!u.hero){ const sk=D.SKILLS[u.skills[0]]; this.targetSel(sk.tgt,t=>this.commit({actor:u,kind:'skill',id:u.skills[0],targets:t})); }
          else { m.level='skill'; m.prev=m.i; m.i=Math.min(u.lastSkill|0,u.skills.length-1); } }
        else if(c.id==='item'){ const its=Object.keys(FC.G.items).filter(k=>D.ITEMS[k]&&D.ITEMS[k].use!=='none'); if(!its.length){ FC.Audio.sfx('buzz'); return; } m.level='item'; m.items=its; m.prev=m.i; m.i=0; }
      }
      // cambia turno tra membri pronti (tasto B)
      if(In.hit('b') && this.inputQ.length>1){ this.inputQ.push(this.inputQ.shift()); u.x=u.hx; this.menu=null; }
      return; }
    if(m.level==='skill'){ const list=u.skills; navList(list.length);
      if(In.hit('b')){ m.level='cmd'; m.i=m.prev; FC.Audio.sfx('back'); return; }
      if(In.hit('a')){ const sk=D.SKILLS[list[m.i]]; if(sk.mp>u.mp){ FC.Audio.sfx('buzz'); return; } FC.Audio.sfx('ok');
        u.lastSkill=m.i; this.targetSel(sk.tgt,t=>this.commit({actor:u,kind:'skill',id:list[m.i],targets:t}),()=>{ m.level='skill'; }); }
      return; }
    if(m.level==='item'){ const list=m.items; navList(list.length);
      if(In.hit('b')){ m.level='cmd'; m.i=m.prev; FC.Audio.sfx('back'); return; }
      if(In.hit('a')){ const it=D.ITEMS[list[m.i]]; FC.Audio.sfx('ok'); this.targetSel(it.tgt,t=>this.commit({actor:u,kind:'item',id:list[m.i],targets:t}),()=>{ m.level='item'; }); }
      return; }
    if(m.level==='target'){ const T=m.tg;
      if(T.multi){ if(In.hit('left')||In.hit('right')){ /* nessun cambio */ } }
      else { if(In.nav('down')||In.nav('right')&&T.side==='p'){ T.i=(T.i+1)%T.list.length; FC.Audio.sfx('move'); }
        if(In.nav('up')||In.nav('left')&&T.side==='p'){ T.i=(T.i+T.list.length-1)%T.list.length; FC.Audio.sfx('move'); }
        if(T.canSwap && ((In.hit('right')&&T.side==='e')||(In.hit('left')&&T.side==='p'))){ const ns=T.side==='e'?'p':'e'; T.side=ns; T.list=this.tgtList(ns,T.dead); T.i=0; FC.Audio.sfx('move'); }
        if(In.hit('right')&&T.side==='e'&&!T.canSwap){ T.i=(T.i+1)%T.list.length; } }
      if(In.hit('b')){ FC.Audio.sfx('back'); if(T.back) T.back(); else m.level='cmd'; return; }
      if(In.hit('a')){ FC.Audio.sfx('ok'); const t=T.multi?T.list:[T.list[T.i]]; T.cb(t); }
    }
  }
  tgtList(side,dead){ return (side==='e'?this.E:this.P).filter(u=>(dead?!u.alive:u.alive)&&!u.jumping); }
  targetSel(tgt,cb,back){ const m=this.menu; const u=m.u;
    if(tgt==='self'){ cb([u]); return; }
    const side=(tgt==='enemy'||tgt==='enemies')?'e':'p';
    let dead=false; if(m.level==='item'){ const it=D.ITEMS[m.items[m.i]]; dead=!!it.dead; }
    let list=this.tgtList(side,dead); if(!list.length){ FC.Audio.sfx('buzz'); return; }
    m.level='target'; m.tg={side,list,i:side==='p'?Math.max(0,list.indexOf(u)):0,multi:tgt==='enemies'||tgt==='allies',cb,back:back?()=>{ back(); }:null,canSwap:!dead&&(tgt==='enemy'||tgt==='ally'),dead};
  }
  commit(a){ const u=a.actor; this.menu=null; this.inputQ.shift(); u.x=u.hx; this.queue.push(a); }
  // ---------- esecuzione ----------
  async showName(n){ if(!n) return; this.msg=n; await FC.wait(26); }
  pop(u,val,col='w'){ const s=u.side==='e'?{x:u.cx,y:u.y+u.h*.4}:{x:u.x+8,y:u.y+10};
    const stack=this.pops.filter(p=>p.u===u&&p.t<30).length; const num=typeof val==='number';
    this.pops.push({u,x:s.x,y:s.y-stack*9,val:String(val),col,t:0,vx:num?(u.side==='e'?-1:1)*(.35+Math.random()*.35):0,crit:num&&col==='y'}); }
  fx(type,u){ const p=u.side==='e'?{x:u.cx,y:u.cy}:{x:u.x+8,y:u.y+12};
    const FX=FC.FX;
    if(FX&&FX.img[type]){ const m=FX.meta[type]; this.anims.push({sc:FX.img[type],c:m.c,n:m.n,x:p.x,y:p.y,t:0}); }
    else { const sheet=FC.RM&&FC.RM.ready&&FC.RM.fx(type); if(sheet){ this.anims.push({sheet,x:p.x,y:p.y,t:0}); this.parts.push(...fxBurst(type,p.x,p.y).slice(0,8)); } else this.parts.push(...fxBurst(type,p.x,p.y)); }
    FC.Audio.sfx(type==='slash'?'slash':type==='hit'?'hit':type==='holy'?'magic':type==='rainbow'?'heal':type); if(type==='thunder'||type==='boom') FC.flash=6; }
  async stepIn(u){ if(u.side!=='p') { for(let i=0;i<3;i++){ u.flash=true; await FC.wait(4); u.flash=false; await FC.wait(4); } return; } for(let i=0;i<6;i++){ u.x-=2; await FC.nextFrame(); } }
  async stepOut(u){ if(u.side!=='p') return; for(let i=0;i<6;i++){ u.x+=2; await FC.nextFrame(); } u.x=u.hx; u.pose=this.lowHP(u)?'kneel':'stand'; }
  lowHP(u){ return u.hp<u.maxhp*.25; }
  dmg(t,n,col){ n=Math.max(0,Math.round(n));
    if(t.side==='p' && t.st.cover && t.st.cover.alive && t.st.cover!==t){ const c=t.st.cover; this.pop(t,'Assist!','c'); t=c; n=Math.round(n*.6); }
    if(t.st.defend) n=Math.round(n*.5);
    t.hp-=n; this.pop(t,n,col||'w'); t.hit=10;
    // feedback a livelli (game-feel): normale / critico o colpo di grazia, più rinculo visivo del bersaglio
    if(n>0){ const fatal=t.hp<=0, big=col==='y'||(fatal&&t.side==='e'&&this.o.boss);
      FC.feedback(big?'large':(fatal||t.side==='p'||n>=t.maxhp*.2)?'medium':'small'); t.kx=(t.side==='e'?-1:1)*(big?6:3); }
    if(t.st.sleep){ delete t.st.sleep; }
    if(t.hp<=0){ if(t.passive==='immortale' && !t.usedImm){ t.usedImm=true; t.hp=1; this.pop(t,'Immortale!','y'); }
      else { t.hp=0; this.kill(t); } }
    return n; }
  kill(t){ t.alive=false; t.atb=0; t.waiting=false; t.st={}; if(t.side==='e'){ t.dying=1; FC.Audio.sfx('boom'); } else { t.pose='dead'; this.inputQ=this.inputQ.filter(x=>x!==t); } }
  heal(t,n){ n=Math.round(Math.min(n,t.maxhp-t.hp)); t.hp+=n; this.pop(t,n,'n'); }
  async perform(a){
    const u=a.actor; const G=FC.G;
    if(a.kind==='sleep'){ this.pop(u,'Zzz','c'); await FC.wait(30); this.endTurn(u); return; }
    if(a.kind==='confused'){ await this.showName('Confuso!'); const all=[...this.alive('p'),...this.alive('e')]; const t=FC.pick(all); await this.stepIn(u); u.pose='strike'; this.fx('hit',t); this.dmg(t,Calc.phys(u,t,1)); await FC.wait(30); delete u.st.confuse; await this.stepOut(u); this.endTurn(u); return; }
    if(a.kind==='defend'){ u.st.defend=true; this.pop(u,'Difesa','c'); await FC.wait(20); u.atb=0; u.waiting=false; this.tickStatus(u); u.st.defend=true; return; }
    if(a.kind==='flee'){ await this.showName('Fuga'); FC.Audio.sfx('run'); if(Math.random()<.8){ for(const p of this.alive('p')) p.fleeing=true; await FC.wait(30); this.finish('flee'); } else { this.msg='Non riesci a fuggire!'; await FC.wait(40); this.endTurn(u); } return; }
    if(a.kind==='pass'){ await this.passScene(u); this.endTurn(u); return; }
    if(a.kind==='land'){ let t=a.targets[0]; if(!t||!t.alive) t=FC.pick(this.alive('e')); u.jumping=false; u.y=-40;
      for(let i=0;i<10;i++){ u.y+= (u.hy+40)/10; u.x=u.hx-30; await FC.nextFrame(); } u.y=u.hy; u.pose='strike';
      if(t){ this.fx('slash',t); this.dmg(t,Calc.phys(u,t,2.2)); } await FC.wait(24); u.x=u.hx; u.pose='stand'; this.addSp(u); this.endTurn(u); return; }
    if(a.kind==='charge'){ this.bigbang=1; await this.showName('Big Bang Finanziario'); this.msg='Dissestus sta approvando il nuovo bilancio...'; FC.shake=30; FC.Audio.sfx('boom'); await FC.wait(60); this.msg=null;
      if(!this.chargeTold){ this.chargeTold=true; await this.say('Lukhà','Quarantadue milioni di Guil. Questa volta non possiamo nemmeno chiedere un finanziamento. Usa il potere che ti ha donato Giuvann!',{style:'purple',pos:'top'}); }
      this.endTurn(u); return; }
    if(a.kind==='bigbang'){ this.bigbang=0; await this.showName('BIG BANG FINANZIARIO'); FC.flash=20; FC.flashColor='#ffffff'; FC.shake=40; FC.Audio.sfx('boom'); await FC.wait(30);
      for(const p of this.alive('p')){ if(p.st.defend){ const n=Math.round(p.hp*.7); this.dmg(p,Math.min(n,p.hp-1)); } else { this.dmg(p,p.hp-1); p.mp=0; } }
      await FC.wait(40); await this.say('Lukhà','Il bilancio è in rosso, ma sei vivo. La prossima volta... il Pass!',{style:'purple',pos:'top'}); this.endTurn(u); return; }
    if(a.kind==='eact') { await this.enemyAct(u,a); this.endTurn(u); return; }
    if(a.kind==='item'){ await this.useItem(u,a); this.addSp(u); this.endTurn(u); return; }
    if(a.kind==='skill'){ await this.useSkill(u,a); if(this.state==='main'){ this.endTurn(u); if(D.SKILLS[a.id].quick) u.atb=650; } return; }
  }
  addSp(u){ if(u.hero) u.sp++; }
  async say(n,t,o){ const s=FC.say(n,t,o); await s; }
  async useSkill(u,a){
    const sk=D.SKILLS[a.id]; let targets=a.targets.filter(t=>sk.revive?true:t.alive);
    if(!targets.length) targets=sk.tgt.startsWith('enem')?this.alive('e').slice(0,1):[u];
    if(!targets.length) return;
    if(sk.mp) u.mp-=sk.mp; if(sk.cd) u.cd[a.id]=sk.cd; if(sk.sup) u.supUsed=true;
    if(a.id!=='attacca') await this.showName(sk.sup?'★ '+sk.name+' ★':sk.name);
    if(sk.sup){ FC.flash=12; FC.flashColor='#fff0a0'; }
    await this.stepIn(u);
    if(sk.type==='phys'){
      u.pose='windup'; await FC.wait(8);
      const hits=sk.hits||(u.cls==='monaco'&&a.id==='attacca'?2:1); const pw=(u.cls==='monaco'&&a.id==='attacca')?.62:sk.pow;
      for(let h=0;h<hits;h++){ for(const t of targets){ if(!t.alive) continue; u.pose='strike';
          const blind=u.st.blind&&Math.random()<.5; if(blind){ this.pop(t,'Mancato','g'); FC.Audio.sfx('miss'); continue; }
          let d=Calc.phys(u,t,pw,{pierce:sk.pierce,focus:!!u.st.focus,elem:sk.elem}); let crit=Math.random()<u.crit&&!sk.sup;
          if(crit) d*=2; this.fx(sk.fx||(u.cls==='monaco'?'hit':'slash'),t); if(crit) FC.Audio.sfx('crit');
          const done=this.dmg(t,d,crit?'y':'w'); if(sk.drain) this.heal(u,done*sk.drain); }
        await FC.wait(hits>1?10:18); u.pose='windup'; await FC.wait(4); }
      if(u.st.focus) delete u.st.focus;
      if(sk.mpgain){ u.mp=Math.min(u.maxmp,u.mp+sk.mpgain); this.pop(u,'+'+sk.mpgain+' MP','c'); }
      await FC.wait(14);
    } else if(sk.type==='magic'){
      u.pose='cast'; for(let i=0;i<3;i++){ this.parts.push(...fxBurst('magic',u.x+14,u.y+20).slice(0,6)); await FC.wait(6); }
      for(const t of targets){ if(!t.alive) continue; this.fx(sk.fx||'magic',t); let d=Calc.magic(u,t,sk.pow,sk.elem); const m=Calc.elemMul(t,sk.elem); this.dmg(t,d,m>1?'y':'w'); if(m>1) this.pop(t,'Debole!','r'); await FC.wait(6); }
      await FC.wait(20);
    } else if(sk.type==='heal'){
      u.pose='cast'; await FC.wait(14);
      for(const t of targets){ if(sk.revive && !t.alive){ t.alive=true; t.hp=1; t.pose='stand'; t.atb=0; t.waiting=false; }
        if(!t.alive) continue; this.fx('heal',t); const n=sk.pct?t.maxhp*sk.pct:Calc.heal(u,sk.pow); this.heal(t,n); if(sk.revive){ t.st={}; } }
      await FC.wait(24);
    } else if(sk.type==='buff'){
      u.pose='cast'; await FC.wait(10);
      for(const t of targets){ if(sk.buff==='cover'){ t.st.cover=u; this.pop(t,'Protetto','c'); } else { t.st[sk.buff]=sk.turns+1; this.pop(t,D.STATUS_NAMES[sk.buff],'c'); } this.fx('holy',t); }
      if(sk.heal){ this.heal(u,u.maxhp*sk.heal); }
      await FC.wait(24);
    } else if(sk.type==='debuff'){
      u.pose='cast'; await FC.wait(10);
      for(const t of targets){ if(!t.alive) continue; const turns=t.boss&&sk.debuff==='blind'?1:sk.turns; if(t.boss&&sk.debuff==='blind'&&Math.random()<.4){ this.pop(t,'Resiste','g'); continue; } t.st[sk.debuff]=turns+1; this.fx('magic',t); this.pop(t,D.STATUS_NAMES[sk.debuff],'p'); }
      await FC.wait(24);
    } else if(sk.type==='special'){
      if(a.id==='salto'){ u.pose='windup'; await FC.wait(6); FC.Audio.sfx('run'); for(let i=0;i<10;i++){ u.y-=12; await FC.nextFrame(); } u.jumping=true; u.jumpT=targets[0]; u.atb=450; u.waiting=false; this.addSp(u); return; }
      if(a.id==='aspir'){ u.pose='cast'; await FC.wait(12); const t=targets[0]; this.fx('magic',t); this.dmg(t,Calc.magic(u,t,.35)); u.mp=Math.min(u.maxmp,u.mp+16); this.pop(u,'+16 MP','c'); await FC.wait(24); }
      if(a.id==='ruba'){ u.pose='strike'; await FC.wait(10); const t=targets[0]; const ok=!t.stolen&&t.drop&&Math.random()<(t.boss?.5:.75);
        if(ok){ t.stolen=true; FC.addItem(t.drop); FC.Audio.sfx('item'); this.msg='Rubato: '+FC.itemName(t.drop)+'!'; } else { this.msg=t.stolen?'Niente più da rubare.':'Niente da rubare!'; FC.Audio.sfx('miss'); }
        await FC.wait(40); }
    }
    this.msg=null; this.addSp(u); await this.stepOut(u);
  }
  async useItem(u,a){ const id=a.id, it=D.ITEMS[id]; if(!FC.hasItem(id)) return; FC.addItem(id,-1);
    await this.showName(it.name); await this.stepIn(u); u.pose='cast'; FC.Audio.sfx('item');
    let targets=it.tgt==='allies'?this.alive('p'):a.targets;
    for(const t of targets){
      if(it.use==='revive'){ if(t.alive) continue; t.alive=true; t.hp=Math.round(t.maxhp*it.pow); t.pose='stand'; t.atb=0; t.waiting=false; this.fx('heal',t); this.pop(t,t.hp,'n'); continue; }
      if(!t.alive) continue;
      if(it.use==='heal'){ this.fx('heal',t); this.heal(t,it.pow); if(it.mp){ t.mp=Math.min(t.maxmp,t.mp+it.mp); } }
      if(it.use==='mp'){ this.fx('heal',t); const n=Math.min(it.pow,t.maxmp-t.mp); t.mp+=n; this.pop(t,n+' MP','c'); }
      if(it.cure){ for(const c of it.cure) delete t.st[c]; if(it.use==='cure'){ this.fx('heal',t); this.pop(t,'Curato','n'); } }
      if(it.use==='buff'){ t.st[it.buff]=it.turns+1; this.pop(t,D.STATUS_NAMES[it.buff],'c'); if(it.risk&&Math.random()<.3){ t.st[it.risk]=2; this.pop(t,'Brillo!','p'); } }
    }
    await FC.wait(30); await this.stepOut(u); }
  async enemyAct(u,a){
    const ea=D.EACT[a.id]; if(ea.once) u.once[a.id]=true;
    await this.stepIn(u); if(ea.name) await this.showName(ea.name);
    if(ea.type==='healself'){ this.fx('heal',u); this.heal(u,u.maxhp*ea.pow); await FC.wait(30); this.msg=null; return; }
    if(ea.type==='dispel'){ for(const p of this.alive('p')){ for(const k of ['prot','atkup','focus']) delete p.st[k]; this.fx('magic',p); } this.msg='Ricorso respinto: bonus annullati!'; await FC.wait(40); this.msg=null; return; }
    if(ea.type==='rules'){ const opts=['fuoco','gelo','tuono','fisico'].filter(x=>!u.weak.includes(x)); const w=FC.pick(opts); u.weak=[w]; this.fx('magic',u);
      this.msg='Nuovo regolamento: ora è debole a '+(w==='fisico'?'colpi fisici':w==='fuoco'?'Fuoco':w==='gelo'?'Gelo':'Tuono')+'!'; await FC.wait(70); this.msg=null; return; }
    for(const t0 of a.targets){ if(!t0.alive) continue; let t=t0; const hits=ea.hits||1;
      for(let h=0;h<hits;h++){ if(!t.alive) break;
        if(ea.type==='phys'){ if(u.st.blind&&Math.random()<.5){ this.pop(t,'Mancato','g'); FC.Audio.sfx('miss'); continue; }
          this.fx('hit',t); this.dmg(t,Calc.phys(u,t,ea.pow,{})); }
        else if(ea.type==='magic'){ const fxn=ea.elem==='tuono'?'thunder':'magic'; this.fx(fxn,t); let d=u.mag*2.4*ea.pow*(40/(40+t.mdef)); if(ea.elem&&t.res.includes(ea.elem)) d*=.5; if(t.st.prot) d*=.8; this.dmg(t,d*(0.92+Math.random()*.16)); }
        else if(ea.type==='mpdmg'){ this.fx('magic',t); const n=Math.round(t.maxmp*ea.pow); t.mp=Math.max(0,t.mp-n); this.pop(t,'-'+n+' MP','c'); }
        if(ea.gil){ const n=Math.round(FC.G.gil*ea.gil); FC.G.gil-=n; if(n>0) this.msg='Riscossi '+n+' Guil!'; }
        if(ea.st && t.alive && Math.random()<(ea.ch||1)){ let st=ea.st; if(st==='rand') st=FC.pick(['slow','blind','poison','seal']);
          if(t.res.includes('status')&&Math.random()<.7){ this.pop(t,'Resiste','g'); } else { t.st[st]=st==='confuse'?1:2; setTimeout(()=>this.pop(t,D.STATUS_NAMES[st],'p'),200); } }
        await FC.wait(14); }
    }
    await FC.wait(18); this.msg=null;
  }
  async passScene(u){
    this.passUsed=true; this.bigbang=0;
    await this.showName('Pass Universale della Sosta');
    this.giuvann={x:250,y:30}; for(let i=0;i<30;i++){ this.giuvann.x-=3; await FC.nextFrame(); }
    await this.say('Giuvann','Uagliò! Ma chi t\'ha fatto parcheggià qua?!',{pos:'top'});
    const o=this.E.find(e=>e.alive); if(o){ FC.flash=16; this.fx('boom',o); FC.Audio.sfx('beep'); this.dmg(o,o.maxhp*.3,'y'); this.pop(o,'MULTATO!','r'); o.def=Math.round(o.def*.5); o.mdef=Math.round(o.mdef*.5); }
    await FC.wait(40);
    await this.say('Giuvann','Divieto di sosta, divieto di bilancio, divieto di tutto. Finiscilo tu, io torno alla sedia.',{pos:'top'});
    for(let i=0;i<30;i++){ this.giuvann.x+=4; await FC.nextFrame(); } this.giuvann=null;
  }
  async runScript(fn){ this.busy=true; await fn(this); this.busy=false; }
  async victory(){
    this.state='end'; FC.Audio.play('victory',{restart:true});
    for(const p of this.alive('p')) p.pose='victory';
    const xp=this.E.reduce((s,e)=>s+(e.xp||0),0), gil=this.E.reduce((s,e)=>s+(e.gil||0),0);
    const drops=[]; this.E.forEach(e=>{ if(e.drop && (e.boss||Math.random()<.35) && D.ITEMS[e.drop]) drops.push(e.drop); else if(e.drop && e.boss && D.EQUIP[e.drop]) drops.push(e.drop); });
    this.syncBack();
    await FC.wait(50);
    if(this.o.noRewards){ this.finish('win'); return; }
    const G=FC.G; G.gil+=gil;
    for(const d of drops){ if(D.EQUIP[d]){ if(!G.owned.includes(d)) G.owned.push(d); } else FC.addItem(d); }
    // bilancio: i numeri salgono, poi l'eventuale livello con le statistiche prima e dopo
    const before=FC.stats(), lvl0=G.lvl; const up=FC.gainXP(xp); const after=FC.stats();
    this.tally={xp,gil,drops,up,lvl0,lvl:G.lvl,before,after,t:0,closed:false};
    while(!this.tally.closed) await FC.nextFrame();
    this.finish('win');
  }
  syncBack(){ const G=FC.G; G.cmdMem=G.cmdMem||{}; for(const u of this.P) if(u.lastCmd) G.cmdMem[u.id]={c:u.lastCmd,s:u.lastSkill|0}; const h=this.P[0]; G.hp=Math.max(h.alive?h.hp:1,1); G.mp=h.mp; for(const p of this.P.slice(1)){ const cs=G.comp[p.comp]; if(cs){ cs.hp=Math.max(p.alive?p.hp:1,1); cs.mp=p.mp; } } }
  async defeat(){
    this.state='end'; FC.Audio.play('dark',{restart:true}); await FC.wait(60);
    await FC.say('Lukhà','Ehm. Questo non era nel copione. Facciamo finta di niente: torniamo all\'inizio della battaglia, con HP e MP al massimo.',{style:'purple',pos:'top'});
    FC.loadSnapshot(this.snapshot); FC.fullHeal();
    await FC.fade(1,20); FC.pop(this); const b=new Battle(this.o,this.res); FC.push(b); await FC.fade(0,20);
  }
  async finish(r){ if(r==='flee') this.syncBack(); await FC.fade(1,18); FC.pop(this); await FC.fade(0,14); this.res(r); }
  // ---------- disegno ----------
  // barra della vita dei boss, in alto al centro: la parte appena persa resta chiara e scende piano
  drawBossBars(c){
    if(this.state==='intro'&&this.t<30) return;
    const bosses=this.E.filter(u=>u.boss&&(u.alive||u.dying)); if(!bosses.length) return;
    const bw=200, x=(W-bw)>>1; let y=this.msg?30:6;
    for(const u of bosses){
      const k=Math.max(0,u.hp)/u.maxhp; if(u.trail===undefined) u.trail=k;
      if(u.trail>k) u.trail=Math.max(k,u.trail-.004); else u.trail=k;
      FC.drawWin(c,x,y,bw,26);
      Font.draw(c,u.name,x+8,y+4,'y');
      const pct=Math.ceil(k*100)+'%'; Font.draw(c,pct,x+bw-8-Font.width(pct),y+4,'w');
      const bx=x+8, by=y+16, bl=bw-16;
      c.fillStyle='#0a0814'; c.fillRect(bx-1,by-1,bl+2,6);
      c.fillStyle='#3a1020'; c.fillRect(bx,by,bl,4);
      c.fillStyle='#f4e6b0'; c.fillRect(bx,by,Math.round(bl*u.trail),4);
      const low=k<.25, blink=low&&(this.t>>3)%2;
      c.fillStyle=low?(blink?'#ff5a4a':'#d82a2a'):k<.5?'#e87a20':'#d83040'; c.fillRect(bx,by,Math.round(bl*k),4);
      c.fillStyle='rgba(255,255,255,.35)'; c.fillRect(bx,by,Math.round(bl*k),1);
      y+=28; }
  }
  draw(c){
    if(!this.lcv){ this.lcv=document.createElement('canvas'); this.lcv.width=LW; this.lcv.height=LH; this.lx=this.lcv.getContext('2d'); this.lx.imageSmoothingEnabled=false;
      this.wbg=FC.Wide&&FC.Wide.battle(this.o.bg||'town'); }
    const L=this.lx;
    if(this.wbg) L.drawImage(this.wbg,0,0); else L.drawImage(this.bg,0,0,LW,LH);
    // ombre
    L.fillStyle='rgba(0,0,12,.32)';
    for(const u of this.E){ if(!u.alive&&!u.dying) continue; L.beginPath(); L.ellipse(u.cx,u.y+u.h-1,u.w*.32,3,0,0,7); L.fill(); }
    for(const u of this.P){ if(u.jumping||u.fleeing) continue; L.beginPath(); L.ellipse(u.x+7,u.y+22,9,2.5,0,0,7); L.fill(); }
    // nemici
    for(const u of this.E){ if(!u.alive && !u.dying) continue; let spr=this.espr(u,u.flash);
      if(this.state==='intro'){ const k=Math.min(1,this.t/30); L.globalAlpha=k; L.drawImage(spr,Math.round(u.x-(1-k)*30),u.y); L.globalAlpha=1; continue; }
      if(u.dying){ u.dying++; L.globalAlpha=Math.max(0,1-u.dying/30); L.drawImage(this.espr(u,true),u.x,u.y); L.globalAlpha=1; if(u.dying>30) u.dying=0; continue; }
      if(u.hit>0){ u.hit--; if(u.hit<7&&u.hit%4<2) continue; } // primi frame: sagoma bianca, poi lampeggio
      const kx=u.kx||0; if(kx){ u.kx=Math.abs(kx)<.4?0:kx*.8; }
      L.drawImage(u.hit>=7?this.espr(u,true):spr,Math.round(u.x+kx),u.y); }
    // gruppo
    for(const u of this.P.slice().sort((p,q)=>p.y-q.y)){ if(u.jumping) continue; const b=FC.Chars.battle(u.look,u.cls); // chi sta più in basso copre chi sta dietro
      let pose=u.alive?(u.pose||'stand'):'dead'; if(u.alive && pose==='stand' && this.lowHP(u)) pose='kneel';
      if(u.fleeing){ u.x+=2; }
      if(u.hit>0){ u.hit--; if(u.hit%4<2&&u.alive) continue; }
      const kx=u.kx||0; if(kx){ u.kx=Math.abs(kx)<.4?0:kx*.8; }
      FC.drawBattlePose(L,b[pose]||b.stand,Math.round(u.x+kx)-8,Math.round(u.y)-8+(pose==='dead'?2:0));
      if(u.st.defend&&u.alive){ L.fillStyle='rgba(128,192,255,.5)'; L.fillRect(Math.round(u.x)-4,Math.round(u.y)+4,2,16); }
    }
    if(this.giuvann){ const b=FC.Chars.battle({npc:'giuvann'},'civile'); FC.drawBattlePose(L,b.victory,this.giuvann.x,this.giuvann.y); }
    // effetti
    for(const a of this.anims){ if(a.sc){ const f=Math.min(a.n-1,a.t>>1); L.drawImage(a.sc,f*a.c,0,a.c,a.c,Math.round(a.x-a.c/2),Math.round(a.y-a.c/2),a.c,a.c); continue; } const f=Math.min(3,a.t>>2); L.drawImage(a.sheet,f*32,0,32,32,Math.round(a.x-16),Math.round(a.y-16),32,32); }
    for(const p of this.parts){ L.fillStyle=p.c; const s=p.type==='boom'?2:1; L.fillRect(p.x|0,p.y|0,s,s); if(p.type==='thunder'&&p.t<6){ L.fillRect(p.x|0,0,1,p.y|0); } }
    c.drawImage(this.lcv,0,0,W,H);
    // numeri dei danni: stessa densità della scena (2x)
    c.save(); c.scale(2,2);
    for(const p of this.pops){ const t=Math.min(p.t,24); const x=p.x+p.vx*t, y=p.y-2.2*t+.09*t*t; const w=Font.width(p.val);
      c.globalAlpha=p.t>44?Math.max(0,(56-p.t)/12):1;
      const px=Math.max(2,Math.min(LW-2-w,Math.round(x-w/2))), py=Math.round(y);
      if(p.crit&&p.t<46){ const cw=Font.width('Critico!'); Font.draw(c,'Critico!',Math.max(2,Math.min(LW-2-cw,Math.round(x-cw/2))),py-10,'o'); }
      Font.draw(c,p.val,px,py,p.col); c.globalAlpha=1; }
    c.restore();
    // nome dell'azione
    if(this.msg){ const w=Math.min(W-16,Font.width(Font.strip(this.msg))+24); FC.drawWin(c,(W-w)>>1,6,w,20); Font.draw(c,this.msg,((W-w)>>1)+12,11,'w'); }
    this.drawBossBars(c);
    this.drawPanel(c);
    if(this.menu) this.drawMenu(c);
    if(this.tally) this.drawTally(c);
    // transizione d'ingresso a bande
    if(this.t<34){ const k=Math.min(1,this.t/30), n=12, bh=Math.ceil(H/n); c.fillStyle='#000';
      for(let i=0;i<n;i++){ const w=Math.round(W*(1-k)*(1-k)); if(i%2) c.fillRect(W-w,i*bh,w,bh); else c.fillRect(0,i*bh,w,bh); }
      if(this.t<6){ c.fillStyle='rgba(255,255,255,'+(1-this.t/6)+')'; c.fillRect(0,0,W,H); } }
  }
  drawTally(c){ const T=this.tally, G=FC.G; const k=Math.min(1,T.t/40);
    const rows=[]; rows.push(['Esperienza','+'+Math.round(T.xp*k),'c']); rows.push(['Guil','+'+Math.round(T.gil*k),'y']);
    const drops=T.t>=44?T.drops:[]; const stats=T.up&&T.t>=48?[['HP','hp'],['MP','mp'],['ATK','atk'],['DIF','def'],['MAG','mag'],['VEL','spd']]:[];
    const w=300, h=40+rows.length*14+drops.length*12+(T.up?20+Math.ceil(6/3)*12:0)+12, x=24, y=Math.max(8,(BH-h)>>1);
    FC.drawWin(c,x,y,w,h,'gold'); Font.drawC(c,'Vittoria!',x+w/2,y+8,'y');
    let yy=y+26; rows.forEach(r=>{ Font.draw(c,r[0],x+20,yy,'w'); Font.draw(c,r[1],x+w-20-Font.width(r[1]),yy,r[2]); yy+=14; });
    drops.forEach(d=>{ Font.draw(c,'Ottenuto: {y}'+FC.itemName(d),x+20,yy,'w',true,w-40); yy+=12; });
    if(stats.length){ yy+=4; Font.draw(c,Font.fit(G.name,180)+' sale al livello '+T.lvl+'!',x+20,yy,'n',true,w-40); yy+=14;
      stats.forEach((s,i)=>{ const cx=x+20+(i%3)*90, cy=yy+Math.floor(i/3)*12; const a=T.before[s[1]], b=T.after[s[1]];
        Font.draw(c,s[0],cx,cy,'g'); Font.draw(c,String(b),cx+30,cy,'w'); if(b>a) Font.draw(c,'+'+(b-a),cx+30+Font.width(String(b))+4,cy,'n'); }); }
    if(T.t>50&&(T.t>>4)%2) Font.draw(c,FC.keyName('a')+': continua',x+w-20-Font.width(FC.keyName('a')+': continua'),y+h-13,'g');
  }
  drawPanel(c){
    FC.drawWin(c,0,BH,152,H-BH); FC.drawWin(c,150,BH,W-150,H-BH);
    // nemici raggruppati per nome
    const groups={}; this.alive('e').forEach(u=>groups[u.name]=(groups[u.name]||0)+1);
    Object.keys(groups).slice(0,3).forEach((n,i)=>{ const s=groups[n]>1?n+' x'+groups[n]:n; Font.draw(c,Font.fit(s,134),10,BH+8+i*20,'w',true,134); });
    this.P.forEach((u,i)=>{ const y=BH+7+i*21; const ready=this.menu&&this.menu.u===u;
      const nm=Font.fit(u.name,112);
      Font.draw(c,nm,162,y,!u.alive?'r':ready?'y':(u.hero&&this.heroGay?['r','o','y','n','c','p'][(this.t>>3)%6]:'w'),true,112);
      const hc=!u.alive?'r':u.hp<u.maxhp*.25?'y':'w';
      const hs=String(u.hp); Font.draw(c,hs,318-Font.width(hs),y,hc); Font.draw(c,'/'+u.maxhp,320,y,'g');
      { const bx=270, bw=88, by=y+11, r=Math.max(0,u.hp/u.maxhp), g=Math.max(r,Math.min(1,(u.ghost??u.hp)/u.maxhp));
        c.fillStyle='#0a0c24'; c.fillRect(bx,by,bw,3); c.fillStyle='#e04040'; c.fillRect(bx,by,Math.round(bw*g),3);
        c.fillStyle=r<.25?'#f8c040':'#58d070'; c.fillRect(bx,by,Math.round(bw*r),3); c.fillStyle='rgba(255,255,255,.3)'; c.fillRect(bx,by,Math.round(bw*r),1); }
      if(u.maxmp>0){ Font.draw(c,'MP',366,y,'c'); const ms=String(u.mp); Font.draw(c,ms,404-Font.width(ms),y,'w'); }
      // barra ATB
      const fr=Math.min(1,u.atb/1000), bx=412, bw=56;
      c.fillStyle='#0a0c24'; c.fillRect(bx,y+2,bw,6); c.fillStyle='#e8c070'; c.fillRect(bx,y+2,bw,1); c.fillRect(bx,y+7,bw,1); c.fillRect(bx,y+2,1,6); c.fillRect(bx+bw-1,y+2,1,6);
      const fw=Math.round((bw-2)*fr); if(fw>0){ c.fillStyle=fr>=1?((this.t>>3)&1?'#fff4a0':'#f8d040'):'#58a8f8'; c.fillRect(bx+1,y+3,fw,4); c.fillStyle='rgba(255,255,255,.35)'; c.fillRect(bx+1,y+3,fw,1); }
      // stati e Suprema pronta
      const sts=Object.keys(u.st).filter(k=>D.STATUS_NAMES[k]&&k!=='cover'); if(sts.length){ const icons=sts.map(k=>FC.RM&&FC.RM.ready&&FC.RM.statusIcon(k)).filter(Boolean); if(icons.length) icons.slice(0,6).forEach((ic,j)=>c.drawImage(ic,162+j*13,y+10)); else Font.draw(c,D.STATUS_NAMES[sts[0]],162,y+11,'p'); }
      if(u.hero&&u.sp>=4&&!u.supUsed) Font.draw(c,'★ Suprema',366,y+11,'y');
    });
  }
  drawMenu(c){ const m=this.menu; const u=m.u;
    // comandi
    const cmdsH=m.cmds.length*12+12; const cw=Math.max(152,Math.max(...m.cmds.map(cm=>Font.width(Font.strip(cm.label))))+34); const cy=Math.min(BH,H-cmdsH);
    FC.drawWin(c,0,cy,cw,H-cy); m.cmds.forEach((cm,i)=>Font.draw(c,cm.label,22,cy+6+i*12,cm.dis?'g':'w')); if(m.level==='cmd') FC.drawHand(c,6,cy+6+m.i*12);
    const LX0=Math.max(cw-2,150), LWd=W-LX0;
    if(m.level==='skill'){ const L=u.skills; const h=L.length*12+30; const y0=BH-h+4; FC.drawWin(c,LX0,y0,LWd,h);
      L.forEach((id,i)=>{ const s=D.SKILLS[id]; Font.draw(c,s.name,LX0+24,y0+7+i*12,s.mp>u.mp||u.st.seal?'g':'w',true,LWd-90); Font.draw(c,s.mp?s.mp+' MP':'',W-58,y0+7+i*12,'c'); });
      FC.drawHand(c,LX0+6,y0+7+m.i*12); const d=D.SKILLS[L[m.i]].desc; if(d) Font.draw(c,d,LX0+12,y0+7+L.length*12+3,'y',true,LWd-22); }
    if(m.level==='item'){ const L=m.items; const per=6; const start=Math.max(0,Math.min(m.i-2,L.length-per)); const vis=L.slice(start,start+per); const h=vis.length*12+30; const y0=BH-h+4; FC.drawWin(c,LX0,y0,LWd,h);
      vis.forEach((id,i)=>{ Font.draw(c,D.ITEMS[id].name,LX0+24,y0+7+i*12,'w',true,LWd-80); Font.draw(c,'x'+FC.G.items[id],W-40,y0+7+i*12,'w'); }); FC.drawHand(c,LX0+6,y0+7+(m.i-start)*12); Font.draw(c,D.ITEMS[L[m.i]].desc,LX0+12,y0+7+vis.length*12+3,'y',true,LWd-22); }
    if(m.level==='target'){ const T=m.tg; const list=T.multi?T.list:[T.list[T.i]];
      // manina del bersaglio alla stessa scala della scena (2x), così si vede anche sul telefono
      c.save(); c.scale(2,2); for(const t of list){ if(!t) continue; if(t.side==='e') FC.drawHand(c,Math.max(0,t.x-15),t.cy-5); else FC.drawHand(c,t.x-16,t.y+10); } c.restore();
      const t=T.list[T.i]; if(t&&!T.multi&&t.side==='e'){ const tw=Math.min(W,Math.max(150,Font.width(t.name)+20)); FC.drawWin(c,0,BH-24,tw,24); Font.draw(c,t.name,10,BH-17,'w'); } }
  }
}
FC.battle=(o)=>new Promise(r=>{ FC.push(new Battle(o,r)); });
FC.Battle=Battle;
})();
