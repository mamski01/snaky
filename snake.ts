const canvas = document.getElementById("game-canvas")! as HTMLCanvasElement;
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("Canvas not found");
}

const ctx = canvas.getContext("2d")!;
if (!ctx) {
  throw new Error("2D context not available");
}

document.addEventListener("keydown", (event: KeyboardEvent) => {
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

  ctx.strokeStyle = "gray";
  ctx.beginPath();

  for (let x = 0; x <= canvas.width; x += 20) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
  }

  ctx.stroke();
}

drawPlayingField();
