// Final Caserta - grafica "16 bit" in stile SNES: mappe dipinte intere, personaggi, oggetti, fondali.
// Ogni mappa è un'unica immagine (terreno, edifici, arredi fissi); restano sprite a parte solo gli oggetti
// che cambiano stato o che coprono i personaggi (alberi, lampioni, statue, cristalli, porte...).
// Le collisioni restano quelle del motore (legenda dei tile + oggetti + passaggi aperti), più le correzioni
// di FIX dove il disegno si discosta dalla griglia. Se un'immagine non si carica resta la grafica di prima.
(function(){
const FC=window.FC, D=FC.D, TS=16;
const F16=FC.F16={ready:false,maps:{},props:{},chars:{},bg:{},mini:{}};
const BASE='assets/fc16/';

// ---------- mappe ----------
// keep: oggetti disegnati come sprite sopra la mappa (tutti gli altri sono già dipinti nell'immagine)
const KEEP={
  casa:['fir'], taverna:['fire'],
  casertan:['barrier','tree','lamp','statue','fir','bigTreeOn','bigTreeOff','monument','clock','lumOff','luminarie'],
  flora:['fir','star','lamp','crate'], reggia1:['crystal','crystalP'], reggia2:[], reggia3:['fountain','door'],
  cappella:[], trono:['crystal','crystalP','door'], tesoro:['fir'],
};
// correzioni di collisione dove il disegno non coincide con la griglia: s = caselle solide in più, o = caselle libere in più
const FIX={};
// buio notturno più leggero: le mappe sono già dipinte di notte
const NIGHT={casertan:.2,flora:.18};

// ---------- oggetti ridisegnati (stesse misure dei vecchi, stesso punto d'appoggio) ----------
// mostri sulla mappa: versioni piccole già alla misura finale (nemici 22px, boss come prima)
const MINI=['piccionazzo','turistus','mozzarellan','aperitivoro','marcyanese','luminarion','struffolimp','burocrat','pendolaris','bucavor','ztl','krampus','leone','golem','dissestus'];
const PROPS=['bigTreeOff','bigTreeOn','monument','crystal','crystalP','fountain','tree','lamp','fir','statue','clock','barrier','crate','star','door','luminarie','lumOff'];

// ---------- personaggi ----------
// eroe di ogni amico: foglio heroNN generato dalla sua foto
F16.HERO={andrii:'hero01',alessandro:'hero02',giuseppe:'hero03',matteo:'hero04',pasquale:'hero05',raffaele:'hero06',
  mauroloner:'hero07',giovanni:'hero08',emanuele:'hero09',ivan:'hero10',raff:'hero11',luca:'luca'};
const HEROES=['hero01','hero02','hero03','hero04','hero05','hero06','hero07','hero08','hero09','hero10','hero11','luca'];
const COMPS=['marko','auroria','servillo','peppe','kaos','tatanka','nandor','enzinus'];
const NPCS=['anziano','babbo','bardo','custode','dama','donmario','funzionario','giovane1','giovane2','giuvann','guardiano','mago','marcyrival',
  'nonna','operaio','oste','outlet','pendolare','sciacallo','strisce','svuota','tifoso','tombola','turista','ufficiale','vanvitell','vigile','zampognaro'];
const NPC_ALIAS={strisce1:'strisce',strisce2:'strisce',ufficiale2:'ufficiale',pendolare2:'pendolare'};
// pose di battaglia: foglio 3x4 da 48px, in ordine di lettura
// 0-1 pronto, 2 colpito, 3 carica, 4 colpo, 5 affondo, 6-7 magia, 8-9 vittoria, 10 in ginocchio, 11 KO
const POSE={stand:[0,1],windup:[3],strike:[4,5],cast:[6,7],victory:[8,9],kneel:[10],dead:[11],chant:[6,7],hurt:[2],guard:[0]};

const mk=(w,h)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); x.imageSmoothingEnabled=false; return [c,x]; };
const ld=src=>new Promise(res=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=()=>res(null); i.src=src; });

// quale foglio per un "look"
function sheetKey(look,cls){
  look=look||{};
  if(look.spr&&look.spr.startsWith('N:')) return look.spr.slice(2);
  if(look.comp) return 'comp_'+look.comp;
  if(look.npc){ const id=NPC_ALIAS[look.npc]||look.npc; return 'npc_'+id; }
  return null;
}
const fcache={}, bcache={};
// fotogrammi di mappa: lo sprite 32x32 al centro-basso di una tela 48x48 (stesso punto d'appoggio dei vecchi)
F16.field=function(look,cls){
  const k=sheetKey(look,cls); const im=k&&F16.chars[k+'_f']; if(!im) return null; if(fcache[k]) return fcache[k];
  const res={}; ['down','left','right','up'].forEach((d,r)=>{ res[d]=[1,0,2].map(col=>{ const [c,x]=mk(48,48); x.drawImage(im,col*32,r*32,32,32,8,16,32,32); return c; }); });
  return fcache[k]=res;
};
F16.battle=function(look,cls){
  const k=sheetKey(look,cls); const im=k&&F16.chars[k+'_b']; if(!im) return null; if(bcache[k]) return bcache[k];
  const cell=i=>{ const [c,x]=mk(48,48); x.drawImage(im,(i%3)*48,Math.floor(i/3)*48,48,48,0,0,48,48); c.ax=24; c.ay=46; return c; };
  const res={}; for(const [pose,idx] of Object.entries(POSE)){ const fr=idx.map(cell); fr[0].frames=fr; res[pose]=fr[0]; }
  return bcache[k]=res;
};

