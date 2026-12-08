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
        files: [
            'app/features/product/components/ProductDetailPage.tsx',
            'app/features/reservation/components/PaymentForm.tsx',
            'app/features/reservation/components/seat-map/SeatMapMagnifier.tsx',
            'app/features/screening/components/ScreeningFilters.tsx',
            'app/features/screening/components/TimetableView.tsx',
            'app/routes/cart.checkout.tsx',
            'app/routes/main/header.tsx',
            'app/routes/movies/detail.tsx',
            'app/routes/screenings/detail.tsx',
        ],
        rules: { 'max-lines': ['error', { max: 340, skipBlankLines: true, skipComments: true }] },
    },
    {
        files: [
            'app/features/auth/hooks/useOtp.ts',
            'app/features/product/components/ProductDetailPage.tsx',
            'app/features/reservation/components/HoldTimer.tsx',
            'app/features/reservation/components/PaymentForm.tsx',
            'app/features/reservation/components/ReservationStepBanner.tsx',
            'app/features/reservation/components/seat-map/SeatMapMagnifier.tsx',
            'app/features/reservation/components/seat-map/SeatMapZoomPanel.tsx',
            'app/features/reservation/hooks/useScheduleSelection.ts',
            'app/features/reservation/hooks/useSeatMap.ts',
            'app/features/screening/components/DateSelector.tsx',
            'app/features/screening/components/ScreeningFilters.tsx',
            'app/features/screening/components/TimetableView.tsx',
            'app/features/screening/hooks/useScreenings.ts',
            'app/routes/cart.added.tsx',
            'app/routes/cart.checkout.tsx',
            'app/routes/cart.tsx',
            'app/routes/goods.tsx',
            'app/routes/main/footer.tsx',
            'app/routes/main/header.tsx',
            'app/routes/member/reservations.tsx',
            'app/routes/movies/detail.tsx',
            'app/routes/reservations/booking.tsx',
            'app/routes/reservations/confirm.tsx',
            'app/routes/reservations/detail.tsx',
            'app/routes/reservations/tickets.tsx',
            'app/routes/screenings/detail.tsx',
            'app/routes/theater/screen.tsx',
        ],
        rules: {
            'max-lines-per-function': [
                'error',
                { max: 270, skipBlankLines: true, skipComments: true },
            ],
        },
    },
    {
        files: [
            'app/features/product/components/ProductDetailPage.tsx',
            'app/features/product/hooks/useProduct.ts',
            'app/features/product/hooks/useProducts.ts',
            'app/features/reservation/components/PaymentForm.tsx',
            'app/features/reservation/hooks/useConfirm.ts',
            'app/features/reservation/hooks/useScheduleSelection.ts',
            'app/features/reservation/hooks/useSeatMap.ts',
            'app/features/reservation/model/flow-guards.ts',
            'app/features/screening/components/ScreeningFilters.tsx',
            'app/features/screening/hooks/useSchedules.ts',
            'app/features/screening/hooks/useScreenings.ts',
            'app/lib/api-client.ts',
            'app/routes/cart.checkout.tsx',
            'app/routes/movies/detail.tsx',
            'app/routes/reservations/booking.tsx',
            'app/routes/reservations/detail.tsx',
            'app/routes/screenings/detail.tsx',
        ],
        rules: { complexity: ['error', 22] },
    },
)
