// Motor de grãos em WebGL2, usado pela direção A e pela C
const engine = (() => {
  const canvas = $("#gl")
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false })
  let dpr = 1

  const HEAD = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uRes;
uniform vec2 uGrid;
uniform float uT;
uniform float uTime;
uniform vec4 uTrail[24];
uniform int uCount;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float progress(vec2 uv, float r) { return smoothstep(0., 1., clamp(uT * 1.75 - (uv.x * .5 + r * .25), 0., 1.)); }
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

  function program(vertex, fragment) {
    const make = (type, source) => {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
      return shader
    }
    const p = gl.createProgram()
    gl.attachShader(p, make(gl.VERTEX_SHADER, HEAD + vertex))
    gl.attachShader(p, make(gl.FRAGMENT_SHADER, HEAD + fragment))
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p))
    const cache = {}
    return {
      use() { gl.useProgram(p) },
      at(name) { return (cache[name] ??= gl.getUniformLocation(p, name)) },
    }
  }

  const DOT = `out vec4 o; in vec4 vColor;
void main() {
  float d = length(gl_PointCoord - .5);
  if (d > .5 || vColor.a < .01) discard;
  float a = vColor.a * smoothstep(.5, .34, d);
  o = vec4(vColor.rgb * a, a);
}`
  const GRAIN = `out vec4 o; in vec4 vColor;
void main() { if (vColor.a < .01) discard; o = vec4(vColor.rgb * vColor.a, vColor.a); }`

  const sand = program(`
uniform sampler2D uA, uB;
uniform vec4 uRectA, uRectB;
uniform float uDpr, uPile, uHold;
out vec4 vColor;
void main() {
  int cols = int(uGrid.x);
  vec2 uv = (vec2(gl_VertexID % cols, gl_VertexID / cols) + .5) / uGrid;
  float r = hash(uv), r2 = hash(uv + 7.3);
  float e = progress(uv, r);
  vec2 a = uRectA.xy + uv * uRectA.zw;
  if (uPile > .5) a = vec2(uv.x * uRes.x + (r2 - .5) * 90., uRes.y - 4. - r * r2 * (150. + 90. * sin(uv.x * 14. + uv.y * 3.)));
  vec2 b = uRectB.xy + uv * uRectB.zw;
  vec2 p = mix(a, b, e);
  float arc = sin(e * 3.14159265);
  vec2 push;
  float d = brush(p, push);
  p += vec2(sin(uv.y * 9. + uTime * 1.3 + r * 6.) * 80. + (r - .5) * 190., r2 * r2 * 230. - 60. + cos(uv.x * 11. + uTime) * 50.) * arc;
  float loose = min(d, 1.4);
  p += push * 62. + vec2(r - .5, r2 - .5) * loose * 74.;
  float lod = log2(float(textureSize(uB, 0).x) / uGrid.x);
  vec4 color = mix(textureLod(uA, uv, lod), textureLod(uB, uv, lod), smoothstep(.3, .7, e));
  color.rgb = mix(color.rgb, color.rgb * .45 + vec3(.93, .82, .64) * (.25 + r * .55), max(arc * .45, min(loose * .5, .4)));
  bool shown = uPile > .5 || uHold > .5 || (e > .0005 && e < .9995) || d > .08;
  vColor = color;
  float cell = max(uRectA.z, uRectB.z) / uGrid.x;
  p += vec2(r - .5, r2 - .5) * cell * 2.4 * uHold * e;
  gl_PointSize = max(1.2, cell * (1.5 - .65 * uHold - .55 * max(arc, min(loose, 1.)) + r2 * .3 * arc)) * uDpr;
  gl_Position = clip(p);
  // grão em repouso fica fora da tela: quem desenha é a imagem nítida
  if (!shown || color.a < .01) gl_Position = vec4(2., 2., 2., 1.);
}`, GRAIN)

  const quad = program(`
uniform vec4 uRect;
out vec2 vUv;
void main() {
  vUv = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  gl_Position = clip(uRect.xy + vUv * uRect.zw);
}`, `
uniform sampler2D uTex;
uniform vec4 uRect;
uniform float uPhase, uAlpha;
in vec2 vUv;
out vec4 o;
void main() {
  vec2 cell = (floor(vUv * uGrid) + .5) / uGrid;
  float e = progress(cell, hash(cell));
  if (uPhase < .5 ? e > .0005 : e < .9995) discard;
  vec2 push;
  if (brush(uRect.xy + cell * uRect.zw, push) > .08) discard;
  vec4 c = texture(uTex, vUv);
  float a = c.a * uAlpha;
  o = vec4(c.rgb * a, a);
}`)

  const planet = program(`
uniform sampler2D uA, uB;
uniform vec4 uRect;
uniform vec2 uCenter;
uniform vec3 uAccent;
uniform float uRadius, uSpin, uOpen, uAlpha, uDpr, uTint;
out vec4 vColor;
void main() {
  int cols = int(uGrid.x);
  vec2 uv = (vec2(gl_VertexID % cols, gl_VertexID / cols) + .5) / uGrid;
  float r = hash(uv), r2 = hash(uv + 3.1);
  float lon = uv.x * 6.2831853 + uSpin, lat = (uv.y - .5) * 3.0;
  vec3 s = vec3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon));
  s.yz = mat2(cos(.42), sin(.42), -sin(.42), cos(.42)) * s.yz;
  float e = smoothstep(0., 1., clamp(uOpen * 1.6 - (r * .35 + (1. - uv.y) * .25), 0., 1.));
  vec2 ball = uCenter + s.xy * uRadius * (1. + s.z * .13);
  vec2 p = mix(ball, uRect.xy + uv * uRect.zw, e);
  p += vec2(r - .5, r2 - .5) * sin(e * 3.14159265) * 130.;
  vec4 raw = textureLod(uA, uv, log2(float(textureSize(uA, 0).x) / uGrid.x));
  vec4 flat_ = textureLod(uB, uv, log2(float(textureSize(uB, 0).x) / uGrid.x));
  float light = .35 + .65 * max(0., dot(s, normalize(vec3(-.5, -.55, .7))));
  float lum = dot(raw.rgb, vec3(.299, .587, .114));
  vec3 world = mix(raw.rgb, uAccent * (1.35 - lum * .75), uTint) * (light + .25 + (.72 - uTint) * .55);
  float side = s.z > 0. ? .55 + .45 * s.z : .13;
  vColor = mix(vec4(world, side), flat_, e);
  vColor.a *= uAlpha;
  float onBall = uRadius * 6.2831853 / uGrid.x * (.55 + .45 * max(s.z, 0.) + .35 * step(.985, r));
  gl_PointSize = max(1., mix(onBall, uRect.z / uGrid.x * 1.5, e)) * uDpr;
  gl_Position = clip(p);
}`, DOT)

  const dust = program(`
uniform float uKind, uDpr, uAlpha;
uniform vec4 uOrbit;
out vec4 vColor;
void main() {
  float id = float(gl_VertexID);
  float r = hash(vec2(id, 1.7)), r2 = hash(vec2(id, 9.2)), r3 = hash(vec2(id, 4.4));
  vec2 p;
  if (uKind < .5) {
    p = vec2(r, r2) * uRes;
    vColor = vec4(.82, .85, 1., (.12 + .5 * r3 * r3) * (.7 + .3 * sin(uTime * (.6 + r) + r2 * 9.)));
    gl_PointSize = (.8 + r3 * r3 * 2.2) * uDpr;
  } else {
    float a = r * 6.2831853 + uTime * .02;
    p = uOrbit.xy + vec2(sin(a), cos(a)) * uOrbit.zw + (vec2(r2, r3) - .5) * 7.;
    vColor = vec4(.75, .78, 1., .1 + .22 * (cos(a) * .5 + .5) * r2);
    gl_PointSize = (1. + r3) * uDpr;
  }
  vColor.a *= uAlpha;
  gl_Position = clip(p);
}`, DOT)

  const textures = new Map()
  function texture(key, source) {
    if (!textures.has(key)) {
      const handle = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, handle)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      textures.set(key, { handle, aspect: source.width / source.height })
    }
    return textures.get(key)
  }

  // rastro do ponteiro: é ele que "mexe na areia"
  const trail = []
  const trailData = new Float32Array(96)
  let active = 0
  function touch(x, y, strength) {
    trail.unshift({ x, y, strength, born: performance.now() })
    trail.length = Math.min(trail.length, 24)
  }
  let last = null
  addEventListener("pointermove", (event) => {
    const speed = last ? Math.hypot(event.clientX - last.x, event.clientY - last.y) : 0
    if (last && speed < 12) return
    last = { x: event.clientX, y: event.clientY }
    touch(event.clientX, event.clientY, clamp(speed / 34, .3, 1.15))
  })

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 1.5)
    canvas.width = Math.round(innerWidth * dpr)
    canvas.height = Math.round(innerHeight * dpr)
  }
  addEventListener("resize", resize)
  resize()

  function common(p, now, grid, t) {
    p.use()
    gl.uniform2f(p.at("uRes"), innerWidth, innerHeight)
    gl.uniform2f(p.at("uGrid"), grid[0], grid[1])
    gl.uniform1f(p.at("uT"), t)
    gl.uniform1f(p.at("uTime"), now / 1000)
    gl.uniform4fv(p.at("uTrail"), trailData)
    gl.uniform1i(p.at("uCount"), active)
  }
  const bind = (p, name, unit, tex) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, tex.handle)
    gl.uniform1i(p.at(name), unit)
  }

  function begin(now) {
    // só os pontos vivos vão para o shader: parado não custa nada
    active = 0
    for (const point of trail) {
      const age = (now - point.born) / 1100
      if (age < 1) trailData.set([point.x, point.y, Math.max(0, age), point.strength], active++ * 4)
    }
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  }

  const gridFor = (rect) => {
    const cols = small() ? 210 : 340
    return [cols, Math.round((cols * rect[3]) / rect[2])]
  }

  function drawQuad(now, grid, t, tex, rect, phase, alpha) {
    common(quad, now, grid, t)
    bind(quad, "uTex", 0, tex)
    gl.uniform4fv(quad.at("uRect"), rect)
    gl.uniform1f(quad.at("uPhase"), phase)
    gl.uniform1f(quad.at("uAlpha"), alpha)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }

  function drawSand(now, { from, to, rectA, rectB, t, pile = false, hold = false }) {
    const grid = gridFor(rectB)
    if (!pile && t < 1) drawQuad(now, grid, t, from, rectA, 0, 1)
    if (!hold) drawQuad(now, grid, t, to, rectB, 1, 1)
    common(sand, now, grid, t)
    bind(sand, "uA", 0, from)
    bind(sand, "uB", 1, to)
    gl.uniform4fv(sand.at("uRectA"), rectA)
    gl.uniform4fv(sand.at("uRectB"), rectB)
    gl.uniform1f(sand.at("uDpr"), dpr)
    gl.uniform1f(sand.at("uPile"), pile ? 1 : 0)
    gl.uniform1f(sand.at("uHold"), hold ? 1 : 0)
    gl.drawArrays(gl.POINTS, 0, grid[0] * grid[1])
  }

  function drawPlanet(now, o) {
    const cols = o.open > 0 ? (small() ? 210 : 320) : 130
    const grid = [cols, Math.round(cols * .62)]
    common(planet, now, grid, 0)
    bind(planet, "uA", 0, o.raw)
    bind(planet, "uB", 1, o.flat)
    gl.uniform4fv(planet.at("uRect"), o.rect)
    gl.uniform2f(planet.at("uCenter"), o.x, o.y)
    gl.uniform3fv(planet.at("uAccent"), o.accent)
    gl.uniform1f(planet.at("uRadius"), o.radius)
    gl.uniform1f(planet.at("uSpin"), o.spin)
    gl.uniform1f(planet.at("uOpen"), o.open)
    gl.uniform1f(planet.at("uAlpha"), o.alpha)
    gl.uniform1f(planet.at("uTint"), o.tint)
    gl.uniform1f(planet.at("uDpr"), dpr)
    gl.drawArrays(gl.POINTS, 0, grid[0] * grid[1])
  }

  function drawDust(now, kind, count, orbit, alpha) {
    common(dust, now, [1, 1], 0)
    gl.uniform1f(dust.at("uKind"), kind)
    gl.uniform1f(dust.at("uDpr"), dpr)
    gl.uniform1f(dust.at("uAlpha"), alpha)
    gl.uniform4fv(dust.at("uOrbit"), orbit)
    gl.drawArrays(gl.POINTS, 0, count)
  }

  return { texture, touch, begin, drawSand, drawPlanet, drawDust }
})()

