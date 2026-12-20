import {
    MEMBER_STATUS_LABELS,
    type Member,
    type MemberStatus,
} from '~/features/members/model/member'

/** 詳細ページで項目ごとに編集できるキー。 */
export type MemberFieldKey = 'name' | 'kana' | 'email' | 'phone' | 'status'

export type MemberField = {
    key: MemberFieldKey
    label: string
    /** 入力欄の種類。選択肢を持つ項目は選択欄になる。 */
    type?: 'email' | 'tel'
    options?: readonly { value: string; label: string }[]
    /** 現在の値を入力欄へ出す文字列。 */
    value: (member: Member) => string
    /** 入力内容の検証。問題がなければ null。 */
    validate: (value: string) => string | null
    /** 入力を会員へ反映する。 */
    apply: (member: Member, value: string) => Member
}

/** 項目ごとの編集定義。並び順がそのまま詳細ページの行順になる。 */
export const MEMBER_FIELDS: readonly MemberField[] = [
    {
        key: 'name',
        label: 'ユーザー名',
        value: (member) => member.name,
        validate: (value) => (value.trim() ? null : 'ユーザー名を入力してください'),
        apply: (member, value) => ({ ...member, name: value.trim() }),
    },
    {
        key: 'kana',
        label: 'ふりがな',
        value: (member) => member.kana,
        validate: () => null,
        apply: (member, value) => ({ ...member, kana: value.trim() }),
    },
    {
        key: 'email',
        label: 'メールアドレス',
        type: 'email',
        value: (member) => member.email,
        validate: (value) => {
            if (!value.trim()) return 'メールアドレスを入力してください'
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
                ? null
                : 'メールアドレスの形式が正しくありません'
        },
        apply: (member, value) => ({ ...member, email: value.trim() }),
    },
    {
        key: 'phone',
        label: '電話番号',
        type: 'tel',
        value: (member) => member.phone,
        validate: (value) =>
            !value.trim() || /^[0-9-]{10,13}$/.test(value.trim())
                ? null
                : '電話番号は数字とハイフンで入力してください',
        apply: (member, value) => ({ ...member, phone: value.trim() }),
    },
    {
        key: 'status',
        label: '状態',
        options: [
            { value: 'active', label: MEMBER_STATUS_LABELS.active },
            { value: 'withdrawn', label: MEMBER_STATUS_LABELS.withdrawn },
        ],
        value: (member) => member.status,
        validate: () => null,
        apply: (member, value) => ({ ...member, status: toStatus(value) }),
    },
]

export function findMemberField(key: string): MemberField | undefined {
    return MEMBER_FIELDS.find((field) => field.key === key)
}

function toStatus(value: string): MemberStatus {
    return value === 'withdrawn' ? 'withdrawn' : 'active'
}
