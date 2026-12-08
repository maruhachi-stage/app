# web-no-cross-feature-deep-import

他 feature の内部（`model/`, `api/`, `hooks/` 等）を直接参照しない。

```ts
// NG
import type { Todo } from '~/features/todos/model/todo'

// OK
import type { Todo } from '~/features/todos'
```

## 直し方

対象 feature の公開 `index.ts` から再エクスポートして参照する。domain を持たない UI 部品は `app/components/ui/` へ移す。
