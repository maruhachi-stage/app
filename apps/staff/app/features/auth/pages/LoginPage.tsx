import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { FiEye, FiEyeOff } from 'react-icons/fi'
import { useNavigate } from 'react-router'
import { AdminHeader } from '~/components/ui/AdminHeader'

/**
 * 管理者ログイン（モック）。
 * 認証方式が未確定のため API は呼ばず、「ログイン」でトップへ移動する。
 * 方式が決まったら `useStaffLogin` の既存フローにつなぐ。
 */
export function LoginPage() {
    const navigate = useNavigate()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [passwordVisible, setPasswordVisible] = useState(false)

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        navigate('/', { replace: true })
    }

    return (
        <div className="admin-layout">
            <AdminHeader />
            <main className="admin-layout__main max-w-[940px]">
                <section className="mx-auto w-full max-w-[500px] py-10 sm:py-16">
                    <h1 className="text-center text-3xl font-medium sm:text-4xl">管理者ログイン</h1>
                    <form className="mt-12 grid gap-8" onSubmit={handleSubmit}>
                        <Field label="メールアドレス">
                            <input
                                required
                                type="email"
                                autoComplete="username"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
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
                        <button className="primary-button mx-auto mt-6 h-14 w-52 text-base">
                            ログイン
                        </button>
                    </form>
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
