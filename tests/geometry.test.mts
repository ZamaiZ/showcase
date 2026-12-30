import assert from "node:assert/strict"
import { test } from "node:test"
import { corners, flatFrame, isSmall, layerFrame, stageBox, type Box, type Frame } from "../lib/stage/geometry.ts"
import { chooseMode } from "../lib/stage/mode.ts"

const sizes = [
  [1440, 900],
  [1024, 768],
  [390, 844],
  [820, 1180],
  [980, 1758],
]
const fits = (box: Box, frame: Frame) =>
  corners(frame).every(
    ([x, y]) =>
      x >= box.x - 0.5 && x <= box.x + box.width + 0.5 && y >= box.y - 0.5 && y <= box.y + box.height + 0.5
  )

test("tela plana cabe no palco sem deformar", () => {
  for (const [w, h] of sizes) {
    const box = stageBox(w, h)
    const frame = flatFrame(1.57, box)
    assert.ok(fits(box, frame), `${w}x${h}`)
    assert.ok(Math.abs(frame.axisX[0] / frame.axisY[1] - 1.57) < 0.001)
  }
})

test("quatro camadas cabem e descem em passos iguais", () => {
  for (const [w, h] of sizes) {
    const box = stageBox(w, h)
    const frames = ([0, 1, 2, 3] as const).map((i) => layerFrame(1.57, box, i, isSmall(w, h)))
    for (const frame of frames) assert.ok(fits(box, frame), `${w}x${h}`)
    const steps = [1, 2, 3].map((i) => frames[i].origin[1] - frames[i - 1].origin[1])
    assert.ok(steps.every((step) => step > 0 && Math.abs(step - steps[0]) < 0.001))
  }
})

test("modo estático em janela baixa, movimento reduzido ou sem WebGL2", () => {
  const base = { reducedMotion: false, webgl2: true, height: 900 }
  assert.equal(chooseMode(base), "sand")
  assert.equal(chooseMode({ ...base, height: 390 }), "static")
  assert.equal(chooseMode({ ...base, reducedMotion: true }), "static")
  assert.equal(chooseMode({ ...base, webgl2: false }), "static")
})

test("o palco segue o corte de 820 px da janela, não a largura do canvas", () => {
  // janela de 830 px com barra de rolagem: o CSS está no leiaute de computador
  assert.equal(stageBox(813, 700, false).x, 813 * 0.34)
  assert.equal(stageBox(813, 700).x, 12)
})

test("janela em pé usa o palco de celular, mesmo larga", () => {
  assert.equal(isSmall(980, 1758), true)
  assert.equal(isSmall(1440, 900), false)
  assert.equal(stageBox(980, 1758).x, 12)
})
