import eslint from '@eslint/js'
import globals from 'globals'
import arch from 'eslint-plugin-arch'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**', '.wrangler/**', 'd1/migrations/**'] },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: globals.node },
    plugins: { arch },
    rules: {
      ...arch.configs.recommended.rules,
      '@typescript-eslint/no-unused-vars': 'warn',
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: { globals: globals.node },
  },

  {
    // 既存の負債。ここに挙げたファイルだけ上限を緩める。新規ファイルは kit 既定 (200行 /
    // 1関数80行 / 複雑度10) のまま。ファイルを分割したらこの一覧から消して締め直す。
    files: [
      'src/application/services/reservation-service.ts',
      'src/application/services/staff-auth-service.ts',
      'src/infrastructure/database/schema.ts',
      'src/infrastructure/database/seedSchedules.ts',
      'src/infrastructure/repositories/drizzle-reservation-repository.ts',
      'src/presentation/openapi/routes.ts',
    ],
    rules: {
      'max-lines': ['error', { max: 520, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 90, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: [
      'src/application/services/reservation-service.ts',
      'src/infrastructure/repositories/drizzle-pos-repository.ts',
    ],
    rules: { complexity: ['error', 15] },
  },
  {
    // マスタデータの定義。分割しても見通しは変わらないため対象外にする
    files: ['src/infrastructure/database/seed-data.ts'],
    rules: { 'max-lines': 'off' },
  },
)
