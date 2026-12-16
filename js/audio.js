// Final Caserta - sintetizzatore e colonna sonora originale (WebAudio)
(function(){
const FC=window.FC;
let ac=null, master, musicBus, duckBus, sfxBus, verb, pulse25, pulse12;
let PV=1, VV=1; // variazione di intonazione e volume dell'effetto in corso
const NOTE={C:0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11};
function midi(n){ const m=n.match(/^([A-G][#b]?)(-?\d)$/); if(!m) return null; return 12*(+m[2]+1)+NOTE[m[1]]; }
function hz(m){ return 440*Math.pow(2,(m-69)/12); }

function impulse(sec,decay){ const len=ac.sampleRate*sec; const b=ac.createBuffer(2,len,ac.sampleRate);
  for(let c=0;c<2;c++){ const d=b.getChannelData(c); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,decay); } return b; }
function pulseWave(duty){ const n=64, re=new Float32Array(n), im=new Float32Array(n);
  for(let k=1;k<n;k++){ im[k]=0; re[k]=(2/(k*Math.PI))*Math.sin(k*Math.PI*duty); } return ac.createPeriodicWave(re,im); }

const Audio={
  unlock(){
    if(ac){ if(ac.state==='suspended') ac.resume(); return; }
    try{ ac=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return; }
    master=ac.createGain(); master.gain.value=0.55; master.connect(ac.destination);
    const comp=ac.createDynamicsCompressor(); comp.threshold.value=-14; comp.ratio.value=4; comp.connect(master);
    // Musica -> Abbassamento (ducking, bus separato così il cursore Musica non viene toccato) -> compressore
    duckBus=ac.createGain(); duckBus.connect(comp);
    musicBus=ac.createGain(); musicBus.gain.value=FC.settings.music?0.5:0; musicBus.connect(duckBus);
    sfxBus=ac.createGain(); sfxBus.gain.value=FC.settings.sfx?0.6:0; sfxBus.connect(comp);
    verb=ac.createConvolver(); verb.buffer=impulse(2.2,3); const vg=ac.createGain(); vg.gain.value=0.28; verb.connect(vg); vg.connect(comp);
    pulse25=pulseWave(.25); pulse12=pulseWave(.125);
    if(pending){ const p=pending; pending=null; Audio.play(p); }
  },
  suspend(){ if(ac&&ac.state==='running') ac.suspend(); },
  setMusic(on){ FC.settings.music=on; if(musicBus) musicBus.gain.value=on?0.5:0; },
  setSfx(on){ FC.settings.sfx=on; if(sfxBus) sfxBus.gain.value=on?0.6:0; },
};
FC.Audio=Audio;

// ------------- strumenti -------------
function voice(ins,f,t,dur,vol,bus){
  const g=ac.createGain(); g.connect(bus); const send=ac.createGain(); send.gain.value=ins.verb??0.3; g.connect(send); send.connect(verb);
  const oscs=[];
  const mk=(type,freq,det=0)=>{ const o=ac.createOscillator(); if(type==='p25') o.setPeriodicWave(pulse25); else if(type==='p12') o.setPeriodicWave(pulse12); else o.type=type; o.frequency.value=freq; o.detune.value=det; oscs.push(o); return o; };
  let out=g;
  if(ins.lp){ const f2=ac.createBiquadFilter(); f2.type='lowpass'; f2.frequency.value=ins.lp; f2.Q.value=ins.q||0.7; f2.connect(g); out=f2;
    if(ins.lpEnv){ f2.frequency.setValueAtTime(ins.lpEnv,t); f2.frequency.exponentialRampToValueAtTime(ins.lp,t+0.25); } }
  (ins.osc||[['square',1,0,1]]).forEach(([type,mul,det,amp])=>{ const o=mk(type,f*mul,det); const og=ac.createGain(); og.gain.value=amp; o.connect(og); og.connect(out);
    if(ins.vib){ const l=ac.createOscillator(); l.frequency.value=ins.vib[0]; const lg=ac.createGain(); lg.gain.value=ins.vib[1]; l.connect(lg); lg.connect(o.detune); l.start(t+0.12); l.stop(t+dur+(ins.r||0.08)+0.3); }
  });
  const a=ins.a||0.005, d=ins.d||0.1, s=ins.s??0.6, r=ins.r||0.08;
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+a);
  g.gain.linearRampToValueAtTime(vol*s,t+a+d);
  const end=t+Math.max(dur,a+d);
  g.gain.setValueAtTime(vol*s,end); g.gain.linearRampToValueAtTime(0,end+r);
  oscs.forEach(o=>{ o.start(t); o.stop(end+r+0.05); });
}
function noise(t,dur,vol,hp,bus,lp){
  const len=Math.max(1,Math.floor(ac.sampleRate*dur)); const b=ac.createBuffer(1,len,ac.sampleRate); const d=b.getChannelData(0);
  for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2);
  const s=ac.createBufferSource(); s.buffer=b; const f=ac.createBiquadFilter(); f.type='highpass'; f.frequency.value=hp;
  const g=ac.createGain(); g.gain.value=vol*VV; f.frequency.value=hp*PV; s.connect(f);
  if(lp){ const l=ac.createBiquadFilter(); l.type='lowpass'; l.frequency.value=lp; f.connect(l); l.connect(g);} else f.connect(g);
  g.connect(bus); s.start(t);
}
function kick(t,vol,bus){ const o=ac.createOscillator(); const g=ac.createGain(); o.frequency.setValueAtTime(140,t); o.frequency.exponentialRampToValueAtTime(40,t+0.12);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.18); o.connect(g); g.connect(bus); o.start(t); o.stop(t+0.2); }

const INS={
  harp:{osc:[['triangle',1,0,.7],['p25',2,0,.12]],a:.004,d:.35,s:.0,r:.3,verb:.5},
  pluck:{osc:[['p25',1,0,.5],['sawtooth',1,6,.2]],lp:2400,lpEnv:5000,a:.003,d:.18,s:.15,r:.08,verb:.25},
  mando:{osc:[['p25',1,0,.45],['p25',1,9,.3]],lp:3000,a:.003,d:.12,s:.35,r:.06,verb:.25,trem:true},
  lead:{osc:[['p25',1,0,.55],['p12',1,5,.2]],lp:3500,a:.01,d:.1,s:.7,r:.08,vib:[5.5,12],verb:.3},
  square:{osc:[['square',1,0,.4]],lp:3000,a:.005,d:.08,s:.6,r:.05,verb:.2},
  bass:{osc:[['triangle',1,0,1],['square',.5,0,.08]],a:.005,d:.1,s:.8,r:.05,verb:.05},
  pbass:{osc:[['sawtooth',1,0,.5],['square',1,0,.3]],lp:700,lpEnv:2000,a:.003,d:.1,s:.6,r:.04,verb:.05},
  pad:{osc:[['sawtooth',1,-8,.25],['sawtooth',1,8,.25],['triangle',2,0,.15]],lp:1400,a:.25,d:.3,s:.8,r:.5,verb:.5},
  strings:{osc:[['sawtooth',1,-6,.3],['sawtooth',1,6,.3]],lp:2200,a:.12,d:.2,s:.85,r:.3,vib:[5,8],verb:.45},
  organ:{osc:[['sine',1,0,.5],['sine',2,0,.35],['sine',3,0,.2],['sine',4,0,.15],['square',.5,0,.05]],a:.01,d:.05,s:.9,r:.08,verb:.45},
  harpsi:{osc:[['sawtooth',1,0,.35],['p25',2,0,.15]],lp:3800,lpEnv:7000,a:.002,d:.25,s:.05,r:.12,verb:.35},
  bell:{osc:[['sine',1,0,.6],['sine',2.76,0,.2],['sine',5.4,0,.1],['triangle',4,0,.08]],a:.002,d:.8,s:.0,r:.6,verb:.55},
  reed:{osc:[['p12',1,0,.45],['p25',1,4,.25]],lp:2600,a:.02,d:.1,s:.85,r:.06,vib:[6,10],verb:.3},
  drone:{osc:[['p12',1,0,.25],['sawtooth',1.5,0,.12]],lp:900,a:.2,d:.1,s:.9,r:.3,verb:.3},
  brass:{osc:[['sawtooth',1,0,.4],['sawtooth',1,7,.3]],lp:1800,lpEnv:3500,a:.03,d:.15,s:.75,r:.08,vib:[5,8],verb:.3},
  tuba:{osc:[['sawtooth',1,0,.5],['triangle',1,0,.5]],lp:600,a:.02,d:.1,s:.7,r:.05,verb:.1},
};

// ------------- notazione -------------
// "A4:4 C5+E5:8 -:2"  durata in sedicesimi
function parse(str){ const ev=[]; let t=0;
  for(const tok of str.trim().split(/\s+/)){ if(!tok) continue; const [n,l]=tok.split(':'); const len=+(l||4);
    if(n!=='-') ev.push({t,len,notes:n.split('+').map(midi)}); t+=len; }
  return {ev,len:t}; }
const CH={'':[0,4,7],m:[0,3,7],'7':[0,4,7,10],m7:[0,3,7,10],dim:[0,3,6],sus:[0,5,7]};
function chordNotes(name,oct){ const m=name.match(/^([A-G][#b]?)(.*)$/); const root=12*(oct+1)+NOTE[m[1]]; return (CH[m[2]]||CH['']).map(i=>root+i); }
// arpeggio di un accordo per una battuta da 16
function arp(chords,oct,pattern,len=16){ let s=''; for(const c of chords){ const n=chordNotes(c,oct); const ns=[n[0],n[1],n[2],n[0]+12,n[1]+12,n[2]+12,n[0]+24];
  const pat=pattern||[0,1,2,3,4,5,6,5,4,3,2,1,0,1,2,3]; const step=len/pat.length;
  pat.forEach(i=>{ s+=nm(ns[i])+':'+step+' '; }); } return s; }
function block(chords,oct,len=16){ return chords.map(c=>chordNotes(c,oct).map(nm).join('+')+':'+len).join(' '); }
function bassLine(chords,oct,pat,len=16){ let s=''; for(const c of chords){ const r=chordNotes(c,oct); const f=r[2]; pat.forEach(([w,l])=>{ s+=(w==='-'?'-':nm(w==='r'?r[0]:w==='o'?r[0]+12:w==='f'?f:r[0]))+':'+l+' '; }); } return s; }
const NN=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
function nm(m){ return NN[m%12]+(Math.floor(m/12)-1); }

const SONGS={
  title:{bpm:96,tracks:[
    {ins:'harp',vol:.22,n:arp(['Am','F','C','G','Dm','Am','Bb','E'],3)},
    {ins:'pad',vol:.07,n:block(['Am','F','C','G','Dm','Am','Bb','E'],3)},
    {ins:'bell',vol:.12,n:'-:128 A5:8 E5:8 F5:12 C5:4 E5:8 G5:8 D5:16 F5:8 E5:4 D5:4 C5:8 A4:8 D5:8 F5:8 E5:16'},
  ]},
  town:{bpm:136,tracks:[
    {ins:'mando',vol:.2,n:'A4:2 D5:2 F#5:2 A5:4 F#5:2 G5:2 F#5:2 E5:2 D5:4 B4:2 C#5:2 E5:2 A5:2 G5:4 E5:2 F#5:4 E5:2 D5:6 B4:2 D5:2 F#5:2 B5:4 A5:2 G5:2 B5:2 G5:2 E5:4 D5:2 C#5:2 D5:2 E5:2 A4:2 C#5:2 E5:2 D5:6 -:6'},
    {ins:'pluck',vol:.09,n:['D','G','A','D','Bm','G','A','D'].map(c=>{const n=chordNotes(c,4).map(nm).join('+'); return '-:2 '+n+':2 '+n+':2 -:2 '+n+':2 '+n+':2';}).join(' ')},
    {ins:'bass',vol:.3,n:bassLine(['D','G','A','D','Bm','G','A','D'],2,[['r',6],['f',6]],12)},
    {drums:'k:6 h:6 k:6 h:6 k:6 h:6 k:6 s:6', vol:.18},
  ]},
  xmas:{bpm:104,tracks:[
    {ins:'bell',vol:.16,n:'G4:4 B4:4 D5:4 G5:4 E5:8 C5:8 D5:4 B4:4 A4:4 G4:4 A4:16 B4:4 D5:4 G5:4 B5:4 C6:8 A5:8 G5:4 F#5:4 E5:4 F#5:4 G5:16'},
    {ins:'strings',vol:.07,n:block(['G','C','G','D','G','Am','D','G'],3)},
    {ins:'bass',vol:.25,n:bassLine(['G','C','G','D','G','Am','D','G'],2,[['r',8],['f',8]])},
    {drums:'j:4 j:4 j:4 j:4', vol:.07},
  ]},
  flora:{bpm:96,tracks:[
    {ins:'reed',vol:.16,n:'D5:4 E5:2 D5:4 B4:2 C5:4 B4:2 A4:6 B4:4 C5:2 D5:4 G5:2 F#5:4 E5:2 D5:6 E5:4 F#5:2 G5:4 E5:2 D5:4 C5:2 B4:6 A4:4 B4:2 C5:4 A4:2 G4:12'},
    {ins:'drone',vol:.1,n:'G3+D4:96'},
    {ins:'bell',vol:.06,n:'-:6 B5:6 -:6 A5:6 -:6 D6:6 -:6 F#5:6 -:6 G5:6 -:6 B5:6 -:6 C6:6 -:6 G5:6'},
  ]},
  battle:{bpm:160,tracks:[
    {ins:'lead',vol:.16,n:'B4:4 E5:4 G5:4 F#5:2 E5:2 G5:4 A5:2 G5:2 E5:8 F#5:4 A5:4 D6:4 C6:2 A5:2 B5:12 -:4 E6:2 D6:2 B5:4 G5:2 A5:2 B5:4 C6:4 B5:2 A5:2 G5:4 E5:4 A5:4 G5:2 F#5:2 E5:4 C5:4 D#5:4 F#5:4 B5:8'},
    {ins:'pbass',vol:.28,n:bassLine(['Em','C','D','B','Em','C','Am','B'],2,[['r',2],['o',2],['r',2],['o',2],['r',2],['o',2],['f',2],['o',2]])},
    {ins:'square',vol:.05,n:block(['Em','C','D','B','Em','C','Am','B'],4)},
    {drums:'k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:2', vol:.2},
  ]},
  boss:{bpm:142,tracks:[
    {ins:'organ',vol:.14,n:'D5:2 F5:2 A5:4 G#5:2 A5:2 F5:4 Bb5:4 A5:2 G5:2 F5:4 D5:4 G5:2 Bb5:2 D6:4 C6:2 Bb5:2 G5:4 A5:4 C#6:4 E6:4 A5:4 D6:6 C6:2 Bb5:4 A5:4 Bb5:6 A5:2 G5:4 F5:4 G5:4 F5:2 E5:2 D5:4 E5:4 C#5:8 A4:8'},
    {ins:'pbass',vol:.3,n:bassLine(['Dm','Bb','Gm','A','Dm','Bb','Gm','A'],2,[['r',2],['r',2],['o',2],['r',2],['r',2],['o',2],['f',2],['o',2]])},
    {ins:'organ',vol:.05,n:block(['Dm','Bb','Gm','A','Dm','Bb','Gm','A'],3)},
    {drums:'k:2 h:2 s:2 k:2 k:2 h:2 s:2 s:1 s:1', vol:.22},
  ]},
  omega:{bpm:168,tracks:[
    {ins:'brass',vol:.13,n:'D5:2 D5:2 F5:2 D5:2 G#5:4 A5:4 Bb5:2 A5:2 G5:2 F5:2 E5:8 D5:2 D5:2 F5:2 D5:2 C6:4 Bb5:4 A5:8 C#6:4 E5:4'},
    {ins:'organ',vol:.1,n:arp(['Dm','Bb','Dm','A'],4,[0,2,1,3,2,4,3,5])},
    {ins:'pbass',vol:.3,n:bassLine(['Dm','Bb','Dm','A'],1,[['r',1],['r',1],['o',2],['r',1],['r',1],['o',2],['r',1],['r',1],['o',2],['f',2],['o',2]])},
    {drums:'k:2 s:2 k:2 s:2 k:1 k:1 s:2 k:2 s:1 s:1', vol:.24},
  ]},
  reggia:{bpm:84,tracks:[
    {ins:'harpsi',vol:.14,n:arp(['Am','Dm','G','C','F','Dm','E','E'],3,[0,2,4,2,1,2,3,2])},
    {ins:'strings',vol:.09,n:'A4:8 C5:4 B4:4 D5:8 F5:4 E5:4 D5:6 C5:2 B4:8 C5:8 E5:8 F5:8 E5:4 D5:4 D5:6 C5:2 A4:8 B4:8 G#4:4 B4:4 A4:16'},
    {ins:'bass',vol:.2,n:bassLine(['Am','Dm','G','C','F','Dm','E','E'],2,[['r',8],['f',8]])},
  ]},
  vanvitell:{bpm:72,tracks:[
    {ins:'pad',vol:.08,n:block(['F','Am','Bb','C','Dm','Bb','Gm','C'],3)},
    {ins:'bell',vol:.14,n:'A5:8 G5:4 F5:4 E5:12 C5:4 D5:8 F5:4 Bb5:4 G5:16 A5:8 F5:4 D5:4 D5:8 F5:4 G5:4 Bb5:8 A5:4 G5:4 E5:16'},
    {ins:'harp',vol:.12,n:arp(['F','Am','Bb','C','Dm','Bb','Gm','C'],3,[0,1,2,3,4,3,2,1])},
  ]},
  giuvann:{bpm:112,tracks:[
    {ins:'brass',vol:.13,n:'F4:4 Bb4:4 D5:6 C5:2 Bb4:4 F4:4 D4:8 Eb4:4 G4:4 C5:6 Bb4:2 A4:16 F4:4 A4:4 C5:6 Eb5:2 D5:4 C5:4 Bb4:8 C5:4 D5:4 Eb5:4 A4:4 Bb4:16'},
    {ins:'tuba',vol:.3,n:bassLine(['Bb','Bb','Eb','F','F','Bb','Cm','Bb'],2,[['r',4],['-',4],['f',4],['-',4]])},
    {ins:'pluck',vol:.07,n:['Bb','Bb','Eb','F','F','Bb','Cm','Bb'].map(c=>{const n=chordNotes(c,4).map(nm).join('+'); return '-:4 '+n+':4 -:4 '+n+':4';}).join(' ')},
    {drums:'k:4 s:4 k:4 s:4', vol:.12},
  ]},
  treasure:{bpm:88,tracks:[
    {ins:'bell',vol:.14,n:'B5:8 G#5:4 E5:4 C#6:12 B5:4 A5:8 C#6:4 E6:4 D#6:16'},
    {ins:'harp',vol:.12,n:arp(['E','C#m','A','B'],4,[0,1,2,3,4,5,4,3])},
    {ins:'pad',vol:.07,n:block(['E','C#m','A','B'],3)},
  ]},
  victory:{bpm:150,loopFrom:24,tracks:[
    {ins:'brass',vol:.15,n:'C5:3 E5:3 G5:2 C6:8 -:8 E5:4 G5:4 C6:4 G5:4 A5:4 C6:4 F5:8 G5:4 B5:4 D6:4 B5:4 C6:16'},
    {ins:'pad',vol:.07,n:'C4+E4+G4:24 '+block(['C','F','G','C'],3)},
    {ins:'bass',vol:.25,n:'C3:8 G2:8 C3:8 '+bassLine(['C','F','G','C'],2,[['r',4],['f',4],['o',4],['f',4]])},
  ]},
  dark:{bpm:60,tracks:[
    {ins:'pad',vol:.09,n:block(['Am','F','Dm','E'],3,32)},
    {ins:'bell',vol:.08,n:'E5:16 -:16 C5:16 -:16 D5:16 -:16 B4:32'},
  ]},
};

// ------------- sequencer -------------
let cur=null, pending=null, timer=null;
function compile(song){ const sp=60/song.bpm/4; const tr=song.tracks.map(t=>{
  if(t.drums){ return {drums:parse(t.drums.replace(/[khsj]/g,m=>'C4')) ,pat:t.drums.trim().split(/\s+/).map(x=>x.split(':')), vol:t.vol}; }
  return Object.assign({},t,parse(t.n)); });
  const len=Math.max(...tr.filter(t=>!t.drums).map(t=>t.len)); return {sp,tr,len}; }
Audio.play=(name,opts={})=>{
  if(!SONGS[name]) return;
  if(!ac){ pending=name; return; }
  if(cur && cur.name===name && !opts.restart) return;
  Audio.stop();
  const c=compile(SONGS[name]); const t0=ac.currentTime+0.08;
  cur={name,c,t0,next:0,loop:0,gain:ac.createGain()}; cur.gain.connect(musicBus); cur.gain.gain.value=1;
  cur.tr=c.tr.map(t=>({t,i:0,base:0}));
  timer=setInterval(sched,40); sched();
};
Audio.stop=(fade)=>{ if(timer){ clearInterval(timer); timer=null; } if(cur){ const g=cur.gain; if(fade){ g.gain.setTargetAtTime(0,ac.currentTime,0.3); setTimeout(()=>g.disconnect(),1500);} else g.disconnect(); cur=null; } };
Audio.current=()=>cur&&cur.name;
function sched(){
  if(!cur) return; const now=ac.currentTime, ahead=now+0.25; const sp=cur.c.sp; const songLen=cur.c.len*sp;
  for(const T of cur.tr){
    const t=T.t;
    if(t.drums){
      while(true){ const evs=t.pat; let tt=T.base;
        // ciclo pattern percussioni
        if(T.i>=evs.length){ T.i=0; }
        const [k,l]=evs[T.i]; const at=cur.t0+T.base*sp; if(at>ahead) break;
        if(at>=now-0.05){ if(k==='k') kick(at,t.vol*2.2,cur.gain); else if(k==='s') noise(at,0.14,t.vol*1.4,900,cur.gain,6000); else if(k==='h') noise(at,0.04,t.vol*.6,7000,cur.gain); else if(k==='j'){ noise(at,0.09,t.vol,5000,cur.gain); } }
        T.base+=+l; T.i++; }
      continue;
    }
    const ins=INS[t.ins];
    while(true){
      if(T.i>=t.ev.length){ T.i=0; T.base+=cur.c.len; }
      const e=t.ev[T.i]; const at=cur.t0+(T.base+e.t)*sp; if(at>ahead) break;
      if(at>=now-0.05) e.notes.forEach(m=>{ if(m!=null) voice(ins,hz(m),at,e.len*sp*0.92,t.vol,cur.gain); });
      T.i++;
    }
  }
}

// ------------- effetti -------------
function blip(type,f1,f2,dur,vol){ const t=ac.currentTime; const o=ac.createOscillator(); const g=ac.createGain();
  if(type==='p25') o.setPeriodicWave(pulse25); else o.type=type; f1*=PV; if(f2) f2*=PV; o.frequency.setValueAtTime(f1,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(vol*VV,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t+dur+0.02); }
// abbassa la musica per un attimo sotto i jingle e gli impatti forti (attacco rapido, rilascio morbido: niente "pompaggio")
function duck(db,hold){ if(!duckBus) return; const t=ac.currentTime, g=duckBus.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value,t);
  g.linearRampToValueAtTime(Math.pow(10,db/20),t+0.03); g.setTargetAtTime(1,t+hold,0.15); }
Audio.duck=duck;
// "voce" dei dialoghi: un bip corto per ogni paio di lettere, timbro e altezza diversi per personaggio
Audio.voice=(pitch,wave)=>{ if(!ac||!sfxBus) return; const t=ac.currentTime; if(Audio._vAt&&t-Audio._vAt<0.045) return; Audio._vAt=t;
  PV=1; VV=1; const f=420*pitch*(0.97+Math.random()*.06); blip(wave||'square',f,f*0.92,0.04,0.028); };
// stacchetto dei cartelli di capitolo
Audio.sting=()=>{ if(!ac||!sfxBus) return; PV=1; VV=1; [392,523,659,784].forEach((f,i)=>setTimeout(()=>blip('triangle',f,0,0.9-i*.12,0.07),i*120)); duck(-8,1.4); };
const VARY={hit:1,slash:1,crit:1,miss:1,move:.4,tick:.4,coin:.5,door:1}, DUCK={level:[-9,.6],chest:[-8,.45],save:[-6,.5],boom:[-6,.5],crit:[-4,.2],enc:[-6,.3]}, lastAt={};
Audio.sfx=(n)=>{
  if(!ac) return; const t=ac.currentTime;
  // stesso effetto due volte nello stesso istante (es. due colpi insieme): suona una volta sola
  if(lastAt[n]!=null && t-lastAt[n]<0.035) return; lastAt[n]=t;
  // variazione: fino a ±1 semitono e ±2 dB sugli effetti ripetuti, così i colpi non suonano tutti uguali
  const v=VARY[n]||0; PV=v?Math.pow(2,(Math.random()*2-1)*v/12):1; VV=v?Math.pow(10,(Math.random()*2-1)*2*v/20):1;
  if(DUCK[n]&&FC.settings.music) duck(DUCK[n][0],DUCK[n][1]);
  switch(n){
    case 'move': blip('p25',1200,0,0.03,0.12); break;
    case 'tick': blip('p25',900,0,0.025,0.08); break;
    case 'ok': blip('p25',1000,0,0.04,0.15); setTimeout(()=>blip('p25',1500,0,0.05,0.12),40); break;
    case 'back': blip('p25',700,400,0.07,0.15); break;
    case 'buzz': blip('square',140,120,0.15,0.15); break;
    case 'hit': noise(t,0.12,0.5,400,sfxBus); blip('square',200,60,0.1,0.2); break;
    case 'crit': noise(t,0.25,0.6,200,sfxBus); blip('sawtooth',300,50,0.25,0.25); break;
    case 'slash': noise(t,0.1,0.4,2500,sfxBus); break;
    case 'miss': blip('sine',600,300,0.12,0.12); break;
    case 'magic': for(let i=0;i<6;i++) setTimeout(()=>blip('sine',800+i*220,1600+i*200,0.12,0.08),i*45); break;
    case 'fire': noise(t,0.5,0.45,300,sfxBus,3000); break;
    case 'ice': for(let i=0;i<5;i++) setTimeout(()=>blip('triangle',2400-i*150,3000,0.08,0.1),i*50); break;
    case 'thunder': noise(t,0.6,0.7,80,sfxBus); blip('sawtooth',120,40,0.4,0.2); break;
    case 'heal': for(let i=0;i<5;i++) setTimeout(()=>blip('sine',523*Math.pow(1.26,i),0,0.18,0.1),i*70); break;
    case 'item': blip('p25',880,0,0.06,0.12); setTimeout(()=>blip('p25',1320,0,0.1,0.12),70); break;
    case 'chest': [523,659,784,1047].forEach((f,i)=>setTimeout(()=>blip('p25',f,0,0.12,0.13),i*80)); break;
    case 'door': noise(t,0.15,0.25,200,sfxBus,1500); break;
    case 'level': [523,659,784,1047,1319].forEach((f,i)=>setTimeout(()=>blip('p25',f,0,0.15,0.12),i*90)); break;
    case 'beep': blip('square',1760,0,0.08,0.12); setTimeout(()=>blip('square',1760,0,0.08,0.12),140); break;
    case 'coin': blip('p25',1568,0,0.05,0.12); setTimeout(()=>blip('p25',2093,0,0.12,0.12),50); break;
    case 'run': blip('p25',400,1200,0.25,0.1); break;
    case 'boom': noise(t,1.0,0.8,40,sfxBus,2000); blip('sawtooth',90,30,0.8,0.25); break;
    case 'enc': for(let i=0;i<8;i++) setTimeout(()=>blip('p25',300+i*150,0,0.04,0.1),i*30); break;
    case 'save': [784,988,1175,1568].forEach((f,i)=>setTimeout(()=>blip('sine',f,0,0.25,0.1),i*110)); break;
  }
  PV=1; VV=1;
};
})();
