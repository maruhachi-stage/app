import {
    PERMISSION_ACTIONS,
    PERMISSION_FEATURES,
    type PermissionAction,
    type PermissionFeature,
    type PermissionMatrix,
} from '~/features/settings/model/role'

type PermissionTableProps = {
    roleName: string
    permissions: PermissionMatrix
    onToggle: (feature: PermissionFeature, action: PermissionAction) => void
}

export function PermissionTable({ roleName, permissions, onToggle }: PermissionTableProps) {
    return (
        <div className="admin-table-wrap">
            <table className="admin-table">
                <caption className="sr-only">「{roleName}」の権限</caption>
                <thead>
                    <tr>
                        <th>機能</th>
                        {PERMISSION_ACTIONS.map((action) => (
                            <th key={action.key} className="w-1/4 text-center">
                                {action.label}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {PERMISSION_FEATURES.map((feature) => (
                        <tr key={feature.key}>
                            <td className="font-bold">{feature.label}</td>
                            {PERMISSION_ACTIONS.map((action) => (
                                <td key={action.key} className="text-center">
                                    <input
                                        type="checkbox"
                                        aria-label={`${feature.label}の${action.label}`}
                                        checked={permissions[feature.key][action.key]}
                                        onChange={() => onToggle(feature.key, action.key)}
                                        className="size-4.5 cursor-pointer align-middle"
                                    />
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
