// Final Caserta - avvio, titolo, identità, PIN, nome, classe, aspetto
(function(){
const FC=window.FC, D=FC.D, W=256, H=224;
const Font=FC.Font, In=FC.Input;

// ---------- testo grande (titolo) ----------
function bigText(c,s,x,y,scale,grad,outline='#101030'){
  const w=Font.width(s)*scale; const [tc,tx]=FC.makeCanvas(Font.width(s)+2,12); Font.draw(tx,s,0,0,'w',false);
  const [gc,gx]=FC.makeCanvas(tc.width*scale,tc.height*scale); gx.imageSmoothingEnabled=false; gx.drawImage(tc,0,0,gc.width,gc.height);
  gx.globalCompositeOperation='source-atop'; const g=gx.createLinearGradient(0,0,0,gc.height); grad.forEach((col,i)=>g.addColorStop(i/(grad.length-1),col)); gx.fillStyle=g; gx.fillRect(0,0,gc.width,gc.height);
  const [oc,ox]=FC.makeCanvas(gc.width+4,gc.height+4); ox.drawImage(tc,0,0);
  c.save(); c.imageSmoothingEnabled=false;
  // contorno
  const [sc,sx]=FC.makeCanvas(gc.width,gc.height); sx.drawImage(gc,0,0); sx.globalCompositeOperation='source-atop'; sx.fillStyle=outline; sx.fillRect(0,0,sc.width,sc.height);
  for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1],[1,1],[2,2]]) c.drawImage(sc,Math.round(x-w/2)+dx,y+dy);
  c.drawImage(gc,Math.round(x-w/2),y); c.restore(); }
FC.bigText=bigText;
// cielo + Reggia
let titleBG=null;
function drawTitleBG(c,t,crystalCol){
  const wide=FC.Wide&&FC.Wide.title();
  if(wide||(FC.RM&&FC.RM.ready)){
    if(wide){ c.drawImage(wide,-FC.LX,-FC.LY); c.fillStyle='rgba(4,6,30,.22)'; c.fillRect(-FC.LX,-FC.LY,FC.W,FC.H); }
    else { c.drawImage(FC.RM.bg('title'),0,0); c.fillStyle='rgba(4,6,30,.28)'; c.fillRect(-FC.LX,-FC.LY,FC.W,FC.H); }
    const cr=FC.RM.ui(crystalCol?'hydralis_off':'hydralis_blue'); const cy=Math.round(112+Math.sin(t/40)*2);
    c.globalAlpha=.22+.1*Math.sin(t/25); c.fillStyle=crystalCol?'#a0a0c0':'#80c0ff'; c.beginPath(); c.arc(128,cy+22,22,0,7); c.fill(); c.globalAlpha=1;
    c.drawImage(cr,116,cy); return; }
  if(!titleBG){ const [bc,x]=FC.makeCanvas(W,H); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,'#04041c'); g.addColorStop(.6,'#18205a'); g.addColorStop(1,'#3a3070'); x.fillStyle=g; x.fillRect(0,0,W,H);
    let s=3; const r=()=>{ s=(s*16807)%2147483647; return s/2147483647; }; for(let i=0;i<120;i++){ x.fillStyle=r()<.2?'#ffffff':'#a0a0d0'; x.fillRect(r()*W|0,r()*140|0,1,1); }
    // Reggia in silhouette
    x.fillStyle='#0a0818'; x.fillRect(0,150,W,74); x.fillRect(8,132,240,20); x.fillRect(96,120,64,14); x.fillRect(116,110,24,12); x.fillRect(124,102,8,10);
    for(let i=0;i<30;i++){ x.fillRect(8+i*8,128,4,4); }
    x.fillStyle='#f0c860'; for(let i=0;i<14;i++){ for(let j=0;j<2;j++){ if(r()<.55) x.fillRect(14+i*17,138+j*8,3,4); } }
    x.fillStyle='#14102a'; x.fillRect(0,170,W,54); titleBG=bc; }
  c.drawImage(titleBG,0,0);
  // cristallo
  const cx=128, cy=92+Math.sin(t/40)*2; const col=crystalCol||['#3070e8','#80c0ff','#e0f8ff'];
  c.globalAlpha=.25+.1*Math.sin(t/25); c.fillStyle=col[1]; c.beginPath(); c.arc(cx,cy,20,0,7); c.fill(); c.globalAlpha=1;
  c.fillStyle=col[0]; c.beginPath(); c.moveTo(cx,cy-20); c.lineTo(cx+9,cy-2); c.lineTo(cx,cy+20); c.lineTo(cx-9,cy-2); c.fill();
  c.fillStyle=col[1]; c.beginPath(); c.moveTo(cx,cy-20); c.lineTo(cx-9,cy-2); c.lineTo(cx,cy+20); c.fill(); c.fillStyle=col[2]; c.fillRect(cx-3,cy-10,2,10);
}
const snow=[]; function drawSnow(c){ if(snow.length<110&&Math.random()<.6) snow.push({x:Math.random()*FC.W-FC.LX,y:-FC.LY-2,v:.2+Math.random()*.4}); c.fillStyle='#fff'; for(const s of snow){ s.y+=s.v; s.x+=Math.sin((s.y+s.v*99)/20)*.2; c.fillRect(s.x|0,s.y|0,1,1); } for(let i=snow.length-1;i>=0;i--) if(snow[i].y>FC.H-FC.LY) snow.splice(i,1); }

