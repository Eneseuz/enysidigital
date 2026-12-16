/* Ambient data arcs between city hubs: faint trace + a travelling packet of light. */
export const arcVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const arcFragment = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uOffset;
  uniform float uDim;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    float f = fract(vUv.x - uTime * uSpeed + uOffset);
    float packet = pow(f, 14.0);
    float ends = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
    float a = (0.07 + packet * 0.95) * ends * (1.0 - 0.4 * uDim);
    vec3 col = uColor * (0.6 + packet * 1.6);
    gl_FragColor = vec4(col, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
