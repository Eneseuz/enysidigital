/* Land dot-matrix: Cyber Lime dots with a few chrome glints, limb falloff and a slow scan band. */
export const landDotsVertex = /* glsl */ `
  attribute float aRand;
  uniform float uSize;
  uniform float uScale;
  varying float vRand;
  varying float vFacing;
  varying float vY;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * normalize(position));
    vFacing = dot(n, normalize(-mv.xyz));
    vRand = aRand;
    vY = normalize(position).y;
    gl_PointSize = uSize * uScale * (0.8 + 0.4 * aRand) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

export const landDotsFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uChrome;
  uniform float uTime;
  uniform float uReveal;
  uniform float uDim;
  varying float vRand;
  varying float vFacing;
  varying float vY;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.28, d);

    float limb = smoothstep(-0.02, 0.6, vFacing);
    float twinkle = 0.78 + 0.22 * sin(uTime * (0.5 + vRand * 1.6) + vRand * 60.0);

    // slow horizontal scan band sweeping pole to pole
    float sweep = sin(uTime * 0.22) * 1.1;
    float k = (vY - sweep) * 9.0;
    float band = exp(-k * k);

    vec3 col = mix(uColor, uChrome, step(0.9, vRand));
    col *= 0.72 * twinkle * mix(0.12, 1.0, limb);
    col += uColor * band * 0.3 * limb;
    col *= (1.0 - 0.35 * uDim);

    // staggered reveal, dots light up in random order
    float reveal = smoothstep(vRand, vRand + 0.15, uReveal * 1.15);

    gl_FragColor = vec4(col, alpha * reveal);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
