import assert from "node:assert/strict"
import path from "node:path"
import { test } from "node:test"
import { outputDir, showcaseDir } from "../scripts/capture/lib.mjs"

test("capturas novas são gravadas em captures/", async () => {
  assert.equal(await outputDir("wedding"), path.join(showcaseDir, "captures", "wedding"))
})
