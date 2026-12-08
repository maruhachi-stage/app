# web-no-pages-direct-http

`pages/` と `components/` は `api/http` を直接参照しない。

```ts
// NG
import { createHttpTodoQueryApi } from '../api/http/http-todo-query-api'

// OK
import type { TodoQueryApi } from '../api/contracts/todo-query-api'
```

## 直し方

`api/contracts` と `model` 経由で型・API を受け取り、http 実装の生成・注入は `routes/` に集約する。DTO の参照禁止は `web-no-dto-outside-mappers` が受け持つ。
