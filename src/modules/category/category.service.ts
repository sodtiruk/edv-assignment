import type { Cradle } from "@fastify/awilix"
import { CategoryInUse, CategoryNameTaken, CategoryNotFound } from "./category.error.ts"
import type { CategoryRepository } from "./category.repository.ts"
import type { Category } from "./category.entity.ts"
import type { CategoryListResponse, CategoryResponse, CreateCategoryRequest } from "./category.schema.ts"

export class CategoryService {

  private readonly categoryRepository: CategoryRepository

  constructor({ categoryRepository }: Cradle) {
    this.categoryRepository = categoryRepository
  }

  async list(userId: string, page = 1, limit = 10): Promise<CategoryListResponse> {
    const [categories, total] = await this.categoryRepository.findByUser(userId, page, limit)
    return {
      data: categories.map(toResponse),
      total,
      page,
      limit
    }
  }

  async create(userId: string, createCategoryRequest: CreateCategoryRequest): Promise<CategoryResponse> {
    const { name, type } = createCategoryRequest

    if (await this.categoryRepository.findByUserAndNameAndType(userId, name, type)) throw new CategoryNameTaken()

    try {
      const category = await this.categoryRepository.insert({ userId, name, type })
      if (!category) throw new Error('Category not found after insert')
      return toResponse(category)
    } catch (error) {
      if (isDuplicateEntry(error)) throw new CategoryNameTaken()
      throw error
    }
  }

  async delete(userId: string, id: string): Promise<void> {
    const category = await this.categoryRepository.findByIdAndUser(id, userId)
    if (!category) throw new CategoryNotFound()

    try {
      await this.categoryRepository.remove(id, userId)
    } catch (error) {
      if (isForeignKeyError(error)) throw new CategoryInUse()
      throw error
    }
  }
}

function isDuplicateEntry(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && (error as { code?: string }).code === 'ER_DUP_ENTRY'
}

function isForeignKeyError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && (error as { code?: string }).code === 'ER_ROW_IS_REFERENCED_2'
}

function toResponse(category: Category): CategoryResponse {
  return {
    id: String(category.id),
    name: category.name,
    type: category.type,
    createdAt: new Date(category.createdAt).toISOString()
  }
}
