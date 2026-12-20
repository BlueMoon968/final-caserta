// Final Caserta - avvio
(async function(){
  const FC=window.FC;
  FC.Font.init();
  await FC.Monsters.load();
  await FC.RM.load(); if(FC.RTP) await FC.RTP.load(); if(FC.MEM) await FC.MEM.load(); if(FC.Wide) await FC.Wide.load(); if(FC.F16) await FC.F16.load();
  FC.push(new FC.Boot());
  document.getElementById('screen').addEventListener('pointerdown',()=>{ FC.Audio.unlock(); const t=FC.top(); if(t instanceof FC.Boot) t.clicked=true; });
  FC.start();
  // debug: ?test=mappa
  const q=new URLSearchParams(location.search);
  if(q.get('test')){ window.FCDEBUG=true; }
})();
