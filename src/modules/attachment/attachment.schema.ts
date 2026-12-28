import { Type, type Static } from 'typebox'

export const AttachmentTransactionParams = Type.Object({
  id: Type.String({ pattern: '^[0-9]+$' })
})

export type AttachmentTransactionParams = Static<typeof AttachmentTransactionParams>

export const AttachmentParams = Type.Object({
  id: Type.String({ pattern: '^[0-9]+$' })
})

export type AttachmentParams = Static<typeof AttachmentParams>

export const AttachmentListQuery = Type.Object({
  page: Type.Optional(Type.Integer({ minimum: 1, default: 1 })),
  limit: Type.Optional(Type.Integer({ minimum: 1, maximum: 100, default: 10 }))
})

export type AttachmentListQuery = Static<typeof AttachmentListQuery>

export const AttachmentResponse = Type.Object({
  id: Type.String(),
  transactionId: Type.String(),
  mimeType: Type.String(),
  sizeBytes: Type.Integer(),
  createdAt: Type.String({ format: 'date-time' })
})

export type AttachmentResponse = Static<typeof AttachmentResponse>

export const AttachmentListResponse = Type.Object({
  data: Type.Array(AttachmentResponse),
  total: Type.Integer(),
  page: Type.Integer(),
  limit: Type.Integer()
})

export type AttachmentListResponse = Static<typeof AttachmentListResponse>