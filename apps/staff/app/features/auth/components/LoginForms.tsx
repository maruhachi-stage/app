import visibilityIcon from '@material-symbols/svg-400/outlined/visibility.svg?raw'
import visibilityOffIcon from '@material-symbols/svg-400/outlined/visibility_off.svg?raw'
import { Button } from 'material/react'
import { useState, type FormEvent } from 'react'
import {
    LOGIN_FEEDBACK_ID,
    LoginButton,
    LoginFeedback,
    LoginInput,
} from '~/features/auth/components/LoginControls'
import { iconMarkup } from '~/features/shared/model/icon-markup'

type PasswordLoginFormProps = {
    userId: string
    onUserIdChange: (value: string) => void
    password: string
    onPasswordChange: (value: string) => void
    submitting: boolean
    error: string
    onClearError: () => void
    onSubmit: () => Promise<void>
}

export function PasswordLoginForm({
    userId,
    onUserIdChange,
    password,
    onPasswordChange,
    submitting,
    error,
    onClearError,
    onSubmit,
}: PasswordLoginFormProps) {
    const [passwordVisible, setPasswordVisible] = useState(false)

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        void onSubmit()
    }

    return (
        <form className="grid gap-5" noValidate onSubmit={handleSubmit}>
            <LoginInput
                label="ユーザーID"
                value={userId}
                onChange={(value) => {
                    onUserIdChange(value)
                    onClearError()
                }}
                required
                autoComplete="username"
                autoFocus
                invalid={Boolean(error)}
                describedBy={error ? LOGIN_FEEDBACK_ID : undefined}
            />
            <LoginInput
                label="パスワード"
                type={passwordVisible ? 'text' : 'password'}
                value={password}
                onChange={(value) => {
                    onPasswordChange(value)
                    onClearError()
                }}
                required
                autoComplete="current-password"
                invalid={Boolean(error)}
                describedBy={error ? LOGIN_FEEDBACK_ID : undefined}
                trailingIcon={iconMarkup(passwordVisible ? visibilityOffIcon : visibilityIcon)}
                trailingIconLabel={passwordVisible ? 'パスワードを隠す' : 'パスワードを表示する'}
                trailingPressed={passwordVisible}
                onTrailing={() => setPasswordVisible((value) => !value)}
            />
            <LoginFeedback id={LOGIN_FEEDBACK_ID} error={error} />
            <button type="submit" hidden disabled={submitting} />
            <LoginButton type="submit" disabled={submitting}>
                {submitting ? '確認中…' : 'ログイン'}
            </LoginButton>
        </form>
    )
}

type OtpLoginFormProps = {
    code: string
    onCodeChange: (value: string) => void
    submitting: boolean
    error: string
    message: string
    onClearError: () => void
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
    onClearError,
    onSubmit,
    onResend,
    onReset,
}: OtpLoginFormProps) {
    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        void onSubmit()
    }

    return (
        <form className="grid gap-5" noValidate onSubmit={handleSubmit}>
            <LoginInput
                label="認証コード"
                value={code}
                onChange={(value) => {
                    onCodeChange(value)
                    onClearError()
                }}
                required
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                align="center"
                autoFocus
                invalid={Boolean(error)}
                describedBy={error ? LOGIN_FEEDBACK_ID : undefined}
            />
            <LoginFeedback id={LOGIN_FEEDBACK_ID} error={error} message={message} />
            <button type="submit" hidden disabled={submitting} />
            <LoginButton type="submit" disabled={submitting}>
                {submitting ? '確認中…' : 'ログイン'}
            </LoginButton>
            <div className="-mt-1 flex flex-wrap items-center justify-between gap-x-2">
                <Button type="button" variant="text" disabled={submitting} onClick={onResend}>
                    認証コードを再送
                </Button>
                <Button type="button" variant="text" onClick={onReset}>
                    別のユーザーIDでログイン
                </Button>
            </div>
        </form>
    )
}
