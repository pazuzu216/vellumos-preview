#version 300 es
precision mediump float;
in vec2 vUv;
uniform sampler2D uInput;
uniform sampler2D uTex_frame;
uniform vec2 uOutputSize;
uniform vec2 uScreenMin;
uniform vec2 uScreenMax;
uniform float uCurvature;
uniform float uGlassGlow;
out vec4 outColor;

float roundedBoxSdf(vec2 p, vec2 halfSize, float radius) {
  vec2 q = abs(p) - halfSize + vec2(radius);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
}

void main() {
  vec4 frame = texture(uTex_frame, vUv);
  vec3 color = vec3(0.0);
  vec2 local = (vUv - uScreenMin) / max(uScreenMax - uScreenMin, vec2(0.0001));
  vec2 crt = local * 2.0 - 1.0;
  float mask = 1.0 - smoothstep(0.0, 0.018, roundedBoxSdf(crt, vec2(0.92, 0.90), 0.18));
  if (mask > 0.001) {
    float dist = dot(crt, crt);
    vec2 warped = crt * (1.0 + dist * uCurvature);
    vec2 sampleUv = warped * 0.5 + 0.5;
    if (sampleUv.x >= 0.0 && sampleUv.x <= 1.0 && sampleUv.y >= 0.0 && sampleUv.y <= 1.0) {
      vec3 src = texture(uInput, sampleUv).rgb;
      float scan = 1.0 - abs(sin(sampleUv.y * uOutputSize.y * 3.14159265)) * 0.18;
      float grille = 1.0 - abs(sin(sampleUv.x * uOutputSize.x * 1.5707963)) * 0.06;
      float vignette = 1.0 - smoothstep(0.40, 1.08, length(crt)) * 0.32;
      float reflection = 0.08 * pow(max(0.0, 1.0 - abs(crt.y + 0.60)), 7.0);
      color = src * scan * grille * vignette * mask;
      color += vec3(reflection + uGlassGlow * 0.026, reflection + uGlassGlow * 0.032, reflection + uGlassGlow * 0.038) * mask;
    }
  }
  vec3 finalColor = mix(color, frame.rgb, frame.a);
  outColor = vec4(finalColor, 1.0);
}
