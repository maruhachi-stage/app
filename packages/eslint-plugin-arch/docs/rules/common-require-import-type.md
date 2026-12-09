# common-require-import-type

型のみの import は `import type` に統一する。

```ts
// NG
import { type Todo } from '~/features/todos/model/todo'

// OK
import type { Todo } from '~/features/todos/model/todo'
```

## 直し方

`verbatimModuleSyntax` と合わせて、型のみの import 文を `import type` にする。
