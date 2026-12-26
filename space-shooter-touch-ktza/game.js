(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const startBtn = document.getElementById('startBtn');

  const leftBtn = document.getElementById('leftBtn');
  const rightBtn = document.getElementById('rightBtn');
  const shootBtn = document.getElementById('shootBtn');

  const PLAYER_WIDTH = 40;
  const PLAYER_HEIGHT = 20;
  const PLAYER_SPEED = 4;
  const BULLET_SPEED = 6;
  const ENEMY_SPEED = 2;
  const ENEMY_SIZE = 30;
  const SPAWN_INTERVAL = 1500; // ms

  let player, bullets, enemies, keys, lastSpawn, animationId, running;

  function resetGame() {
    player = { x: canvas.width / 2 - PLAYER_WIDTH / 2, y: canvas.height - PLAYER_HEIGHT - 10, w: PLAYER_WIDTH, h: PLAYER_HEIGHT };
    bullets = [];
    enemies = [];
    keys = { left: false, right: false, shoot: false };
    lastSpawn = 0;
    running = true;
    startBtn.style.display = 'none';
    requestAnimationFrame(loop);
  }

  function loop(timestamp) {
    if (!running) return;
    // clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // move player
    if (keys.left) player.x -= PLAYER_SPEED;
    if (keys.right) player.x += PLAYER_SPEED;
    player.x = Math.max(0, Math.min(canvas.width - PLAYER_WIDTH, player.x));

    // shoot
    if (keys.shoot) {
      // limit fire rate
      if (!player.lastShot || timestamp - player.lastShot > 300) {
        bullets.push({ x: player.x + PLAYER_WIDTH / 2 - 2, y: player.y, w: 4, h: 10 });
        player.lastShot = timestamp;
      }
    }

    // update bullets
    bullets.forEach(b => b.y -= BULLET_SPEED);
    bullets = bullets.filter(b => b.y + b.h > 0);

    // spawn enemies
    if (timestamp - lastSpawn > SPAWN_INTERVAL) {
      const ex = Math.random() * (canvas.width - ENEMY_SIZE);
      enemies.push({ x: ex, y: -ENEMY_SIZE, w: ENEMY_SIZE, h: ENEMY_SIZE });
      lastSpawn = timestamp;
    }

    // update enemies
    enemies.forEach(e => e.y += ENEMY_SPEED);
    enemies = enemies.filter(e => e.y < canvas.height);

    // collision bullet‑enemy
    bullets.forEach((b, bi) => {
      enemies.forEach((e, ei) => {
        if (b.x < e.x + e.w && b.x + b.w > e.x && b.y < e.y + e.h && b.y + b.h > e.y) {
          bullets.splice(bi, 1);
          enemies.splice(ei, 1);
        }
      });
    });

    // collision player‑enemy (game over)
    const hit = enemies.some(e =>
      e.x < player.x + player.w && e.x + e.w > player.x &&
      e.y < player.y + player.h && e.y + e.h > player.y);
    if (hit) {
      gameOver();
      return;
    }

    // draw player
    ctx.fillStyle = '#0f0';
    ctx.fillRect(player.x, player.y, player.w, player.h);

    // draw bullets
    ctx.fillStyle = '#ff0';
    bullets.forEach(b => ctx.fillRect(b.x, b.y, b.w, b.h));

    // draw enemies
    ctx.fillStyle = '#f00';
    enemies.forEach(e => ctx.fillRect(e.x, e.y, e.w, e.h));

    animationId = requestAnimationFrame(loop);
  }

  function gameOver() {
    running = false;
    cancelAnimationFrame(animationId);
    startBtn.textContent = 'Play Again';
    startBtn.style.display = 'inline-block';
  }

  // Keyboard handling
  document.addEventListener('keydown', e => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
    if (e.code === 'Space') keys.shoot = true;
  });
  document.addEventListener('keyup', e => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    if (e.code === 'Space') keys.shoot = false;
  });

  // Touch / mouse button handling
  function setKey(key, value) {
    keys[key] = value;
  }

  // left button
  leftBtn.addEventListener('mousedown', () => setKey('left', true));
  leftBtn.addEventListener('touchstart', e => { e.preventDefault(); setKey('left', true); }, { passive: false });
  leftBtn.addEventListener('mouseup', () => setKey('left', false));
  leftBtn.addEventListener('mouseleave', () => setKey('left', false));
  leftBtn.addEventListener('touchend', () => setKey('left', false));
  leftBtn.addEventListener('touchcancel', () => setKey('left', false));

  // right button
  rightBtn.addEventListener('mousedown', () => setKey('right', true));
  rightBtn.addEventListener('touchstart', e => { e.preventDefault(); setKey('right', true); }, { passive: false });
  rightBtn.addEventListener('mouseup', () => setKey('right', false));
  rightBtn.addEventListener('mouseleave', () => setKey('right', false));
  rightBtn.addEventListener('touchend', () => setKey('right', false));
  rightBtn.addEventListener('touchcancel', () => setKey('right', false));

  // shoot button
  shootBtn.addEventListener('mousedown', () => setKey('shoot', true));
  shootBtn.addEventListener('touchstart', e => { e.preventDefault(); setKey('shoot', true); }, { passive: false });
  shootBtn.addEventListener('mouseup', () => setKey('shoot', false));
  shootBtn.addEventListener('mouseleave', () => setKey('shoot', false));
  shootBtn.addEventListener('touchend', () => setKey('shoot', false));
  shootBtn.addEventListener('touchcancel', () => setKey('shoot', false));

  startBtn.addEventListener('click', resetGame);
})();