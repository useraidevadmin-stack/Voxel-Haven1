export const SAVE_VERSION = 2;
export const DEFAULT_WIDTH = 48;
export const DEFAULT_DEPTH = 48;
export const DEFAULT_HEIGHT = 24;

export const BLOCK = Object.freeze({
  AIR: 0,
  BEDROCK: 1,
  DIRT: 2,
  GRASS: 3,
  STONE: 4,
  SAND: 5,
  WATER: 6,
  LOG: 7,
  LEAVES: 8,
  PLANKS: 9,
  COBBLE: 10,
  SNOW: 11,
  COAL_ORE: 12,
  IRON_ORE: 13,
  LAMP: 14
});

export const ITEM = Object.freeze({
  ...BLOCK,
  APPLE: 100,
  COAL: 101,
  IRON: 102,
  STICK: 103,
  PICKAXE: 104,
  AXE: 105,
  SHOVEL: 106
});

export const TILES = Object.freeze({
  GRASS_TOP: 0,
  GRASS_SIDE: 1,
  DIRT: 2,
  STONE: 3,
  SAND: 4,
  WATER: 5,
  LOG_SIDE: 6,
  LOG_TOP: 7,
  LEAVES: 8,
  PLANKS: 9,
  COBBLE: 10,
  SNOW: 11,
  COAL_ORE: 12,
  IRON_ORE: 13,
  LAMP: 14,
  WHITE: 15,
  SKIN: 16
});

export const BLOCK_INFO = {
  [BLOCK.AIR]: { name: 'Air', solid: false, liquid: false, placeable: false, hardness: 0, drop: null },
  [BLOCK.BEDROCK]: { name: 'Bedrock', top: TILES.STONE, side: TILES.STONE, bottom: TILES.STONE, solid: true, tool: 'pickaxe', hardness: Infinity, drop: null, color: '#4c4c4c' },
  [BLOCK.DIRT]: { name: 'Dirt', top: TILES.DIRT, side: TILES.DIRT, bottom: TILES.DIRT, solid: true, tool: 'shovel', hardness: 0.5, drop: BLOCK.DIRT, color: '#8a5a38' },
  [BLOCK.GRASS]: { name: 'Grass', top: TILES.GRASS_TOP, side: TILES.GRASS_SIDE, bottom: TILES.DIRT, solid: true, tool: 'shovel', hardness: 0.6, drop: BLOCK.DIRT, color: '#72a85b' },
  [BLOCK.STONE]: { name: 'Stone', top: TILES.STONE, side: TILES.STONE, bottom: TILES.STONE, solid: true, tool: 'pickaxe', hardness: 1.5, drop: BLOCK.COBBLE, color: '#92989e' },
  [BLOCK.SAND]: { name: 'Sand', top: TILES.SAND, side: TILES.SAND, bottom: TILES.SAND, solid: true, tool: 'shovel', hardness: 0.5, drop: BLOCK.SAND, color: '#dbc47b' },
  [BLOCK.WATER]: { name: 'Water', top: TILES.WATER, side: TILES.WATER, bottom: TILES.WATER, solid: false, liquid: true, placeable: false, hardness: Infinity, drop: null, color: '#3f8fbd' },
  [BLOCK.LOG]: { name: 'Log', top: TILES.LOG_TOP, side: TILES.LOG_SIDE, bottom: TILES.LOG_TOP, solid: true, tool: 'axe', hardness: 1, drop: BLOCK.LOG, color: '#8a6038' },
  [BLOCK.LEAVES]: { name: 'Leaves', top: TILES.LEAVES, side: TILES.LEAVES, bottom: TILES.LEAVES, solid: true, tool: 'axe', hardness: 0.2, drop: null, color: '#4f9153' },
  [BLOCK.PLANKS]: { name: 'Planks', top: TILES.PLANKS, side: TILES.PLANKS, bottom: TILES.PLANKS, solid: true, tool: 'axe', hardness: 0.8, drop: BLOCK.PLANKS, color: '#c49a62' },
  [BLOCK.COBBLE]: { name: 'Cobble', top: TILES.COBBLE, side: TILES.COBBLE, bottom: TILES.COBBLE, solid: true, tool: 'pickaxe', hardness: 1.4, drop: BLOCK.COBBLE, color: '#858b91' },
  [BLOCK.SNOW]: { name: 'Snow', top: TILES.SNOW, side: TILES.SNOW, bottom: TILES.STONE, solid: true, tool: 'shovel', hardness: 0.4, drop: BLOCK.SNOW, color: '#eef4f6' },
  [BLOCK.COAL_ORE]: { name: 'Coal Ore', top: TILES.COAL_ORE, side: TILES.COAL_ORE, bottom: TILES.COAL_ORE, solid: true, tool: 'pickaxe', hardness: 2, drop: ITEM.COAL, color: '#626970' },
  [BLOCK.IRON_ORE]: { name: 'Iron Ore', top: TILES.IRON_ORE, side: TILES.IRON_ORE, bottom: TILES.IRON_ORE, solid: true, tool: 'pickaxe', hardness: 2.2, drop: ITEM.IRON, color: '#9a8a78' },
  [BLOCK.LAMP]: { name: 'Lamp', top: TILES.LAMP, side: TILES.LAMP, bottom: TILES.LAMP, solid: true, tool: null, hardness: 0.3, drop: BLOCK.LAMP, color: '#ffd37a' }
};

