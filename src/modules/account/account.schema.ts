import { Type, type Static } from 'typebox'

export const CreateAccountRequest = Type.Object({
  name: Type.String({ minLength: 1, maxLength: 100 }),
  openingBalance: Type.Optional(Type.Number({ minimum: 0 }))
})

export type CreateAccountRequest = Static<typeof CreateAccountRequest>

export const AccountResponse = Type.Object({
  id: Type.String(),
  name: Type.String(),
  openingBalance: Type.Number(),
  isActive: Type.Boolean(),
  createdAt: Type.String({ format: 'date-time' })
})

export type AccountResponse = Static<typeof AccountResponse>

export const AccountListQuery = Type.Object({
  page: Type.Optional(Type.Integer({ minimum: 1, default: 1 })),
  limit: Type.Optional(Type.Integer({ minimum: 1, maximum: 100, default: 10 }))
})

export type AccountListQuery = Static<typeof AccountListQuery>

export const AccountListResponse = Type.Object({
  data: Type.Array(AccountResponse),
  total: Type.Integer(),
  page: Type.Integer(),
  limit: Type.Integer()
})

export type AccountListResponse = Static<typeof AccountListResponse>

export const AccountParams = Type.Object({
  id: Type.String({ pattern: '^[0-9]+$' })
})

export type AccountParams = Static<typeof AccountParams>
