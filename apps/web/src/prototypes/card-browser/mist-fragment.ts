export const mistFragment = `
precision highp float;
varying vec2 v_uv;
uniform float u_time;
uniform float u_age;
uniform float u_style;
uniform float u_opacity;
uniform vec3 u_pointer;
uniform vec2 u_resolution;
uniform vec3 u_first;
uniform vec3 u_second;

float hash3(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x),
        mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
        mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm3(vec3 p) {
  float value = 0.0;
  float weight = 0.55;
  mat3 rotate = mat3(0.0,0.8,0.6, -0.8,0.36,-0.48, -0.6,-0.48,0.64);
  for (int i = 0; i < 3; i++) {
    value += weight * noise3(p);
    p = rotate * p * 2.07 + vec3(3.1, 7.4, 1.8);
    weight *= 0.48;
  }
  return value;
}
void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 plane = (uv - 0.5) * vec2(aspect, 1.0) * 3.2;
  float t = u_time * 0.08;
  bool diffuse = u_style > 0.5 && u_style < 1.5;
  bool arcane = u_style > 1.5;
  float turbulence = diffuse ? 0.28 : (arcane ? 1.0 : 0.55);
  float scale = diffuse ? 1.5 : (arcane ? 2.25 : 3.0);
  float finalThreshold = diffuse ? 0.32 : (arcane ? 0.42 : 0.52);
  float absorption = diffuse ? 0.75 : (arcane ? 1.05 : 0.75);
  float desaturation = diffuse ? 0.38 : (arcane ? 0.10 : 0.22);
  float strength = diffuse ? 0.42 : (arcane ? 0.8 : 0.72);
  float formation = smoothstep(0.0, 0.5, u_age);
  float threshold = mix(0.68, finalThreshold, formation);
  vec2 pointerPlane = (u_pointer.xy - 0.5) * vec2(aspect, 1.0) * 3.2;
  vec2 away = plane - pointerPlane;
  float pointerDistance = length(away);
  vec2 direction = away / max(pointerDistance, 0.025);
  float pressure = exp(-pointerDistance * pointerDistance / 0.16) * u_pointer.z;
  vec3 accumulated = vec3(0.0);
  float transmission = 1.0;

  // Integrate density through a shallow volume rather than warping one flat texture.
  const float stepLength = 2.4 / 12.0;
  for (int i = 0; i < 12; i++) {
    float z = -1.2 + (float(i) + 0.5) * stepLength;
    vec3 p = vec3(plane, z);
    // Foreground wisps bend around the pointer; deeper layers react less.
    float push = pressure * exp(-z * z * 0.7);
    float irregularity = 0.7 + 0.3 * noise3(vec3(plane * 3.0, z + t));
    p.xy -= direction * push * 0.30 * irregularity;
    p.xy += vec2(-direction.y, direction.x) * push * 0.08 * sin(z * 2.0 + t);
    float turn = turbulence * sin(p.y * 1.6 + z * 0.9 - t * 0.45);
    p.xz = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * p.xz;
    p.x += 0.18 * sin(p.y * 2.2 - t * 0.7 + z);
    p.y -= t * 0.55;
    float field = fbm3(p * scale);
    float depth = 1.0 - smoothstep(0.65, 1.2, abs(z));
    float density = smoothstep(threshold - 0.06, threshold + 0.20, field) * depth
                  * (1.0 - push * 0.45 * irregularity);
    float alpha = 1.0 - exp(-density * stepLength * absorption);
    float blend = smoothstep(0.1, 0.9, uv.x + 0.14 * sin(z + t));
    vec3 mana = mix(u_first, u_second, blend);
    float luminance = dot(mana, vec3(0.2126, 0.7152, 0.0722));
    vec3 scattering = mix(mana, vec3(luminance), desaturation);
    float light = 0.95 + 0.22 * (z + 1.2) / 2.4 - 0.30 * density;
    accumulated += transmission * alpha * scattering * light;
    transmission *= 1.0 - alpha;
  }

  vec2 local = (uv - 0.5) * u_resolution;
  float radius = min(18.0, min(u_resolution.x, u_resolution.y) * 0.15);
  vec2 q = abs(local) - (u_resolution * 0.5 - vec2(radius));
  float boundary = length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0) - radius;
  float edge = 1.0 - smoothstep(-16.0, 0.0, boundary);
  float alpha = 1.0 - transmission;
  vec3 colour = accumulated / max(alpha, 0.001);
  gl_FragColor = vec4(colour, alpha * edge * u_opacity * strength);
}
`;