const fit = (aspect, x, y, w, h) => {
  const width = Math.min(w, h * aspect)
  const height = width / aspect
  return [x + (w - width) / 2, y + (h - height) / 2, width, height]
}

async function screenTexture(p, s) {
  return engine.texture(`${p}:${s}`, await compose(p, s))
}

// Direção A
const areia = (() => {
  const view = $(".view-a")
  let from, to, word, start = 0, duration = 1, pile = false, ready = false, wheelLock = 0

  const box = (tex) => small()
    ? fit(tex.aspect, 12, 66, innerWidth - 24, innerHeight * .5 - 80)
    : fit(tex.aspect, innerWidth * .34, 76, innerWidth * .63, innerHeight - 236)

  function go(next, ms = 1700) {
    from = to ?? next
    to = next
    start = performance.now()
    duration = ms
  }

  function paint() {
    document.body.style.setProperty("--accent", current().accent)
    fillCopy(view)
    fillShots(view, async (i) => go(await screenTexture(state.project, i), 1200))
    $$(".rail button", view).forEach((b, i) => b.setAttribute("aria-pressed", i === state.project))
  }

  async function show(p) {
    state.project = (p + PROJECTS.length) % PROJECTS.length
    state.shot = 0
    paint()
    const wanted = state.project
    const tex = await screenTexture(wanted, 0)
    if (wanted === state.project) go(tex)
  }

  function intro() {
    const canvas = document.createElement("canvas")
    canvas.width = 1280
    canvas.height = 520
    const g = canvas.getContext("2d")
    g.fillStyle = "#eadbbf"
    g.textAlign = "center"
    g.textBaseline = "middle"
    g.font = "600 236px Unbounded, 'Segoe UI Black', sans-serif"
    g.fillText("ZAMAI", 640, 260, 1240)
    return engine.texture("word", canvas)
  }

  // um gesto automático, só para mostrar que a tela é areia
  function demoSwipe() {
    let step = 0
    const timer = setInterval(() => {
      if (state.mode !== "a" || step > 34) return clearInterval(timer)
      const rect = box(to)
      engine.touch(rect[0] + rect[2] * (.15 + step / 48), rect[1] + rect[3] * (.55 + Math.sin(step / 5) * .18), .9)
      step++
    }, 24)
  }

  async function init() {
    $(".rail", view).replaceChildren(...PROJECTS.map((project, i) => {
      const button = document.createElement("button")
      button.textContent = `${String(i + 1).padStart(2, "0")}  ${project.name}`
      button.setAttribute("aria-label", project.name)
      button.onclick = () => show(i)
      return button
    }))
    await document.fonts.load("600 100px Unbounded").catch(() => {})
    word = intro()
    const first = await screenTexture(0, 0)
    paint()
    view.style.opacity = 0
    view.style.transition = "opacity 1s"
    pile = true
    go(word, 2100)
    ready = true
    setTimeout(() => {
      pile = false
      view.style.opacity = 1
      if (state.project === 0) go(first, 2100)
      setTimeout(demoSwipe, 2500)
    }, 2900)
  }

  addEventListener("wheel", (event) => {
    if (state.mode !== "a" || Math.abs(event.deltaY) < 18 || performance.now() < wheelLock) return
    wheelLock = performance.now() + 1100
    show(state.project + Math.sign(event.deltaY))
  }, { passive: true })

  return {
    init,
    enter() { if (ready) { pile = false; view.style.opacity = 1; to = undefined; show(state.project) } },
    next(step) { show(state.project + step) },
    frame(now) {
      if (!ready) return
      const t = clamp((now - start) / duration)
      const rectA = box(from)
      engine.begin(now)
      engine.drawSand(now, { from, to, rectA: pile ? box(to) : rectA, rectB: box(to), t, pile, hold: to === word })
    },
  }
})()