export const ITEM_INFO = {};

for (const [id, info] of Object.entries(BLOCK_INFO)) {
  ITEM_INFO[id] = {
    ...info,
    placeable: info.placeable === false || Number(id) === BLOCK.BEDROCK ? null : Number(id)
  };
}

ITEM_INFO[ITEM.APPLE] = { name: 'Apple', color: '#c94f70', placeable: null, food: 4 };
ITEM_INFO[ITEM.COAL] = { name: 'Coal', color: '#303338', placeable: null };
ITEM_INFO[ITEM.IRON] = { name: 'Iron', color: '#d8c3a5', placeable: null };
ITEM_INFO[ITEM.STICK] = { name: 'Stick', color: '#9a7447', placeable: null };
ITEM_INFO[ITEM.PICKAXE] = { name: 'Pickaxe', color: '#a7b0b8', placeable: null, tool: 'pickaxe' };
ITEM_INFO[ITEM.AXE] = { name: 'Axe', color: '#c49a62', placeable: null, tool: 'axe' };
ITEM_INFO[ITEM.SHOVEL] = { name: 'Shovel', color: '#b7a99a', placeable: null, tool: 'shovel' };

export const RECIPES = [
  { id: 'planks', label: 'Planks', input: { [ITEM.LOG]: 1 }, output: { [ITEM.PLANKS]: 4 } },
  { id: 'sticks', label: 'Sticks', input: { [ITEM.PLANKS]: 1 }, output: { [ITEM.STICK]: 2 } },
  { id: 'pickaxe', label: 'Pickaxe', input: { [ITEM.COBBLE]: 3, [ITEM.STICK]: 2 }, output: { [ITEM.PICKAXE]: 1 } },
  { id: 'axe', label: 'Axe', input: { [ITEM.PLANKS]: 3, [ITEM.STICK]: 2 }, output: { [ITEM.AXE]: 1 } },
  { id: 'shovel', label: 'Shovel', input: { [ITEM.DIRT]: 3, [ITEM.STICK]: 2 }, output: { [ITEM.SHOVEL]: 1 } },
  { id: 'lamp', label: 'Lamp', input: { [ITEM.COAL]: 1, [ITEM.PLANKS]: 2 }, output: { [ITEM.LAMP]: 1 } }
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

function hash2(x, y, seed) {
  let value = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed) {
  let value = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
}

function smooth(value) {
  return value * value * (3 - 2 * value);
}

function mix(a, b, amount) {
  return a + (b - a) * amount;
}

function noise2(x, y, seed) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = smooth(x - x0);
  const ty = smooth(y - y0);
  const a = hash2(x0, y0, seed);
  const b = hash2(x0 + 1, y0, seed);
  const c = hash2(x0, y0 + 1, seed);
  const d = hash2(x0 + 1, y0 + 1, seed);
  return mix(mix(a, b, tx), mix(c, d, tx), ty);
}