F16.load=async function(){
  try{
    const jobs=[];
    for(const id in KEEP) jobs.push(ld(BASE+'maps/'+id+'.png').then(i=>{ if(i) F16.maps[id]=i; }));
    for(const n of PROPS) jobs.push(ld(BASE+'props/'+n+'.png').then(i=>{ if(i) F16.props[n]=i; }));
    for(const k of HEROES.concat(COMPS.map(c=>'comp_'+c))) for(const s of ['_f','_b']) jobs.push(ld(BASE+'chars/'+k+s+'.png').then(i=>{ if(i) F16.chars[k+s]=i; }));
    for(const n of NPCS) jobs.push(ld(BASE+'chars/npc_'+n+'_f.png').then(i=>{ if(i) F16.chars['npc_'+n+'_f']=i; }));
    for(const n of MINI) jobs.push(ld(BASE+'mini/'+n+'.png').then(i=>{ if(i) F16.mini[n]=i; }));
    for(const b of ['town','gate','forest','palace','throne','title','dusk','dark','epilogue']) jobs.push(ld(BASE+'bg/'+b+'.png').then(i=>{ if(i) F16.bg[b]=i; }));
    await Promise.all(jobs);
    install();
    F16.ready=true;
  }catch(e){ console.warn('Grafica 16 bit non caricata, resta quella di prima',e); }
};

function install(){
  // eroi: uno sprite per amico (se il foglio c'è)
  for(const id in F16.HERO){ const k=F16.HERO[id]; if(F16.chars[k+'_f']&&D.HEROES) D.HEROES[id]={spr:'N:'+k}; }
  if(FC.G&&FC.G.id&&D.HEROES[FC.G.id]) FC.G.look=Object.assign({},D.HEROES[FC.G.id]);
  // personaggi
  const Ch=FC.Chars, oldF=Ch.field.bind(Ch), oldB=Ch.battle.bind(Ch);
  Ch.field=(look,cls)=>F16.field(look,cls)||oldF(look,cls);
  Ch.battle=(look,cls)=>F16.battle(look,cls)||oldB(look,cls);
  // oggetti: stesse misure e stesso _ox/_oy dei vecchi
  const oldP=FC.Tiles.prop;
  FC.Tiles.prop=(n,f)=>{ const im=F16.props[n]; if(!im) return oldP(n,f); if(im._cv) return im._cv; const old=oldP(n,0); const [c,x]=mk(im.width,im.height); x.drawImage(im,0,0); c._ox=old?old._ox||0:0; c._oy=old?old._oy||0:0; return im._cv=c; };
  // mostri sulla mappa
  if(FC.Monsters){ const og=FC.Monsters.get.bind(FC.Monsters); FC.Monsters.get=id=>F16.mini[id]||og(id); }
  // fondali di battaglia e titolo
  if(FC.Wide){ const ob=FC.Wide.battle, ot=FC.Wide.title; FC.Wide.battle=k=>F16.bg[k]||ob(k); FC.Wide.title=()=>F16.bg.title||ot(); const od=FC.Wide.dusk; FC.Wide.dusk=()=>F16.bg.dusk||od(); }
  // mappe
  const P=FC.Field.prototype, oldLoad=P.load;
  P.load=async function(id,x,y,dir){
    await oldLoad.call(this,id,x,y,dir);
    // boss sulla mappa: la versione piccola è già alla misura giusta, niente ridimensionamento sfocato
    for(const n of this.npcs){ const im=n.mon&&F16.mini[n.mon]; if(!im) continue; n.scale=1;
      if(n.draw&&n.mon==='leone') n.draw=(c,x,y)=>{ c.save(); c.translate(Math.round(x+8+im.width/2),0); c.scale(-1,1); c.drawImage(im,0,Math.round(y+16-im.height)); c.restore(); }; }
    const art=F16.maps[id]; if(!art) return;
    this.baked=[art]; this.allProps=this.props;
    const keep=KEEP[id]||[]; this.props=this.props.filter(p=>keep.includes(typeof p.p==='function'?p.p():p.p));
    const fx=FIX[id]; if(fx){ for(const [a,b] of fx.s||[]) if(this.solid[b]) this.solid[b][a]=true; for(const [a,b] of fx.o||[]) if(this.solid[b]) this.solid[b][a]=false; }
  };
  if(FC.RTP&&FC.RTP.lightMap){ const lm=FC.RTP.lightMap; Object.assign(FC.RTP.NIGHT,NIGHT);
    FC.RTP.lightMap=function(field){ if(!field.allProps) return lm(field); const k=field.props; field.props=field.allProps; try{ return lm(field); } finally{ field.props=k; } }; }
}
})();
