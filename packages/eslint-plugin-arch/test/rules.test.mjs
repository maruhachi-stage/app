import test, { describe, it } from 'node:test'
import { RuleTester } from 'eslint'
import tsParser from '@typescript-eslint/parser'
import plugin from '../src/index.js'

RuleTester.describe = describe
RuleTester.it = it

const tester = new RuleTester({
  languageOptions: {
    parser: tsParser,
    parserOptions: { ecmaVersion: 2022, sourceType: 'module', ecmaFeatures: { jsx: true } },
  },
})

const { rules } = plugin

tester.run('api-no-domain-depends-infra', rules['api-no-domain-depends-infra'], {
  valid: [
    {
      code: "import type { Todo } from './Todo';",
      filename: '/repo/src/domain/interfaces/ITodoRepository.ts',
    },
    {
      code: "import { rule } from './my-application-helper';",
      filename: '/repo/src/domain/entities/Todo.ts',
    },
  ],
  invalid: [
    {
      code: "import type { Context } from 'hono';",
      filename: '/repo/src/domain/entities/Todo.ts',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: "import type { TodoDTO } from '../../application/dto/TodoDTO';",
      filename: '/repo/src/domain/entities/Todo.ts',
      errors: [{ messageId: 'violation' }],
    },
  ],
})

tester.run(
  'api-no-application-depends-infra-impl',
  rules['api-no-application-depends-infra-impl'],
  {
    valid: [
      {
        code: "import type { ITodoRepository } from '../../domain/interfaces/ITodoRepository';",
        filename: '/repo/src/application/services/TodoService.ts',
      },
    ],
    invalid: [
      {
        code: "import { repo } from '../../infrastructure/repositories/InMemoryTodoRepository';",
        filename: '/repo/src/application/services/TodoService.ts',
        errors: [{ messageId: 'violation' }],
      },
    ],
  },
)

tester.run('api-no-dto-in-repository', rules['api-no-dto-in-repository'], {
  valid: [
    {
      code: "import type { Todo } from '../entities/Todo';",
      filename: '/repo/src/domain/interfaces/ITodoRepository.ts',
    },
  ],
  invalid: [
    {
      code: "import type { TodoCreateRequestDTO } from '../../application/dto/TodoDTO';",
      filename: '/repo/src/domain/interfaces/ITodoRepository.ts',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: "import type { TodoDTO } from '../../application/dto/TodoDTO';",
      filename: '/repo/src/infrastructure/repositories/InMemoryTodoRepository.ts',
      errors: [{ messageId: 'violation' }],
    },
  ],
})

tester.run('api-controller-only-valid', rules['api-controller-only-valid'], {
  valid: [
    {
      code: "const body = c.req.valid('json');",
      filename: '/repo/src/presentation/controllers/TodoController.ts',
    },
  ],
  invalid: [
    {
      code: 'const r = schema.safeParse(raw);',
      filename: '/repo/src/presentation/controllers/TodoController.ts',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: 'const q = c.req.query("id");',
      filename: '/repo/src/presentation/controllers/TodoController.ts',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: 'const s = z.object({ id: z.string() });',
      filename: '/repo/src/presentation/controllers/TodoController.ts',
      errors: [{ messageId: 'violation' }],
    },
  ],
})

tester.run('api-no-string-error-match', rules['api-no-string-error-match'], {
  valid: [
    {
      code: 'if (e instanceof TodoNotFoundError) {}',
      filename: '/repo/src/presentation/controllers/TodoController.ts',
    },
    {
      code: "expect(err.message === 'ok').toBe(true);",
      filename: '/repo/test/todo.test.ts',
    },
  ],
  invalid: [
    {
      code: "if (e.message === 'not found') {}",
      filename: '/repo/src/presentation/controllers/TodoController.ts',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: "if (e.message.includes('UNIQUE')) {}",
      filename: '/repo/src/infrastructure/repositories/TodoRepo.ts',
      errors: [{ messageId: 'violation' }],
    },
  ],
})

tester.run('api-no-direct-db-in-presentation', rules['api-no-direct-db-in-presentation'], {
  valid: [
    {
      code: "import type { TodoId1DTO } from '../../application/dto/TodoId1DTO';",
      filename: '/repo/src/presentation/controllers/TodoController.ts',
    },
  ],
  invalid: [
    {
      code: "import { drizzle } from 'drizzle-orm/d1';",
      filename: '/repo/src/presentation/controllers/TodoController.ts',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: "import { getDb } from '../../infrastructure/db/getDb';",
      filename: '/repo/src/presentation/routes/todos.ts',
      errors: [{ messageId: 'violation' }],
    },
  ],
})

