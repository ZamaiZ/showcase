// Peças comuns aos roteiros de captura (um roteiro por app, na mesma pasta).
import { execFileSync, spawn } from "node:child_process"
import { randomBytes } from "node:crypto"
import { mkdir, readFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

export const showcaseDir = fileURLToPath(new URL("../..", import.meta.url))
export const projectDir = (name) => path.resolve(showcaseDir, "..", name)

export const viewports = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  mobile: {
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  },
}

export async function readEnv(file) {
  const env = {}
  for (const line of (await readFile(file, "utf8")).split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)
    if (match) env[match[1]] = match[2].replace(/^(["'])(.*)\1$/, "$2")
  }
  return env
}

/** Trava de segurança: o roteiro cria contas e dados, então só roda contra Supabase local. */
export function assertLocal(url, name) {
  const host = url ? new URL(url).hostname : ""
  if (host !== "127.0.0.1" && host !== "localhost") {
    throw new Error(`${name} não aponta para o ambiente local (host: ${host || "vazio"}). Abortado.`)
  }
}

async function isUp(url) {
  try {
    await fetch(url, { signal: AbortSignal.timeout(1000) })
    return true
  } catch {
    return false
  }
}

/** Sobe o Vite do app numa porta própria e devolve a função que o encerra. */
export async function startVite(dir, port) {
  const url = `http://127.0.0.1:${port}`
  if (await isUp(url)) throw new Error(`A porta ${port} já está em uso. Abortado.`)

  const vite = path.join(dir, "node_modules", "vite", "bin", "vite.js")
  const child = spawn(process.execPath, [vite, "--host", "127.0.0.1", "--port", String(port), "--strictPort"], {
    cwd: dir,
    stdio: "ignore",
  })
  const stop = () => child.kill()

  for (let attempt = 0; attempt < 60; attempt++) {
    if (await isUp(url)) return { url, stop }
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  stop()
  throw new Error(`O servidor de ${dir} não respondeu em 30 s.`)
}

/** psql dentro do contêiner do Supabase: só alcança o banco local. */
export function psql(container) {
  return (statement) =>
    execFileSync(
      "docker",
      ["exec", "-i", container, "psql", "-U", "postgres", "-d", "postgres", "-At", "-v", "ON_ERROR_STOP=1"],
      { input: statement, encoding: "utf8" }
    ).trim()
}

export const quote = (value) => `'${String(value).replaceAll("'", "''")}'`

/** Cria uma conta de teste no Auth local, com senha descartável. Não toca em contas que já existem. */
export async function createTestUser(env, email) {
  async function authAdmin(route, init = {}) {
    const response = await fetch(`${env.SUPABASE_URL}/auth/v1/admin/${route}`, {
      ...init,
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
      },
    })
    if (!response.ok) throw new Error(`Auth local respondeu ${response.status} em ${route}`)
    return response.status === 204 ? null : response.json()
  }

  const { users } = await authAdmin("users?per_page=200")
  if (users.some((user) => user.email === email)) {
    throw new Error(`${email} já existe no Auth local; o roteiro não altera contas existentes.`)
  }
  const password = randomBytes(18).toString("base64url")
  const { id } = await authAdmin("users", {
    method: "POST",
    body: JSON.stringify({ email, password, email_confirm: true }),
  })
  return { password, remove: () => authAdmin(`users/${id}`, { method: "DELETE" }) }
}

/** A primeira carga do Vite pode passar de um minuto; aquece o servidor antes de fotografar. */
export async function warmUp(browser, baseUrl, routes) {
  const page = await browser.newPage()
  for (const route of routes) {
    await page.goto(baseUrl + route, { waitUntil: "load", timeout: 180000 })
  }
  await page.close()
}

/** Ilustração própria para dados de exemplo (nenhuma foto de loja). */
export const illustration = (background, shapes) =>
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480"><rect width="480" height="480" fill="${background}"/>` +
      `<ellipse cx="240" cy="372" rx="140" ry="16" fill="#000" opacity=".08"/>` +
      `<g fill="#fffdf8" stroke="#5d5346" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">${shapes}</g></svg>`
  )

export async function outputDir(project) {
  const dir = path.join(showcaseDir, "captures", project)
  await mkdir(dir, { recursive: true })
  return dir
}
