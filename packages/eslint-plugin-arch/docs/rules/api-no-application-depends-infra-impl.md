# api-no-application-depends-infra-impl

application 層は infrastructure の具体実装に直接依存しない。

```ts
// NG
import { createInMemoryTodoRepository } from '../../infrastructure/repositories/InMemoryTodoRepository'

// OK
import type { ITodoRepository } from '../../domain/interfaces/ITodoRepository'
```

## 直し方

`domain/interfaces/` に契約を定義し、`di/container.ts` から infrastructure 実装を注入する。
