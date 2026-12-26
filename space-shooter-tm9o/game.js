const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const overlay = document.getElementById('overlay');
const startBtn = document.getElementById('start-btn');

let game = null;
let keys = {};

window.addEventListener('keydown', e => { keys[e.key] = true; e.preventDefault(); });
window.addEventListener('keyup', e => { keys[e.key] = false; });

startBtn.addEventListener('click', () => {
  overlay.classList.add('hidden');
  game = new Game();
  game.loop();
});

// Touch / mouse button handling
const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');
const btnShoot = document.getElementById('btn-shoot');

function setKey(key, val) { keys[key] = val; }
function addControl(btn, key) {
  btn.addEventListener('touchstart', e => { e.preventDefault(); setKey(key, true); });
  btn.addEventListener('touchend', e => { e.preventDefault(); setKey(key, false); });
  btn.addEventListener('mousedown', e => { e.preventDefault(); setKey(key, true); });
  btn.addEventListener('mouseup', e => { e.preventDefault(); setKey(key, false); });
  btn.addEventListener('mouseleave', () => setKey(key, false));
}
addControl(btnLeft, 'ArrowLeft');
addControl(btnRight, 'ArrowRight');
addControl(btnShoot, ' ');

class Game {
  constructor() {
    this.player = { x: 240, y: 580, w: 40, h: 30, speed: 5 };
    this.bullets = [];
    this.enemies = [];
    this.stars = [];
    this.score = 0;
    this.lives = 3;
    this.lastShot = 0;
    this.lastEnemy = 0;
    this.enemySpeed = 2;
    this.running = true;
    for (let i = 0; i < 60; i++) {
      this.stars.push({ x: Math.random() * 480, y: Math.random() * 640, s: Math.random() * 2 + 0.5, sp: Math.random() * 1 + 0.5 });
    }
  }

  loop() {
    if (!this.running) return;
    this.update();
    this.draw();
    requestAnimationFrame(() => this.loop());
  }

  update() {
    const p = this.player;
    if (keys['ArrowLeft'] || keys['a']) p.x -= p.speed;
    if (keys['ArrowRight'] || keys['d']) p.x += p.speed;
    p.x = Math.max(20, Math.min(460, p.x));

    if (keys[' '] && Date.now() - this.lastShot > 200) {
      this.bullets.push({ x: p.x, y: p.y - 15 });
      this.lastShot = Date.now();
    }

    this.bullets = this.bullets.filter(b => { b.y -= 8; return b.y > -10; });

    if (Date.now() - this.lastEnemy > Math.max(400, 1200 - this.score * 10)) {
      this.enemies.push({ x: Math.random() * 420 + 30, y: -30, w: 36, h: 28, speed: this.enemySpeed + Math.random() });
      this.lastEnemy = Date.now();
    }

    this.enemies = this.enemies.filter(e => {
      e.y += e.speed;
      if (e.y > 660) return false;
      if (e.y > 560 && e.y < 610 && Math.abs(e.x - p.x) < 30) {
        this.lives--;
        livesEl.textContent = 'Lives: ' + this.lives;
        if (this.lives <= 0) this.gameOver();
        return false;
      }
      return true;
    });

    for (let i = this.bullets.length - 1; i >= 0; i--) {
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const b = this.bullets[i], e = this.enemies[j];
        if (b && Math.abs(b.x - e.x) < 20 && Math.abs(b.y - e.y) < 20) {
          this.bullets.splice(i, 1);
          this.enemies.splice(j, 1);
          this.score++;
          scoreEl.textContent = 'Score: ' + this.score;
          break;
        }
      }
    }

    this.stars.forEach(s => { s.y += s.sp; if (s.y > 640) { s.y = 0; s.x = Math.random() * 480; } });
  }

  draw() {
    ctx.fillStyle = '#0d0d2b';
    ctx.fillRect(0, 0, 480, 640);

    ctx.fillStyle = '#fff';
    this.stars.forEach(s => { ctx.globalAlpha = s.s / 2.5; ctx.fillRect(s.x, s.y, s.s, s.s); });
    ctx.globalAlpha = 1;

    // Player
    const p = this.player;
    ctx.fillStyle = '#00e5ff';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 15);
    ctx.lineTo(p.x - 18, p.y + 15);
    ctx.lineTo(p.x + 18, p.y + 15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ff6600';
    ctx.fillRect(p.x - 3, p.y + 15, 6, 8);

    // Bullets
    ctx.fillStyle = '#ff0';
    this.bullets.forEach(b => { ctx.fillRect(b.x - 2, b.y - 8, 4, 12); });

    // Enemies
    this.enemies.forEach(e => {
      ctx.fillStyle = '#ff3366';
      ctx.beginPath();
      ctx.moveTo(e.x, e.y + 14);
      ctx.lineTo(e.x - 18, e.y - 14);
      ctx.lineTo(e.x + 18, e.y - 14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillRect(e.x - 4, e.y - 6, 8, 8);
    });
  }

  gameOver() {
    this.running = false;
    overlay.classList.remove('hidden');
    overlay.querySelector('h1').textContent = 'Game Over';
    overlay.querySelector('p').textContent = 'Final Score: ' + this.score;
    startBtn.textContent = 'Play Again';
  }
}
