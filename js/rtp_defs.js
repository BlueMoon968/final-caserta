// Final Caserta - corrispondenza tra i tile del gioco e i chipset OpenRTP (finalbossblues, CC0)
(function(){
const FC=window.FC, R=FC.RTP, D=R.DEF, P=R.PROPS;
const ex=n=>({ex:n});
Object.assign(D,{
  // --- terreni esterni ---
  grass:     {s:'ext',t:[1,10],v:[[1,9],[0,10],[2,9]],vr:5,deco:[['ext',18,11],['ext',21,13]],dr:13},
  grass2:    {s:'ext',a:[3,8],edge:['grass','dirt','snowgrass','fence','cobble']},
  dirt:      {s:'ext',a:[0,12],edge:['grass','grass2','hedge','snowgrass','fence']},
  cobble:    {s:'ext',a:[9,4],edge:['grass','grass2','hedge','dirt','fence','snowgrass']},
  walk:      {s:'ext',t:[12,11]},
  snowgrass: {s:'wld',a:[9,4],edge:['grass','grass2']},
  hedge:     {s:'int',a:[0,12]},
  fence:     {s:'ext',transparent:1,base:'grass',o:[['ext',19,13]]},
  water:     {s:'ext',f:[[0,5],[1,5],[2,5]]},
  stone:     {s:'ext',t:[12,9]},
  // città moderna disegnata con pxl
  asphalt:   {pr:'asphalt'}, park:{pr:'park'}, parkT:{pr:'parkT'}, cross:{pr:'cross'}, curb:{pr:'curb'},
  // --- palazzi ---
  wallY:ex('wallY'), winY:ex('winY'), winbY:ex('winbY'), wallYbase:ex('wallYbase'), doorY:ex('doorY'), shopY:ex('shopY'),
  wallP:ex('wallP'), winP:ex('winP'), winbP:ex('winbP'), wallPbase:ex('wallPbase'), doorP:ex('doorP'), shopP:ex('shopP'),
  wallW:ex('wallW'), winW:ex('winW'), winbW:ex('winbW'), wallWbase:ex('wallWbase'), doorW:ex('doorW'), shopW:ex('shopW'),
  roof:ex('roof'), roofE:ex('roofE'), roofG:ex('roofG'),
  regWall:ex('regWall'), regWin:ex('regWin'), regWinL:ex('regWinL'), regCol:ex('regCol'), regTop:ex('regTop'), regBase:ex('regBase'),
  // --- interni ---
  wood:      {s:'ext',t:[19,6]},
  inWall:    {s:'int',t:[16,2]},
  inWallTop: {s:'int',a:[9,12]},
  shelf:     {s:'int',t:[19,1]},
  counter:   {s:'int',base:'wood',o:[['int',26,10]]},
  bedT:      {s:'int',base:'wood',o:[['int',25,11]]},
  bedB:      {s:'int',base:'wood',o:[['int',26,11]]},
  // --- Reggia ---
  marble:    {s:'ext',t:[13,11]},
  marbleR:   {s:'dun',t:[21,2]},
  pillar:    {s:'int',transparent:1,base:'marble',o:[['int',29,3],['int',29,2,0,-1]]},
  balust:    {s:'int',transparent:1,base:'marble',o:[['dun',25,7]]},
  stairs:    {s:'int',t:[21,4]},
  carpet:    {s:'dun',box:[18,4],rows:[0,1,3],join:['carpetL','carpetR']},
  carpetL:   {s:'dun',box:[18,4],rows:[0,1,3],join:['carpet','carpetR']},
  carpetR:   {s:'dun',box:[18,4],rows:[0,1,3],join:['carpet','carpetL']},
  goldWall:ex('goldWall'), goldWallTop:ex('goldWallTop'), goldWallB:ex('goldWallB'),
  regFloorD: {s:'dun',a:[6,4]},
  darkWall:  {s:'dun',a:[9,12]},
});
// oggetti: s,x,y,w,h in tile; ox/oy in pixel per centrarli sulla casella
Object.assign(P,{
  tree:    {s:'ext',x:22,y:8,w:2,h:2,ox:-8},
  plant:   {s:'int',x:18,y:9,w:1,h:1},
  barrel:  {s:'int',x:25,y:6,w:1,h:1},
  table:   {s:'int',x:26,y:7,w:1,h:1},
  chair:   {s:'int',x:27,y:8,w:1,h:1},
  wardrobe:{s:'int',x:29,y:4,w:1,h:2},
  bench:   {s:'ext',x:27,y:10,w:2,h:1,ox:-8},
  statue:  {s:'ext',x:26,y:8,w:1,h:2},
  throne:  {s:'int',x:27,y:13,w:3,h:3,ox:-8},
  fire:    {s:'int',fr:[[4,4],[4,5],[4,6],[4,7]],w:1,h:1},
  sign:    {px:'sign'},
  // arredi in più dal tileset interno OpenRTP
  bookshelf:{s:'int',x:18,y:1,w:3,h:2}, lowShelf:{s:'int',x:27,y:4,w:2,h:1}, clock:{s:'int',x:29,y:12,w:1,h:2},
  piano:{s:'int',x:28,y:11,w:2,h:1}, painting:{s:'int',x:24,y:2,w:1,h:1}, painting2:{s:'int',x:26,y:2,w:1,h:1}, paintWide:{s:'int',x:24,y:3,w:2,h:1},
  rug:{s:'int',x:18,y:3,w:3,h:3}, candle:{s:'int',x:24,y:6,w:1,h:1}, vase:{s:'int',x:25,y:7,w:1,h:1}, flowers:{s:'int',x:26,y:9,w:1,h:1},
  chairL:{s:'int',x:27,y:9,w:1,h:1}, chairR:{s:'int',x:28,y:9,w:1,h:1}, dresser:{s:'int',x:29,y:8,w:1,h:2}, longTable:{s:'int',x:25,y:10,w:3,h:1},
  roundTable:{s:'int',x:26,y:7,w:1,h:1}, stool:{s:'int',x:26,y:8,w:1,h:1}, bottle:{s:'int',x:27,y:7,w:1,h:1}, lantern:{s:'int',x:26,y:6,w:1,h:1},
  roast:{s:'int',x:27,y:6,w:1,h:1}, salad:{s:'int',x:28,y:6,w:1,h:1}, window:{s:'int',x:24,y:1,w:1,h:1}, books:{s:'int',x:25,y:0,w:1,h:1}, shield:{s:'int',x:23,y:8,w:1,h:1},
  lamp:{px:'lamp',slow:2}, fir:{px:'fir',slow:2}, casetta:{px:'casetta',slow:2}, luminarie:{px:'luminarie',slow:2},
  cone:{px:'cone'}, barrier:{px:'barrier'}, dumpster:{px:'dumpster'}, pothole:{px:'pothole',ox:1,oy:-3},
  crate:   {s:'ext',x:25,y:3,w:1,h:1},
});
})();
