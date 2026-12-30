const $ = (selector, root = document) => root.querySelector(selector)
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)]
const state = { project: 0, shot: 0, mode: "a" }
const small = () => innerWidth <= 820
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const current = () => PROJECTS[state.project]

const images = new Map()
function loadImage(src) {
  if (!images.has(src)) {
    const image = new Image()
    images.set(src, new Promise((done) => { image.onload = () => done(image); image.src = src }))
  }
  return images.get(src)
}

// Tela + celular numa única composição, com fundo transparente
const composed = new Map()
function compose(p, s) {
  const key = `${p}:${s}`
  if (!composed.has(key)) {
    const project = PROJECTS[p]
    composed.set(key, (async () => {
      const screen = await loadImage(project.shots[s].src)
      const phone = project.phone ? await loadImage(project.phone) : null
      const width = 1280
      const height = Math.round((width * screen.height) / screen.width)
      const canvas = document.createElement("canvas")
      canvas.width = width + (phone ? 90 : 0)
      canvas.height = height + (phone ? 70 : 0)
      const g = canvas.getContext("2d")
      const rounded = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r) }
      g.save(); rounded(0, 0, width, height, 22); g.clip(); g.drawImage(screen, 0, 0, width, height); g.restore()
      if (phone) {
        const w = 250
        const h = Math.min(Math.round((w * phone.height) / phone.width), canvas.height - 40)
        const x = canvas.width - w - 9
        const y = canvas.height - h - 9
        g.fillStyle = "#0d0d10"
        rounded(x - 9, y - 9, w + 18, h + 18, 44); g.fill()
        g.save(); rounded(x, y, w, h, 36); g.clip(); g.drawImage(phone, x, y, w, h); g.restore()
      }
      return canvas
    })())
  }
  return composed.get(key)
}

function fillCopy(root) {
  const project = current()
  $(".kind", root).textContent = project.kind
  $(".title", root).textContent = project.name
  $(".line", root).textContent = project.line
  const stack = $(".stack", root)
  if (stack) stack.textContent = project.stack.join("  ·  ")
  const live = $(".live", root)
  if (live) { live.hidden = !project.live; if (project.live) live.href = project.live }
}

function fillShots(root, pick) {
  const box = $(".shots", root)
  box.replaceChildren(...current().shots.map((shot, i) => {
    const button = document.createElement("button")
    button.textContent = shot.label
    button.setAttribute("aria-pressed", i === state.shot)
    button.onclick = () => {
      state.shot = i
      $$("button", box).forEach((b, k) => b.setAttribute("aria-pressed", k === i))
      pick(i)
    }
    return button
  }))
}
