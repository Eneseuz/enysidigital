/*
 * Service cable: chrome sheath with Cyber Lime light pulses travelling
 * from the globe (uv.x = 0) to the service node (uv.x = 1).
 * Pulses are written above 1.0 so the bloom pass picks them up.
 */
export const cableVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

export const cableFragment = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform float uDim;
  uniform float uLength;
  uniform vec3 uLime;
  uniform vec3 uChrome;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vec3 n = normalize(vNormal);
    float fres = 1.0 - abs(dot(n, normalize(vView)));
    float sheen = pow(clamp(n.y * 0.5 + 0.5, 0.0, 1.0), 5.0);
    vec3 base = uChrome * (0.12 + 0.6 * sheen + 0.3 * fres);

    // pulses: spacing in world units so long and short cables look alike
    float speed = mix(0.32, 0.95, uHover);
    float f = fract(vUv.x * uLength * 1.4 - uTime * speed);
    float head = pow(f, 22.0);
    float trail = pow(f, 5.0) * 0.4;
    float energy = (head + trail) * mix(1.6, 4.2, uHover) + mix(0.1, 0.42, uHover);

    float ends = smoothstep(0.0, 0.03, vUv.x);
    vec3 col = base + uLime * energy * ends;
    col *= (1.0 - 0.8 * uDim);

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
