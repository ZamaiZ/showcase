import assert from "node:assert/strict"
import { existsSync, readFileSync, statSync } from "node:fs"
import { test } from "node:test"
import { cases } from "../scripts/cases-manifest.mjs"

const sizes: Record<string, { src: string; width: number; height: number }> = JSON.parse(
  readFileSync("lib/case-images.json", "utf8")
)

test("todo item do manifesto virou WebP dentro do limite", () => {
  for (const [id, , max] of cases) {
    const image = sizes[id]
    assert.ok(image, id)
    assert.equal(image.src, `/cases/web/${id}.webp`)
    assert.ok(image.width <= max, id)
    assert.ok(existsSync(`public${image.src}`), id)
  }
})

test("Tavvi usa só telas do Nori ou do Tavvi original", () => {
  for (const [id, source] of cases.filter(([id]) => id.startsWith("tavvi/")))
    assert.match(source, /^(captures\/tavvi\/(2|5)\d-|public\/cases\/Tavvi Original - )/, id)
})

test("as imagens somam menos de 3 MB", () => {
  const total = cases.reduce((sum, [id]) => sum + statSync(`public/cases/web/${id}.webp`).size, 0)
  assert.ok(total < 3 * 1024 * 1024, `${total}`)
})