// ---------- BOOT ----------
class Boot{ constructor(){ this.t=0; }
  update(){ this.t++; if(this.t>20&&(In.hit('a')||In.hit('b')||In.hit('menu')||this.clicked)){ FC.Audio.unlock(); FC.replace(new Prologue()); } }
  draw(c){ c.fillStyle='#000'; c.fillRect(-FC.LX,-FC.LY,FC.W,FC.H); FC.drawMoon(c,124,80); Font.drawC(c,'Un gioco di Luca',128,98,'p');
    const s=FC.touch?'Tocca lo schermo':'Premi un tasto'; if((this.t>>5)&1) Font.drawC(c,s,128,150,'w'); Font.drawC(c,'Natale 2026 - finalcaserta.bluemoon.moe',128,200,'g'); } }
// ---------- PROLOGO ----------
const PRO=['Un tempo, nelle fertili pianure di Terra Laboris,','sorgeva un regno di incomparabile bellezza.','','Protetto dal potere del Cristallo Hydralis,','Casertan prosperava sotto la guida','dei grandi sovrani Borbon.','','I suoi palazzi erano magnifici.','Le sue fontane erano maestose.','Le sue strade...','','...Beh, le sue strade non sono mai state','particolarmente belle.','','Ma questo non è importante.','','Oggi, un\'antica oscurità minaccia il regno.','Il Cristallo si è spento. La Reggia è caduta.','Il debito pubblico ha raggiunto','livelli inimmaginabili.','','Mancano poche ore al Natale.','','E soltanto un eroe potrà riportare','la speranza tra queste terre.'];
class Prologue{ constructor(){ this.t=0; } enter(){ FC.Audio.play('title'); }
  update(){ this.t++; if(In.hit('a')||In.hit('b')||In.hit('menu')||this.t>PRO.length*36+340){ FC.replace(new Title()); } }
  draw(c){ drawTitleBG(c,this.t,['#404060','#606080','#9090b0']); c.fillStyle='rgba(0,0,0,.55)'; c.fillRect(-FC.LX,-FC.LY,FC.W,FC.H);
    const y0=H+10-this.t*.42; PRO.forEach((l,i)=>{ const y=y0+i*12; if(y>-10&&y<H) Font.drawC(c,l,128,Math.round(y),'w'); });
    { const sk=FC.keyName('a')+': salta'; Font.draw(c,sk,W-8-Font.width(sk),H-12,'g'); } } }
// ---------- TITOLO ----------
class Title{ constructor(){ this.t=0; this.i=0; this.opts=['Inizia l\'avventura','Crediti']; }
  enter(){ if(FC.Audio.current()!=='title') FC.Audio.play('title'); }
  update(){ this.t++; if(this.t<40){ if(this.t>8&&(In.hit('a')||In.hit('b'))) this.t=40; return; }
    if(In.nav('down')||In.nav('up')){ this.i=1-this.i; FC.Audio.sfx('move'); }
    if(In.hit('a')){ FC.Audio.sfx('ok'); if(this.i===0) FC.replace(new Identity()); else FC.replace(new Credits(false)); } }
  draw(c){ drawTitleBG(c,this.t); drawSnow(c);
    const a=Math.min(1,this.t/40); c.globalAlpha=a;
    const logo=FC.RM&&FC.RM.ready&&FC.RM.ui('logo');
    if(logo){ c.drawImage(logo,28,4); Font.drawC(c,'THE AGE OF DISSESTUS',128,90,'y'); Font.drawC(c,'Christmas Edition',128,100,'c'); }
    else { bigText(c,'FINAL CASERTA',128,22,2,['#ffffff','#a8d8ff','#4878e0']);
    Font.drawC(c,'THE AGE OF DISSESTUS',128,48,'y');
    Font.drawC(c,'Christmas Edition',128,58,'c'); }
    c.globalAlpha=1;
    if(this.t>=40){ if(FC.RM&&FC.RM.ready) FC.drawWin(c,58,176,140,32); this.opts.forEach((o,i)=>Font.draw(c,o,84,182+i*12,'w')); FC.drawHand(c,68,182+this.i*12); }
    { const tg='Eleven heroes. Eleven treasures. No parking.'; Font.drawC(c,tg,128,H-12,'g'); } } }
