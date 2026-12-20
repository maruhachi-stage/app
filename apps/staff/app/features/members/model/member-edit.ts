import type { Member, MemberStatus } from '~/features/members/model/member'

/** 画面で編集できる項目だけを持つ。ID・登録日・最終予約日・予約回数は参照のみ。 */
export type MemberEditValues = {
    name: string
    kana: string
    email: string
    phone: string
    status: MemberStatus
}

export function toEditValues(member: Member): MemberEditValues {
    return {
        name: member.name,
        kana: member.kana,
        email: member.email,
        phone: member.phone,
        status: member.status,
    }
}

/** 編集後の値を会員へ戻す。編集しない項目は元の値を使う。 */
export function applyEditValues(member: Member, values: MemberEditValues): Member {
    return {
        ...member,
        name: values.name.trim(),
        kana: values.kana.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        status: values.status,
    }
}

/** 入力内容の検証。問題がなければ null。 */
export function validateMemberEdit(values: MemberEditValues): string | null {
    if (!values.name.trim()) return 'ユーザー名を入力してください'
    if (!values.email.trim()) return 'メールアドレスを入力してください'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
        return 'メールアドレスの形式が正しくありません'
    }
    if (values.phone.trim() && !/^[0-9-]{10,13}$/.test(values.phone.trim())) {
        return '電話番号は数字とハイフンで入力してください'
    }
    return null
}
