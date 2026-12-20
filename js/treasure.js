// Final Caserta - Tesoro dei Borbon, riscatto e premio
(function(){
const FC=window.FC, D=FC.D, W=256, H=224;
const Font=FC.Font, In=FC.Input;
// posizioni forzieri: 4,4,3
const POS=[[3,4],[6,4],[9,4],[12,4],[3,6],[6,6],[9,6],[12,6],[4,8],[8,8],[11,8]];
const Treasure={
  status:[],
  async refresh(f){ try{ this.status=await FC.API.chests(); }catch(e){ this.status=[]; FC.notify('Impossibile leggere i forzieri: '+FC.errMsg(e)); } this.place(f); },
  place(f){ f.npcs=f.npcs.filter(n=>!n.chest);
    POS.forEach(([x,y],i)=>{ const st=this.status.find(s=>s.chest_no===i+1)||{chest_no:i+1};
      f.addNPC({id:'chest'+(i+1),chest:i+1,x,y,fixed:true,st,draw:(c,px,py,fl)=>{ const img=FC.Tiles.prop(st.claimed?'chestOpen':'chestGold',fl.t>>4); c.drawImage(img,Math.round(px),Math.round(py)); const n=String(i+1); Font.draw(c,n,Math.round(px+8-Font.width(n)/2),Math.round(py-9),st.claimed?'g':'y'); },
        talk:async(fl,n)=>this.open(fl,n)}); }); },
  async enter(f){
    f.busy=true;
    await this.refresh(f);
    if(!FC.G.flags.treasureTalk){ FC.G.flags.treasureTalk=true;
      await FC.luca('Congratulazioni, '+FC.G.name+'. Hai affrontato mostri, maledizioni, problemi amministrativi e il più grande dissesto della storia di Terra Laboris.');
      await FC.luca('Ora puoi scegliere la tua ricompensa. Davanti a te riposano le leggendarie Chiavi dei Mondi: ognuna apre un portale verso un universo parallelo.');
      await FC.luca('Scegli saggiamente. Una volta aperto un forziere, il destino non potrà essere modificato.'); }
    f.busy=false;
  },
  async open(f,n){
    const i=n.chest; const st=n.st||{};
    if(st.claimed){ await FC.say(null,'Questa Chiave dei Mondi è già stata reclamata da {y}'+(st.claimed_by_name||'un altro eroe')+'{w}.'); return; }
    const r=await FC.ask(null,'Aprire il forziere {y}n. '+i+'{w}? La scelta è definitiva.',['Apri il forziere','Non ancora']);
    if(r!==0) return;
    FC.notify('Apertura in corso...',90);
    let res;
    try{ res=await FC.API.claim(FC.session.id,FC.session.pin,i); }catch(e){ await FC.say(null,'La connessione col regno si è interrotta ('+FC.errMsg(e)+'). Nessun forziere è stato aperto: riprova, è sicuro.'); return; }
    if(res.ok){ FC.Audio.sfx('chest'); n.st={claimed:true,claimed_by_name:FC.G.realName}; await this.reward(res); return; }
    const e=res.error;
    if(e==='FC_TAKEN'){ await FC.say(null,'Mentre allungavi la mano, un altro eroe ha aperto questo forziere! Aggiorno la sala: scegline un altro.'); await this.refresh(f); return; }
    if(e==='FC_NOT_READY'){ await FC.luca('Ehm. Questo forziere è ancora vuoto: Luca non ha ancora caricato le Chiavi dei Mondi. Il tuo progresso è salvato: torna più tardi e riprova, non dovrai rigiocare.'); return; }
    if(e==='FC_NOT_FINISHED'){ try{ const b=await FC.API.boss(FC.session.id,FC.session.pin); if(b.ok){ FC.G.flags.bossServer=true; return this.open(f,n); } if(b.error==='FC_TOO_FAST'){ await FC.luca('Il server ha registrato la fine della partita troppo in fretta (meno di 8 minuti dall\'inizio). Speedrunner o furbetto? Aspetta qualche minuto e riprova.'); return; } }catch(x){} await FC.say(null,'Il server non risulta che tu abbia sconfitto Dissestus. Riprova tra poco.'); return; }
    await FC.say(null,'Errore: '+FC.errMsg(e));
  },
  async reward(res){
    await FC.fade(1,30,'#fff'); FC.showReward(res,false); await FC.fade(0,30,'#fff');
  }
};
FC.Treasure=Treasure;

// ---------- schermata premio ----------
// copertine dei giochi in palio (nessun codice qui: titolo e chiave arrivano dal server solo dopo il riscatto)
const COVERS={'Life is Strange: Double Exposure':'life-is-strange-double-exposure','Legacy of Kain: Defiance':'legacy-of-kain-defiance','Neon White':'neon-white',
 'Teenage Mutant Ninja Turtles: Splintered Fate':'tmnt-splintered-fate','RoboCop: Rogue City':'robocop-rogue-city','Lil Gator Game':'lil-gator-game',
 'The Spirit and the Mouse':'the-spirit-and-the-mouse','Metal Slug Tactics':'metal-slug-tactics','Stray Gods: The Roleplaying Musical':'stray-gods',
 'Lost Ruins':'lost-ruins','Behind the Frame: The Finest Scenery':'behind-the-frame'};
FC.coverFor=t=>COVERS[t]?'assets/games/'+COVERS[t]+'.jpg':null;
class Reward{
  constructor(res,view){ this.res=res; this.view=view; this.t=0; this.i=0; this.opts=view?['Copia il codice','Torna al titolo']:['Copia il codice','Continua']; this.copied=false; }
  enter(){ FC.Audio.play('treasure'); }
  async copy(){ const k=this.res.steam_key||'';
    // sul telefono gli appunti funzionano solo con un tocco "vero": si apre un riquadro con il codice selezionabile
    if(!FC.touch){ try{ await navigator.clipboard.writeText(k); this.copied=true; FC.Audio.sfx('ok'); FC.notify('Codice copiato negli appunti!'); return; }catch(e){} }
    this.showBox(k); }
  showBox(k){ const box=document.getElementById('reward'); if(!box){ window.prompt('Copia il tuo codice Steam:',k); return; }
    FC.releaseAll&&FC.releaseAll(); this.boxOpen=true;
    box.querySelector('.title').textContent=(this.res.test?'[PROVA] ':'')+(this.res.game_title||'Il tuo codice Steam');
    const cov=box.querySelector('.cover'), src=FC.coverFor(this.res.game_title); if(cov){ if(src){ cov.src=src; cov.alt=this.res.game_title; cov.hidden=false; } else cov.hidden=true; }
    const st=box.querySelector('.steam'); if(st){ if(k&&/^[A-Z0-9]{5}(-[A-Z0-9]{5}){2,4}$/.test(k)){ st.href='https://store.steampowered.com/account/registerkey?key='+encodeURIComponent(k); st.hidden=false; } else st.hidden=true; }
    const inp=box.querySelector('.code'); inp.value=k; box.hidden=false;
    const close=()=>{ box.hidden=true; this.boxOpen=false; FC.releaseAll&&FC.releaseAll(); };
    box.querySelector('.close').onclick=close;
    box.querySelector('.copy').onclick=async()=>{ let ok=false;
      try{ await navigator.clipboard.writeText(k); ok=true; }catch(e){ try{ inp.focus(); inp.select(); inp.setSelectionRange(0,k.length); ok=document.execCommand('copy'); }catch(_){} }
      if(ok){ this.copied=true; FC.Audio.sfx('ok'); FC.notify('Codice copiato negli appunti!'); close(); }
      else box.querySelector('.hint').textContent='Copia automatica non riuscita: tieni premuto il codice e scegli Copia.'; };
    setTimeout(()=>{ try{ inp.focus({preventScroll:true}); inp.select(); }catch(_){} },50); }
  exit(){ const box=document.getElementById('reward'); if(box) box.hidden=true; }
  update(){ this.t++; if(!this.autoShown&&this.t>75){ this.autoShown=true; this.showBox(this.res.steam_key||''); } if(this.boxOpen) return; if(In.nav('down')||In.nav('up')){ this.i=1-this.i; FC.Audio.sfx('move'); }
    if(In.hit('a')){ FC.Audio.sfx('ok'); if(this.i===0) this.copy(); else this.next(); } }
  async next(){ if(this.view){ FC.replace(new FC.Title()); return; }
    await FC.fade(1,20); FC.pop(this); FC.replace(new Epilogue()); await FC.fade(0,20); }
  draw(c){ const rb=FC.RM&&FC.RM.ready&&FC.RM.bg('reward'); const wt=FC.Wide&&FC.Wide.title(); if(wt){ c.drawImage(wt,-FC.LX,-FC.LY); c.fillStyle='rgba(4,6,30,.5)'; c.fillRect(-FC.LX,-FC.LY,FC.W,FC.H); if(rb) FC.drawWin(c,-6,-6,268,236,'gold'); } if(rb) c.drawImage(rb,0,0); else { const g=c.createLinearGradient(0,0,0,H); g.addColorStop(0,'#100828'); g.addColorStop(1,'#302060'); c.fillStyle=g; c.fillRect(-FC.LX,-FC.LY,FC.W,FC.H); }
    for(let i=0;i<40;i++){ const x=(i*53+this.t*(.2+(i%3)*.1))%W, y=(i*37)%H; c.fillStyle=['#ffe060','#80c0ff','#ffffff','#ff80c0'][i%4]; c.fillRect(x|0,y,1,1); }
    FC.bigText(c,'CHIAVE DEI MONDI!',128,8,1,['#fff8c0','#f0c040','#b07010']);
    Font.drawC(c,'HAI OTTENUTO UNA CHIAVE DEI MONDI!',128,26,'y');
    Font.drawC(c,'Tesoro leggendario dei Borbon - Forziere n. '+this.res.chest_no,128,38,'c');
    const img=FC.Tiles.prop('chestOpen'); c.save(); c.imageSmoothingEnabled=false; c.drawImage(img,128-img.width,82-img.height*2,img.width*2,img.height*2); c.restore();
    const kx=128+Math.sin(this.t/12)*0; c.fillStyle='#a0e0ff'; c.globalAlpha=.3+.2*Math.sin(this.t/10); c.beginPath(); c.arc(kx,58,14,0,7); c.fill(); c.globalAlpha=1;
    FC.drawWin(c,16,84,224,66,'gold');
    const gt=this.res.game_title||'Gioco misterioso'; Font.drawC(c,gt,128,90,'w');
    const code=this.res.steam_key||'XXXXX-XXXXX-XXXXX'; c.fillStyle='#20180880'; c.fillRect(28,102,200,16); Font.drawC(c,code,128,105,'y');
    const l1='Su Steam: Aggiungi un gioco >'; const l2='Attiva un prodotto su Steam'; Font.drawC(c,l1,128,122,'w'); Font.drawC(c,l2,128,133,'w');
    FC.drawWin(c,16,152,224,36); Font.wrap(this.res.test?'Account di prova: nessuna chiave è stata usata. Puoi rigiocare quando vuoi.':'Buon Natale da Luca! Col tuo PIN puoi rivedere il codice.',206).forEach((l,i)=>Font.draw(c,l,24,158+i*11,'w'));
    this.opts.forEach((o,i)=>Font.draw(c,o,96,192+i*12,'w')); FC.drawHand(c,82,192+this.i*12);
  }
}
FC.showReward=(res,view)=>{ FC.replace(new Reward(res,view)); };

// ---------- epilogo ----------
const EPI=['Casertan fu finalmente liberata dalla maledizione.','Il Cristallo tornò a splendere','e il regno ritrovò la speranza.','','Quanto al disavanzo finanziario...','se ne parlerà l\'anno prossimo.'];
class Epilogue{ constructor(){ this.t=0; } enter(){ FC.Audio.play('xmas'); }
  update(){ this.t++; if(this.t>EPI.length*60+180 && (In.hit('a')||In.hit('b'))) FC.replace(new FC.Credits(true,()=>FC.replace(new AfterEnd()))); }
  draw(c){ const ep=FC.F16&&FC.F16.bg.epilogue;
    if(ep){ c.drawImage(ep,-FC.LX,-FC.LY); const k=Math.min(1,this.t/60); c.fillStyle=`rgba(4,8,30,${.55*k})`; c.fillRect(-FC.LX,24,FC.W,EPI.length*12+16); if(this.t>EPI.length*60+60){ c.fillRect(-FC.LX,106,FC.W,18); c.fillRect(-FC.LX,206,FC.W,18); } }
    else { const g=c.createLinearGradient(0,0,0,H); g.addColorStop(0,'#081838'); g.addColorStop(1,'#284880'); c.fillStyle=g; c.fillRect(-FC.LX,-FC.LY,FC.W,FC.H);
    const tree=FC.Tiles.prop('bigTreeOn',this.t>>4); c.drawImage(tree,96,118); for(let i=0;i<4;i++){ const lm=FC.Tiles.prop('luminarie',this.t>>4); c.drawImage(lm,i*64,10); } }
    EPI.forEach((l,i)=>{ if(this.t>i*60){ c.globalAlpha=Math.min(1,(this.t-i*60)/40); Font.drawC(c,l,128,32+i*12,'w'); c.globalAlpha=1; } });
    if(this.t>EPI.length*60+60){ const s='Buon Natale, '+FC.G.name+'.'; Font.drawC(c,s,128,112,'y'); Font.drawC(c,'Un gioco di Luca.',128,212,'p'); } } }
class AfterEnd{ constructor(){ this.t=0; this.i=0; }
  update(){ this.t++; if(In.nav('down')||In.nav('up')){ this.i=1-this.i; FC.Audio.sfx('move'); }
    if(In.hit('a')){ FC.Audio.sfx('ok'); if(this.i===0){ FC.API.reward(FC.session.id,FC.session.pin).then(r=>{ if(r.ok) FC.showReward(r,true); }).catch(e=>FC.notify(FC.errMsg(e))); } else FC.replace(new FC.Title()); } }
  draw(c){ c.fillStyle='#101030'; c.fillRect(-FC.LX,-FC.LY,FC.W,FC.H); FC.drawMoon(c,124,60); Font.drawC(c,'FINE',128,80,'y');
    ['Mostra la mia ricompensa','Torna al titolo'].forEach((o,i)=>Font.draw(c,o,80,130+i*14,'w')); FC.drawHand(c,66,130+this.i*14); } }
[Reward,Epilogue,AfterEnd].forEach(K=>K.prototype.legacy=true);
FC.Epilogue=Epilogue; // per le prove
})();
