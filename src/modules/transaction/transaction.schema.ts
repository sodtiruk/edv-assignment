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

export const SummaryQuery = Type.Object({
  year: Type.Integer({ minimum: 2000, maximum: 2100 }),
  month: Type.Integer({ minimum: 1, maximum: 12 }),
  category_id: Type.Optional(Type.String()),
  account_id: Type.Optional(Type.String())
})

export type SummaryQuery = Static<typeof SummaryQuery>

export const SummaryResponse = Type.Object({
  period: Type.Object({
    start: Type.String({ format: 'date' }),
    end: Type.String({ format: 'date' })
  }),
  filters: Type.Object({
    category_id: Type.Union([Type.Integer(), Type.Null()]),
    account_id: Type.Union([Type.Integer(), Type.Null()])
  }),
  totals: Type.Object({
    income: Type.Number(),
    expense: Type.Number(),
    net: Type.Number()
  }),
  by_category: Type.Array(Type.Object({
    category_id: Type.Integer(),
    name: Type.String(),
    type: Type.Union([Type.Literal('income'), Type.Literal('expense')]),
    total: Type.Number()
  })),
  by_account: Type.Array(Type.Object({
    account_id: Type.Integer(),
    name: Type.String(),
    income: Type.Number(),
    expense: Type.Number()
  }))
})

export type SummaryResponse = Static<typeof SummaryResponse>
