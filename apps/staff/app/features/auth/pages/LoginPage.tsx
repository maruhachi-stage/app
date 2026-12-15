import visibilityIcon from '@material-symbols/svg-400/outlined/visibility.svg?raw'
import visibilityOffIcon from '@material-symbols/svg-400/outlined/visibility_off.svg?raw'
import { Button } from 'material/react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { PiFilmSlateBold } from 'react-icons/pi'
import { useNavigate } from 'react-router'
import { useStaffAuth } from '~/features/auth/hooks/useStaffAuth'
import { useStaffLogin } from '~/features/auth/hooks/useStaffLogin'
import { AppCard } from '~/features/shared/components/AppCard'
import { TextField } from '~/features/shared/components/FormFields'
import { iconMarkup } from '~/features/shared/model/icon-markup'
import { PageHeader } from '~/features/shared/components/PageHeader'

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
        <div className="grid min-h-dvh place-items-center bg-admin-canvas px-4 py-10">
            <main className="w-full max-w-[460px]">
                <div className="mb-6 flex items-center justify-center gap-3">
                    <span className="grid size-9 place-items-center rounded-m3-md bg-admin-primary text-lg text-admin-primary-foreground">
                        <PiFilmSlateBold aria-hidden />
                    </span>
                    <span className="text-lg font-bold tracking-wide">maruhachi</span>
                </div>
                <PageHeader
                    title="管理者ログイン"
                    description={
                        step === 'password'
                            ? 'ユーザーIDとパスワードを入力してください。'
                            : 'メールで受け取った6桁の認証コードを入力してください。'
                    }
                />
                <AppCard>
                    {step === 'password' ? (
                        <form className="grid gap-5" onSubmit={handlePasswordSubmit}>
                            <TextField
                                label="ユーザーID"
                                value={userId}
                                onChange={setUserId}
                                required
                                autoComplete="username"
                            />
                            <TextField
                                label="パスワード"
                                type={passwordVisible ? 'text' : 'password'}
                                value={password}
                                onChange={setPassword}
                                required
                                autoComplete="current-password"
                                trailingIcon={iconMarkup(
                                    passwordVisible ? visibilityOffIcon : visibilityIcon,
                                )}
                                trailingIconLabel={
                                    passwordVisible ? 'パスワードを隠す' : 'パスワードを表示する'
                                }
                                onTrailing={() => setPasswordVisible((value) => !value)}
                            />
                            <button type="submit" hidden disabled={submitting} />
                            <div className="mt-2">
                                <Button
                                    type="submit"
                                    variant="filled"
                                    size="l"
                                    className="w-full justify-center"
                                    disabled={submitting}
                                >
                                    {submitting ? '確認中…' : 'ログイン'}
                                </Button>
                            </div>
                        </form>
                    ) : (
                        <form className="grid gap-5" onSubmit={handleOtpSubmit}>
                            <TextField
                                label="認証コード"
                                value={code}
                                onChange={(value) => setCode(value.replace(/\D/g, ''))}
                                required
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                pattern="[0-9]{6}"
                                maxLength={6}
                            />
                            <button type="submit" hidden disabled={submitting} />
                            <div className="mt-2">
                                <Button
                                    type="submit"
                                    variant="filled"
                                    size="l"
                                    className="w-full justify-center"
                                    disabled={submitting}
                                >
                                    {submitting ? '確認中…' : 'ログイン'}
                                </Button>
                            </div>
                            <div className="grid gap-2">
                                <Button
                                    type="button"
                                    variant="tonal"
                                    className="w-full justify-center"
                                    disabled={submitting}
                                    onClick={() => void resendCode()}
                                >
                                    認証コードを再送
                                </Button>
                                <Button
                                    type="button"
                                    variant="text"
                                    className="w-full justify-center"
                                    onClick={resetPasswordStep}
                                >
                                    別のユーザーIDでログイン
                                </Button>
                            </div>
                        </form>
                    )}
                    {message && (
                        <p role="status" className="mt-4 text-sm font-bold text-admin-success">
                            {message}
                        </p>
                    )}
                    {error && (
                        <p role="alert" className="mt-4 text-sm font-bold text-admin-danger">
                            {error}
                        </p>
                    )}
                </AppCard>
            </main>
        </div>
    )
}
