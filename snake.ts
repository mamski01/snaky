const canvas = document.getElementById("game-canvas")! as HTMLCanvasElement;
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("Canvas not found");
}

const ctx = canvas.getContext("2d")!;
if (!ctx) {
  throw new Error("2D context not available");
}

const scoreValue = document.getElementById("score-value")! as HTMLSpanElement;
const difficultyValue = document.getElementById("difficulty-value")! as HTMLSpanElement;

const debugMode = true;

/**
 * Logs all provided arguments to the console if debugMode is true.
 * @param args - Any number of values to be logged.
 */
function logDebug(...args: any[]) {
  if (debugMode) {
    // Passes ALL arguments directly to console.log
    console.log(...args);
  }
}

canvas.width = 800;
canvas.height = 600;

var score = 0;
var difficulty = 1;
var hallucinationMode = true;

const tileSize = 5;
const snakeInitialPosition = { x: tileSize * 2, y: tileSize * 2 };

var tickRate = 20;

enum MovementDirection {
  Up = "Up",
  Down = "Down",
  Left = "Left",
  Right = "Right",
}

interface Coord {
  x: number;
  y: number;
}

interface Snake {
  body: Coord[],
  colour: string,
  direction?: MovementDirection | null,
}
const snake: Snake = {
  body: [
    { x: snakeInitialPosition.x, y: snakeInitialPosition.y },
  ],
  colour: "lime",
  direction: null,
};

interface Food {
  position: Coord,
  colour: string,
}

function getRandomPosition(): Coord {

  let xRand = Math.floor(Math.random() * canvas.width);
  let yRand = Math.floor(Math.random() * canvas.height);

  const xTiles = xRand - (xRand % tileSize);
  const yTiles = yRand - (yRand % tileSize);

  return { x: xTiles, y: yTiles };
}


const apples: Food[] = [
  { position: getRandomPosition(), colour: "red" }
];

console.log(Math.floor(Math.random() * canvas.width));

document.addEventListener("keydown", (event: KeyboardEvent) => {

  logDebug(event.key);
  switch (event.key) {
    case "ArrowUp":
      snake.direction = MovementDirection.Up;
      break;
    case "ArrowDown":
      snake.direction = MovementDirection.Down;
      break;
    case "ArrowLeft":
      snake.direction = MovementDirection.Left;
      break;
    case "ArrowRight":
      snake.direction = MovementDirection.Right;
      break;
    default:
      return;
  }

  event.preventDefault();
});


function redrawGameWorld() {

  if (!snake.direction) return;

  const head = snake.body[0];
  let newHead;

  switch (snake.direction) {
    case MovementDirection.Up:
      newHead = { x: head.x, y: head.y - tileSize };
      break;
    case MovementDirection.Down:
      newHead = { x: head.x, y: head.y + tileSize };
      break;
    case MovementDirection.Left:
      newHead = { x: head.x - tileSize, y: head.y };
      break;
    case MovementDirection.Right:
      newHead = { x: head.x + tileSize, y: head.y };
      break;
  }

  if (newHead!.x < 0) newHead!.x = canvas.width - tileSize;
  if (newHead!.x >= canvas.width) newHead!.x = 0;
  if (newHead!.y < 0) newHead!.y = canvas.height - tileSize;
  if (newHead!.y >= canvas.height) newHead!.y = 0;

  //snake.body[0] = newHead!;
  snake.body.unshift(newHead!);
  if (snakeEatsFood()) { weAreWinning() }
  else {
    if (!hallucinationMode) { snake.body.pop() };
  }

  logDebug("New head position:", newHead);
  drawPlayingField();
  drawFood();
  drawSnake();
}

function weAreWinning() {
  logDebug("Snake ate food!");
  score++;
  tickRate += difficulty;
  difficulty++;

  scoreValue.textContent = score.toString();
  difficultyValue.textContent = difficulty.toString();

  addFood();
}

function drawSnake() {
  ctx.fillStyle = snake.colour;
  for (const segment of snake.body) {
    ctx.fillRect(segment.x, segment.y, tileSize, tileSize);
  }
}

function drawFood() {
  for (const segment of apples) {
    ctx.fillStyle = segment.colour;
    ctx.fillRect(segment.position.x, segment.position.y, tileSize, tileSize);
  }
}

function addFood() {
  let newFood: Food = { position: getRandomPosition(), colour: "red" };
  while (foodCollidesWithSnake(newFood)) {
    newFood.position = getRandomPosition();
  }
  apples.push(newFood);
}


function foodCollidesWithSnake(food : Food) {
  for (let i = 0; i < snake.body.length; i++) {
    const segment = snake.body[i];
    if (segment.x === food.position.x && segment.y === food.position.y) {
      return true;
    }
  }
  return false;
}

function snakeEatsFood() : boolean {
  const head = snake.body[0];
  for (let i = 0; i < apples.length; i++) {
    const food = apples[i];
    if (head.x === food.position.x && head.y === food.position.y) {
      apples.splice(i, 1);
      return true;
    }
  }
  return false;
}




function drawPlayingField() {
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "gray";
  ctx.lineWidth = 0.5;
  ctx.beginPath();

  for (let x = 0; x <= canvas.width; x += tileSize) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
  }
  for (let y = 0; y <= canvas.height; y += tileSize) {
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
  }

  ctx.stroke();
}

drawPlayingField();
drawSnake();

function gameLoop() {
  setTimeout(() => {
    redrawGameWorld();
    
    requestAnimationFrame(gameLoop);
  }, 1000 / tickRate);
}
gameLoop();



