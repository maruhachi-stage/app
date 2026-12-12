import { ErrorCode } from '#domain/errors/appError.js'
import { anyData, ref } from './route-definition.js'
import { apiRoutes } from './routes.js'
import { dtoComponents } from './schemas.js'

type JsonObject = Record<string, unknown>

const apiResponse = (data: JsonObject) => ({
  type: 'object',
  required: ['data', 'meta'],
  properties: { data, meta: ref('Meta') },
})

const errorResponse = {
  description: 'エラー',
  content: { 'application/json': { schema: ref('ErrorResponse') } },
}

const pathItems: Record<string, JsonObject> = {
  '/api/openapi.json': {
    get: {
      operationId: 'getOpenApiDocument',
      summary: 'OpenAPI JSONを取得する',
      tags: ['Health'],
      responses: { 200: { description: 'OpenAPI 3.0.3 JSON' } },
    },
  },
  '/api/docs': {
    get: {
      operationId: 'getSwaggerUi',
      summary: 'Swagger UIを表示する',
      tags: ['Health'],
      responses: { 200: { description: 'Swagger UI HTML' } },
    },
  },
}

for (const route of apiRoutes) {
  const path = route.path.replace(/:(\w+)/g, '{$1}')
  const operations = (pathItems[path] ??= {})
  operations[route.method] = {
    operationId: route.operationId,
    summary: route.summary,
    tags: route.tags,
    ...(route.parameters ? { parameters: route.parameters } : {}),
    ...(route.requestBody ? { requestBody: route.requestBody } : {}),
    responses: {
      [route.status ?? 200]: {
        description: '成功',
        content: {
          'application/json': {
            schema:
              route.enveloped === false
                ? (route.response ?? anyData)
                : apiResponse(route.response ?? anyData),
          },
        },
      },
      400: errorResponse,
      401: errorResponse,
      404: errorResponse,
      500: errorResponse,
      default: errorResponse,
    },
  }
}

export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: '丸八ステージ API',
    version: '1.0.0',
    description: 'apiの実装ルートから生成したAPI仕様です。',
  },
  servers: [{ url: '/', description: '同一オリジン（Pages / wrangler dev）' }],
  tags: [
    { name: 'Health', description: 'ヘルスチェック' },
    { name: 'Auth', description: '認証' },
    { name: 'Members', description: '会員' },
    { name: 'Movies', description: '映画' },
    { name: 'Stages', description: '舞台・イベント' },
    { name: 'Reservations', description: '予約' },
    { name: 'Screens', description: 'スクリーン' },
    { name: 'Products', description: '商品' },
    { name: 'POS', description: 'POS' },
    { name: 'Staff', description: 'スタッフ認証・スタッフ画面' },
    { name: 'Config', description: '設定' },
  ],
  paths: pathItems,
  components: {
    schemas: {
      Meta: {
        type: 'object',
        required: ['requestId'],
        properties: { requestId: { type: 'string' } },
      },
      ErrorResponse: {
        type: 'object',
        required: ['error', 'meta'],
        properties: {
          error: {
            type: 'object',
            required: ['code', 'message'],
            properties: {
              code: { type: 'string', enum: Object.values(ErrorCode) },
              message: { type: 'string' },
              details: {},
            },
          },
          meta: ref('Meta'),
        },
      },
      ...dtoComponents,
      Member: {
        type: 'object',
        required: ['id', 'email'],
        properties: {
          id: { type: 'integer' },
          email: { type: 'string', format: 'email' },
          name: { type: 'string', nullable: true },
        },
      },
      Movie: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          title: { type: 'string' },
          description: { type: 'string' },
          durationMin: { type: 'integer' },
          status: { type: 'string' },
          thumbnailUrl: { type: 'string', nullable: true },
        },
      },
      MovieList: { type: 'object', properties: { items: { type: 'array', items: ref('Movie') } } },
      MovieSchedules: {
        type: 'object',
        properties: { movie: ref('Movie'), schedules: { type: 'array', items: ref('Schedule') } },
      },
      Stage: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          type: { type: 'string' },
          title: { type: 'string' },
          description: { type: 'string' },
          durationMin: { type: 'integer' },
          status: { type: 'string' },
        },
      },
      StageList: { type: 'object', properties: { items: { type: 'array', items: ref('Stage') } } },
      StageSchedules: {
        type: 'object',
        properties: { stage: ref('Stage'), schedules: { type: 'array', items: ref('Schedule') } },
      },
      Schedule: {
        type: 'object',
        properties: {
          scheduleId: { type: 'integer' },
          startsAt: { type: 'string', format: 'date-time' },
          endsAt: { type: 'string', format: 'date-time' },
          screenName: { type: 'string' },
          remainingSeats: { type: 'integer' },
          totalSeats: { type: 'integer' },
        },
      },
      SeatMap: { type: 'object', additionalProperties: true },
      Quote: { type: 'object', additionalProperties: true },
      ReservationHold: {
        type: 'object',
        properties: {
          reservationCode: { type: 'string' },
          expiresAt: { type: 'string', format: 'date-time' },
        },
      },
      Reservation: { type: 'object', additionalProperties: true },
      ReservationList: {
        type: 'object',
        properties: { items: { type: 'array', items: ref('Reservation') } },
      },
      Config: {
        type: 'object',
        properties: { tickets: { type: 'array', items: { type: 'object' } } },
      },
    },
  },
} as const
