// Direção escolhida: Areia como base, com "ver por dentro" (desmontagem em camadas).
// Tudo é a mesma areia: a tela vira grãos e os grãos se assentam em camadas.
const engine = (() => {
  const canvas = $("#gl")
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false })
  let dpr = 1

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

  const sand = program(`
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
}`, `out vec4 o; in vec4 vColor;
void main() { if (vColor.a < .01) discard; o = vec4(vColor.rgb * vColor.a, vColor.a); }`)

  const quad = program(`
uniform vec2 uOrigin;
uniform vec4 uFrame;
out vec2 vUv;
void main() {
  vUv = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  gl_Position = clip(at(uOrigin, uFrame, vUv));
}`, `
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
}`)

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

  function piece(now, grid, t, tex, frame, phase, shade, lift = 0) {
    common(quad, now, grid, t)
    bind(quad, "uTex", 0, tex)
    gl.uniform2f(quad.at("uOrigin"), frame.o[0], frame.o[1] + lift)
    gl.uniform4fv(quad.at("uFrame"), frame.v)
    gl.uniform1f(quad.at("uPhase"), phase)
    gl.uniform1f(quad.at("uShade"), shade)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }

  // uma cena é uma lista de peças; a primeira fica por cima
  function draw(now, { from, to, t, pile, hold }) {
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

    const count = Math.max(from.length, to.length)
    const cols = count > 1 ? (small() ? 150 : 230) : small() ? 210 : 340
    for (let i = count - 1; i >= 0; i--) {
      const a = from[Math.min(i, from.length - 1)]
      const b = to[Math.min(i, to.length - 1)]
      const fa = a.place(), fb = b.place()
      const grid = [cols, Math.round((cols * Math.hypot(fb.v[2], fb.v[3])) / Math.hypot(fb.v[0], fb.v[1]))]
      if (!pile && t < 1) piece(now, grid, t, a.tex, fa, 0, 1)
      if (!hold) {
        if (b.solid && t >= 1) piece(now, grid, t, b.tex, fb, 1, .3, small() ? 6 : 11)
        piece(now, grid, t, b.tex, fb, 1, 1)
      }
      if (t >= 1 && !active && !hold && !pile) continue
      common(sand, now, grid, t)
      bind(sand, "uA", 0, a.tex)
      bind(sand, "uB", 1, b.tex)
      gl.uniform2fv(sand.at("uOriginA"), pile ? fb.o : fa.o)
      gl.uniform4fv(sand.at("uFrameA"), pile ? fb.v : fa.v)
      gl.uniform2fv(sand.at("uOriginB"), fb.o)
      gl.uniform4fv(sand.at("uFrameB"), fb.v)
      gl.uniform1f(sand.at("uDpr"), dpr)
      gl.uniform1f(sand.at("uPile"), pile ? 1 : 0)
      gl.uniform1f(sand.at("uHold"), hold ? 1 : 0)
      gl.drawArrays(gl.POINTS, 0, grid[0] * grid[1])
    }
  }

  return { texture, touch, draw }
})()

// palco: a área onde a areia se assenta
const stage = () => small()
  ? [12, 66, innerWidth - 24, innerHeight * .5 - 80]
  : [innerWidth * .34, 76, innerWidth * .63, innerHeight - 236]

const flat = (aspect) => {
  const [x, y, w, h] = stage()
  const width = Math.min(w, h * aspect)
  const height = width / aspect
  return { o: [x + (w - width) / 2, y + (h - height) / 2], v: [width, 0, 0, height] }
}

// camada i (0 = topo) numa pilha isométrica
function layered(aspect, i) {
  const [x, y, w, h] = stage()
  const wide = .9135 + .4067 / aspect
  const tall = .2236 + .5025 / aspect
  const size = Math.min((small() ? w : w * .68) / wide, h / (tall + 3 * .21))
  const gap = size * .21
  const v = [.9135 * size, .2236 * size, (-.4067 * size) / aspect, (.5025 * size) / aspect]
  const left = small() ? x + (w - size * wide) / 2 : x
  const top = y + (h - (size * tall + 3 * gap)) / 2
  return { o: [left - v[2], top + i * gap], v }
}

const layersOf = (project) => [...project.layers, ["Entrega", project.stack]]

async function screenTexture(p, s) {
  return engine.texture(`${p}:${s}`, await compose(p, s))
}

function layerTexture(p, i, aspect) {
  const project = PROJECTS[p]
  const [name, items] = layersOf(project)[i]
  const canvas = document.createElement("canvas")
  canvas.width = 1280
  canvas.height = Math.round(1280 / aspect)
  const { width: w, height: h } = canvas
  const g = canvas.getContext("2d")
  g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 26)
  g.fillStyle = "rgba(27, 22, 18, .95)"; g.fill()
  g.strokeStyle = project.accent; g.lineWidth = 7; g.stroke()
  g.fillStyle = "rgba(234, 219, 191, .16)"
  for (let x = 48; x < w - 20; x += 40) for (let y = 48; y < h - 20; y += 40) g.fillRect(x, y, 4, 4)
  g.fillStyle = project.accent
  g.font = "500 56px 'JetBrains Mono', Consolas, monospace"
  g.fillText(`0${i + 1}  ${name.toUpperCase()}`, 56, h * .61)
  const space = 24
  const block = (w - 112 - space * (items.length - 1)) / items.length
  items.forEach((item, k) => {
    const x = 56 + k * (block + space)
    g.beginPath(); g.roundRect(x, h * .66, block, h * .27, 14)
    g.fillStyle = i === 1 ? project.accent : "#3a3029"; g.fill()
    g.strokeStyle = "rgba(234, 219, 191, .5)"; g.lineWidth = 3; g.stroke()
    g.fillStyle = i === 1 ? "#16110d" : "#f1e9dd"
    g.font = "600 52px 'Inter Tight', 'Segoe UI', sans-serif"
    g.textAlign = "center"; g.textBaseline = "middle"
    g.fillText(item, x + block / 2, h * .795, block - 28)
    g.textAlign = "left"; g.textBaseline = "alphabetic"
  })
  return engine.texture(`layer:${p}:${i}`, canvas)
}

