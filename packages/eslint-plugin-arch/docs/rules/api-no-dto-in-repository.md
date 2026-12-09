# api-no-dto-in-repository

Repository の契約と実装は HTTP DTO に依存しない。

```ts
// NG
import type { TodoCreateRequestDTO } from '../../application/dto/TodoDTO'

// OK
import type { Todo } from '../../domain/entities/Todo'
```

## 直し方

Repository の入出力を domain 型に変更し、DTO ⇔ domain 変換は `application/services/` で行う。
