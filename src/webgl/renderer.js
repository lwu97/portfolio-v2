import { bindQuad, u } from "./gl-helpers.js";

/**
 * State object shared across modules with default configuration values.
 */
export const state = {
  waveSpeed: 0.012,
  waveFrequency: 10,
  waveAmplitude: 0.3,
  waveColor: [0.5, 0.5, 0.5],
  colorNum: 4,
  pixelSize: 2,
  disableAnimation: false,
  enableMouseInteraction: true,
  mouseRadius: 0.03,
  mouseX: 0,
  mouseY: 0,
  mouseActive: false,
};

/**
 * Sets up the canvas resize handler and initial FBO.
 */
export function setupResize(canvas, gl, createFBO, deleteFBO) {
  let fbo = null;
  let fbTex = null;

  function update() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    if (fbTex) deleteFBO(gl, fbo, fbTex);
    const result = createFBO(gl, canvas.width, canvas.height);
    fbo = result.fbo;
    fbTex = result.tex;
  }

  update();
  window.addEventListener("resize", update);

  return { getFBO: () => ({ fbo, tex: fbTex }), getWidth: () => canvas.width, getHeight: () => canvas.height };
}

/**
 * Sets up mouse interaction event listeners.
 */
export function setupMouse() {
  window.addEventListener("mousemove", (e) => {
    if (!state.enableMouseInteraction) return;
    state.mouseX = e.clientX;
    state.mouseY = e.clientY;
    state.mouseActive = true;
  });

  window.addEventListener("mouseleave", () => {
    state.mouseActive = false;
  });
}

/**
 * Starts the WebGL render loop.
 */
export function startRenderLoop(gl, waveProg, ditherProg, quadBuf, bayerTex, getFBO, getWidth, getHeight) {
  let startTime = null;

  function render(ts) {
    if (!startTime) startTime = ts;
    const t = state.disableAnimation ? 0 : (ts - startTime) / 1000;
    const w = getWidth(), h = getHeight();
    const { fbo, tex } = getFBO();

    // Pass 1 — wave → FBO
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, w, h);
    gl.useProgram(waveProg);
    bindQuad(gl, waveProg, quadBuf);
    gl.uniform2f(u(gl, waveProg, "resolution"), w, h);
    gl.uniform1f(u(gl, waveProg, "time"), t);
    gl.uniform1f(u(gl, waveProg, "waveSpeed"), state.waveSpeed);
    gl.uniform1f(u(gl, waveProg, "waveFrequency"), state.waveFrequency);
    gl.uniform1f(u(gl, waveProg, "waveAmplitude"), state.waveAmplitude);
    gl.uniform3fv(u(gl, waveProg, "waveColor"), state.waveColor);
    gl.uniform1i(
      u(gl, waveProg, "enableMouseInteraction"),
      state.enableMouseInteraction ? 1 : 0,
    );
    gl.uniform2f(
      u(gl, waveProg, "mousePos"),
      state.mouseActive ? state.mouseX : -9999,
      state.mouseActive ? state.mouseY : -9999,
    );
    gl.uniform1f(u(gl, waveProg, "mouseRadius"), state.mouseRadius);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // Pass 2 — dither FBO → screen
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.useProgram(ditherProg);
    bindQuad(gl, ditherProg, quadBuf);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(u(gl, ditherProg, "uTexture"), 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, bayerTex);
    gl.uniform1i(u(gl, ditherProg, "uBayer"), 1);

    gl.uniform2f(u(gl, ditherProg, "resolution"), w, h);
    gl.uniform1f(u(gl, ditherProg, "colorNum"), state.colorNum);
    gl.uniform1f(u(gl, ditherProg, "pixelSize"), state.pixelSize);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}
