import assert from "node:assert/strict"
import { test } from "node:test"
import { shouldPlayIntro } from "../lib/stage/intro.ts"

test("abertura só na primeira visita, em areia e sem âncora", () => {
  const base = { mode: "sand" as const, hash: "", seen: false }
  assert.equal(shouldPlayIntro(base), true)
  assert.equal(shouldPlayIntro({ ...base, hash: "#suite" }), false)
  assert.equal(shouldPlayIntro({ ...base, seen: true }), false)
  assert.equal(shouldPlayIntro({ ...base, mode: "static" }), false)
})
