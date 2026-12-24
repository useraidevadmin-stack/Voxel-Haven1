export const SAVE_VERSION = 1;
export const MAX_HEIGHT = 6;

export const BLOCK_DEFINITIONS = {
  grass: { label: 'Grass', top: '#78a85b', left: '#557a45', right: '#446238', placeable: true },
  dirt: { label: 'Dirt', top: '#9a6b45', left: '#765036', right: '#60412d', placeable: true },
  stone: { label: 'Stone', top: '#9aa1a8', left: '#747c84', right: '#5d646b', placeable: true },
  sand: { label: 'Sand', top: '#dbc47b', left: '#b39d5e', right: '#93804b', placeable: true },
  wood: { label: 'Wood', top: '#9a6a3f', left: '#75502f', right: '#5d3e25', placeable: true },
  leaves: { label: 'Leaves', top: '#4f9b58', left: '#397243', right: '#2d5c36', placeable: true },
  crystal: { label: 'Crystal', top: '#8de2e6', left: '#55aeb8', right: '#3d8995', placeable: true },
  planks: { label: 'Planks', top: '#c49a62', left: '#9a7447', right: '#7b5a36', placeable: true },
  masonry: { label: 'Masonry', top: '#b7a99a', left: '#8f8172', right: '#716559', placeable: true },
  lantern: { label: 'Lantern', top: '#ffd37a', left: '#c28b3c', right: '#98692d', placeable: true },
  water: { label: 'Water', top: '#4b9bc2', left: '#347a9b', right: '#285f7a', placeable: false, liquid: true }
};

export const ITEM_DEFINITIONS = {
  ...BLOCK_DEFINITIONS,
  berries: { label: 'Berries', color: '#c94f70', placeable: false, food: 16 },
  stew: { label: 'Trail Stew', color: '#d9903d', placeable: false, food: 42, healing: 12 }
};

export const HOTBAR = ['dirt', 'stone', 'wood', 'planks', 'sand', 'masonry', 'leaves', 'crystal', 'lantern'];

export const RECIPES = [
  { id: 'planks', label: 'Cut Planks', input: { wood: 2 }, output: { planks: 3 } },
  { id: 'masonry', label: 'Press Masonry', input: { stone: 2, sand: 1 }, output: { masonry: 2 } },
  { id: 'lantern', label: 'Build Lantern', input: { planks: 1, crystal: 1 }, output: { lantern: 1 } },
  { id: 'stew', label: 'Cook Trail Stew', input: { berries: 2 }, output: { stew: 1 } }
];

export function createRng(seed) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

export function cellIndex(world, x, y) {
  return y * world.width + x;
}

export function inBounds(world, x, y) {
  return x >= 0 && y >= 0 && x < world.width && y < world.height;
}

export function getCell(world, x, y) {
  return inBounds(world, x, y) ? world.cells[cellIndex(world, x, y)] : null;
}

export function generateWorld(width = 14, height = 14, seed = 1337) {
  if (width < 5 || height < 5) {
    throw new Error('World dimensions must be at least 5 by 5.');
  }
  const random = createRng(seed);
  const world = { width, height, seed, cells: [] };
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const wave = Math.sin(x * 0.72) + Math.cos(y * 0.61);
      const roll = random();
      let columnHeight = Math.max(1, Math.min(MAX_HEIGHT, Math.round(2.4 + wave * 0.8 + random() * 1.5)));
      let top = 'grass';
      if (roll < 0.07) {
        columnHeight = 0;
        top = 'water';
      } else if (roll < 0.16) {
        top = 'sand';
      } else if (roll < 0.25 && columnHeight >= 4) {
        top = 'stone';
      } else if (roll < 0.31) {
        top = 'wood';
        columnHeight = Math.min(MAX_HEIGHT, columnHeight + 1);
      } else if (roll < 0.37) {
        top = 'leaves';
        columnHeight = Math.min(MAX_HEIGHT, columnHeight + 2);
      } else if (roll < 0.41) {
        top = 'crystal';
      }
      world.cells.push({ x, y, height: columnHeight, top });
    }
  }
  const spawn = { x: Math.floor(width / 2), y: Math.floor(height / 2) };
  world.spawn = spawn;
  const clearing = [
    [0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]
  ];
  for (const [dx, dy] of clearing) {
    const cell = getCell(world, spawn.x + dx, spawn.y + dy);
    if (cell) {
      cell.height = 2;
      cell.top = 'grass';
    }
  }
  return world;
}

export function addItem(inventory, item, count = 1) {
  if (!ITEM_DEFINITIONS[item]) {
    throw new Error(`Unknown item: ${item}`);
  }
  if (!Number.isInteger(count) || count < 1) {
    throw new Error('Item count must be a positive integer.');
  }
  inventory[item] = (inventory[item] || 0) + count;
  return inventory;
}

export function canRemoveItems(inventory, requirements) {
  return Object.entries(requirements).every(([item, count]) => (inventory[item] || 0) >= count);
}

export function removeItems(inventory, requirements) {
  if (!canRemoveItems(inventory, requirements)) {
    return false;
  }
  for (const [item, count] of Object.entries(requirements)) {
    inventory[item] -= count;
    if (inventory[item] === 0) {
      delete inventory[item];
    }
  }
  return true;
}

export function canCraft(inventory, recipeId) {
  const recipe = RECIPES.find((entry) => entry.id === recipeId);
  return Boolean(recipe && canRemoveItems(inventory, recipe.input));
}