function noise3(x, y, z, seed) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const z0 = Math.floor(z);
  const tx = smooth(x - x0);
  const ty = smooth(y - y0);
  const tz = smooth(z - z0);
  const x00 = mix(hash3(x0, y0, z0, seed), hash3(x0 + 1, y0, z0, seed), tx);
  const x10 = mix(hash3(x0, y0 + 1, z0, seed), hash3(x0 + 1, y0 + 1, z0, seed), tx);
  const x01 = mix(hash3(x0, y0, z0 + 1, seed), hash3(x0 + 1, y0, z0 + 1, seed), tx);
  const x11 = mix(hash3(x0, y0 + 1, z0 + 1, seed), hash3(x0 + 1, y0 + 1, z0 + 1, seed), tx);
  return mix(mix(x00, x10, ty), mix(x01, x11, ty), tz);
}

function fbm2(x, y, seed, octaves) {
  let value = 0;
  let amplitude = 0.5;
  let frequency = 1;
  let total = 0;
  for (let octave = 0; octave < octaves; octave += 1) {
    value += noise2(x * frequency, y * frequency, seed + octave * 101) * amplitude;
    total += amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }
  return value / total;
}

export function blockIndex(world, x, y, z) {
  return x + z * world.width + y * world.width * world.depth;
}

export function inWorld(world, x, y, z) {
  return x >= 0 && y >= 0 && z >= 0 && x < world.width && y < world.height && z < world.depth;
}

export function getBlock(world, x, y, z) {
  if (y < 0 || x < 0 || z < 0 || x >= world.width || z >= world.depth) {
    return BLOCK.BEDROCK;
  }
  if (y >= world.height) {
    return BLOCK.AIR;
  }
  return world.blocks[blockIndex(world, x, y, z)];
}

export function setBlock(world, x, y, z, id) {
  if (!inWorld(world, x, y, z)) {
    return false;
  }
  world.blocks[blockIndex(world, x, y, z)] = id;
  return true;
}

function placeTree(world, x, groundY, z, random) {
  const trunkHeight = 4 + Math.floor(random() * 2);
  for (let y = 0; y < trunkHeight; y += 1) {
    setBlock(world, x, groundY + y, z, BLOCK.LOG);
  }
  for (let dy = trunkHeight - 2; dy <= trunkHeight + 1; dy += 1) {
    const radius = dy < trunkHeight ? 2 : 1;
    for (let dx = -radius; dx <= radius; dx += 1) {
      for (let dz = -radius; dz <= radius; dz += 1) {
        if (dx === 0 && dz === 0 && dy < trunkHeight) {
          continue;
        }
        if (Math.abs(dx) === radius && Math.abs(dz) === radius && random() < 0.45) {
          continue;
        }
        if (getBlock(world, x + dx, groundY + dy, z + dz) === BLOCK.AIR) {
          setBlock(world, x + dx, groundY + dy, z + dz, BLOCK.LEAVES);
        }
      }
    }
  }
}

