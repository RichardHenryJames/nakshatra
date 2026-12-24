/**
 * The opening shot: a single full-screen fragment shader that ray-traces stars, a ringed Saturn and the Earth.
 * No 3D library; the Earth uses NASA imagery and is lit by where the Sun really is now.
 */
import { Body, Equator, Observer, SiderealTime } from 'astronomy-engine';

type Vec = [number, number, number];

const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (a: Vec, s: number): Vec => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: Vec): Vec => scale(a, 1 / Math.hypot(...a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: Vec, b: Vec, t: number): Vec => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const progress = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));
/** Smootherstep: starts and stops without any jerk. */
const ease = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);

export const DURATION = 6.6;
/** Returning visitors get only the arrival. */
export const SHORT_START = 4.9;

const SATURN: Vec = [-18, 5, 30];
const RAD = Math.PI / 180;

export interface Viewpoint {
  /** Where the camera settles: the user's latitude and longitude. */
  lat: number;
  lon: number;
  /** Set false to leave out the "you are here" dot. */
  marker?: boolean;
  /** For rendering stills: leave out the stars, or show only one world. */
  stars?: boolean;
  only?: 'saturn' | 'earth';
}

function sunDirection(home: Viewpoint, now: Date): Vec {
  const sun = Equator(Body.Sun, now, new Observer(0, 0, 0), true, true);
  const lon = (sun.ra - SiderealTime(now)) * 15 - home.lon;
  return [Math.cos(sun.dec * RAD) * Math.sin(lon * RAD), Math.sin(sun.dec * RAD), Math.cos(sun.dec * RAD) * Math.cos(lon * RAD)];
}

/** The world turns so the home meridian faces +z, which keeps the camera path the same for every city. */
export function camera(t: number, lat: number, portrait = true) {
  const home: Vec = [0, Math.sin(lat * RAD), Math.cos(lat * RAD)];
  const north = norm(sub([0, 1, 0], scale(home, home[1])));

  const saturnDistance = Math.exp(lerp(Math.log(34), Math.log(12), ease(progress(t, 0, 3.8))));
  const saturnEye = add(add(SATURN, scale(norm([-0.42, 0.22, 0.88]), saturnDistance)), [1.4 * Math.sin(t * 0.4), 0.12 * t, 0]);

  const dive = ease(progress(t, 2.5, 5.4));
  const arrive = ease(progress(t, 4.8, DURATION));
  const earthDistance = lerp(Math.exp(lerp(Math.log(18), Math.log(3.1), dive)), 1.55, arrive);
  const earthEye = scale(norm(sub(home, scale(north, 0.55 * arrive))), earthDistance);

  const eye = mix(saturnEye, earthEye, ease(progress(t, 2.1, 4.4)));
  const radial = norm(eye);
  const tangent = norm(sub(north, scale(radial, dot(north, radial))));
  // Settles looking a little above the horizon, so the planet's curve sits low under the interface.
  // Wide screens have a shorter vertical view, so they look further down to keep the curve on screen.
  const pitch = (portrait ? 34 : 42) * RAD;
  const horizon = norm(sub(scale(tangent, Math.cos(pitch)), scale(radial, Math.sin(pitch))));
  const towardsSaturn = norm(sub(add(SATURN, [1.1, -0.5, 0]), eye));
  const aim = norm(mix(towardsSaturn, scale(radial, -1), ease(progress(t, 1.9, 3.9))));
  const forward = norm(mix(aim, horizon, arrive));
  const up = norm(mix([0, 1, 0], radial, arrive));
  const right = norm(cross(forward, up));
  return { eye, forward, right, up: cross(right, forward), home };
}

const VERTEX = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;
out vec4 color;
uniform vec2 uRes;
uniform float uTime, uStars, uEarth, uSaturn, uMarker, uFocal;
uniform vec3 uEye, uRight, uUp, uForward, uSun, uHome;
uniform float uLon;
uniform sampler2D uDay, uNight, uClouds;

