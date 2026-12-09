# web-no-arbitrary-spacing

余白・間隔（`p` `m` `gap` `space`）を任意 px 値で書かない。spacing スケールに揃える。

```text
// NG: pb-[76px]  gap-[12px]  md:mt-[10px]
// OK: pb-19      gap-3        md:mt-2.5
```

## 直し方

`4px = 1` として `n / 4` に読み替える（`76px` は `19`、`10px` は `2.5`）。`--fix` で自動変換できる。寸法・位置（`h-[520px]`、`max-w-[940px]`、`top-[15px]`）と文字サイズ（`text-[10px]`）はレイアウトの実寸なので対象外。
