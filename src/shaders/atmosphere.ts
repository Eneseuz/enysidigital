/* Thin halo around the globe. Rendered on the back faces of a slightly larger sphere. */
export const atmosphereVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

export const atmosphereFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uChrome;
  uniform float uInner;   // value of d at the globe silhouette
  uniform float uDim;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    // back faces: normal points away from viewer. d = 0 at outer edge, grows inward
    float d = max(-dot(normalize(vNormal), normalize(vView)), 0.0);
    float g = clamp(d / uInner, 0.0, 1.0);
    float intensity = pow(g, 4.0);
    vec3 col = mix(uChrome, uColor, 0.22) * intensity * 0.2 * (1.0 - 0.6 * uDim);
    gl_FragColor = vec4(col, intensity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