const float PI = 3.14159265359;
const vec3 SATURN = vec3(-18.0, 5.0, 30.0);
const vec3 RING = normalize(vec3(0.16, 0.9, 0.4));
const vec3 SATURN_SUN = normalize(vec3(-0.62, 0.42, 0.66));

float hash(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}

vec3 stars(vec3 rd) {
  vec3 sum = vec3(0.0);
  for (int i = 0; i < 2; i++) {
    float s = i == 0 ? 280.0 : 120.0;
    vec3 p = rd * s, cell = floor(p);
    float h = hash(cell + float(i) * 37.0);
    if (h > (i == 0 ? 0.982 : 0.99)) {
      vec3 jitter = vec3(hash(cell + 1.3), hash(cell + 2.1), hash(cell + 3.7)) - 0.5;
      float d = length(p - cell - 0.5 - jitter * 0.4);
      float twinkle = 0.82 + 0.18 * sin(uTime * (1.5 + 3.0 * hash(cell)) + 40.0 * h);
      vec3 tint = mix(vec3(0.72, 0.8, 1.0), vec3(1.0, 0.9, 0.74), hash(cell + 9.0));
      sum += tint * smoothstep(i == 0 ? 0.4 : 0.48, 0.0, d) * (0.35 + 0.65 * hash(cell + 5.0)) * twinkle * (i == 0 ? 0.85 : 1.25);
    }
  }
  return sum;
}

float sphere(vec3 ro, vec3 rd, vec3 c, float r) {
  vec3 oc = ro - c;
  float b = dot(oc, rd), h = b * b - dot(oc, oc) + r * r;
  return h < 0.0 ? -1.0 : -b - sqrt(h);
}

vec3 tone(vec3 c) {
  return pow(clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0), vec3(1.0 / 2.2));
}

float ringDensity(float r) {
  float d = 0.55 + 0.24 * sin(r * 37.0) + 0.14 * sin(r * 93.0 + 0.7) + 0.1 * sin(r * 13.0 + 2.0);
  d *= smoothstep(2.45, 2.7, r) * smoothstep(4.65, 4.45, r);
  d *= 1.0 - 0.88 * smoothstep(3.55, 3.58, r) * smoothstep(3.76, 3.73, r);
  d *= 1.0 - 0.7 * smoothstep(4.23, 4.25, r) * smoothstep(4.3, 4.28, r);
  return clamp(d, 0.0, 1.0);
}

