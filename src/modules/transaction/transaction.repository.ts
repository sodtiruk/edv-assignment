import type { Cradle } from "@fastify/awilix"
import type { Repository } from "typeorm"
import { Between } from "typeorm"
import { TransactionEntity, type Transaction } from "./transaction.entity.ts"

export class TransactionRepository {
  private readonly transactions: Repository<Transaction>

  constructor({ dataSource }: Cradle) {
    this.transactions = dataSource.getRepository(TransactionEntity)
  }

  async findByUser(userId: string, page: number, limit: number) {
    return this.transactions.findAndCount({
      where: { userId },
      order: { id: 'DESC' },
      skip: (page - 1) * limit,
      take: limit
    })
  }

  async findByIdAndUser(id: string, userId: string) {
    return this.transactions.findOneBy({ id, userId })
  }

  async insert(data: Pick<Transaction, 'userId' | 'accountId' | 'categoryId' | 'amount' | 'txnDate' | 'note'>) {
    const result = await this.transactions.insert(data)
    const id = String(result.identifiers[0].id)
    return this.findByIdAndUser(id, data.userId)
  }

  async remove(id: string, userId: string) {
    await this.transactions.delete({ id, userId })
  }

  async findByUserAndPeriod(userId: string, start: string, end: string, categoryId?: string, accountId?: string) {
    const where: Record<string, unknown> = { userId, txnDate: Between(start, end) }
    if (categoryId) where.categoryId = categoryId
    if (accountId) where.accountId = accountId
    return this.transactions.find({ where, order: { txnDate: 'ASC' } })
  }
}
