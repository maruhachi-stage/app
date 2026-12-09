# api-no-direct-db-in-presentation

presentation 層で DB / Drizzle を直接操作しない。

```ts
// NG
import { drizzle } from 'drizzle-orm/d1'

// OK
const todos = await service.list()
```

## 直し方

DB 操作は `application/services/` + `domain/interfaces/` + `infrastructure/repositories/` 経由に分離する。
