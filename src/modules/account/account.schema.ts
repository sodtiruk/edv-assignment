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

export const AccountListResponse = Type.Array(AccountResponse)

export type AccountListResponse = Static<typeof AccountListResponse>

export const AccountParams = Type.Object({
  id: Type.String({ pattern: '^[0-9]+$' })
})

export type AccountParams = Static<typeof AccountParams>
