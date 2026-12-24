import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_HEIGHT,
  addItem,
  canCraft,
  createInitialState,
  craft,
  deserializeState,
  eat,
  generateWorld,
  getCell,
  mineBlock,
  movePlayer,
  placeBlock,
  serializeState,
  tickSurvival
} from '../src/logic.js';

function adjacentCell(state, dx = 1, dy = 0) {
  return getCell(state.world, state.player.x + dx, state.player.y + dy);
}

test('world generation is deterministic and clears the spawn', () => {
  const first = generateWorld(10, 10, 42);
  const second = generateWorld(10, 10, 42);
  assert.deepEqual(first, second);
  assert.deepEqual(first.spawn, { x: 5, y: 5 });
  const spawn = getCell(first, first.spawn.x, first.spawn.y);
  assert.equal(spawn.height, 2);
  assert.equal(spawn.top, 'grass');
});

test('world dimensions and cell lookup are validated', () => {
  assert.throws(() => generateWorld(4, 4, 1), /at least 5/);
  const world = generateWorld(6, 7, 9);
  assert.equal(world.cells.length, 42);
  assert.equal(getCell(world, -1, 0), null);
  assert.equal(getCell(world, 6, 0), null);
  assert.equal(getCell(world, 5, 6).x, 5);
});

test('items can be added and unknown items are rejected', () => {
  const inventory = {};
  addItem(inventory, 'dirt', 3);
  addItem(inventory, 'dirt', 2);
  assert.equal(inventory.dirt, 5);
  assert.throws(() => addItem(inventory, 'unknown'), /Unknown item/);
  assert.throws(() => addItem(inventory, 'dirt', 0), /positive integer/);
});

test('players can move between similar heights but not into water', () => {
  const state = createInitialState(5);
  const result = movePlayer(state, 1, 0);
  assert.equal(result.moved, true);
  assert.deepEqual(state.player, { x: state.world.spawn.x + 1, y: state.world.spawn.y });
  const target = adjacentCell(state, 1, 0);
  target.height = 0;
  target.top = 'water';
  const blocked = movePlayer(state, 1, 0);
  assert.equal(blocked.moved, false);
  assert.equal(blocked.ok, false);
});

test('mining an adjacent block adds its item and lowers the column', () => {
  const state = createInitialState(5);
  const target = adjacentCell(state);
  target.height = 3;
  target.top = 'stone';
  const before = state.inventory.stone || 0;
  const result = mineBlock(state, target.x, target.y);
  assert.equal(result.ok, true);
  assert.equal(result.item, 'stone');
  assert.equal(target.height, 2);
  assert.equal(target.top, 'dirt');
  assert.equal(state.inventory.stone, before + 1);
  assert.equal(state.stats.energy, 96);
});

test('mining leaves reveals wood and invalid mining is rejected', () => {
  const state = createInitialState(5);
  const target = adjacentCell(state);
  target.height = 4;
  target.top = 'leaves';
  const result = mineBlock(state, target.x, target.y);
  assert.equal(result.ok, true);
  assert.equal(target.top, 'wood');
  assert.equal(state.inventory.leaves, 1);
  assert.equal(mineBlock(state, state.player.x, state.player.y).ok, false);
  const distant = getCell(state.world, 0, 0);
  assert.equal(mineBlock(state, distant.x, distant.y).ok, false);
  target.height = 1;
  assert.equal(mineBlock(state, target.x, target.y).ok, false);
});

test('placing a block consumes inventory and raises the column', () => {
  const state = createInitialState(5);
  state.inventory.dirt = 1;
  const target = adjacentCell(state);
  const oldHeight = target.height;
  const result = placeBlock(state, target.x, target.y, 'dirt');
  assert.equal(result.ok, true);
  assert.equal(target.height, oldHeight + 1);
  assert.equal(target.top, 'dirt');
  assert.equal(state.inventory.dirt, undefined);
  assert.equal(placeBlock(state, target.x, target.y, 'dirt').ok, false);
});

test('water can be filled and maximum height is enforced', () => {
  const state = createInitialState(5);
  const target = adjacentCell(state);
  target.height = 0;
  target.top = 'water';
  assert.equal(placeBlock(state, target.x, target.y, 'stone').ok, true);
  assert.equal(target.height, 1);
  assert.equal(target.top, 'stone');
  target.height = MAX_HEIGHT;
  target.top = 'stone';
  assert.equal(placeBlock(state, target.x, target.y, 'dirt').ok, false);
  assert.equal(placeBlock(state, target.x, target.y, 'berries').ok, false);
});

test('crafting consumes ingredients and produces output', () => {
  const state = createInitialState(5);
  state.inventory = { wood: 2 };
  assert.equal(canCraft(state.inventory, 'planks'), true);
  const result = craft(state, 'planks');
  assert.equal(result.ok, true);
  assert.deepEqual(state.inventory, { planks: 3 });
  assert.equal(canCraft(state.inventory, 'planks'), false);
  const failed = craft(state, 'planks');
  assert.equal(failed.ok, false);
  assert.deepEqual(state.inventory, { planks: 3 });
});

test('food restores hunger and stew also heals', () => {
  const state = createInitialState(5);
  state.inventory = { berries: 1, stew: 1 };
  state.stats.hunger = 50;
  state.stats.health = 50;
  assert.equal(eat(state, 'berries').ok, true);
  assert.equal(state.stats.hunger, 66);
  assert.equal(state.inventory.berries, undefined);
  state.stats.hunger = 20;
  assert.equal(eat(state, 'stew').ok, true);
  assert.equal(state.stats.hunger, 62);
  assert.equal(state.stats.health, 62);
  assert.equal(eat(state, 'berries').ok, false);
});

test('survival tick regenerates energy and starvation causes respawn', () => {
  const state = createInitialState(5);
  state.stats.energy = 50;
  state.stats.hunger = 80;
  tickSurvival(state, 10);
  assert.equal(state.stats.energy, 50.5);
  assert.equal(state.stats.hunger, 79.2);
  state.stats.hunger = 0;
  state.stats.health = 1;
  state.player.x = 0;
  state.player.y = 0;
  const result = tickSurvival(state, 3);
  assert.equal(result.respawned, true);
  assert.equal(state.stats.health, 100);
  assert.equal(state.stats.hunger, 25);
  assert.deepEqual(state.player, state.world.spawn);
});

test('save data round-trips and invalid data is rejected', () => {
  const state = createInitialState(99);
  const loaded = deserializeState(serializeState(state));
  assert.deepEqual(loaded, state);
  assert.throws(() => deserializeState('{not json'), SyntaxError);
  assert.throws(() => deserializeState('{"version":1}'), /Invalid save data/);
});
