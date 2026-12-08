import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ESLint } from 'eslint'
import tsParser from '@typescript-eslint/parser'
import plugin from '../src/index.js'

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const SKIP_DIRS = new Set(['node_modules', 'build', 'dist', '.react-router', '.wrangler'])

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) walk(path, out)
    else if (/\.(ts|tsx)$/.test(entry)) out.push(path)
  }
  return out
}

// templates/ を持たないリポジトリ (プラグインをアプリへ複製した場合) ではこのスイートを飛ばす
const hasTemplates = existsSync(join(repoRoot, 'templates'))
const files = hasTemplates
  ? [...walk(join(repoRoot, 'templates', 'api')), ...walk(join(repoRoot, 'templates', 'web'))]
  : []

const eslint = new ESLint({
  cwd: repoRoot,
  // リポジトリの設定に依存させない。プラグインの recommended だけを当てる
  overrideConfigFile: true,
  overrideConfig: [
    {
      files: ['**/*.{ts,tsx}'],
      languageOptions: {
        parser: tsParser,
        parserOptions: { ecmaVersion: 2022, sourceType: 'module', ecmaFeatures: { jsx: true } },
      },
      ...plugin.configs.recommended,
    },
  ],
})

const results = hasTemplates ? await eslint.lintFiles(files) : []
const byFile = new Map(results.map((result) => [result.filePath, result]))
const templateSuite = hasTemplates ? describe : describe.skip

templateSuite('templates は自分のルールを満たす', () => {
  it('対象ファイルを検出できている', () => {
    assert.ok(files.length > 20, `templates の対象ファイルが少なすぎる: ${files.length}`)
    assert.equal(results.length, files.length, 'lint されなかったファイルがある')
  })

  for (const file of files) {
    const name = relative(repoRoot, file).replace(/\\/g, '/')
    it(name, () => {
      const result = byFile.get(file)
      assert.ok(result, `${name} が lint されていない`)
      assert.deepEqual(
        result.messages.map(
          (message) => `${message.line}:${message.column} ${message.ruleId} ${message.message}`,
        ),
        [],
      )
    })
  }
})