/* Premultiplied colour of Saturn and its rings, and the distance to them. */
vec4 saturn(vec3 ro, vec3 rd, out float dist) {
  // Most pixels miss the rings' bounding sphere, so skip the work for them.
  vec3 away = ro - SATURN;
  float toward = dot(away, rd);
  if (toward * toward - dot(away, away) + 22.1 < 0.0) {
    dist = -1.0;
    return vec4(0.0);
  }
  vec4 ball = vec4(0.0), ring = vec4(0.0);
  float ts = sphere(ro, rd, SATURN, 2.0), tr = dot(SATURN - ro, RING) / dot(rd, RING);
  // Smooth the limb over one pixel, as for the Earth.
  float along = dot(SATURN - ro, rd);
  vec3 offset = ro + rd * along - SATURN;
  float coverage = along > 0.0 ? clamp((2.0 - length(offset)) * uFocal * min(uRes.x, uRes.y) / along + 0.5, 0.0, 1.0) : 0.0;
  if (coverage > 0.0) {
    vec3 n = ts > 0.0 ? normalize(ro + rd * ts - SATURN) : normalize(offset);
    if (ts <= 0.0) ts = along;
    float lat = dot(n, RING);
    float bands = 0.5 + 0.22 * sin(lat * 19.0) + 0.14 * sin(lat * 47.0 + 1.3) + 0.08 * sin(lat * 103.0);
    vec3 base = mix(vec3(0.36, 0.24, 0.13), vec3(0.83, 0.68, 0.44), bands);
    float shade = 1.0;
    float toRing = -lat * 2.0 / dot(SATURN_SUN, RING);
    if (toRing > 0.0) shade -= 0.65 * ringDensity(length(n * 2.0 + SATURN_SUN * toRing));
    float limb = pow(1.0 - max(dot(n, -rd), 0.0), 3.0);
    ball = vec4(tone(base * (max(dot(n, SATURN_SUN), 0.0) * 1.3 * shade + 0.012) + vec3(0.6, 0.55, 0.45) * limb * 0.08), 1.0) * coverage;
  }
  if (tr > 0.0) {
    vec3 q = ro + rd * tr - SATURN;
    float r = length(q);
    float density = ringDensity(r);
    if (density > 0.0) {
      float shadow = sphere(q + SATURN, SATURN_SUN, SATURN, 2.0) > 0.0 ? 0.12 : 1.0;
      vec3 tint = mix(vec3(0.46, 0.37, 0.25), vec3(0.86, 0.77, 0.6), 0.5 + 0.5 * sin(r * 8.0));
      ring = vec4(tone(tint * 0.9 * shadow), 1.0) * density * 0.92;
    }
  }
  bool ballFirst = ts > 0.0 && (tr <= 0.0 || ts < tr);
  dist = ballFirst || ring.a == 0.0 ? ts : tr;
  return ballFirst ? ball + ring * (1.0 - ball.a) : ring + ball * (1.0 - ring.a);
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  vec3 rd = normalize(p.x * uRight + p.y * uUp + uFocal * uForward);

  float tca = -dot(uEye, rd);
  float te = sphere(uEye, rd, vec3(0.0), 1.0);
  // Width of one pixel at the planet, so its edge can be smoothed without supersampling.
  float pixel = max(tca, 0.1) / (uFocal * min(uRes.x, uRes.y));
  vec3 closest = uEye + rd * tca;
  float coverage = tca > 0.0 ? clamp((1.0 - length(closest)) / pixel + 0.5, 0.0, 1.0) : 0.0;

  // Texture gradients are computed for every pixel (they are only defined in uniform control flow),
  // but the textures are only sampled where the Earth actually is.
  vec3 n = normalize(uEye + rd * (te > 0.0 ? te : max(tca, 0.0)));
  float lon = atan(n.x, n.z) + uLon;
  vec2 uv = vec2(lon / (2.0 * PI) + 0.5, 0.5 - asin(clamp(n.y, -1.0, 1.0)) / PI);
  // Pick whichever wrap has the smaller derivative, so mipmapping leaves no seam at the date line.
  float wrapA = fract(uv.x), wrapB = fract(uv.x + 0.5) - 0.5;
  uv.x = fwidth(wrapA) <= fwidth(wrapB) + 0.0001 ? wrapA : wrapB;
  vec2 dx = dFdx(uv), dy = dFdy(uv);

  vec4 result = vec4(0.0);
  if (uStars > 0.0 && (coverage < 1.0 || uEarth < 1.0)) {
    result = vec4(stars(rd), 0.0) * uStars;
    result.a = clamp(max(result.r, max(result.g, result.b)), 0.0, 1.0);
  }

  float saturnDistance = -1.0;
  vec4 ringed = uSaturn > 0.0 ? saturn(uEye, rd, saturnDistance) * uSaturn : vec4(0.0);

  vec3 surface = vec3(0.0);
  if (coverage > 0.0 && uEarth > 0.0) {
    vec2 drift = vec2(uTime * 0.0012, 0.0);
    vec3 day = pow(textureGrad(uDay, uv, dx, dy).rgb, vec3(2.2));
    float cloud = textureGrad(uClouds, uv + drift, dx, dy).r;
    float shade = textureGrad(uClouds, uv + drift + vec2(-0.003, -0.002), dx, dy).r;
    float lights = textureGrad(uNight, uv, dx, dy).r;
    float sunward = dot(n, uSun);
    float daylight = smoothstep(-0.1, 0.22, sunward);
    float water = smoothstep(0.0, 0.012, day.b - day.r * 1.5) * (1.0 - smoothstep(0.04, 0.09, dot(day, vec3(0.333))));
    vec3 albedo = mix(day * 1.35, vec3(0.008, 0.035, 0.1), water);
    vec3 c = albedo * max(sunward, 0.0) * 1.45 * (1.0 - 0.4 * shade) + albedo * 0.03 * vec3(0.55, 0.68, 1.0);
    c += vec3(0.55, 0.65, 0.8) * pow(max(dot(reflect(-uSun, n), -rd), 0.0), 45.0) * water * daylight * (1.0 - cloud);
    c = mix(c, vec3(0.9, 0.93, 1.0) * (max(sunward, 0.0) * 1.15 + 0.022), cloud * 0.9);
    c += vec3(1.0, 0.6, 0.24) * pow(lights, 1.3) * (1.0 - daylight) * 2.4 * (1.0 - cloud * 0.75);
    c += vec3(0.9, 0.36, 0.12) * exp(-pow((sunward - 0.02) * 9.0, 2.0)) * 0.05;
    float rim = pow(1.0 - max(dot(n, -rd), 0.0), 3.6);
    c += vec3(0.2, 0.45, 1.0) * rim * (0.14 + 0.82 * smoothstep(-0.25, 0.45, sunward));
    c = tone(c);
    float angle = acos(clamp(dot(n, uHome), -1.0, 1.0));
    float pulse = fract(uTime * 0.8);
    float marker = smoothstep(0.006, 0.0045, angle) + smoothstep(0.002, 0.0, abs(angle - 0.007 - pulse * 0.022)) * (1.0 - pulse);
    surface = mix(c, vec3(1.0, 0.82, 0.46), clamp(marker, 0.0, 1.0) * uMarker);
  }
  vec4 earth = vec4(0.0);
  if (coverage < 1.0 && tca > 0.0) {
    float height = max(length(closest) - 1.0, 0.0);
    float glow = exp(-height * 26.0);
    float lit = smoothstep(-0.35, 0.4, dot(normalize(closest), uSun));
    vec3 halo = vec3(0.24, 0.5, 1.0) * glow * (0.22 + 0.95 * lit);
    earth = vec4(min(halo, vec3(1.0)), min(glow * (0.35 + 0.65 * lit), 1.0));
  }
  earth = mix(earth, vec4(surface, 1.0), coverage) * uEarth;

  // Composite the nearer body over the farther one.
  bool saturnNearer = saturnDistance > 0.0 && (te <= 0.0 || saturnDistance < te);
  vec4 back = saturnNearer ? earth : ringed, front = saturnNearer ? ringed : earth;
  result = back + result * (1.0 - back.a);
  color = front + result * (1.0 - front.a);
}`;

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

/** Earth map resolution: 8192, 4096 or 2048 pixels wide. */
export type Tier = '2k' | '4k' | '8k';

export interface Screen {
  /** Longest side in physical pixels. */
  pixels: number;
  memory: number;
  desktop: boolean;
}

/** The sharpest maps the screen can show and the device can comfortably hold. */
export function textureTier({ pixels, memory, desktop }: Screen, maxTextureSize: number): Tier {
  if (desktop && memory >= 8 && maxTextureSize >= 8192 && pixels >= 3000) return '8k';
  if (memory >= 4 && maxTextureSize >= 4096 && pixels >= 1600) return '4k';
  return '2k';
}

export function thisScreen(): Screen {
  return {
    pixels: Math.max(window.screen.width, window.screen.height) * (window.devicePixelRatio || 1),
    memory: (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8,
    desktop: window.matchMedia('(pointer: fine)').matches,
  };
}

/** Physical resolution to draw at: the screen's own, capped near a 4K frame's worth of pixels. */
export function renderScale(width: number, height: number, devicePixelRatio: number): number {
  return Math.min(devicePixelRatio || 1, 2.5, Math.sqrt(8_300_000 / Math.max(1, width * height)));
}

export interface EarthMaps {
  day: TexImageSource;
  night: TexImageSource;
  clouds: TexImageSource;
}

export interface Scene {
  readonly maxTextureSize: number;
  /** Replaces the maps, so a sharper set can take over mid-flight. */
  setMaps(maps: EarthMaps): void;
  /** Draws the shot at time t (seconds); scale is device pixels per CSS pixel. */
  render(t: number, scale: number): void;
  dispose(): void;
}

export function createScene(canvas: HTMLCanvasElement, home: Viewpoint, now = new Date(), strict = true): Scene | null {
  // Software-rendered WebGL would stutter, so it is refused and the still image is used instead.
  const gl = canvas.getContext('webgl2', {
    alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: strict,
  });
  if (!gl) return null;
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('Intro shader failed', gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = Object.fromEntries(
    ['uRes', 'uTime', 'uStars', 'uEarth', 'uSaturn', 'uMarker', 'uFocal', 'uEye', 'uRight', 'uUp', 'uForward', 'uSun', 'uHome', 'uLon']
      .map((name) => [name, u(name)]),
  );
  ['uDay', 'uNight', 'uClouds'].forEach((name, unit) => gl.uniform1i(u(name), unit));
  gl.uniform3fv(uniforms.uSun, sunDirection(home, now));
  gl.uniform1f(uniforms.uLon, home.lon * RAD);

  const textures: WebGLTexture[] = [];
  let ready = false;

  return {
    maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE) as number,
    setMaps({ day, night, clouds }) {
      const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
      const sharpness = aniso ? Math.min(16, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) as number) : 0;
      // The night lights and clouds are single channel, which quarters their memory.
      [[day, gl.RGBA8, gl.RGBA], [night, gl.R8, gl.RED], [clouds, gl.R8, gl.RED]].forEach(([image, internal, format], unit) => {
        const texture = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, internal as number, format as number, gl.UNSIGNED_BYTE, image as TexImageSource);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, sharpness);
        if (textures[unit]) gl.deleteTexture(textures[unit]);
        textures[unit] = texture;
      });
      ready = true;
    },
    render(t, scale) {
      const width = Math.round(canvas.clientWidth * scale), height = Math.round(canvas.clientHeight * scale);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      const view = camera(t, home.lat, height > width);
      gl.uniform2f(uniforms.uRes, width, height);
      gl.uniform1f(uniforms.uTime, t);
      gl.uniform1f(uniforms.uStars, home.stars === false ? 0 : ease(progress(t, 0.1, 1.4)));
      gl.uniform1f(uniforms.uSaturn, home.only === 'earth' ? 0 : ease(progress(t, 0.5, 1.7)));
      gl.uniform1f(uniforms.uEarth, ready && home.only !== 'saturn' ? ease(progress(t, 2.3, 3.2)) : 0);
      gl.uniform1f(uniforms.uMarker, home.marker === false ? 0 : ease(progress(t, 4.4, 5.4)));
      // A slightly wider lens on tall phone screens.
      gl.uniform1f(uniforms.uFocal, height > width ? 1.25 : 1.4);
      gl.uniform3fv(uniforms.uEye, view.eye);
      gl.uniform3fv(uniforms.uRight, view.right);
      gl.uniform3fv(uniforms.uUp, view.up);
      gl.uniform3fv(uniforms.uForward, view.forward);
      gl.uniform3fv(uniforms.uHome, view.home);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      textures.forEach((texture) => gl.deleteTexture(texture));
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      // Release the context only once the canvas is gone: a development re-mount reuses it.
      setTimeout(() => {
        if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext();
      });
    },
  };
}

/** Decodes off the main thread, so large maps do not stall the flight. */
const load = async (src: string): Promise<ImageBitmap> => {
  const response = await fetch(src);
  if (!response.ok) throw new Error(`Could not load ${src}`);
  return createImageBitmap(await response.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
};

export async function loadEarthMaps(base: string, tier: Tier): Promise<EarthMaps> {
  const at = (name: string, size: Tier) => load(`${base}visuals/earth/${size}/${name}.webp`);
  // Clouds are soft, so 4096 pixels is plenty even on the largest screens.
  const [day, night, clouds] = await Promise.all([at('day', tier), at('night', tier), at('clouds', tier === '8k' ? '4k' : tier)]);
  return { day, night, clouds };
}
