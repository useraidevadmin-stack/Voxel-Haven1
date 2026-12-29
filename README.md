# Blockbound

Blockbound is an original, dependency-free first-person voxel survival game for the browser. It uses seeded procedural terrain and original procedural WebGL textures. It does not include or copy code, textures, models, sounds, names, or other assets from Minecraft or any other game.

## Run locally

Requires Node.js 20 or newer.

```bash
npm start
```

Open `http://127.0.0.1:8080`. The server binds only to loopback and is not publicly accessible.

## Controls

- **WASD / arrow keys:** move
- **Mouse:** look
- **Left click / hold:** mine the highlighted block
- **Right click:** place the selected block
- **1–9:** select a hotbar slot
- **E:** open or close inventory and crafting
- **Q:** eat selected food, or an apple
- **G:** toggle creative mode
- **F:** toggle flight in creative mode
- **C:** descend while flying or swimming
- **Shift:** sprint
- **Space:** jump or swim upward
- **Ctrl+S:** save in the browser

Touch devices get drag-to-look controls and on-screen movement, jump, mine, place, and eat buttons.

## Features

- Seeded 3D terrain with hills, mountains, oceans, beaches, caves, trees, snow, and ore veins
- First-person movement with collision, jumping, swimming, falling, and creative flight
- Block highlighting, timed mining, tool-dependent mining speed, drops, block placement, and a first-person hand with held blocks or tools
- Inventory, nine-slot hotbar, and crafting for planks, sticks, tools, and lamps
- Health, hunger, underwater air, fall damage, eating, and respawning
- Day/night cycle, moving blocky clouds, water rendering, and fog
- Browser save/load and new-world generation

## Not included

Multiplayer, mobs, redstone, alternate dimensions, and every block or item from other games are not included.

## Verify

```bash
npm test
npm run check
```

The tests cover deterministic generation, block access, spawning, raycasts, tools, drops, crafting, physics, jumping, fall damage, placement, food, survival, respawning, and save-data validation.

## Structure

- `src/logic.js`: world generation, gameplay rules, physics, and save validation
- `src/renderer.js`: original WebGL renderer and procedural texture atlas
- `src/main.js`: input, game loop, UI, and browser persistence
- `tests/logic.test.js`: gameplay-logic tests
- `server.mjs`: local-only static server
