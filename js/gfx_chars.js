// Final Caserta - sprite dei personaggi a strati (pixel art originale)
(function(){
const FC=window.FC;
// Codici: o contorno, s pelle, S pelle ombra, e occhi, h capelli, H capelli ombra, L capelli luce
// a busto, A busto ombra, c dettaglio busto, v manica, V manica ombra, k mano, b cintura, p gambe, P gambe ombra, f stivali
// C mantello, m metallo, M metallo ombra, r rosso, R rosso scuro, w bianco, g oro, n nero lenti, x pelliccia bianca
const T={
 headDown:[
  '................',
  '.....oooooo.....',
  '....osssssso....',
  '...osssssssso...',
  '...osssssssso...',
  '...osesssseso...',
  '...osesssseso...',
  '...oSssssssSo...',
  '....oSssssSo....'],
 headUp:[
  '................',
  '.....oooooo.....',
  '....osssssso....',
  '...osssssssso...',
  '...osssssssso...',
  '...osssssssso...',
  '...osssssssso...',
  '...oSssssssSo...',
  '....oSSSSSSo....'],
 headSide:[
  '................',
  '......ooooo.....',
  '.....osssssoo...',
  '....osssssssso..',
  '...osssssssssо..',
  '...osesssssSso..',
  '...osesssssSso..',
  '...ossssssssso..',
  '....oSsssssSo...'],
 bodyDown0:[
  '...ovaaaaaavo...',
  '..ovvaccccavvo..',
  '..okVaccccaVko..',
  '...oAbbbbbbAo...',
  '....oppPPppo....',
  '....opPooPpo....',
  '...offo..offo...'],
 bodyDown1:[
  '...ovaaaaaavo...',
  '..ovvaccccavvo..',
  '..okVaccccaVo...',
  '...oAbbbbbbAko..',
  '....oppPPppo....',
  '....opPo.oo.....',
  '...offo.........'],
 bodyUp0:[
  '...ovaaaaaavo...',
  '..ovvaaaaaavvo..',
  '..okVaaaaaaVko..',
  '...oAbbbbbbAo...',
  '....oppPPppo....',
  '....opPooPpo....',
  '...offo..offo...'],
 bodyUp1:[
  '...ovaaaaaavo...',
  '..ovvaaaaaavvo..',
  '..okVaaaaaaVo...',
  '...oAbbbbbbAko..',
  '....oppPPppo....',
  '....opPo.oo.....',
  '...offo.........'],
 bodySide0:[
  '.....oaaaao.....',
  '....oaavvvo.....',
  '....oaaVvko.....',
  '....oAbbbbo.....',
  '....oppPPo......',
  '....oppPPo......',
  '...offoffo......'],
 bodySide1:[
  '.....oaaaao.....',
  '....oaavvvo.....',
  '....oaaVvko.....',
  '....oAbbbbo.....',
  '...opppPPPo.....',
  '..oppo.oPPo.....',
  '.offo...offo....'],
 // battaglia (righe 9..)
 bStand:[
  '....ovaaaaoo....',
  '...ovvaaaaaao...',
  '...ovVaacaaao...',
  '...okVaacaaAo...',
  '...okoAaaaaAo...',
  '....oAbbbbbAo...',
  '....opppppPPo...',
  '....opppoPPPo...',
  '....oppo.oPPo...',
  '....oppo.oPPo...',
  '....oPPo.oPPo...',
  '...offfo.offfo..',
  '...oooo..oooo...'],
 bStrike:[
  '....ovaaaaoo....',
  '.oooovaaaaaao...',
  'okvvvvaacaaao...',
  'okVVVVaacaaAo...',
  '.ooooAaaaaaAo...',
  '....oAbbbbbAo...',
  '....opppppPPo...',
  '...opppo.oPPPo..',
  '..oppo....oPPo..',
  '..oppo....oPPo..',
  '..oPPo.....oPPo.',
  '.offfo.....offfo',
  '.oooo.......oooo'],
 bCast:[
  '..vvoaaaaaoo....',
  '..vvvaaaaaaao...',
  '...oVaacaaaao...',
  '....oVacaaaAo...',
  '....oAaaaaaAo...',
  '....oAbbbbbAo...',
  '....opppppPPo...',
  '....opppoPPPo...',
  '....oppo.oPPo...',
  '....oppo.oPPo...',
  '....oPPo.oPPo...',
  '...offfo.offfo..',
  '...oooo..oooo...'],
 bKneel:[
  '....ovaaaaoo....',
  '...ovvaaaaaao...',
  '...ovVaacaaAo...',
  '...okVaaaaaAo...',
  '...okoAbbbbAo...',
  '...oppppppPPPo..',
  '..oppppoooPPPo..',
  '.offffo..offffo.',
  '.ooooo...ooooo..'],
};
// mantello (Cavaliere) dietro il corpo
const CAPE={
 down:{y:9,g:['..oC........Co..','..oCo......oCo..','..oCo......oCo..','...oo......oo...']},
 up:{y:9,g:['...oCCCCCCCCo...','..oCCCCCCCCCCo..','..oCCCCCCCCCCo..','..oCCCCCCCCCCo..','..ooCCCCCCCCoo..','....oooooooo....']},
 side:{y:9,g:['..........oCo...','.........oCCo...','.........oCCCo..','.........oCCCo..','..........oCCo..','...........oo...']},
 battle:{y:9,g:['...........oCo..','...........oCCo.','...........oCCo.','...........oCCCo','...........oCCCo','...........oCCCo','............oCCo','.............oo.']},
};
// spallacci (Cavaliere) e corna (Dragone) sopra
const PAULD={down:{y:9,g:['..ommo....ommo..','..oMMo....oMMo..']},side:{y:9,g:['....ommmo.......','....oMMMo.......']},battle:{y:9,g:['...ommmo........','...oMMMo........']}};

// CAPELLI: per ogni stile {down,up,side} con y iniziale (puo' essere negativo per i ciuffi)
const HAIR={
 corti:{
  down:{y:1,g:['.....oooooo.....','....ohhhhhho....','...ohhhLhhhho...','...ohhhhhhhho...','...oh......ho...']},
  up:{y:1,g:['.....oooooo.....','....ohhhhhho....','...ohhhLhhhho...','...ohhhhhhhho...','...ohhhhhhhho...','...ohhhhhhhho...','...oHhhhhhhHo...','....oHHHHHHo....']},
  side:{y:1,g:['......ooooo.....','.....ohhhhhoo...','....ohhhLhhhho..','...ohh.hhhhhho..','........hhhho...','.........hhHo...','..........HHo...']}},
 spettinati:{
  down:{y:0,g:['....o.o..o.o....','....ohohhohho...','...ohhhhhhhhho..','..ohhhLhhLhhho..','...ohhhhhhhho...','...ohh....hho...']},
  up:{y:0,g:['....o.o..o.o....','....ohohhohho...','...ohhhhhhhhho..','..ohhhLhhLhhho..','...ohhhhhhhho...','..ohhhhhhhhhho..','...ohhhhhhhho...','...oHhhhhhhHo...','....oHHHHHHo....']},
  side:{y:0,g:['.....o.o.o.o....','.....ohohohoo...','....ohhhhhhhhoo.','...ohhhLhhhhhho.','...oh.hhhhhhho..','........hhhhho..','.........hhhho..','..........HHo...']}},
 lunghi:{
  down:{y:1,g:['.....oooooo.....','....ohhhhhho....','...ohhhLhhhho...','..ohhhhhhhhhho..','..ohh......hho..','..oho......oho..','..oho......oho..','..oho......oho..','..oHo......oHo..','..oHHo....oHHo..','...oo......oo...']},
  up:{y:1,g:['.....oooooo.....','....ohhhhhho....','...ohhhLhhhho...','..ohhhhhhhhhho..','..ohhhhhhhhhho..','..ohhhhhhhhhho..','..ohhhhhhhhhho..','..ohhhhhhhhhho..','..oHhhhhhhhhHo..','..oHHhhhhhhHHo..','...ooHHHHHHoo...']},
  side:{y:1,g:['......ooooo.....','.....ohhhhhoo...','....ohhhLhhhho..','...ohh.hhhhhhho.','.......hhhhhhho.','........hhhhhho.','.........hhhhho.','.........hhhhho.','.........oHHHHo.','..........oHHo..','...........oo...']}},
 cresta:{
  down:{y:-2,g:['.......oo.......','......ohho......','......ohho......','.....ohLLho.....','.....ohhhho.....']},
  up:{y:-2,g:['.......oo.......','......ohho......','......ohho......','.....ohhhho.....','.....ohhhho.....','.....ohhhho.....','.....ohhhho.....','.....oHhhHo.....','......oHHo......']},
  side:{y:-2,g:['........oo......','.......ohho.....','......ohhhho....','......ohLhhhoo..','.......ohhhhho..','.........ohhho..']}},
 codino:{
  down:{y:1,g:['.....oooooo.....','....ohhhhhho....','...ohhhLhhhho...','...ohhhhhhhho...','...oh......ho...']},
  up:{y:1,g:['.....oooooo.....','....ohhhhhho....','...ohhhLhhhho...','...ohhhhhhhho...','...ohhhhhhhho...','...ohhhrrhhhho..','...oHhhhhhhHo...','....oHohhoHo....','......ohho......','......oHHo......','.......oo.......']},
  side:{y:1,g:['......ooooo.....','.....ohhhhhoo...','....ohhhLhhhho..','...ohh.hhhhhhoo.','........hhhhrhho','.........hhHoohho','..........HHo.oHo','..............oo.']}},
 ricci:{
  down:{y:-1,g:['....oo.oo.oo....','...ohhohhohho...','..ohhLhhhhLhho..','..ohhhhhhhhhho..','..ohhhLhhLhhho..','..ohh......hho..','..oho......oho..','...o........o...']},
  up:{y:-1,g:['....oo.oo.oo....','...ohhohhohho...','..ohhLhhhhLhho..','..ohhhhhhhhhho..','..ohhhLhhLhhho..','..ohhhhhhhhhho..','..ohhhhhhhhhho..','..ohhhhhhhhhho..','..oHhhhhhhhhHo..','...oHHhhhhHHo...']},
  side:{y:-1,g:['.....oo.oo.o....','....ohhohhohho..','...ohhLhhhhLhho.','..ohhhhhhhhhhho.','..ohh.hhhLhhhho.','.......hhhhhhho.','........hhhhho..','.........hHHHo..','..........ooo...']}},
 calvo:{down:{y:1,g:[]},up:{y:1,g:[]},side:{y:1,g:[]}},
};
const BEARD={
 nessuna:null,
 pizzetto:{down:{y:7,g:['................','.......hh.......','.......oo.......']},side:{y:7,g:['................','....hh..........','....oo..........']}},
 barba:{down:{y:6,g:['...oh......ho...','...ohh.hh.hho...','....ohhhhhho....','.....oHHHHo.....']},side:{y:6,g:['.........h......','...ohhhhhh......','...ohhhhhho.....','....oHHHHo......']}},
 baffi:{down:{y:7,g:['.....hhhhhh.....']},side:{y:7,g:['...hhhh.........']}},
};
const ACC={
 nessuno:null,
 natale:{
  down:{y:-3,g:['..........ow....','........orrxo...','......orrrrro...','.....orrrrrro...','....oxxxxxxxxo..','...oxxxxxxxxxo..']},
  up:{y:-3,g:['..........ow....','........orrxo...','......orrrrro...','.....orrrrrro...','....oxxxxxxxxo..','...oxxxxxxxxxo..']},
  side:{y:-3,g:['............ow..','..........orrxo.','.......orrrrro..','......orrrrrro..','....oxxxxxxxxo..','...oxxxxxxxxxo..']},
  battle:{y:-3,g:['............ow..','..........orrxo.','.......orrrrro..','......orrrrrro..','....oxxxxxxxxo..','...oxxxxxxxxxo..']}},
 occhiali:{down:{y:5,g:['...onnnoonnno...']},up:{y:5,g:['...o........o...']},side:{y:5,g:['...onnno.oo.....']},battle:{y:5,g:['...onnno.oo.....']}},
 fascia:{down:{y:3,g:['...orrrrrrrro...']},up:{y:3,g:['...orrrrrrrro...','.........oRo....','..........oRo...']},side:{y:3,g:['...orrrrrrrrrRo.','.............oRo']},battle:{y:3,g:['...orrrrrrrrrRo.','.............oRo']}},
 mago:{
  down:{y:-5,g:['.........o......','........oao.....','.......oaao.....','......oaaaao....','......oaaaao....','.....oaaaaaao...','....oAaaaaaaAo..','..ooAAAAAAAAAAoo','.oAAAAAAAAAAAAAo','..oooooooooooo..']},
  up:{y:-5,g:['.........o......','........oao.....','.......oaao.....','......oaaaao....','......oaaaao....','.....oaaaaaao...','....oAaaaaaaAo..','..ooAAAAAAAAAAoo','.oAAAAAAAAAAAAAo','..oooooooooooo..']},
  side:{y:-5,g:['...........o....','..........oao...','.........oaao...','........oaaaao..','.......oaaaaao..','......oaaaaaaao.','.....oAaaaaaaAo.','..ooAAAAAAAAAAAo','.oAAAAAAAAAAAAAo','..oooooooooooooo']},
  battle:{y:-5,g:['...........o....','..........oao...','.........oaao...','........oaaaao..','.......oaaaaao..','......oaaaaaaao.','.....oAaaaaaaAo.','..ooAAAAAAAAAAAo','.oAAAAAAAAAAAAAo','..oooooooooooooo']}},
 coppola:{ // cappellino (Giuvann)
  down:{y:0,g:['....oooooooo....','...obbbbbbbbo...','..obbbbbbbbbbo..','..oBBBBBBBBBBo..','.....oooooo.....']},
  up:{y:0,g:['....oooooooo....','...obbbbbbbbo...','..obbbbbbbbbbo..','..oBBBBBBBBBBo..']},
  side:{y:0,g:['.....oooooo.....','....obbbbbbo....','...obbbbbbbbo...','.ooBBBBBBBBBo...','oBBBBo..........','.oooo...........']},
  battle:{y:0,g:['.....oooooo.....','....obbbbbbo....','...obbbbbbbbo...','.ooBBBBBBBBBo...','oBBBBo..........','.oooo...........']}},
 corona:{
  down:{y:-2,g:['....o.o..o.o....','...ogogoogogo...','...oggggggggo...','...ogrggggrgo...']},
  up:{y:-2,g:['....o.o..o.o....','...ogogoogogo...','...oggggggggo...','...ogggggggggo..']},
  side:{y:-2,g:['.....o.o.o.o....','....ogogogogo...','....oggggggggo..','....ogrgggrggo..']},
  battle:{y:-2,g:['.....o.o.o.o....','....ogogogogo...','....oggggggggo..','....ogrgggrggo..']}},
 elmo:{ // vigile/guardia
  down:{y:0,g:['.....oooooo.....','....owwwwwwo....','...owwwwwwwwo...','...oMMMMMMMMo...','...oo......oo...']},
  up:{y:0,g:['.....oooooo.....','....owwwwwwo....','...owwwwwwwwo...','...owwwwwwwwo...','...oMMMMMMMMo...']},
  side:{y:0,g:['......oooooo....','.....owwwwwwo...','....owwwwwwwwo..','..oMMMMMMMMMMo..','..oooo..........']},
  battle:{y:0,g:['......oooooo....','.....owwwwwwo...','....owwwwwwwwo..','..oMMMMMMMMMMo..','..oooo..........']}},
 cuoco:{ // cappello da pizzaiolo
  down:{y:-4,g:['....oooooooo....','...owwwwwwwwo...','...owwwwwwwwo...','...owwwwwwwwo...','....owwwwwwo....','....oxxxxxxo....']},
  up:{y:-4,g:['....oooooooo....','...owwwwwwwwo...','...owwwwwwwwo...','...owwwwwwwwo...','....owwwwwwo....','....oxxxxxxo....']},
  side:{y:-4,g:['.....oooooooo...','....owwwwwwwwo..','....owwwwwwwwo..','....owwwwwwwwo..','.....owwwwwwo...','.....oxxxxxxo...']},
  battle:{y:-4,g:['.....oooooooo...','....owwwwwwwwo..','....owwwwwwwwo..','....owwwwwwwwo..','.....owwwwwwo...','.....oxxxxxxo...']}},
 velo:{ // velo/foulard
  down:{y:1,g:['.....oooooo.....','....orrrrrro....','...orrrrrrrro...','...orrrrrrrro...','...or......ro...','...or......ro...','...oR......Ro...','..oRR......RRo..']},
  up:{y:1,g:['.....oooooo.....','....orrrrrro....','...orrrrrrrro...','...orrrrrrrro...','...orrrrrrrro...','...orrrrrrrro...','...oRrrrrrrRo...','..oRRRRRRRRRRo..']},
  side:{y:1,g:['......oooooo....','.....orrrrrro...','....orrrrrrrro..','...orr.rrrrrro..','........rrrrro..','........rrrrro..','........RRRRRo..','.......oRRRRRo..']},
  battle:{y:1,g:['......oooooo....','.....orrrrrro...','....orrrrrrrro..','...orr.rrrrrro..','........rrrrro..','........rrrrro..','........RRRRRo..','.......oRRRRRo..']}},
};

// --------- palette ---------
const SKINS=[['#fcd8b4','#dca07c'],['#f0b888','#c88454'],['#dca070','#a8703c'],['#b87848','#86502c'],['#8a5434','#5e341c']];
const HAIRS={nero:['#302838','#18141c','#585068'],castano:['#784424','#4c2810','#a86c3c'],biondo:['#f4cc58','#c09030','#fff2a8'],rosso:['#d84c24','#90280c','#f48858'],
  grigio:['#b4b4c0','#7c7c88','#e8e8f0'],blu:['#3c5cd0','#20308c','#78a8f4'],rosa:['#f474b4','#b04080','#ffb8dc'],verde:['#48a850','#286c30','#88d888'],bianco:['#e8e8f0','#a8a8b8','#ffffff']};
// colori per classe: [a,A,c,v,V,b,p,P,f,C]
const OUTFITS={
  cavaliere:[
    {name:'Argento',a:'#c8d0e0',A:'#8890a8',c:'#e8eef8',v:'#a8b0c8',V:'#707890',b:'#d8b040',p:'#303860',P:'#20284c',f:'#585870',C:'#c02830',m:'#e0e8f0',M:'#9098b0'},
    {name:'Borbonico',a:'#3050b8',A:'#203080',c:'#f0d060',v:'#c8d0e0',V:'#8890a8',b:'#f0d060',p:'#e8e8f0',P:'#a8a8b8',f:'#383840',C:'#f0f0f8',m:'#f0d060',M:'#b09030'},
    {name:'Rubino',a:'#b82838',A:'#801820',c:'#f0c048',v:'#a8b0c8',V:'#707890',b:'#f0c048',p:'#383040',P:'#201c28',f:'#484050',C:'#282030',m:'#e0e8f0',M:'#9098b0'},
    {name:'Ossidiana',a:'#484058',A:'#282438',c:'#9070c8',v:'#585068',V:'#383048',b:'#9070c8',p:'#282438',P:'#181420',f:'#202020',C:'#6838a0',m:'#a8a0c0',M:'#686080'}],
  dragone:[
    {name:'Viola',a:'#6848a8',A:'#40287c',c:'#a888e0',v:'#40287c',V:'#281858',b:'#d8b040',p:'#403060',P:'#281c44',f:'#282030',C:'#6848a8',m:'#c0c8d8',M:'#808898'},
    {name:'Smeraldo',a:'#289878',A:'#186850',c:'#68d8b0',v:'#186850',V:'#0c4834',b:'#d8b040',p:'#284838',P:'#183024',f:'#202820',C:'#289878',m:'#c0c8d8',M:'#808898'},
    {name:'Cremisi',a:'#c03838',A:'#882020',c:'#f08070',v:'#882020',V:'#581010',b:'#303030',p:'#402828',P:'#281818',f:'#201818',C:'#c03838',m:'#c0c8d8',M:'#808898'},
    {name:'Rossoblù',a:'#c82838',A:'#901828',c:'#2848c0',v:'#2848c0',V:'#183090',b:'#f0f0f0',p:'#203080',P:'#142060',f:'#202020',C:'#c82838',m:'#c0c8d8',M:'#808898'}],
  monaco:[
    {name:'Zafferano',a:'#e88828',A:'#b05c10',c:'#f8b860',v:'#e88828',V:'#b05c10',b:'#302020',p:'#f0e8d0',P:'#c8b898',f:'#604030',C:'#e88828'},
    {name:'Tatanka',a:'#d82828',A:'#981818',c:'#f8f8f8',v:'#d82828',V:'#981818',b:'#f8f8f8',p:'#303030',P:'#181818',f:'#c02020',C:'#d82828'},
    {name:'Bianconero',a:'#f0f0f0',A:'#a8a8b0',c:'#202020',v:'#f0f0f0',V:'#a8a8b0',b:'#202020',p:'#202020',P:'#101010',f:'#f0f0f0',C:'#f0f0f0'},
    {name:'Giada',a:'#38a060',A:'#206c3c',c:'#90e0a0',v:'#38a060',V:'#206c3c',b:'#e0c040',p:'#f0e8d0',P:'#c8b898',f:'#604030',C:'#38a060'}],
  magonero:[
    {name:'Notte',a:'#3048b0',A:'#1c2c78',c:'#5870d8',v:'#3048b0',V:'#1c2c78',b:'#e8c840',p:'#3048b0',P:'#1c2c78',f:'#6a4020',C:'#3048b0'},
    {name:'Vesuvio',a:'#b03018',A:'#781c0c',c:'#e86030',v:'#b03018',V:'#781c0c',b:'#202020',p:'#b03018',P:'#781c0c',f:'#202020',C:'#b03018'},
    {name:'Abisso',a:'#402868',A:'#281840',c:'#7050a8',v:'#402868',V:'#281840',b:'#d0d0d8',p:'#402868',P:'#281840',f:'#202020',C:'#402868'},
    {name:'Bosco',a:'#3c7030',A:'#244818',c:'#6ca058',v:'#3c7030',V:'#244818',b:'#c89038',p:'#3c7030',P:'#244818',f:'#5a3818',C:'#3c7030'}],
  magobianco:[
    {name:'Seta',a:'#f4f4f8',A:'#b8b8c8',c:'#d83040',v:'#f4f4f8',V:'#b8b8c8',b:'#d83040',p:'#f4f4f8',P:'#b8b8c8',f:'#a07040',C:'#f4f4f8'},
    {name:'Celeste',a:'#d8ecfc',A:'#98b0d0',c:'#3878d8',v:'#d8ecfc',V:'#98b0d0',b:'#3878d8',p:'#d8ecfc',P:'#98b0d0',f:'#806040',C:'#d8ecfc'},
    {name:'Rosa',a:'#fce0ec',A:'#d0a0b8',c:'#e04890',v:'#fce0ec',V:'#d0a0b8',b:'#e04890',p:'#fce0ec',P:'#d0a0b8',f:'#906050',C:'#fce0ec'},
    {name:'Avorio',a:'#f4ecd0',A:'#c8b890',c:'#c89820',v:'#f4ecd0',V:'#c8b890',b:'#38a060',p:'#f4ecd0',P:'#c8b890',f:'#806040',C:'#f4ecd0'}],
  ladro:[
    {name:'Bosco',a:'#3c8838',A:'#245820',c:'#d03030',v:'#3c8838',V:'#245820',b:'#6c4420',p:'#5c4030',P:'#3c2818',f:'#3c2818',C:'#3c8838'},
    {name:'Notte',a:'#303848',A:'#1c2030',c:'#c8c8d8',v:'#303848',V:'#1c2030',b:'#585060',p:'#282830',P:'#18181c',f:'#18181c',C:'#303848'},
    {name:'Strisce Blu',a:'#2858c8',A:'#183890',c:'#f0f0f0',v:'#2858c8',V:'#183890',b:'#f0d040',p:'#303040',P:'#1c1c28',f:'#202020',C:'#2858c8'},
    {name:'Cuoio',a:'#a8683c',A:'#704020',c:'#e8c070',v:'#a8683c',V:'#704020',b:'#402818',p:'#504034',P:'#302418',f:'#302418',C:'#a8683c'}],
  civile:[
    {a:'#c05050',A:'#883030',c:'#e8a0a0',v:'#c05050',V:'#883030',b:'#402820',p:'#384060',P:'#242c44',f:'#302020'}],
};
const BASEPAL={o:'#181018',e:'#181018',w:'#f8f8f8',x:'#f0f0f0',r:'#d02830',R:'#8c1820',g:'#f0c840',n:'#202838',m:'#d0d8e8',M:'#8890a8'};

function palFor(look,cls){
  const sk=look.skinC||SKINS[look.skin||0]; const hr=HAIRS[look.hairColor]||HAIRS.nero;
  let out;
  if(look.custom) out=Object.assign({},look.custom);
  else { const list=OUTFITS[cls]||OUTFITS.civile; out=Object.assign({},list[(look.outfit||0)%list.length]); }
  const p=Object.assign({},BASEPAL,out,{s:sk[0],S:sk[1],h:hr[0],H:hr[1],L:hr[2]});
  if(cls==='monaco' && !look.custom){ p.v=sk[0]; p.V=sk[1]; }
  if(look.bcol){ p.b=look.bcol[0]; p.B=look.bcol[1]; } if(!p.B) p.B=shade(p.b||'#3050b0');
  if(look.acc==='coppola'&&!look.bcol){ p.b='#2c58c8'; p.B='#183890'; }
  if(look.acc==='mago'){ p.a2=p.a; }
  return p;
}
function shade(hex){ const n=parseInt(hex.slice(1),16); const r=(n>>16)*.65|0,g=((n>>8)&255)*.65|0,b=(n&255)*.65|0; return '#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1); }

function paint(ctx,grid,ox,oy,pal,flip,w){
  for(let y=0;y<grid.length;y++){ const row=grid[y];
    for(let x=0;x<row.length;x++){ const ch=row[x]; if(ch==='.'||ch===' ') continue;
      let col=pal[ch]; if(ch==='а'||ch==='о'||ch==='с') col=pal.o; if(!col) continue;
      const px=flip?ox+(w-1-x):ox+x; ctx.fillStyle=col; ctx.fillRect(px,oy+y,1,1); } }
}
// pulizia: sostituisce cirillici eventualmente digitati per errore
function fixGrid(g){ return g.map(r=>r.replace(/[оо]/g,'o').replace(/[сс]/g,'s')); }
for(const k in T) T[k]=fixGrid(T[k]);

const TOP=6; // margine sopra per cappelli/ciuffi
function drawHero(ctx,look,cls,view,frame,ox,oy){
  // view: down/up/side ; frame 0/1
  const pal=palFor(look,cls);
  const head=view==='down'?T.headDown:view==='up'?T.headUp:T.headSide;
  const body=T['body'+(view==='down'?'Down':view==='up'?'Up':'Side')+frame];
  const hasCape=cls==='cavaliere'&&!look.noCape;
  if(hasCape && view==='up'){ /* mantello sopra il corpo */ }
  if(hasCape && view!=='up') paint(ctx,CAPE[view].g,ox,oy+TOP+CAPE[view].y,pal);
  paint(ctx,body,ox,oy+TOP+9,pal);
  if(hasCape && view==='up') paint(ctx,CAPE.up.g,ox,oy+TOP+CAPE.up.y,pal);
  if(cls==='cavaliere' && view!=='up') paint(ctx,PAULD[view==='down'?'down':'side'].g,ox,oy+TOP+PAULD[view==='down'?'down':'side'].y,pal);
  paint(ctx,head,ox,oy+TOP,pal);
  const hs=HAIR[look.hair||'corti']||HAIR.corti; const hv=hs[view];
  const acc=ACC[look.acc]; const hideHair=acc&&(look.acc==='velo');
  if(hv&&!hideHair) paint(ctx,hv.g,ox,oy+TOP+hv.y,pal);
  const bd=BEARD[look.beard]; if(bd && view!=='up'){ const b=bd[view==='down'?'down':'side']; paint(ctx,b.g,ox,oy+TOP+b.y,pal); }
  if(acc){ const a=acc[view]; if(a) paint(ctx,a.g,ox,oy+TOP+a.y,look.acc==='mago'?Object.assign({},pal,hatPal(pal,cls)):pal); }
}
function hatPal(pal,cls){ if(cls==='magonero'||cls==='magobianco') return {a:pal.a,A:pal.A}; return {a:'#3048b0',A:'#1c2c78'}; }

// ---------- armi in battaglia ----------
const WEAP={
  spada:{strike:['oooooooooo.....','ommmmmmmmmogo..','oMMMMMMMMMogoo.','oooooooooo.oo..'],up:['.o.','omo','omo','omo','omo','omo','omo','oMo','ogo','oog','.o.']},
  lancia:{strike:['.oo..............','ommoooooooooooo..','oMmbbbbbbbbbbbo..','.oo.ooooooooooo..'],up:['.o.','omo','oMo','obo','obo','obo','obo','obo','obo','obo','obo','obo','.o.']},
  pugni:{strike:['.oo.','okko','okko','.oo.'],up:[]},
  verga:{strike:['.ooo.........','orgro........','ogrgooooooooo','.ooobbbbbbbbo','....ooooooooo'],up:['.ooo.','orgro','ogrgo','.oho.','.obo.','.obo.','.obo.','.obo.','.obo.','..o..']},
  bastone:{strike:['.oo..........','owwooooooooo.','owwobbbbbbbbo','.oo.ooooooooo'],up:['.oo.','owwo','owwo','.oo.','.bo.','.bo.','.bo.','.bo.','.bo.','.o..']},
  pugnale:{strike:['ooooo...','ommmmogo','oMMMMogo','ooooo.o.'],up:['.o.','omo','omo','oMo','ogo','.o.']},
};
const CLASS_WEAPON={cavaliere:'spada',dragone:'lancia',monaco:'pugni',magonero:'verga',magobianco:'bastone',ladro:'pugnale'};

function drawBattle(ctx,look,cls,pose,ox,oy){
  // canvas 32x40: corpo a (8,8)
  const pal=Object.assign(palFor(look,cls),{b2:'#8a5a30'}); pal.bb='#8a5a30';
  const X=ox+8, Y=oy+8;
  const hasCape=cls==='cavaliere';
  let body=pose==='strike'?T.bStrike:(pose==='cast'||pose==='windup'||pose==='victory')?T.bCast:pose==='kneel'?T.bKneel:T.bStand;
  let hy=Y; if(pose==='kneel') hy=Y+4;
  if(hasCape) paint(ctx,CAPE.battle.g,X,(pose==='kneel'?Y+4:Y)+CAPE.battle.y,pal);
  paint(ctx,body,X,(pose==='kneel'?Y+4:Y)+9,pal);
  if(cls==='cavaliere') paint(ctx,PAULD.battle.g,X,(pose==='kneel'?Y+4:Y)+PAULD.battle.y,pal);
  paint(ctx,T.headSide,X,hy,pal);
  const hs=HAIR[look.hair||'corti']||HAIR.corti; const acc=ACC[look.acc];
  if(!(look.acc==='velo')) paint(ctx,hs.side.g,X,hy+hs.side.y,pal);
  const bd=BEARD[look.beard]; if(bd) paint(ctx,bd.side.g,X,hy+bd.side.y,pal);
  if(acc){ const a=acc.battle||acc.side; paint(ctx,a.g,X,hy+a.y,look.acc==='mago'?Object.assign({},pal,hatPal(pal,cls)):pal); }
  // arma
  const w=WEAP[look.weapon||CLASS_WEAPON[cls]];
  const wp=Object.assign({},pal,{b:'#8a5a30',m:'#e8eef8',M:'#98a0b8',g:'#f0c840',h:pal.h});
  if(w){
    if(pose==='strike' && w.strike.length){ const g=w.strike; paint(ctx,g,X-g[0].length+1,Y+10,wp); }
    if((pose==='windup'||pose==='victory') && w.up.length){ paint(ctx,w.up,X+1,Y+9-w.up.length+1,wp); }
  }
}

// ---------- cache ----------
const cache={};
FC.Chars={
  SKINS,HAIRS,OUTFITS,HAIR,BEARD,ACC,CLASS_WEAPON,TOP,OX:0,OY:TOP+4,
  key(look,cls){ return JSON.stringify([look,cls]); },
  // sprite di campo: {down:[c0,c1], up:[...], left:[...], right:[...]} canvas 16x22
  field(look,cls){
    const k='f'+this.key(look,cls); if(cache[k]) return cache[k];
    const res={};
    for(const view of ['down','up','side']){
      const frames=[];
      for(let f=0;f<2;f++){ const [c,x]=FC.makeCanvas(16,16+TOP); drawHero(x,look,cls,view,f,0,0); frames.push(c); }
      // camminata: 0,1,0,1-specchiato (giu/su)
      if(view!=='side'){ const [m,mx]=FC.makeCanvas(16,16+TOP); mx.translate(16,0); mx.scale(-1,1); mx.drawImage(frames[1],0,0); frames.push(m); }
      res[view]=frames;
    }
    res.left=res.side;
    res.right=res.side.map(c=>{ const [m,mx]=FC.makeCanvas(16,16+TOP); mx.translate(16,0); mx.scale(-1,1); mx.drawImage(c,0,0); return m; });
    return cache[k]=res;
  },
  battle(look,cls){
    const k='b'+this.key(look,cls); if(cache[k]) return cache[k];
    const res={};
    for(const pose of ['stand','strike','cast','windup','kneel','victory']){ const [c,x]=FC.makeCanvas(32,40); drawBattle(x,look,cls,pose,0,0); res[pose]=c; }
    // KO: sdraiato
    const [d,dx]=FC.makeCanvas(32,40); dx.translate(4,34); dx.rotate(-Math.PI/2); dx.globalAlpha=1; dx.drawImage(res.kneel,-4,-6); res.dead=d;
    return cache[k]=res;
  },
  // ritratto (testa grande) per menu
  portrait(look,cls){
    const k='p'+this.key(look,cls); if(cache[k]) return cache[k];
    const [c,x]=FC.makeCanvas(16,16+TOP); drawHero(x,look,cls,'down',0,0,0); return cache[k]=c;
  },
  pal:palFor,
};
})();
