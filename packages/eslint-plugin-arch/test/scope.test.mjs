import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import plugin from '../src/index.js'

const { rules } = plugin
const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')

/** ルールがそのファイルを検査対象にしているか (create() が空のvisitorを返さないか) */
const inScope = (ruleName, filename) =>
  Object.keys(rules[ruleName].create({ filename, report: () => {} })).length > 0

// templates/ を持つキットと apps/ を持つアプリの両方で同じテストを通す
const firstExisting = (candidates) =>
  candidates.map((path) => join(repoRoot, path)).find(existsSync)
const apiFixture = firstExisting([
  'templates/api/src/application/services/TodoService.ts',
  'apps/api/src/application/services/auth-service.ts',
])
const webFixture = firstExisting([
  'templates/web/app/features/todos/hooks/useTodoList.ts',
  'apps/user/app/features/auth/hooks/useAuth.ts',
])

const API_SERVICE = '/repo/src/application/services/TodoService.ts'
const API_DOMAIN = '/repo/src/domain/entities/Todo.ts'
const API_CONTROLLER = '/repo/src/presentation/controllers/TodoController.ts'
const API_REPOSITORY = '/repo/src/infrastructure/repositories/InMemoryTodoRepository.ts'
const API_ROUTE = '/repo/src/presentation/routes/todos.ts'
const API_TEST = '/repo/test/todo.test.ts'
const WEB_PAGE = '/repo/app/features/todos/pages/TodoListPage.tsx'
const WEB_HOOK = '/repo/app/features/todos/hooks/useTodoList.ts'
const WEB_MODEL = '/repo/app/features/todos/model/todo.ts'
const WEB_COMPONENT = '/repo/app/features/todos/components/TodoList.tsx'
const WEB_UI = '/repo/app/components/ui/Button.tsx'
const WEB_CONTRACT = '/repo/app/features/todos/api/contracts/todo-query-api.ts'
const WEB_ROUTE = '/repo/app/routes/main/index.tsx'
const WEB_COMPONENT_TS = '/repo/app/components/ui/helpers.ts'
const WEB_APP_HOOKS = '/repo/app/hooks/useThing.ts'
const WEB_APP_TYPES = '/repo/app/types/shared.ts'
const WEB_APP_UTILS = '/repo/app/utils/format.ts'
const WEB_APP_LIB = '/repo/app/lib/api-client.ts'
const WEB_APP_CONFIG = '/repo/app/config/env.ts'

