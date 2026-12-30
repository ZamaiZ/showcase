const modes = { a: areia, b: montagem, c: orbita }

function setMode(mode) {
  if (!modes[mode] || mode === state.mode) return
  state.mode = mode
  state.shot = 0
  document.body.dataset.mode = mode
  history.replaceState(null, "", `#${mode}`)
  $$(".modes button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.to === mode))
  modes[mode].enter()
}

$$(".modes button").forEach((b) => (b.onclick = () => setMode(b.dataset.to)))
addEventListener("keydown", (event) => {
  if (["1", "2", "3"].includes(event.key)) setMode("abc"[event.key - 1])
  if (event.target.tagName === "INPUT") return // as setas são do controle deslizante
  if (["ArrowRight", "ArrowDown", "PageDown"].includes(event.key)) modes[state.mode].next(1)
  if (["ArrowLeft", "ArrowUp", "PageUp"].includes(event.key)) modes[state.mode].next(-1)
})

$$(".modes button")[0].setAttribute("aria-pressed", "true")
const counter = $(".count")
function loop(now) {
  counter.textContent = `${String(state.project + 1).padStart(2, "0")} / ${String(PROJECTS.length).padStart(2, "0")}`
  modes[state.mode].frame(now)
  requestAnimationFrame(loop)
}

areia.init().then(() => {
  const asked = location.hash.slice(1)
  if (asked) setMode(asked)
})
requestAnimationFrame(loop)
