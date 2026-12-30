import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { PROJETOS } from "../lib/pelicula/textos.ts"
import { getPortfolioStructuredData } from "../lib/structured-data.ts"

test("JSON-LD traz uma pessoa e nove projetos nos dois idiomas, sem e-mail", () => {
  for (const lingua of [0, 1] as const) {
    const json = JSON.stringify(getPortfolioStructuredData(lingua))
    assert.match(json, /"@type":"Person"/)
    assert.match(json, /"numberOfItems":9/)
    assert.doesNotMatch(json, /[\w.]+@[\w-]+\.\w+/)
  }
})

test("llms.txt cita os nove projetos e as duas páginas", () => {
  const text = readFileSync("public/llms.txt", "utf8")
  for (const projeto of PROJETOS) assert.ok(text.includes(projeto.nome), projeto.nome)
  assert.ok(text.includes("vercel.app/en"))
  assert.doesNotMatch(text, /[\w.]+@[\w-]+\.\w+/)
})
