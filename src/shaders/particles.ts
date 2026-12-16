/* Sparse orbital dust. */
export const particlesVertex = /* glsl */ `
  attribute float aRand;
  uniform float uTime;
  uniform float uScale;
  uniform float uFlow;
  varying float vAlpha;
  varying float vRand;

  void main() {
    vec3 p = position;
    float a = uTime * (0.012 + aRand * 0.02);
    float s = sin(a), c = cos(a);
    p.xz = mat2(c, -s, s, c) * p.xz;
    p.y += sin(uTime * 0.25 + aRand * 20.0) * 0.08;
    // scrolling the page streams the dust upward, wrapping around (parallax by depth)
    float depth = 0.5 + aRand;
    p.y = mod(p.y + uFlow * depth + 4.5, 9.0) - 4.5;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vRand = aRand;
    vAlpha = 0.25 + 0.75 * fract(aRand * 13.7);
    gl_PointSize = (0.012 + aRand * 0.018) * uScale / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

export const particlesFragment = /* glsl */ `
  uniform vec3 uChrome;
  uniform vec3 uLime;
  uniform float uTime;
  varying float vAlpha;
  varying float vRand;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.0, d) * vAlpha;
    a *= 0.55 + 0.45 * sin(uTime * (0.4 + vRand) + vRand * 30.0);
    vec3 col = mix(uChrome, uLime, step(0.93, vRand));
    gl_FragColor = vec4(col, a * 0.6);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
