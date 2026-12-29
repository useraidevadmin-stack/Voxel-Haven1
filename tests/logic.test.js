import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BLOCK,
  ITEM,
  addItem,
  applyFallDamage,
  canCraft,
  canPlaceBlock,
  collidesAt,
  createInitialState,
  createWorld,
  craft,
  deserializeState,
  eat,
  getBlock,
  getDrop,
  getMiningTime,
  getSelectedItem,
  raycastBlock,
  serializeState,
  setBlock,
  tickSurvival,
  updatePhysics
} from '../src/logic.js';

test('world generation is deterministic', () => {
  const first = createWorld(42, 16, 16, 20);
  const second = createWorld(42, 16, 16, 20);
  assert.deepEqual(first.blocks, second.blocks);
  assert.deepEqual(first.spawn, second.spawn);
});

test('block access validates world bounds', () => {
  const world = createWorld(7, 8, 8, 16);
  assert.equal(getBlock(world, -1, 0, 0), BLOCK.BEDROCK);
  assert.equal(getBlock(world, 0, -1, 0), BLOCK.BEDROCK);
  assert.equal(getBlock(world, 0, world.height, 0), BLOCK.AIR);
  assert.equal(setBlock(world, -1, 0, 0, BLOCK.DIRT), false);
  assert.equal(setBlock(world, 0, 0, 0, BLOCK.DIRT), true);
  assert.equal(getBlock(world, 0, 0, 0), BLOCK.DIRT);
});

test('spawn is above solid ground and does not collide', () => {
  const state = createInitialState(42);
  const player = state.player;
  assert.equal(collidesAt(state.world, player.x, player.y, player.z), false);
  const below = getBlock(state.world, Math.floor(player.x), Math.floor(player.y) - 1, Math.floor(player.z));
  assert.notEqual(below, BLOCK.AIR);
  assert.notEqual(below, BLOCK.WATER);
});

test('raycast finds the ground below the player', () => {
  const state = createInitialState(42);
  const player = state.player;
  const hit = raycastBlock(state.world, { x: player.x, y: player.y + 1.62, z: player.z }, { x: 0, y: -1, z: 0 }, 6);
  assert.ok(hit);
  assert.notEqual(hit.block, BLOCK.AIR);
  assert.notEqual(hit.block, BLOCK.WATER);
  assert.equal(hit.ny, 1);
});

test('tools improve mining speed and drops are correct', () => {
  const withoutTool = getMiningTime(BLOCK.STONE, null);
  const withTool = getMiningTime(BLOCK.STONE, ITEM.PICKAXE);
  assert.ok(withTool < withoutTool);
  assert.equal(getDrop(BLOCK.STONE, () => 0.5), BLOCK.COBBLE);
  assert.equal(getDrop(BLOCK.GRASS, () => 0.5), BLOCK.DIRT);
  assert.equal(getDrop(BLOCK.LEAVES, () => 0), ITEM.APPLE);
  assert.equal(getDrop(BLOCK.LEAVES, () => 1), null);
  assert.equal(getDrop(BLOCK.BEDROCK), null);
});

test('items can be added and unknown items are rejected', () => {
  const inventory = {};
  addItem(inventory, BLOCK.DIRT, 2);
  addItem(inventory, BLOCK.DIRT, 3);
  assert.equal(inventory[BLOCK.DIRT], 5);
  assert.throws(() => addItem(inventory, 999), /Unknown item/);
  assert.throws(() => addItem(inventory, BLOCK.DIRT, 0), /positive integer/);
});

test('crafting consumes ingredients and produces tools', () => {
  const state = createInitialState(5);
  state.inventory = { [BLOCK.LOG]: 1 };
  assert.equal(canCraft(state.inventory, 'planks'), true);
  assert.equal(craft(state, 'planks').ok, true);
  assert.deepEqual(state.inventory, { [BLOCK.PLANKS]: 4 });
  state.inventory = { [BLOCK.COBBLE]: 3, [ITEM.STICK]: 2 };
  assert.equal(craft(state, 'pickaxe').ok, true);
  assert.deepEqual(state.inventory, { [ITEM.PICKAXE]: 1 });
  assert.equal(craft(state, 'pickaxe').ok, false);
});

test('selected hotbar item is returned', () => {
  const state = createInitialState(5);
  state.selectedSlot = 1;
  assert.equal(getSelectedItem(state), state.hotbar[1]);
});

test('physics keeps the player on the ground', () => {
  const state = createInitialState(42);
  state.player.onGround = true;
  for (let frame = 0; frame < 120; frame += 1) {
    updatePhysics(state, 1 / 60, {});
  }
  assert.equal(state.player.onGround, true);
  assert.equal(collidesAt(state.world, state.player.x, state.player.y, state.player.z), false);
});

test('jumping does not repeatedly reset upward velocity', () => {
  const state = createInitialState(42);
  state.player.onGround = true;
  for (let frame = 0; frame < 10; frame += 1) {
    updatePhysics(state, 1 / 60, { jump: true });
  }
  assert.ok(state.player.vy < 8.2);
  assert.ok(state.player.vy > 0);
  assert.equal(state.player.onGround, false);
});

test('fall damage applies outside creative mode', () => {
  const state = createInitialState(5);
  const damage = applyFallDamage(state, 5);
  assert.ok(damage > 0);
  assert.ok(state.stats.health < 20);
  state.creative = true;
  const health = state.stats.health;
  assert.equal(applyFallDamage(state, 20), 0);
  assert.equal(state.stats.health, health);
});

test('placement rejects blocks intersecting the player', () => {
  const state = createInitialState(42);
  const player = state.player;
  const x = Math.floor(player.x);
  const y = Math.floor(player.y);
  const z = Math.floor(player.z);
  setBlock(state.world, x, y, z, BLOCK.AIR);
  assert.equal(canPlaceBlock(state, x, y, z), false);
  const awayX = x + 3;
  setBlock(state.world, awayX, y, z, BLOCK.AIR);
  assert.equal(canPlaceBlock(state, awayX, y, z), true);
});

test('food restores hunger and can be consumed', () => {
  const state = createInitialState(5);
  state.inventory = { [ITEM.APPLE]: 1 };
  state.stats.hunger = 10;
  assert.equal(eat(state, ITEM.APPLE).ok, true);
  assert.equal(state.stats.hunger, 14);
  assert.equal(state.inventory[ITEM.APPLE], undefined);
  assert.equal(eat(state, ITEM.APPLE).ok, false);
});

test('survival tick handles air, starvation, and respawn', () => {
  const state = createInitialState(5);
  state.stats.air = 1;
  tickSurvival(state, 2, { inWater: true });
  assert.ok(state.stats.air < 1);
  state.stats.hunger = 0;
  state.stats.health = 1;
  state.player.x = 0;
  state.player.z = 0;
  const result = tickSurvival(state, 3, {});
  assert.equal(result.respawned, true);
  assert.equal(state.stats.health, 20);
  assert.deepEqual({ x: state.player.x, y: state.player.y, z: state.player.z }, state.world.spawn);
});

test('save data round-trips and invalid data is rejected', () => {
  const state = createInitialState(99);
  const loaded = deserializeState(serializeState(state));
  assert.deepEqual(loaded, state);
  assert.throws(() => deserializeState('{not json'), SyntaxError);
  assert.throws(() => deserializeState('{"version":2}'), /Invalid save data/);
});