FC.Title=Title;
// ---------- CREDITI ----------
const CRED=['FINAL CASERTA','The Age of Dissestus','','Un regalo di Natale di Luca','per i suoi amici','','Storia, satira e caffè: Luca (Lukhà)','Codice, musica e integrazione grafica: Claude','Grafica Pixel Remaster: commissionata da Luca','Tile: OpenRTP di finalbossblues (CC0)','Personaggi: Memoria di SeraphCircle','Effetti: SC Pixel Animation di SeraphCircle','Font: Final Fantasy IV SNES (wfonts)','Boss originali: SpriteCook','Ispirato ai Final Fantasy dell\'era 16 bit','','Con la partecipazione straordinaria di','Giuvann \'O Parcheggiator','e di undici eroi:','Alessandro, Andrii, Emanuele, Giovanni,','Giuseppe, Ivan, Matteo, Mauroloner,','Pasquale, Raffaele, Raff','','Nessun parcheggio è stato trovato','durante lo sviluppo di questo gioco.','','Tutti i personaggi sono parodie affettuose.','Caserta, in provincia di Caserta.','','Buon Natale!'];
class Credits{ constructor(end,after){ this.t=0; this.end=end; this.after=after; } enter(){ FC.Audio.play(this.end?'xmas':'title'); }
  update(){ this.t++; if((this.t>60&&(In.hit('a')||In.hit('b')))||this.t>CRED.length*30+300){ if(this.after) this.after(); else FC.replace(new Title()); } }
  draw(c){ drawTitleBG(c,this.t); drawSnow(c); c.fillStyle='rgba(0,0,20,.5)'; c.fillRect(-FC.LX,-FC.LY,FC.W,FC.H);
    const y0=H-this.t*.45; CRED.forEach((l,i)=>{ const y=y0+i*13; if(y>-10&&y<H) Font.drawC(c,l,128,Math.round(y),i===0?'y':l.startsWith('e ')||l.startsWith('Alessandro')||l.startsWith('Giuseppe')||l.startsWith('Pasquale')?'c':'w'); }); } }
FC.Credits=Credits;

// ---------- IDENTITÀ ----------
class Identity{ constructor(){ this.t=0; this.i=0; this.roster=null; this.err=null; this.load(); }
  async load(){ this.err=null; this.roster=null; try{ const r=await FC.API.roster(); const map={}; r.forEach(x=>map[x.id]=x); this.roster=map; }catch(e){ this.err=FC.errMsg(e); } }
  update(){ this.t++;
    if(this.err){ if(In.hit('a')) this.load(); if(In.hit('b')) FC.replace(new Title()); return; }
    if(!this.roster) return; const n=D.PLAYERS.length;
    if(In.nav('down')){ this.i=(this.i+1)%n; FC.Audio.sfx('move'); } if(In.nav('up')){ this.i=(this.i+n-1)%n; FC.Audio.sfx('move'); }
    if(In.nav('right')&&this.i<6){ this.i=Math.min(n-1,this.i+6); FC.Audio.sfx('move'); } if(In.nav('left')&&this.i>=6){ this.i-=6; FC.Audio.sfx('move'); }
    if(In.hit('b')){ FC.Audio.sfx('back'); FC.replace(new Title()); return; }
    if(In.hit('a')){ FC.Audio.sfx('ok'); const p=D.PLAYERS[this.i]; FC.replace(new Pin(p,this.roster[p.id])); } }
  draw(c){ drawTitleBG(c,this.t); drawSnow(c); FC.drawWin(c,8,8,240,30); Font.draw(c,'Chi sei, viandante?',16,14,'y'); Font.draw(c,'Scegli chi sei: ti servirà un PIN personale.',16,24,'w');
    if(this.err){ FC.drawWin(c,16,80,224,56); Font.wrap(this.err,200).forEach((l,i)=>Font.draw(c,l,24,88+i*11,'r')); Font.draw(c,FC.keyName('a')+': riprova   '+FC.keyName('b')+': indietro',24,120,'g'); return; }
    if(!this.roster){ FC.drawWin(c,60,90,136,24); Font.draw(c,'Consulto gli oracoli...',70,97,'w'); return; }
    FC.drawWin(c,8,44,240,96);
    D.PLAYERS.forEach((p,i)=>{ const col=i<6?0:1, row=i%6; const x=24+col*116, y=52+row*13; const r=this.roster[p.id]||{};
      Font.draw(c,p.name,x,y,r.redeemed?'g':'w'); if(r.redeemed) Font.draw(c,'★',x+Font.width(p.name)+4,y,'y'); else if(r.has_save) Font.draw(c,'♪',x+Font.width(p.name)+4,y,'c'); });
    const sel=this.i; FC.drawHand(c,10+(sel<6?0:116),52+(sel%6)*13);
    FC.drawWin(c,8,144,240,40); Font.draw(c,'★ = premio già riscattato',16,150,'y'); Font.draw(c,'♪ = partita salvata da continuare',16,161,'c'); Font.draw(c,'Non scegliere un amico: il PIN lo protegge.',16,172,'g'); } }
