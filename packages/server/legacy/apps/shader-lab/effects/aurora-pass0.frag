#version 300 es
precision mediump float;
in vec2 vUv;
uniform sampler2D uInput;
uniform float uWashStrength;
out vec4 outColor;
void main() {
  vec4 color = texture(uInput, vUv);
  vec3 wash = vec3(color.b, color.r * 0.65, color.g) * uWashStrength;
  outColor = vec4(color.rgb + wash, color.a);
}
