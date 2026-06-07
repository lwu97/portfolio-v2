precision highp float;
uniform sampler2D uTexture;
uniform sampler2D uBayer;
uniform vec2  resolution;
uniform float colorNum;
uniform float pixelSize;

void main() {
  // Snap to pixel grid and sample wave texture
  vec2 snapped = (floor(gl_FragCoord.xy / pixelSize) * pixelSize + 0.5) / resolution;
  vec3 col = texture2D(uTexture, snapped).rgb;

  // Look up Bayer threshold from 8x8 texture
  vec2 bayerCoord = mod(floor(gl_FragCoord.xy / pixelSize), 8.0) / 8.0;
  float threshold = texture2D(uBayer, bayerCoord).r - 0.25;

  // Quantise with ordered dithering
  float stepSize = 1.0 / (colorNum - 1.0);
  col += threshold * stepSize;
  col  = clamp(col - 0.2, 0.0, 1.0);
  col  = floor(col * (colorNum - 1.0) + 0.5) / (colorNum - 1.0);

  gl_FragColor = vec4(col, 1.0);
}
