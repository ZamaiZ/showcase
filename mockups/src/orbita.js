// Direção C: cada projeto é um mundo feito dos pixels da própria tela
const orbita = (() => {
  const view = $(".view-c")
  const gl = $("#gl")
  const STEP = (Math.PI * 2) / PROJECTS.length
  const worlds = []
  let turn = 0, target = 0, drag = null, open = 0, wanted = 0, last = 0
  let from, to, start = 0

  const hex = (color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255)

  const box = (tex) => small()
    ? fit(tex.aspect, 10, 120, innerWidth - 20, innerHeight * .5 - 60)
    : fit(tex.aspect, innerWidth * .2, 100, innerWidth * .66, innerHeight - 290)

  const orbit = () => [
    innerWidth / 2,
    innerHeight * (small() ? .36 : .39),
    Math.min(innerWidth * .39, 780),
    innerHeight * (small() ? .15 : .175),
  ]

  function position(i) {
    const [cx, cy, rx, ry] = orbit()
    const angle = i * STEP + turn
    const depth = Math.cos(angle)
    const spread = 1 + open * .7
    return {
      x: cx + Math.sin(angle) * rx * spread,
      y: cy + depth * ry * spread,
      depth,
      radius: Math.min(innerWidth, innerHeight) * (small() ? .085 : .07) * (1 + Math.pow((depth + 1) / 2, 3) * .9 + (depth + 1) * .12),
    }
  }

  function load() {
    PROJECTS.forEach(async (project, i) => {
      const image = await loadImage(project.shots[0].src)
      worlds[i] = { raw: engine.texture(`raw:${i}`, image), flat: await screenTexture(i, 0) }
    })
  }

  function paint() {
    document.body.style.setProperty("--accent", current().accent)
    fillCopy(view)
    fillShots(view, async (i) => {
      const next = await screenTexture(state.project, i)
      from = to
      to = next
      start = performance.now()
    })
  }

  function select(i) {
    const index = (i + PROJECTS.length) % PROJECTS.length
    if (index === state.project) return
    state.project = index
    state.shot = 0
    paint()
  }

  // gira pelo caminho mais curto até o mundo i ficar na frente
  function bring(i) {
    const goal = -i * STEP
    target = goal + Math.round((target - goal) / (Math.PI * 2)) * Math.PI * 2
  }

  function enter() {
    if (!worlds[state.project]) return
    bring(state.project)
    from = to = worlds[state.project].flat
    wanted = 1
    view.classList.add("open")
  }

  function leave() {
    wanted = 0
    state.shot = 0
    view.classList.remove("open")
    paint()
  }

  gl.addEventListener("pointerdown", (event) => {
    if (state.mode !== "c" || wanted) return
    drag = { x: event.clientX, start: target, moved: 0 }
    gl.setPointerCapture(event.pointerId)
  })
  gl.addEventListener("pointermove", (event) => {
    if (!drag) return
    drag.moved = Math.max(drag.moved, Math.abs(event.clientX - drag.x))
    target = drag.start + (event.clientX - drag.x) / (innerWidth * .2)
  })
  gl.addEventListener("pointerup", (event) => {
    if (!drag) return
    if (drag.moved < 8) {
      const hit = PROJECTS.map((_, i) => ({ i, ...position(i) }))
        .filter((p) => Math.hypot(p.x - event.clientX, p.y - event.clientY) < p.radius * 1.15)
        .sort((a, b) => b.depth - a.depth)[0]
      if (hit) { select(hit.i); enter() }
    } else {
      target = Math.round(target / STEP) * STEP
    }
    drag = null
  })

  let wheelLock = 0
  addEventListener("wheel", (event) => {
    if (state.mode !== "c" || wanted || Math.abs(event.deltaY) < 18 || performance.now() < wheelLock) return
    wheelLock = performance.now() + 380
    target -= Math.sign(event.deltaY) * STEP
  }, { passive: true })
  addEventListener("keydown", (event) => {
    if (state.mode !== "c") return
    if (event.key === "Escape") leave()
    if (event.key === "Enter" && !wanted && event.target === document.body) enter()
  })

  $(".enter", view).onclick = enter
  $(".back", view).onclick = leave

  return {
    enter() {
      load()
      open = wanted = 0
      view.classList.remove("open")
      bring(state.project)
      turn = target - 1.6
      state.shot = 0
      paint()
    },
    next(step) {
      if (wanted) {
        select(state.project + step)
        bring(state.project)
        const next = worlds[state.project]?.flat
        if (next) { from = to; to = next; start = performance.now() }
      } else {
        target -= step * STEP
      }
    },
    frame(now) {
      const dt = Math.min(50, now - (last || now))
      last = now
      turn += (target - turn) * (1 - Math.exp(-dt / 190))
      open = clamp(open + (wanted ? dt : -dt) / 1900)
      // quem está na frente vira o selecionado
      if (!wanted && open === 0) select(Math.round(-turn / STEP))

      engine.begin(now)
      engine.drawDust(now, 0, small() ? 220 : 520, [0, 0, 0, 0], 1)
      engine.drawDust(now, 1, 2600, orbit(), 1 - open)

      const order = PROJECTS.map((project, i) => ({ project, i, ...position(i) })).sort((a, b) => a.depth - b.depth)
      for (const item of order) {
        const world = worlds[item.i]
        if (!world) continue
        const chosen = item.i === state.project && open > 0
        if (chosen) continue
        engine.drawPlanet(now, {
          ...world, rect: [0, 0, 1, 1], x: item.x, y: item.y, radius: item.radius,
          spin: now / 5200 + item.i, open: 0, tint: .72 - .5 * Math.pow(Math.max(0, item.depth), 6), alpha: (1 - open) * (.5 + .5 * (item.depth + 1) / 2), accent: hex(item.project.accent),
        })
      }

      const world = worlds[state.project]
      if (!world || open === 0) return
      if (open < 1) {
        const item = position(state.project)
        const rect = box(world.flat)
        const near = Math.min(open * 2.2, 1)
        const k = near * near * (3 - 2 * near)
        engine.drawPlanet(now, {
          ...world, rect,
          x: item.x + (rect[0] + rect[2] / 2 - item.x) * k,
          y: item.y + (rect[1] + rect[3] / 2 - item.y) * k,
          radius: item.radius + (rect[3] * .42 - item.radius) * k,
          spin: now / 5200 + state.project + k * 2.4,
          open: clamp((open - .34) / .66),
          tint: .22,
          alpha: 1,
          accent: hex(current().accent),
        })
      } else {
        engine.drawSand(now, { from, to, rectA: box(from), rectB: box(to), t: from === to ? 1 : clamp((now - start) / 1100) })
      }
    },
  }
})()