FC.Identity=Identity;

// ---------- PIN ----------
class Pin{ constructor(p,info){ this.p=p; this.info=info||{}; this.first=!this.info.has_pin; this.code=''; this.stage=this.first?'new':'enter'; this.firstCode=null; this.i=0; this.msg=null; this.busy=false; this.t=0;
    this.keys=['1','2','3','4','5','6','7','8','9','<','0','OK'];
    const saved=localStorage.getItem('fc_pin_'+p.id); if(saved&&!this.first){ this.code=saved; this.auto=true; }
    FC.onKeyChar=e=>{ if(this.busy) return; if(/^[0-9]$/.test(e.key)&&this.code.length<8){ this.code+=e.key; FC.Audio.sfx('tick'); } else if(e.key==='Enter'){ this.kbEnter=true; this.submit(); } };
  }
  exit(){ FC.onKeyChar=null; }
  enter(){ if(this.auto) setTimeout(()=>this.submit(),300); }
  update(){ this.t++; if(this.busy) return;
    if(In.nav('right')){ this.i=(this.i+1)%12; FC.Audio.sfx('move'); } if(In.nav('left')){ this.i=(this.i+11)%12; FC.Audio.sfx('move'); }
    if(In.nav('down')){ this.i=(this.i+3)%12; FC.Audio.sfx('move'); } if(In.nav('up')){ this.i=(this.i+9)%12; FC.Audio.sfx('move'); }
    if(In.hit('b')){ if(this.code.length) this.code=this.code.slice(0,-1); else { FC.replace(new Identity()); } return; }
    if(In.hit('a')&&!this.kbEnter){ const k=this.keys[this.i]; if(k==='<') this.code=this.code.slice(0,-1); else if(k==='OK') this.submit(); else if(this.code.length<8){ this.code+=k; } FC.Audio.sfx('tick'); }
    this.kbEnter=false;
  }
  async submit(){ if(this.code.length<4){ this.msg='Almeno 4 cifre.'; FC.Audio.sfx('buzz'); return; }
    if(this.stage==='new'){ this.firstCode=this.code; this.code=''; this.stage='confirm'; this.msg=null; return; }
    if(this.stage==='confirm'&&this.code!==this.firstCode){ this.msg='I due PIN non coincidono. Riprova.'; this.stage='new'; this.code=''; FC.Audio.sfx('buzz'); return; }
    this.busy=true; this.msg='Verifica in corso...';
    try{ const r=await FC.API.login(this.p.id,this.code);
      if(!r.ok){ this.busy=false; this.msg=FC.errMsg(r.error); this.code=''; localStorage.removeItem('fc_pin_'+this.p.id); FC.Audio.sfx('buzz'); return; }
      FC.Audio.sfx('ok'); try{ localStorage.setItem('fc_pin_'+this.p.id,this.code); }catch(e){}
      FC.session={id:this.p.id,pin:this.code,name:this.p.name,player:this.p};
      FC.replace(new AfterLogin(this.p,r));
    }catch(e){ this.busy=false; this.msg=FC.errMsg(e); this.code=''; FC.Audio.sfx('buzz'); }
  }
  draw(c){ drawTitleBG(c,this.t); FC.drawWin(c,8,8,240,48);
    Font.draw(c,this.p.name,16,14,'y');
    const t=this.stage==='new'?'Primo accesso: scegli un PIN (4-8 cifre).':this.stage==='confirm'?'Ripeti il PIN per conferma.':'Inserisci il tuo PIN.';
    Font.draw(c,t,16,26,'w'); Font.draw(c,this.stage==='enter'?(FC.touch?'Scegli le cifre con la croce e premi A.':'Puoi digitarlo anche da tastiera.'):'Ricordalo: ti servirà per continuare.',16,38,'g');
    FC.drawWin(c,64,62,128,22); Font.draw(c,this.code.replace(/./g,'*')+((this.t>>4)&1&&!this.busy?'_':''),78,68,'w');
    FC.drawWin(c,64,88,128,86); this.keys.forEach((k,i)=>{ const x=82+(i%3)*36, y=96+Math.floor(i/3)*19; Font.draw(c,k,x+6-Font.width(k)/2+4,y,k==='OK'?'y':'w'); });
    if(!this.busy) FC.drawHand(c,70+(this.i%3)*36,96+Math.floor(this.i/3)*19);
    if(this.msg){ FC.drawWin(c,8,180,240,22); Font.draw(c,this.msg,16,186,this.busy?'c':'r'); } }
}
// ---------- DOPO IL LOGIN ----------
class AfterLogin{ constructor(p,r){ this.p=p; this.r=r; this.t=0; this.i=0;
    // salvataggio: migrato e validato; se la copia su questo dispositivo è più recente (salvata offline) si usa quella
    if(!r.redeemed&&r.save&&r.save.cls){ let sv=FC.migrateSave(r.save);
      try{ const loc=FC.migrateSave(JSON.parse(localStorage.getItem('fc_save_'+p.id)||'null')); if(loc&&!loc.newer&&sv&&!sv.newer&&(loc.savedAt||0)>(sv.savedAt||0)+1000){ sv=loc; this.fromLocal=true; } }catch(e){}
      if(sv&&sv.newer){ this.newer=true; sv=null; }
      r.save=sv||{}; }
    if(r.redeemed){ this.opts=['Mostra la mia ricompensa','Crediti','Torna al titolo']; this.mode='redeemed'; }
    else if(r.save&&r.save.cls){ this.opts=['Continua la partita','Ricomincia da capo (cancella i dati)','Torna al titolo']; this.mode='save'; }
    else { this.opts=['Nuova avventura','Torna al titolo']; this.mode='new'; }
    // salvataggio di una versione più nuova del gioco: non si carica né si sovrascrive
    if(this.newer){ this.opts=['Torna al titolo']; this.mode='save'; FC.notify('Questo salvataggio viene da una versione più nuova: ricarica la pagina.',300); } }
  update(){ this.t++; if(this.busy) return; const n=this.opts.length;
    if(In.nav('down')){ this.i=(this.i+1)%n; FC.Audio.sfx('move'); } if(In.nav('up')){ this.i=(this.i+n-1)%n; FC.Audio.sfx('move'); }
    if(In.hit('a')){ FC.Audio.sfx('ok'); this.choose(this.opts[this.i]); } }
  async choose(o){
    if(o==='Torna al titolo'){ FC.replace(new Title()); return; }
    if(o==='Crediti'){ FC.replace(new Credits(true)); return; }
    if(o==='Mostra la mia ricompensa'){ this.busy=true; try{ const r=await FC.API.reward(FC.session.id,FC.session.pin); this.busy=false; if(r.ok) FC.showReward(r,true); else FC.notify(FC.errMsg(r.error)); }catch(e){ this.busy=false; FC.notify(FC.errMsg(e)); } return; }
    if(o==='Continua la partita'){ FC.loadSnapshot(this.r.save); await FC.startField(FC.G.map,FC.G.x,FC.G.y,FC.G.dir); if(this.fromLocal){ FC.notify('Ripresa la partita salvata su questo dispositivo'); FC.saveGame(true); } return; }
    if(o.startsWith('Ricomincia')){ this.busy=true; const r=await FC.choose(['Sì, cancella tutto','No'],{x:100,y:150,cancel:true}); if(r===0){ try{ await FC.API.reset(FC.session.id,FC.session.pin); localStorage.removeItem('fc_save_'+FC.session.id); }catch(e){} this.busy=false; FC.replace(new GayName(this.p)); } else this.busy=false; return; }
    if(o==='Nuova avventura'){ FC.replace(new GayName(this.p)); }
  }
  draw(c){ drawTitleBG(c,this.t); drawSnow(c);
    // finestre larghe quanto il testo più lungo, centrate (max 248 px)
    const l1='Bentornato, '+this.p.name+'!', l2=this.mode==='redeemed'?'Hai già salvato Casertan. Il tuo tesoro ti aspetta.':this.mode==='save'?'Hai un\'avventura in corso.':'Casertan ha bisogno di te.';
    const tw=Math.min(248,Math.max(208,Font.width(l1)+20,Font.width(l2)+20)), tx=128-(tw>>1);
    FC.drawWin(c,tx,40,tw,34); Font.draw(c,l1,tx+10,46,'y',true,tw-16); Font.draw(c,l2,tx+10,58,'w',true,tw-16);
    const ow=Math.min(248,Math.max(176,...this.opts.map(o=>Font.width(o)+30))), ox=128-(ow>>1), h=this.opts.length*12+12;
    FC.drawWin(c,ox,96,ow,h); this.opts.forEach((o,i)=>Font.draw(c,o,ox+20,102+i*12,'w',true,ow-26)); FC.drawHand(c,ox+4,102+this.i*12); } }

