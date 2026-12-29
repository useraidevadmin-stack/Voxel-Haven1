import {
  BLOCK,
  ITEM,
  ITEM_INFO,
  RECIPES,
  addItem,
  applyFallDamage,
  canCraft,
  canPlaceBlock,
  createInitialState,
  craft,
  deserializeState,
  eat,
  getBlock,
  getDrop,
  getMiningTime,
  getSelectedItem,
  itemName,
  raycastBlock,
  removeItems,
  serializeState,
  setBlock,
  tickSurvival,
  updatePhysics
} from './logic.js';
import { buildMeshes, createRenderer, getEyePosition, getLookDirection, render, uploadMeshes } from './renderer.js';

const SAVE_KEY = 'blockbound-save-v1';
const canvas = document.querySelector('#game');
const toast = document.querySelector('#toast');
const hotbar = document.querySelector('#hotbar');
const inventoryList = document.querySelector('#inventory-list');
const recipes = document.querySelector('#recipes');
const inventoryPanel = document.querySelector('#inventory-panel');
const startOverlay = document.querySelector('#start-overlay');
const mineProgress = document.querySelector('#mine-progress-fill');
const isTouch = window.matchMedia('(pointer: coarse)').matches;
let state = createInitialState((Date.now() ^ 0x9e3779b9) >>> 0);
let renderer = null;
let meshes = buildMeshes(state.world);
let currentHit = null;
let keys = {};
let touch = {};
let mining = { active: false, key: '', progress: 0 };
let placeCooldown = 0;
let inventoryOpen = false;
let pointerLocked = false;
let lookTouch = null;
let lastTime = performance.now();
let hudTimer = 0;
let toastTimer = null;

