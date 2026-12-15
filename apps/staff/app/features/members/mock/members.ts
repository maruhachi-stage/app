import type { Member } from '~/features/members/model/member'

/** 画面確認用のダミー会員データ（#83 で会員一覧 API ができたら削除する）。 */
export const mockMembers: readonly Member[] = [
    m('A0001', '田中 太郎', 'たなか たろう', 'tanaka.taro', '2026-11-11', '2026-11-23', 8),
    m('A0002', '佐藤 花子', 'さとう はなこ', 'sato.hanako', '2026-11-11', '2026-11-22', 3),
    m('A0003', '鈴木 一郎', 'すずき いちろう', 'suzuki.ichiro', '2026-11-12', null, 0),
    m('A0004', '髙橋 美咲', 'たかはし みさき', 'takahashi.misaki', '2026-11-14', '2026-11-20', 5),
    m('A0005', '伊藤 さくら', 'いとう さくら', 'ito.sakura', '2026-11-15', '2026-11-21', 2),
    m('A0006', '渡辺 健', 'わたなべ けん', 'watanabe.ken', '2026-11-16', '2026-11-16', 1),
    m('A0007', '山本 優子', 'やまもと ゆうこ', 'yamamoto.yuko', '2026-11-18', null, 0, 'withdrawn'),
    m('A0008', '中村 大輔', 'なかむら だいすけ', 'nakamura.daisuke', '2026-11-19', '2026-11-23', 4),
    m('A0009', '小林 真由', 'こばやし まゆ', 'kobayashi.mayu', '2026-11-20', '2026-11-22', 1),
    m('A0010', '加藤 翔太', 'かとう しょうた', 'kato.shota', '2026-11-21', null, 0),
    m('A0011', '田中 花', 'たなか はな', 'tanaka.hana', '2026-11-22', '2026-11-23', 2),
    m('A0012', '吉田 直樹', 'よしだ なおき', 'yoshida.naoki', '2026-11-23', null, 0),
]

function m(
    id: string,
    name: string,
    kana: string,
    mailbox: string,
    registeredAt: string,
    lastReservedAt: string | null,
    reservationCount: number,
    status: Member['status'] = 'active',
): Member {
    const serial = id.slice(1)
    return {
        id,
        name,
        kana,
        email: `${mailbox}@example.com`,
        phone: `090-1234-${serial}`,
        registeredAt,
        lastReservedAt,
        reservationCount,
        status,
    }
}
