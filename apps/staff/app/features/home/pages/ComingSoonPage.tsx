import { Link } from 'react-router'
import { PageHeader } from '~/components/ui/PageHeader'
import { findAdminMenu } from '~/features/shared/model/admin-menu'

/** 未実装メニューの遷移先。 */
export function ComingSoonPage({ menuKey }: { menuKey: string }) {
    const title = findAdminMenu(menuKey)?.label ?? 'ページが見つかりません'
    return (
        <>
            <PageHeader title={title} />
            <section className="rounded-md border border-dashed border-admin-border px-6 py-16 text-center">
                <p className="font-bold">この画面は準備中です。</p>
                <p className="mt-2 text-sm text-admin-muted-foreground">
                    画面ができ次第、トップのタイルから利用できるようになります。
                </p>
                <Link to="/" className="secondary-button mt-6">
                    トップへ戻る
                </Link>
            </section>
        </>
    )
}
