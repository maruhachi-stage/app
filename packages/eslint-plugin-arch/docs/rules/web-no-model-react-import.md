# web-no-model-react-import

`model/` は React / React Router に依存しない純粋な層に保つ。

```ts
// NG
import { useState } from 'react';

// OK
export function isValidTitle(title: string): boolean { ... }
```

## 直し方

UI 表示や状態管理は `components/` / `pages/` / `hooks/` へ、DTO 変換は `api/mappers/` へ移す。
