"use strict";
const canvas = document.getElementById("game-canvas");
if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error("Canvas not found");
}
const ctx = canvas.getContext("2d");
if (!ctx) {
    throw new Error("2D context not available");
}
const scoreValue = document.getElementById("score-value");
const difficultyValue = document.getElementById("difficulty-value");
const startButton = document.getElementById("start-button");
startButton.addEventListener("click", (event) => {
    gameLoop();
    event.preventDefault();
    startButton.disabled = true;
    startButton.hidden = true;
});
const muteButton = document.getElementById("mute-button");
muteButton.addEventListener("click", (event) => {
    if (backgroundMusic.muted) {
        backgroundMusic.muted = false;
        muteButton.textContent = "🔊";
    }
    else {
        backgroundMusic.muted = true;
        muteButton.textContent = "🔇";
    }
    event.preventDefault();
});
const volumeSlider = document.getElementById("volume-slider");
volumeSlider.value = "50"; // Default volume at 50%
volumeSlider.addEventListener("input", (event) => {
    const volume = parseFloat(volumeSlider.value) / 100;
    backgroundMusic.volume = volume;
    event.preventDefault();
});
const dedSound = new Audio('./media/game-over.mp3');
dedSound.preload = 'auto';
const backgroundMusic = new Audio('./media/background-music.mp3');
backgroundMusic.preload = 'auto';
backgroundMusic.loop = true;
backgroundMusic.playbackRate = 1.1;
backgroundMusic.volume = 0.5;
/**
 * Logs all provided arguments to the console if debugMode is true.
 * @param args - Any number of values to be logged.
 */
function logDebug(...args) {
    if (debugMode) {
        // Passes ALL arguments directly to console.log
        console.log(...args);
    }
}
const debugMode = true;
var gameOver = false;
canvas.width = 1200;
canvas.height = 700;
var score = 0;
var difficulty = 1;
var hallucinationMode = false;
var tickRate = 20;
var speedBoost = tickRate * 2;
let animationTickCount = 0;
const DED_ANIMATION_INTERVAL = 10;
const tileSize = 20;
const snakeInitialPosition = { x: tileSize * 2, y: tileSize * 2 };
const biteSound = new Audio('./media/bite.mp3');
biteSound.preload = 'auto';
var MovementDirection;
(function (MovementDirection) {
    MovementDirection["Up"] = "Up";
    MovementDirection["Down"] = "Down";
    MovementDirection["Left"] = "Left";
    MovementDirection["Right"] = "Right";
})(MovementDirection || (MovementDirection = {}));
// The snake object representing the player's snake
const snake = {
    body: [
        { x: snakeInitialPosition.x, y: snakeInitialPosition.y },
    ],
    colour: "lime",
    direction: null,
};
// Array to hold all food items in the game
const apples = [];
/**
 * Generates a random position on the canvas aligned to the tile size.
 * @returns A Coord object with random x and y positions.
 */
function getRandomPosition() {
    let xRand = Math.floor(Math.random() * canvas.width);
    let yRand = Math.floor(Math.random() * canvas.height);
    const xTiles = xRand - (xRand % tileSize);
    const yTiles = yRand - (yRand % tileSize);
    return { x: xTiles, y: yTiles };
}
// Handles setting the new direction (Arrow Keys)
function handleDirectionKeydown(event) {
    event.preventDefault();
    const key = event.key;
    // Prevents direction reversal (e.g., trying to go Up when currently going Down)
    if (isOppositeDirection(snake.direction, key)) {
        return;
    }
    let newDirection = null;
    switch (key) {
        case "ArrowUp":
            newDirection = MovementDirection.Up;
            break;
        case "ArrowDown":
            newDirection = MovementDirection.Down;
            break;
        case "ArrowLeft":
            newDirection = MovementDirection.Left;
            break;
        case "ArrowRight":
            newDirection = MovementDirection.Right;
            break;
    }
    if (newDirection !== null) {
        snake.direction = newDirection;
    }
}
// Handles the speed boost (Space Bar)
function handleSpeedBoostKeydown(event) {
    // We only care about the Space key and want to skip keys handled by direction
    if (event.code === 'Space') {
        event.preventDefault();
        // Set to high speed
        tickRate = speedBoost;
        logDebug("Speed Boost ON");
    }
}
function handleSpeedBoostKeyup(event) {
    if (event.code === 'Space') {
        event.preventDefault();
        // Reset to normal speed
        tickRate = 20 + difficulty;
        logDebug("Speed Boost OFF");
    }
}
// Directional keys: Only need a single keydown event to set the next direction
document.addEventListener("keydown", handleDirectionKeydown);
// Speed boost: Needs a keydown to start and a keyup to stop
document.addEventListener("keydown", handleSpeedBoostKeydown);
document.addEventListener("keyup", handleSpeedBoostKeyup);
// Optional: Add logging/debugging for other keys
document.addEventListener("keydown", (event) => logDebug(event.key));
/**
 * Checks if the new direction is opposite to the current direction.
 * @param currentDirection - The current movement direction of the snake.
 * @param newDirection - The new direction input as a string (keypress event).
 * @returns
 */