// ---------- NOME LEGGENDARIO ----------
class GayName{ constructor(p){ this.p=p; this.t=0; this.started=false; } enter(){ FC.Audio.play('title'); }
  update(){ this.t++; if(!this.started&&this.t>20){ this.started=true; this.run(); } }
  async run(){ const p=this.p;
    await FC.luca('Le antiche scritture narrano di un eroe chiamato {y}'+p.gay+'{w}, '+p.why+'.');
    await FC.luca('Accetterai il tuo nome leggendario e il potere che esso comporta?');
    const r=await FC.choose(['Accetto il mio glorioso destino','Preferisco rimanere '+p.name],{x:40,y:120,w:176,cancel:false,style:'purple'});
    if(r===0){ this.rainbow=1; FC.Audio.sfx('level'); await FC.wait(70); await FC.luca('{p}Benedetto dall\'Arcobaleno!{w} +10% a tutte le statistiche, aura favolosa e la parola "Gay" nella tua classe. Ottima scelta, '+p.gay+'.'); }
    else { await FC.luca(FC.pick(D.REFUSE)); }
    FC.replace(new ClassSel(p,r===0)); }
  draw(c){ drawTitleBG(c,this.t); drawSnow(c); bigText(c,this.rainbow?this.p.gay:this.p.name,128,34,2,this.rainbow?['#ff4040','#ffb020','#ffff40','#40e040','#40a0ff','#c040ff']:['#ffffff','#a0a0c0']);
    if(this.rainbow){ this.rainbow++; for(let i=0;i<6;i++){ c.fillStyle=['#ff4040','#ffb020','#ffff40','#40e040','#40a0ff','#c040ff'][i]; c.fillRect(0,64+i*3,W*(Math.min(1,this.rainbow/40)),3); } } } }
