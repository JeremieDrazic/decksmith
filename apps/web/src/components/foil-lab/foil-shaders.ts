// Material colors model reflected light; interface colors still use Decksmith tokens.
export const FOIL_SHADERS = {
  vertex: /* glsl */ `
    varying vec2 vUv;
    varying vec3 vWorldPosition;
    varying vec3 vWorldNormal;
    void main() {
      vUv = uv;
      vec4 world = modelMatrix * vec4(position, 1.0);
      vWorldPosition = world.xyz;
      vWorldNormal = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * viewMatrix * world;
    }
  `,
  fragment: /* glsl */ `
    uniform sampler2D uCard;
    uniform float uFinish;
    uniform float uStrength;
    uniform float uMask;
    uniform bool uShowMask;
    uniform vec3 uLight;
    varying vec2 vUv;
    varying vec3 vWorldPosition;
    varying vec3 vWorldNormal;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }
    vec3 spectrum(float phase) {
      return 0.5 + 0.5 * cos(6.28318 * (phase + vec3(0.0, 0.333, 0.667)));
    }
    float windowMask(vec2 point, vec2 low, vec2 high) {
      vec2 enter = smoothstep(low, low + 0.012, point);
      vec2 leave = 1.0 - smoothstep(high - 0.012, high, point);
      return enter.x * enter.y * leave.x * leave.y;
    }
    void main() {
      // A 63 × 88 mm face with rounded corners, without a rectangular black border.
      vec2 edge = abs((vUv - 0.5) * vec2(2.52, 3.52)) - vec2(1.16, 1.66);
      if (length(max(edge, 0.0)) + min(max(edge.x, edge.y), 0.0) > 0.1) discard;

      float art = windowMask(vUv, vec2(0.10, 0.46), vec2(0.90, 0.88));
      float text = windowMask(vUv, vec2(0.10, 0.09), vec2(0.90, 0.40));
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
      // Paper retains a broad, restrained specular response at identical lighting.
      color += vec3(pow(alignment, 24.0) * 0.018) * (1.0 - foil);
      if (uShowMask) color = mix(vec3(0.025), vec3(0.85), area);
      gl_FragColor = vec4(color, 1.0);
      #include <colorspace_fragment>
    }
  `,
};
