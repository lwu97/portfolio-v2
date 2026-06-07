/**
 * Creates and configures the WebGL canvas element, appending it to the DOM.
 */
export function createCanvas() {
  const canvas = document.createElement("canvas");

  Object.assign(canvas.style, {
    position: "fixed",
    top: "0",
    left: "0",
    width: "100%",
    height: "100%",
    zIndex: "-1",
    display: "block",
  });

  document.body.appendChild(canvas);
  return canvas;
}
