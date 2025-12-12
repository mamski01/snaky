"use strict";
const canvas = document.getElementById("game-canvas");
if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error("Canvas not found");
}
const debugMode = true;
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
canvas.width = 800;
canvas.height = 600;
const tileSize = 20;
const snakeInitialPosition = { x: tileSize * 2, y: tileSize * 2 };
const snake = {
    body: [
        { x: snakeInitialPosition.x, y: snakeInitialPosition.y },
    ],
    colour: "lime"
};
const ctx = canvas.getContext("2d");
if (!ctx) {
    throw new Error("2D context not available");
}
document.addEventListener("keydown", (event) => {
    logDebug(event.key);
    switch (event.key) {
        case "ArrowUp":
            move("ArrowUp");
            break;
        case "ArrowDown":
            move("ArrowDown");
            break;
        case "ArrowLeft":
            move("ArrowLeft");
            break;
        case "ArrowRight":
            move("ArrowRight");
            break;
        default:
            return;
    }
    event.preventDefault();
});
function move(direction) {
    const head = snake.body[0];
    let newHead;
    switch (direction) {
        case "ArrowUp":
            newHead = { x: head.x, y: head.y - tileSize };
            break;
        case "ArrowDown":
            newHead = { x: head.x, y: head.y + tileSize };
            break;
        case "ArrowLeft":
            newHead = { x: head.x - tileSize, y: head.y };
            break;
        case "ArrowRight":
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
    snake.body[0] = newHead;
    logDebug("New head position:", newHead);
    drawPlayingField();
    drawSnake();
}
function drawSnake() {
    ctx.fillStyle = snake.colour;
    for (const segment of snake.body) {
        ctx.fillRect(segment.x, segment.y, tileSize, tileSize);
    }
}
function drawPlayingField() {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "gray";
    ctx.lineWidth = 1;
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
