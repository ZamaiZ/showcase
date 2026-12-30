import assert from "node:assert/strict"
import { test } from "node:test"
import { layersOf, projects, type ProjectId } from "../lib/portfolio-data.ts"

const project = (id: ProjectId) => projects.find((item) => item.id === id)!

test("nove projetos na ordem", () =>
  assert.deepEqual(
    projects.map((item) => item.id),
    ["tavvi", "quarto", "ozma", "casamento", "wishlist", "robo", "suite", "ehfi", "petshop"]
  ))

test("quatro camadas com dois a quatro blocos", () => {
  for (const item of projects) {
    assert.equal(layersOf(item).length, 4, item.id)
    for (const layer of layersOf(item))
      assert.ok(layer.items.length >= 2 && layer.items.length <= 4, `${item.id}/${layer.name}`)
  }
})

test("toda imagem tem origem e texto alternativo", () => {
  for (const item of projects)
    for (const image of item.gallery) {
      assert.match(image.src, /^\/cases\/web\/.+\.webp$/, item.id)
      assert.ok(image.alt.length > 0, image.src)
    }
})

test("telas antigas continuam no visor", () =>
  assert.deepEqual(
    (["suite", "ehfi", "petshop"] as const).map((id) => project(id).gallery.length),
    [6, 3, 3]
  ))

test("Tavvi original é a última opção e troca o repositório", () => {
  const last = project("tavvi").shots.at(-1)!
  assert.equal(last.label, "Versão original")
  assert.equal(last.repository, "https://github.com/ZamaiZ/tavvi-legacy")
})
