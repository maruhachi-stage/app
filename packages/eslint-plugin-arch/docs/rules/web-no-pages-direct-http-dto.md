# web-no-pages-direct-http-dto

`pages/` と `components/` は `api/http` や `api/dto` を直接参照しない。

```ts
// NG
import type { TodoDto } from '../api/dto/todo-dto'

// OK
import type { TodoQueryApi } from '../api/contracts/todo-query-api'
```

## 直し方

`api/contracts` と `model` 経由で型・API を受け取り、http 実装の生成・注入は `routes/` に集約する。
