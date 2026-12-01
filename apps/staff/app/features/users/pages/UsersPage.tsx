import { useState } from 'react'
import type { FormEvent } from 'react'
import { ErrorMessage, LoadingMessage } from '~/components/ui/AsyncState'
import { PageHeader } from '~/components/ui/PageHeader'
import { MemberDetailDialog } from '~/features/users/components/MemberDetailDialog'
import { MEMBER_STATUS_LABELS, type Member } from '~/features/users/domain/member'
import { useMembers } from '~/features/users/hooks/useMembers'
import { formatDate } from '~/lib/format'

export function UsersPage() {
    const { members, total, loading, error, reload, query, search } = useMembers()
    const [keyword, setKeyword] = useState('')
    const [selected, setSelected] = useState<Member | null>(null)

    function handleSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        search(keyword)
    }

    return (
        <>
            <PageHeader title="ユーザ管理" />
            <form role="search" onSubmit={handleSearch} className="mb-6 flex max-w-xl gap-3">
                <label className="flex-1">
                    <span className="sr-only">ユーザー名で検索</span>
                    <input
                        type="search"
                        value={keyword}
                        onChange={(event) => setKeyword(event.target.value)}
                        placeholder="ユーザー名で検索"
                        className="input"
                    />
                </label>
                <button className="primary-button w-24">検索</button>
            </form>

            {loading ? (
                <LoadingMessage />
            ) : error ? (
                <ErrorMessage message={error} onRetry={reload} />
            ) : (
                <>
                    <p className="mb-2 text-xs text-admin-muted-foreground">
                        {query ? `「${query}」の検索結果 ${members.length}件` : `全${total}件`}
                    </p>
                    <div className="admin-table-wrap">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th className="w-12 text-center">状態</th>
                                    <th>ユーザーID</th>
                                    <th>ユーザー名</th>
                                    <th>メールアドレス</th>
                                    <th>登録日</th>
                                    <th className="text-right">操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                {members.map((member) => (
                                    <tr key={member.id}>
                                        <td className="text-center">
                                            <StatusDot status={member.status} />
                                        </td>
                                        <td>{member.id}</td>
                                        <td className="font-bold">{member.name}</td>
                                        <td>{member.email}</td>
                                        <td>{formatDate(member.registeredAt)}</td>
                                        <td className="text-right">
                                            <button
                                                type="button"
                                                onClick={() => setSelected(member)}
                                                className="secondary-button h-8 px-3 text-xs"
                                            >
                                                詳細
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {members.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="py-10 text-center text-admin-muted-foreground"
                                        >
                                            該当するユーザーがいません
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            {selected && <MemberDetailDialog member={selected} onClose={() => setSelected(null)} />}
        </>
    )
}

function StatusDot({ status }: { status: Member['status'] }) {
    const label = MEMBER_STATUS_LABELS[status]
    return (
        <span
            role="img"
            aria-label={label}
            title={label}
            className={`inline-block size-2.5 rounded-full ${status === 'active' ? 'bg-admin-success' : 'bg-admin-muted-foreground/50'}`}
        />
    )
}