tester.run('web-no-pages-direct-http-dto', rules['web-no-pages-direct-http-dto'], {
  valid: [
    {
      code: "import type { TodoQueryApi } from '../api/contracts/todo-query-api';",
      filename: '/repo/app/features/todos/pages/TodoListPage.tsx',
    },
  ],
  invalid: [
    {
      code: "import { createHttpTodoQueryApi } from '../api/http/http-todo-query-api';",
      filename: '/repo/app/features/todos/pages/TodoListPage.tsx',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: "import type { TodoDto } from '../api/dto/todo-dto';",
      filename: '/repo/app/features/todos/components/TodoList.tsx',
      errors: [{ messageId: 'violation' }],
    },
  ],
})

tester.run('web-no-hooks-direct-http', rules['web-no-hooks-direct-http'], {
  valid: [
    {
      code: "import type { TodoQueryApi } from '../api/contracts/todo-query-api';",
      filename: '/repo/app/features/todos/hooks/useTodoList.ts',
    },
  ],
  invalid: [
    {
      code: "import { createHttpTodoQueryApi } from '../api/http/http-todo-query-api';",
      filename: '/repo/app/features/todos/hooks/useTodoList.ts',
      errors: [{ messageId: 'violation' }],
    },
  ],
})

tester.run('web-no-model-react-import', rules['web-no-model-react-import'], {
  valid: [
    {
      code: 'export type Todo = { id: number };',
      filename: '/repo/app/features/todos/model/todo.ts',
    },
  ],
  invalid: [
    {
      code: "import { useState } from 'react';",
      filename: '/repo/app/features/todos/model/todo.ts',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: "import { useLoaderData } from 'react-router';",
      filename: '/repo/app/features/todos/model/todo.ts',
      errors: [{ messageId: 'violation' }],
    },
  ],
})

tester.run('web-no-cross-feature-deep-import', rules['web-no-cross-feature-deep-import'], {
  valid: [
    {
      code: "import type { Todo } from '~/features/todos';",
      filename: '/repo/app/features/other/pages/OtherPage.tsx',
    },
    {
      code: "import type { Todo } from '~/features/todos/model/todo';",
      filename: '/repo/app/features/todos/hooks/useTodoList.ts',
    },
  ],
  invalid: [
    {
      code: "import type { Todo } from '~/features/todos/model/todo';",
      filename: '/repo/app/features/other/pages/OtherPage.tsx',
      errors: [{ messageId: 'violation' }],
    },
  ],
})

tester.run('web-no-routes-logic', rules['web-no-routes-logic'], {
  valid: [
    {
      code: 'export default function Index() { return null; }',
      filename: '/repo/app/routes/main/index.tsx',
    },
  ],
  invalid: [
    {
      code: "export async function clientLoader() { return fetch('/todos'); }",
      filename: '/repo/app/routes/main/index.tsx',
      errors: [{ messageId: 'violation' }],
    },
  ],
})

tester.run('web-components-tsx-only', rules['web-components-tsx-only'], {
  valid: [
    {
      code: "export { Button } from './Button.js';",
      filename: '/repo/app/components/ui/index.ts',
    },
    {
      code: 'export const id = <T,>(x: T) => x;',
      filename: '/repo/app/features/todos/components/TodoList.tsx',
    },
  ],
  invalid: [
    {
      code: 'export const label = "x";',
      filename: '/repo/app/features/todos/components/display-helper.ts',
      errors: [{ messageId: 'violation' }],
    },
  ],
})

tester.run('web-no-direct-mock-in-page', rules['web-no-direct-mock-in-page'], {
  valid: [
    {
      code: "import { helper } from '../model/mock-helper';",
      filename: '/repo/app/features/todos/pages/TodoListPage.tsx',
    },
    {
      code: "import { createMockTodoQueryApi } from '~/features/todos/mock/mock-todo-query-api';",
      filename: '/repo/app/routes/main/index.tsx',
    },
  ],
  invalid: [
    {
      code: "import { createMockTodoQueryApi } from '../mock/mock-todo-query-api';",
      filename: '/repo/app/features/todos/pages/TodoListPage.tsx',
      errors: [{ messageId: 'violation' }],
    },
  ],
})

tester.run('web-no-ui-depends-feature', rules['web-no-ui-depends-feature'], {
  valid: [
    {
      code: "import type { ButtonHTMLAttributes } from 'react';",
      filename: '/repo/app/components/ui/Button.tsx',
    },
  ],
  invalid: [
    {
      code: "import type { Todo } from '~/features/todos';",
      filename: '/repo/app/components/ui/Button.tsx',
      errors: [{ messageId: 'violation' }],
    },
  ],
})

