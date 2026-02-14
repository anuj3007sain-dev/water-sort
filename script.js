let currentLevel = 0;
let gameData;
let selected = null;
let paused=false;
let moves=0;
let timerInterval;
let confettiInterval;
let rewardUsed = false;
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
  gameData = JSON.parse(JSON.stringify(LEVELS[currentLevel]));
  moves=0;
  rewardUsed=false;
  render();
  setupTimer();
  document.getElementById("levelLabel").innerText="Level "+(currentLevel+1);
}

function render(){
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

    if(gameData.locked.includes(i)){
      div.style.opacity="0.5";
    }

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
  if(paused) return;
  if(gameData.locked.includes(i)) return;

  if(selected===null){
    selected=i;
  }else{
    pour(selected,i);
    selected=null;
  }
}

function pour(from,to){

  let a=gameData.tubes[from];
  let b=gameData.tubes[to];
  if(a.length===0) return;

  let color=a[a.length-1];

  if(!(b.length===0 || b[b.length-1]===color)) return;
  if(b.length>=4) return;

  const tubesDOM=document.querySelectorAll(".tube");
  const fromTube=tubesDOM[from];
  const toTube=tubesDOM[to];

  const stream=document.getElementById("stream");

  // Lift
  fromTube.classList.add("lift");

  setTimeout(()=>{

    // Decide tilt direction
    if(from < to){
      fromTube.classList.add("tilt-right");
    }else{
      fromTube.classList.add("tilt-left");
    }

    const rect1=fromTube.getBoundingClientRect();

    stream.style.left=(rect1.left+30)+"px";
    stream.style.top=(rect1.top+50)+"px";
    stream.style.background=color;
    stream.style.opacity=1;

    playPourSound();

    toTube.classList.add("shake");

    setTimeout(()=>{

      b.push(a.pop());
      moves++;

      stream.style.opacity=0;

      fromTube.classList.remove("tilt-left","tilt-right","lift");
      toTube.classList.remove("shake");

      render();

      addLiquidBounce(to);

      checkWin();

    },700);

  },300);
}

function checkWin(){
  let win = gameData.tubes.every(t=>t.length===0 || (t.length===4 && t.every(c=>c===t[0])));
  if(win){
    showCelebration();
  }
}

function setupTimer(){
  clearInterval(timerInterval);
  if(gameData.timer){
    let time=gameData.timer;
    document.getElementById("timer").innerText="Time: "+time;
    timerInterval=setInterval(()=>{
      if(!paused){
        time--;
        document.getElementById("timer").innerText="Time: "+time;
        if(time<=0) {
           clearInterval(timerInterval);
           alert("Time Up!");
        }
      }
    },1000);
  }else{
    document.getElementById("timer").innerText="";
  }
}

function pauseGame(){ paused=true; }
function resumeGame(){ paused=false; }

loadProgress();
createLevelMap();

function showCelebration(){
  document.getElementById("celebration").classList.remove("hidden");
  playWinSound();
  startConfetti();
  
  // Award coins for completing level
  playerCoins += 50;
  updateCoinDisplay();
}

function nextLevel(){
  clearInterval(confettiInterval);
  document.getElementById("celebration").classList.add("hidden");

  if(currentLevel >= unlockedLevel){
    unlockedLevel++;
  }

  saveProgress();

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

function watchAd(){

  if(rewardUsed){
    alert("Reward already used in this level");
    return;
  }

  pauseGame();

  // Fake ad simulation (3 sec)
  alert("Ad is playing...");

  setTimeout(()=>{
    giveReward();
    resumeGame();
  },3000);
}

function giveReward(){

  // Add one empty tube
  gameData.tubes.push([]);
  rewardUsed = true;

  // Give 20 coins for using ad reward
  playerCoins += 20;

  render();

  alert("You got an extra empty tube + 20 Coins!");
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
