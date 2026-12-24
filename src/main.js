import {
  HOTBAR,
  ITEM_DEFINITIONS,
  RECIPES,
  canCraft,
  createInitialState,
  craft,
  deserializeState,
  eat,
  getCell,
  mineBlock,
  movePlayer,
  placeBlock,
  serializeState,
  tickSurvival
} from './logic.js';
import { drawGame, pickCell } from './renderer.js';

const SAVE_KEY = 'voxel-haven-save-v1';
const canvas = document.querySelector('#game');
const toast = document.querySelector('#toast');
const hotbar = document.querySelector('#hotbar');
const inventory = document.querySelector('#inventory');
const recipes = document.querySelector('#recipes');
const selectionLabel = document.querySelector('#selection-label');
const selectedItemLabel = document.querySelector('#selected-item-label');
let state = createInitialState((Date.now() ^ 0x9e3779b9) >>> 0);
let selected = findAdjacentSelection();
let hovered = null;
let toastTimer = null;
let lastSurvivalTick = performance.now();

function findAdjacentSelection() {
  const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  for (const [dx, dy] of directions) {
    const x = state.player.x + dx;
    const y = state.player.y + dy;
    if (getCell(state.world, x, y)) {
      return { x, y };
    }
  }
  return { x: state.player.x, y: state.player.y };
}

function showMessage(message) {
  if (!message) {
    return;
  }
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2200);
}

function itemLabel(item) {
  return ITEM_DEFINITIONS[item]?.label || item;
}

function buildHotbar() {
  hotbar.replaceChildren();
  HOTBAR.forEach((item, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'hotbar-slot';
    button.dataset.item = item;
    button.title = `${itemLabel(item)} (${index + 1})`;
    const swatch = document.createElement('span');
    swatch.className = 'swatch';
    swatch.style.background = ITEM_DEFINITIONS[item].top || ITEM_DEFINITIONS[item].color;
    const label = document.createElement('span');
    label.className = 'slot-label';
    label.textContent = String(index + 1);
    const count = document.createElement('span');
    count.className = 'slot-count';
    button.append(swatch, label, count);
    button.addEventListener('click', () => selectItem(item));
    hotbar.append(button);
  });
}

function buildRecipes() {
  recipes.replaceChildren();
  for (const recipe of RECIPES) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'recipe-button';
    button.dataset.recipe = recipe.id;
    const title = document.createElement('strong');
    title.textContent = recipe.label;
    const ingredients = document.createElement('small');
    ingredients.textContent = Object.entries(recipe.input)
      .map(([item, count]) => `${count} ${itemLabel(item)}`)
      .join(' + ');
    button.append(title, ingredients);
    button.addEventListener('click', () => {
      showMessage(craft(state, recipe.id).message);
      renderAll();
    });
    recipes.append(button);
  }
}

function selectItem(item) {
  state.selectedItem = item;
  renderHotbar();
  selectedItemLabel.textContent = `Build item: ${itemLabel(item)}`;
}

function renderHotbar() {
  for (const button of hotbar.querySelectorAll('.hotbar-slot')) {
    const item = button.dataset.item;
    button.classList.toggle('active', item === state.selectedItem);
    button.querySelector('.slot-count').textContent = state.inventory[item] || 0;
  }
  selectedItemLabel.textContent = `Build item: ${itemLabel(state.selectedItem)}`;
}

function renderInventory() {
  inventory.replaceChildren();
  const entries = Object.entries(state.inventory).filter(([, count]) => count > 0);
  if (entries.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'muted';
    empty.textContent = 'Inventory empty';
    inventory.append(empty);
    return;
  }
  entries.sort(([a], [b]) => itemLabel(a).localeCompare(itemLabel(b)));
  for (const [item, count] of entries) {
    const row = document.createElement('div');
    row.className = 'inventory-row';
    const name = document.createElement('span');
    name.textContent = itemLabel(item);
    const amount = document.createElement('strong');
    amount.textContent = count;
    row.append(name, amount);
    inventory.append(row);
  }
}

function renderRecipes() {
  for (const button of recipes.querySelectorAll('.recipe-button')) {
    button.disabled = !canCraft(state.inventory, button.dataset.recipe);
  }
}

function renderStats() {
  for (const stat of ['health', 'hunger', 'energy']) {
    const value = Math.round(state.stats[stat]);
    document.querySelector(`#${stat}-fill`).style.width = `${value}%`;
    document.querySelector(`#${stat}-value`).textContent = value;
  }
}

