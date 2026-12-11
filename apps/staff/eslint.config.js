import eslint from '@eslint/js'
import arch from 'eslint-plugin-arch'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default tseslint.config(
    { ignores: ['build/**', 'dist/**', '.react-router/**', 'node_modules/**'] },
    eslint.configs.recommended,
    ...tseslint.configs.recommended,
    {
        files: ['**/*.{ts,tsx}'],
        languageOptions: {
            globals: { ...globals.browser, ...globals.node },
            parserOptions: { ecmaFeatures: { jsx: true } },
        },
        plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh, arch },
        rules: {
            ...reactHooks.configs.flat.recommended.rules,
            ...arch.configs.recommended.rules,
            'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
            '@typescript-eslint/no-unused-vars': 'warn',
            '@typescript-eslint/no-explicit-any': 'warn',
            'no-empty': 'warn',
            'no-irregular-whitespace': 'warn',
            'prefer-const': 'warn',
            'react-hooks/immutability': 'warn',
            'react-hooks/set-state-in-effect': 'warn',
        },
    },
    {
        // React Router は route module に clientLoader / meta / links の export を要求するため、
        // この範囲だけ Fast Refresh の制約を外す (framework 側の仕様)
        files: ['app/routes/**/*.{ts,tsx}', 'app/root.tsx'],
        rules: { 'react-refresh/only-export-components': 'off' },
    },

    {
        // 既存の負債。ここに挙げたファイルだけ上限を緩める。新規ファイルは kit 既定 (200行 /
        // 1関数80行 / 複雑度10) のまま。ファイルを分割したらこの一覧から消して締め直す。
        files: ['app/features/pricing/pages/PricingPage.tsx'],
        rules: { 'max-lines': ['error', { max: 330, skipBlankLines: true, skipComments: true }] },
    },
    {
        files: [
            'app/features/auth/pages/LoginPage.tsx',
            'app/features/members/pages/MembersPage.tsx',
            'app/features/pricing/hooks/usePricingSettings.ts',
            'app/features/pricing/pages/PricingPage.tsx',
            'app/features/products/pages/ProductsPage.tsx',
            'app/features/reservations/pages/ReservationsPage.tsx',
            'app/features/sales/pages/SalesPage.tsx',
            'app/features/schedules/pages/SchedulesPage.tsx',
            'app/features/settings/components/AdminAccountTable.tsx',
            'app/features/settings/hooks/useSettings.ts',
            'app/features/settings/pages/SettingsPage.tsx',
            'app/features/stages/pages/StagesPage.tsx',
        ],
        rules: {
            'max-lines-per-function': [
                'error',
                { max: 320, skipBlankLines: true, skipComments: true },
            ],
        },
    },
    {
        files: ['app/features/pricing/model/pricing.ts'],
        rules: { complexity: ['error', 13] },
    },
)
