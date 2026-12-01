import type { AdminAccount, FeaturePermission, Role } from '~/features/roles/domain/role'

/** 画面確認用のダミーデータ（#83 でロール・管理者アカウントの API ができたら削除する）。 */

const ALL: FeaturePermission = { view: true, edit: true, delete: true }
const EDIT: FeaturePermission = { view: true, edit: true, delete: false }
const VIEW: FeaturePermission = { view: true, edit: false, delete: false }
const NONE: FeaturePermission = { view: false, edit: false, delete: false }

export const mockRoles: readonly Role[] = [
    {
        id: 'system-admin',
        name: 'システム管理者',
        description: 'すべての機能を操作可能',
        permissions: {
            works: ALL,
            users: ALL,
            reservations: ALL,
            screenSchedules: ALL,
            merchandise: ALL,
            sales: ALL,
            pricing: ALL,
            roles: ALL,
        },
    },
    {
        id: 'theater-manager',
        name: '劇場マネージャー',
        description: '劇場運営全般',
        // Figma の表示と同じ組み合わせ
        permissions: {
            works: ALL,
            users: EDIT,
            reservations: ALL,
            screenSchedules: ALL,
            merchandise: EDIT,
            sales: VIEW,
            pricing: EDIT,
            roles: VIEW,
        },
    },
    {
        id: 'counter-staff',
        name: '窓口スタッフ',
        description: '予約受付・発券',
        permissions: {
            works: VIEW,
            users: VIEW,
            reservations: EDIT,
            screenSchedules: VIEW,
            merchandise: NONE,
            sales: NONE,
            pricing: VIEW,
            roles: NONE,
        },
    },
    {
        id: 'merchandise-staff',
        name: '物販スタッフ',
        description: '売店・在庫',
        permissions: {
            works: VIEW,
            users: NONE,
            reservations: NONE,
            screenSchedules: VIEW,
            merchandise: EDIT,
            sales: VIEW,
            pricing: VIEW,
            roles: NONE,
        },
    },
    {
        id: 'accounting',
        name: '経理',
        description: '売上確認',
        permissions: {
            works: VIEW,
            users: NONE,
            reservations: VIEW,
            screenSchedules: NONE,
            merchandise: VIEW,
            sales: VIEW,
            pricing: VIEW,
            roles: NONE,
        },
    },
]

export const mockAdminAccounts: readonly AdminAccount[] = [
    {
        id: 'yamada',
        name: '山田 太郎',
        email: 'yamada@maruhachi.example',
        roleId: 'system-admin',
        lastLoginAt: '2026-11-23T22:41:00',
        status: 'active',
    },
    {
        id: 'sato',
        name: '佐藤 花子',
        email: 'sato@maruhachi.example',
        roleId: 'theater-manager',
        lastLoginAt: '2026-11-23T19:05:00',
        status: 'active',
    },
    {
        id: 'suzuki',
        name: '鈴木 一郎',
        email: 'suzuki@maruhachi.example',
        roleId: 'counter-staff',
        lastLoginAt: '2026-11-23T21:30:00',
        status: 'active',
    },
    {
        id: 'takahashi',
        name: '髙橋 美咲',
        email: 'takahashi@maruhachi.example',
        roleId: 'merchandise-staff',
        lastLoginAt: '2026-11-22T20:12:00',
        status: 'active',
    },
    {
        id: 'tanaka',
        name: '田中 健',
        email: 'tanaka@maruhachi.example',
        roleId: 'accounting',
        lastLoginAt: '2026-11-20T17:48:00',
        status: 'active',
    },
    {
        id: 'ito',
        name: '伊藤 さくら',
        email: 'ito@maruhachi.example',
        roleId: 'counter-staff',
        lastLoginAt: null,
        status: 'invited',
    },
]
