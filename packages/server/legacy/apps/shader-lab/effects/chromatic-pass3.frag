#version 300 es
precision mediump float;
in vec2 vUv;
uniform sampler2D uInput;
uniform sampler2D uSource;
uniform float uMix;
out vec4 outColor;
void main() {
  vec3 trails = texture(uInput, vUv).rgb;
  vec3 source = texture(uSource, vUv).rgb;
  float scan = 1.0 - abs(sin(vUv.y * 960.0 * 3.14159265)) * 0.1;
  outColor = vec4(mix(source, trails, uMix) * scan, 1.0);
}
