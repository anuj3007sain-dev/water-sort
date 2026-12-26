// Win animation: confetti bursts, popping stars, coin count-up
let confettiFrame;

startConfetti = function(){
  const canvas=document.getElementById("confetti"), ctx=canvas.getContext("2d");
  const W=canvas.width=window.innerWidth, H=canvas.height=window.innerHeight;
  const colors=["#ffd166","#4ecdc4","#ff6fae","#9b8cff","#8ee26b","#ff7a59"];
  const pieces=[];
  // two cannons from the bottom corners, then a shower from the top
  for(let i=0;i<180;i++){
    const side=i%2, rain=i>=120;
    pieces.push({
      x: rain ? Math.random()*W : side*W,
      y: rain ? -Math.random()*H : H*0.85,
      vx: rain ? Math.random()*2-1 : (side?-1:1)*(2+Math.random()*W/90),
      vy: rain ? 2+Math.random()*2 : -(7+Math.random()*H/70),
      a: Math.random()*6, spin: Math.random()*0.3-0.15,
      size: 6+Math.random()*7, color: colors[i%colors.length]
    });
  }
  cancelAnimationFrame(confettiFrame);
  const start=performance.now();
  (function frame(t){
    ctx.clearRect(0,0,W,H);
    pieces.forEach(p=>{
      p.vy=Math.min(p.vy+0.22,3.5); p.vx*=0.985;
      p.x+=p.vx; p.y+=p.vy; p.a+=p.spin;
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.a);
      ctx.fillStyle=p.color;
      ctx.fillRect(-p.size/2,-p.size/4,p.size,p.size/2*Math.abs(Math.sin(p.a*2))+2);
      ctx.restore();
    });
    if((t||start)-start<6000) confettiFrame=requestAnimationFrame(frame);
    else ctx.clearRect(0,0,W,H);
  })();
};

const celebrate = showCelebration;
showCelebration = function(){
  celebrate();
  const box=document.querySelector(".celebration-box");
  if(!box.querySelector(".stars")) box.insertAdjacentHTML("afterbegin",'<div class="stars"><span>★</span><span>★</span><span>★</span></div>');
  const coins=document.getElementById("coins"), match=coins.innerText.match(/\d+/);
  if(match){
    let n=0; const total=+match[0];
    coins.innerText="+0 Coins";
    const count=setInterval(()=>{
      n=Math.min(total,n+Math.ceil(total/25));
      coins.innerText="+"+n+" Coins";
      if(n===total) clearInterval(count);
    },40);
  }
};

// "Next Level" now opens the next level directly
const toMap = nextLevel;
nextLevel = function(){
  cancelAnimationFrame(confettiFrame);
  const next=currentLevel+1;
  toMap();
  if(next>0 && next<LEVELS.length) startLevel(next);
};

// One-line hint for new players on level 1
const drawGame = render;
render = function(){
  drawGame();
  if(gameData && currentLevel===0 && moves<3)
    document.getElementById("moves").innerText = selected===null ? "Tap a tube to pick it up" : "Now tap a tube to pour into";
  else if(gameData && currentLevel===0)
    document.getElementById("moves").innerText = "Goal: one colour in each tube";
};
render();
