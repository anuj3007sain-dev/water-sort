const COLORS = ["red","blue","green","yellow","purple","orange","cyan","pink"];

const LEVELS = [];

function generateLevel(level){
  let tubes = 4 + Math.floor(level/2);
  let colors = 3 + Math.floor(level/3);

  if(level>=10) tubes += 1;
  if(level>=20) tubes += 1;

  let emptyTubes = level>=10 ? 2 : 1;

  let arr = [];

  let totalSegments = (tubes-emptyTubes)*4;
  let colorPool = [];

  for(let i=0;i<colors;i++){
    for(let j=0;j<4;j++){
      colorPool.push(COLORS[i]);
    }
  }

  colorPool = shuffle(colorPool);

  for(let t=0;t<tubes-emptyTubes;t++){
    arr.push(colorPool.splice(0,4));
  }

  for(let e=0;e<emptyTubes;e++) arr.push([]);

  return {
    tubes:arr,
    moveLimit: level>=15 ? 30 + level : null,
    locked: level>=20 ? [0] : [],
    timer: level>=25 ? 60 + level*2 : null
  }
}

function shuffle(a){
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}

for(let i=1;i<=30;i++){
  LEVELS.push(generateLevel(i));
}
