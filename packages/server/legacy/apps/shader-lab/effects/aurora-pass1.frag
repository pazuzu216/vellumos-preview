#version 300 es
precision mediump float;
in vec2 vUv;
uniform sampler2D uInput;
uniform sampler2D uSource;
uniform float uBlend;
out vec4 outColor;
void main() {
  vec3 glow = texture(uInput, vUv).rgb;
  vec3 source = texture(uSource, vUv).rgb;
  outColor = vec4(mix(source, glow, uBlend), 1.0);
}
