import { Button } from 'material/react'
import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { ErrorMessage, LoadingMessage } from '~/components/ui/AsyncState'
import { MemberDetailDialog } from '~/features/members/components/MemberDetailDialog'
import type { Member } from '~/features/members/model/member'
import { useMembers } from '~/features/members/hooks/useMembers'
import { DataTable, type DataColumn } from '~/features/shared/components/DataTable'
import { SearchField } from '~/features/shared/components/FormFields'
import { PageHeader } from '~/features/shared/components/PageHeader'
import { formatDate } from '~/features/shared/lib/format'

export function MembersPage() {
    const { members, total, loading, error, reload, query, search } = useMembers()
    const [keyword, setKeyword] = useState('')
    const [selected, setSelected] = useState<Member | null>(null)

    function handleSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        search(keyword)
    }

    const columns = useMemo<DataColumn<Member>[]>(
        () => [
            {
                key: 'id',
                header: 'ユーザーID',
                width: '120px',
                render: (member) => member.id,
            },
            {
                key: 'name',
                header: 'ユーザー名',
                width: 'minmax(0, 1fr)',
                render: (member) => <span className="font-bold">{member.name}</span>,
            },
            {
                key: 'email',
                header: 'メールアドレス',
                width: 'minmax(0, 1.5fr)',
                render: (member) => member.email,
            },
            {
                key: 'registeredAt',
                header: '登録日',
                width: '140px',
                render: (member) => formatDate(member.registeredAt),
            },
            {
                key: 'actions',
                header: '',
                align: 'end',
                width: '96px',
                render: (member) => (
                    <Button variant="text" size="s" onClick={() => setSelected(member)}>
                        詳細
                    </Button>
                ),
            },
        ],
        [],
    )

    return (
        <>
            <PageHeader title="会員" description="会員情報を確認できます" />
            <form
                role="search"
                onSubmit={handleSearch}
                className="mb-5 flex max-w-xl items-center gap-2"
            >
                <SearchField
                    value={keyword}
                    onChange={setKeyword}
                    placeholder="ユーザー名で検索"
                    ariaLabel="ユーザー名で検索"
                />
                <Button type="submit" variant="filled">
                    検索
                </Button>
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
                    <DataTable
                        columns={columns}
                        rows={members}
                        rowKey={(member) => member.id}
                        label="会員一覧"
                        emptyText="該当するユーザーがいません"
                    />
                </>
            )}

            {selected && <MemberDetailDialog member={selected} onClose={() => setSelected(null)} />}
        </>
    )
}
