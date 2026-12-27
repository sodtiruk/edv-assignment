import type { Cradle } from "@fastify/awilix"
import type { Repository } from "typeorm"
import { CategoryEntity, type Category, type CategoryType } from "./category.entity.ts"

export class CategoryRepository {
  private readonly categories: Repository<Category>

  constructor({ dataSource }: Cradle) {
    this.categories = dataSource.getRepository(CategoryEntity)
  }

  async findByUser(userId: string, page: number, limit: number) {
    return this.categories.findAndCount({
      where: { userId },
      order: { id: 'ASC' },
      skip: (page - 1) * limit,
      take: limit
    })
  }

  async findByIdAndUser(id: string, userId: string) {
    return this.categories.findOneBy({ id, userId })
  }

  async findByUserAndNameAndType(userId: string, name: string, type: CategoryType) {
    return this.categories.findOneBy({ userId, name, type })
  }

  async insert(data: Pick<Category, 'userId' | 'name' | 'type'>) {
    const result = await this.categories.insert(data)
    const id = String(result.identifiers[0].id)
    return this.findByIdAndUser(id, data.userId)
  }

  async deactivate(id: string, userId: string) {
    await this.categories.update({ id, userId }, { isActive: false })
  }
}
