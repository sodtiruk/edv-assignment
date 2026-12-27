import { Type, type Static } from 'typebox'

export const CategoryTypeSchema = Type.Union([Type.Literal('income'), Type.Literal('expense')])

export const CreateCategoryRequest = Type.Object({
  name: Type.String({ minLength: 1, maxLength: 100 }),
  type: CategoryTypeSchema
})

export type CreateCategoryRequest = Static<typeof CreateCategoryRequest>

export const CategoryResponse = Type.Object({
  id: Type.String(),
  name: Type.String(),
  type: CategoryTypeSchema,
  isActive: Type.Boolean(),
  createdAt: Type.String({ format: 'date-time' })
})

export type CategoryResponse = Static<typeof CategoryResponse>

export const CategoryListQuery = Type.Object({
  page: Type.Optional(Type.Integer({ minimum: 1, default: 1 })),
  limit: Type.Optional(Type.Integer({ minimum: 1, maximum: 100, default: 10 }))
})

export type CategoryListQuery = Static<typeof CategoryListQuery>

export const CategoryListResponse = Type.Object({
  data: Type.Array(CategoryResponse),
  total: Type.Integer(),
  page: Type.Integer(),
  limit: Type.Integer()
})

export type CategoryListResponse = Static<typeof CategoryListResponse>

export const CategoryParams = Type.Object({
  id: Type.String({ pattern: '^[0-9]+$' })
})

export type CategoryParams = Static<typeof CategoryParams>
