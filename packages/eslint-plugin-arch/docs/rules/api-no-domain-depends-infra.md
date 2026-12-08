# api-no-domain-depends-infra

domain 層を application / infrastructure / presentation / FW から独立に保つ。

```ts
// NG
import type { Context } from 'hono'

// OK
export type ITodoRepository = { list(): Promise<Todo[]> }
```

## 直し方

他層・FW への import を外し、外部依存が必要な場合は `domain/interfaces/` に契約を置いて DI で注入する。
