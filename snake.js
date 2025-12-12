"use strict";
const canvas = document.getElementById("game-canvas");
if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error("Canvas not found");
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
    switch (event.key) {
        case "ArrowUp":
        case "ArrowDown":
        case "ArrowLeft":
        case "ArrowRight":
            event.preventDefault();
            break;
        default:
            return;
    }
});
function drawPlayingField() {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = snake.colour;
    ctx.fillRect(snake.body[0].x, snake.body[0].y, tileSize, tileSize);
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
