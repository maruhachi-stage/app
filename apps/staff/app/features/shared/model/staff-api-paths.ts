/**
 * スタッフ向け API の endpoint 定義。prefix の付与は `~/config/env` の `apiPath` を使う。
 */
export const staffApiPaths = {
    auth: {
        login: 'staff/auth/login',
        verifyOtp: 'staff/auth/otp/verify',
        resendOtp: 'staff/auth/otp/resend',
        me: 'staff/auth/me',
        logout: 'staff/auth/logout',
        password: 'staff/auth/password',
    },
    overview: 'staff/overview',
    stages: 'staff/stages',
    accounts: 'staff/accounts',
} as const