export function craft(state, recipeId) {
  const recipe = RECIPES.find((entry) => entry.id === recipeId);
  if (!recipe) {
    return { ok: false, message: 'Unknown recipe.' };
  }
  if (!removeItems(state.inventory, recipe.input)) {
    return { ok: false, message: `Missing ingredients for ${recipe.label}.` };
  }
  for (const [item, count] of Object.entries(recipe.output)) {
    addItem(state.inventory, item, count);
  }
  return { ok: true, message: `Crafted ${recipe.label}.` };
}

function isAdjacent(player, x, y) {
  return Math.abs(player.x - x) + Math.abs(player.y - y) === 1;
}

export function canMove(world, from, toX, toY) {
  const target = getCell(world, toX, toY);
  if (!target || target.height === 0 || target.top === 'water') {
    return false;
  }
  return Math.abs(target.height - from.height) <= 1;
}

export function movePlayer(state, dx, dy) {
  if (Math.abs(dx) + Math.abs(dy) !== 1) {
    return { ok: false, moved: false, message: 'Move one tile at a time.' };
  }
  const targetX = state.player.x + dx;
  const targetY = state.player.y + dy;
  const current = getCell(state.world, state.player.x, state.player.y);
  if (!canMove(state.world, current, targetX, targetY)) {
    return { ok: false, moved: false, message: 'That route is blocked.' };
  }
  state.player.x = targetX;
  state.player.y = targetY;
  state.stats.energy = Math.max(0, state.stats.energy - 1);
  state.stats.hunger = Math.max(0, state.stats.hunger - 0.1);
  return { ok: true, moved: true, message: '' };
}

export function mineBlock(state, x, y) {
  const cell = getCell(state.world, x, y);
  if (!cell || !isAdjacent(state.player, x, y)) {
    return { ok: false, message: 'Move next to a block to mine it.' };
  }
  if (cell.top === 'water' || cell.height <= 1) {
    return { ok: false, message: 'That block cannot be mined.' };
  }
  const removed = cell.top;
  cell.height -= 1;
  if (removed === 'leaves') {
    cell.top = 'wood';
  } else if (removed === 'sand') {
    cell.top = 'sand';
  } else {
    cell.top = cell.height >= 4 ? 'stone' : 'dirt';
  }
  addItem(state.inventory, removed, 1);
  state.stats.energy = Math.max(0, state.stats.energy - 4);
  state.stats.hunger = Math.max(0, state.stats.hunger - 0.5);
  return { ok: true, item: removed, message: `Mined ${ITEM_DEFINITIONS[removed].label}.` };
}

export function placeBlock(state, x, y, item = state.selectedItem) {
  const cell = getCell(state.world, x, y);
  const definition = ITEM_DEFINITIONS[item];
  if (!cell || !isAdjacent(state.player, x, y)) {
    return { ok: false, message: 'Move next to a tile to build there.' };
  }
  if (!definition || !definition.placeable) {
    return { ok: false, message: 'That item cannot be placed.' };
  }
  if ((state.inventory[item] || 0) < 1) {
    return { ok: false, message: `No ${definition.label} available.` };
  }
  if (cell.top !== 'water' && cell.height >= MAX_HEIGHT) {
    return { ok: false, message: 'That column is already at maximum height.' };
  }
  removeItems(state.inventory, { [item]: 1 });
  cell.height = cell.top === 'water' ? 1 : cell.height + 1;
  cell.top = item;
  state.stats.energy = Math.max(0, state.stats.energy - 2);
  return { ok: true, message: `Placed ${definition.label}.` };
}

export function eat(state, item) {
  const definition = ITEM_DEFINITIONS[item];
  if (!definition?.food || (state.inventory[item] || 0) < 1) {
    return { ok: false, message: 'No food available.' };
  }
  removeItems(state.inventory, { [item]: 1 });
  state.stats.hunger = Math.min(100, state.stats.hunger + definition.food);
  if (definition.healing) {
    state.stats.health = Math.min(100, state.stats.health + definition.healing);
  }
  return { ok: true, message: `Ate ${definition.label}.` };
}

export function respawn(state) {
  state.player.x = state.world.spawn.x;
  state.player.y = state.world.spawn.y;
  state.stats.health = 100;
  state.stats.hunger = Math.max(25, state.stats.hunger);
  state.stats.energy = 100;
}

export function tickSurvival(state, seconds = 1) {
  state.elapsed += seconds;
  state.stats.hunger = Math.max(0, state.stats.hunger - seconds * 0.08);
  if (state.stats.hunger === 0) {
    state.stats.health = Math.max(0, state.stats.health - seconds * 0.5);
  } else if (state.stats.hunger > 40) {
    state.stats.energy = Math.min(100, state.stats.energy + seconds * 0.05);
  }
  if (state.stats.health <= 0) {
    respawn(state);
    return { ok: true, respawned: true, message: 'You collapsed and returned to spawn.' };
  }
  return { ok: true, respawned: false, message: '' };
}

export function createInitialState(seed = 1337) {
  const world = generateWorld(14, 14, seed);
  return {
    version: SAVE_VERSION,
    seed,
    elapsed: 0,
    world,
    player: { x: world.spawn.x, y: world.spawn.y },
    inventory: { dirt: 16, stone: 12, wood: 6, planks: 4, sand: 8, berries: 4 },
    stats: { health: 100, hunger: 100, energy: 100 },
    selectedItem: 'dirt'
  };
}

export function serializeState(state) {
  return JSON.stringify(state);
}

export function deserializeState(text) {
  const state = JSON.parse(text);
  if (
    state.version !== SAVE_VERSION ||
    !state.world ||
    !Array.isArray(state.world.cells) ||
    state.world.cells.length !== state.world.width * state.world.height ||
    !state.player ||
    !state.stats ||
    !state.inventory
  ) {
    throw new Error('Invalid save data.');
  }
  return state;
}
