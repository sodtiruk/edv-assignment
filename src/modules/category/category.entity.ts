import { EntitySchema } from 'typeorm'

export type CategoryType = 'income' | 'expense'

export type Category = {
  id: string // BIGINT ได้กลับมาเป็น string
  userId: string
  name: string
  type: CategoryType
  isActive: boolean
  createdAt: Date
}

export const CategoryEntity = new EntitySchema<Category>({
  name: 'Category',
  tableName: 'categories',
  columns: {
    id: { type: 'bigint', primary: true, generated: 'increment' },
    userId: { name: 'user_id', type: 'bigint' },
    name: { type: 'varchar', length: 100 },
    type: { type: 'enum', enum: ['income', 'expense'] },
    isActive: { name: 'is_active', type: 'boolean', default: true },
    createdAt: { name: 'created_at', type: 'timestamp', createDate: true }
  }
})
