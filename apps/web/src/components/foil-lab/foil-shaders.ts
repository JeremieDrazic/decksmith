// Material colors model reflected light; interface colors still use Decksmith tokens.
export const FOIL_SHADERS = {
  vertex: /* glsl */ `
    varying vec2 vUv;
    varying vec3 vWorldPosition;
    varying vec3 vWorldNormal;
    varying vec3 vWorldTangent;
    varying vec3 vWorldBitangent;
    void main() {
      vUv = uv;
      vec4 world = modelMatrix * vec4(position, 1.0);
      vWorldPosition = world.xyz;
      vWorldNormal = normalize(mat3(modelMatrix) * normal);
      vWorldTangent = normalize(mat3(modelMatrix) * vec3(1.0, 0.0, 0.0));
      vWorldBitangent = normalize(mat3(modelMatrix) * vec3(0.0, 1.0, 0.0));
      gl_Position = projectionMatrix * viewMatrix * world;
    }
  `,
  fragment: /* glsl */ `
    uniform sampler2D uCard;
    uniform float uFinish;
    uniform float uStrength;
    uniform float uMask;
    uniform bool uShowMask;
    uniform vec4 uArtBounds;
    uniform vec4 uTextBounds;
    uniform vec3 uLight;
    varying vec2 vUv;
    varying vec3 vWorldPosition;
    varying vec3 vWorldNormal;
    varying vec3 vWorldTangent;
    varying vec3 vWorldBitangent;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }
    vec3 spectrum(float phase) {
      return 0.5 + 0.5 * cos(6.28318 * (phase + vec3(0.0, 0.333, 0.667)));
    }
    float windowMask(vec2 point, vec2 low, vec2 high) {
      // Antialias across the measured boundary, rather than shrinking the window inward.
      vec2 feather = max(fwidth(point) * 0.75, vec2(0.0005));
      vec2 enter = smoothstep(low - feather, low + feather, point);
      vec2 leave = 1.0 - smoothstep(high - feather, high + feather, point);
      return enter.x * enter.y * leave.x * leave.y;
    }
    void main() {
      // A 63 × 88 mm face with rounded corners, without a rectangular black border.
      vec2 edge = abs((vUv - 0.5) * vec2(2.52, 3.52)) - vec2(1.16, 1.66);
      if (length(max(edge, 0.0)) + min(max(edge.x, edge.y), 0.0) > 0.1) discard;

      float art = windowMask(vUv, uArtBounds.xy, uArtBounds.zw);
      float text = windowMask(vUv, uTextBounds.xy, uTextBounds.zw);
      float area = 1.0;
      if (uMask > 0.5 && uMask < 1.5) area = (1.0 - art) * (1.0 - text);
      if (uMask > 1.5) area = art;

      vec3 base = sRGBTransferEOTF(texture2D(uCard, vUv)).rgb;
      vec3 normal = normalize(vWorldNormal);
      vec3 light = normalize(uLight - vWorldPosition);
      vec3 view = normalize(cameraPosition - vWorldPosition);
      vec3 halfVector = normalize(light + view);
      float diffuse = max(dot(normal, light), 0.0);
      float alignment = max(dot(normal, halfVector), 0.0);
      float grain = hash(floor(vUv * vec2(1100.0, 1536.0)));
      float phase = dot(normal, light - view) * 1.8 + vUv.x * 0.6 + vUv.y * 0.35;
      float highlight = pow(alignment, 65.0);
      vec3 tint = spectrum(phase);
      float reflection = 0.0;

      if (uFinish > 0.5) reflection = 0.17 + 0.38 * pow(alignment, 12.0);
      if (uFinish > 1.5 && uFinish < 2.5) {
        tint = mix(vec3(0.72), spectrum(phase * 0.35), 0.18);
        reflection = (0.18 + grain * 0.24) * pow(alignment, 5.0);
        highlight *= 0.22;
      }
      if (uFinish > 2.5 && uFinish < 3.5) {
        float ripple = sin(vUv.y * 105.0 + sin(vUv.x * 26.0) * 2.5);
        tint = spectrum(phase + ripple * 0.17);
        reflection *= 0.45 + 0.55 * pow(0.5 + 0.5 * ripple, 3.0);
      }
      if (uFinish > 3.5) {
        vec2 cell = floor(vUv * vec2(32.0, 45.0));
        float seed = hash(cell);
        vec2 local = fract(vUv * vec2(32.0, 45.0)) - (0.2 + vec2(seed, hash(cell + 3.1)) * 0.6);
        float radius = mix(0.045, 0.26, pow(seed, 8.0));
        float fleck = 1.0 - smoothstep(radius * 0.65, radius, length(local));
        float glint = pow(max(dot(normal, normalize(halfVector + vec3((seed - 0.5) * 0.8, 0.0, 0.0))), 0.0), 90.0);
        tint = spectrum(phase + seed);
        reflection = 0.08 + fleck * (0.20 + glint * 1.6);
      }

      float foil = area * uStrength * step(0.5, uFinish);
      vec3 ink = base * (0.80 + 0.20 * diffuse);
      vec3 color = ink + foil * (tint * reflection * (0.30 + base * 0.7) + vec3(highlight * 0.35));
      if (uFinish > 0.5 && uFinish < 1.5) {
        // A fixed grating direction on the card: colors move with the incident/view angles,
        // not an arbitrary UV rainbow. The elongated response models a reflected strip light.
        vec3 tangent = normalize(vWorldTangent);
        vec3 bitangent = normalize(vWorldBitangent);
        vec3 grating = normalize(tangent * 0.87 + bitangent * 0.50);
        vec3 across = normalize(-tangent * 0.50 + bitangent * 0.87);
        float dispersion = dot(light + view, grating);
        float acrossStrip = dot(halfVector, across);
        float alongStrip = dot(halfVector, grating);
        float strip = exp(-pow(acrossStrip / 0.16, 2.0)) * exp(-pow(alongStrip / 0.65, 2.0));
        float illuminated = smoothstep(0.0, 0.18, dot(normal, light));
        vec3 spectral = spectrum(dispersion * 1.65 + 0.12);
        float brightness = dot(base, vec3(0.2126, 0.7152, 0.0722));
        // Reflective stock is seen through ink. Multiplication keeps printed blacks dark;
        // a small, tight clear-coat highlight avoids a milky white wash over the whole face.
        vec3 metallicInk = ink * (vec3(0.60) + spectral * 1.05);
        vec3 diffraction = spectral * pow(brightness, 0.65) * 0.065;
        float coat = pow(alignment, 190.0) * 0.12;
        color = mix(ink, metallicInk + diffraction, foil * strip * illuminated);
        color += vec3(coat * foil * illuminated);
      }
      // Paper retains a broad, restrained specular response at identical lighting.
      color += vec3(pow(alignment, 24.0) * 0.018) * (1.0 - foil);
      if (uShowMask) color = mix(vec3(0.025), vec3(0.85), area);
      gl_FragColor = vec4(color, 1.0);
      #include <colorspace_fragment>
    }
  `,
};
