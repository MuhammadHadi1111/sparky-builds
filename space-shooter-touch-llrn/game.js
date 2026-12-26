const canvas=document.getElementById('gameCanvas');
const ctx=canvas.getContext('2d');
const startBtn=document.getElementById('startBtn');
const scoreEl=document.getElementById('score');
let gameInterval, spawnInterval;
let player, bullets, enemies, keys, touch, score, gameOver;

function reset(){
  player={x:canvas.width/2-15,y:canvas.height-40,w:30,h:30,dx:0};
  bullets=[];enemies=[];keys={left:false,right:false,shoot:false};
  touch={left:false,right:false,shoot:false};
  score=0;gameOver=false;scoreEl.textContent='Score: 0';
}

function startGame(){
  reset();
  startBtn.style.display='none';
  gameInterval=setInterval(update,1000/60);
  spawnInterval=setInterval(spawnEnemy,1000);
}

function endGame(){
  clearInterval(gameInterval);
  clearInterval(spawnInterval);
  gameOver=true;
  ctx.fillStyle='rgba(0,0,0,0.7)';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='#fff';
  ctx.font='30px sans-serif';
  ctx.textAlign='center';
  ctx.fillText('Game Over',canvas.width/2,canvas.height/2-20);
  ctx.fillText('Score: '+score,canvas.width/2,canvas.height/2+20);
  startBtn.textContent='Play Again';
  startBtn.style.display='block';
}

function spawnEnemy(){
  const size=30;
  const x=Math.random()*(canvas.width-size);
  enemies.push({x,y: -size,w:size,h:size,dy:2});
}

function update(){
  // move player
  if(keys.left||touch.left) player.dx=-4; else if(keys.right||touch.right) player.dx=4; else player.dx=0;
  player.x+=player.dx;
  if(player.x<0) player.x=0;
  if(player.x+player.w>canvas.width) player.x=canvas.width-player.w;

  // shooting
  if((keys.shoot||touch.shoot) && !player.shootCooldown){
    bullets.push({x:player.x+player.w/2-2,y:player.y,w:4,h:10,dy:-6});
    player.shootCooldown=15; // frames
  }
  if(player.shootCooldown) player.shootCooldown--;

  // update bullets
  bullets.forEach(b=>b.y+=b.dy);
  bullets=bulletts.filter(b=>b.y+b.h>0);

  // update enemies
  enemies.forEach(e=>e.y+=e.dy);
  enemies=enemies.filter(e=>e.y<canvas.height);

  // collisions
  bullets.forEach((b,i)=>{
    enemies.forEach((e,j)=>{
      if(b.x<e.x+e.w && b.x+b.w>e.x && b.y<e.y+e.h && b.y+b.h>e.y){
        bullets.splice(i,1);
        enemies.splice(j,1);
        score+=10;scoreEl.textContent='Score: '+score;
      }
    });
  });

  // enemy hits player
  enemies.forEach(e=>{
    if(e.x<player.x+player.w && e.x+e.w>player.x && e.y<player.y+player.h && e.y+e.h>player.y){
      endGame();
    }
  });

  // draw
  ctx.clearRect(0,0,canvas.width,canvas.height);
  // player
  ctx.fillStyle='#0f0';
  ctx.fillRect(player.x,player.y,player.w,player.h);
  // bullets
  ctx.fillStyle='#ff0';
  bullets.forEach(b=>ctx.fillRect(b.x,b.y,b.w,b.h));
  // enemies
  ctx.fillStyle='#f00';
  enemies.forEach(e=>ctx.fillRect(e.x,e.y,e.w,e.h));
}

// keyboard
document.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft' || e.key==='a') keys.left=true;
  if(e.key==='ArrowRight' || e.key==='d') keys.right=true;
  if(e.key===' ' ) keys.shoot=true;
});
document.addEventListener('keyup',e=>{
  if(e.key==='ArrowLeft' || e.key==='a') keys.left=false;
  if(e.key==='ArrowRight' || e.key==='d') keys.right=false;
  if(e.key===' ') keys.shoot=false;
});

// touch / mouse buttons
function setTouch(id, state){
  touch[id]=state;
}
['leftBtn','rightBtn','shootBtn'].forEach(id=>{
  const btn=document.getElementById(id);
  btn.addEventListener('mousedown',()=>setTouch(id.replace('Btn',''),true));
  btn.addEventListener('mouseup',()=>setTouch(id.replace('Btn',''),false));
  btn.addEventListener('mouseleave',()=>setTouch(id.replace('Btn',''),false));
  btn.addEventListener('touchstart',e=>{e.preventDefault();setTouch(id.replace('Btn',''),true);});
  btn.addEventListener('touchend',e=>{e.preventDefault();setTouch(id.replace('Btn',''),false);});
});

startBtn.addEventListener('click',startGame);
