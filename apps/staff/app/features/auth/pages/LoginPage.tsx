import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { FiEye, FiEyeOff } from 'react-icons/fi'
import { useNavigate } from 'react-router'
import { AdminHeader } from '~/components/ui/AdminHeader'
import { useStaffAuth } from '~/features/auth/hooks/useStaffAuth'
import { useStaffLogin } from '~/features/auth/hooks/useStaffLogin'

export function LoginPage() {
    const navigate = useNavigate()
    const { setAuthenticatedStaff } = useStaffAuth()
    const [passwordVisible, setPasswordVisible] = useState(false)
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

    async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        await submitPassword()
    }

    async function handleOtpSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const authenticatedStaff = await submitOtp()
        if (!authenticatedStaff) return
        setAuthenticatedStaff(authenticatedStaff)
        navigate('/', { replace: true })
    }

    return (
        <div className="admin-layout">
            <AdminHeader />
            <main className="admin-layout__main max-w-[940px]">
                <section className="mx-auto w-full max-w-[500px] py-10 sm:py-16">
                    <h1 className="text-center text-3xl font-medium sm:text-4xl">管理者ログイン</h1>
                    <p className="mt-6 text-center text-sm text-admin-muted-foreground">
                        {step === 'password'
                            ? 'ユーザーIDとパスワードを入力してください。'
                            : 'メールで受け取った6桁の認証コードを入力してください。'}
                    </p>
                    {step === 'password' ? (
                        <form className="mt-12 grid gap-8" onSubmit={handlePasswordSubmit}>
                            <Field label="ユーザーID">
                                <input
                                    required
                                    autoComplete="username"
                                    value={userId}
                                    onChange={(event) => setUserId(event.target.value)}
                                    className="input"
                                />
                            </Field>
                            <Field label="パスワード">
                                <span className="relative block">
                                    <input
                                        required
                                        type={passwordVisible ? 'text' : 'password'}
                                        autoComplete="current-password"
                                        value={password}
                                        onChange={(event) => setPassword(event.target.value)}
                                        className="input pr-12"
                                    />
                                    <button
                                        type="button"
                                        aria-label={
                                            passwordVisible
                                                ? 'パスワードを隠す'
                                                : 'パスワードを表示する'
                                        }
                                        aria-pressed={passwordVisible}
                                        onClick={() => setPasswordVisible((value) => !value)}
                                        className="absolute inset-y-0 right-0 grid w-11 place-items-center text-admin-muted-foreground hover:text-admin-foreground"
                                    >
                                        {passwordVisible ? <FiEyeOff /> : <FiEye />}
                                    </button>
                                </span>
                            </Field>
                            <button
                                className="primary-button mx-auto mt-6 h-14 w-52 text-base"
                                disabled={submitting}
                            >
                                {submitting ? '確認中…' : 'ログイン'}
                            </button>
                        </form>
                    ) : (
                        <form className="mt-12 grid gap-6" onSubmit={handleOtpSubmit}>
                            <Field label="認証コード">
                                <input
                                    required
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    pattern="[0-9]{6}"
                                    maxLength={6}
                                    value={code}
                                    onChange={(event) =>
                                        setCode(event.target.value.replace(/\D/g, ''))
                                    }
                                    className="input text-center text-xl tracking-[0.5em]"
                                />
                            </Field>
                            <button
                                className="primary-button mx-auto mt-6 h-14 w-52 text-base"
                                disabled={submitting}
                            >
                                {submitting ? '確認中…' : 'ログイン'}
                            </button>
                            <button
                                type="button"
                                className="secondary-button mx-auto w-52"
                                disabled={submitting}
                                onClick={() => void resendCode()}
                            >
                                認証コードを再送
                            </button>
                            <button
                                type="button"
                                className="text-sm font-bold text-admin-muted-foreground"
                                onClick={resetPasswordStep}
                            >
                                別のユーザーIDでログイン
                            </button>
                        </form>
                    )}
                    {message && (
                        <p className="mt-4 text-sm font-bold text-admin-success">{message}</p>
                    )}
                    {error && <p className="mt-4 text-sm font-bold text-admin-danger">{error}</p>}
                </section>
            </main>
        </div>
    )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
    return (
        <label className="grid gap-1.5 text-base [&_.input]:h-14">
            <span>{label}</span>
            {children}
        </label>
    )
}
