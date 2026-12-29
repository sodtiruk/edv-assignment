import createError from '@fastify/error'

export const CategoryNameTaken = createError('CATEGORY_NAME_TAKEN', 'Category name already in use for this type', 409)

export const CategoryNotFound = createError('CATEGORY_NOT_FOUND', 'Category not found', 404)

export const CategoryInUse = createError('CATEGORY_IN_USE', 'Category is used by transactions', 409)
