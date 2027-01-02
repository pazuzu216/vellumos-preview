#version 300 es
precision mediump float;
in vec2 vUv;
uniform sampler2D uInput;
uniform vec2 uTexelSize;
uniform float uShift;
out vec4 outColor;
void main() {
  vec2 shift = vec2(uTexelSize.x * uShift, 0.0);
  float r = texture(uInput, clamp(vUv + shift, 0.0, 1.0)).r;
  float g = texture(uInput, vUv).g;
  float b = texture(uInput, clamp(vUv - shift, 0.0, 1.0)).b;
  outColor = vec4(r, g, b, 1.0);
}
