import { EntitySchema } from 'typeorm'

export type Transaction = {
  id: string // BIGINT ได้กลับมาเป็น string
  userId: string
  accountId: string
  categoryId: string
  amount: string // DECIMAL ได้กลับมาเป็น string
  txnDate: Date | string
  note: string | null
  createdAt: Date
  updatedAt: Date
}

export const TransactionEntity = new EntitySchema<Transaction>({
  name: 'Transaction',
  tableName: 'transactions',
  columns: {
    id: { type: 'bigint', primary: true, generated: 'increment' },
    userId: { name: 'user_id', type: 'bigint' },
    accountId: { name: 'account_id', type: 'bigint' },
    categoryId: { name: 'category_id', type: 'bigint' },
    amount: { type: 'decimal', precision: 12, scale: 2 },
    txnDate: { name: 'txn_date', type: 'date' },
    note: { type: 'varchar', length: 255, nullable: true },
    createdAt: { name: 'created_at', type: 'timestamp', createDate: true },
    updatedAt: { name: 'updated_at', type: 'timestamp', updateDate: true }
  }
})
