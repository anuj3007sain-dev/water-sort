let currentLevel = 0;
let gameData;
let selected = null;
let moves=0;
let confettiInterval;
let rewardUsed = false;
let busy = false;
let history = [];
let dailyDone = "";
let won = false;
let unlockedLevel = 0;
let playerCoins = 0;
let equippedSkin = "classic";

const TUBE_SKINS = {
  classic: {
    name: "Classic Glass",
    price: 0,
    cost: "Free",
    background: "linear-gradient(to bottom, rgba(255,255,255,0.25), rgba(255,255,255,0.05))",
    border: "2px solid rgba(255,255,255,0.35)"
  },
  neon: {
    name: "Neon Glow",
    price: 250,
    cost: "250",
    background: "linear-gradient(to bottom, rgba(0,255,255,0.3), rgba(0,255,255,0.05))",
    border: "2px solid rgba(0,255,255,0.6)",
    boxShadow: "0 0 20px rgba(0,255,255,0.5), inset 0 0 20px rgba(0,255,255,0.2)"
  },
  gold: {
    name: "Gold Premium",
    price: 400,
    cost: "400",
    background: "linear-gradient(to bottom, rgba(255,215,0,0.3), rgba(255,215,0,0.05))",
    border: "2px solid rgba(255,215,0,0.6)",
    boxShadow: "0 0 20px rgba(255,215,0,0.5), inset 0 0 10px rgba(255,255,255,0.15)"
  },
  ice: {
    name: "Ice Crystal",
    price: 300,
    cost: "300",
    background: "linear-gradient(to bottom, rgba(173,216,230,0.4), rgba(173,216,230,0.1))",
    border: "2px solid rgba(173,216,230,0.7)",
    boxShadow: "0 0 20px rgba(173,216,230,0.4), inset 0 0 15px rgba(255,255,255,0.25)"
  },
  carbon: {
    name: "Dark Carbon",
    price: 200,
    cost: "200",
    background: "linear-gradient(to bottom, rgba(50,50,50,0.8), rgba(30,30,30,0.9))",
    border: "2px solid rgba(200,200,200,0.3)",
    boxShadow: "inset 0 0 15px rgba(0,0,0,0.5), 0 10px 25px rgba(0,0,0,0.8)"
  },
  rainbow: {
    name: "Rainbow Outline",
    price: 500,
    cost: "500",
    background: "linear-gradient(to bottom, rgba(255,255,255,0.25), rgba(255,255,255,0.05))",
    border: "3px solid transparent",
    backgroundClip: "padding-box",
    borderImage: "linear-gradient(135deg, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #4b0082, #9400d3) 1",
    boxShadow: "0 0 25px rgba(255,105,180,0.4)"
  }
};


function loadLevel(){
  const source = currentLevel === -1 ? dailyLevel() : LEVELS[currentLevel];
  gameData = JSON.parse(JSON.stringify(source));
  history=[];
  selected=null;
  busy=false;
  won=false;
  moves=0;
  rewardUsed=false;
  render();
  document.getElementById("levelLabel").innerText = currentLevel === -1 ? "Daily Puzzle" : "Level "+(currentLevel+1);
}

function render(){
  if(!gameData) return;
  const game = document.getElementById("game");
  game.innerHTML="";

  gameData.tubes.forEach((tube,i)=>{
    const div=document.createElement("div");
    div.className="tube";

    // Apply selected skin
    const skin = TUBE_SKINS[equippedSkin];
    if(skin){
      div.style.background = skin.background;
      div.style.border = skin.border;
      if(skin.boxShadow) div.style.boxShadow = skin.boxShadow;
    }

    if(i===selected) div.classList.add("selected");

    div.onclick=()=>tubeClick(i);

    tube.forEach(color=>{
      const seg=document.createElement("div");
      seg.className="segment";
      seg.style.background=color;

      const wave=document.createElement("div");
      wave.className="wave";

      seg.appendChild(wave);
      div.appendChild(seg);
    });

    game.appendChild(div);
  });

  document.getElementById("moves").innerText="Moves: "+moves;
  updateCoinDisplay();
}