// ---------- CLASSE ----------
class ClassSel{ constructor(p,gay){ this.p=p; this.gay=gay; this.i=0; this.t=0; }
  update(){ this.t++; const n=D.CLASS_ORDER.length;
    if(In.nav('down')||In.nav('right')){ this.i=(this.i+1)%n; FC.Audio.sfx('move'); } if(In.nav('up')||In.nav('left')){ this.i=(this.i+n-1)%n; FC.Audio.sfx('move'); }
    if(In.hit('a')){ FC.Audio.sfx('ok'); FC.replace(new Custom(this.p,this.gay,D.CLASS_ORDER[this.i])); } }
  draw(c){ drawTitleBG(c,this.t); FC.drawWin(c,0,0,W,22); Font.draw(c,'Scegli la tua classe',8,6,'y');
    FC.drawWin(c,0,24,116,96); D.CLASS_ORDER.forEach((k,i)=>Font.draw(c,D.CLASSES[k].name+(this.gay?' Gay':''),18,30+i*14,'w')); FC.drawHand(c,4,30+this.i*14);
    const k=D.CLASS_ORDER[this.i], cl=D.CLASSES[k]; const look={skin:1,hair:'corti',hairColor:'castano',beard:'nessuna',acc:'classe',outfit:0};
    FC.drawWin(c,116,24,140,96); const b=FC.Chars.battle(look,k); c.save(); c.scale(2,2); FC.drawBattlePose(c,b.strike,65,27); FC.drawBattlePose(c,b[['stand','cast'][(this.t>>6)%2]],97,27); c.restore();
    const s=cl.s; const rows=[['HP',s.hp,260],['MP',s.mp,80],['ATK',s.atk,26],['DIF',s.def,18],['MAG',s.mag,26],['VEL',s.spd,20]];
    FC.drawWin(c,0,122,W,102); rows.forEach(([n,v,mx],i)=>{ const y=128+i*11; const vv=this.gay?Math.round(v*1.1):v; Font.draw(c,n,8,y,'y'); Font.draw(c,String(vv),36,y,'w'); c.fillStyle='#101030'; c.fillRect(62,y+2,64,5); c.fillStyle=this.gay?['#ff5050','#ffa030','#ffe040','#50e050','#50a0ff','#c050ff'][i]:'#60a0f0'; c.fillRect(62,y+2,Math.round(64*Math.min(1,vv/mx)),5); });
    const dl=Font.wrap(cl.desc,116); const lh=dl.length>5?10:11; dl.slice(0,6).forEach((l,i)=>Font.draw(c,l,134,128+i*lh,'w'));
    const sk=cl.skills.map(x=>D.SKILLS[x].name).join(', '); Font.draw(c,'Abilità: '+sk,8,196,'c',true,240);
    Font.draw(c,'Suprema: '+D.SKILLS[cl.sup].name,8,207,'p',true,240); } }
