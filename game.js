const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// IMAGENS
const estradaImg = new Image();
estradaImg.src = "images/estrada.png";

const playerImg = new Image();
playerImg.src = "images/sapo_carro.png";

const enemyImg = new Image();
enemyImg.src = "images/carro_inimigo.png";

// JOGADOR
const player = {
  x: 180,
  y: 450,
  width: 40,
  height: 80,
  speed: 6
};

// INIMIGOS
let enemies = [];
let score = 0;
let gameOver = false;
let estradaY = 0;

// CONTROLOS
const keys = {};
window.addEventListener("keydown", e => keys[e.key] = true);
window.addEventListener("keyup", e => keys[e.key] = false);

// SCORE LIST
function saveScore(newScore) {
  let scores = JSON.parse(localStorage.getItem("sapoScores")) || [];
  scores.push(newScore);
  scores.sort((a,b) => b - a);
  scores = scores.slice(0,5);
  localStorage.setItem("sapoScores", JSON.stringify(scores));
}

function drawScores() {
  const scores = JSON.parse(localStorage.getItem("sapoScores")) || [];
  ctx.fillStyle = "rgba(0,0,0,0.7)";
  ctx.fillRect(220, 80, 160, 200);

  ctx.fillStyle = "#ffd700";
  ctx.font = "18px Arial";
  ctx.fillText("🏆 Scores", 245, 105);

  ctx.fillStyle = "white";
  scores.forEach((s, i) => {
    ctx.fillText(`${i+1}. ${s}`, 245, 135 + i * 25);
  });
}

// INIMIGOS
function spawnEnemy() {
  enemies.push({
    x: Math.random() * 320,
    y: -100,
    width: 40,
    height: 80,
    speed: 4 + Math.random() * 3
  });
}

// COLISÃO
function hit(a, b) {
  return a.x < b.x + b.width &&
         a.x + a.width > b.x &&
         a.y < b.y + b.height &&
         a.y + a.height > b.y;
}

// UPDATE
function update() {
  if (gameOver) return;

  estradaY += 4;
  if (estradaY >= canvas.height) estradaY = 0;

  if (keys["ArrowLeft"] && player.x > 0) player.x -= player.speed;
  if (keys["ArrowRight"] && player.x < canvas.width - player.width)
    player.x += player.speed;

  enemies.forEach(e => {
    e.y += e.speed;
    if (hit(player, e)) {
      gameOver = true;
      saveScore(score);
    }
  });

  enemies = enemies.filter(e => e.y < canvas.height + 100);
  score++;
}

// DRAW
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // estrada animada
  ctx.drawImage(estradaImg, 0, estradaY - canvas.height, 400, 600);
  ctx.drawImage(estradaImg, 0, estradaY, 400, 600);

  // jogador
  ctx.drawImage(playerImg, player.x, player.y, player.width, player.height);

  // inimigos
  enemies.forEach(e => {
    ctx.drawImage(enemyImg, e.x, e.y, e.width, e.height);
  });

  // score
  ctx.fillStyle = "white";
  ctx.font = "18px Arial";
  ctx.fillText("Score: " + score, 10, 30);

  drawScores();

  if (gameOver) {
    ctx.fillStyle = "red";
    ctx.font = "40px Arial";
    ctx.fillText("GAME OVER", 80, 300);
    ctx.font = "16px Arial";
    ctx.fillText("Recarrega para jogar", 120, 330);
  }
}

// LOOP
function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

setInterval(spawnEnemy, 1200);
loop();