function tubeClick(i){
  if(busy || won) return;

  if(selected===null){
    if(gameData.tubes[i].length) selected=i;
    render();
  }else{
    const from=selected;
    selected=null;
    render();
    if(from!==i) pour(from,i);
  }
}

function pour(from,to){

  let a=gameData.tubes[from];
  let b=gameData.tubes[to];
  if(a.length===0) return;

  let color=a[a.length-1];

  if(!(b.length===0 || b[b.length-1]===color)) return;
  if(b.length>=4) return;

  history.push(JSON.stringify(gameData.tubes));
  busy=true;
  const level=gameData;
  const tubesDOM=document.querySelectorAll(".tube");
  const fromTube=tubesDOM[from];
  const toTube=tubesDOM[to];

  const stream=document.getElementById("stream");

  // Move the tube so its mouth sits above the target, then tilt it
  const r1=fromTube.getBoundingClientRect();
  const r2=toTube.getBoundingClientRect();
  const dir=(r2.left>=r1.left)?1:-1;
  const dx=r2.left-r1.left;
  const dy=r2.top-28-r1.top;
  fromTube.classList.add("pouring");
  fromTube.style.transform=`translate(${dx}px,${dy}px) rotate(${dir*65}deg)`;

  setTimeout(()=>{

    // Stream falls from the mouth to the liquid surface in the target
    const top=r2.top-28;
    const surface=r2.bottom-r2.height*b.length/4;
    stream.style.left=(r2.left+r2.width/2-4)+"px";
    stream.style.top=top+"px";
    stream.style.height=(surface-top)+"px";
    stream.style.background=color;
    stream.style.opacity=1;

    playPourSound();

    toTube.classList.add("shake");

    setTimeout(()=>{

      if(level!==gameData) return; // level was left or restarted
      do{ b.push(a.pop()); }while(a.length && a[a.length-1]===color && b.length<4);
      moves++;
      busy=false;
      document.getElementById("pourSound").pause();

      stream.style.opacity=0;

      toTube.classList.remove("shake");

      render();

      addLiquidBounce(to);

      checkWin();

    },700);

  },400);
}

function checkWin(){
  let win = gameData.tubes.every(t=>t.length===0 || (t.length===4 && t.every(c=>c===t[0])));
  if(win && !won){
    won=true;
    showCelebration();
  }
}

function restartLevel(){
  loadLevel();
}

function backToMap(){
  gameData=null;
  document.getElementById("gameScreen").style.display="none";
  document.getElementById("mapScreen").style.display="block";
  createLevelMap();
}


loadProgress();
createLevelMap();

function showCelebration(){
  document.getElementById("celebration").classList.remove("hidden");
  playWinSound();
  startConfetti();
  
  // Coins only the first time a level is completed
  const daily = currentLevel === -1;
  const first = daily ? dailyDone !== today() : currentLevel >= unlockedLevel;
  if(first){
    playerCoins += daily ? 100 : 50;
    if(daily) dailyDone = today();
    else unlockedLevel = currentLevel + 1;
  }
  document.getElementById("coins").innerText = first ? (daily ? "+100 Coins" : "+50 Coins") : "Already completed";
  saveProgress();
  updateCoinDisplay();
}

function nextLevel(){
  clearInterval(confettiInterval);
  document.getElementById("celebration").classList.add("hidden");

  document.getElementById("gameScreen").style.display="none";
  document.getElementById("mapScreen").style.display="block";

  createLevelMap();
}

function startConfetti(){
  const canvas=document.getElementById("confetti");
  const ctx=canvas.getContext("2d");
  canvas.width=window.innerWidth;
  canvas.height=window.innerHeight;

  let pieces=[];

  for(let i=0;i<120;i++){
    pieces.push({
      x:Math.random()*canvas.width,
      y:Math.random()*canvas.height,
      r:Math.random()*6+4,
      d:Math.random()*120
    });
  }

  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle="gold";
    pieces.forEach(p=>{
      ctx.beginPath();
      ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fill();
    });
    update();
  }

  function update(){
    pieces.forEach(p=>{
      p.y+=2;
      if(p.y>canvas.height) p.y=0;
    });
  }

  clearInterval(confettiInterval);
  confettiInterval = setInterval(draw,20);
}