export function createWorld(seed = 1337, width = DEFAULT_WIDTH, depth = DEFAULT_DEPTH, height = DEFAULT_HEIGHT) {
  if (width < 8 || depth < 8 || height < 16) {
    throw new Error('World dimensions are too small.');
  }
  const random = createRng(seed);
  const world = {
    width,
    depth,
    height,
    seed,
    seaLevel: Math.min(5, height - 8),
    blocks: new Uint8Array(width * depth * height),
    spawn: { x: width / 2, y: height / 2, z: depth / 2 }
  };
  const heights = new Int16Array(width * depth);
  for (let z = 0; z < depth; z += 1) {
    for (let x = 0; x < width; x += 1) {
      const large = fbm2(x * 0.055, z * 0.055, seed, 4);
      const detail = fbm2(x * 0.16 + 31, z * 0.16 + 17, seed + 99, 3);
      const ridge = Math.max(0, fbm2(x * 0.035 + 200, z * 0.035 + 200, seed + 7, 3) - 0.52);
      let columnHeight = Math.floor(2 + large * 7 + detail * 2 + ridge * ridge * 38);
      const biome = noise2(x * 0.025 + 80, z * 0.025 + 80, seed + 41);
      if (biome < 0.28) {
        columnHeight = Math.min(columnHeight, world.seaLevel - 1 - Math.floor(random() * 2));
      } else if (biome > 0.78) {
        columnHeight += 2;
      }
      columnHeight = Math.max(1, Math.min(height - 7, columnHeight));
      heights[x + z * width] = columnHeight;
      for (let y = 0; y < columnHeight; y += 1) {
        let id = y === 0 ? BLOCK.BEDROCK : y >= columnHeight - 3 ? BLOCK.STONE : BLOCK.DIRT;
        if (y === columnHeight - 1) {
          if (columnHeight <= world.seaLevel + 1) {
            id = BLOCK.SAND;
          } else if (columnHeight >= height - 9) {
            id = BLOCK.SNOW;
          } else {
            id = BLOCK.GRASS;
          }
        } else if (y > 0 && y < columnHeight - 3 && id === BLOCK.STONE) {
          const ore = random();
          if (ore < 0.025 && y < 12) {
            id = BLOCK.COAL_ORE;
          } else if (ore < 0.04 && y < 9) {
            id = BLOCK.IRON_ORE;
          }
        }
        if (y > 1 && y < columnHeight - 2 && id !== BLOCK.BEDROCK && noise3(x * 0.18, y * 0.22, z * 0.18, seed + 123) > 0.72) {
          id = BLOCK.AIR;
        }
        world.blocks[blockIndex(world, x, y, z)] = id;
      }
      if (columnHeight < world.seaLevel) {
        for (let y = columnHeight; y < world.seaLevel; y += 1) {
          if (getBlock(world, x, y, z) === BLOCK.AIR) {
            setBlock(world, x, y, z, BLOCK.WATER);
          }
        }
      }
    }
  }
  const treeAttempts = Math.floor(width * depth / 7);
  for (let attempt = 0; attempt < treeAttempts; attempt += 1) {
    const x = 2 + Math.floor(random() * (width - 4));
    const z = 2 + Math.floor(random() * (depth - 4));
    const columnHeight = heights[x + z * width];
    if (
      columnHeight > world.seaLevel + 1 &&
      columnHeight < height - 9 &&
      getBlock(world, x, columnHeight - 1, z) === BLOCK.GRASS &&
      random() < 0.16
    ) {
      placeTree(world, x, columnHeight, z, random);
    }
  }
  let bestDistance = Infinity;
  for (let z = 1; z < depth - 1; z += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const columnHeight = heights[x + z * width];
      if (
        columnHeight > world.seaLevel &&
        getBlock(world, x, columnHeight - 1, z) === BLOCK.GRASS &&
        getBlock(world, x, columnHeight, z) === BLOCK.AIR
      ) {
        const distance = (x - width / 2) ** 2 + (z - depth / 2) ** 2;
        if (distance < bestDistance) {
          bestDistance = distance;
          world.spawn = { x: x + 0.5, y: columnHeight + 0.01, z: z + 0.5 };
        }
      }
    }
  }
  if (bestDistance === Infinity) {
    const x = Math.floor(width / 2);
    const z = Math.floor(depth / 2);
    const columnHeight = world.seaLevel + 2;
    heights[x + z * width] = columnHeight;
    for (let y = 0; y < height; y += 1) {
      setBlock(world, x, y, z, BLOCK.AIR);
    }
    for (let y = 0; y < columnHeight; y += 1) {
      const id = y === 0 ? BLOCK.BEDROCK : y === columnHeight - 1 ? BLOCK.GRASS : BLOCK.DIRT;
      setBlock(world, x, y, z, id);
    }
    world.spawn = { x: x + 0.5, y: columnHeight + 0.01, z: z + 0.5 };
  }
  const spawnX = Math.floor(world.spawn.x);
  const spawnZ = Math.floor(world.spawn.z);
  const spawnHeight = Math.floor(world.spawn.y);
  for (let dz = -1; dz <= 1; dz += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let y = spawnHeight; y < spawnHeight + 5; y += 1) {
        setBlock(world, spawnX + dx, y, spawnZ + dz, BLOCK.AIR);
      }
    }
  }
  return world;
}

