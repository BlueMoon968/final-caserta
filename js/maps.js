// Final Caserta - mappe, NPC ed eventi della storia
(function(){
const FC=window.FC, D=FC.D;
const G=()=>FC.G; const F=()=>FC.G.flags;
const say=FC.say, luca=t=>FC.luca(t);
// regia: cartelli, bande, fumetti, narratore, battute dell'eroe
const hero=t=>FC.say(G().name,t), narr=t=>FC.narrate(t), emote=(w,k,n)=>FC.emote(w,k,n), cine=on=>FC.cine(on);
const L=(t,s)=>({t,s:!!s});
// legenda comune
FC.LEGEND={
 '.':L('cobble'),',':L('grass'),'"':L('grass2'),'=':L('asphalt'),'-':L('park'),'^':L('parkT'),':':L('cross'),'_':L('walk'),';':L('curb'),'d':L('dirt'),
 'Y':L('wallY',1),'y':L('winY',1),'P':L('wallP',1),'p':L('winP',1),'Q':L('wallW',1),'q':L('winW',1),'b':L('winbY',1),'B':L('winbP',1),
 '+':L('wallYbase',1),'*':L('wallPbase',1),'!':L('wallWbase',1),'D':L('doorY'),'E':L('doorP'),'F':L('doorW',1),'S':L('shopY',1),'s':L('shopP',1),
 'R':L('roof',1),'r':L('roofE',1),'G':L('roofG',1),'H':L('hedge',1),'f':{t:'fence',s:1,under:'grass'},'~':L('water',1),
 'K':L('regWall',1),'k':L('regWin',1),'C':L('regCol',1),'T':L('regTop',1),'X':L('regBase',1),'g':L('regGate',1),'A':L('regArchL',1),'Z':L('regArchR',1),
 'w':L('wood'),'i':L('inWall',1),'I':L('inWallTop',1),'h':L('shelf',1),'c':{t:'counter',s:1,counter:1},'1':L('bedT',1),'2':L('bedB',1),
 'm':L('marble'),'M':L('marbleR'),'u':L('carpet'),'v':L('carpetL'),'x':L('carpetR'),'o':L('goldWall',1),'O':L('goldWallTop',1),'n':L('goldWallB',1),
 'z':{t:'pillar',under:'marble',s:1},'t':L('stairs'),'l':{t:'balust',under:'marble',s:1},'#':L('darkWall',1),'j':L('regFloorD'),'%':L('stone'),'&':L('fountainW',1),'@':L('void',1),
 '9':L('snowgrass'),'0':L('stairsG'),
};
// ---------- utilità ----------
function grid(w,h,ch){ const g=[]; for(let y=0;y<h;y++) g.push(Array(w).fill(ch)); return g; }
function rect(g,ch,x,y,w,h){ for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) if(g[j]&&i>=0&&i<g[0].length) g[j][i]=ch; }
function put(g,x,y,s){ for(let i=0;i<s.length;i++) if(g[y]) g[y][x+i]=s[i]; }
function rows(g){ return g.map(r=>r.join('')); }
function bld(g,x,y,w,kind,doorX){ // edificio: 2 righe tetto, 2 righe muro, 1 base
  const wall={Y:'Y',P:'P',Q:'Q'}[kind], win={Y:'y',P:'p',Q:'q'}[kind], base={Y:'+',P:'*',Q:'!'}[kind], bal={Y:'b',P:'B',Q:'q'}[kind];
  rect(g,'R',x,y,w,1); rect(g,'r',x,y+1,w,1);
  for(let i=0;i<w;i++){ g[y+2][x+i]=i%2?bal:wall; g[y+3][x+i]=i%2?win:wall; g[y+4][x+i]=base; }
  if(doorX!=null){ g[y+4][doorX]={Y:'D',P:'E',Q:'F'}[kind]; g[y+3][doorX]=wall; }
}
const NPCLOOK=(o)=>Object.assign({skin:FC.rnd(0,3),hair:'corti',hairColor:'castano',beard:'nessuna',acc:'nessuno'},o);
function civ(a,A,c,p){ return {a,A,c,v:a,V:A,b:'#402820',p:p||'#384060',P:'#242c44',f:'#302020'}; }
const C_REDS=civ('#c05050','#883030','#e8a0a0'), C_BLUE=civ('#4868c0','#2c4488','#a0b8f0'), C_GREEN=civ('#509048','#306028','#a0d090','#504030'), C_BROWN=civ('#8c6038','#5c3c20','#c09060','#403028'),
 C_GREY=civ('#787880','#505058','#b0b0b8','#303038'), C_PURP=civ('#8050a0','#583070','#c0a0e0'), C_DRESS={a:'#c84878',A:'#903058',c:'#f0a0c0',v:'#c84878',V:'#903058',b:'#f0d050',p:'#c84878',P:'#903058',f:'#402020'},
 C_OLD={a:'#504840',A:'#302820',c:'#a09080',v:'#504840',V:'#302820',b:'#202020',p:'#403830',P:'#282018',f:'#202020'}, C_WORK={a:'#f08020',A:'#b05810',c:'#f8f040',v:'#f08020',V:'#b05810',b:'#303030',p:'#3050a0',P:'#203070',f:'#403020'},
 C_VIG={a:'#f0f0f0',A:'#b0b0b8',c:'#303040',v:'#303040',V:'#202028',b:'#f0f0f0',p:'#303040',P:'#202028',f:'#101010'};
async function talkList(lines){ for(const l of lines){ if(Array.isArray(l)) await say(l[0],l[1],l[2]); else await say(null,l); } }
function gain(id,n=1,silent){ if(D.EQUIP[id]){ if(!G().owned.includes(id)) G().owned.push(id); } else FC.addItem(id,n); FC.Audio.sfx('item'); if(!silent) return say(null,'Hai ottenuto: {y}'+FC.itemName(id)+(n>1?' x'+n:'')+'{w}!'); }
FC.gain=gain;
async function shop(title,list){
  while(true){
    const opts=list.map(id=>{ const it=D.ITEMS[id]||D.EQUIP[id]; const own=D.EQUIP[id]&&G().owned.includes(id); return {label:it.name+'  {y}'+(own?'---':it.price+' G'),disabled:own||it.price>G().gil}; });
    opts.push('Esci');
    const r=await FC.choose(opts,{x:24,y:20,w:208,title:title+'   Guil: '+G().gil});
    if(r<0||r===list.length) return;
    const id=list[r]; const it=D.ITEMS[id]||D.EQUIP[id];
    G().gil-=it.price; FC.Audio.sfx('coin');
    if(D.EQUIP[id]){ G().owned.push(id); const e=D.EQUIP[id]; if(e.slot==='w'&&(e.cls===G().cls||e.cls==='*')&&!G().equip.w){ G().equip.w=id; await say(null,'Hai comprato e equipaggiato {y}'+it.name+'{w}!'); } else await say(null,'Hai comprato {y}'+it.name+'{w}. Equipaggialo dal menu ('+FC.keyName('menu')+').'); }
    else FC.addItem(id);
  }
}
async function inn(){ FC.Audio.sfx('heal'); await FC.fade(1,20,'#fff'); FC.fullHeal(); await FC.wait(20); await FC.fade(0,20,'#fff'); }
async function savePoint(text){ await say(null,text||'Una luce azzurra avvolge il monumento. HP e MP ripristinati.'); await inn();
  const r=await FC.choose(['Salva la partita','No grazie'],{x:150,y:110}); if(r===0){ const f=FC.field; G().x=f.tx; G().y=f.ty; G().dir=f.dir; await FC.saveGame(); FC.Audio.sfx('save'); } }
FC.savePoint=savePoint;

// ---------- compagni: reclutamento ----------
function compNPC(id,x,y,dir,recruitFn,idleLine){
  const c=D.COMPANIONS[id];
  return {id:'comp_'+id,compId:id,x,y,dir:dir||'down',look:Object.assign({weapon:c.weapon},c.look,{comp:id}),cls:c.cls,cond:()=>!G().party.includes(id),
    talk:async(f,n)=>{
      if(!G().candidates.includes(id)){ await say(c.name,idleLine); return; }
      if(G().flags.partyLocked){ await say(c.name,'Buona fortuna nella Reggia!'); return; }
      if(G().flags['rec_'+id]){ // già conquistato, era stato congedato
        const r=await FC.ask(c.name,'Allora? Ripartiamo insieme?',['Sì, andiamo','Non ora']); if(r===0) await join(f,n,id); return; }
      const ok=await recruitFn(f,n); if(!ok) return;
      G().flags['rec_'+id]=true; await join(f,n,id);
    }};
}
async function join(f,n,id){ const c=D.COMPANIONS[id];
  if(G().party.length>=2){ await luca('Massimo due compagni. Non stiamo facendo una gita organizzata.');
    const r=await FC.choose(['Sostituisci '+D.COMPANIONS[G().party[0]].name,G().party[1]?'Sostituisci '+D.COMPANIONS[G().party[1]].name:null,'Lascia stare'].filter(Boolean),{x:80,y:100});
    const opts=G().party.length; if(r<0||r>=opts){ return; } const out=G().party[r]; FC.dismiss(out); const on=f.npcs.find(x=>x.compId===out); if(on) on.hidden=false; }
  FC.recruit(id); n.hidden=true; f.updateFollowers(); FC.Audio.sfx('level'); await say(null,'{y}'+c.name+'{w} si unisce al gruppo!');
  if(!F().toldParty){ F().toldParty=true; await luca('Nel menu (tasto '+FC.keyName('menu')+') alla voce "Compagni" puoi congedarlo. Prima della Reggia puoi cambiare idea; dopo, il gruppo resta quello.'); }
}
// ---------- NPC generici ----------
function npc(id,x,y,look,lines,o={}){ return Object.assign({id,x,y,look:NPCLOOK(look),cls:'civile',talk:async()=>{ const L=typeof lines==='function'?lines():lines; await talkList(Array.isArray(L)?L:[L]); }},o); }

// ================= CASA DELL'EROE =================
const casa={name:'Casa tua, Casertan',music:()=>F().intro?'town':'dark',bgColor:'#000',noSave:false,
 tiles:[
  'IIIIIIIIII',
  'iiiihiiiii',
  'w12wwwwwww',
  'wwwwwwwwww',
  'wwwwwwwwww',
  'wwwwwwwwww',
  'wwwwwwwwww',
  'IIIIwIIIII'],
 legend:{'1':{t:'bedT',s:1},'2':{t:'bedB',s:1}},
 props:[{p:'rug',x:3,y:5,flat:true},
  {p:'bookshelf',x:5,y:2,solid:[[5,2],[6,2],[7,2]]},{p:'wardrobe',x:8,y:2,solid:[[8,2]]},{p:'clock',x:9,y:2,solid:[[9,2]]},
  {p:'painting',x:1,y:1,flat:true,oy:2},
  {p:'roundTable',x:4,y:4,solid:[[4,4]]},{p:'chairL',x:3,y:4},{p:'chairR',x:5,y:4},{p:'candle',x:4,y:4,oy:-9},
  {p:'plant',x:0,y:6,solid:[[0,6]]},{p:'fir',x:8,y:6,solid:[[8,6]]},{p:'dresser',x:0,y:3,solid:[[0,3]]},{p:'lumOff',x:2,y:0,oy:10,flat:true}],
 spots:[
  {x:5,y:2,w:3,talk:async()=>say(null,'Libri di casa: "Geografia di Terra Laboris", "Il Codice della Strada (ed. fantasy)", e un ricettario di struffoli con una macchia di miele sulla pagina giusta.')},
  {x:9,y:2,talk:async()=>say(null,'L\'orologio di nonno. Segna le 7:42, come la stazione. In questa città il tempo è una proposta.')},
  {x:8,y:6,talk:async()=>say(null,'Il tuo alberello di Natale. Almeno lui, la stella ce l\'ha.')},
  {x:8,y:2,talk:async()=>{ if(!F().kmap){ F().kmap=true; await say(null,'Nell\'armadio c\'è una vecchia mappa. "KRAMPUS DUNGEON - Natale 2025". Sul retro qualcuno ha scritto: "Il Krampus non è mai andato via davvero".'); } else await say(null,'Giacche, sciarpe e la mappa di Krampus Dungeon. Ricordi.'); }},
  {x:4,y:1,talk:async()=>say(null,'Dalla finestra: luminarie spente, un albero senza stella e un carro in doppia fila. Come ogni Natale.')},
  {x:1,y:2,w:2,talk:async()=>say(null,'Il tuo letto. Hai dormito poco: sognavi parcheggi liberi.')},
  {x:4,y:4,w:1,talk:async()=>say(null,'Sul tavolo: un caffè freddo e un volantino del Borbonatale. "Accensione dell\'albero: salvo proroga".')},
 ],
 warps:[{x:4,y:7,to:'casertan',tx:12,ty:35,dir:'down'}],
 onEnter:async(f)=>{ if(F().intro) return; F().intro=true;
   f.hidePlayer=false;
   await FC.chapter(1,'La chiamata dell\'eroe','Casertan, vigilia della Vigilia');
   await FC.wait(24); await emote('player','...',60);
   await narr('Dalla finestra: luminarie spente lungo il Corso, l\'albero di Piazza Dante senza stella, un carro in doppia fila. Il Natale a Casertan, quest\'anno, è in ritardo.');
   await cine(true);
   await luca('Psst. Quassù.');
   await emote('player','?'); f.dir='left'; await FC.wait(18); f.dir='right'; await FC.wait(18); f.dir='up'; await FC.wait(12);
   await luca('Non dietro l\'armadio. Sono la voce che racconta questa storia: Lukhà. In pratica il tuo creatore.');
   await luca('Ah, quindi sei tu il prescelto, '+G().name+'. Avevo sperato in qualcosa di meglio, ma a quanto pare il budget del regno non lo permetteva.');
   f.dir='down'; await hero('Buongiorno anche a te.');
   if(G().gay) await luca('Però devo ammetterlo: quell\'aura arcobaleno ti dona. Le statistiche ringraziano.');
   else await luca('E niente aura arcobaleno. Peccato. Te lo ricorderò a ogni Game Over.');
   await luca('Ascoltami attentamente. Casertan è in pericolo. E, incredibilmente, questa volta non è soltanto colpa del Comune.');
   await luca('Il Cristallo Hydralis si è spento. Dissestus ha occupato la Reggia e sequestrato le undici Chiavi dei Mondi. Senza le Chiavi niente Natale. E niente regali. Sì, anche i tuoi.');
   await emote('player','!'); await hero('I regali no. Dimmi cosa devo fare.');
   await luca('Presentati al cospetto dell\'unico vero sovrano della città. Cerca Giuvann. Lo troverai dove si trova sempre: a gestire il traffico, davanti alla Reggia.');
   await cine(false);
   await narr(FC.touch?'Croce per muoverti, A per parlare, B per annullare (tienilo premuto per correre), MENU per il menu.':'Frecce per muoverti, Z o Invio per parlare, X per correre o annullare, C per il menu.');
   FC.Audio.play('town');
 }};

// ================= TAVERNA =================
const taverna={name:'Taverna "Lo Sciacallo", Via Ferrant',music:'town',
 tiles:[
  'IIIIIIIIIIIIII',
  'ihhiiiiiiiihhi',
  'wwwwwwwwwwwwww',
  'wwwwwwwwwwwwww',
  'ccccwwwwwwwwww',
  'wwwwwwwwwwwwww',
  'wwwwwwwwwwwwww',
  'wwwwwwwwwwwwww',
  'wwwwwwwwwwwwww',
  'IIIIIIwIIIIIII'],
 props:[{p:'table',x:6,y:4,solid:[[6,4],[7,4]]},{p:'table',x:10,y:4,solid:[[10,4],[11,4]]},{p:'table',x:6,y:7,solid:[[6,7],[7,7]]},{p:'table',x:10,y:7,solid:[[10,7],[11,7]]},{p:'barrel',x:0,y:2,solid:[[0,2]]},{p:'barrel',x:13,y:2,solid:[[13,2]]},{p:'fire',x:5,y:1,flat:true},
{p:'roast',x:6,y:4,oy:-7},{p:'bottle',x:10,y:4,oy:-8},{p:'salad',x:6,y:7,oy:-7},{p:'bottle',x:10,y:7,oy:-8},
  {p:'stool',x:5,y:4},{p:'stool',x:9,y:4},{p:'stool',x:5,y:7},{p:'stool',x:9,y:7},
  {p:'piano',x:12,y:8,solid:[[12,8],[13,8]]},{p:'painting',x:3,y:1,flat:true,oy:2},{p:'paintWide',x:8,y:1,flat:true,oy:2},{p:'shield',x:12,y:1,flat:true,oy:2},{p:'lantern',x:13,y:2,oy:-2}],
 spots:[
  {x:1,y:1,w:2,talk:async()=>say(null,'Un libro polveroso: "Geografia sacra di Terra Laboris". Prima riga: "Caserta, in provincia di Caserta". Seconda riga: idem.')},
  {x:11,y:1,w:2,talk:async()=>say(null,'"Storia del Grande Dissesto", volume 1 di 42.000.000. Gli altri volumi sono "in fase di rendicontazione".')},
 ],
 npcs:[
  npc('oste',1,3,{hair:'calvo',beard:'baffi',custom:C_BROWN},null,{talk:async()=>{
    const r=await FC.ask('Locandiere','Benvenuto! La colazione non è inclusa. Il coperto sì. Cosa ti serve?',['Riposare (gratis a Natale)','Comprare qualcosa','Chiedere consiglio','Niente']);
    if(r===0){ await inn(); await say('Locandiere','Come nuovo! Il letto era dell\'Ottocento, ma le molle no.'); }
    if(r===1) await shop('Locandiere',['mozzarella','cafe','amaro','spritz','roccoco']);
    if(r===2){ const c=G().candidates.map(id=>D.COMPANIONS[id]); const hints={piazza:'davanti alla Reggia',taverna:'qui in taverna',teatro:'al teatrino di Piazza Dante',mercato:'tra le casette del Corso',vicolo:'nel vicolo vicino alla stazione',arena:'all\'arena vicino alla stazione',piazzad:'in Piazza Dante',stadio:'in Piazza Vanvitell'};
      await say('Locandiere','Oggi in città gira gente in cerca d\'avventura: '+c.map(x=>'{y}'+x.name+'{w} ('+hints[x.spot]+')').join(', ')+'. Ma massimo due: la Reggia non è un pullman di Marcyan.');
      await say('Locandiere','E se vuoi un consiglio vero: a Giardini della Flora c\'è un bosco incantato. Facoltativo, ma la stella dell\'albero è sparita lì.'); }
  }}),
  npc('tombola',8,6,{hair:'lunghi',hairColor:'grigio',skin:0,custom:C_DRESS},null,{talk:async()=>{
    if(F().tombola){ await say('Nonna Concetta','Hai già giocato. Una cartella a testa, sennò il Comune chiede le tasse.'); return; }
    F().tombola=true; await say('Nonna Concetta','Facciamo una tombolata? Una cartella, gratis. Esce il... 90! La paura!');
    const r=FC.rnd(0,2); if(r===0){ G().gil+=50; FC.Audio.sfx('coin'); await say(null,'Ambo! Vinci {y}50 Guil{w}.'); } else if(r===1){ await gain('struffoli'); } else { await gain('roccoco',2); }
    await say('Nonna Concetta','No, a tombola non escono Steam Key. Quelle stanno nella Reggia, figlio mio.'); }}),
  npc('bardo',12,5,{hair:'spettinati',hairColor:'rosso',acc:'fascia',custom:C_PURP},['Benvenuti a Caserta. In provincia di Caserta. (Il bardo ripete solo questo da tre ore.)']),
  npc('sciacallo',4,8,{hair:'cresta',hairColor:'verde',custom:C_GREEN},[['Sciacallo','Non è un dungeon, è una riunione organizzata male.']]),
  compNPC('auroria',11,3,'left',async(f,n)=>{
    await say('Auroria Leone','Ehi, eroe. Ti seguo solo se mi fai ridere. Dimmi la cosa più assurda che hai visto stamattina.');
    const r=await FC.ask('Auroria Leone','Scegli bene:',['Un parcheggio libero in centro','Il carro delle 7:42 puntuale','Un cantiere finito','Tutte e tre, ero ubriaco']);
    if(r===3){ await say('Auroria Leone','HAHAHA. Okay, questa è la più credibile. Ti seguo! Però se ci metti più di quaranta minuti faccio un monologo su di te.'); return true; }
    await say('Auroria Leone','Mh. Troppo assurdo per essere vero, troppo poco per farmi ridere. Riprova.'); return false; },'Sto scrivendo un monologo sulla ZTL. Per ora è solo una lista di parolacce.'),
 ],
 warps:[{x:6,y:9,to:'casertan',tx:5,ty:35,dir:'down'}]};

// ================= CASERTAN =================
function buildCasertan(){
  const W=40,H=38; const g=grid(W,H,'.');
  // Reggia
  rect(g,'T',0,0,W,1);
  for(let y=1;y<=5;y++) for(let x=0;x<W;x++){ g[y][x]= x%5===0?'C':(x%5===2&&(y===2||y===4))?'k':'K'; }
  rect(g,'X',0,6,W,1);
  for(let y=1;y<=6;y++){ g[y][18]='C'; g[y][21]='C'; } g[3][19]='A'; g[3][20]='Z'; rect(g,'g',19,4,2,3);
  // piazza Carlo di Borbone
  rect(g,'-',2,8,11,4); rect(g,'^',2,8,11,1); rect(g,'-',27,8,11,4); rect(g,'^',27,8,11,1);
  // strada
  rect(g,'_',0,12,W,1); rect(g,'=',0,13,W,2); rect(g,':',18,13,4,2); rect(g,';',0,15,W,1);
  // Piazza Vanvitell (ovest)
  rect(g,',',1,16,13,11); rect(g,'.',6,16,3,11); rect(g,'.',1,20,13,2);
  [[2,17],[12,17],[3,25],[11,25],[2,23],[12,19]].forEach(([x,y])=>g[y][x]='"');
  rect(g,'f',0,16,1,11); g[20][0]='.'; g[21][0]='.';
  // Corso dei Tre Est (centro)
  rect(g,'_',14,16,14,12);
  // Piazza Dante (est)
  rect(g,'.',28,16,12,12); rect(g,',',31,17,6,6);
  // strada sud
  rect(g,'=',0,28,W,2); rect(g,':',18,28,4,2);
  // edifici sud
  rect(g,'_',0,30,W,8);
  bld(g,1,30,8,'P',5); bld(g,10,30,5,'Y',12); bld(g,23,30,8,'Q',null);
  rect(g,'"',16,30,6,5); rect(g,'.',18,32,2,3);
  rect(g,'d',32,30,8,6);
  rect(g,'_',0,35,W,3); rect(g,'H',0,37,W,1);
  return rows(g);
}
const ZTL_ON=()=>!F().ztl;
const casertan={name:'Casertan',music:()=>F().done?'xmas':'town',snow:true,bgColor:'#203060',
 tiles:buildCasertan(),legend:{},
 props:[
  // piazza nord
  {p:'chair',x:23,y:9,flat:true,solid:[[23,9]]},{p:'cone',x:21,y:8,solid:[[21,8]]},{p:'cone',x:25,y:8,solid:[[25,8]]},{p:'cone',x:21,y:10,solid:[[21,10]]},{p:'cone',x:25,y:10,solid:[[25,10]]},
  {p:'barrier',x:20,y:7,solid:[[20,7]],cond:ZTL_ON},
  ...[1,4,7,10,13,26,29,32,35,38].map(x=>({p:'tree',x,y:12,ox:-8,solid:[[x,12]]})),
  {p:'lamp',x:16,y:11,solid:[[16,11]]},{p:'lamp',x:23,y:11,solid:[[23,11]]},
  // Vanvitell
  {p:'statue',x:7,y:19,solid:[[7,18],[8,18],[7,19],[8,19]]},{p:'bench',x:2,y:18,solid:[[2,18],[3,18]]},{p:'bench',x:10,y:18,solid:[[10,18],[11,18]]},
  {p:'tree',x:2,y:25,ox:-8,solid:[[2,25]]},{p:'tree',x:12,y:25,ox:-8,solid:[[12,25]]},{p:'lamp',x:4,y:22,solid:[[4,22]]},{p:'lamp',x:10,y:22,solid:[[10,22]]},{p:'fir',x:1,y:17,ox:-4,solid:[[1,17]]},
  // Corso: casette
  ...[15,18,21,24].map(x=>({p:'casetta',x,y:17,solid:[[x,16],[x+1,16],[x,17],[x+1,17]]})),
  {p:'cantiere',x:15,y:24,solid:[[15,23],[16,23],[17,23],[15,24],[16,24],[17,24]]},{p:'barrier',x:18,y:24,solid:[[18,24]]},{p:'barrier',x:14,y:22,solid:[[14,22]]},
  {p:'dumpster',x:25,y:25,solid:[[25,25],[26,25]]},{p:'lamp',x:14,y:19,solid:[[14,19]]},{p:'lamp',x:27,y:19,solid:[[27,19]]},
  // Piazza Dante
  {p:()=>F().done?'bigTreeOn':'bigTreeOff',x:32,y:22,solid:[[33,21],[34,21],[33,22],[34,22],[32,22],[35,22]]},
  {p:'sign',x:29,y:17,solid:[[29,17]]},{p:'stage',x:36,y:26,solid:[[36,25],[37,25],[38,25],[36,26],[37,26],[38,26]]},{p:'fir',x:39,y:17,ox:-4,solid:[[39,17]]},{p:'bench',x:29,y:25,solid:[[29,25],[30,25]]},
  // sud
  {p:'monument',x:18,y:33,solid:[[18,33],[19,33],[18,32],[19,32]]},{p:'clock',x:26,y:34,solid:[[26,34]]},{p:'ring',x:34,y:34,ox:0,solid:[[34,32],[35,32],[36,32],[34,33],[36,33],[34,34],[35,34],[36,34]]},
  {p:'pothole',x:6,y:29,flat:true,solid:[[6,29]]},{p:'pothole',x:33,y:13,flat:true,solid:[[33,13]]},{p:'lamp',x:9,y:34,solid:[[9,34]]},{p:'lamp',x:22,y:34,solid:[[22,34]]},
  {p:'lumOff',x:14,y:15,oy:-6,flat:true,cond:()=>!F().done},{p:'luminarie',x:14,y:15,oy:-6,flat:true,cond:()=>F().done},{p:'lumOff',x:22,y:15,oy:-6,flat:true,cond:()=>!F().done},{p:'luminarie',x:22,y:15,oy:-6,flat:true,cond:()=>F().done},
 ],
 open:[{x:19,y:6,cond:()=>F().ztl},{x:20,y:6,cond:()=>F().ztl},{x:19,y:5,cond:()=>F().ztl},{x:20,y:5,cond:()=>F().ztl}],
 warps:[
  {x:12,y:34,to:'casa',tx:4,ty:6,dir:'up'},{x:5,y:34,to:'taverna',tx:6,ty:8,dir:'up'},
  {x:19,y:5,to:'reggia1',tx:5,ty:20,dir:'up',cond:()=>F().ztl&&F().inReggiaOk},{x:20,y:5,to:'reggia1',tx:6,ty:20,dir:'up',cond:()=>F().ztl&&F().inReggiaOk},
  {x:0,y:20,to:'flora',tx:22,ty:10,dir:'left'},{x:0,y:21,to:'flora',tx:22,ty:11,dir:'left'},
 ],
 events:[
  {x:0,y:27,w:40,h:1,cond:()=>!F().tutorial,on:async(f)=>{ F().tutorial=true;
    FC.addTrauma(.35); FC.Audio.sfx('boom'); await emote('player','!');
    await luca('Fermo! Quella buca si è appena mossa.');
    await luca('Dal Grande Dissesto le buche di Casertan sono senzienti. E affamate.');
    await luca('Battaglia! Quando la barra di un eroe si riempie, scegli un comando: il tempo si ferma mentre decidi. Con '+FC.keyName('b')+' passi all\'eroe pronto successivo.');
    const r=await FC.battle({enemies:['bucavor'],bg:'town'}); FC.Audio.play('town');
    await emote('player','goccia'); await hero('Mi ha attaccato una buca. Una buca.');
    await luca('Benvenuto a Casertan. Vincendo sali di livello; i nemici visibili sono pochi e non ricompaiono, quindi niente grinding.'); }},
  {x:19,y:7,w:2,h:1,cond:()=>F().ztl&&!F().inReggiaOk,on:async(f)=>{ await enterReggiaCheck(f); }},
  {x:19,y:6,w:2,h:1,cond:()=>F().ztl&&!F().inReggiaOk,on:async(f)=>{ await enterReggiaCheck(f); }},
 ],
 spots:[
  {x:7,y:20,w:2,talk:async()=>{ F().statueTalk=(F().statueTalk||0)+1; if(F().statueTalk===3){ await say(null,'"Non sono un touchscreen."'); return; } if(F().vanvitell) await say(null,'La statua di Van Vitell sembra sorriderti. O forse è un piccione.'); else await say(null,'La statua di Luigi Van Vitell, archimago della Prospettiva. Ha lo sguardo rivolto verso la Reggia. E un piccione in testa.'); }},
  {x:29,y:18,talk:async()=>{ await say('Casertace','{y}CASERTACE{w} - Cronache di Terra Laboris\n'+FC.pick(D.NEWS)); }},
  {x:26,y:35,talk:async()=>say(null,'L\'orologio della Stazione dei Carri Eterni segna le 7:42. Segna sempre le 7:42.')},
  {x:6,y:29,talk:async()=>say(null,'Una buca. Livello consigliato: 99.')},
  {x:33,y:13,talk:async()=>say(null,'Un\'altra buca. Qualcuno ci ha piantato una bandierina: "Lavori in corso dal 1789".')},
  {x:18,y:33,w:2,talk:async()=>{ G().chapter=Math.max(G().chapter,1); await savePoint('Monumento degli Eroi Caduti. Una luce azzurra ti avvolge: HP e MP ripristinati.'); }},
  {x:33,y:23,w:2,talk:async()=>{ if(F().done) await say(null,'L\'albero di Piazza Dante splende. La stella in cima brilla più delle luminarie dell\'Outlet.'); else if(F().starBack) await say(null,'L\'albero ha di nuovo la sua stella. Un debole raggio di luce punta verso la Reggia.'); else await say(null,'Il grande albero di Piazza Dante: spento e senza stella. Un cartello: "Accensione alle 18. Salvo proroga".'); }},
  ...[15,18,21,24].map((x,i)=>({x,y:17,w:2,talk:async()=>shopCasetta(i)})),
  {x:37,y:26,w:2,talk:async()=>say(null,'Il teatrino del Borbonatale. Stasera in programma: "Aspettando il carro".')},
 ],
 npcs:[
  // Giuvann
  {id:'giuvann',x:23,y:9,look:{skin:2,hair:'corti',hairColor:'grigio',beard:'baffi',acc:'coppola',custom:{a:'#f0f0f0',A:'#b8b8c0',c:'#2858c8',v:'#f0f0f0',V:'#b8b8c0',b:'#303030',p:'#303848',P:'#20242c',f:'#202020'}},cls:'civile',fixed:true,talk:async(f,n)=>talkGiuvann(f,n)},
  {id:'strisce1',x:22,y:9,look:NPCLOOK({hair:'corti',acc:'coppola',custom:C_BLUE}),cls:'civile',dir:'right',talk:async()=>say('Cavaliere delle Strisce Blu','Qui si parcheggia solo con l\'approvazione del Re. E con un caffè.')},
  {id:'strisce2',x:24,y:9,look:NPCLOOK({hair:'spettinati',acc:'coppola',custom:C_BLUE}),cls:'civile',dir:'left',talk:async()=>say('Cavaliere delle Strisce Blu','Prima comandavano \'e Borbone. Mo comanda isso. Io eseguo.')},
  // ZTL
  {id:'ztl',x:19,y:7,mon:'ztl',scale:.42,fixed:true,cond:ZTL_ON,talk:async(f)=>ztlEvent(f)},
  // piazza nord
  npc('vigile',17,10,{acc:'elmo',custom:C_VIG},()=>F().ztl?['Il varco è aperto. Io non ho visto niente. Sono l\'unico di turno.']:['Sono l\'unico di turno. Per favore, non iniziare una missione secondaria.','Il varco della Reggia? Ci vuole il permesso del Re. Quello vero: Giuvann.']),
  npc('turista',9,9,{hair:'corti',hairColor:'biondo',acc:'occhiali',custom:civ('#f05890','#b03060','#f8e048','#e8d8a8')},['Turista','Scusi, ma la Reggia è quella grande?'],{wander:2}),
  // Vanvitell
  npc('anziano',5,21,{hair:'calvo',beard:'barba',custom:C_OLD},['Una volta qui era tutta campagna. E c\'era pure più parcheggio.'],{wander:1}),
  npc('giovane1',9,24,{hair:'spettinati',hairColor:'nero',custom:C_GREEN},[['Giovane','Che facciamo stasera? Andiamo a Caserta?'],['Amico','Ma già stiamo a Caserta.'],['Giovane','E allora che facciamo?']]),
  npc('giovane2',10,24,{hair:'lunghi',hairColor:'biondo',skin:0,custom:C_DRESS},[['Amica','Ci vediamo a Piazza Dante? No, al monumento. No, al bar. Vabbè, ci sentiamo.']],{dir:'left'}),
  npc('mago',3,20,{hair:'lunghi',hairColor:'bianco',beard:'barba',acc:'mago',custom:C_PURP},['Ho studiato vent\'anni le arti arcane. Mo faccio i concorsi.']),
  // Corso
  npc('pendolare',20,20,{hair:'corti',custom:C_GREY},['Il mio carro ha ottanta minuti di ritardo. Oggi è andata bene.'],{wander:2}),
  npc('operaio',17,25,{acc:'elmo',custom:C_WORK},()=>['Stiamo finendo. Credo entro il prossimo cambio di era.',F().ztl?'Ah, hai battuto la ZTL? Allora forse finiamo entro il 2090.':'Il cantiere? Trecento anni di lavori. Ma il progetto è bellissimo.']),
  npc('nonna',22,22,{hair:'ricci',hairColor:'grigio',skin:0,custom:C_DRESS},null,{talk:async()=>{ await say('Nonna','Mangia prima di combattere. Hai gli HP bassi e sei pure sciupato.'); if(!F().nonnaGift){ F().nonnaGift=true; await gain('sfogliatella'); } }}),
  npc('babbo',26,20,{hair:'corti',hairColor:'bianco',beard:'barba',acc:'natale',custom:civ('#d02030','#901020','#f0f0f0','#d02030')},['Babbo Borbon','Quest\'anno il carbone lo consegnano direttamente i Golem.']),
  npc('zampognaro',14,27,{hair:'ricci',hairColor:'castano',beard:'barba',custom:C_BROWN},['Zampognaro','Conosco tre accordi e un incantesimo. Sono un bardo di livello 12.']),
  // Piazza Dante
  npc('ufficiale',31,24,{acc:'elmo',custom:C_RED2()},()=>[F().done?'L\'albero si è acceso! Senza proroga! Mi licenziano per eccesso di efficienza.':'L\'albero si accende alle 18. Salvo proroga.']),
  npc('guardiano',36,22,{hair:'corti',beard:'baffi',custom:C_GREY},['Guardiano della Rotonda','Qui tutti dicono "ci vediamo a Piazza Dante". Poi stanno al monumento.']),
  npc('tifoso',30,19,{hair:'corti',hairColor:'nero',custom:civ('#c82838','#901828','#2848c0','#2848c0')},['Tifoso','Nel \'91 pure i draghi ci temevano. Forza Falchetti, forza Bianconeri, forza tutto!']),
  npc('outlet',38,20,{hair:'spettinati',hairColor:'biondo',acc:'occhiali',custom:C_PURP},['Mercante dell\'Outlet','La Reggia è quella senza negozi. Credo.']),
  npc('marcyrival',37,23,{hair:'corti',acc:'coppola',bcol:['#202020','#101010'],custom:civ('#2040a0','#102060','#f0f0f0','#2040a0')},[['Marcyanese','Da noi almeno ci stanno i parcheggi.'],['Tu','E il sabato?'],['Marcyanese','Vabbè, non esageriamo.']]),
  // sud
  npc('custode',20,34,{hair:'calvo',beard:'baffi',custom:C_OLD},['Custode del Monumento','Tocca il monumento per riposare e salvare. È gratis. Non dirlo al Comune.']),
  npc('pendolare2',28,35,{hair:'corti',hairColor:'grigio',acc:'occhiali',custom:C_GREY},['Pendolare Eterno','Prendo il carro delle 7:42 dal 1991. Prima o poi passerà.']),
  npc('funzionario',24,35,{hair:'corti',acc:'occhiali',custom:C_BLUE},['Funzionario','Per ottenere il permesso di accesso deve accedere all\'ufficio dei permessi. Che è chiuso per accesso.']),
  npc('donmario',3,35,{hair:'calvo',custom:{a:'#202020',A:'#101010',c:'#f0f0f0',v:'#202020',V:'#101010',b:'#202020',p:'#202020',P:'#101010',f:'#101010'}},null,{talk:async()=>{ await say('Don Mario del Canestro','Figliolo, ti do una benedizione: che i tuoi tiri entrino sempre, e che la ZTL non ti veda mai.'); if(!F().benedizione){ F().benedizione=true; FC.fullHeal(); FC.Audio.sfx('heal'); await say(null,'HP e MP ripristinati.'); } }}),
  npc('svuota',30,31,{hair:'spettinati',hairColor:'castano',custom:C_WORK},null,{talk:async()=>{ if(!F().svuota){ F().svuota=true; await say('Mercante Svuotacantine','Ingombranti in cambio di oggetti! Tu non hai ingombranti? Prendi lo stesso, è Natale.'); await gain('biglietto'); await say('Mercante Svuotacantine','Un biglietto non obliterato. Porta fortuna, finché non passa il controllore.'); } else await say('Mercante Svuotacantine','Prossimo svuotacantine: quando finisce il cantiere. Quindi mai.'); }}),
  // compagni
  compNPC('marko',16,8,'down',async()=>{ await say('Mar-Ko d\'Amor','Sono l\'Immortale. La morte mi ha mandato una PEC. Non l\'ho aperta.');
    if(!FC.hasItem('cafe')){ await say('Mar-Ko d\'Amor','Ti seguirei, ma prima un caffè. Senza caffè non sono immortale, sono solo stanco.'); return false; }
    const r=await FC.ask('Mar-Ko d\'Amor','Mi offri un caffè?',['Offri un Cafè Ristretto','No']); if(r!==0) return false; FC.addItem('cafe',-1);
    await say('Mar-Ko d\'Amor','...Questo sì che resuscita i morti. Andiamo. Se cado, mi rialzo. Una volta.'); return true; },'Sono l\'Immortale. Oggi però sono solo di passaggio.'),
  compNPC('servillo',37,24,'down',async()=>{ await say('Ser Villō','In questa città tutti recitano. Il problema è che nessuno ha letto il copione.');
    const r=await FC.ask('Ser Villō','Vuoi ascoltare il mio monologo sulla bellezza perduta di Casertan?',['Sì, con piacere','Ho un po\' fretta']);
    if(r!==0){ await say('Ser Villō','La fretta. La grande nemica della bellezza.'); return false; }
    await say('Ser Villō','"La Reggia al tramonto. Le fontane. Le transenne. Soprattutto le transenne." ...Grazie. Mi hai ascoltato fino in fondo: ti seguirò.'); return true; },'La grande bellezza? Dietro quella transenna, ma non si può passare.'),
  compNPC('peppe',25,19,'down',async()=>{ if(!FC.hasItem('spartito')){ await say('Peppe Ser Villō','Ho perso uno spartito antico per mandolino. Forse il vento l\'ha portato verso i Giardini della Flora...'); return false; }
    FC.addItem('spartito',-1); await say('Peppe Ser Villō','Il mio spartito! Lo suonava il leggendario Fausto, sotto la luna. Per le piccole cose ci vuole una piccola orchestra: vengo con te.'); return true; },'Stasera suono al mercatino. Le piccole cose, sai.'),
  compNPC('kaos',22,31,'down',async()=>{ await say('Kaos','Vuoi la mia rima? Completa il verso: "Sotto la Reggia c\'è un demone che..."');
    const r=await FC.ask('Kaos','Completa la rima:',['...fa i conti col bilancio','...mangia la mozzarella','...è molto cattivo','...non paga il pedaggio']);
    if(r===0){ await say('Kaos','"...fa i conti col bilancio / e gli tremano le gambe come un ramo di arancio". Rima d\'acciaio. Ti seguo.'); return true; }
    await say('Kaos','Nah. Non suona. La rima deve far male come una multa.'); return false; },'Le parole sono l\'unica magia che non richiede la marca da bollo.'),
  compNPC('tatanka',35,35,'up',async(f)=>{ await say('Clementh Tatanka','Prima di entrare in Reggia, fammi vedere come tieni la guardia. Due round.');
    const r1=await FC.ask('Clementh Tatanka','Round 1: carico il destro!',['Para con la sinistra','Abbassati','Attacca a testa bassa']);
    if(r1===2){ await say('Clementh Tatanka','E così prendi un montante in faccia. Riprova quando hai imparato.'); return false; }
    const r2=await FC.ask('Clementh Tatanka','Round 2: finta e gancio sinistro!',['Guardia alta','Chiudi gli occhi','Scappa urlando']);
    if(r2!==0){ await say('Clementh Tatanka','No no no. Guardia alta, sempre. Torna quando sei pronto.'); return false; }
    await say('Clementh Tatanka','Bravo! Due round. Poi andiamo a prendere \'sta chiave.'); return true; },'Ho sconfitto un golem a mani nude. Era piccolo, ma conta.'),
  compNPC('nandor',30,26,'up',async()=>{ await say('Nandor il Gentile','Riconosci questo scudo? In che anno l\'Ordine Bianconero conquistò lo Scudo Tricolore?');
    const r=await FC.ask('Nandor il Gentile','Lo Scudo fu conquistato nel...',['1987','1991','2006','Mai, è una leggenda']);
    if(r===1){ await say('Nandor il Gentile','Il 1991! Nel \'91 eravamo sfavoriti. Oggi pure. Andiamo.'); return true; }
    await say('Nandor il Gentile','No, ragazzo. Va\' a ripassare la storia al Palamaggion.'); return false; },'Nel \'91 eravamo sfavoriti. Oggi pure.'),
  compNPC('enzinus',4,25,'right',async()=>{ await say('Enzinus il Diavolo','Ultimo secondo, siamo sotto di due. Da dove tiri?');
    const r=await FC.ask('Enzinus il Diavolo','Il tiro decisivo:',['Da sotto, facile','Da tre punti','Passo la palla al Comune']);
    if(r===1){ await say('Enzinus il Diavolo','Da tre! Così si vince. Tripla e andiamo in Reggia.'); return true; }
    await say('Enzinus il Diavolo','Da sotto pareggi. Noi non pareggiamo.'); return false; },'Il canestro? L\'hanno smontato per i lavori. Tiro lo stesso.'),
 ],
 foes:[
  {key:'picc1',x:12,y:21,battle:['piccionazzo','piccionazzo'],bg:'town'},
  {key:'turi1',x:6,y:9,battle:['turistus'],bg:'gate'},
  {key:'mozz1',x:22,y:26,battle:['mozzarellan'],bg:'town'},
  {key:'aper1',x:8,y:36,battle:['aperitivoro','piccionazzo'],bg:'town'},
  {key:'marc1',x:38,y:25,battle:['marcyanese'],bg:'town'},
 ],
 onEnter:async(f)=>{ if(!F().cityBanner){ F().cityBanner=true; f.banner={s:'Casertan - Capitale di Terra Laboris',t:150}; } }};
function C_RED2(){ return civ('#c02838','#801820','#f0d050','#303040'); }

async function shopCasetta(i){
  if(i===0){ await say('Mastro Pizzaiolo','Pizza, panuozzo e roba seria! Indovinello gratis: cosa ha un bordo ma nessun confine? La pizza a ruota di carro.'); await shop('Mastro Pizzaiolo',['pizza','panuozzo','mozzarella','struffoli']); }
  if(i===1){ await say('Maestro della Bufala','Alchimia della mozzarella. Ogni boccone, una pozione.'); await shop('Maestro della Bufala',['mozzarella','sfogliatella','polacca','casatiello','cuoppo']); }
  if(i===2){ await say('Mercante di Via Ruta','Prezzo speciale per te, amico mio. Lo stesso che faccio a tutti.'); const w={cavaliere:'excalibur',dragone:'lanciatif',monaco:'guantoni',magonero:'compasso',magobianco:'bastoneseta',ladro:'chiave'}[G().cls]; await shop('Armeria di Via Ruta',[w,'spiedo','corno']); }
  if(i===3){ await say('Tessitrice di Leucyon','Questa sciarpa è di San Leucio. Non è loot comune, abbi rispetto.'); await shop('Tessitrice di Leucyon',['mantello','cafe','cuoppo']); if(!F().cappelloNat){ F().cappelloNat=true; await say('Tessitrice di Leucyon','E questo è un regalo: un cappello di Natale. Non serve a niente, ma ti sta benissimo.'); await gain('cappellonatale'); } }
}
async function talkGiuvann(f,n){
  if(!F().giuvann){
    F().giuvann=true; FC.Audio.play('giuvann');
    await FC.chapter(2,'Al cospetto del Re','Piazza Carlo di Borbon');
    await cine(true);
    await emote(n,'!'); await say('Giuvann','Uagliò! Vien\' ccà!');
    await hero('Siete voi il Re di Casertan?');
    await say('Giuvann','E chi adda essere?');
    await emote('player','...'); await narr('Il trono è una sedia di plastica bianca con un fiocco rosso. Il regno è delimitato da quattro coni stradali.');
    await hero('Lukhà mi ha mandato da voi.');
    await say('Giuvann','Ah, chillu scem\' d\'o mago.');
    await luca('Ti sento, Giuvann.');
    await say('Giuvann','Sient\', qua abbiamo un problema serio. Da quando quel coso si è preso la Reggia, nun vene cchiù nisciuno. Niente turisti. Niente carrozze. Niente cafè.');
    await emote(n,'rabbia'); await say('Giuvann','E mo\' comme campo?');
    await say('Giuvann','Io nun song\' abusivo. È \'o regno ca nun è ancora stato riconosciuto.');
    await say('Giuvann','Tu mi sistemi questa situazione e io ti faccio prendere uno dei tesori della Reggia.');
    await hero('Per la salvezza del regno?');
    await say('Giuvann','Pure. Ma soprattutto p\'e parcheggi. E poi a Natale pure nuje avimma campà.');
    await gain('pass');
    await say('Giuvann','Il Pass Universale della Sosta. Davanti al varco della ZTL non basta, ma tienilo stretto: quando serve davvero, io arrivo. Parola di Re.');
    await cine(false);
    await luca('Il varco ZTL sbarra l\'ingresso della Reggia, qui davanti. Prima puoi girare Casertan: i negozi sul Corso, la taverna di Via Ferrant, il Monumento per salvare. E qualcuno in città potrebbe volerti seguire.');
    FC.Audio.play('town'); return; }
  if(!F().giuCafe && FC.hasItem('cafe')){ const r=await FC.ask('Giuvann','Uagliò, ma \'o cafè? Me l\'hai portato?',['Offri un Cafè Ristretto','Ancora no']); if(r===0){ FC.addItem('cafe',-1); F().giuCafe=true; await say('Giuvann','Aaah. Mo sì che si ragiona. Tiè, questo è per te: il mio cappellino di riserva. Le multe ti scivolano addosso.'); await gain('cappellino'); return; } }
  const lines=F().ztl?['Puoi entrare nella Reggia. Però quann\' iesc\', ricordati \'o cafè.','Prima comandavano \'e Borbone. Mo comando io.']:['\'O varco sta là, davanti alla porta. Chella machina non riconosce nisciuno, manco a me. Vacci e fatti valere.','Il mio trono? Sedia di plastica bianca. Oggetto leggendario. Non acquistabile.'];
  await say('Giuvann',FC.pick(lines));
}
async function ztlEvent(f){
  if(!F().giuvann){ FC.Audio.sfx('beep'); await emote('ztl','!'); await say('ZTL-01','ATTENZIONE. VARCO ATTIVO. ACCESSO CONSENTITO SOLO AI VEICOLI AUTORIZZATI DAL SOVRANO.'); await luca('Forse è il caso di parlare prima con Giuvann. È lì a destra, sulla sedia bianca.'); return; }
  FC.Audio.stop(true);
  await FC.chapter(3,'L\'Occhio della ZTL','Il varco della Grande Reggia');
  await cine(true);
  FC.Audio.sfx('beep'); await emote('ztl','!');
  await say('ZTL-01','ACCESSO NON AUTORIZZATO.');
  await hero('Ho il permesso del Re.'); FC.Audio.sfx('beep');
  await say('ZTL-01','DOCUMENTO NON RICONOSCIUTO.');
  await hero('È firmato da Giuvann!'); FC.Audio.sfx('beep');
  await say('ZTL-01','SOGGETTO NON PRESENTE IN BANCA DATI.');
  await emote('player','goccia'); await hero('Ma sono a piedi!');
  FC.Audio.sfx('buzz'); FC.addTrauma(.3);
  await say('ZTL-01','TRASGRESSIONE RILEVATA. POTRÀ PRESENTARE RICORSO ENTRO TRENTA GIORNI.');
  await emote('player','rabbia'); await hero('E allora combattiamo.');
  await cine(false);
  const r=await FC.battle({enemies:['ztl'],bg:'gate',boss:true,music:'boss'});
  F().ztl=true; f.removeNPC('ztl'); f.props=f.props.filter(p=>!(p.p==='barrier'&&p.x===20&&p.y===7)); f.solid[7][20]=false; f.solid[6][19]=f.solid[6][20]=f.solid[5][19]=f.solid[5][20]=false;
  FC.Audio.play('town');
  await say('ZTL-01','RICORSO... ACCOLTO... BZZT.');
  // un cittadino arriva di corsa
  const cx=f.tx, cy=f.ty+4; f.addNPC({id:'cittadino',x:cx,y:cy,look:{npc:'pendolare2'},cls:'civile',dir:'up'});
  await f.moveNPC('cittadino','up up up'); f.dir='down'; await emote('cittadino','!');
  await say('Cittadino','Guagliò, ma già che ti trovi, non è che puoi fare qualcosa pure per la buca davanti casa mia?');
  await luca('No. Abbiamo già allungato il gioco a quaranta minuti.');
  await emote('cittadino','...'); await f.moveNPC('cittadino','down down down'); f.removeNPC('cittadino');
  await luca('Il varco è aperto. Prima di entrare: hai notato che l\'albero di Piazza Dante non ha la stella? Il bosco incantato dei Giardini della Flora, a ovest di Piazza Vanvitell, nasconde qualcosa. È facoltativo.');
  await FC.saveGame(true);
}
async function enterReggiaCheck(f){
  const r=await FC.ask('Lukhà','Stai per entrare nella Grande Reggia. Da qui in poi il gruppo resta quello attuale'+(G().party.length?' ('+G().party.map(id=>D.COMPANIONS[id].name).join(', ')+')':' (solo tu)')+'. Entri?',['Entra nella Reggia','Non ancora'],{style:'purple'});
  if(r!==0){ await f.movePlayer('down'); return; }
  F().inReggiaOk=true; F().partyLocked=true; G().chapter=4;
  await f.warp('reggia1',5,20,'up');
}

// ================= GIARDINI DELLA FLORA =================
function buildFlora(){ const W=24,H=22; const g=grid(W,H,'9');
  rect(g,'d',20,10,4,2); rect(g,'d',12,4,2,15); rect(g,'d',4,16,10,2); rect(g,'d',13,10,8,2); rect(g,'d',4,4,9,2); rect(g,'d',4,4,2,14);
  rect(g,'H',0,0,W,1); rect(g,'H',0,H-1,W,1); rect(g,'H',0,0,1,H); rect(g,'H',W-1,0,1,10); rect(g,'H',W-1,12,1,10);
  rect(g,',',7,7,4,7); return rows(g); }
const flora={name:'Giardini della Flora - Bosco Incantato',music:'flora',snow:true,bg:'forest',bgColor:'#0c2010',tint:'rgba(20,10,60,0.25)',
 tiles:buildFlora(),legend:{},
 props:[
  ...[[2,2],[8,2],[16,2],[20,3],[2,8],[16,7],[19,15],[16,17],[8,19],[2,19],[20,19],[9,13],[17,13],[6,10]].map(([x,y],i)=>({p:'fir',x,y,ox:-4,solid:[[x,y]]})),
  {p:'star',x:5,y:4,solid:[[5,4]],cond:()=>!FC.hasItem('stella')&&!F().starBack},
  {p:'lamp',x:14,y:9,solid:[[14,9]]},{p:'lamp',x:10,y:15,solid:[[10,15]]},{p:'casetta',x:15,y:9,solid:[[15,8],[16,8],[15,9],[16,9]]},
  {p:'crate',x:20,y:17,solid:[[20,17]],cond:()=>!F().spartito},
 ],
 warps:[{x:23,y:10,to:'casertan',tx:1,ty:20,dir:'right'},{x:23,y:11,to:'casertan',tx:1,ty:21,dir:'right'}],
 spots:[
  {x:15,y:9,w:2,talk:async()=>{ await say('Mercante della Flora','Il bosco è incantato. Il prezzo del vin brulé pure.'); await shop('Mercante della Flora',['struffoli','cafe','mozzarella','casatiello']); }},
  {x:20,y:17,cond:()=>!F().spartito,talk:async()=>{ F().spartito=true; await say(null,'Dentro la cassetta c\'è uno spartito antico, scritto a mano. "Per mandolino e luna".'); await gain('spartito'); }},
  {x:5,y:4,cond:()=>!FC.hasItem('stella')&&!F().starBack,talk:async(f)=>{ if(!F().krampus){ await say(null,'La stella dell\'albero! Ma il Krampus la sorveglia da vicino.'); return; } await gain('stella'); f.props=f.props.filter(p=>p.p!=='star'); f.solid[4][5]=false; await luca('La stella dell\'albero di Piazza Dante! Riportala in città: l\'Ufficiale del Natale sarà contento. Forse.'); }},
 ],
 npcs:[
  npc('dama',8,17,{hair:'lunghi',hairColor:'rosa',skin:0,acc:'corona',custom:{a:'#80d0a0',A:'#409068',c:'#f0f0ff',v:'#80d0a0',V:'#409068',b:'#f0d050',p:'#80d0a0',P:'#409068',f:'#406040'}},null,{talk:async()=>{ await say('Dama delle Fate','Vengo da Casa Hirta, sul Tifata. Le fate portarono qui le colonne del tempio... ora portano solo i sacchetti della differenziata.'); if(!F().fata){ F().fata=true; FC.fullHeal(); FC.Audio.sfx('heal'); await say(null,'La Dama ti sfiora con la bacchetta: HP e MP ripristinati.'); } }}),
  {id:'krampus',x:5,y:5,mon:'krampus',scale:.42,fixed:true,cond:()=>!F().krampus,talk:async(f)=>{
    await emote(f.npcs.find(x=>x.id==='krampus'),'...');
    await say('Krampus delle Proroghe','Quest\'anno pure voi? Io avevo chiesto le ferie.');
    await say('Krampus delle Proroghe','L\'anno scorso mi avete chiuso in un dungeon. Quest\'anno mi hanno messo a custodire una stella "in attesa di parere". Ho un sacco pieno di pratiche e zero pazienza.');
    await hero('Quella stella va sull\'albero di Piazza Dante.');
    const r=await FC.ask('Krampus delle Proroghe','Allora presenta istanza. Oppure... combatti.',['Combatti!','Torno dopo']); if(r!==0){ await say('Krampus delle Proroghe','Saggio. Torna entro trenta giorni lavorativi.'); return; }
    const res=await FC.battle({enemies:['krampus'],bg:'forest',boss:true,music:'boss'});
    F().krampus=true; f.removeNPC('krampus'); FC.Audio.play('flora');
    await narr('Il Krampus si siede su un faldone e sospira come un impiegato alle cinque meno un quarto.');
    await say('Krampus delle Proroghe','Va bene, va bene. Prendi la stella. Ci vediamo il prossimo Natale. Sempre che il gioco abbia un sequel.');
    await luca('Non promettere niente, Krampus. Il budget è quello che è.'); }},
 ],
 foes:[{key:'lum1',x:12,y:12,battle:['luminarion'],bg:'forest'},{key:'str1',x:12,y:6,battle:['struffolimp','struffolimp'],bg:'forest'},{key:'lum2',x:6,y:16,battle:['luminarion','struffolimp'],bg:'forest'}],
 onEnter:async(f)=>{ if(!F().floraIn){ F().floraIn=true; f.banner={s:'Giardini della Flora',t:120}; await luca('Il Bosco Incantato del Borbonatale. Luci, folletti e... un certo odore di pratiche arretrate.'); } }};

// ufficiale che riceve la stella (spot in Casertan)
casertan.npcs.push(npc('ufficiale2',32,24,{acc:'elmo',custom:C_RED2()},null,{cond:()=>FC.hasItem('stella')&&!F().starBack,talk:async(f)=>{
  FC.addItem('stella',-1); F().starBack=true;
  await emote(f.npcs.find(x=>x.id==='ufficiale2'),'!');
  await say('Ufficiale del Natale','La stella! L\'avevamo data per dispersa in un ufficio. Grazie, eroe!');
  await cine(true); FC.Audio.sfx('magic'); FC.flash=10; FC.flashColor='#fff4c0';
  await narr('La stella torna in cima all\'albero. Le luci restano spente... ma un raggio sottile, dorato, si allunga verso la Reggia.');
  await cine(false);
  await say('Ufficiale del Natale','Per ringraziarti, prendi questi. Li tenevamo per l\'accensione.'); await gain('panettone'); await gain('ricevuta');
  f.removeNPC('ufficiale2'); }}));

// ================= REGGIA: VESTIBOLO E CANNOCCHIALE =================
const reggia1={name:'Grande Reggia - Il Cannocchiale Infinito',music:'reggia',bg:'palace',bgColor:'#100808',
 tiles:[
  'ooooooOOOOoo',
  'ooooovuuxooo',
  'zmmmmvuuxmmz',
  'mmmmmvuuxmmm',
  'zmmmmvuuxmmz',
  'mmmmmvuuxmmm',
  'zmmmmvuuxmmz',
  'mmmmmvuuxmmm',
  'zmmmmvuuxmmz',
  'mmmmmvuuxmmm',
  'zmmmmvuuxmmz',
  'mmmmmvuuxmmm',
  'zmmmmvuuxmmz',
  'mmmmmvuuxmmm',
  'zmmmmvuuxmmz',
  'mmmmmvuuxmmm',
  'zmmmmvuuxmmz',
  'mmmmmvuuxmmm',
  'zmmmmvuuxmmz',
  'mmmmmvuuxmmm',
  'zmmmmvuuxmmz',
  'XXXXXggXXXXX'],
 legend:{},
 props:[{p:'plant',x:1,y:3,solid:[[1,3]]},{p:'plant',x:10,y:3,solid:[[10,3]]},{p:'crystal',x:2,y:17,ox:-8,slow:true,solid:[[2,17]],cond:()=>false}],
 warps:[{x:6,y:1,to:'reggia2',tx:7,ty:14,dir:'up'},{x:7,y:1,to:'reggia2',tx:8,ty:14,dir:'up'},{x:5,y:21,to:'casertan',tx:19,ty:7,dir:'down'},{x:6,y:21,to:'casertan',tx:20,ty:7,dir:'down'}],
 open:[{x:5,y:21},{x:6,y:21}],
 spots:[{x:0,y:0,w:12,talk:async()=>say(null,'Affreschi dorati. In un angolo qualcuno ha scritto a matita: "Qui ci va il bilancio 2025".')}],
 npcs:[
  {id:'vanvitell',x:3,y:18,look:{skin:0,skinC:['#a8c8c0','#78a098'],hair:'lunghi',hairColor:'bianco',acc:'nessuno',custom:{a:'#8ca8a0',A:'#5c7c74',c:'#b8d0c8',v:'#8ca8a0',V:'#5c7c74',b:'#5c7c74',p:'#8ca8a0',P:'#5c7c74',f:'#5c7c74'}},cls:'civile',statue:true,dir:'right',talk:async(f)=>vanvitellTalk(f)},
 ],
 foes:[{key:'cann1',x:6,y:10,battle:['turistus','piccionazzo'],bg:'palace',pre:async()=>{ await say('Turistus','Scusi, mi fa una foto con il Cannocchiale? No? Allora FOTO DI GRUPPO!'); }},
       {key:'cann2',x:2,y:6,battle:['burocrat'],bg:'palace'},{key:'cann3',x:9,y:13,battle:['pendolaris','piccionazzo'],bg:'palace'}],
 events:[{x:5,y:16,w:4,h:1,cond:()=>!F().bivio,on:async()=>{ F().bivio=true; await luca('Il Cannocchiale Infinito: un corridoio ottico. Ogni bivio porta allo stesso punto. Come le pratiche al Comune.'); }}],
 onEnter:async(f)=>{ if(!F().vanvitell){ await FC.wait(10); await vanvitellTalk(f); } }};
async function vanvitellTalk(f){
  if(!F().vanvitell){ F().vanvitell=true; FC.Audio.play('vanvitell');
    await FC.chapter(4,'Il segreto di Van Vitell','La Grande Reggia');
    await cine(true);
    const st=f.npcs.find(x=>x.id==='vanvitell');
    FC.Audio.sfx('magic'); FC.flash=8; FC.flashColor='#bfe8ff'; await FC.wait(20); await emote('player','!');
    await narr('La statua di marmo apre gli occhi. Polvere d\'intonaco cade dalle spalle come neve.');
    await say('Van Vitell','Giovane eroe. Finalmente qualcuno è giunto in mio soccorso.');
    await hero('Voi siete...');
    await say('Van Vitell','Luigi Van Vitell, architetto della Grande Reggia. Quello che vedi non è il regno che avevo immaginato.');
    await say('Van Vitell','Avevo progettato una delle più grandi meraviglie del mondo. Voi ci avete messo le transenne.');
    await emote('player','goccia');
    await say('Van Vitell','Eppure avevamo costruito queste mura per custodire qualcosa di meraviglioso. Non lasciare che i nostri errori cancellino tutto ciò che di bello abbiamo creato.');
    await say('Van Vitell','La città è bella, anche quando sembra dimenticarlo. Va\'. Il Cristallo attende, oltre lo Scalone e la Sala di Astrea.');
    await luca('...');
    await luca('Niente battuta, stavolta. Se l\'è meritato.');
    await cine(false);
    FC.Audio.sfx('heal'); await narr('Van Vitell ti benedice con la Prospettiva Infinita. HP e MP ripristinati.'); await inn();
    const r=await FC.choose(['Salva la partita','Prosegui'],{x:150,y:110}); if(r===0){ G().x=f.tx; G().y=f.ty; G().dir=f.dir; await FC.saveGame(); FC.Audio.sfx('save'); }
    FC.Audio.play('reggia'); return; }
  await say('Van Vitell','Riposa, se ne hai bisogno. La prospettiva è infinita, la pazienza degli eroi no.'); await savePoint('La statua di Van Vitell brilla: HP e MP ripristinati.'); FC.Audio.play('reggia');
}

// ================= SCALONE DEI LEONI =================
const reggia2={name:'Grande Reggia - Scalone dei Leoni',music:'reggia',bg:'palace',bgColor:'#100808',
 tiles:[
  'ooooooOOOOoooooo',
  'oooooonuuxnooooo',
  'mmmmmmmuummmmmmm',
  'mmlllmtttttmlllm',
  'mmmmmmtttttmmmmm',
  'mmmmmmtttttmmmmm',
  'mmlllmtttttmlllm',
  'mmmmmmtttttmmmmm',
  'mmmmmmtttttmmmmm',
  'zmmmmmvuuxmmmmmz',
  'mmmmmmvuuxmmmmmm',
  'zmmmmmvuuxmmmmmz',
  'mmmmmmvuuxmmmmmm',
  'zmmmmmvuuxmmmmmz',
  'mmmmmmvuuxmmmmmm',
  'XXXXXXXuuXXXXXXX'],
 legend:{},
 npcs:[
  {id:'leoneL',x:5,y:9,mon:'leone',scale:.4,fixed:true,cond:()=>!F().lions,talk:async(f)=>lions(f)},
  {id:'leoneR',x:10,y:9,mon:'leone',scale:.4,fixed:true,cond:()=>!F().lions,talk:async(f)=>lions(f),draw:(c,x,y,fl)=>{ const img=FC.Monsters.get('leone'); const s=.4; c.save(); c.imageSmoothingEnabled=true; c.translate(Math.round(x+8+img.width*s/2),0); c.scale(-1,1); c.drawImage(img,0,Math.round(y+16-img.height*s),Math.round(img.width*s),Math.round(img.height*s)); c.restore(); }},
 ],
 warps:[{x:7,y:15,to:'reggia1',tx:6,ty:2,dir:'down'},{x:8,y:15,to:'reggia1',tx:7,ty:2,dir:'down'},{x:7,y:1,to:'reggia3',tx:6,ty:12,dir:'up',cond:()=>F().lions},{x:8,y:1,to:'reggia3',tx:7,ty:12,dir:'up',cond:()=>F().lions}],
 events:[{x:6,y:8,w:5,h:1,cond:()=>!F().lions,on:async(f)=>lions(f)}],
 onEnter:async(f)=>{ if(!F().scalone){ F().scalone=true; f.banner={s:'Scalone dei Leoni',t:120}; } }};
async function lions(f){ if(F().lions) return;
  await cine(true); FC.Audio.sfx('boom'); FC.addTrauma(.4);
  await emote(f.npcs.find(x=>x.id==='leoneL'),'rabbia',40); await emote(f.npcs.find(x=>x.id==='leoneR'),'rabbia',40);
  await narr('I due leoni di marmo ai lati dello scalone voltano la testa. Lentamente. Verso di te.');
  await luca('Ecco. I leoni. Tutti fanno la foto con i leoni. Nessuno chiede ai leoni se vogliono la foto.');
  await cine(false);
  await FC.battle({enemies:['leone','leone'],bg:'palace',boss:true,music:'boss',scale:1+0.3*G().party.length});
  F().lions=true; f.removeNPC('leoneL'); f.removeNPC('leoneR'); FC.Audio.play('reggia');
  await narr('I leoni tornano immobili. Uno ti fa l\'occhiolino. Forse.'); }

// ================= SALA DI ASTREA =================
const reggia3={name:'Grande Reggia - Sala di Astrea',music:'reggia',bg:'palace',bgColor:'#100808',
 tiles:[
  'ooooooOOoooooo',
  'oooooonnoooooo',
  'zMmMmMmmMmMmMz',
  'mmMmMmMmMmMmMm',
  'zmMmMmMmMmMmmz',
  'mmMmMmMmMmMmMm',
  'zMmMmMmMmMmMmm',
  'mmMmMmMmMmMmMm',
  'zmMmMmMmMmMmMz',
  'mmMmMmMmMmMmMm',
  'zMmMmMmMmMmMmz',
  'mmmmmmvxmmmmmm',
  'zmmmmmvxmmmmmz',
  'XXXXXXuuXXXXXX'],
 legend:{},
 props:[{p:'fountain',x:1,y:9,cond:()=>F().golem,solid:[[1,9],[2,9],[3,9],[1,8],[2,8],[3,8]]},{p:'door',x:6,y:1,cond:()=>F().golem},{p:'door',x:7,y:1,cond:()=>F().golem}],
 npcs:[{id:'golem',x:6,y:5,mon:'golem',scale:.45,fixed:true,cond:()=>!F().golem,talk:async(f)=>golem(f)}],
 warps:[{x:6,y:13,to:'reggia2',tx:7,ty:2,dir:'down'},{x:7,y:13,to:'reggia2',tx:8,ty:2,dir:'down'},
   {x:6,y:1,to:'trono',tx:6,ty:12,dir:'up',cond:()=>F().golem},{x:7,y:1,to:'trono',tx:7,ty:12,dir:'up',cond:()=>F().golem},
   {x:13,y:7,to:'cappella',tx:1,ty:6,dir:'right',cond:()=>F().golem}],
 open:[{x:13,y:7,cond:()=>true},{x:6,y:1,cond:()=>F().golem},{x:7,y:1,cond:()=>F().golem}],
 events:[{x:1,y:7,w:12,h:1,cond:()=>!F().golem,on:async(f)=>golem(f)}],
 spots:[{x:1,y:9,w:3,cond:()=>F().golem,talk:async(f)=>{ await savePoint('Una fontana di Acqua del Carolino. Bevi: HP e MP ripristinati. È l\'ultima occasione prima del trono.'); FC.Audio.play('reggia'); }},
   {x:13,y:7,cond:()=>!F().golem,talk:async()=>say(null,'Una porta laterale. Prima occupati del Golem.')}],
 onEnter:async(f)=>{ if(!F().astrea){ F().astrea=true; f.banner={s:'Sala di Astrea',t:120}; } }};
async function golem(f){ if(F().golem) return;
  await cine(true); FC.Audio.sfx('boom'); FC.addTrauma(.5);
  await narr('Una montagna di faldoni si alza dal pavimento. Ha due timbri al posto degli occhi.');
  const gl=f.npcs.find(x=>x.id==='golem');
  await say('Golem delle Pratiche','Manca l\'allegato B.');
  await emote('player','?'); await hero('Quale allegato B?');
  await say('Golem delle Pratiche','L\'allegato B non esiste più.');
  await hero('E allora?');
  await emote(gl,'rabbia'); await say('Golem delle Pratiche','Serve comunque l\'allegato B. Di Buon Natale.');
  await cine(false);
  await luca('Attento: questo cambia regolamento durante la battaglia. Leggi gli avvisi: ti dirà a cosa è debole.');
  await FC.battle({enemies:['golem'],bg:'palace',boss:true,music:'boss'});
  F().golem=true; f.removeNPC('golem'); FC.Audio.play('reggia');
  f.props=(f.map.props||[]).filter(p=>!p.cond||p.cond()); for(const p of f.props){ if(p.solid) for(const [dx,dy] of p.solid) f.solid[dy][dx]=true; } f.solid[1][6]=false; f.solid[1][7]=false;
  FC.Audio.sfx('chest'); await narr('Tra i faldoni del Golem brilla la {y}Marca da Bollo Suprema{w}. I sigilli della porta del trono si spengono, uno dopo l\'altro.');
  await luca('A sinistra è comparsa una fontana. A destra, la Cappella Palatina: facoltativa, ma a Natale un presepe non si nega a nessuno.'); }

// ================= CAPPELLA PALATINA =================
const cappella={name:'Grande Reggia - Cappella Palatina',music:'vanvitell',bg:'palace',bgColor:'#100808',
 tiles:[
  'oooooooooooo',
  'ooooonnooooo',
  'mmmmmmmmmmmm',
  'zmmmmmmmmmmz',
  'mmmmmmmmmmmm',
  'zmmmmmmmmmmz',
  'mmmmmmmmmmmm',
  'zmmmmmmmmmmz',
  'mmmmmmmmmmmm',
  'XXXXXXXXXXXX'],
 legend:{},
 props:[{p:'presepe',x:4,y:2,solid:[[4,2],[5,2],[6,2]]},{p:'statuina',x:2,y:7},{p:'statuina',x:6,y:7},{p:'statuina',x:9,y:7}],
 warps:[{x:0,y:6,to:'reggia3',tx:12,ty:7,dir:'left'}],
 open:[{x:0,y:6,cond:()=>true}],
 spots:[{x:4,y:2,w:3,talk:async()=>presepe()},{x:4,y:3,w:3,talk:async()=>presepe()}],
 onEnter:async(f)=>{ if(!F().cappIn){ F().cappIn=true; await say(null,'Un presepe in miniatura. Tre statuine sono fuori posto. Sotto ciascun posto vuoto c\'è un\'iscrizione: "Acqua", "Terra", "Vento".'); } }};
async function presepe(){
  if(F().presepe){ await say(null,'Il presepe è completo. Il Bambinello risulta in regola con la marca da bollo.'); return; }
  await say(null,'Le iscrizioni dicono: "Dove scorre il Carolino", "Dove riposa la memoria del Tifata", "Dove soffia la libertà di Leucyon".');
  const st=['La Lavandaia (vicino al ruscello)','Il Pastore (sul monte)','Il Tessitore (al telaio, col vento)'];
  const order=['Acqua','Terra','Vento']; let ok=true;
  for(let i=0;i<3;i++){ const r=await FC.ask(null,'Quale statuina metti al posto "'+order[i]+'"?',st,{}); if(r!==i) ok=false; }
  if(ok){ F().presepe=true; FC.Audio.sfx('chest'); await say(null,'Il presepe si illumina. Senti un coro lontano di zampogne.'); await inn(); await gain('polacca',2); await gain('scudo91'); await luca('Lo Scudo del 1991. Qualcuno l\'aveva lasciato al presepe. Profuma ancora di parquet del Palamaggion.'); }
  else { F().presepeTry=(F().presepeTry||0)+1; if(F().presepeTry>=2) await luca('Aiutino: la Lavandaia all\'Acqua, il Pastore alla Terra, il Tessitore al Vento. Prego.'); else await say(null,'Le statuine tornano al loro posto. Non era l\'ordine giusto.'); }
}

// ================= SALA DEL TRONO =================
const trono={name:'Grande Reggia - Sala del Trono',music:()=>F().dissestus?'treasure':'dark',bg:'throne',bgColor:'#080410',noSave:true,
 tiles:[
  '##############',
  '#jjjjjjjjjjjj#',
  '#jjjjjjjjjjjj#',
  '#jjjjjuujjjjj#',
  '#jjjjjuujjjjj#',
  '#jjjjjuujjjjj#',
  '#jjjjjuujjjjj#',
  '#jjjjjuujjjjj#',
  '#jjjjjuujjjjj#',
  '#jjjjjuujjjjj#',
  '#jjjjjuujjjjj#',
  '#jjjjjuujjjjj#',
  '#jjjjjuujjjjj#',
  '######uu######'],
 legend:{},
 props:[{p:'throne',x:6,y:3,ox:0,solid:[[6,2],[7,2],[6,3],[7,3]]},{p:()=>F().dissestus?'crystal':'crystalP',x:2,y:4,ox:-8,slow:true,solid:[[2,4]]},{p:()=>F().dissestus?'crystal':'crystalP',x:11,y:4,ox:-8,slow:true,solid:[[11,4]]},{p:'door',x:6,y:1,cond:()=>F().dissestus},{p:'door',x:7,y:1,cond:()=>F().dissestus}],
 open:[{x:6,y:1,cond:()=>F().dissestus},{x:7,y:1,cond:()=>F().dissestus}],
 npcs:[{id:'dissestus',x:6,y:5,mon:'dissestus',scale:.45,fixed:true,cond:()=>!F().dissestus,talk:async(f)=>dissestusEvent(f)}],
 warps:[{x:6,y:13,to:'reggia3',tx:6,ty:2,dir:'down',cond:()=>!F().dissestus},{x:7,y:13,to:'reggia3',tx:7,ty:2,dir:'down',cond:()=>!F().dissestus},{x:6,y:1,to:'tesoro',tx:7,ty:10,dir:'up',cond:()=>F().dissestus},{x:7,y:1,to:'tesoro',tx:8,ty:10,dir:'up',cond:()=>F().dissestus}],
 events:[{x:1,y:8,w:12,h:1,cond:()=>!F().dissestus,on:async(f)=>dissestusEvent(f)}],
 drawOver:(c,f)=>{ if(F().dissestus) return; c.fillStyle='rgba(80,20,120,'+(0.12+Math.sin(f.t/30)*.05)+')'; c.fillRect(0,0,FC.W,FC.H); }};
async function dissestusEvent(f){ if(F().dissestus) return;
  FC.Audio.stop(true);
  await FC.chapter(5,'La caduta del Dissesto','Sala del Trono');
  await cine(true);
  const ds=f.npcs.find(x=>x.id==='dissestus');
  await narr('Sul trono dei Borbon siede qualcosa fatto di cantieri, scadenze e cifre rosse. Intorno, il Cristallo Hydralis pulsa di viola.');
  await say('Dissestus','Un altro eroe. Quanti ne ho visti, promettere di cambiare il destino di questa città. Tutti uguali. Tutti destinati a fallire.');
  await hero('Non sono qui per fare promesse.');
  await say('Dissestus','E allora perché sei qui?');
  await hero('Per una Steam Key.');
  await emote(ds,'...',60); await say('Dissestus','...Cosa?');
  await luca('Onestà disarmante. Mi piace.');
  FC.addTrauma(.6); FC.Audio.sfx('boom');
  await say('Dissestus','Io sono il Re Incompiuto. Mi nutro di opere a metà, di rinvii, di "ci vediamo la settimana prossima". Ogni promessa non mantenuta mi ha reso più forte!');
  await cine(false);
  FC.G.flags.preBoss=true; G().x=f.tx; G().y=f.ty; G().dir=f.dir; await FC.saveGame(true);
  await FC.battle({enemies:['dissestus'],bg:'throne',boss:true,music:'boss',noRewards:true});
  // seconda forma
  FC.Audio.stop(); FC.shake=60; FC.Audio.sfx('boom'); FC.flash=20; FC.flashColor='#a040ff';
  await cine(true);
  await say('Dissestus','Impossibile... Il bilancio... non quadra...');
  await say('Dissestus','Allora prenderò TUTTO. Il Cristallo! Hydralis, dammi la tua energia!');
  FC.Audio.sfx('boom'); FC.addTrauma(1); FC.flash=24; FC.flashColor='#a040ff';
  await narr('Lo sfondo dorato si frantuma. Il Cristallo diventa viola. Dissestus assorbe Hydralis e si gonfia in un castello deformato, con due zeri al posto degli occhi.');
  await cine(false);
  await say('Dissestus Omega','IO SONO IL DIVORATORE DEI REGNI. IL VOSTRO NATALE È ORA UNA VOCE DI SPESA.');
  FC.fullHeal();
  await FC.battle({enemies:['omega'],bg:'throne',boss:true,music:'omega',noRewards:true});
  // vittoria
  F().dissestus=true; f.removeNPC('dissestus');
  let ok=false; let tries=0;
  while(!ok&&tries<3){ tries++; try{ const r=await FC.API.boss(FC.session.id,FC.session.pin); ok=r&&r.ok; if(!ok&&r&&r.error==='FC_TOO_FAST'){ await luca('Il server dice che hai finito in meno di 8 minuti. Sospetto. Aspetta un attimo e riprova... o rigioca con calma.'); break; } }catch(e){ await FC.wait(60); } }
  F().bossServer=ok;
  await FC.saveGame(true);
  await finaleScene(f);
}
async function finaleScene(f){
  FC.Audio.play('xmas');
  await FC.chapter(6,'Il Natale ritrovato','La notte della Vigilia');
  await cine(true);
  FC.flash=16; FC.flashColor='#bfe8ff'; FC.Audio.sfx('heal');
  await narr('Hydralis torna azzurro. Le fontane della Reggia si riaccendono, l\'albero di Piazza Dante splende, la Flora si illumina, i bambini ricevono doni.');
  await narr('Le strade hanno ancora le buche. I carri hanno ancora ritardo. Il cantiere è ancora in corso. Giuvann è ancora sulla sedia.');
  await luca('Non si possono fare miracoli.');
  await luca('Ma per stanotte, Casertan è di nuovo bellissima. E questo, '+G().name+', è merito tuo.');
  await emote('player','cuore');
  FC.Audio.sfx('door'); FC.addTrauma(.3);
  await narr('Alle spalle del trono, un passaggio segreto si apre con un sospiro di polvere.');
  await cine(false);
  F().done=true; f.props=(f.map.props||[]).filter(p=>!p.cond||p.cond()); f.solid[1][6]=false; f.solid[1][7]=false;
  FC.Audio.play('treasure');
}

// ================= TESORO DEI BORBON =================
const tesoro={name:'Tesoro dei Borbon',music:'treasure',bg:'palace',bgColor:'#080410',noSave:true,
 tiles:[
  'oooooooOOooooooo',
  'oooooonnnnoooooo',
  'mmmmmmmmmmmmmmmm',
  'mmmmmmmmmmmmmmmm',
  'mmmmmmmmmmmmmmmm',
  'mmmmmmmmmmmmmmmm',
  'mmmmmmmmmmmmmmmm',
  'mmmmmmmmmmmmmmmm',
  'mmmmmmmmmmmmmmmm',
  'mmmmmmmuummmmmmm',
  'mmmmmmmuummmmmmm',
  'XXXXXXXuuXXXXXXX'],
 legend:{},
 props:[{p:'fountain',x:6,y:2,oy:4,solid:[[6,2],[7,2],[8,2]]},{p:'fir',x:1,y:3,ox:-4,solid:[[1,3]]},{p:'fir',x:14,y:3,ox:-4,solid:[[14,3]]}],
 npcs:[],
 onEnter:async(f)=>{ await FC.Treasure.enter(f); }};

FC.MAPS={casa,taverna,casertan,flora,reggia1,reggia2,reggia3,cappella,trono,tesoro};
})();
