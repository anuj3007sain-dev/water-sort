// Fast play: the move happens at once, the animation runs on top and never blocks taps
const flying = new Map(); // tube index -> time until it is back

const drawStill = render;
render = function(){
  drawStill();
  const tubes = document.querySelectorAll(".tube");
  flying.forEach((until, i) => { if(tubes[i] && Date.now() < until) tubes[i].style.opacity = 0.3; });
};

pour = function(from, to){
  const a = gameData.tubes[from], b = gameData.tubes[to];
  if(!a.length || b.length >= 4) return;
  const color = a[a.length-1];
  if(b.length && b[b.length-1] !== color) return;

  const dom = document.querySelectorAll(".tube");
  const r1 = dom[from].getBoundingClientRect(), r2 = dom[to].getBoundingClientRect();
  const ghost = dom[from].cloneNode(true);
  ghost.onclick = null;
  ghost.style.cssText += `;position:fixed;left:${r1.left}px;top:${r1.top}px;margin:0;opacity:1;z-index:60;pointer-events:none;transform-origin:50% 0;transition:transform .16s ease;`;

  history.push(JSON.stringify(gameData.tubes));
  do{ b.push(a.pop()); }while(a.length && a[a.length-1] === color && b.length < 4);
  moves++;

  flying.set(from, Date.now() + 420);
  render();
  document.body.appendChild(ghost);
  playPourSound();

  const tilt = r2.left >= r1.left ? 65 : -65;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    ghost.style.transform = `translate(${r2.left-r1.left}px,${r2.top-28-r1.top}px) rotate(${tilt}deg)`;
  }));

  const stream = document.createElement("div");
  stream.style.cssText = `position:fixed;pointer-events:none;z-index:55;width:8px;border-radius:4px;left:${r2.left+r2.width/2-4}px;top:${r2.top-28}px;height:${28+r2.height*(1-b.length/4)}px;background:${color};`;
  setTimeout(() => document.body.appendChild(stream), 150);

  const level = gameData;
  setTimeout(() => {
    ghost.remove();
    stream.remove();
    flying.delete(from);
    if(level !== gameData) return;
    render();
    checkWin();
  }, 420);
};
