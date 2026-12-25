import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { execa } from 'execa'
import { parse, stringify } from 'yaml'

const ROOT = path.resolve(import.meta.dirname, '..')
const TEMPLATES_ROOT = path.join(ROOT, 'templates')

interface PackageJson {
  packageManager?: string
  engines?: Record<string, string | null>
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
}

interface WorkspaceConfig {
  catalogs?: Record<string, Record<string, string>>
}

async function latestVersion(name: string): Promise<string> {
  const { stdout } = await execa('pnpm', ['view', name, 'version'], { cwd: ROOT })
  const version = stdout.trim()
  if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/u.test(version)) {
    throw new Error(`无法读取 ${name} 的稳定版本：${version}`)
  }
  return version
}

function updateDependency(manifest: PackageJson, name: string, range: string): boolean {
  for (const field of ['dependencies', 'devDependencies'] as const) {
    if (manifest[field]?.[name]) {
      if (manifest[field][name] === range) {
        return false
      }
      manifest[field][name] = range
      return true
    }
  }
  return false
}

async function updateTemplate(templateRoot: string, versions: { core: string, ide: string }) {
  const packageFile = path.join(templateRoot, 'package.json')
  const workspaceFile = path.join(templateRoot, 'pnpm-workspace.yaml')
  const manifest = JSON.parse(await readFile(packageFile, 'utf8')) as PackageJson
  let changed = false
  if (manifest.packageManager !== 'pnpm@12.30.1') {
    manifest.packageManager = 'pnpm@12.30.1'
    changed = true
  }
  if (manifest.dependencies?.['weapp-ide-cli'] || manifest.devDependencies?.['weapp-ide-cli']) {
    changed ||= updateDependency(manifest, 'weapp-ide-cli', `^${versions.ide}`)
    if (manifest.engines?.node !== '^22.23.4 || ^24.22.1 || >=26.12.1') {
      manifest.engines = { ...(manifest.engines ?? {}), node: '^22.23.4 || ^24.22.1 || >=26.12.1' }
      changed = true
    }
  }
  changed ||= updateDependency(manifest, 'weapp-tailwindcss', `^${versions.core}`)
  if (changed) {
    await writeFile(packageFile, `${JSON.stringify(manifest, null, 2)}\n`)
  }

  const workspace = parse(await readFile(workspaceFile, 'utf8')) as WorkspaceConfig
  for (const catalog of Object.values(workspace.catalogs ?? {})) {
    if (catalog['weapp-tailwindcss']) {
      catalog['weapp-tailwindcss'] = `^${versions.core}`
      changed = true
    }
  }
  if (changed) {
    await writeFile(workspaceFile, stringify(workspace))
  }

  await execa('pnpm', ['install', '--lockfile-only', '--config.minimum-release-age=0'], {
    cwd: templateRoot,
    stdio: 'inherit',
  })
}

async function main() {
  const [core, ide] = await Promise.all([
    latestVersion('weapp-tailwindcss'),
    latestVersion('weapp-ide-cli'),
  ])
  const entries = await readdir(TEMPLATES_ROOT, { withFileTypes: true })
  for (const entry of entries.filter(item => item.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
    await updateTemplate(path.join(TEMPLATES_ROOT, entry.name), { core, ide })
  }
  console.log(`已将模板依赖更新到 weapp-tailwindcss@${core} 与 weapp-ide-cli@${ide}。`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
