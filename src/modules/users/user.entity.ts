import { EntitySchema } from 'typeorm'

export type User = {
  id: string // BIGINT ได้กลับมาเป็น string
  email: string
  password: string
  createdAt: Date
  updatedAt: Date
}

export const UserEntity = new EntitySchema<User>({
  name: 'User',
  tableName: 'users',
  columns: {
    id: { type: 'bigint', primary: true, generated: 'increment' },
    email: { type: 'varchar', length: 100, unique: true },
    password: { type: 'varchar', length: 255 },
    createdAt: { name: 'created_at', type: 'timestamp', createDate: true },
    updatedAt: { name: 'updated_at', type: 'timestamp', updateDate: true }
  }
})