import { Type, type Static } from 'typebox'

export const CreateTransactionRequest = Type.Object({
  accountId: Type.String({ pattern: '^[0-9]+$' }),
  categoryId: Type.String({ pattern: '^[0-9]+$' }),
  amount: Type.Number({ minimum: 0.01 }),
  txnDate: Type.String({ format: 'date' }),
  note: Type.Optional(Type.String({ maxLength: 255 }))
})

export type CreateTransactionRequest = Static<typeof CreateTransactionRequest>

export const TransactionResponse = Type.Object({
  id: Type.String(),
  accountId: Type.String(),
  categoryId: Type.String(),
  amount: Type.Number(),
  txnDate: Type.String({ format: 'date' }),
  note: Type.Union([Type.String(), Type.Null()]),
  createdAt: Type.String({ format: 'date-time' }),
  updatedAt: Type.String({ format: 'date-time' })
})

export type TransactionResponse = Static<typeof TransactionResponse>

export const TransactionListQuery = Type.Object({
  page: Type.Optional(Type.Integer({ minimum: 1, default: 1 })),
  limit: Type.Optional(Type.Integer({ minimum: 1, maximum: 100, default: 10 }))
})

export type TransactionListQuery = Static<typeof TransactionListQuery>

export const TransactionListResponse = Type.Object({
  data: Type.Array(TransactionResponse),
  total: Type.Integer(),
  page: Type.Integer(),
  limit: Type.Integer()
})

export type TransactionListResponse = Static<typeof TransactionListResponse>

export const TransactionParams = Type.Object({
  id: Type.String({ pattern: '^[0-9]+$' })
})

export type TransactionParams = Static<typeof TransactionParams>
