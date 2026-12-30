import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { projects } from "../lib/portfolio-data.ts"
import { getPortfolioStructuredData } from "../lib/structured-data.ts"

test("JSON-LD lista 17 projetos e nenhum repositório nulo", () => {
  const json = JSON.stringify(getPortfolioStructuredData())
  assert.match(json, /"numberOfItems":17/)
  assert.doesNotMatch(json, /"codeRepository":null/)
})

test("llms.txt cita os nove projetos", () => {
  const text = readFileSync("public/llms.txt", "utf8")
  for (const project of projects) assert.ok(text.includes(project.name), project.name)
})