function addTube(){
  if(busy || won) return;
  if(rewardUsed){
    alert("Extra tube already used in this level");
    return;
  }
  gameData.tubes.push([]);
  history = history.map(h => JSON.stringify(JSON.parse(h).concat([[]])));
  rewardUsed = true;
  render();
}


function addLiquidBounce(tubeIndex){

  const tubesDOM=document.querySelectorAll(".tube");
  const tube=tubesDOM[tubeIndex];

  tube.style.transform += " scaleY(1.03)";

  setTimeout(()=>{
    tube.style.transform = tube.style.transform.replace(" scaleY(1.03)","");
  },200);
}

function createLevelMap(){

  const map=document.getElementById("levelMap");
  map.innerHTML="";

  for(let i=0;i<LEVELS.length;i++){

    const node=document.createElement("div");
    node.className="levelNode";
    node.innerText=i+1;

    if(i > unlockedLevel){
      node.classList.add("levelLocked");
    }else{
      node.onclick=()=>startLevel(i);
    }

    if(i < unlockedLevel){
      node.classList.add("levelDone");
    }

    map.appendChild(node);
  }
}

function startLevel(levelIndex){
  currentLevel = levelIndex;

  document.getElementById("mapScreen").style.display="none";
  document.getElementById("gameScreen").style.display="block";

  loadLevel();
  saveProgress();
}

function saveProgress(){
  localStorage.setItem("waterSortProgress", JSON.stringify({
    unlockedLevel: unlockedLevel,
    currentLevel: currentLevel,
    coins: playerCoins,
    dailyDone: dailyDone,
    equippedSkin: equippedSkin,
    ownedSkins: window.ownedSkins || ["classic"]
  }));
}

function loadProgress(){

  const data = JSON.parse(localStorage.getItem("waterSortProgress"));

  if(data){
    unlockedLevel = data.unlockedLevel ?? 0;
    currentLevel = data.currentLevel ?? 0;
    playerCoins = data.coins ?? 0;
    dailyDone = data.dailyDone ?? "";
    equippedSkin = data.equippedSkin ?? "classic";
    window.ownedSkins = data.ownedSkins ?? ["classic"];
  } else {
    window.ownedSkins = ["classic"];
  }
  
  updateCoinDisplay();
}

function playPourSound(){
  const audio = document.getElementById("pourSound");
  if(!audio) return;
  audio.currentTime = 0;
  audio.play().catch(err => console.log("Pour sound error:", err));
}

function playWinSound(){
  const audio = document.getElementById("winSound");
  if(!audio) return;
  audio.currentTime = 0;
  audio.play().catch(err => console.log("Win sound error:", err));
}

function openShop(){
  const modal = document.getElementById("shopModal");
  modal.classList.remove("hidden");
  renderShop();
}

function closeShop(){
  document.getElementById("shopModal").classList.add("hidden");
  saveProgress();
}

