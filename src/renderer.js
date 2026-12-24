import { BLOCK_DEFINITIONS, getCell } from './logic.js';

const TILE_WIDTH = 64;
const TILE_HEIGHT = 32;
const BLOCK_HEIGHT = 22;

function rawProject(x, y, z) {
  return {
    x: (x - y) * (TILE_WIDTH / 2),
    y: (x + y) * (TILE_HEIGHT / 2) - z * BLOCK_HEIGHT
  };
}

function computeCamera(canvas, state) {
  const cell = getCell(state.world, state.player.x, state.player.y);
  const center = rawProject(state.player.x + 0.5, state.player.y + 0.5, cell.height);
  return {
    x: center.x - canvas.clientWidth / 2,
    y: center.y - canvas.clientHeight / 2 + 70
  };
}

function project(x, y, z, camera) {
  const point = rawProject(x, y, z);
  return { x: point.x - camera.x, y: point.y - camera.y };
}

function diamondPoints(x, y, z, camera) {
  return [
    project(x, y, z, camera),
    project(x + 1, y, z, camera),
    project(x + 1, y + 1, z, camera),
    project(x, y + 1, z, camera)
  ];
}

function tracePolygon(context, points) {
  context.beginPath();
  context.moveTo(points[0].x, points[0].y);
  for (let index = 1; index < points.length; index += 1) {
    context.lineTo(points[index].x, points[index].y);
  }
  context.closePath();
}

function fillPolygon(context, points, color) {
  tracePolygon(context, points);
  context.fillStyle = color;
  context.fill();
}

function sortedCells(world) {
  return [...world.cells].sort((a, b) => (a.x + a.y) - (b.x + b.y) || a.x - b.x);
}

function drawCell(context, cell, state, selected, hovered, camera) {
  const definition = BLOCK_DEFINITIONS[cell.top] || BLOCK_DEFINITIONS.dirt;
  const z = cell.height;
  const top = diamondPoints(cell.x, cell.y, z, camera);
  if (cell.height > 0) {
    const leftTop = top[3];
    const leftBottom = top[2];
    const rightTop = top[2];
    const rightBottom = top[1];
    const leftBaseTop = project(cell.x, cell.y + 1, 0, camera);
    const leftBaseBottom = project(cell.x + 1, cell.y + 1, 0, camera);
    const rightBaseBottom = project(cell.x + 1, cell.y, 0, camera);
    fillPolygon(context, [leftTop, leftBottom, leftBaseBottom, leftBaseTop], definition.left);
    fillPolygon(context, [rightTop, rightBottom, rightBaseBottom, leftBaseBottom], definition.right);
  }
  const wave = cell.top === 'water' ? Math.sin(state.elapsed * 2 + cell.x + cell.y) * 0.04 : 0;
  context.save();
  context.globalAlpha = cell.top === 'water' ? 0.82 + wave : 1;
  if (cell.top === 'lantern') {
    context.shadowColor = '#ffd37a';
    context.shadowBlur = 24;
  }
  fillPolygon(context, top, definition.top);
  context.restore();
  tracePolygon(context, top);
  context.strokeStyle = 'rgba(20, 28, 35, 0.28)';
  context.lineWidth = 1;
  context.stroke();
  if (cell.top === 'grass') {
    const center = project(cell.x + 0.5, cell.y + 0.5, z, camera);
    context.fillStyle = 'rgba(255, 255, 255, 0.12)';
    context.fillRect(center.x - 8, center.y - 2, 5, 2);
    context.fillRect(center.x + 4, center.y + 3, 7, 2);
  }
  if (cell.top === 'crystal') {
    const center = project(cell.x + 0.5, cell.y + 0.5, z, camera);
    context.fillStyle = 'rgba(255, 255, 255, 0.65)';
    context.beginPath();
    context.moveTo(center.x, center.y - 12);
    context.lineTo(center.x + 5, center.y);
    context.lineTo(center.x, center.y + 5);
    context.lineTo(center.x - 5, center.y);
    context.closePath();
    context.fill();
  }
  if (selected && selected.x === cell.x && selected.y === cell.y) {
    tracePolygon(context, top);
    context.strokeStyle = '#f7f3e8';
    context.lineWidth = 2.5;
    context.stroke();
  } else if (hovered && hovered.x === cell.x && hovered.y === cell.y) {
    tracePolygon(context, top);
    context.strokeStyle = '#ffd37a';
    context.lineWidth = 2;
    context.stroke();
  }
}

function drawPlayer(context, state, camera) {
  const cell = getCell(state.world, state.player.x, state.player.y);
  const point = project(state.player.x + 0.5, state.player.y + 0.5, cell.height, camera);
  const bob = Math.sin(state.elapsed * 6) * 1.5;
  context.save();
  context.translate(point.x, point.y + bob);
  context.fillStyle = 'rgba(0, 0, 0, 0.25)';
  context.beginPath();
  context.ellipse(0, 3, 14, 6, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#263238';
  context.fillRect(-9, -9, 7, 12);
  context.fillRect(2, -9, 7, 12);
  context.fillStyle = '#e76f51';
  context.beginPath();
  context.roundRect(-13, -34, 26, 27, 6);
  context.fill();
  context.fillStyle = '#f4d35e';
  context.beginPath();
  context.roundRect(-11, -51, 22, 20, 7);
  context.fill();
  context.fillStyle = '#263238';
  context.fillRect(-6, -44, 4, 5);
  context.fillRect(3, -44, 4, 5);
  context.fillStyle = '#f4f1de';
  context.fillRect(-2, -36, 4, 3);
  context.restore();
}

export function resizeCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  const context = canvas.getContext('2d');
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  return context;
}

export function drawGame(canvas, state, selected, hovered) {
  const context = resizeCanvas(canvas);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const background = context.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, '#182b35');
  background.addColorStop(1, '#0d171d');
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);
  const camera = computeCamera(canvas, state);
  for (const cell of sortedCells(state.world)) {
    drawCell(context, cell, state, selected, hovered, camera);
  }
  drawPlayer(context, state, camera);
}

function pointInPolygon(point, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const a = polygon[i];
    const b = polygon[j];
    const intersects = ((a.y > point.y) !== (b.y > point.y)) &&
      (point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x);
    if (intersects) {
      inside = !inside;
    }
  }
  return inside;
}

export function pickCell(canvas, state, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const point = { x: clientX - rect.left, y: clientY - rect.top };
  const camera = computeCamera(canvas, state);
  const cells = sortedCells(state.world).reverse();
  for (const cell of cells) {
    if (pointInPolygon(point, diamondPoints(cell.x, cell.y, cell.height, camera))) {
      return { x: cell.x, y: cell.y };
    }
  }
  return null;
}