try {
  renderer = createRenderer(canvas);
  uploadMeshes(renderer, meshes);
} catch (error) {
  document.querySelector('#start-message').textContent = error.message;
  document.querySelector('#play').disabled = true;
  showMessage(error.message);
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

function rebuildMeshes() {
  meshes = buildMeshes(state.world);
  if (renderer) {
    uploadMeshes(renderer, meshes);
  }
}

function renderStats() {
  for (const stat of ['health', 'hunger']) {
    const value = Math.max(0, Math.round(state.stats[stat]));
    document.querySelector(`#${stat}-fill`).style.width = `${value * 5}%`;
    document.querySelector(`#${stat}-value`).textContent = value;
  }
  const air = Math.max(0, Math.round(state.stats.air));
  document.querySelector('#air-fill').style.width = `${air * 10}%`;
  document.querySelector('#air-value').textContent = air;
}

function renderHotbar() {
  hotbar.replaceChildren();
  state.hotbar.forEach((id, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `hotbar-slot${index === state.selectedSlot ? ' active' : ''}`;
    button.title = id ? itemName(id) : 'Empty slot';
    const number = document.createElement('span');
    number.className = 'slot-number';
    number.textContent = index + 1;
    const name = document.createElement('span');
    name.className = 'slot-name';
    name.textContent = id ? itemName(id) : '—';
    if (id) {
      name.style.background = ITEM_INFO[id]?.color || '#777';
    }
    const count = document.createElement('span');
    count.className = 'slot-count';
    count.textContent = id ? state.inventory[id] || 0 : '';
    button.append(number, name, count);
    button.addEventListener('click', () => selectSlot(index));
    hotbar.append(button);
  });
}

function renderInventory() {
  inventoryList.replaceChildren();
  const entries = Object.entries(state.inventory).filter(([, count]) => count > 0);
  if (entries.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'Inventory empty';
    inventoryList.append(empty);
  } else {
    entries.sort(([a], [b]) => itemName(a).localeCompare(itemName(b)));
    for (const [id, count] of entries) {
      const row = document.createElement('div');
      row.className = 'inventory-row';
      const name = document.createElement('span');
      name.textContent = itemName(id);
      const amount = document.createElement('strong');
      amount.textContent = count;
      row.append(name, amount);
      inventoryList.append(row);
    }
  }
  recipes.replaceChildren();
  for (const recipe of RECIPES) {
    const button = document.createElement('button');
    button.type = 'button';
    button.disabled = !canCraft(state.inventory, recipe.id);
    const title = document.createElement('strong');
    title.textContent = recipe.label;
    const ingredients = document.createElement('small');
    ingredients.textContent = Object.entries(recipe.input)
      .map(([id, count]) => `${count} ${itemName(id)}`)
      .join(' + ');
    button.append(title, ingredients);
    button.addEventListener('click', () => {
      showMessage(craft(state, recipe.id).message);
      renderAll();
    });
    recipes.append(button);
  }
}

function renderAll() {
  renderHotbar();
  renderStats();
  document.querySelector('#creative').textContent = `Creative: ${state.creative ? 'On' : 'Off'}`;
  if (inventoryOpen) {
    renderInventory();
  }
}

function selectSlot(index) {
  state.selectedSlot = index;
  renderHotbar();
}

function saveGame() {
  try {
    localStorage.setItem(SAVE_KEY, serializeState(state));
    showMessage('World saved in this browser.');
  } catch {
    showMessage('The world could not be saved.');
  }
}

function loadGame() {
  const saved = localStorage.getItem(SAVE_KEY);
  if (!saved) {
    showMessage('No saved world found.');
    return;
  }
  try {
    state = deserializeState(saved);
    state.selectedSlot = Math.max(0, Math.min(8, state.selectedSlot || 0));
    rebuildMeshes();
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
  rebuildMeshes();
  renderAll();
  showMessage('New world generated.');
}

function toggleCreative() {
  state.creative = !state.creative;
  if (!state.creative) {
    state.player.flying = false;
  }
  renderAll();
  showMessage(`Creative mode ${state.creative ? 'enabled' : 'disabled'}.`);
}

function toggleInventory() {
  inventoryOpen = !inventoryOpen;
  inventoryPanel.classList.toggle('hidden', !inventoryOpen);
  if (inventoryOpen && document.pointerLockElement) {
    document.exitPointerLock();
  }
  renderInventory();
}

function breakBlock(hit) {
  if (!hit || hit.block === BLOCK.BEDROCK) {
    return;
  }
  const drop = getDrop(hit.block);
  if (drop) {
    addItem(state.inventory, drop, 1);
  }
  setBlock(state.world, hit.x, hit.y, hit.z, BLOCK.AIR);
  state.stats.hunger = Math.max(0, state.stats.hunger - 0.05);
  mining.active = false;
  mining.progress = 0;
  rebuildMeshes();
  renderAll();
  showMessage(`Mined ${itemName(hit.block)}.`);
}

function startMining(hit) {
  if (!hit) {
    return;
  }
  if (hit.block === BLOCK.BEDROCK) {
    showMessage('Bedrock cannot be mined.');
    return;
  }
  mining.active = true;
  mining.key = `${hit.x},${hit.y},${hit.z}`;
  mining.progress = 0;
}

function placeBlock(hit) {
  if (!hit || placeCooldown > 0) {
    return;
  }
  const id = getSelectedItem(state);
  const info = ITEM_INFO[id];
  if (!info?.placeable) {
    showMessage('Select a placeable block first.');
    return;
  }
  const x = hit.x + hit.nx;
  const y = hit.y + hit.ny;
  const z = hit.z + hit.nz;
  if (!canPlaceBlock(state, x, y, z)) {
    showMessage('Cannot place a block there.');
    return;
  }
  setBlock(state.world, x, y, z, info.placeable);
  if (!state.creative) {
    removeItems(state.inventory, { [id]: 1 });
  }
  placeCooldown = 0.18;
  rebuildMeshes();
  renderAll();
  showMessage(`Placed ${info.name}.`);
}

function performEat() {
  const selected = getSelectedItem(state);
  const id = ITEM_INFO[selected]?.food ? selected : ITEM.APPLE;
  const result = eat(state, id);
  showMessage(result.message);
  renderAll();
}

function updateMining(dt, hit) {
  placeCooldown = Math.max(0, placeCooldown - dt);
  if (!mining.active) {
    mineProgress.style.width = '0%';
    return;
  }
  const key = hit ? `${hit.x},${hit.y},${hit.z}` : '';
  if (!hit || key !== mining.key) {
    mining.active = false;
    mining.progress = 0;
    mineProgress.style.width = '0%';
    return;
  }
  const time = getMiningTime(hit.block, getSelectedItem(state));
  mining.progress += dt / time;
  mineProgress.style.width = `${Math.min(100, mining.progress * 100)}%`;
  if (mining.progress >= 1) {
    breakBlock(hit);
  }
}

function readInput() {
  const forward = Number(Boolean(keys.KeyW || keys.ArrowUp || touch.forward)) - Number(Boolean(keys.KeyS || keys.ArrowDown || touch.back));
  const right = Number(Boolean(keys.KeyD || keys.ArrowRight || touch.right)) - Number(Boolean(keys.KeyA || keys.ArrowLeft || touch.left));
  return {
    forward,
    right,
    jump: Boolean(keys.Space || touch.jump),
    down: Boolean(keys.KeyC || touch.down),
    sprint: Boolean(keys.ShiftLeft || keys.ShiftRight)
  };
}

window.addEventListener('keydown', (event) => {
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
    return;
  }
  if (event.ctrlKey && event.code === 'KeyS') {
    event.preventDefault();
    saveGame();
    return;
  }
  if (event.repeat) {
    return;
  }
  keys[event.code] = true;
  if (event.code === 'KeyE') {
    toggleInventory();
  } else if (event.code === 'KeyG') {
    toggleCreative();
  } else if (event.code === 'KeyF' && state.creative) {
    state.player.flying = !state.player.flying;
    showMessage(`Flight ${state.player.flying ? 'enabled' : 'disabled'}.`);
  } else if (event.code === 'KeyQ') {
    performEat();
  } else if (/^Digit[1-9]$/.test(event.code)) {
    selectSlot(Number(event.code.slice(-1)) - 1);
  }
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
    event.preventDefault();
  }
});