// in: 検査対象になるパス / out: 対象外になるパス (visitorを常に返すルールは out を省略)
const SCOPE = {
  'api-no-domain-depends-infra': { in: [API_DOMAIN], out: [API_SERVICE] },
  'api-no-application-depends-infra-impl': { in: [API_SERVICE], out: [API_DOMAIN] },
  'api-no-dto-in-repository': { in: [API_REPOSITORY], out: [API_SERVICE] },
  'api-controller-only-valid': { in: [API_CONTROLLER], out: [API_ROUTE] },
  'api-no-string-error-match': { in: [API_SERVICE], out: [API_TEST] },
  'api-no-direct-db-in-presentation': { in: [API_CONTROLLER], out: [API_SERVICE] },
  'web-no-pages-direct-http': { in: [WEB_PAGE, WEB_COMPONENT], out: [WEB_HOOK] },
  'web-no-hooks-direct-http': { in: [WEB_HOOK], out: [WEB_PAGE] },
  'web-no-model-react-import': { in: [WEB_MODEL], out: [WEB_PAGE] },
  'web-no-cross-feature-internal': { in: [WEB_PAGE, WEB_HOOK], out: [WEB_UI] },
  'web-hooks-file-naming': { in: [WEB_HOOK], out: [WEB_PAGE] },
  'web-mappers-pure': {
    in: ['/repo/app/features/todos/api/mappers/todo-mappers.ts'],
    out: [WEB_HOOK],
  },
  'web-no-dto-outside-mappers': {
    in: [WEB_PAGE, WEB_HOOK],
    out: ['/repo/app/features/todos/api/mappers/todo-mappers.ts'],
  },
  'web-no-routes-logic': { in: [WEB_ROUTE], out: [WEB_PAGE] },
  'web-components-tsx-only': { in: [WEB_COMPONENT_TS], out: [WEB_COMPONENT] },
  'web-components-ui-only': {
    in: ['/repo/app/components/Button.tsx'],
    out: [WEB_UI, '/repo/app/components/index.ts'],
  },
  'web-no-barrel-file': {
    in: ['/repo/app/components/ui/index.ts', '/repo/app/features/todos/model/index.ts'],
    out: ['/repo/app/routes/main/index.tsx', WEB_COMPONENT, WEB_UI],
  },
  // Tailwind はアプリ側の関心なので、web アプリの app/ 配下だけを見る
  'web-no-arbitrary-spacing': {
    in: [WEB_PAGE, WEB_COMPONENT],
    out: [API_SERVICE, '/repo/src/components/Card.tsx'],
  },
  'web-no-feature-root-code': {
    in: ['/repo/app/features/todos/index.ts'],
    out: [WEB_HOOK, WEB_PAGE, WEB_MODEL],
  },
  'web-no-direct-mock-in-page': { in: [WEB_PAGE, WEB_HOOK], out: [WEB_CONTRACT] },
  'web-no-ui-depends-feature': { in: [WEB_UI], out: [WEB_COMPONENT] },
  'web-no-app-hooks': { in: [WEB_APP_HOOKS] },
  'web-no-app-types': { in: [WEB_APP_TYPES], out: [WEB_MODEL] },
  'web-no-app-utils': { in: [WEB_APP_UTILS] },
  'web-no-lib-bloat': { in: [WEB_APP_LIB] },
  'web-no-config-bloat': { in: [WEB_APP_CONFIG] },
  'common-no-deep-relative': {
    in: [WEB_PAGE],
    out: ['/repo/src/application/services/TodoService.ts'],
  },
  'common-require-import-type': { in: [API_SERVICE, WEB_PAGE] },
  'common-no-as-any': { in: [API_SERVICE, WEB_PAGE] },
}

describe('スコープ判定', () => {
  for (const [ruleName, { in: inside, out = [] }] of Object.entries(SCOPE)) {
    it(`${ruleName} の対象範囲`, () => {
      for (const filename of inside) {
        assert.equal(inScope(ruleName, filename), true, `${filename} は対象にすべき`)
      }
      for (const filename of out) {
        assert.equal(inScope(ruleName, filename), false, `${filename} は対象にすべきでない`)
      }
    })
  }

  it('全ルールがスコープ表に載っている', () => {
    assert.deepEqual(Object.keys(rules).sort(), Object.keys(SCOPE).sort())
  })

  // 親ディレクトリ名が app のリポジトリで、api のファイルが web ルールに誤爆していた回帰
  it('親ディレクトリ名が app でも api のファイルを web ルールに誤爆させない', () => {
    const apiFile = '/home/u/app/apps/api/src/presentation/controllers/TodoController.ts'
    assert.equal(inScope('common-no-deep-relative', apiFile), false)
    assert.equal(inScope('api-controller-only-valid', apiFile), true)
    assert.equal(inScope('api-no-string-error-match', apiFile), true)
  })

  // 実在するディレクトリでは最寄りの package.json をルートにする
  it('実パスではアプリの package.json を基準に判定する', () => {
    assert.ok(apiFixture && webFixture, 'フィクスチャが見つからない')
    assert.equal(inScope('web-no-hooks-direct-http', webFixture), true)
    assert.equal(inScope('api-no-application-depends-infra-impl', apiFixture), true)
    assert.equal(inScope('common-no-deep-relative', apiFixture), false)
    assert.equal(inScope('common-no-deep-relative', webFixture), true)
  })

  it('package.json を持たない仮想パスでも src/ と app/ の手前をルートにする', () => {
    assert.equal(
      inScope('api-no-domain-depends-infra', '/virtual/src/domain/entities/Todo.ts'),
      true,
    )
    assert.equal(
      inScope('api-no-domain-depends-infra', '/virtual/app/features/a/model/b.ts'),
      false,
    )
    assert.equal(inScope('web-no-model-react-import', '/virtual/app/features/a/model/b.ts'), true)
    assert.equal(
      inScope('web-no-model-react-import', '/virtual/src/domain/entities/Todo.ts'),
      false,
    )
  })
})
