import { createCanvas } from "./webgl/canvas.js";
import { compileShader, createProgram, bindQuad, u } from "./webgl/gl-helpers.js";
import { createFBO, deleteFBO } from "./webgl/fbo.js";
import { createBayerTexture } from "./webgl/bayer-texture.js";
import { state, setupResize, setupMouse, startRenderLoop } from "./webgl/renderer.js";

// ---------------------------------------------------------------------------
// Shader sources (loaded from .glsl files at build time via Vite)
// ---------------------------------------------------------------------------
import waveVertSrc from "./webgl/shaders/wave-vert.glsl?raw";
import waveFragSrc from "./webgl/shaders/wave-frag.glsl?raw";
import ditherFragSrc from "./webgl/shaders/dither-frag.glsl?raw";

// ---------------------------------------------------------------------------
// WebGL pipeline bootstrap
// ---------------------------------------------------------------------------

const canvas = createCanvas();
const gl = canvas.getContext("webgl");
if (!gl) {
  console.error("WebGL not supported");
}

// Compile programs
const waveProg = createProgram(gl, waveVertSrc, waveFragSrc);
const ditherProg = createProgram(gl, waveVertSrc, ditherFragSrc);

// Create shared resources
const quadBuf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
gl.bufferData(
  gl.ARRAY_BUFFER,
  new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
  gl.STATIC_DRAW,
);

const bayerTex = createBayerTexture(gl);

// Setup resize + mouse + render loop
const { getFBO, getWidth, getHeight } = setupResize(canvas, gl, createFBO, deleteFBO);
setupMouse();
startRenderLoop(gl, waveProg, ditherProg, quadBuf, bayerTex, getFBO, getWidth, getHeight);

// ---------------------------------------------------------------------------
// Public API: expose state for runtime configuration
// e.g. window.ditherWave.waveColor = [1, 0.5, 0.2]
// ---------------------------------------------------------------------------
window.ditherWave = state;
