import visibilityIcon from '@material-symbols/svg-400/outlined/visibility.svg?raw'
import visibilityOffIcon from '@material-symbols/svg-400/outlined/visibility_off.svg?raw'
import { Button } from 'material/react'
import { useState, type FormEvent } from 'react'
import { TextField } from '~/features/shared/components/FormFields'
import { iconMarkup } from '~/features/shared/model/icon-markup'

type PasswordLoginFormProps = {
    userId: string
    onUserIdChange: (value: string) => void
    password: string
    onPasswordChange: (value: string) => void
    submitting: boolean
    error: string
    onSubmit: () => Promise<void>
}

export function PasswordLoginForm({
    userId,
    onUserIdChange,
    password,
    onPasswordChange,
    submitting,
    error,
    onSubmit,
}: PasswordLoginFormProps) {
    const [passwordVisible, setPasswordVisible] = useState(false)

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        void onSubmit()
    }

    return (
        <form className="grid gap-4" onSubmit={handleSubmit}>
            <TextField
                variant="outlined"
                label="ユーザーID"
                value={userId}
                onChange={onUserIdChange}
                required
                autoComplete="username"
            />
            <TextField
                variant="outlined"
                label="パスワード"
                type={passwordVisible ? 'text' : 'password'}
                value={password}
                onChange={onPasswordChange}
                required
                autoComplete="current-password"
                error={Boolean(error)}
                supportingText={error || undefined}
                trailingIcon={iconMarkup(passwordVisible ? visibilityOffIcon : visibilityIcon)}
                trailingIconLabel={passwordVisible ? 'パスワードを隠す' : 'パスワードを表示する'}
                onTrailing={() => setPasswordVisible((value) => !value)}
            />
            <button type="submit" hidden disabled={submitting} />
            <Button
                type="submit"
                variant="filled"
                size="l"
                className="mt-2 w-full justify-center"
                disabled={submitting}
            >
                {submitting ? '確認中…' : 'ログイン'}
            </Button>
        </form>
    )
}

type OtpLoginFormProps = {
    code: string
    onCodeChange: (value: string) => void
    submitting: boolean
    error: string
    message: string
    onSubmit: () => Promise<void>
    onResend: () => void
    onReset: () => void
}

export function OtpLoginForm({
    code,
    onCodeChange,
    submitting,
    error,
    message,
    onSubmit,
    onResend,
    onReset,
}: OtpLoginFormProps) {
    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        void onSubmit()
    }

    return (
        <form className="grid gap-4" onSubmit={handleSubmit}>
            <TextField
                variant="outlined"
                label="認証コード"
                value={code}
                onChange={onCodeChange}
                required
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                error={Boolean(error)}
                supportingText={error || message || undefined}
            />
            <button type="submit" hidden disabled={submitting} />
            <Button
                type="submit"
                variant="filled"
                size="l"
                className="mt-2 w-full justify-center"
                disabled={submitting}
            >
                {submitting ? '確認中…' : 'ログイン'}
            </Button>
            <div className="grid gap-2">
                <Button
                    type="button"
                    variant="tonal"
                    className="w-full justify-center"
                    disabled={submitting}
                    onClick={onResend}
                >
                    認証コードを再送
                </Button>
                <Button
                    type="button"
                    variant="text"
                    className="w-full justify-center"
                    onClick={onReset}
                >
                    別のユーザーIDでログイン
                </Button>
            </div>
        </form>
    )
}
