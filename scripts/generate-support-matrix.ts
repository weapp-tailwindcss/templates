import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { CANONICAL_TEMPLATE_CASES } from '../e2e/canonicalTemplateMatrix'

const root = path.resolve(import.meta.dirname, '..')
const output = path.join(root, 'SUPPORT_MATRIX.md')

const rows = await Promise.all(CANONICAL_TEMPLATE_CASES.map(async item => {
  const manifest = JSON.parse(await readFile(path.join(root, 'templates', item.template, 'package.json'), 'utf8')) as { name?: string }
  return `| ${item.template} | ${item.framework} | ${item.builder} | ${manifest.name ?? item.template} |`
}))

await writeFile(output, [
  '# 模板支持矩阵',
  '',
  '该文件由 `pnpm support-matrix:generate` 生成。构建验证由 `pnpm templates:build` 执行。',
  '',
  '| 模板 | 框架 | 构建器 | 包名 |',
  '| --- | --- | --- | --- |',
  ...rows,
  '',
].join('\n'))
