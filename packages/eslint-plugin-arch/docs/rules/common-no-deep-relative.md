# common-no-deep-relative

`app/` 配下の深い相対 import（`../../`）を禁止し、`~/` alias に統一する（Web のみ）。

```ts
// NG
import type { Todo } from '../../model/todo'

// OK
import type { Todo } from '~/features/todos/model/todo'
```

## 直し方

同一ディレクトリ外の参照は `~/` からの絶対パス import に書き換える。
