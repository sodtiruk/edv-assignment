import { EntitySchema } from 'typeorm'

export type Account = {
  id: string // BIGINT ได้กลับมาเป็น string
  userId: string
  name: string
  openingBalance: string // DECIMAL ได้กลับมาเป็น string
  createdAt: Date
}

export const AccountEntity = new EntitySchema<Account>({
  name: 'Account',
  tableName: 'accounts',
  columns: {
    id: { type: 'bigint', primary: true, generated: 'increment' },
    userId: { name: 'user_id', type: 'bigint' },
    name: { type: 'varchar', length: 100 },
    openingBalance: { name: 'opening_balance', type: 'decimal', precision: 12, scale: 2, default: 0 },
    createdAt: { name: 'created_at', type: 'timestamp', createDate: true }
  }
})
