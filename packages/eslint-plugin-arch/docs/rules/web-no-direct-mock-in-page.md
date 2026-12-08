# web-no-direct-mock-in-page

## なぜ落とすか

mock生成がpage/hooksに分散すると切替点が追えない。

## 悪い例

page内でcreateMockする。

## 良い例

routeで生成してprops注入する。

## 直し方

pageのmock importを消し、propsで受け取れ。
