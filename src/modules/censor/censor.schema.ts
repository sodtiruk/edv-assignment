import { Type, type Static } from 'typebox'

export const CreateCensorWordRequest = Type.Object({
  word: Type.String({ minLength: 1, maxLength: 255 }),
  isAllowed: Type.Optional(Type.Boolean({ default: false }))
})

export type CreateCensorWordRequest = Static<typeof CreateCensorWordRequest>

export const CensorWordResponse = Type.Object({
  word: Type.String(),
  isAllowed: Type.Boolean()
})

export type CensorWordResponse = Static<typeof CensorWordResponse>

export const CensorWordListQuery = Type.Object({
  page: Type.Optional(Type.Integer({ minimum: 1, default: 1 })),
  limit: Type.Optional(Type.Integer({ minimum: 1, maximum: 100, default: 10 }))
})

export type CensorWordListQuery = Static<typeof CensorWordListQuery>

export const CensorWordListResponse = Type.Object({
  data: Type.Array(CensorWordResponse),
  total: Type.Integer(),
  page: Type.Integer(),
  limit: Type.Integer()
})

export type CensorWordListResponse = Static<typeof CensorWordListResponse>

export const CensorWordParams = Type.Object({
  word: Type.String({ minLength: 1 })
})

export type CensorWordParams = Static<typeof CensorWordParams>