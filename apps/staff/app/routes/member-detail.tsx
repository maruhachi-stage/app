import { Button } from 'material/react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ErrorMessage, LoadingMessage } from '~/components/ui/AsyncState'
import { MemberFieldDialog } from '~/features/members/components/MemberFieldDialog'
import { useMemberDetail } from '~/features/members/hooks/useMemberDetail'
import { findMemberField, type MemberFieldKey } from '~/features/members/model/member-field'
import { MemberDetailPage } from '~/features/members/pages/MemberDetailPage'

export function meta() {
    return [{ title: '会員詳細 | maruhachi 管理画面' }]
}

export default function MemberDetailRoute() {
    const { id } = useParams()
    // 別の会員へ移ったとき、前の会員の状態を持ち越さないよう作り直す
    return <MemberDetailContent key={id} id={id ?? ''} />
}

function MemberDetailContent({ id }: { id: string }) {
    const { member, loading, notFound, error, reload, save } = useMemberDetail(id)
    const [editing, setEditing] = useState<MemberFieldKey | null>(null)
    const field = editing ? findMemberField(editing) : undefined

    if (notFound) return <MemberNotFound id={id} />
    if (loading) return <LoadingMessage />
    if (error || !member) return <ErrorMessage message={error} onRetry={() => void reload()} />

    return (
        <>
            <title>{`${member.name} | 会員 | maruhachi 管理画面`}</title>
            <MemberDetailPage member={member} onEditField={setEditing} />
            {field && (
                <MemberFieldDialog
                    key={field.key}
                    member={member}
                    field={field}
                    onClose={() => setEditing(null)}
                    onSave={async (updated) => {
                        await save(updated)
                        setEditing(null)
                    }}
                />
            )}
        </>
    )
}

function MemberNotFound({ id }: { id: string }) {
    const navigate = useNavigate()
    return (
        <section className="mx-auto max-w-md py-16 text-center">
            <h1 className="text-2xl font-black">会員が見つかりません</h1>
            <p className="mt-2 text-sm font-bold text-admin-muted-foreground">
                会員番号 {id} の会員は登録されていません。
            </p>
            <div className="mt-6 flex justify-center">
                <Button variant="text" onClick={() => navigate('/members')}>
                    会員一覧へ戻る
                </Button>
            </div>
        </section>
    )
}
