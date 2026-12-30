// Direção B: a tela é montada com blocos, e desmonta em camadas
const montagem = (() => {
  const view = $(".view-b")
  const stage = $(".stage", view)
  const rig = $(".rig", view)
  const slider = $(".explode input", view)
  const COLS = 8, ROWS = 5, DEPTH = 16
  let tiles = [], slabs = [], phone = null, explode = 0, size = { w: 0, h: 0 }
  const turn = { x: 14, y: -20, hx: 0, hy: 0 }

  const el = (tag, className, style = "") => {
    const node = document.createElement(tag)
    node.className = className
    node.style.cssText = style
    return node
  }

  function block(w, h, image, bgSize, bgPos) {
    const node = el("div", "tile", `width:${w}px;height:${h}px`)
    const front = el("i", "front", `background-image:url(${image});background-size:${bgSize};background-position:${bgPos};transform:translateZ(${DEPTH / 2}px)`)
    const right = el("i", "side", `left:${w - DEPTH / 2}px;width:${DEPTH}px;height:${h}px;transform:rotateY(90deg)`)
    const left = el("i", "side", `left:${-DEPTH / 2}px;width:${DEPTH}px;height:${h}px;transform:rotateY(90deg)`)
    const bottom = el("i", "side", `top:${h - DEPTH / 2}px;height:${DEPTH}px;width:${w}px;transform:rotateX(90deg)`)
    bottom.style.opacity = .82
    node.append(right, left, bottom, front)
    return node
  }

  const scatter = () => `translate3d(${(Math.random() - .5) * 1700}px, ${(Math.random() - .5) * 1100}px, ${(Math.random() - .3) * 900}px) rotateX(${(Math.random() - .5) * 340}deg) rotateY(${(Math.random() - .5) * 340}deg)`

  function home(tile) {
    const k = clamp(size.w / 720, .5, 1.2)
    const spread = 1 + explode * .1
    tile.node.style.transform = `translate3d(${tile.x * spread}px, ${tile.y * spread}px, ${explode * k * 340}px)`
    tile.node.style.opacity = 1
  }

  function place() {
    const k = clamp(size.w / 720, .5, 1.2) // distância entre camadas acompanha o tamanho da peça
    tiles.forEach(home)
    slabs.forEach((slab, i) => {
      slab.node.style.transform = `translate3d(${-size.w / 2}px, ${-size.h / 2}px, ${explode * k * [90, -130, -330][i] - 30}px)`
      slab.node.style.opacity = clamp(explode * 3)
    })
    if (phone) {
      phone.node.style.transform = `translate3d(${size.w / 2 - phone.w * (.62 - explode * .55)}px, ${size.h / 2 - phone.h * .8}px, ${50 + explode * k * 300}px)`
      phone.node.style.opacity = 1
    }
    $(".legend", view).style.opacity = .35 + explode * .65
    orient()
  }

  function orient() {
    // de frente quando montado; isométrico quando desmontado
    const x = turn.x + turn.hx + explode * (58 - turn.x)
    const y = (turn.y + turn.hy) * (1 - explode)
    const z = explode * (-34 + (turn.y + 20) * .6)
    rig.style.transform = `translateY(${-explode * innerHeight * (small() ? .01 : .085)}px) scale(${1 - explode * (small() ? .2 : .43)}) rotateX(${x}deg) rotateY(${y}deg) rotateZ(${z}deg)`
  }

  function measure(aspect) {
    const w = small() ? innerWidth * .86 : Math.min(innerWidth * .54, (innerHeight - 310) * aspect, 960)
    return { w, h: w / aspect }
  }

  async function build() {
    const project = current()
    const src = project.shots[state.shot].src
    const image = await loadImage(src)
    if (project !== current()) return
    const old = [...rig.children]
    old.forEach((node, i) => {
      node.style.transitionDelay = `${(i % 9) * 14}ms`
      node.style.transform = scatter()
      node.style.opacity = 0
    })
    setTimeout(() => old.forEach((node) => node.remove()), 900)

    size = measure(image.width / image.height)
    const w = size.w / COLS, h = size.h / ROWS
    tiles = []
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const node = block(w + .6, h + .6, src, `${size.w}px ${size.h}px`, `${-c * w}px ${-r * h}px`)
        tiles.push({ node, c, r, x: c * w - size.w / 2, y: r * h - size.h / 2 })
      }
    }
    const layers = [project.layers[1], project.layers[2], ["Entrega", project.stack]]
    slabs = layers.map(([name, items], layer) => {
      const node = el("div", "slab", `width:${size.w}px;height:${size.h}px`)
      node.append(Object.assign(document.createElement("em"), { textContent: `0${layer + 2} ${name}` }), ...items.map((item) => Object.assign(document.createElement("b"), { textContent: item })))
      return { node }
    })
    phone = null
    if (project.phone) {
      const pic = await loadImage(project.phone)
      if (project !== current()) return
      const pw = size.w * .17
      const ph = Math.min((pw * pic.height) / pic.width, size.h * 1.05)
      const node = block(pw, ph, project.phone, "cover", "center")
      node.querySelector(".front").style.border = "4px solid #14130f"
      phone = { node, w: pw, h: ph }
    }
    const fresh = [...slabs.map((s) => s.node).reverse(), ...tiles.map((t) => t.node), ...(phone ? [phone.node] : [])]
    fresh.forEach((node) => { node.style.transform = scatter(); node.style.opacity = 0 })
    rig.append(...fresh)
    rig.getBoundingClientRect()
    tiles.forEach((tile) => { tile.node.style.transitionDelay = `${220 + (tile.c + tile.r) * 45 + Math.random() * 90}ms` })
    if (phone) phone.node.style.transitionDelay = "900ms"
    place()
    setTimeout(() => fresh.forEach((node) => (node.style.transitionDelay = "0ms")), 1900)
  }

  // troca de tela: os blocos giram no lugar, como um painel de aeroporto
  function flip(i) {
    const src = current().shots[i].src
    tiles.forEach((tile) => {
      setTimeout(() => {
        const base = tile.node.style.transform
        tile.node.style.transition = "transform .24s ease-in"
        tile.node.style.transform = `${base} rotateY(90deg)`
        setTimeout(() => {
          tile.node.querySelector(".front").style.backgroundImage = `url(${src})`
          tile.node.style.transition = ""
          tile.node.style.transform = base
        }, 250)
      }, (tile.c + tile.r) * 55)
    })
  }

  function paint() {
    const project = current()
    document.body.style.setProperty("--accent", project.accent)
    fillCopy(view)
    fillShots(view, flip)
    $$(".tray button", view).forEach((b, i) => b.setAttribute("aria-pressed", i === state.project))
    $(".legend", view).replaceChildren(...[...project.layers, ["Entrega", project.stack]].map(([name, items], i) => {
      const li = document.createElement("li")
      li.append(Object.assign(document.createElement("strong"), { textContent: `0${i + 1} ${name}` }), items.join(" · "))
      return li
    }))
  }

  function show(p) {
    state.project = (p + PROJECTS.length) % PROJECTS.length
    state.shot = 0
    paint()
    build()
  }

  $(".tray", view).replaceChildren(...PROJECTS.map((project, i) => {
    const button = document.createElement("button")
    button.textContent = String(i + 1).padStart(2, "0")
    button.title = project.name
    button.setAttribute("aria-label", project.name)
    button.onclick = () => show(i)
    return button
  }))

  slider.oninput = () => { explode = slider.value / 100; place() }

  let drag = null
  stage.addEventListener("pointerdown", (event) => { drag = { x: event.clientX, y: event.clientY, tx: turn.x, ty: turn.y }; stage.setPointerCapture(event.pointerId) })
  stage.addEventListener("pointerup", () => (drag = null))
  stage.addEventListener("pointermove", (event) => {
    if (drag) {
      turn.y = clamp(drag.ty + (event.clientX - drag.x) * .18, -55, 45)
      turn.x = clamp(drag.tx - (event.clientY - drag.y) * .15, -10, 40)
    } else {
      turn.hy = (event.clientX / innerWidth - .5) * 7
      turn.hx = (.5 - event.clientY / innerHeight) * 5
    }
    orient()
  })
  addEventListener("resize", () => state.mode === "b" && build())

  return {
    enter() { rig.replaceChildren(); paint(); build() },
    next(step) { show(state.project + step) },
    frame() {},
  }
})()