window.addEventListener('keyup', (event) => {
  keys[event.code] = false;
});

canvas.addEventListener('click', () => {
  if (!isTouch && !pointerLocked && !inventoryOpen) {
    canvas.requestPointerLock();
  }
});

document.addEventListener('pointerlockchange', () => {
  pointerLocked = document.pointerLockElement === canvas;
  if (!isTouch) {
    startOverlay.classList.toggle('hidden', pointerLocked || inventoryOpen);
  }
});

document.addEventListener('mousemove', (event) => {
  if (!pointerLocked) {
    return;
  }
  state.player.yaw -= event.movementX * 0.0022;
  state.player.pitch -= event.movementY * 0.0022;
  state.player.pitch = Math.max(-1.5, Math.min(1.5, state.player.pitch));
});

canvas.addEventListener('mousedown', (event) => {
  if (!pointerLocked || inventoryOpen) {
    return;
  }
  if (event.button === 0) {
    startMining(currentHit);
  } else if (event.button === 2) {
    placeBlock(currentHit);
  }
});

window.addEventListener('mouseup', (event) => {
  if (event.button === 0) {
    mining.active = false;
  }
});

canvas.addEventListener('contextmenu', (event) => event.preventDefault());

canvas.addEventListener('touchstart', (event) => {
  if (event.touches.length === 1) {
    lookTouch = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  }
}, { passive: true });

canvas.addEventListener('touchmove', (event) => {
  if (!lookTouch || event.touches.length !== 1) {
    return;
  }
  const touchPoint = event.touches[0];
  state.player.yaw -= (touchPoint.clientX - lookTouch.x) * 0.005;
  state.player.pitch -= (touchPoint.clientY - lookTouch.y) * 0.005;
  state.player.pitch = Math.max(-1.5, Math.min(1.5, state.player.pitch));
  lookTouch = { x: touchPoint.clientX, y: touchPoint.clientY };
  event.preventDefault();
}, { passive: false });

canvas.addEventListener('touchend', () => {
  lookTouch = null;
});

for (const button of document.querySelectorAll('[data-input]')) {
  const input = button.dataset.input;
  const release = () => {
    touch[input] = false;
  };
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    touch[input] = true;
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('pointerleave', release);
}

document.querySelector('#touch-mine').addEventListener('pointerdown', (event) => {
  event.preventDefault();
  startMining(currentHit);
});
document.querySelector('#touch-mine').addEventListener('pointerup', () => {
  mining.active = false;
});
document.querySelector('#touch-mine').addEventListener('pointercancel', () => {
  mining.active = false;
});
document.querySelector('#touch-mine').addEventListener('pointerleave', () => {
  mining.active = false;
});
document.querySelector('#touch-place').addEventListener('click', () => placeBlock(currentHit));
document.querySelector('#touch-eat').addEventListener('click', performEat);
document.querySelector('#inventory-button').addEventListener('click', toggleInventory);
document.querySelector('#close-inventory').addEventListener('click', toggleInventory);
document.querySelector('#save').addEventListener('click', saveGame);
document.querySelector('#load').addEventListener('click', loadGame);
document.querySelector('#new-world').addEventListener('click', newWorld);
document.querySelector('#creative').addEventListener('click', toggleCreative);
document.querySelector('#play').addEventListener('click', () => {
  startOverlay.classList.add('hidden');
  if (!isTouch) {
    canvas.requestPointerLock();
  }
});

if (isTouch) {
  startOverlay.classList.add('hidden');
}

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;
  if (renderer) {
    if (!inventoryOpen) {
      state.timeOfDay = (state.timeOfDay + dt / 240) % 1;
      const input = readInput();
      const physics = updatePhysics(state, dt, input);
      if (physics.landed && physics.fallDistance > 0) {
        const damage = applyFallDamage(state, physics.fallDistance);
        if (damage > 0) {
          showMessage(`Fall damage: ${Math.ceil(damage)}.`);
        }
      }
      const survival = tickSurvival(state, dt, { inWater: physics.inWater, moving: input.forward !== 0 || input.right !== 0 });
      if (survival.respawned) {
        showMessage('You died and respawned.');
      }
    } else {
      mining.active = false;
    }
    currentHit = raycastBlock(state.world, getEyePosition(state.player), getLookDirection(state.player), 6);
    updateMining(dt, currentHit);
    render(renderer, state, meshes, currentHit);
  }
  hudTimer += dt;
  if (hudTimer >= 0.1) {
    renderStats();
    hudTimer = 0;
  }
  requestAnimationFrame(frame);
}

renderAll();
requestAnimationFrame(frame);