// ---------- PERSONALIZZAZIONE ----------
const HAIRSTYLES=[['corti','Corti'],['spettinati','Spettinati'],['lunghi','Lunghi'],['cresta','Cresta'],['codino','Codino'],['ricci','Ricci'],['calvo','Calvo']];
const HAIRCOLS=[['nero','Neri'],['castano','Castani'],['biondo','Biondi'],['rosso','Rossi'],['grigio','Grigi'],['bianco','Bianchi'],['blu','Blu'],['rosa','Rosa'],['verde','Verdi']];
const BEARDS=[['nessuna','Nessuna'],['pizzetto','Pizzetto'],['barba','Barba'],['baffi','Baffi']];
const ACCS=[['classe','Copricapo di classe'],['nessuno','Nessuno'],['natale','Cappello di Natale'],['occhiali','Occhiali'],['fascia','Fascia'],['mago','Cappello da mago'],['coppola','Cappellino'],['corona','Corona di cartone']];
class Custom{ constructor(p,gay,cls){ this.p=p; this.gay=gay; this.cls=cls; this.t=0; this.i=0;
    this.look={skin:1,hair:'corti',hairColor:'castano',beard:'nessuna',acc:'classe',outfit:0};
    this.rows=[['Carnagione',()=>['Chiara','Rosata','Olivastra','Ambrata','Scura'][this.look.skin],d=>{ this.look.skin=(this.look.skin+d+5)%5; }],
      ['Capelli',()=>HAIRSTYLES.find(h=>h[0]===this.look.hair)[1],d=>{ this.showHead(); const i=HAIRSTYLES.findIndex(h=>h[0]===this.look.hair); this.look.hair=HAIRSTYLES[(i+d+HAIRSTYLES.length)%HAIRSTYLES.length][0]; }],
      ['Colore capelli',()=>HAIRCOLS.find(h=>h[0]===this.look.hairColor)[1],d=>{ this.showHead(); const i=HAIRCOLS.findIndex(h=>h[0]===this.look.hairColor); this.look.hairColor=HAIRCOLS[(i+d+HAIRCOLS.length)%HAIRCOLS.length][0]; }],
      ['Barba',()=>BEARDS.find(h=>h[0]===this.look.beard)[1],d=>{ this.showHead(); const i=BEARDS.findIndex(h=>h[0]===this.look.beard); this.look.beard=BEARDS[(i+d+BEARDS.length)%BEARDS.length][0]; }],
      ['Abito',()=>FC.Chars.OUTFITS[this.cls][this.look.outfit].name,d=>{ this.look.outfit=(this.look.outfit+d+4)%4; }],
      ['Accessorio',()=>ACCS.find(h=>h[0]===this.look.acc)[1],d=>{ const i=ACCS.findIndex(h=>h[0]===this.look.acc); this.look.acc=ACCS[(i+d+ACCS.length)%ACCS.length][0]; }],
      ['Casuale!',()=>'',()=>{ this.random(); }],['Conferma',()=>'',null]];
    if(FC.MEM&&FC.MEM.ready) this.memRows(); }
  // personalizzazione per gli sprite Memoria: aspetto, colore capelli, carnagione, abito
  memRows(){ const M=FC.MEM, H=M.HERO[this.cls]||[]; const L=this.look;
    Object.assign(L,{aspect:0,hairColor:'orig',skinTone:-1,outfit:0});
    const HC=[['orig','Originale']].concat(HAIRCOLS), SK=['Originale','Chiara','Rosata','Olivastra','Ambrata','Scura'];
    const hasHair=()=>{ const g=M.G[H[L.aspect|0]]; return g&&g.hair&&g.hair.length; };
    const cyc=(v,d,n)=>(v+d+n)%n;
    this.rows=[];
    if(H.length>1) this.rows.push(['Aspetto',()=>'Variante '+((L.aspect|0)+1)+' di '+H.length,d=>{ L.aspect=cyc(L.aspect|0,d,H.length); if(!hasHair()) L.hairColor='orig'; }]);
    this.rows.push(['Colore capelli',()=>hasHair()?HC.find(h=>h[0]===L.hairColor)[1]:'Coperti (copricapo)',d=>{ if(!hasHair()){ FC.Audio.sfx('buzz'); return; } const i=HC.findIndex(h=>h[0]===L.hairColor); L.hairColor=HC[cyc(i,d,HC.length)][0]; }]);
    this.rows.push(['Carnagione',()=>SK[L.skinTone+1],d=>{ L.skinTone=cyc(L.skinTone+1,d,SK.length)-1; }]);
    this.rows.push(['Abito',()=>M.OUTFIT_NAMES[L.outfit|0],d=>{ L.outfit=cyc(L.outfit|0,d,M.OUTFIT_NAMES.length); }]);
    this.rows.push(['Casuale!',()=>'',()=>{ this.random(); }],['Conferma',()=>'',null]);
    this.mem=true; }
  showHead(){ if(this.mem) return; if(this.look.acc==='classe'){ this.look.acc='nessuno'; FC.notify('Copricapo tolto: ora si vedono capelli e barba',120); } }
  random(){ if(this.mem){ const M=FC.MEM, H=M.HERO[this.cls]||[], L=this.look; L.aspect=FC.rnd(0,H.length-1); const g=M.G[H[L.aspect]]; L.hairColor=g&&g.hair&&g.hair.length&&Math.random()<.7?FC.pick(HAIRCOLS)[0]:'orig'; L.skinTone=FC.rnd(-1,4); L.outfit=FC.rnd(0,3); return; }
    this.look.skin=FC.rnd(0,4); this.look.hair=FC.pick(HAIRSTYLES)[0]; this.look.hairColor=FC.pick(HAIRCOLS)[0]; this.look.beard=FC.pick(BEARDS)[0]; this.look.outfit=FC.rnd(0,3); this.look.acc=FC.pick(ACCS)[0]; }
  update(){ this.t++; const n=this.rows.length;
    if(In.nav('down')){ this.i=(this.i+1)%n; FC.Audio.sfx('move'); } if(In.nav('up')){ this.i=(this.i+n-1)%n; FC.Audio.sfx('move'); }
    const r=this.rows[this.i];
    if(r[2]&&(In.nav('right')||In.nav('left'))){ r[2](In.nav('left')||In.held.left?-1:1); FC.Audio.sfx('tick'); }
    if(In.hit('b')){ FC.Audio.sfx('back'); FC.replace(new ClassSel(this.p,this.gay)); return; }
    if(In.hit('a')){ if(r[0]==='Conferma') this.done(); else if(r[0]==='Casuale!'){ this.random(); FC.Audio.sfx('ok'); } else { r[2](1); FC.Audio.sfx('tick'); } } }
  async done(){ FC.Audio.sfx('ok'); const p=this.p;
    FC.newGame({id:p.id,gay:this.gay,gayName:p.gay,realName:p.name,cls:this.cls,look:Object.assign({},this.look)});
    try{ await FC.API.start(FC.session.id,FC.session.pin); }catch(e){}
    await FC.saveGame(true);
    await FC.startField('casa',4,4,'down'); }
  draw(c){ drawTitleBG(c,this.t); FC.drawWin(c,0,0,W,22); Font.draw(c,'Personalizza il tuo eroe - '+D.CLASSES[this.cls].name+(this.gay?' Gay':''),8,6,'y');
    FC.drawWin(c,0,24,120,124); const fr=FC.Chars.field(this.look,this.cls); const dirs=['down','left','up','right']; const dd=dirs[(this.t>>6)%4]; const k=(this.t>>3)%4;
    const f0=fr[dd][k%fr[dd].length];
    if(this.mem){ c.save(); c.imageSmoothingEnabled=false; c.drawImage(f0,8,2,32,46,4,34,64,92); c.restore();
      const b=FC.Chars.battle(this.look,this.cls); FC.drawBattlePose(c,b[['stand','stand','strike','cast'][(this.t>>5)%4]],78,92); }
    else { const big=FC.Chars.OX?1:0;
    c.save(); c.imageSmoothingEnabled=false; c.drawImage(f0,big?6:12,big?26:36,f0.width*2,f0.height*2); c.restore();
    const sy=big?38:48; c.drawImage(fr.down[0],big?56:52,sy); c.drawImage(fr.left[(this.t>>4)%3],big?76:72,sy); c.drawImage(fr.up[0],big?96:92,sy);
    const b=FC.Chars.battle(this.look,this.cls); FC.drawBattlePose(c,b[['stand','stand','strike','cast'][(this.t>>5)%4]],62,104); }
    FC.drawWin(c,120,24,136,124); this.rows.forEach((r,i)=>{ const y=30+i*14; Font.draw(c,r[0],134,y,r[0]==='Conferma'?'y':r[0]==='Casuale!'?'c':'g'); });
    const cur=this.rows[this.i]; const vv=cur[1](); FC.drawWin(c,0,150,W,74); if(vv) { Font.draw(c,cur[0]+':',8,158,'y'); Font.draw(c,'< '+vv+' >',8+Font.width(cur[0]+': '),158,'w'); }
    FC.drawHand(c,122,30+this.i*14);
    Font.draw(c,FC.touch?'Croce sinistra/destra per cambiare.':'Frecce sinistra/destra per cambiare.',8,172,'g'); Font.draw(c,this.mem?'Le scelte sono solo estetiche.':'Gli accessori sono solo stile.',8,182,'g');
    Font.draw(c,(this.gay?this.p.gay:this.p.name)+', '+D.CLASSES[this.cls].name+(this.gay?' Gay':''),8,200,this.gay?'p':'y'); } }

// avvio mappa
FC.startField=async(map,x,y,dir)=>{
  await FC.fade(1,16); const f=new FC.Field(); FC.field=f; FC.replace(f); f.busy=true; await f.load(map,x,y,dir); await FC.fade(0,16); f.busy=false; await f.runEnter();
};
FC.Boot=Boot; FC.Custom=Custom; FC.ClassSel=ClassSel;
[Boot,Prologue,Title,Credits,Identity,Pin,AfterLogin,GayName,ClassSel,Custom].forEach(K=>K.prototype.legacy=true);
})();
