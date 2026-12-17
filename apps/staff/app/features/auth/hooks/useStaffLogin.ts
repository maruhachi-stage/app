import { useState } from 'react'
import { ApiError } from '~/lib/api-client'
import { login, resendOtp, verifyOtp } from '~/features/auth/api/staff-auth'
import { loginErrorMessage, type LoginPhase } from '~/features/auth/model/staff-login-error'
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
        await run('password', async () => {
            await login(userId, password)
            setPassword('')
            setStep('otp')
        })
    }

    async function submitOtp(): Promise<AuthenticatedStaff | null> {
        const validationError = validateOtpInput(code)
        if (validationError) {
            setError(validationError)
            return null
        }
        let authenticated: AuthenticatedStaff | null = null
        await run('otp', async () => {
            authenticated = await verifyOtp(code)
        })
        return authenticated
    }

    async function resendCode(): Promise<void> {
        await run('resend', async () => {
            await resendOtp()
            setMessage('認証コードを再送しました。メールをご確認ください。')
        })
    }

    /** 送信中フラグとエラーの初期化をまとめて扱う。 */
    async function run(phase: LoginPhase, action: () => Promise<void>): Promise<void> {
        setSubmitting(true)
        setError('')
        try {
            await action()
        } catch (cause) {
            fail(phase, cause)
        } finally {
            setSubmitting(false)
        }
    }

    /** チャレンジが失効していると OTP 画面からは先に進めないため、パスワード入力へ戻す。 */
    function fail(phase: LoginPhase, cause: unknown): void {
        setError(loginErrorMessage(cause, phase))
        if (phase !== 'password' && cause instanceof ApiError && cause.code === 'UNAUTHORIZED') {
            setStep('password')
            setCode('')
            setMessage('')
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
