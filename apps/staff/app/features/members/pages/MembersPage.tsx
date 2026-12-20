import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { ErrorMessage, LoadingMessage } from '~/components/ui/AsyncState'
import { MemberDeleteDialog } from '~/features/members/components/MemberDeleteDialog'
import { MemberFilters } from '~/features/members/components/MemberFilters'
import { MemberRowMenu } from '~/features/members/components/MemberRowMenu'
import { useMembers } from '~/features/members/hooks/useMembers'
import {
    MEMBER_SORT_DIRECTIONS,
    MEMBER_STATUS_LABELS,
    type Member,
    type MemberSort,
} from '~/features/members/model/member'
import { DataTable, type DataColumn } from '~/features/shared/components/DataTable'
import { Feedback } from '~/features/shared/components/Feedback'
import { PageHeader } from '~/features/shared/components/PageHeader'
import { StatusBadge } from '~/features/shared/components/StatusBadge'
import { TablePagination } from '~/features/shared/components/TablePagination'
import { formatDate } from '~/features/shared/lib/format'

const DEFAULT_PAGE_SIZE = 10

/** 一覧の列。行末はメニューにして、詳細と削除を選べるようにする。 */
function memberColumns(handlers: {
    onDetail: (member: Member) => void
    onDelete: (member: Member) => void
}): DataColumn<Member>[] {
    return [
        {
            key: 'id',
            header: 'ユーザーID',
            sortKey: 'id',
            width: '120px',
            render: (member) => member.id,
        },
        {
            key: 'name',
            header: 'ユーザー名',
            sortKey: 'name',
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
            key: 'status',
            header: '状態',
            sortKey: 'status',
            width: '96px',
            render: (member) => (
                <StatusBadge tone={member.status === 'active' ? 'success' : 'danger'}>
                    {MEMBER_STATUS_LABELS[member.status]}
                </StatusBadge>
            ),
        },
        {
            key: 'registeredAt',
            header: '登録日',
            sortKey: 'registered',
            width: '140px',
            render: (member) => formatDate(member.registeredAt),
        },
        {
            key: 'actions',
            header: '',
            align: 'end',
            width: '56px',
            render: (member) => (
                <MemberRowMenu
                    onDetail={() => handlers.onDetail(member)}
                    onDelete={() => handlers.onDelete(member)}
                />
            ),
        },
    ]
}

export function MembersPage() {
    const navigate = useNavigate()
    const {
        members,
        loading,
        error,
        reload,
        query,
        search,
        status,
        setStatus,
        sort,
        setSort,
        removeMember,
    } = useMembers()
    const [deleting, setDeleting] = useState<Member | null>(null)
    const [notice, setNotice] = useState<string | null>(null)
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

    const totalPages = Math.max(1, Math.ceil(members.length / pageSize))
    const currentPage = Math.min(page, totalPages)
    const pageRows = members.slice((currentPage - 1) * pageSize, currentPage * pageSize)

    const openDetail = useCallback(
        (member: Member) => navigate(`/members/${member.id}`),
        [navigate],
    )
    const openDelete = useCallback((member: Member) => setDeleting(member), [])
    const columns = useMemo(
        () => memberColumns({ onDetail: openDetail, onDelete: openDelete }),
        [openDetail, openDelete],
    )

    function resetPage() {
        setPage(1)
    }

    async function confirmDelete() {
        if (!deleting) return
        await removeMember(deleting.id)
        setNotice(`「${deleting.name}」を削除しました。`)
        setDeleting(null)
    }

    return (
        <>
            <div className="mx-auto w-full max-w-5xl">
                <PageHeader title="会員" description="会員情報を確認できます" />
                <MemberFilters
                    query={query}
                    onQueryChange={(value) => {
                        search(value)
                        resetPage()
                    }}
                    status={status}
                    onStatusChange={(value) => {
                        setStatus(value)
                        resetPage()
                    }}
                    sort={sort}
                    onSortChange={(value) => {
                        setSort(value)
                        resetPage()
                    }}
                    activeCount={status === 'all' ? 0 : 1}
                    onClear={() => {
                        setStatus('all')
                        resetPage()
                    }}
                />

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
                        onRowClick={openDetail}
                        sortKey={sort}
                        sortDirection={MEMBER_SORT_DIRECTIONS[sort]}
                        onSortChange={(key) => {
                            setSort(key as MemberSort)
                            resetPage()
                        }}
                        footer={
                            <TablePagination
                                page={currentPage}
                                pageSize={pageSize}
                                total={members.length}
                                onPageChange={setPage}
                                onPageSizeChange={(size) => {
                                    setPageSize(size)
                                    resetPage()
                                }}
                            />
                        }
                    />
                )}
            </div>

            <MemberDeleteDialog
                member={deleting}
                onCancel={() => setDeleting(null)}
                onConfirm={() => void confirmDelete()}
            />
            <Feedback message={notice} onClose={() => setNotice(null)} />
        </>
    )
}
