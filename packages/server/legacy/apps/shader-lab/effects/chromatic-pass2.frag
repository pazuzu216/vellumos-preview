#version 300 es
precision mediump float;
in vec2 vUv;
uniform sampler2D uInput;
uniform vec2 uTexelSize;
out vec4 outColor;
void main() {
  vec3 color = texture(uInput, vUv).rgb * 0.5;
  color += texture(uInput, vUv + vec2(0.0, uTexelSize.y * 2.0)).rgb * 0.25;
  color += texture(uInput, vUv - vec2(0.0, uTexelSize.y * 2.0)).rgb * 0.25;
  outColor = vec4(color, 1.0);
}