export function addItem(inventory, id, count = 1) {
  if (!ITEM_INFO[id]) {
    throw new Error(`Unknown item: ${id}`);
  }
  if (!Number.isInteger(count) || count < 1) {
    throw new Error('Item count must be a positive integer.');
  }
  inventory[id] = (inventory[id] || 0) + count;
  return inventory;
}

export function canRemoveItems(inventory, requirements) {
  return Object.entries(requirements).every(([id, count]) => (inventory[id] || 0) >= count);
}

export function removeItems(inventory, requirements) {
  if (!canRemoveItems(inventory, requirements)) {
    return false;
  }
  for (const [id, count] of Object.entries(requirements)) {
    inventory[id] -= count;
    if (inventory[id] === 0) {
      delete inventory[id];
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
  for (const [id, count] of Object.entries(recipe.output)) {
    addItem(state.inventory, id, count);
  }
  return { ok: true, message: `Crafted ${ITEM_INFO[Number(Object.keys(recipe.output)[0])].name}.` };
}

export function itemName(id) {
  return ITEM_INFO[id]?.name || 'Unknown';
}

export function getSelectedItem(state) {
  return state.hotbar[state.selectedSlot] ?? null;
}

export function getMiningTime(blockId, toolId) {
  const info = BLOCK_INFO[blockId];
  if (!info || !Number.isFinite(info.hardness)) {
    return Infinity;
  }
  if (info.tool && ITEM_INFO[toolId]?.tool !== info.tool) {
    return info.hardness * 3;
  }
  return info.hardness;
}

export function getDrop(blockId, random = Math.random) {
  if (blockId === BLOCK.LEAVES) {
    return random() < 0.18 ? ITEM.APPLE : null;
  }
  return BLOCK_INFO[blockId]?.drop ?? null;
}

export function raycastBlock(world, origin, direction, maxDistance = 6) {
  const length = Math.hypot(direction.x, direction.y, direction.z);
  if (length === 0) {
    return null;
  }
  const dir = { x: direction.x / length, y: direction.y / length, z: direction.z / length };
  let x = Math.floor(origin.x);
  let y = Math.floor(origin.y);
  let z = Math.floor(origin.z);
  const stepX = Math.sign(dir.x);
  const stepY = Math.sign(dir.y);
  const stepZ = Math.sign(dir.z);
  const deltaX = stepX === 0 ? Infinity : Math.abs(1 / dir.x);
  const deltaY = stepY === 0 ? Infinity : Math.abs(1 / dir.y);
  const deltaZ = stepZ === 0 ? Infinity : Math.abs(1 / dir.z);
  let maxX = stepX === 0 ? Infinity : stepX > 0 ? (x + 1 - origin.x) / dir.x : (x - origin.x) / dir.x;
  let maxY = stepY === 0 ? Infinity : stepY > 0 ? (y + 1 - origin.y) / dir.y : (y - origin.y) / dir.y;
  let maxZ = stepZ === 0 ? Infinity : stepZ > 0 ? (z + 1 - origin.z) / dir.z : (z - origin.z) / dir.z;
  let distance = 0;
  let nx = 0;
  let ny = 0;
  let nz = 0;
  while (distance <= maxDistance) {
    const id = getBlock(world, x, y, z);
    if (id !== BLOCK.AIR && id !== BLOCK.WATER) {
      return { x, y, z, block: id, nx, ny, nz, distance };
    }
    if (maxX < maxY && maxX < maxZ) {
      x += stepX;
      distance = maxX;
      maxX += deltaX;
      nx = -stepX;
      ny = 0;
      nz = 0;
    } else if (maxY < maxZ) {
      y += stepY;
      distance = maxY;
      maxY += deltaY;
      nx = 0;
      ny = -stepY;
      nz = 0;
    } else {
      z += stepZ;
      distance = maxZ;
      maxZ += deltaZ;
      nx = 0;
      ny = 0;
      nz = -stepZ;
    }
  }
  return null;
}

export function collidesAt(world, x, y, z) {
  const epsilon = 0.000001;
  const minX = Math.floor(x - 0.3 + epsilon);
  const maxX = Math.floor(x + 0.3 - epsilon);
  const minY = Math.floor(y + epsilon);
  const maxY = Math.floor(y + 1.8 - epsilon);
  const minZ = Math.floor(z - 0.3 + epsilon);
  const maxZ = Math.floor(z + 0.3 - epsilon);
  for (let blockY = minY; blockY <= maxY; blockY += 1) {
    for (let blockZ = minZ; blockZ <= maxZ; blockZ += 1) {
      for (let blockX = minX; blockX <= maxX; blockX += 1) {
        if (BLOCK_INFO[getBlock(world, blockX, blockY, blockZ)]?.solid) {
          return true;
        }
      }
    }
  }
  return false;
}

export function blocksIntersectPlayer(player, x, y, z) {
  return (
    x < player.x + 0.3 &&
    x + 1 > player.x - 0.3 &&
    y < player.y + 1.8 &&
    y + 1 > player.y &&
    z < player.z + 0.3 &&
    z + 1 > player.z - 0.3
  );
}

export function canPlaceBlock(state, x, y, z) {
  const existing = getBlock(state.world, x, y, z);
  return (existing === BLOCK.AIR || existing === BLOCK.WATER) && !blocksIntersectPlayer(state.player, x, y, z);
}

function moveAxis(state, axis, amount) {
  const player = state.player;
  if (amount === 0) {
    return;
  }
  const previous = player[axis];
  player[axis] += amount;
  if (collidesAt(state.world, player.x, player.y, player.z)) {
    player[axis] = previous;
    if (axis === 'y') {
      if (amount < 0) {
        player.onGround = true;
      }
      player.vy = 0;
    } else if (axis === 'x') {
      player.vx = 0;
    } else {
      player.vz = 0;
    }
  }
}

export function updatePhysics(state, dt, input = {}) {
  const player = state.player;
  if (dt <= 0) {
    return { landed: false, fallDistance: 0, inWater: Boolean(player.inWater) };
  }
  const wasOnGround = player.onGround;
  const steps = Math.max(1, Math.ceil(dt / 0.016));
  const step = dt / steps;
  for (let index = 0; index < steps; index += 1) {
    const feetBlock = getBlock(state.world, Math.floor(player.x), Math.floor(player.y + 0.9), Math.floor(player.z));
    const eyeBlock = getBlock(state.world, Math.floor(player.x), Math.floor(player.y + 1.62), Math.floor(player.z));
    player.inWater = feetBlock === BLOCK.WATER || eyeBlock === BLOCK.WATER;
    const grounded = player.onGround;
    player.onGround = false;
    let forward = input.forward || 0;
    let strafe = input.right || 0;
    const inputLength = Math.hypot(forward, strafe);
    if (inputLength > 1) {
      forward /= inputLength;
      strafe /= inputLength;
    }
    const speed = player.flying ? 10 : player.inWater ? 3 : input.sprint ? 6 : 4.5;
    const sin = Math.sin(player.yaw);
    const cos = Math.cos(player.yaw);
    player.vx = (-sin * forward + cos * strafe) * speed;
    player.vz = (-cos * forward - sin * strafe) * speed;
    if (player.flying) {
      player.vy = ((input.jump ? 1 : 0) - (input.down ? 1 : 0)) * speed;
    } else if (player.inWater) {
      player.vy -= 6 * step;
      if (input.jump) {
        player.vy = 4;
      }
      player.vy = Math.max(player.vy, -3);
    } else {
      if (input.jump && grounded) {
        player.vy = 8.2;
      }
      player.vy -= 24 * step;
      player.vy = Math.max(player.vy, -30);
    }
    moveAxis(state, 'x', player.vx * step);
    moveAxis(state, 'z', player.vz * step);
    moveAxis(state, 'y', player.vy * step);
  }
  let fallDistance = 0;
  if (player.onGround) {
    if (!wasOnGround) {
      fallDistance = Math.max(0, (player.airPeak ?? player.y) - player.y);
    }
    player.airPeak = player.y;
  } else {
    player.airPeak = Math.max(player.airPeak ?? player.y, player.y);
  }
  return { landed: !wasOnGround && player.onGround, fallDistance, inWater: Boolean(player.inWater) };
}

export function applyFallDamage(state, distance) {
  if (state.creative || distance <= 3.5) {
    return 0;
  }
  const damage = (distance - 3.5) * 1.5;
  state.stats.health = Math.max(0, state.stats.health - damage);
  return damage;
}

export function respawn(state) {
  const spawn = state.world.spawn;
  state.player.x = spawn.x;
  state.player.y = spawn.y;
  state.player.z = spawn.z;
  state.player.vx = 0;
  state.player.vy = 0;
  state.player.vz = 0;
  state.player.onGround = false;
  state.player.flying = false;
  state.player.airPeak = spawn.y;
  state.stats.health = 20;
  state.stats.hunger = Math.max(6, state.stats.hunger);
  state.stats.air = 10;
}

export function tickSurvival(state, dt, context = {}) {
  state.elapsed += dt;
  if (state.creative) {
    state.stats.health = 20;
    state.stats.hunger = 20;
    state.stats.air = 10;
    return { respawned: false };
  }
  const moving = Boolean(context.moving);
  state.stats.hunger = Math.max(0, state.stats.hunger - dt * (moving ? 0.015 : 0.005));
  if (context.inWater) {
    state.stats.air = Math.max(0, state.stats.air - dt * 0.3);
  } else {
    state.stats.air = Math.min(10, state.stats.air + dt * 2);
  }
  if (state.stats.air <= 0) {
    state.stats.health = Math.max(0, state.stats.health - dt * 2);
  } else if (state.stats.hunger <= 0) {
    state.stats.health = Math.max(0, state.stats.health - dt * 0.5);
  } else if (state.stats.hunger > 16 && state.stats.health < 20) {
    state.stats.health = Math.min(20, state.stats.health + dt * 0.2);
  }
  if (state.stats.health <= 0) {
    respawn(state);
    return { respawned: true };
  }
  return { respawned: false };
}

export function eat(state, id = ITEM.APPLE) {
  const info = ITEM_INFO[id];
  if (!info?.food || (state.inventory[id] || 0) < 1) {
    return { ok: false, message: 'No food available.' };
  }
  removeItems(state.inventory, { [id]: 1 });
  state.stats.hunger = Math.min(20, state.stats.hunger + info.food);
  return { ok: true, message: `Ate ${info.name}.` };
}

export function createInitialState(seed = 1337) {
  const world = createWorld(seed);
  return {
    version: SAVE_VERSION,
    seed,
    elapsed: 0,
    timeOfDay: 0.25,
    creative: false,
    world,
    player: {
      x: world.spawn.x,
      y: world.spawn.y,
      z: world.spawn.z,
      vx: 0,
      vy: 0,
      vz: 0,
      yaw: 0,
      pitch: -0.12,
      onGround: false,
      airPeak: world.spawn.y,
      flying: false,
      inWater: false
    },
    inventory: {
      [BLOCK.DIRT]: 16,
      [BLOCK.PLANKS]: 8,
      [BLOCK.COBBLE]: 6,
      [ITEM.STICK]: 4,
      [ITEM.APPLE]: 3
    },
    hotbar: [BLOCK.DIRT, BLOCK.PLANKS, BLOCK.COBBLE, ITEM.STICK, ITEM.APPLE, null, null, null, null],
    selectedSlot: 0,
    stats: { health: 20, hunger: 20, air: 10 }
  };
}

export function serializeState(state) {
  return JSON.stringify({
    ...state,
    world: { ...state.world, blocks: Array.from(state.world.blocks) }
  });
}

export function deserializeState(text) {
  const state = JSON.parse(text);
  if (
    state.version !== SAVE_VERSION ||
    !state.world ||
    !Array.isArray(state.world.blocks) ||
    state.world.blocks.length !== state.world.width * state.world.depth * state.world.height ||
    !state.player ||
    !state.stats ||
    !state.inventory ||
    !Array.isArray(state.hotbar)
  ) {
    throw new Error('Invalid save data.');
  }
  state.world.blocks = Uint8Array.from(state.world.blocks);
  return state;
}
