// Final Caserta - stato di gioco, statistiche, salvataggi, API Supabase
(function(){
const FC=window.FC, D=FC.D;
// ---------------- API ----------------
const API={
  async rpc(fn,args){
    const r=await fetch(FC.CONFIG.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:Object.assign({'Content-Type':'application/json',apikey:FC.CONFIG.key},FC.CONFIG.key.startsWith('sb_')?{}:{Authorization:'Bearer '+FC.CONFIG.key}),body:JSON.stringify(args||{})});
    const txt=await r.text(); let data=null; try{ data=JSON.parse(txt); }catch(e){}
    if(!r.ok){ const msg=(data&&(data.message||data.hint))||txt||('HTTP '+r.status); throw new Error(msg); }
    return data;
  },
  roster(){ return API.rpc('fc_roster'); },
  login(id,pin){ return API.rpc('fc_login',{p_id:id,p_pin:pin}); },
  save(id,pin,data){ return API.rpc('fc_save',{p_id:id,p_pin:pin,p_data:data}); },
  reset(id,pin){ return API.rpc('fc_reset',{p_id:id,p_pin:pin}); },
  start(id,pin){ return API.rpc('fc_start_run',{p_id:id,p_pin:pin}); },
  boss(id,pin){ return API.rpc('fc_boss_defeated',{p_id:id,p_pin:pin}); },
  chests(){ return API.rpc('fc_chests'); },
  claim(id,pin,n){ return API.rpc('fc_claim',{p_id:id,p_pin:pin,p_chest:n}); },
  reward(id,pin){ return API.rpc('fc_my_reward',{p_id:id,p_pin:pin}); },
};
FC.API=API;
FC.errMsg=e=>{ const m=String(e&&e.message||e);
  if(m.includes('FC_LOCKED')) return 'Troppi tentativi sbagliati: riprova tra 10 minuti.';
  if(m.includes('FC_WRONG_PIN')) return 'PIN errato.';
  if(m.includes('FC_BAD_PIN')) return 'Il PIN deve avere da 4 a 8 cifre.';
  if(m.includes('Failed to fetch')||m.includes('NetworkError')) return 'Connessione assente. Riprova tra poco.';
  return m; };

// ---------------- STATO ----------------
const G={};
FC.G=G;
FC.session={id:null,pin:null,name:null};
FC.newGame=(o)=>{
  for(const k in G) delete G[k];
  Object.assign(G,{v:1,id:o.id,gay:o.gay,name:o.gay?o.gayName:o.realName,realName:o.realName,cls:o.cls,look:o.look,
    lvl:1,xp:0,gil:120,items:{mozzarella:3,cafe:2,amaro:1},equip:{w:null,a:null},owned:[],
    flags:{},party:[],comp:{},candidates:[],killed:{},map:'casa',x:3,y:3,dir:'down',time:0,chapter:1});
  G.candidates=pickCandidates();
  const st=FC.stats(G); G.hp=st.hp; G.mp=st.mp;
};
function pickCandidates(){
  const simple=FC.shuffle(D.SIMPLE_COMP.slice()).slice(0,2);
  const rest=FC.shuffle(Object.keys(D.COMPANIONS).filter(k=>!simple.includes(k))).slice(0,2);
  return simple.concat(rest);
}
// statistiche eroe
FC.stats=(g=G)=>{
  const c=D.CLASSES[g.cls]; const b=c.s; const L=g.lvl-1;
  const s={hp:Math.round(b.hp*(1+.09*L)),mp:Math.round(b.mp*(1+.07*L)),atk:Math.round(b.atk*(1+.075*L)),def:Math.round(b.def*(1+.07*L)),mag:Math.round(b.mag*(1+.075*L)),spd:Math.round(b.spd*(1+.03*L))};
  if(g.gay) for(const k in s) s[k]=Math.round(s[k]*1.1);
  s.mdef=Math.round(s.def*.5+s.mag*.45); s.crit=g.cls==='ladro'?.14:.05; s.res=[];
  for(const slot of ['w','a']){ const e=g.equip&&g.equip[slot]&&D.EQUIP[g.equip[slot]]; if(!e) continue;
    for(const k of ['atk','def','mag','spd','mdef','hp','mp']) if(e[k]) s[k]+=e[k]; if(e.crit) s.crit+=e.crit; if(e.res) s.res=s.res.concat(e.res); }
  return s;
};
// compagni: base +15% e crescita un po' più rapida; la difesa magica ora cresce col livello
FC.compStats=(id)=>{ const c=D.COMPANIONS[id]; const L=G.lvl-1; const b=c.s; const B=1.15;
  const s={hp:Math.round(b.hp*B*(1+.10*L)),mp:Math.round(b.mp*(1+.06*L)),atk:Math.round(b.atk*B*(1+.08*L)),def:Math.round(b.def*B*(1+.075*L)),mag:Math.round(b.mag*B*(1+.08*L)),spd:b.spd+1+Math.floor(L/4),crit:.08,res:[]};
  s.mdef=Math.round(s.def*.5+s.mag*.45); return s; };
FC.className=(g=G)=>{ const n=D.CLASSES[g.cls].name; return g.gay?n+' Gay':n; };
FC.look=()=>{ const l=Object.assign({},G.look); const a=G.equip.a&&D.EQUIP[G.equip.a]; if(a&&a.cosmetic) l.acc=a.cosmetic; return l; };
FC.addItem=(id,n=1)=>{ G.items[id]=(G.items[id]||0)+n; if(G.items[id]<=0) delete G.items[id]; };
FC.hasItem=id=>(G.items[id]||0)>0;
FC.itemName=id=>(D.ITEMS[id]||D.EQUIP[id]||{name:id}).name;
FC.gainXP=(n)=>{ G.xp+=n; let up=0; while(G.lvl<D.XP.length && G.xp>=D.XP[G.lvl]){ const before=FC.stats(); G.lvl++; up++; const after=FC.stats(); G.hp+=after.hp-before.hp; G.mp+=after.mp-before.mp; for(const id of G.party){ const cs=G.comp[id]; const a=FC.compStats(id); cs.hp=Math.min(a.hp,cs.hp+Math.round(a.hp*.09)); } } return up; };
FC.fullHeal=()=>{ const s=FC.stats(); G.hp=s.hp; G.mp=s.mp; for(const id of G.party){ const a=FC.compStats(id); G.comp[id].hp=a.hp; G.comp[id].mp=a.mp; } };
FC.recruit=(id)=>{ if(G.party.length>=2) return false; G.party.push(id); const a=FC.compStats(id); G.comp[id]={hp:a.hp,mp:a.mp}; return true; };
FC.dismiss=(id)=>{ G.party=G.party.filter(x=>x!==id); };

// ---------------- SALVATAGGIO ----------------
FC.SAVE_V=1; // versione del formato di salvataggio: alzarla solo con una migrazione in MIGRATE
FC.snapshot=()=>{ const d=JSON.parse(JSON.stringify(G)); d.v=FC.SAVE_V; d.savedAt=Date.now(); return d; };
// migrazioni passo per passo (v -> v+1); da conservare per sempre
const MIGRATE={};
// caricamento difensivo: rifiuta formati più recenti, aggiunge i campi mancanti, corregge valori impossibili
FC.migrateSave=(data)=>{
  if(!data||typeof data!=='object'||!data.cls) return null;
  const d=JSON.parse(JSON.stringify(data)); let v=+d.v||1;
  if(v>FC.SAVE_V) return {newer:true};
  while(v<FC.SAVE_V){ if(MIGRATE[v]) MIGRATE[v](d); v++; } d.v=v;
  const def={lvl:1,xp:0,gil:0,items:{},equip:{w:null,a:null},owned:[],flags:{},party:[],comp:{},candidates:[],killed:{},map:'casa',x:3,y:3,dir:'down',time:0,chapter:1,look:{}};
  for(const k in def) if(d[k]==null||typeof d[k]!==typeof def[k]&&!(def[k]===null)) d[k]=JSON.parse(JSON.stringify(def[k]));
  if(!D.CLASSES[d.cls]) return null;
  if(D.HEROES&&D.HEROES[d.id]) d.look=Object.assign({},D.HEROES[d.id]); // eroe fisso per amico (anche per salvataggi fatti con la vecchia personalizzazione)
  for(const k of ['lvl','xp','gil','x','y','time','chapter']) if(!Number.isFinite(+d[k])) d[k]=def[k]; else d[k]=+d[k];
  d.lvl=Math.max(1,Math.min(D.XP.length,Math.round(d.lvl))); d.gil=Math.max(0,Math.round(d.gil));
  if(FC.MAPS&&!FC.MAPS[d.map]){ d.map='casa'; d.x=3; d.y=3; d.dir='down'; }
  if(!['up','down','left','right'].includes(d.dir)) d.dir='down';
  d.party=d.party.filter(id=>D.COMPANIONS[id]).slice(0,2); for(const id of d.party) if(!d.comp[id]){ const l0=G.lvl; G.lvl=d.lvl; const a=FC.compStats(id); G.lvl=l0; d.comp[id]={hp:a.hp,mp:a.mp}; }
  if(!Number.isFinite(+d.hp)||!Number.isFinite(+d.mp)){ const st=FC.stats(d); d.hp=st.hp; d.mp=st.mp; }
  return d;
};
FC.saving=false;
FC.saveGame=async(quiet)=>{
  const data=FC.snapshot();
  try{ localStorage.setItem('fc_save_'+FC.session.id,JSON.stringify(data)); }catch(e){}
  if(!FC.session.pin) return true;
  FC.saving=true;
  try{ const r=await API.save(FC.session.id,FC.session.pin,data); FC.saving=false;
    if(r&&r.ok){ if(!quiet) FC.notify('Partita salvata su Supabase'); return true; }
    if(!quiet) FC.notify('Salvataggio non riuscito: '+FC.errMsg(r&&r.error)); return false;
  }catch(e){ FC.saving=false; if(!quiet) FC.notify('Salvato solo in locale (offline)'); return false; }
};
FC.loadSnapshot=(data)=>{ for(const k in G) delete G[k]; Object.assign(G,data); if(!G.candidates||!G.candidates.length) G.candidates=pickCandidates(); };
})();