function renderSelection() {
  const cell = getCell(state.world, selected.x, selected.y);
  selectionLabel.textContent = cell
    ? `Selected: ${itemLabel(cell.top)} at ${selected.x}, ${selected.y} (height ${cell.height})`
    : 'Selected: outside the world';
}

function renderAll() {
  renderHotbar();
  renderInventory();
  renderRecipes();
  renderStats();
  renderSelection();
}

function perform(action) {
  const result = action();
  showMessage(result.message);
  renderAll();
}

function saveGame() {
  localStorage.setItem(SAVE_KEY, serializeState(state));
  showMessage('World saved in this browser.');
}

function loadGame() {
  const saved = localStorage.getItem(SAVE_KEY);
  if (!saved) {
    showMessage('No saved world found.');
    return;
  }
  try {
    state = deserializeState(saved);
    selected = findAdjacentSelection();
    renderAll();
    showMessage('Saved world loaded.');
  } catch {
    showMessage('The save data could not be loaded.');
  }
}

function newWorld() {
  if (!window.confirm('Generate a new world? Save your current world first if you want to keep it.')) {
    return;
  }
  state = createInitialState((Date.now() ^ 0x85ebca6b) >>> 0);
  selected = findAdjacentSelection();
  renderAll();
  showMessage('New world generated.');
}

function move(dx, dy) {
  const result = movePlayer(state, dx, dy);
  if (!result.moved) {
    showMessage(result.message);
  }
  const next = { x: state.player.x + dx, y: state.player.y + dy };
  selected = getCell(state.world, next.x, next.y) ? next : findAdjacentSelection();
  renderAll();
}

const directions = {
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0]
};

window.addEventListener('keydown', (event) => {
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
    return;
  }
  if (event.ctrlKey && event.code === 'KeyS') {
    event.preventDefault();
    saveGame();
    return;
  }
  const direction = directions[event.code];
  if (direction) {
    event.preventDefault();
    move(...direction);
    return;
  }
  if (event.code === 'KeyF') {
    perform(() => mineBlock(state, selected.x, selected.y));
  } else if (event.code === 'KeyB') {
    perform(() => placeBlock(state, selected.x, selected.y));
  } else if (event.code === 'KeyE') {
    perform(() => eat(state, 'berries'));
  } else if (/^Digit[1-9]$/.test(event.code)) {
    const item = HOTBAR[Number(event.code.slice(-1)) - 1];
    if (item) {
      selectItem(item);
    }
  }
});

const touchDirections = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0]
};

for (const button of document.querySelectorAll('[data-direction]')) {
  button.addEventListener('click', () => {
    const direction = touchDirections[button.dataset.direction];
    if (direction) {
      move(...direction);
    }
  });
}

canvas.addEventListener('click', (event) => {
  const cell = pickCell(canvas, state, event.clientX, event.clientY);
  if (cell) {
    selected = cell;
    renderSelection();
  }
});

canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  const cell = pickCell(canvas, state, event.clientX, event.clientY);
  if (cell) {
    selected = cell;
    perform(() => mineBlock(state, selected.x, selected.y));
  }
});

canvas.addEventListener('mousemove', (event) => {
  hovered = pickCell(canvas, state, event.clientX, event.clientY);
});

canvas.addEventListener('mouseleave', () => {
  hovered = null;
});

for (const id of ['mine', 'touch-mine']) {
  document.querySelector(`#${id}`).addEventListener('click', () => {
    perform(() => mineBlock(state, selected.x, selected.y));
  });
}
for (const id of ['place', 'touch-place']) {
  document.querySelector(`#${id}`).addEventListener('click', () => {
    perform(() => placeBlock(state, selected.x, selected.y));
  });
}
for (const id of ['eat', 'touch-eat']) {
  document.querySelector(`#${id}`).addEventListener('click', () => {
    perform(() => eat(state, 'berries'));
  });
}
document.querySelector('#save').addEventListener('click', saveGame);
document.querySelector('#load').addEventListener('click', loadGame);
document.querySelector('#new-world').addEventListener('click', newWorld);
window.addEventListener('resize', () => drawGame(canvas, state, selected, hovered));

function frame(now) {
  if (now - lastSurvivalTick >= 1000) {
    const result = tickSurvival(state, 1);
    lastSurvivalTick = now;
    if (result.respawned) {
      selected = findAdjacentSelection();
      showMessage(result.message);
    }
    renderStats();
  }
  drawGame(canvas, state, selected, hovered);
  requestAnimationFrame(frame);
}

buildHotbar();
buildRecipes();
renderAll();
requestAnimationFrame(frame);
