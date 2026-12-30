// Motor de areia: um grão por célula de uma grade sobre a imagem.
// Em repouso quem aparece é a imagem nítida; os grãos só existem em voo ou varridos.
import { isSmall, type Frame } from "@/lib/stage/geometry"

export type Texture = { handle: WebGLTexture; aspect: number }
export type Piece = { texture: Texture; frame: () => Frame; solid?: boolean }
export type SandEngine = {
  texture(key: string, source: HTMLImageElement | HTMLCanvasElement): Texture
  release(keep: (key: string) => boolean): void
  resize(): void
  /** Coordenadas do canvas, em pixels CSS. */
  touch(x: number, y: number, strength: number): void
  /** A primeira peça fica por cima. Devolve true enquanto há movimento. */
  draw(
    now: number,
    input: { from: Piece[]; to: Piece[]; progress: number; pile?: boolean; grains?: boolean }
  ): boolean
  dispose(): void
}

const TRAIL = 24
const TRAIL_LIFE = 1100

const HEAD = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uRes, uGrid;
uniform float uT, uTime;
uniform vec4 uTrail[24];
uniform int uCount;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float progress(vec2 uv, float r) { return smoothstep(0., 1., clamp(uT * 1.75 - (uv.x * .5 + r * .25), 0., 1.)); }
vec2 at(vec2 o, vec4 f, vec2 uv) { return o + uv.x * f.xy + uv.y * f.zw; }
float brush(vec2 home, out vec2 push) {
  float total = 0.; push = vec2(0.);
  float radius = min(uRes.x, uRes.y) * .075;
  for (int i = 0; i < uCount; i++) {
    vec4 t = uTrail[i];
    vec2 d = home - t.xy;
    float len = length(d);
    float f = t.w * (1. - t.z) * exp(-len * len / (radius * radius));
    total += f;
    push += d / (len + 1.) * f;
  }
  return total;
}
vec4 clip(vec2 p) { return vec4(p.x / uRes.x * 2. - 1., 1. - p.y / uRes.y * 2., 0., 1.); }
`

const SAND_VERTEX = `
uniform sampler2D uA, uB;
uniform vec2 uOriginA, uOriginB;
uniform vec4 uFrameA, uFrameB;
uniform float uDpr, uPile, uHold;
out vec4 vColor;
void main() {
  int cols = int(uGrid.x);
  vec2 uv = (vec2(gl_VertexID % cols, gl_VertexID / cols) + .5) / uGrid;
  float r = hash(uv), r2 = hash(uv + 7.3);
  float e = progress(uv, r);
  vec2 a = at(uOriginA, uFrameA, uv);
  if (uPile > .5) a = vec2(uv.x * uRes.x + (r2 - .5) * 90., uRes.y - 4. - r * r2 * (150. + 90. * sin(uv.x * 14. + uv.y * 3.)));
  vec2 b = at(uOriginB, uFrameB, uv);
  vec2 p = mix(a, b, e);
  float arc = sin(e * 3.14159265);
  vec2 push;
  float d = brush(p, push);
  p += vec2(sin(uv.y * 9. + uTime * 1.3 + r * 6.) * 70. + (r - .5) * 170., r2 * r2 * 200. - 55. + cos(uv.x * 11. + uTime) * 45.) * arc;
  float loose = min(d, 1.4);
  p += push * 62. + vec2(r - .5, r2 - .5) * loose * 74.;
  float lod = log2(float(textureSize(uB, 0).x) / uGrid.x);
  vec4 color = mix(textureLod(uA, uv, lod), textureLod(uB, uv, lod), smoothstep(.3, .7, e));
  color.rgb = mix(color.rgb, color.rgb * .45 + vec3(.93, .82, .64) * (.25 + r * .55), max(arc * .45, min(loose * .5, .4)));
  bool shown = uPile > .5 || uHold > .5 || (e > .0005 && e < .9995) || d > .08;
  vColor = color;
  float cell = max(length(uFrameA.xy), length(uFrameB.xy)) / uGrid.x;
  p += vec2(r - .5, r2 - .5) * cell * 2.4 * uHold * e;
  gl_PointSize = max(1.2, cell * (1.5 - .65 * uHold - .55 * max(arc, min(loose, 1.)) + r2 * .3 * arc)) * uDpr;
  gl_Position = clip(p);
  // grão em repouso fica fora da tela: quem desenha é a imagem nítida
  if (!shown || color.a < .01) gl_Position = vec4(2., 2., 2., 1.);
}`

const SAND_FRAGMENT = `out vec4 o; in vec4 vColor;
void main() { if (vColor.a < .01) discard; o = vec4(vColor.rgb * vColor.a, vColor.a); }`

const QUAD_VERTEX = `
uniform vec2 uOrigin;
uniform vec4 uFrame;
out vec2 vUv;
void main() {
  vUv = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  gl_Position = clip(at(uOrigin, uFrame, vUv));
}`

const QUAD_FRAGMENT = `
uniform sampler2D uTex;
uniform vec2 uOrigin;
uniform vec4 uFrame;
uniform float uPhase, uShade;
in vec2 vUv;
out vec4 o;
void main() {
  vec2 cell = (floor(vUv * uGrid) + .5) / uGrid;
  float e = progress(cell, hash(cell));
  if (uPhase < .5 ? e > .0005 : e < .9995) discard;
  vec2 push;
  if (brush(at(uOrigin, uFrame, cell), push) > .08) discard;
  vec4 c = texture(uTex, vUv);
  vec2 soft = min(vUv, 1. - vUv) / fwidth(vUv); // borda suave nas peças inclinadas
  float a = c.a * clamp(min(soft.x, soft.y) + .5, 0., 1.);
  o = vec4(c.rgb * uShade * a, a);
}`

function program(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const handle = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, HEAD + source)
    gl.compileShader(shader)
    gl.attachShader(handle, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(handle)
  if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) return null

  const locations = new Map<string, WebGLUniformLocation | null>()
  return {
    handle,
    at(name: string) {
      let location = locations.get(name)
      if (location === undefined) {
        location = gl.getUniformLocation(handle, name)
        locations.set(name, location)
      }
      return location
    },
  }
}

type Program = NonNullable<ReturnType<typeof program>>

export function createSandEngine(canvas: HTMLCanvasElement, onLost: () => void): SandEngine | null {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl || gl.isContextLost()) return null
  const sand = program(gl, SAND_VERTEX, SAND_FRAGMENT)
  const quad = program(gl, QUAD_VERTEX, QUAD_FRAGMENT)
  if (!sand || !quad) return null

  const lost = (event: Event) => {
    event.preventDefault()
    onLost()
  }
  canvas.addEventListener("webglcontextlost", lost)

  const textures = new Map<string, Texture>()
  const trail: { x: number; y: number; strength: number; born: number }[] = []
  const trailData = new Float32Array(TRAIL * 4)
  let touching = 0
  let dpr = 1

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    canvas.width = Math.round(canvas.clientWidth * dpr)
    canvas.height = Math.round(canvas.clientHeight * dpr)
  }

  function activate(target: Program, now: number, grid: [number, number], progress: number) {
    gl!.useProgram(target.handle)
    gl!.uniform2f(target.at("uRes"), canvas.clientWidth, canvas.clientHeight)
    gl!.uniform2f(target.at("uGrid"), grid[0], grid[1])
    gl!.uniform1f(target.at("uT"), progress)
    gl!.uniform1f(target.at("uTime"), now / 1000)
    gl!.uniform4fv(target.at("uTrail"), trailData)
    gl!.uniform1i(target.at("uCount"), touching)
  }

  function bind(target: Program, name: string, unit: number, texture: Texture) {
    gl!.activeTexture(gl!.TEXTURE0 + unit)
    gl!.bindTexture(gl!.TEXTURE_2D, texture.handle)
    gl!.uniform1i(target.at(name), unit)
  }

  function image(
    now: number,
    grid: [number, number],
    progress: number,
    texture: Texture,
    { origin, axisX, axisY }: Frame,
    phase: 0 | 1,
    shade: number,
    lift = 0
  ) {
    activate(quad!, now, grid, progress)
    bind(quad!, "uTex", 0, texture)
    gl!.uniform2f(quad!.at("uOrigin"), origin[0], origin[1] + lift)
    gl!.uniform4f(quad!.at("uFrame"), axisX[0], axisX[1], axisY[0], axisY[1])
    gl!.uniform1f(quad!.at("uPhase"), phase)
    gl!.uniform1f(quad!.at("uShade"), shade)
    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4)
  }

  resize()

  return {
    resize,

    texture(key, source) {
      let texture = textures.get(key)
      if (!texture) {
        const handle = gl.createTexture()
        gl.bindTexture(gl.TEXTURE_2D, handle)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
        gl.generateMipmap(gl.TEXTURE_2D)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
        texture = { handle, aspect: source.width / source.height }
        textures.set(key, texture)
      }
      return texture
    },

    release(keep) {
      for (const [key, texture] of textures) {
        if (keep(key)) continue
        gl.deleteTexture(texture.handle)
        textures.delete(key)
      }
    },

    touch(x, y, strength) {
      trail.unshift({ x, y, strength, born: performance.now() })
      trail.length = Math.min(trail.length, TRAIL)
    },

    draw(now, { from, to, progress, pile = false, grains = false }) {
      touching = 0
      for (const point of trail) {
        const age = (now - point.born) / TRAIL_LIFE
        if (age < 1) trailData.set([point.x, point.y, Math.max(0, age), point.strength], touching++ * 4)
      }
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      if (!from.length || !to.length) return false
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

      const small = isSmall(window.innerWidth, window.innerHeight)
      const count = Math.max(from.length, to.length)
      const cols = count > 1 ? (small ? 150 : 230) : small ? 210 : 340
      for (let i = count - 1; i >= 0; i--) {
        const a = from[Math.min(i, from.length - 1)]
        const b = to[Math.min(i, to.length - 1)]
        const fa = a.frame()
        const fb = b.frame()
        const grid: [number, number] = [
          cols,
          Math.round((cols * Math.hypot(...fb.axisY)) / Math.hypot(...fb.axisX)),
        ]
        if (!pile && progress < 1) image(now, grid, progress, a.texture, fa, 0, 1)
        if (!grains) {
          // peça sólida em repouso ganha uma sombra deslocada: dá espessura à camada
          if (b.solid && progress >= 1) image(now, grid, progress, b.texture, fb, 1, 0.3, small ? 6 : 11)
          image(now, grid, progress, b.texture, fb, 1, 1)
        }
        if (progress >= 1 && !touching && !grains && !pile) continue
        const source = pile ? fb : fa
        activate(sand, now, grid, progress)
        bind(sand, "uA", 0, a.texture)
        bind(sand, "uB", 1, b.texture)
        gl.uniform2f(sand.at("uOriginA"), ...source.origin)
        gl.uniform4f(sand.at("uFrameA"), ...source.axisX, ...source.axisY)
        gl.uniform2f(sand.at("uOriginB"), ...fb.origin)
        gl.uniform4f(sand.at("uFrameB"), ...fb.axisX, ...fb.axisY)
        gl.uniform1f(sand.at("uDpr"), dpr)
        gl.uniform1f(sand.at("uPile"), pile ? 1 : 0)
        gl.uniform1f(sand.at("uHold"), grains ? 1 : 0)
        gl.drawArrays(gl.POINTS, 0, grid[0] * grid[1])
      }
      return progress < 1 || touching > 0
    },

    // Não solta o contexto: o mesmo canvas pode ser montado de novo (modo estrito do React).
    dispose() {
      canvas.removeEventListener("webglcontextlost", lost)
      for (const texture of textures.values()) gl.deleteTexture(texture.handle)
      textures.clear()
      gl.deleteProgram(sand.handle)
      gl.deleteProgram(quad.handle)
    },
  }
}
