// All sounds are generated in code with Web Audio
let ac;
let soundOn = true;
try{ soundOn = localStorage.getItem("waterSortSound") !== "off"; }catch(e){}

function tone(from, to, at, len, vol, type){
  if(!soundOn) return;
  try{
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g); g.connect(ac.destination);
    o.start(t); o.stop(t + len);
  }catch(e){}
}

const SFX = {
  select: () => tone(420, 760, 0, 0.09, 0.2),
  drop:   () => tone(500, 260, 0, 0.09, 0.15),
  // bubbly glug-glug, rising as the tube fills
  pour:   () => { for(let i=0;i<8;i++) tone(230+i*35+Math.random()*60, 520+i*50, i*0.05, 0.07, 0.18); },
  full:   () => [784,988,1319].forEach((f,i)=>tone(f, f, i*0.07, 0.3, 0.14, "triangle")),
  win:    () => [523,659,784,1047,784,1319].forEach((f,i)=>tone(f, f, i*0.13, 0.35, 0.18, "triangle")),
  undo:   () => tone(700, 300, 0, 0.18, 0.15, "triangle"),
  button: () => tone(600, 500, 0, 0.06, 0.12)
};

playPourSound = SFX.pour;

const fullTubes = () => gameData.tubes.filter(t => t.length===4 && t.every(c => c===t[0])).length;

const oldClick = tubeClick;
tubeClick = function(i){
  if(busy || won) return;
  const first = selected, before = gameData.tubes.length && history.length, done = fullTubes();
  oldClick(i);
  if(first === null){ if(selected !== null) SFX.select(); }
  else if(history.length === before) SFX.drop();
  else setTimeout(()=>{ if(gameData && fullTubes() > done) SFX.full(); }, 200);
};

const oldCelebrate = showCelebration;
showCelebration = function(){ oldCelebrate(); SFX.win(); };

const oldUndo = undo;
undo = function(){ const n = history.length; oldUndo(); if(history.length < n) SFX.undo(); };

document.addEventListener("click", e => {
  if(e.target.closest("button, .levelNode") && !/undo/.test(e.target.getAttribute("onclick"))) SFX.button();
});

const mute = document.createElement("button");
mute.id = "mute";
const label = () => mute.textContent = soundOn ? "🔊" : "🔇";
mute.onclick = () => {
  soundOn = !soundOn;
  try{ localStorage.setItem("waterSortSound", soundOn ? "on" : "off"); }catch(e){}
  label();
};
label();
document.body.appendChild(mute);
playWinSound = function(){};
