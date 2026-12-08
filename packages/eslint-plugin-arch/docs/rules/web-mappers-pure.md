# web-mappers-pure

`api/mappers/` は DTO⇔model の純粋変換だけを置く。React・react-router・api/http・api-client・mock・`fetch`・storage は使わない。

```text
// NG: import { useState } from 'react';
// OK: import type { TodoDto } from '../dto/todo-dto';
```

## 直し方

通信は `api/http/`、状態は `hooks/` へ移す。mappers は入力から出力を計算するだけにする。
