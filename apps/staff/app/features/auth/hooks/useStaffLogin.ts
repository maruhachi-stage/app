import { useState } from 'react'
import { ApiError } from '~/lib/api-client'
import { login, resendOtp, verifyOtp } from '~/features/auth/api/staff-auth'
import type { AuthenticatedStaff } from '~/features/auth/model/staff'

export type StaffLoginStep = 'password' | 'otp'

export function useStaffLogin() {
    const [step, setStep] = useState<StaffLoginStep>('password')
    const [userId, setUserId] = useState('')
    const [password, setPassword] = useState('')
    const [code, setCode] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')

    async function submitPassword(): Promise<void> {
        setMessage('')
        const validationError = validatePasswordInput(userId, password)
        if (validationError) return setError(validationError)
        setSubmitting(true)
        setError('')
        try {
            await login(userId, password)
            setPassword('')
            setStep('otp')
        } catch (cause) {
            setError(toMessage(cause, 'password'))
        } finally {
            setSubmitting(false)
        }
    }

    async function submitOtp(): Promise<AuthenticatedStaff | null> {
        const validationError = validateOtpInput(code)
        if (validationError) {
            setError(validationError)
            return null
        }
        setSubmitting(true)
        setError('')
        try {
            return await verifyOtp(code)
        } catch (cause) {
            setError(toMessage(cause, 'otp'))
            return null
        } finally {
            setSubmitting(false)
        }
    }

    async function resendCode(): Promise<void> {
        setSubmitting(true)
        setError('')
        try {
            await resendOtp()
            setMessage('認証コードを再送しました。メールをご確認ください。')
        } catch (cause) {
            setError(toMessage(cause, 'otp'))
        } finally {
            setSubmitting(false)
        }
    }

    function resetPasswordStep(): void {
        setStep('password')
        setCode('')
        setError('')
        setMessage('')
    }

    return {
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
        clearError: () => setError(''),
        submitPassword,
        submitOtp,
        resendCode,
        resetPasswordStep,
    }
}

function validatePasswordInput(userId: string, password: string): string | null {
    if (!userId.trim()) return 'ユーザーIDを入力してください'
    if (!password) return 'パスワードを入力してください'
    return null
}

function validateOtpInput(code: string): string | null {
    return /^\d{6}$/.test(code) ? null : '6桁の認証コードを入力してください'
}

function toMessage(cause: unknown, step: StaffLoginStep): string {
    if (!(cause instanceof ApiError)) {
        return '通信に失敗しました。時間をおいて再度お試しください。'
    }
    if (cause.code === 'UNAUTHORIZED') {
        // API は認証コードの期限切れ・無効なアカウントでも UNAUTHORIZED を返すため、画面ごとに文言を分ける。
        return step === 'otp'
            ? '認証の有効期限が切れました。最初からやり直してください'
            : 'ユーザーIDまたはパスワードが正しくありません'
    }
    if (cause.code === 'OTP_INVALID') return '認証コードが正しくありません'
    if (cause.code === 'OTP_ATTEMPTS_EXCEEDED') {
        return '試行回数が上限に達しました。時間をおいて再度お試しください'
    }
    if (cause.status === 400) return '入力内容を確認してください'
    return cause.message
}
