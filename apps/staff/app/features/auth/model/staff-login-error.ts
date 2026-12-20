import { ApiError } from '~/lib/api-client'

/** ログイン画面のどの段階で失敗したか。文言の出し分けに使う。 */
export type LoginPhase = 'password' | 'otp' | 'resend'

const CONNECTION_ERROR =
    'サーバーに接続できませんでした。通信環境を確認して、時間をおいて再度お試しください'
const SERVER_ERROR = 'サーバーでエラーが発生しました。時間をおいてもう一度お試しください'
const UNEXPECTED_ERROR = 'エラーが発生しました。時間をおいてもう一度お試しください'

/** 段階に依らないコードの文言。API のメッセージは英語なので画面では使わない。 */
const MESSAGES: Record<string, string> = {
    OTP_INVALID: '認証コードが正しくありません',
    OTP_EXPIRED: '認証コードの有効期限が切れました。認証コードを再送してください',
    OTP_RESEND_COOLDOWN: '認証コードの再送は少し待ってから行ってください',
    RATE_LIMITED: 'リクエストが集中しています。時間をおいて再度お試しください',
    VALIDATION_ERROR: '入力内容を確認してください',
}

/** ログイン画面に出すエラー文言。 */
export function loginErrorMessage(cause: unknown, phase: LoginPhase): string {
    // fetch 自体が失敗したとき（オフライン・API 停止など）は TypeError になる
    if (cause instanceof TypeError) return CONNECTION_ERROR
    if (!(cause instanceof ApiError)) return UNEXPECTED_ERROR
    const message = MESSAGES[cause.code]
    if (message) return message
    if (cause.code === 'UNAUTHORIZED') {
        // 認証コードの期限切れや無効なアカウントでも API は UNAUTHORIZED を返す
        return phase === 'password'
            ? 'ユーザーIDまたはパスワードが正しくありません'
            : '認証の有効期限が切れました。もう一度ログインし直してください'
    }
    if (cause.code === 'OTP_ATTEMPTS_EXCEEDED') return attemptsExceededMessage(phase)
    if ((cause.status ?? 0) >= 500) return SERVER_ERROR
    return cause.status === 400 ? '入力内容を確認してください' : UNEXPECTED_ERROR
}

/** OTP_ATTEMPTS_EXCEEDED はログイン試行・OTP 試行・再送の制限で共用されている。 */
function attemptsExceededMessage(phase: LoginPhase): string {
    if (phase === 'password') {
        return 'ログインの試行回数が上限に達しました。しばらく待ってから再度お試しください'
    }
    if (phase === 'resend') {
        return '認証コードの再送が続いたため一時的に制限されています。しばらく待ってから再度お試しください'
    }
    return '認証コードの試行回数が上限に達しました。認証コードを再送してください'
}
