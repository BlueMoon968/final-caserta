// Final Caserta - dati di gioco
(function(){
const FC=window.FC;
const D={};
// ---------- Identità ----------
D.PLAYERS=[
 {id:'alessandro',name:'Alessandro',gay:'Alessandro Magay',why:'conquistatore di cuori e di imperi'},
 {id:'andrii',name:'Andrii',gay:'Andrii Shevchengay',why:'pallone d\'oro del favoloso'},
 {id:'emanuele',name:'Emanuele',gay:'Emanuele Filibergay',why:'principe in esilio, ma col glitter'},
 {id:'giovanni',name:'Giovanni',gay:'Gayovanni Paolo II',why:'santo subito, favoloso sempre'},
 {id:'giuseppe',name:'Giuseppe',gay:'Giuseppe Gayribaldi',why:'eroe dei due mondi e di tutti i Pride'},
 {id:'ivan',name:'Ivan',gay:'Gayvan Drago',why:'"Ti spiezzo in due"... ma con eleganza'},
 {id:'matteo',name:'Matteo',gay:'Matteo Gayrrettini',why:'servizio e volée, soprattutto volée'},
 {id:'mauroloner',name:'Mauroloner',gay:'MauroGAYner',why:'mai più solo: ora è in compagnia del favoloso'},
 {id:'pasquale',name:'Pasquale',gay:'Pasqualino Settegay',why:'sette bellezze, tutte arcobaleno'},
 {id:'raffaele',name:'Raffaele',gay:'Raffaello Gayzio',why:'maestro del Rinascimento... e del Rinascimento interiore'},
 {id:'raff',name:'Raff',gay:'Raffaella Gayrrà',why:'tuca tuca, tuca tuca'},
];
// account di prova di Luca: compare solo aprendo il gioco con ?prova; finendo non consuma nessuna chiave (lo decide il server)
if(/[?&#]prova\b/.test(location.search+location.hash)) D.PLAYERS.push({id:'luca',name:'Luca',gay:'Lukhà Gaymago',why:'il narratore in persona, in incognito',test:true});
// l'eroe di ogni amico (sprite Memoria con tutte le pose; due varianti di capelli controllate fotogramma per fotogramma)
D.HEROES={
 giuseppe:{spr:'Actor1:0'}, emanuele:{spr:'Actor1:0',hair:'nero'}, alessandro:{spr:'Actor1:4'}, andrii:{spr:'Actor1:4',hair:'biondo'},
 ivan:{spr:'Evil1:6'}, mauroloner:{spr:'Actor1:5'}, giovanni:{spr:'Actor1:7'}, pasquale:{spr:'Actor1:2'},
 raff:{spr:'People1:0'}, matteo:{spr:'People1:1'}, raffaele:{spr:'Actor3:7'}, luca:{spr:'Actor1:5'},
};
D.REFUSE=[
 'Hai appena rifiutato un aumento gratuito delle statistiche. Capisco perché Casertan abbia tutti questi problemi.',
 'Le divinità ti hanno offerto un dono. Tu hai preferito giocare a difficoltà maggiorata. Interessante strategia.',
 'Nemmeno il Comune di Casertan rifiuterebbe un bonus gratuito del genere. E il Comune rifiuta pure le PEC.',
 'E così sia. Ma poi non venire a lamentarti del bilanciamento.',
 'Va bene. Ho già capito che tipo di giocatore sei. Il tipo che salta i tutorial e poi chiede aiuto nel gruppo.',
 'Rifiutato. Lo annoto nel registro delle occasioni perse, subito sotto "la metro di Caserta".',
];

// ---------- Classi ----------
// stats L1: hp mp atk def mag spd
D.CLASSES={
 cavaliere:{name:'Cavaliere',desc:'Solido e onorevole. Spada, mantello e una guardia che nemmeno i varchi ZTL superano.',s:{hp:230,mp:30,atk:20,def:15,mag:8,spd:9},
   skills:['fendente','guardia','luce'],sup:'giustizia',weapon:'spada'},
 dragone:{name:'Dragone',desc:'Salta così in alto che vede i parcheggi liberi. Lancia del Tifata e colpi in picchiata.',s:{hp:210,mp:24,atk:22,def:12,mag:8,spd:12},
   skills:['salto','lancia'],sup:'drago',weapon:'lancia'},
 monaco:{name:'Monaco',desc:'Pugni rapidissimi, colpisce due volte. Allenato all\'arena di Marcyan.',s:{hp:250,mp:20,atk:20,def:9,mag:5,spd:13},
   skills:['tatanka','concentrazione'],sup:'guanto',weapon:'pugni'},
 magonero:{name:'Mago Nero',desc:'Fuoco, Gelo e Tuono. Fragile, ma il bilancio dei danni è sempre in attivo.',s:{hp:175,mp:72,atk:8,def:7,mag:24,spd:10},
   skills:['fuoco','gelo','tuono','aspir'],sup:'collasso',weapon:'verga'},
 magobianco:{name:'Mago Bianco',desc:'Cura, protegge e punisce con la Luce Sacra. Il SSN di Terra Laboris.',s:{hp:180,mp:66,atk:10,def:10,mag:21,spd:9},
   skills:['cura','lucesacra','protezione'],sup:'seta',weapon:'bastone'},
 ladro:{name:'Ladro',desc:'Velocissimo. Ruba, colpisce per primo e ogni tanto critica. Re delle strisce blu.',s:{hp:190,mp:26,atk:17,def:10,mag:7,spd:17},
   skills:['ruba','rapido'],sup:'cafe',weapon:'pugnale'},
};
D.CLASS_ORDER=['cavaliere','dragone','monaco','magonero','magobianco','ladro'];
D.XP=[0,40,100,180,290,430,600,800,1050,1350];

// ---------- Abilità ----------
// type: phys | magic | heal | buff | debuff | special ; tgt: enemy|enemies|ally|allies|self
D.SKILLS={
 attacca:{name:'Attacca',mp:0,type:'phys',tgt:'enemy',pow:1},
 fendente:{name:'Fendente',mp:4,type:'phys',tgt:'enemy',pow:1.7,desc:'Colpo potente.',fx:'slash'},
 guardia:{name:'Guardia Reale',mp:6,type:'buff',tgt:'allies',buff:'prot',turns:3,desc:'Difesa del gruppo +50% per 3 turni.'},
 luce:{name:'Luce del Re',mp:8,type:'heal',tgt:'ally',pow:70,desc:'Cura un alleato.'},
 giustizia:{name:'Giustizia Borbonica',mp:0,type:'phys',tgt:'enemy',pow:3.6,pierce:true,sup:true,desc:'SUPREMA: ignora la difesa.',fx:'holy'},
 salto:{name:'Salto',mp:0,type:'special',tgt:'enemy',desc:'Salti fuori portata e piombi giù al turno dopo (x2.2).'},
 lancia:{name:'Lancia Tifatina',mp:5,type:'phys',tgt:'enemy',pow:1.4,drain:.3,desc:'Colpisce e assorbe HP.',fx:'slash'},
 drago:{name:'Drago di Casa Hirta',mp:0,type:'phys',tgt:'enemies',pow:3.0,elem:'fuoco',sup:true,desc:'SUPREMA: fuoco su tutti i nemici.',fx:'fire'},
 tatanka:{name:'Pugno Tatanka',mp:5,type:'phys',tgt:'enemy',pow:2.0,desc:'Un montante leggendario.',fx:'hit'},
 concentrazione:{name:'Concentrazione',mp:0,type:'buff',tgt:'self',buff:'focus',turns:9,heal:.12,desc:'Prossimo colpo x2 e recupera HP.'},
 guanto:{name:'Guanto d\'Argento',mp:0,type:'phys',tgt:'enemy',pow:4.2,sup:true,desc:'SUPREMA: colpo devastante.',fx:'hit'},
 fuoco:{name:'Fuoco',mp:5,type:'magic',tgt:'enemy',pow:1,elem:'fuoco',desc:'Magia di fuoco.',fx:'fire'},
 gelo:{name:'Gelo',mp:5,type:'magic',tgt:'enemy',pow:1,elem:'gelo',desc:'Magia di ghiaccio.',fx:'ice'},
 tuono:{name:'Tuono',mp:5,type:'magic',tgt:'enemy',pow:1,elem:'tuono',desc:'Magia del fulmine.',fx:'thunder'},
 aspir:{name:'Aspir',mp:0,type:'special',tgt:'enemy',desc:'Danni lievi e recupera 16 MP.',fx:'magic'},
 collasso:{name:'Collasso Arcano',mp:0,type:'magic',tgt:'enemies',pow:3.2,sup:true,desc:'SUPREMA: magia su tutti i nemici.',fx:'boom'},
 cura:{name:'Cura',mp:5,type:'heal',tgt:'ally',pow:40,desc:'Cura un alleato.'},
 lucesacra:{name:'Luce Sacra',mp:6,type:'magic',tgt:'enemy',pow:1.5,elem:'sacro',desc:'Luce offensiva.',fx:'holy'},
 protezione:{name:'Protezione',mp:6,type:'buff',tgt:'ally',buff:'prot',turns:4,desc:'Difesa +50% per 4 turni.'},
 seta:{name:'Seta della Rinascita',mp:0,type:'heal',tgt:'allies',pow:999,revive:true,sup:true,desc:'SUPREMA: cura e rianima tutti.'},
 ruba:{name:'Ruba',mp:0,type:'special',tgt:'enemy',desc:'Ruba un oggetto al nemico.'},
 rapido:{name:'Colpo Rapido',mp:3,type:'phys',tgt:'enemy',pow:1.1,quick:true,desc:'Colpisce e ti fa agire prima.',fx:'slash'},
 cafe:{name:'\'O Cafè',mp:0,type:'phys',tgt:'enemy',pow:0.9,hits:5,mpgain:30,sup:true,desc:'SUPREMA: 5 colpi e MP ricaricati.',fx:'slash'},
 // compagni
 pugnali:{name:'Doppio Pugnale',mp:0,type:'phys',tgt:'enemy',pow:.75,hits:2,cd:0,fx:'slash'},
 monologo:{name:'Monologo Distruttivo',mp:0,type:'debuff',tgt:'enemies',debuff:'atkdown',turns:3,cd:3,desc:'ATK nemici -15%.'},
 bellezza:{name:'La Grande Bellezza',mp:0,type:'debuff',tgt:'enemy',debuff:'blind',turns:1,cd:3,desc:'Il nemico è distratto (mira ridotta).'},
 orchestra:{name:'Piccola Orchestra',mp:8,type:'heal',tgt:'allies',pct:.15,cd:0,desc:'Cura il 15% degli HP al gruppo.'},
 rime:{name:'Rime d\'Acciaio',mp:0,type:'debuff',tgt:'enemy',debuff:'defdown',turns:3,cd:3,desc:'DIF nemico -15%.'},
 montante:{name:'Montante',mp:0,type:'phys',tgt:'enemy',pow:2.4,cd:3,fx:'hit'},
 assist:{name:'Assist',mp:0,type:'buff',tgt:'ally',buff:'cover',turns:1,cd:2,desc:'Protegge un alleato.'},
 tripla:{name:'Tripla',mp:0,type:'phys',tgt:'enemy',pow:.55,hits:3,cd:3,fx:'slash'},
 pass:{name:'Pass di Giuvann',mp:0,type:'special',tgt:'enemy',desc:'Il Pass Universale della Sosta.'},
};

// ---------- Oggetti ----------
D.ITEMS={
 mozzarella:{name:'Mozzarella DOP',price:30,use:'heal',pow:120,tgt:'ally',desc:'Recupera 120 HP.'},
 cafe:{name:'Cafè Ristretto',price:40,use:'mp',pow:30,tgt:'ally',cure:['sleep'],desc:'Recupera 30 MP, sveglia.'},
 sfogliatella:{name:'Sfogliatella Magica',price:110,use:'heal',pow:200,mp:30,tgt:'ally',desc:'200 HP e 30 MP.'},
 polacca:{name:'Polacca Aversana',price:160,use:'heal',pow:9999,tgt:'ally',desc:'Cura tutti gli HP.'},
 casatiello:{name:'Casatiello della Fenice',price:150,use:'revive',pow:.5,tgt:'ally',dead:true,desc:'Rianima con metà HP.'},
 cuoppo:{name:'Cuoppo Supremo',price:50,use:'cure',cure:['poison','blind','slow','sleep','seal','confuse'],tgt:'ally',desc:'Cura gli stati alterati.'},
 amaro:{name:'Amaro del Tifata',price:25,use:'cure',cure:['poison'],tgt:'ally',desc:'Cura il veleno.'},
 struffoli:{name:'Struffoli della Vigilia',price:90,use:'heal',pow:90,tgt:'allies',desc:'90 HP a tutto il gruppo.'},
 panuozzo:{name:'Panuozzo',price:60,use:'buff',buff:'atkup',turns:3,tgt:'ally',desc:'ATK +30% per 3 turni.'},
 pizza:{name:'Pizza a Ruota di Carro',price:60,use:'buff',buff:'prot',turns:3,tgt:'ally',desc:'DIF +50% per 3 turni.'},
 spritz:{name:'Spritz',price:20,use:'buff',buff:'atkup',turns:3,risk:'confuse',tgt:'ally',desc:'ATK +30%... rischio confusione.'},
 carolino:{name:'Acqua del Carolino',price:0,use:'heal',pow:9999,mp:999,tgt:'ally',desc:'Ripristina HP e MP.'},
 panettone:{name:'Panettone Borbonico',price:0,use:'heal',pow:400,tgt:'allies',desc:'Cura 400 HP al gruppo.'},
 roccoco:{name:'Roccocò',price:15,use:'buff',buff:'prot',turns:2,tgt:'ally',desc:'Duro come la pietra: DIF+ per 2 turni.'},
 tombola:{name:'Biglietto Tombola',price:0,use:'none',desc:'Ambo, terno... niente Steam Key.'},
 spartito:{name:'Spartito Antico',price:0,use:'none',key:true,desc:'Uno spartito per mandolino. Qualcuno lo cerca.'},
 stella:{name:'Stella dell\'Albero',price:0,use:'none',key:true,desc:'La stella dell\'albero di Piazza Dante.'},
 pass:{name:'Pass della Sosta',price:0,use:'none',key:true,desc:'Pass Universale della Sosta di Giuvann.'},
 marca:{name:'Marca da Bollo Suprema',price:0,use:'none',key:true,desc:'Da 16 Guil. Apre le porte proibite.'},
};
// equipaggiamento
D.EQUIP={
 excalibur:{name:'Excalibur Borbonica',slot:'w',cls:'cavaliere',atk:12,price:380,desc:'ATK +12'},
 lanciatif:{name:'Lancia dei Tifatini',slot:'w',cls:'dragone',atk:13,price:380,desc:'ATK +13'},
 guantoni:{name:'Guantoni Tatanka',slot:'w',cls:'monaco',atk:11,price:380,desc:'ATK +11'},
 compasso:{name:'Compasso di Van Vitell',slot:'w',cls:'magonero',mag:9,price:380,desc:'MAG +9'},
 bastoneseta:{name:'Bastone della Seta',slot:'w',cls:'magobianco',mag:8,def:3,price:380,desc:'MAG +8, DIF +3'},
 chiave:{name:'Chiave Inglese del Parcheggiatore',slot:'w',cls:'ladro',atk:11,spd:2,price:380,desc:'ATK +11, VEL +2'},
 spiedo:{name:'Spiedo di Nasōn',slot:'w',cls:'*',atk:6,price:150,desc:'ATK +6 (tutti)'},
 cappellino:{name:'Cappellino di Giuvann',slot:'a',def:3,res:['tuono'],price:0,desc:'Resiste alle sanzioni (fulmine).'},
 mantello:{name:'Mantello di San Leucio',slot:'a',mdef:10,def:3,price:260,desc:'Difesa magica +10.'},
 corno:{name:'Corno di Terra Laboris',slot:'a',res:['status'],price:220,desc:'Protegge dalle maledizioni.'},
 scudo91:{name:'Scudo del 1991',slot:'a',def:9,price:0,desc:'DIF +9. Profuma di parquet.'},
 permesso:{name:'Permesso ZTL',slot:'a',res:['tuono'],def:2,price:0,desc:'Protezione da Varco Attivo.'},
 biglietto:{name:'Biglietto Non Obliterato',slot:'a',crit:.12,spd:1,price:0,desc:'Fortuna: critici +12%.'},
 ricevuta:{name:'Ricevuta del Cafè',slot:'a',hp:40,mp:10,price:0,desc:'HP +40, MP +10.'},
 cappellonatale:{name:'Cappello di Natale',slot:'a',cosmetic:'natale',price:0,desc:'Estetico. Molto natalizio.'},
};

// ---------- Nemici ----------
// hp atk def mag mdef spd xp gil ; act: elenco azioni [id,peso]
D.ENEMIES={
 bucavor:{name:'Bucavor',spr:'bucavor',hp:110,atk:15,def:4,mag:6,mdef:4,spd:6,xp:40,gil:30,drop:'mozzarella',act:[['morso',3],['sprofondo',1]]},
 mozzarellan:{name:'Mozzarellan',spr:'mozzarellan',hp:130,atk:15,def:7,mag:12,mdef:6,spd:7,xp:40,gil:35,weak:['fuoco'],drop:'mozzarella',act:[['siero',2],['filatura',1],['morso',2]]},
 piccionazzo:{name:'Piccionazzo',spr:'piccionazzo',hp:90,atk:15,def:4,mag:5,mdef:4,spd:14,xp:30,gil:20,weak:['tuono'],drop:'amaro',act:[['becco',3],['bombardamento',1]]},
 aperitivoro:{name:'Aperitivoro',spr:'aperitivoro',hp:150,atk:18,def:7,mag:8,mdef:6,spd:10,xp:50,gil:40,drop:'spritz',act:[['morso',3],['schiamazzo',1],['brindisi',1]]},
 turistus:{name:'Turistus',spr:'turistus',hp:140,atk:17,def:8,mag:8,mdef:8,spd:9,xp:45,gil:45,drop:'cafe',act:[['morso',3],['selfie',1]]},
 burocrat:{name:'Burocrat',spr:'burocrat',hp:170,atk:18,def:6,mag:14,mdef:22,spd:8,xp:55,gil:40,weak:['fuoco'],drop:'cuoppo',act:[['firma',3],['timbro',2]]},
 pendolaris:{name:'Pendolaris',spr:'pendolaris',hp:150,atk:17,def:8,mag:14,mdef:14,spd:9,xp:55,gil:35,weak:['sacro'],drop:'cafe',act:[['coincidenza',3],['ritardo',1]]},
 luminarion:{name:'Luminarion',spr:'luminarion',hp:150,atk:14,def:8,mag:18,mdef:10,spd:12,xp:55,gil:40,weak:['gelo'],drop:'cafe',act:[['corto',2],['morso',2]]},
 struffolimp:{name:'Struffolimp',spr:'struffolimp',hp:140,atk:16,def:10,mag:10,mdef:8,spd:10,xp:50,gil:35,weak:['fuoco'],drop:'struffoli',act:[['morso',3],['miele',1]]},
 marcyanese:{name:'Marcyanese del Sabato',spr:'marcyanese',hp:180,atk:19,def:9,mag:6,mdef:6,spd:11,xp:60,gil:60,drop:'panuozzo',act:[['carrello',2],['morso',2]]},
 // boss
 ztl:{name:'ZTL-01',spr:'ztl',boss:true,hp:820,atk:21,def:14,mag:20,mdef:12,spd:9,xp:180,gil:200,weak:['tuono'],drop:'permesso',act:[['varco',3],['multa',2],['notifica',1],['ricorso',1]]},
 krampus:{name:'Krampus delle Proroghe',spr:'krampus',boss:true,hp:780,atk:19,def:13,mag:14,mdef:12,spd:11,xp:220,gil:150,weak:['fuoco','sacro'],drop:'corno',act:[['sacco',2],['verga',3],['prorogak',1]]},
 leone:{name:'Leone di Marmo',spr:'leone',boss:true,hp:420,atk:22,def:20,mag:8,mdef:6,spd:10,xp:120,gil:80,act:[['zampata',3],['ruggito',1]]},
 golem:{name:'Golem delle Pratiche Perdute',spr:'golem',boss:true,hp:1500,atk:24,def:18,mag:18,mdef:10,spd:8,xp:300,gil:250,weak:['fuoco'],drop:'marca',act:[['faldone',3],['timbro',2],['allegato',1],['regole',1]]},
 dissestus:{name:'Dissestus',spr:'dissestus',boss:true,hp:1350,atk:22,def:15,mag:21,mdef:14,spd:10,xp:0,gil:0,act:[['disavanzo',3],['riscossione',2],['fondi',1],['ordinanza',1],['proroga',1]]},
 omega:{name:'Dissestus Omega',spr:'omega',boss:true,hp:1900,atk:23,def:15,mag:22,mdef:14,spd:10,xp:0,gil:0,act:[['disavanzo',2],['tassa',2],['ordinanza',1]]},
};
// azioni nemiche
D.EACT={
 morso:{name:null,type:'phys',pow:1},
 sprofondo:{name:'Sprofondamento',type:'phys',pow:1.5},
 siero:{name:'Schizzo di Siero',type:'phys',pow:.9,st:'blind',ch:.4},
 filatura:{name:'Filatura',type:'magic',pow:.8,st:'slow',ch:.5},
 becco:{name:'Beccata',type:'phys',pow:1},
 bombardamento:{name:'Bombardamento Aereo',type:'phys',pow:.9,st:'blind',ch:.6},
 schiamazzo:{name:'Schiamazzo',type:'magic',pow:.6,all:true,st:'confuse',ch:.25},
 brindisi:{name:'Spritz!',type:'healself',pow:.2},
 selfie:{name:'Selfie Abbagliante',type:'magic',pow:.6,st:'blind',ch:.7},
 firma:{name:'Firma Mancante',type:'phys',pow:1.1},
 timbro:{name:'Timbro',type:'phys',pow:.9,st:'slow',ch:.4},
 coincidenza:{name:'Coincidenza Persa',type:'phys',pow:1.1},
 ritardo:{name:'Ritardo',type:'magic',pow:.5,st:'slow',ch:.8},
 corto:{name:'Cortocircuito',type:'magic',pow:.8,all:true,elem:'tuono'},
 miele:{name:'Miele Paralizzante',type:'magic',pow:.5,st:'slow',ch:.7},
 carrello:{name:'Doppio Carrello',type:'phys',pow:.65,hits:2},
 varco:{name:'Varco Attivo',type:'magic',pow:1.1,elem:'tuono'},
 multa:{name:'Multa Retroattiva',type:'phys',pow:1.3},
 notifica:{name:'Mancata Notifica',type:'magic',pow:.5,st:'blind',ch:.7},
 ricorso:{name:'Ricorso Respinto',type:'dispel',pow:0},
 sacco:{name:'Sacco delle Pratiche',type:'phys',pow:1.5},
 verga:{name:'Verga',type:'phys',pow:.7,hits:2},
 prorogak:{name:'Proroga',type:'healself',pow:.15,once:true},
 zampata:{name:'Zampata di Marmo',type:'phys',pow:1.2},
 ruggito:{name:'Ruggito Barocco',type:'magic',pow:.6,all:true},
 faldone:{name:'Faldone',type:'phys',pow:1.35},
 allegato:{name:'Manca l\'allegato B',type:'magic',pow:.4,st:'seal',ch:.8},
 regole:{name:'Cambio Regolamento',type:'rules'},
 disavanzo:{name:'Disavanzo',type:'phys',pow:1.3},
 riscossione:{name:'Riscossione Coattiva',type:'phys',pow:1.0,gil:.05},
 fondi:{name:'Mancanza di Fondi',type:'mpdmg',pow:.3},
 ordinanza:{name:'Nuova Ordinanza',type:'magic',pow:.5,st:'rand',ch:.7},
 proroga:{name:'Proroga',type:'healself',pow:.2,once:true},
 tassa:{name:'Imposta sui Regali',type:'magic',pow:.9,all:true},
};
D.STATUS_NAMES={poison:'Veleno',blind:'Cecità',slow:'Lentezza',sleep:'Sonno',seal:'Sigillo',confuse:'Confusione',prot:'Protezione',atkup:'Forza+',focus:'Concentrato',atkdown:'ATK-',defdown:'DIF-',cover:'Protetto'};

// ---------- Compagni ----------
D.COMPANIONS={
 marko:{name:'Mar-Ko d\'Amor',title:'L\'Immortale',look:{skin:1,hair:'corti',hairColor:'nero',beard:'barba',acc:'nessuno',custom:{a:'#282030',A:'#14101c',c:'#584870',v:'#282030',V:'#14101c',b:'#a02030',p:'#201c28',P:'#100c14',f:'#101010',C:'#181018'}},cls:'civile',weapon:'pugnale',
   s:{hp:200,mp:0,atk:15,def:11,mag:6,spd:12},skill:'pugnali',passive:'immortale',spot:'piazza'},
 auroria:{name:'Auroria Leone',title:'Barda degli Sciacalli',look:{skin:0,hair:'lunghi',hairColor:'castano',acc:'nessuno',custom:{a:'#a040a0',A:'#702070',c:'#f0d050',v:'#a040a0',V:'#702070',b:'#f0d050',p:'#303048',P:'#1c1c30',f:'#301818'}},cls:'civile',weapon:'bastone',
   s:{hp:170,mp:0,atk:12,def:9,mag:14,spd:11},skill:'monologo',spot:'taverna'},
 servillo:{name:'Ser Villō',title:'Maestro delle Maschere',look:{skin:1,hair:'calvo',hairColor:'grigio',beard:'nessuna',acc:'nessuno',custom:{a:'#202028',A:'#101014',c:'#f0f0f0',v:'#202028',V:'#101014',b:'#202028',p:'#202028',P:'#101014',f:'#101010'}},cls:'civile',weapon:'bastone',
   s:{hp:170,mp:0,atk:11,def:10,mag:15,spd:10},skill:'bellezza',spot:'teatro'},
 peppe:{name:'Peppe Ser Villō',title:'Cantore di Avion',look:{skin:1,hair:'ricci',hairColor:'grigio',beard:'barba',acc:'occhiali',custom:{a:'#305878',A:'#1c3850',c:'#e0e0e0',v:'#305878',V:'#1c3850',b:'#6c4424',p:'#282830',P:'#18181c',f:'#201810'}},cls:'civile',weapon:'bastone',
   s:{hp:180,mp:40,atk:11,def:10,mag:16,spd:9},skill:'orchestra',spot:'mercato'},
 kaos:{name:'Kaos',title:'Profeta delle Rime',look:{skin:2,hair:'calvo',hairColor:'nero',beard:'pizzetto',acc:'occhiali',custom:{a:'#383838',A:'#202020',c:'#d03030',v:'#383838',V:'#202020',b:'#d0d0d0',p:'#284068',P:'#182848',f:'#f0f0f0'}},cls:'civile',weapon:'pugni',
   s:{hp:180,mp:0,atk:13,def:10,mag:14,spd:11},skill:'rime',spot:'vicolo'},
 tatanka:{name:'Clementh Tatanka',title:'Monaco di Marcyan',look:{skin:2,hair:'corti',hairColor:'nero',beard:'pizzetto',acc:'nessuno',custom:{a:'#d02828',A:'#901818',c:'#f8f8f8',v:'#e8b080',V:'#c08050',b:'#f8f8f8',p:'#d02828',P:'#901818',f:'#202020'}},cls:'civile',weapon:'pugni',
   s:{hp:230,mp:0,atk:17,def:11,mag:4,spd:12},skill:'montante',spot:'arena'},
 nandor:{name:'Nandor il Gentile',title:'Paladino Bianconero',look:{skin:1,hair:'corti',hairColor:'castano',acc:'nessuno',custom:{a:'#f0f0f0',A:'#b0b0b8',c:'#202020',v:'#f0f0f0',V:'#b0b0b8',b:'#202020',p:'#f0f0f0',P:'#b0b0b8',f:'#202020'}},cls:'civile',weapon:'pugni',
   s:{hp:220,mp:0,atk:14,def:14,mag:6,spd:10},skill:'assist',spot:'piazzad'},
 enzinus:{name:'Enzinus il Diavolo',title:'Dragone Bianconero',look:{skin:1,hair:'spettinati',hairColor:'nero',acc:'fascia',custom:{a:'#202020',A:'#101010',c:'#f0f0f0',v:'#202020',V:'#101010',b:'#f0f0f0',p:'#202020',P:'#101010',f:'#f0f0f0'}},cls:'civile',weapon:'lancia',
   s:{hp:190,mp:0,atk:15,def:10,mag:6,spd:14},skill:'tripla',spot:'stadio'},
};
D.SIMPLE_COMP=['auroria','servillo','nandor','enzinus','kaos'];

// ---------- Casertace (giornale) ----------
D.NEWS=[
 'CLAMOROSO A CASERTAN - La voragine di Corso Trieste raggiunge il livello 12. Residenti esasperati.',
 'ESCLUSIVA - Cristallo spento da tre secoli. Il Consiglio: "Siamo in attesa di chiarimenti".',
 'PAURA SUI TIFATINI - Cinghiale apprende Ultima. Evacuato un villaggio.',
 'REGGIA - Turista chiede informazioni a un parcheggiatore e viene nominato Cavaliere delle Strisce Blu.',
 'VIA FERRANT - Lite per l\'ultimo Spritz. Evocato un drago.',
 'IL CASO - Cantiere terminato nei tempi previsti. Disposta una commissione d\'inchiesta.',
 'INCREDIBILE - Carro delle 7:42 arrivato alle 7:42. Gli esperti parlano di anomalia temporale.',
 'BORBONATALE - Accensione dell\'albero rinviata: manca il parere del Cristallo.',
 'MARCYAN - Carrello del Grande Emporio raggiunge velocità di fuga. I monaci intervengono.',
 'QUARANTADUE MILIONI - Dissestus precisa: "Sono solo le statistiche di base".',
 'VIGILIA - Trovata una Marca da Bollo sotto il presepe. Il Bambinello risulta in regola.',
 'CASERTAN - Cinque amici decidono dove uscire al primo tentativo. L\'Oracolo non conferma.',
];
FC.D=D;
})();
