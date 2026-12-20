import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { ErrorMessage, LoadingMessage } from '~/components/ui/AsyncState'
import { MemberDeleteDialog } from '~/features/members/components/MemberDeleteDialog'
import { MemberRowMenu } from '~/features/members/components/MemberRowMenu'
import { useMembers } from '~/features/members/hooks/useMembers'
import type { Member } from '~/features/members/model/member'
import { DataTable, type DataColumn } from '~/features/shared/components/DataTable'
import { Feedback } from '~/features/shared/components/Feedback'
import { SearchField } from '~/features/shared/components/FormFields'
import { PageHeader } from '~/features/shared/components/PageHeader'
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
    const { members, loading, error, reload, search, removeMember } = useMembers()
    const [keyword, setKeyword] = useState('')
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
                        onRowClick={openDetail}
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
