import { BLOCK, BLOCK_INFO, ITEM_INFO, TILES, createRng, getBlock, getSelectedItem } from './logic.js';

const VERTEX_SHADER = `
attribute vec3 aPosition;
attribute vec2 aUV;
attribute float aShade;
uniform mat4 uProjection;
uniform mat4 uView;
uniform vec3 uOffset;
varying vec2 vUV;
varying float vShade;
varying float vDistance;
void main() {
  vec4 viewPosition = uView * vec4(aPosition + uOffset, 1.0);
  gl_Position = uProjection * viewPosition;
  vUV = aUV;
  vShade = aShade;
  vDistance = length(viewPosition.xyz);
}
`;

const FRAGMENT_SHADER = `
precision mediump float;
uniform sampler2D uAtlas;
uniform float uAlpha;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec2 vUV;
varying float vShade;
varying float vDistance;
void main() {
  vec4 texel = texture2D(uAtlas, vUV);
  if (texel.a < 0.1) {
    discard;
  }
  float fog = smoothstep(uFogNear, uFogFar, vDistance);
  vec3 color = mix(texel.rgb * vShade, uFogColor, fog);
  gl_FragColor = vec4(color, texel.a * uAlpha);
}
`;

const FACES = [
  { dir: [1, 0, 0], corners: [[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]], shade: 0.82, face: 'side' },
  { dir: [-1, 0, 0], corners: [[0, 0, 1], [0, 0, 0], [0, 1, 0], [0, 1, 1]], shade: 0.82, face: 'side' },
  { dir: [0, 1, 0], corners: [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]], shade: 1, face: 'top' },
  { dir: [0, -1, 0], corners: [[0, 0, 1], [0, 0, 0], [1, 0, 0], [1, 0, 1]], shade: 0.55, face: 'bottom' },
  { dir: [0, 0, 1], corners: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], shade: 0.92, face: 'side' },
  { dir: [0, 0, -1], corners: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], shade: 0.72, face: 'side' }
];

const CORNER_UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
const TRIANGLE_ORDER = [0, 1, 2, 0, 2, 3];

function colorBytes(hex) {
  const value = hex.replace('#', '');
  return [parseInt(value.slice(0, 2), 16), parseInt(value.slice(2, 4), 16), parseInt(value.slice(4, 6), 16)];
}