function renderShop(){
  const skinsList = document.getElementById("skinsList");
  skinsList.innerHTML = "";
  
  for(const [skinKey, skinData] of Object.entries(TUBE_SKINS)){
    const card = document.createElement("div");
    card.className = "skin-card";
    
    if(skinKey === equippedSkin){
      card.classList.add("equipped");
    }
    
    const preview = document.createElement("div");
    preview.className = "skin-preview";
    preview.style.background = skinData.background;
    preview.style.border = skinData.border;
    if(skinData.boxShadow) preview.style.boxShadow = skinData.boxShadow;
    
    const isOwned = window.ownedSkins.includes(skinKey);
    const isEquipped = skinKey === equippedSkin;
    
    let buttonText = "";
    let buttonClass = "skin-button";
    
    if(skinKey === "classic"){
      buttonText = "Free";
      buttonClass += " owned";
    } else if(isEquipped){
      buttonText = "Equipped";
      buttonClass += " equipped";
    } else if(isOwned){
      buttonText = "Equip";
      buttonClass += " owned";
    } else {
      buttonText = "Buy";
    }
    
    const button = document.createElement("button");
    button.className = buttonClass;
    button.innerText = buttonText;
    
    if(!isOwned && skinKey !== "classic"){
      button.onclick = () => buySkin(skinKey);
    } else if(!isEquipped){
      button.onclick = () => equipSkin(skinKey);
    } else {
      button.disabled = true;
    }
    
    card.innerHTML = `
      <div class="skin-preview" style="background:${skinData.background}; border:${skinData.border}; ${skinData.boxShadow ? 'box-shadow:' + skinData.boxShadow + ';' : ''}"></div>
      <div class="skin-name">${skinData.name}</div>
      <div class="skin-price">${skinData.cost} Coins</div>
    `;
    
    card.appendChild(button);
    skinsList.appendChild(card);
  }
}

function buySkin(skinKey){
  const skinData = TUBE_SKINS[skinKey];
  
  if(playerCoins >= skinData.price){
    playerCoins -= skinData.price;
    window.ownedSkins.push(skinKey);
    equipSkin(skinKey);
    saveProgress();
    renderShop();
    updateCoinDisplay();
    alert(`✓ Purchased ${skinData.name}!`);
  } else {
    alert(`Not enough coins! Need ${skinData.price}, have ${playerCoins}`);
  }
}

function equipSkin(skinKey){
  equippedSkin = skinKey;
  saveProgress();
  renderShop();
  render();
  updateCoinDisplay();
}

function updateCoinDisplay(){
  const displays = document.querySelectorAll("#coinDisplay, #coinDisplayGame");
  displays.forEach(display => {
    display.innerText = "💰 " + playerCoins;
  });
}

function undo(){
  if(busy || won || !history.length) return;
  gameData.tubes = JSON.parse(history.pop());
  selected = null;
  moves--;
  render();
}

// Daily puzzle: everyone gets the same one on the same date
function today(){
  const d = new Date();
  return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();
}

function isSolvable(start){
  const stack=[start], seen=new Set();
  let steps=0;
  while(stack.length && steps++<20000){
    const t=stack.pop();
    if(t.every(x=>!x.length || (x.length===4 && x.every(c=>c===x[0])))) return true;
    for(let i=0;i<t.length;i++){
      for(let j=0;j<t.length;j++){
        const a=t[i], b=t[j];
        if(i===j || !a.length || b.length>=4) continue;
        const c=a[a.length-1];
        if(b.length && b[b.length-1]!==c) continue;
        const n=t.map(x=>x.slice());
        do{ n[j].push(n[i].pop()); }while(n[i].length && n[i][n[i].length-1]===c && n[j].length<4);
        const key=n.map(x=>x.join()).sort().join("|");
        if(!seen.has(key)){ seen.add(key); stack.push(n); }
      }
    }
  }
  return false;
}

function dailyLevel(){
  let seed=0;
  for(const ch of today()) seed=(seed*31+ch.charCodeAt(0))%2147483647;
  const random=()=>(seed=(seed*48271)%2147483647)/2147483647;
  const colors=["#e53935","#1e88e5","#43a047","#fdd835","#8e24aa","#fb8c00","#00bcd4","#f06292"];
  while(true){
    const pool=colors.flatMap(c=>[c,c,c,c]);
    for(let i=pool.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [pool[i],pool[j]]=[pool[j],pool[i]];
    }
    const tubes=colors.map((c,i)=>pool.slice(i*4,i*4+4)).concat([[],[]]);
    if(isSolvable(tubes)) return {tubes:tubes};
  }
}

// New players go straight into level 1
if(!localStorage.getItem("waterSortProgress")) startLevel(0);

// Offline support
if(typeof navigator!=="undefined" && "serviceWorker" in navigator){
  navigator.serviceWorker.register("sw.js").catch(()=>{});
}