tester.run('web-no-app-hooks', rules['web-no-app-hooks'], {
  valid: [
    {
      code: 'export function useTodo() {}',
      filename: '/repo/app/features/todos/hooks/useTodo.ts',
    },
  ],
  invalid: [
    {
      code: 'export function useShared() {}',
      filename: '/repo/app/hooks/useShared.ts',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: "import { useShared } from '~/hooks/useShared';",
      filename: '/repo/app/features/todos/pages/TodoListPage.tsx',
      errors: [{ messageId: 'violation' }],
    },
  ],
})

tester.run('web-no-app-types', rules['web-no-app-types'], {
  valid: [
    {
      code: 'export type Todo = { id: number };',
      filename: '/repo/app/features/todos/model/todo.ts',
    },
  ],
  invalid: [
    {
      code: 'export type Shared = { id: number };',
      filename: '/repo/app/types/shared.ts',
      errors: [{ messageId: 'violation' }],
    },
  ],
})

tester.run('web-no-app-utils', rules['web-no-app-utils'], {
  valid: [
    {
      code: 'export const cn = () => "";',
      filename: '/repo/app/lib/cn.ts',
    },
  ],
  invalid: [
    {
      code: 'export const x = 1;',
      filename: '/repo/app/utils/x.ts',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: "import { x } from '~/utils/x';",
      filename: '/repo/app/features/todos/pages/TodoListPage.tsx',
      errors: [{ messageId: 'violation' }],
    },
  ],
})

tester.run('web-no-lib-bloat', rules['web-no-lib-bloat'], {
  valid: [
    {
      code: "import { apiGet } from '~/lib/api-client';",
      filename: '/repo/app/features/todos/api/http/http-todo-query-api.ts',
    },
    {
      code: 'export const apiGet = () => {};',
      filename: '/repo/app/lib/api-client.ts',
    },
  ],
  invalid: [
    {
      code: 'export const extra = 1;',
      filename: '/repo/app/lib/extra-helper.ts',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: "import { extra } from '../lib/extra-helper';",
      filename: '/repo/app/routes/main/index.tsx',
      errors: [{ messageId: 'violation' }],
    },
  ],
})

tester.run('web-no-config-bloat', rules['web-no-config-bloat'], {
  valid: [
    {
      code: 'export const env = {};',
      filename: '/repo/app/config/env.ts',
    },
  ],
  invalid: [
    {
      code: 'export const permissions = {};',
      filename: '/repo/app/config/permissions.ts',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: "import { permissions } from '~/config/permissions';",
      filename: '/repo/app/routes/main/index.tsx',
      errors: [{ messageId: 'violation' }],
    },
  ],
})

tester.run('common-no-deep-relative', rules['common-no-deep-relative'], {
  valid: [
    {
      code: "import type { Todo } from '~/features/todos/model/todo';",
      filename: '/repo/app/features/todos/pages/TodoListPage.tsx',
    },
    {
      code: "import type { Todo } from '../../domain/entities/Todo';",
      filename: '/repo/src/application/services/TodoService.ts',
    },
  ],
  invalid: [
    {
      code: "import type { Todo } from '../../model/todo';",
      filename: '/repo/app/features/todos/pages/TodoListPage.tsx',
      errors: [{ messageId: 'violation' }],
    },
  ],
})

tester.run('common-require-import-type', rules['common-require-import-type'], {
  valid: [
    {
      code: "import type { TodoDTO } from '../../application/dto/TodoDTO';",
      filename: '/repo/src/presentation/openapi/todos.ts',
    },
    {
      code: "import { createTodo } from './TodoService';",
      filename: '/repo/src/index.ts',
    },
  ],
  invalid: [
    {
      code: "import { TodoDTO } from '../../application/dto/TodoDTO';",
      filename: '/repo/src/presentation/openapi/todos.ts',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: "import { type Todo } from '../model/todo';",
      filename: '/repo/app/features/todos/hooks/useTodoList.ts',
      errors: [{ messageId: 'violation' }],
    },
  ],
})

test('all 21 rules are registered in configs.recommended', () => {
  const ruleNames = Object.keys(rules)
  if (ruleNames.length !== 21) {
    throw new Error(`Expected 21 rules, got ${ruleNames.length}`)
  }
  for (const name of ruleNames) {
    if (plugin.configs.recommended.rules[`arch/${name}`] !== 'error') {
      throw new Error(`Missing recommended rule config for arch/${name}`)
    }
  }
})