function paintTile(context, index, base, variation, pattern = 'noise') {
  const random = createRng(9000 + index * 97);
  const [red, green, blue] = colorBytes(base);
  const column = index % 8;
  const row = Math.floor(index / 8);
  for (let y = 0; y < 16; y += 1) {
    for (let x = 0; x < 16; x += 1) {
      let factor = 1 + (random() - 0.5) * variation;
      let alpha = 255;
      if (pattern === 'grassSide' && y < 5 + Math.floor(random() * 4)) {
        factor = 1 + (random() - 0.5) * 0.25;
      }
      if (pattern === 'logSide' && x % 4 === 0) {
        factor *= 0.72;
      }
      if (pattern === 'logTop') {
        const distance = Math.hypot(x - 7.5, y - 7.5);
        factor *= distance % 3 < 1 ? 0.72 : 1.05;
      }
      if (pattern === 'planks' && y % 5 === 0) {
        factor *= 0.68;
      }
      if (pattern === 'cobble' && (x % 5 === 0 || y % 5 === 0)) {
        factor *= 0.62;
      }
      if (pattern === 'leaves' && random() < 0.08) {
        alpha = 0;
      }
      if (pattern === 'water') {
        factor *= 0.9 + Math.sin((x + y * 2) * 0.7) * 0.08;
      }
      if (pattern === 'lamp' && Math.hypot(x - 7.5, y - 7.5) < 4) {
        factor = 1.35;
      }
      const r = Math.max(0, Math.min(255, Math.round(red * factor)));
      const g = Math.max(0, Math.min(255, Math.round(green * factor)));
      const b = Math.max(0, Math.min(255, Math.round(blue * factor)));
      context.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha / 255})`;
      context.fillRect(column * 16 + x, row * 16 + y, 1, 1);
    }
  }
}

function createAtlas(gl) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  paintTile(context, TILES.GRASS_TOP, '#72a85b', 0.35);
  paintTile(context, TILES.GRASS_SIDE, '#8a5a38', 0.35, 'grassSide');
  const grassPixels = context.getImageData(0, 16, 16, 16);
  for (let y = 0; y < 16; y += 1) {
    for (let x = 0; x < 16; x += 1) {
      if (y < 5 + ((x * 7) % 4)) {
        const index = (y * 16 + x) * 4;
        grassPixels.data[index] = 90 + ((x * 13 + y * 7) % 35);
        grassPixels.data[index + 1] = 145 + ((x * 5 + y * 11) % 45);
        grassPixels.data[index + 2] = 70 + ((x * 3 + y * 5) % 30);
        grassPixels.data[index + 3] = 255;
      }
    }
  }
  context.putImageData(grassPixels, 0, 16);
  paintTile(context, TILES.DIRT, '#8a5a38', 0.35);
  paintTile(context, TILES.STONE, '#92989e', 0.3);
  paintTile(context, TILES.SAND, '#dbc47b', 0.25);
  paintTile(context, TILES.WATER, '#3f8fbd', 0.2, 'water');
  paintTile(context, TILES.LOG_SIDE, '#8a6038', 0.25, 'logSide');
  paintTile(context, TILES.LOG_TOP, '#a77b48', 0.2, 'logTop');
  paintTile(context, TILES.LEAVES, '#4f9153', 0.45, 'leaves');
  paintTile(context, TILES.PLANKS, '#c49a62', 0.25, 'planks');
  paintTile(context, TILES.COBBLE, '#858b91', 0.35, 'cobble');
  paintTile(context, TILES.SNOW, '#eef4f6', 0.12);
  paintTile(context, TILES.COAL_ORE, '#626970', 0.25);
  paintTile(context, TILES.IRON_ORE, '#9a8a78', 0.25);
  paintTile(context, TILES.LAMP, '#ffd37a', 0.2, 'lamp');
  paintTile(context, TILES.WHITE, '#ffffff', 0.05);
  paintTile(context, TILES.SKIN, '#d8a47f', 0.2);
  const oreRandom = createRng(441);
  for (const [tile, color] of [[TILES.COAL_ORE, '#202326'], [TILES.IRON_ORE, '#d8c3a5']]) {
    const column = tile % 8;
    const row = Math.floor(tile / 8);
    for (let spot = 0; spot < 7; spot += 1) {
      const x = column * 16 + 2 + Math.floor(oreRandom() * 12);
      const y = row * 16 + 2 + Math.floor(oreRandom() * 12);
      context.fillStyle = color;
      context.fillRect(x, y, 2 + Math.floor(oreRandom() * 2), 2 + Math.floor(oreRandom() * 2));
    }
  }
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) || 'Shader compilation failed.');
  }
  return shader;
}

function createProgram(gl) {
  const program = gl.createProgram();
  gl.attachShader(program, compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER));
  gl.attachShader(program, compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || 'Shader linking failed.');
  }
  return program;
}

export function tileUV(index) {
  const column = index % 8;
  const row = Math.floor(index / 8);
  const v0 = 1 - (row + 1) / 8 + 0.001;
  const v1 = 1 - row / 8 - 0.001;
  return [column / 8 + 0.001, v0, (column + 1) / 8 - 0.001, v1];
}

function pushVertex(target, x, y, z, u, v, shade) {
  target.push(x, y, z, u, v, shade);
}

function pushFace(target, x, y, z, face, tile, scale = [1, 1, 1]) {
  const [u0, v0, u1, v1] = tileUV(tile);
  for (const cornerIndex of TRIANGLE_ORDER) {
    const corner = face.corners[cornerIndex];
    const uv = CORNER_UV[cornerIndex];
    pushVertex(
      target,
      x + corner[0] * scale[0],
      y + corner[1] * scale[1],
      z + corner[2] * scale[2],
      u0 + (u1 - u0) * uv[0],
      v0 + (v1 - v0) * uv[1],
      face.shade
    );
  }
}

function pushBox(target, x, y, z, scale, tile, shade = 1) {
  for (const face of FACES) {
    const adjusted = { ...face, shade: face.shade * shade };
    pushFace(target, x, y, z, adjusted, tile, scale);
  }
}

function pushOrientedBox(target, center, right, up, forward, scale, tile, shade = 1) {
  const [u0, v0, u1, v1] = tileUV(tile);
  const origin = {
    x: center.x - (right.x * scale[0] + up.x * scale[1] + forward.x * scale[2]) / 2,
    y: center.y - (right.y * scale[0] + up.y * scale[1] + forward.y * scale[2]) / 2,
    z: center.z - (right.z * scale[0] + up.z * scale[1] + forward.z * scale[2]) / 2
  };
  for (const face of FACES) {
    for (const cornerIndex of TRIANGLE_ORDER) {
      const corner = face.corners[cornerIndex];
      const uv = CORNER_UV[cornerIndex];
      pushVertex(
        target,
        origin.x + right.x * corner[0] * scale[0] + up.x * corner[1] * scale[1] + forward.x * corner[2] * scale[2],
        origin.y + right.y * corner[0] * scale[0] + up.y * corner[1] * scale[1] + forward.y * corner[2] * scale[2],
        origin.z + right.z * corner[0] * scale[0] + up.z * corner[1] * scale[1] + forward.z * corner[2] * scale[2],
        u0 + (u1 - u0) * uv[0],
        v0 + (v1 - v0) * uv[1],
        face.shade * shade
      );
    }
  }
}

export function buildMeshes(world) {
  const opaque = [];
  const water = [];
  for (let y = 0; y < world.height; y += 1) {
    for (let z = 0; z < world.depth; z += 1) {
      for (let x = 0; x < world.width; x += 1) {
        const id = getBlock(world, x, y, z);
        if (id === BLOCK.AIR) {
          continue;
        }
        const info = BLOCK_INFO[id];
        for (const face of FACES) {
          const neighbor = getBlock(world, x + face.dir[0], y + face.dir[1], z + face.dir[2]);
          if (id === BLOCK.WATER) {
            if (neighbor === BLOCK.AIR) {
              pushFace(water, x, y, z, face, info.top);
            }
          } else if (neighbor === BLOCK.AIR || neighbor === BLOCK.WATER) {
            const tile = face.face === 'top' ? info.top : face.face === 'bottom' ? info.bottom : info.side;
            pushFace(opaque, x, y, z, face, tile);
          }
        }
      }
    }
  }
  const clouds = [];
  const random = createRng(world.seed + 999);
  for (let index = 0; index < 20; index += 1) {
    const x = random() * world.width;
    const y = world.height - 4 + random() * 2;
    const z = random() * world.depth;
    const scale = [2 + Math.floor(random() * 4), 1, 2 + Math.floor(random() * 4)];
    pushBox(clouds, x, y, z, scale, TILES.WHITE, 0.95);
  }
  return {
    opaque: new Float32Array(opaque),
    water: new Float32Array(water),
    clouds: new Float32Array(clouds),
    opaqueCount: opaque.length / 6,
    waterCount: water.length / 6,
    cloudCount: clouds.length / 6
  };
}

function perspective(fov, aspect, near, far) {
  const f = 1 / Math.tan(fov / 2);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) / (near - far), -1,
    0, 0, (2 * far * near) / (near - far), 0
  ]);
}

function normalize(vector) {
  const length = Math.hypot(vector.x, vector.y, vector.z) || 1;
  return { x: vector.x / length, y: vector.y / length, z: vector.z / length };
}

function cross(a, b) {
  return { x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x };
}

function dot(a, b) {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function lookAt(eye, target, up) {
  const z = normalize({ x: eye.x - target.x, y: eye.y - target.y, z: eye.z - target.z });
  const x = normalize(cross(up, z));
  const y = cross(z, x);
  return new Float32Array([
    x.x, y.x, z.x, 0,
    x.y, y.y, z.y, 0,
    x.z, y.z, z.z, 0,
    -dot(x, eye), -dot(y, eye), -dot(z, eye), 1
  ]);
}

export function getEyePosition(player) {
  return { x: player.x, y: player.y + 1.62, z: player.z };
}

export function getLookDirection(player) {
  const cosPitch = Math.cos(player.pitch);
  return {
    x: -Math.sin(player.yaw) * cosPitch,
    y: Math.sin(player.pitch),
    z: -Math.cos(player.yaw) * cosPitch
  };
}

export function createRenderer(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) {
    throw new Error('WebGL is not available in this browser.');
  }
  const program = createProgram(gl);
  const atlas = createAtlas(gl);
  const locations = {
    position: gl.getAttribLocation(program, 'aPosition'),
    uv: gl.getAttribLocation(program, 'aUV'),
    shade: gl.getAttribLocation(program, 'aShade'),
    projection: gl.getUniformLocation(program, 'uProjection'),
    view: gl.getUniformLocation(program, 'uView'),
    offset: gl.getUniformLocation(program, 'uOffset'),
    atlas: gl.getUniformLocation(program, 'uAtlas'),
    alpha: gl.getUniformLocation(program, 'uAlpha'),
    fogColor: gl.getUniformLocation(program, 'uFogColor'),
    fogNear: gl.getUniformLocation(program, 'uFogNear'),
    fogFar: gl.getUniformLocation(program, 'uFogFar')
  };
  return {
    gl,
    program,
    atlas,
    locations,
    opaqueBuffer: gl.createBuffer(),
    waterBuffer: gl.createBuffer(),
    cloudBuffer: gl.createBuffer(),
    highlightBuffer: gl.createBuffer(),
    handBuffer: gl.createBuffer()
  };
}

function uploadBuffer(gl, buffer, data) {
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
}

export function uploadMeshes(renderer, meshes) {
  uploadBuffer(renderer.gl, renderer.opaqueBuffer, meshes.opaque);
  uploadBuffer(renderer.gl, renderer.waterBuffer, meshes.water);
  uploadBuffer(renderer.gl, renderer.cloudBuffer, meshes.clouds);
}

function bindGeometry(renderer, buffer) {
  const { gl, locations } = renderer;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(locations.position);
  gl.vertexAttribPointer(locations.position, 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(locations.uv);
  gl.vertexAttribPointer(locations.uv, 2, gl.FLOAT, false, 24, 12);
  gl.enableVertexAttribArray(locations.shade);
  gl.vertexAttribPointer(locations.shade, 1, gl.FLOAT, false, 24, 20);
}

function resizeCanvas(canvas) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
  const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
}

function skyColor(state) {
  if (state.player.inWater) {
    return [0.08, 0.25, 0.38];
  }
  const daylight = Math.max(0, Math.sin(state.timeOfDay * Math.PI * 2));
  const night = [0.025, 0.04, 0.1];
  const day = [0.53, 0.72, 0.91];
  return night.map((value, index) => value + (day[index] - value) * daylight);
}

function drawHighlight(renderer, hit) {
  if (!hit) {
    return;
  }
  const { gl } = renderer;
  const vertices = [];
  const corners = [
    [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
    [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]
  ];
  const edges = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  const [u, v] = tileUV(TILES.WHITE);
  for (const [a, b] of edges) {
    for (const cornerIndex of [a, b]) {
      const corner = corners[cornerIndex];
      pushVertex(vertices, hit.x + corner[0] * 1.002 - 0.001, hit.y + corner[1] * 1.002 - 0.001, hit.z + corner[2] * 1.002 - 0.001, u, v, 1);
    }
  }
  const data = new Float32Array(vertices);
  gl.bindBuffer(gl.ARRAY_BUFFER, renderer.highlightBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
  bindGeometry(renderer, renderer.highlightBuffer);
  gl.drawArrays(gl.LINES, 0, 24);
}

function drawHand(renderer, state) {
  const { gl, locations } = renderer;
  const player = state.player;
  const forward = getLookDirection(player);
  const right = normalize(cross(forward, { x: 0, y: 1, z: 0 }));
  const up = normalize(cross(right, forward));
  const eye = getEyePosition(player);
  const move = (point, forwardAmount, rightAmount, upAmount) => ({
    x: point.x + forward.x * forwardAmount + right.x * rightAmount + up.x * upAmount,
    y: point.y + forward.y * forwardAmount + right.y * rightAmount + up.y * upAmount,
    z: point.z + forward.z * forwardAmount + right.z * rightAmount + up.z * upAmount
  });
  const handCenter = move(eye, 0.8, 0.32, -0.28);
  const vertices = [];
  pushOrientedBox(vertices, handCenter, right, up, forward, [0.16, 0.22, 0.16], TILES.SKIN);
  const selected = getSelectedItem(state);
  const info = ITEM_INFO[selected];
  if (selected && info?.placeable) {
    const heldCenter = move(handCenter, 0.12, 0, 0.16);
    pushOrientedBox(vertices, heldCenter, right, up, forward, [0.18, 0.18, 0.18], BLOCK_INFO[info.placeable].side);
  } else if (selected) {
    const handleCenter = move(handCenter, 0.1, 0, 0.18);
    pushOrientedBox(vertices, handleCenter, right, up, forward, [0.06, 0.34, 0.06], TILES.PLANKS);
    const headCenter = move(handleCenter, 0.03, 0, 0.18);
    pushOrientedBox(vertices, headCenter, right, up, forward, [0.18, 0.08, 0.08], TILES.STONE);
  }
  const data = new Float32Array(vertices);
  gl.uniform3f(locations.offset, 0, 0, 0);
  gl.uniform1f(locations.alpha, 1);
  gl.disable(gl.DEPTH_TEST);
  gl.bindBuffer(gl.ARRAY_BUFFER, renderer.handBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
  bindGeometry(renderer, renderer.handBuffer);
  gl.drawArrays(gl.TRIANGLES, 0, data.length / 6);
  gl.enable(gl.DEPTH_TEST);
}

export function render(renderer, state, meshes, hit) {
  const { gl, locations, program } = renderer;
  const canvas = gl.canvas;
  resizeCanvas(canvas);
  gl.viewport(0, 0, canvas.width, canvas.height);
  const sky = skyColor(state);
  gl.clearColor(sky[0], sky[1], sky[2], 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.disable(gl.BLEND);
  gl.useProgram(program);
  const eye = getEyePosition(state.player);
  const direction = getLookDirection(state.player);
  const target = { x: eye.x + direction.x, y: eye.y + direction.y, z: eye.z + direction.z };
  const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
  gl.uniformMatrix4fv(locations.projection, false, perspective(Math.PI / 3, aspect, 0.05, 120));
  gl.uniformMatrix4fv(locations.view, false, lookAt(eye, target, { x: 0, y: 1, z: 0 }));
  gl.uniform3f(locations.offset, 0, 0, 0);
  gl.uniform1f(locations.alpha, 1);
  gl.uniform3f(locations.fogColor, sky[0], sky[1], sky[2]);
  gl.uniform1f(locations.fogNear, state.player.inWater ? 1 : 20);
  gl.uniform1f(locations.fogFar, state.player.inWater ? 14 : 55);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, renderer.atlas);
  gl.uniform1i(locations.atlas, 0);
  bindGeometry(renderer, renderer.opaqueBuffer);
  gl.drawArrays(gl.TRIANGLES, 0, meshes.opaqueCount);
  if (meshes.waterCount > 0) {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.uniform1f(locations.alpha, 0.72);
    bindGeometry(renderer, renderer.waterBuffer);
    gl.drawArrays(gl.TRIANGLES, 0, meshes.waterCount);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.uniform1f(locations.alpha, 1);
  }
  const cloudOffset = (state.elapsed * 0.35) % (state.world.width + 20);
  gl.uniform3f(locations.offset, cloudOffset, 0, 0);
  bindGeometry(renderer, renderer.cloudBuffer);
  gl.drawArrays(gl.TRIANGLES, 0, meshes.cloudCount);
  gl.uniform3f(locations.offset, 0, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  drawHighlight(renderer, hit);
  gl.disable(gl.BLEND);
  drawHand(renderer, state);
}
