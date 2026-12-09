# web-no-hooks-direct-http

`hooks/` は具体的な `api/http` 実装に直接依存しない。

```ts
// NG
import { createHttpTodoQueryApi } from '../api/http/http-todo-query-api'

// OK
import type { TodoQueryApi } from '../api/contracts/todo-query-api'
```

## 直し方

`api/contracts` の型を引数で受け取り、実装（http / mock）の差し替えを保てるようにする。
