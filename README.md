# Voxel Haven

Voxel Haven is an original, dependency-free browser voxel sandbox game. It uses seeded procedural worlds and procedural Canvas artwork. It does not include or copy code, textures, models, sounds, names, or other assets from Minecraft or any other game.

## Run locally

Requires Node.js 20 or newer.

```bash
npm start
```

Open `http://127.0.0.1:8080`. The server binds only to loopback and is not publicly accessible.

## Controls

- **WASD / arrow keys:** move one tile
- **Left click:** select a tile
- **Right click:** quick-mine the selected adjacent tile
- **F:** mine the selected adjacent tile
- **B:** place the selected hotbar item
- **E:** eat berries
- **1–9:** select a hotbar item
- **Ctrl+S:** save in the browser
- **Touch devices:** use the on-screen direction pad to move, tap a tile to select it, and use the Mine, Build, and Eat buttons

Use the sidebar buttons to craft, save, load, or generate a new world. Saves use this browser's local storage.

On phones and tablets, the layout adapts to small screens and touch controls appear automatically. The game still needs to be served over HTTP; opening the HTML file directly may not work because it uses JavaScript modules.

## Gameplay

- Explore a seeded isometric world with hills, water, trees, stone, sand, and crystals.
- Mine adjacent blocks to collect materials.
- Build with dirt, stone, wood, planks, sand, masonry, leaves, crystals, and lanterns.
- Craft planks, masonry, lanterns, and trail stew.
- Manage health, hunger, and energy. At zero hunger, health falls; at zero health, you respawn at the clearing.

## Verify

```bash
npm test
npm run check
```

The tests cover deterministic generation, movement, mining, building, crafting, food, survival, respawning, and save-data validation.

## Structure

- `src/logic.js`: pure game rules and save validation
- `src/renderer.js`: original isometric Canvas renderer
- `src/main.js`: input, UI, and browser persistence
- `tests/logic.test.js`: gameplay-logic tests
- `server.mjs`: local-only static server