const areia = (() => {
  const view = $(".view-a")
  const peek = $(".peek", view)
  let from, to, word, start = 0, duration = 1, pile = false, ready = false
  let inside = false, ticket = 0, wheelLock = 0

  async function scene(p, s) {
    const deep = inside
    const tex = await screenTexture(p, s)
    if (!deep) return [{ tex, place: () => flat(tex.aspect) }]
    return [tex, ...[1, 2, 3].map((i) => layerTexture(p, i, tex.aspect))]
      .map((layer, i) => ({ tex: layer, solid: true, place: () => layered(tex.aspect, i) }))
  }

  function go(next, ms) {
    from = to ?? next
    to = next
    start = performance.now()
    duration = ms
  }

  async function change(ms = 1700) {
    const mine = ++ticket
    const next = await scene(state.project, state.shot)
    if (mine !== ticket) return
    go(next, ms)
    callouts()
  }

  // legendas presas ao canto direito de cada camada
  function callouts() {
    if (!inside) return
    const aspect = to[0].tex.aspect
    $$(".callouts li", view).forEach((li, i) => {
      const frame = layered(aspect, i)
      li.style.left = `${frame.o[0] + frame.v[0]}px`
      li.style.top = `${frame.o[1] + frame.v[1]}px`
    })
  }

  function legend(items) {
    return items.map(([name, parts], i) => {
      const li = document.createElement("li")
      li.append(Object.assign(document.createElement("strong"), { textContent: `0${i + 1} ${name} ` }), parts.join(" · "))
      return li
    })
  }

  function paint() {
    const project = current()
    document.body.style.setProperty("--accent", project.accent)
    fillCopy(view)
    fillShots(view, () => change(1200))
    $$(".rail button", view).forEach((b, i) => b.setAttribute("aria-pressed", i === state.project))
    $(".callouts", view).replaceChildren(...legend(layersOf(project)))
    $(".layers", view).replaceChildren(...legend(layersOf(project)))
    view.classList.toggle("inside", inside)
    peek.textContent = inside ? "Voltar à tela" : "Ver por dentro"
    peek.setAttribute("aria-pressed", inside)
    $(".hint", view).textContent = inside
      ? "As camadas também são areia: passe o mouse. Esc volta à tela."
      : "Passe o mouse sobre a tela: ela é feita de areia. Role para o próximo projeto."
  }

  function show(p) {
    state.project = (p + PROJECTS.length) % PROJECTS.length
    state.shot = 0
    paint()
    change()
  }

  function dissect(open) {
    if (open === inside || !ready) return
    inside = open
    paint()
    change(1800)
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
      if (step > 34) return clearInterval(timer)
      const frame = to[0].place()
      engine.touch(frame.o[0] + frame.v[0] * (.15 + step / 48), frame.o[1] + frame.v[3] * (.55 + Math.sin(step / 5) * .18), .9)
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
    await Promise.all(["600 100px Unbounded", "500 56px 'JetBrains Mono'", "600 52px 'Inter Tight'"]
      .map((font) => document.fonts.load(font).catch(() => {})))
    word = intro()
    const first = await screenTexture(0, 0)
    paint()
    view.style.opacity = 0
    view.style.transition = "opacity 1s"
    pile = true
    go([{ tex: word, place: () => flat(word.aspect) }], 2100)
    setTimeout(() => {
      pile = false
      ready = true
      view.style.opacity = 1
      go([{ tex: first, place: () => flat(first.aspect) }], 2100)
      setTimeout(demoSwipe, 2500)
    }, 2900)
  }

  peek.onclick = () => dissect(!inside)
  addEventListener("keydown", (event) => {
    if (!ready) return
    if (event.key === "Escape") dissect(false)
    if (["ArrowRight", "ArrowDown", "PageDown"].includes(event.key)) show(state.project + 1)
    if (["ArrowLeft", "ArrowUp", "PageUp"].includes(event.key)) show(state.project - 1)
  })
  addEventListener("wheel", (event) => {
    if (!ready || Math.abs(event.deltaY) < 18 || performance.now() < wheelLock) return
    wheelLock = performance.now() + 1100
    show(state.project + Math.sign(event.deltaY))
  }, { passive: true })
  let swipe = null
  $("#gl").addEventListener("pointerdown", (event) => (swipe = { x: event.clientX, y: event.clientY }))
  $("#gl").addEventListener("pointerup", (event) => {
    if (!swipe || !ready) return
    const dx = event.clientX - swipe.x
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(event.clientY - swipe.y) * 1.4) show(state.project - Math.sign(dx))
    swipe = null
  })
  addEventListener("resize", () => ready && callouts())

  return {
    init,
    frame(now) {
      if (!to) return
      engine.draw(now, { from, to, t: clamp((now - start) / duration), pile, hold: to[0].tex === word })
    },
  }
})()

const counter = $(".count")
function loop(now) {
  counter.textContent = `${String(state.project + 1).padStart(2, "0")} / ${String(PROJECTS.length).padStart(2, "0")}`
  areia.frame(now)
  requestAnimationFrame(loop)
}
areia.init()
requestAnimationFrame(loop)
