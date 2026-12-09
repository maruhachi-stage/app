# web-no-dto-outside-mappers

DTO に触れてよいのは `api/mappers/` と `api/http/` だけ。pages・components・hooks・model・mock は DTO を知らない。

```text
// NG: import type { TodoDto } from '~/features/todos/api/dto/todo-dto';
// OK: import type { Todo } from '~/features/todos/model/todo';
```

## 直し方

外部形式は `api/http/` で受け、`api/mappers/` で model に変換し、以降は model 型だけを流す。
