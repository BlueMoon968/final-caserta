// Final Caserta - mostri (comuni disegnati a mano + boss generati)
(function(){
const FC=window.FC;
const M={};
function grid(id,g,pal){ const w=Math.max(...g.map(r=>r.length)), h=g.length; const [c,x]=FC.makeCanvas(w,h);
  g.forEach((r,yy)=>{ for(let xx=0;xx<r.length;xx++){ const col=pal[r[xx]]; if(col){ x.fillStyle=col; x.fillRect(xx,yy,1,1);} } }); M[id]=c; return c; }
const O='#181018';
grid('bucavor',[
'................................',
'.....oooooooooooooooooooo.......',
'...ooaaaanaaaaaaaanaaaaaaoo.....',
'..oaaAaaaaaanaaaaaaaaaAaaaao....',
'.oaanaaaoooooooooooooaaanaaao...',
'.oaaaaoodddddddddddddooaaaaao...',
'oaanaodwdwdwdwdwdwdwdddoaanaao..',
'oaaaaodddrrddddddddrrddoaaaao...',
'oaaaaodddRrddddddddRrddoaaaao...',
'oanaaoddddddddddddddddddoaaao...',
'oaaaaoddwdwdwdwdwdwdwdddoaanao..',
'.oaaaaooddddddddddddddooaaaao...',
'.oaanaaaooooooooooooooaaaaaao...',
'..oAaaaaaaaanaaaaaaaaanaaAao....',
'...ooAAAAAAAAAAAAAAAAAAAAoo.....',
'.....oooooooooooooooooooo.......',
],{o:O,a:'#606068',A:'#404048',n:'#7c7c84',d:'#101014',w:'#f0f0e8',r:'#ff3030',R:'#a01010'});
grid('mozzarellan',[
'............oo..............',
'...........oggo.............',
'..........oggGo.............',
'.......oooooGooooo..........',
'.....oowwwwwwwwwwwoo........',
'....owwwwwwwwwwwwwwwo.......',
'...owwwwLLwwwwwwwwwwwo......',
'..owwwwLLwwwwwwwwwwwwwo.....',
'..owwwwwwwwwwoowwwoowwo.....',
'.owwwwwwwwwwwoewwwoewwwo....',
'.owwwwwwwwwwwwwwwwwwwwwo....',
'.owwwwwwwwwwwwwwwwwwwwwo....',
'.owwwwwwwwwwwwwwwwoooowo....',
'.oWwwwwwwwwwwwwwwwwwwwWo....',
'..oWwwwwwwwwwwwwwwwwwWo.....',
'..oWWwwwwwwwwwwwwwwwWWo.....',
'.cooWWWWWWWWWWWWWWWWooc.....',
'cccccoooooooooooooocccc.....',
'.cccccccccccccccccccccc.....',
],{o:O,w:'#f8f8f0',W:'#c8c8c0',L:'#ffffff',g:'#40b040',G:'#207020',e:'#202020',c:'#c03030'});
grid('piccionazzo',[
'........................',
'..............ooo.......',
'.............osssoo.....',
'............ossesoyo....',
'............osssssyyo...',
'.........ooonnnsoo......',
'.......oossnnmnso.......',
'.....oosssssnnso........',
'...oossssSSssssso.......',
'..osssSSSSssssssso......',
'.oSSSSSsssssswsso.......',
'oSSSoSSSSSSssssso.......',
'.oo..ooSSSSSSSso........',
'.......ooooooo..........',
'.........oy..oy.........',
'........oyyo.oyyo.......',
],{o:O,s:'#a8a8b8',S:'#787888',n:'#48a080',m:'#9060c0',y:'#e08830',e:'#e02020',w:'#e8e8f0'});
grid('burocrat',[
'.......oooooooooo.......',
'.....oowwwwwwwwwwoo.....',
'....owwwwwwwwwwwwwwo....',
'...owwlllllllllwwwwwo...',
'...owwwwwwwwwwwwwwwwo...',
'...owwllllllllwoowwwo...',
'...owwwwwwwwwwoeowwwo...',
'...owwlllllllwwoowwwo...',
'...owwwwwwwwwwwwwwwwo...',
'..oowwlllllllllwwwwwo...',
'.okkowwwwwwwwwwwrrwwo...',
'okrrkowwllllllwwrrwwo...',
'okrrkowwwwwwwwwwwwwo....',
'.okkoowwllllllwwwwwo....',
'.....owwwwwwwwwwwwo.....',
'.....owWwwWwwWwwWwo.....',
'.....oWoWWoWWoWWoWo.....',
'......o.oo.oo.oo.o......',
],{o:O,w:'#f4f0e0',W:'#c8c0a8',l:'#8890a8',e:'#e02020',k:'#6c4424',r:'#c02028'});
grid('pendolaris',[
'.......oooooooooo.......',
'.....oowwwwwwwwwwoo.....',
'....owwwwwwwwwwwwwwo....',
'...owwwwwwwwwwwwwwwwo...',
'...owwooowwwwooowwwwo...',
'...owwoeowwwwoeowwwwo...',
'...owwooowwwwooowwwwo...',
'...owwwwwwwwwwwwwwwwo...',
'...owwwwwoooooowwwwwo...',
'..oowwwwwwwwwwwwwwwwo...',
'.ottowwwwwwwwwwwwwwwo...',
'ottttowwwwwwwwwwwwwwo...',
'ottttowwwwwwwwwwwwwo....',
'.oooowwwwwwwwwwwwwwo....',
'.....owwwwwwwwwwwwo.....',
'.....owWwwWwwWwwWwo.....',
'.....oWoWWoWWoWWoWo.....',
'......o.oo.oo.oo.o......',
],{o:O,w:'#b8d8f0',W:'#7898c0',e:'#f0f040',t:'#f8e8a0'});
// Luminarion e Struffolimp procedurali
(function(){ const [c,x]=FC.makeCanvas(40,28); const cols=['#ff5050','#ffe050','#50b0ff','#ffffff','#60ff80'];
  for(let i=0;i<36;i++){ const yy=14+Math.round(Math.sin(i/36*Math.PI*2.5)*8); x.fillStyle='#284028'; x.fillRect(i,yy,1,2); if(i%4===1){ x.fillStyle=O; x.fillRect(i-1,yy+1,4,5); x.fillStyle=cols[(i/4|0)%5]; x.fillRect(i,yy+2,2,3); x.fillStyle='#ffffffa0'; x.fillRect(i,yy+2,1,1);} }
  x.fillStyle=O; x.fillRect(32,2,8,9); x.fillStyle='#f8e8a0'; x.fillRect(33,3,6,7); x.fillStyle='#e02020'; x.fillRect(34,5,1,2); x.fillRect(37,5,1,2); x.fillStyle='#ffff80'; x.fillRect(35,0,2,3); M.luminarion=c; })();
(function(){ const [c,x]=FC.makeCanvas(32,30); const balls=[[16,8],[9,13],[23,13],[13,19],[20,19],[8,22],[24,22],[16,24]];
  balls.forEach(([a,b])=>{ x.fillStyle=O; x.beginPath(); x.arc(a,b,5.5,0,7); x.fill(); });
  balls.forEach(([a,b])=>{ x.fillStyle='#d88830'; x.beginPath(); x.arc(a,b,4.5,0,7); x.fill(); x.fillStyle='#f8c060'; x.fillRect(a-2,b-3,2,2); });
  const sp=['#ff4080','#40c0ff','#ffe040','#80ff80','#ffffff']; for(let i=0;i<22;i++){ x.fillStyle=sp[i%5]; x.fillRect(4+((i*37)%24),4+((i*53)%22),1,1); }
  x.fillStyle='#fff'; x.fillRect(12,6,3,3); x.fillRect(18,6,3,3); x.fillStyle='#000'; x.fillRect(14,7,1,2); x.fillRect(20,7,1,2); x.fillStyle='#802010'; x.fillRect(14,11,5,1);
  x.fillStyle='#f0b040'; x.globalAlpha=.6; x.fillRect(6,27,20,2); M.struffolimp=c; })();

// umanoidi costruiti con il sistema a strati (girati a destra)
function human(id,look,cls){ const b=FC.Chars.battle(look,cls); const [c,x]=FC.makeCanvas(32,40); x.translate(32,0); x.scale(-1,1); x.drawImage(b.stand,0,0); M[id]=c; M[id+'_hit']=c; }
function makeHumans(){
  human('turistus',{skin:0,hair:'corti',hairColor:'biondo',acc:'occhiali',custom:{a:'#f05890',A:'#b03060',c:'#f8e048',v:'#f05890',V:'#b03060',b:'#806040',p:'#e8d8a8',P:'#b8a878',f:'#f0f0f0'}},'civile');
  human('aperitivoro',{skinC:['#80c050','#508830'],hair:'cresta',hairColor:'nero',custom:{a:'#303038',A:'#18181c',c:'#f08020',v:'#303038',V:'#18181c',b:'#f08020',p:'#303048',P:'#18182c',f:'#202020'}},'civile');
  human('marcyanese',{skin:2,hair:'corti',hairColor:'nero',acc:'coppola',bcol:['#202020','#101010'],custom:{a:'#2040a0',A:'#102060',c:'#f0f0f0',v:'#2040a0',V:'#102060',b:'#f0f0f0',p:'#2040a0',P:'#102060',f:'#f0f0f0'}},'civile');
}
// boss da immagine
const BOSS_FILES={ztl:'ztl.png',golem:'golem.png',dissestus:'dissestus.png',omega:'omega.png',krampus:'krampus.png',leone:'lion.png'};
FC.Monsters={
  M,
  async load(){ makeHumans(); for(const k in BOSS_FILES){ const im=await FC.loadImg('assets/sc/'+BOSS_FILES[k]); if(im){ const [c,x]=FC.makeCanvas(im.width,im.height); x.drawImage(im,0,0); M[k]=c; } } },
  get(id){ return M[id]||M.bucavor; },
  // versione bianca per il lampeggio colpito
  white(id){ const k='_w'+id; if(M[k]) return M[k]; const s=this.get(id); const [c,x]=FC.makeCanvas(s.width,s.height); x.drawImage(s,0,0); x.globalCompositeOperation='source-atop'; x.fillStyle='#fff'; x.fillRect(0,0,s.width,s.height); return M[k]=c; },
};
})();
