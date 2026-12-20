import { CheckboxField } from '~/features/shared/components/FormFields'
import { Table, td, th } from '~/features/shared/components/Table'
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
        <Table label={`「${roleName}」の権限`}>
            <thead>
                <tr>
                    <th className={th}>機能</th>
                    {PERMISSION_ACTIONS.map((action) => (
                        <th key={action.key} className={`${th} w-1/4 text-center`}>
                            {action.label}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {PERMISSION_FEATURES.map((feature) => (
                    <tr key={feature.key}>
                        <td className={td}>{feature.label}</td>
                        {PERMISSION_ACTIONS.map((action) => (
                            <td key={action.key} className={`${td} text-center`}>
                                <CheckboxField
                                    ariaLabel={`${feature.label}の${action.label}`}
                                    checked={permissions[feature.key][action.key]}
                                    onChange={() => onToggle(feature.key, action.key)}
                                />
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </Table>
    )
}
