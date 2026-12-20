import { Button } from 'material/react'
import { useMemo, useState } from 'react'
import { ErrorMessage, LoadingMessage } from '~/components/ui/AsyncState'
import { MemberDetailDialog } from '~/features/members/components/MemberDetailDialog'
import type { Member } from '~/features/members/model/member'
import { useMembers } from '~/features/members/hooks/useMembers'
import { DataTable, type DataColumn } from '~/features/shared/components/DataTable'
import { SearchField } from '~/features/shared/components/FormFields'
import { PageHeader } from '~/features/shared/components/PageHeader'
import { TablePagination } from '~/features/shared/components/TablePagination'
import { formatDate } from '~/features/shared/lib/format'

const DEFAULT_PAGE_SIZE = 10

export function MembersPage() {
    const { members, loading, error, reload, search } = useMembers()
    const [keyword, setKeyword] = useState('')
    const [selected, setSelected] = useState<Member | null>(null)
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

    const totalPages = Math.max(1, Math.ceil(members.length / pageSize))
    const currentPage = Math.min(page, totalPages)
    const pageRows = members.slice((currentPage - 1) * pageSize, currentPage * pageSize)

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
                    <Button
                        variant="text"
                        size="s"
                        onClick={(event) => {
                            event.stopPropagation()
                            setSelected(member)
                        }}
                    >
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
            <div className="mb-5 max-w-xl">
                <SearchField
                    value={keyword}
                    onChange={(value) => {
                        setKeyword(value)
                        search(value)
                        setPage(1)
                    }}
                    placeholder="ユーザー名で検索"
                    ariaLabel="ユーザー名で検索"
                />
            </div>

            {loading ? (
                <LoadingMessage />
            ) : error ? (
                <ErrorMessage message={error} onRetry={reload} />
            ) : (
                <DataTable
                    columns={columns}
                    rows={pageRows}
                    rowKey={(member) => member.id}
                    label="会員一覧"
                    emptyText="該当するユーザーがいません"
                    onRowClick={(member) => setSelected(member)}
                    footer={
                        <TablePagination
                            page={currentPage}
                            pageSize={pageSize}
                            total={members.length}
                            onPageChange={setPage}
                            onPageSizeChange={(size) => {
                                setPageSize(size)
                                setPage(1)
                            }}
                        />
                    }
                />
            )}

            {selected && <MemberDetailDialog member={selected} onClose={() => setSelected(null)} />}
        </>
    )
}