function isOppositeDirection(currentDirection, newDirection) {
    return ((currentDirection === MovementDirection.Up && newDirection === "ArrowDown") ||
        (currentDirection === MovementDirection.Down && newDirection === "ArrowUp") ||
        (currentDirection === MovementDirection.Left && newDirection === "ArrowRight") ||
        (currentDirection === MovementDirection.Right && newDirection === "ArrowLeft"));
}
/**
 *  Redraws the game world by updating the snake's position, checking for food consumption,
 *  and rendering the playing field, food, and snake.
 */
function redrawGameWorld() {
    if (!snake.direction)
        return;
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
    if (newHead.x < 0)
        newHead.x = canvas.width - tileSize;
    if (newHead.x >= canvas.width)
        newHead.x = 0;
    if (newHead.y < 0)
        newHead.y = canvas.height - tileSize;
    if (newHead.y >= canvas.height)
        newHead.y = 0;
    //snake.body[0] = newHead!;
    snake.body.unshift(newHead);
    if (snakeIsCannibal()) {
        logDebug("Snake ate itself! Game over.");
        gameOver = true;
        backgroundMusic.pause();
        snakeDedSound();
    }
    if (snakeEatsFood()) {
        weAreWinning();
    }
    else {
        if (!hallucinationMode) {
            snake.body.pop();
        }
        ;
    }
    logDebug("New head position:", newHead);
    drawPlayingField();
    drawFood();
    drawSnake();
}
/**
 * Handles the event when the snake eats food.
 * Increases score, tick rate, and difficulty, plays sound, and adds new food.
 */
function weAreWinning() {
    logDebug("Snake ate food!");
    score++;
    if (score % 5 === 0) {
        tickRate += difficulty;
        difficulty++;
    }
    // Update score and difficulty display
    scoreValue.textContent = score.toString();
    difficultyValue.textContent = difficulty.toString();
    biteSound.currentTime = 0; // rewind to start (important if played before)
    biteSound.play();
    // Add new food to the game after eating one
    addFood();
}
/**
 * Draws the snake on the canvas.
 */
function drawSnake() {
    ctx.fillStyle = snake.colour;
    for (const segment of snake.body) {
        ctx.fillRect(segment.x, segment.y, tileSize, tileSize);
    }
}
/**
 * Draws all food items on the canvas.
 */
function drawFood() {
    for (const segment of apples) {
        ctx.fillStyle = segment.colour;
        ctx.fillRect(segment.position.x, segment.position.y, tileSize, tileSize);
    }
}
/**
 * Adds a new food item at a random position on the canvas that does not collide with the snake.
 * Does not draw the food; it will be drawn in the next game loop iteration.
 */
function addFood() {
    let newFood = { position: getRandomPosition(), colour: "red" };
    while (foodCollidesWithSnake(newFood)) {
        newFood.position = getRandomPosition();
    }
    apples.push(newFood);
}
/**
 * Checks if the given food item collides with any segment of the snake.
 * @param food - The food item to check for collision.
 * @returns True if the food collides with the snake, false otherwise.
 */
function foodCollidesWithSnake(food) {
    for (let i = 0; i < snake.body.length; i++) {
        const segment = snake.body[i];
        if (segment.x === food.position.x && segment.y === food.position.y) {
            return true;
        }
    }
    return false;
}
/** Checks if the snake's head is on the same position as any food item.
 * If so, removes that food item from the game.
 * @returns True if the snake ate food, false otherwise.
 */
function snakeEatsFood() {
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
/**
 * Checks if the snake's head collides with its own body.
 * @returns True if the snake eats itself, false otherwise.
 */
function snakeIsCannibal() {
    const head = snake.body[0];
    for (let i = 1; i < snake.body.length; i++) {
        const segment = snake.body[i];
        if (head.x === segment.x && head.y === segment.y) {
            return true;
        }
    }
    return false;
}
/**
 * Draws the playing field grid on the canvas.
 */
function drawPlayingField() {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#232323ff";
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
/**
 * Animates the snake's death.
 */
function snakeDed() {
    if (snake.colour === "red")
        snake.colour = "lime";
    else
        snake.colour = "red";
    snake.body.forEach(segment => {
        ctx.fillStyle = snake.colour;
        ctx.fillRect(segment.x, segment.y, tileSize, tileSize);
    });
}
function snakeDedSound() {
    dedSound.currentTime = 0;
    dedSound.play();
}
/**
 * The main game loop that updates the game state and redraws the game world.
 */
function gameLoop() {
    setTimeout(() => {
        if (!gameOver)
            redrawGameWorld();
        else {
            animationTickCount++;
            if (animationTickCount >= DED_ANIMATION_INTERVAL) {
                snakeDed();
                animationTickCount = 0;
            }
        }
        requestAnimationFrame(gameLoop);
    }, 1000 / tickRate);
}
// initial setup of the world
drawPlayingField();
drawSnake();
// adding first food, will be drawn as soon as game loop starts / player start moving
addFood();
// the game starts!
backgroundMusic.play()
    .catch(error => {
    console.error("Autoplay failed:", error);
    // Inform the user they need to click to enable audio
});
//gameLoop();
