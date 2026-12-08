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
)
