import { useNavigate } from 'react-router'
import { OtpLoginForm, PasswordLoginForm } from '~/features/auth/components/LoginForms'
import { useStaffAuth } from '~/features/auth/hooks/useStaffAuth'
import { useStaffLogin } from '~/features/auth/hooks/useStaffLogin'
import { AppCard } from '~/features/shared/components/AppCard'
import { PageHeader } from '~/features/shared/components/PageHeader'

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
        <div className="grid min-h-dvh place-items-center bg-admin-canvas px-4 py-10">
            <main className="w-full max-w-[420px]">
                <AppCard className="rounded-m3-xl p-8 [--mtrl-sys-shape-corner-medium:28px]">
                    <div className="mb-4 flex flex-col items-center text-center">
                        <img
                            src="/brand/logo-mark-white.png"
                            alt=""
                            className="size-20 object-contain"
                        />
                        <p className="mt-1 text-lg font-black tracking-wide">まるはちステージ</p>
                    </div>
                    <PageHeader
                        align="center"
                        title="管理ログイン"
                        description={
                            step === 'password'
                                ? 'ユーザーIDとパスワードを入力してください。'
                                : 'メールで受け取った6桁の認証コードを入力してください。'
                        }
                    />
                    {step === 'password' ? (
                        <PasswordLoginForm
                            userId={userId}
                            onUserIdChange={setUserId}
                            password={password}
                            onPasswordChange={setPassword}
                            submitting={submitting}
                            error={error}
                            onSubmit={submitPassword}
                        />
                    ) : (
                        <OtpLoginForm
                            code={code}
                            onCodeChange={(value) => setCode(value.replace(/\D/g, ''))}
                            submitting={submitting}
                            error={error}
                            message={message}
                            onSubmit={handleOtpSubmit}
                            onResend={() => void resendCode()}
                            onReset={resetPasswordStep}
                        />
                    )}
                </AppCard>
            </main>
        </div>
    )
}
