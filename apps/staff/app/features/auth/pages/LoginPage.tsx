import { useNavigate } from 'react-router'
import { OtpLoginForm, PasswordLoginForm } from '~/features/auth/components/LoginForms'
import { useStaffAuth } from '~/features/auth/hooks/useStaffAuth'
import { useStaffLogin } from '~/features/auth/hooks/useStaffLogin'

export function LoginPage() {
    const navigate = useNavigate()
    const { setAuthenticatedStaff } = useStaffAuth()
    const {
        step,
        userId,
        setUserId,
        password,
        setPassword,
        code,
        setCode,
        submitting,
        message,
        error,
        clearError,
        submitPassword,
        submitOtp,
        resendCode,
        resetPasswordStep,
    } = useStaffLogin()

    async function handleOtpSubmit() {
        const authenticatedStaff = await submitOtp()
        if (!authenticatedStaff) return
        setAuthenticatedStaff(authenticatedStaff)
        navigate('/', { replace: true })
    }

    return (
        <div className="login-backdrop grid min-h-dvh place-items-center bg-admin-canvas px-4 py-10">
            <main className="w-full max-w-[440px]">
                <section className="rounded-m3-xl bg-[color:var(--mtrl-sys-color-surface-container)] px-6 py-8 sm:px-10 sm:py-10">
                    <div className="mb-8 flex flex-col items-center gap-3 text-center">
                        <img
                            src="/brand/logo-mark-white.png"
                            alt=""
                            className="size-16 object-contain"
                        />
                        <p className="text-base font-bold tracking-wide">まるはちステージ</p>
                    </div>
                    <div className="mb-8 text-center">
                        <h1 className="text-2xl font-bold tracking-tight">管理ログイン</h1>
                        <p className="mt-2 text-sm leading-relaxed text-admin-muted-foreground">
                            {step === 'password'
                                ? 'ユーザーIDとパスワードを入力してください。'
                                : '登録済みのメールアドレスに届いた6桁の認証コードを入力してください。'}
                        </p>
                    </div>
                    {step === 'password' ? (
                        <PasswordLoginForm
                            userId={userId}
                            onUserIdChange={setUserId}
                            password={password}
                            onPasswordChange={setPassword}
                            submitting={submitting}
                            error={error}
                            onClearError={clearError}
                            onSubmit={submitPassword}
                        />
                    ) : (
                        <OtpLoginForm
                            code={code}
                            onCodeChange={(value) => setCode(value.replace(/\D/g, ''))}
                            submitting={submitting}
                            error={error}
                            message={message}
                            onClearError={clearError}
                            onSubmit={handleOtpSubmit}
                            onResend={() => void resendCode()}
                            onReset={resetPasswordStep}
                        />
                    )}
                </section>
            </main>
        </div>
    )
}
