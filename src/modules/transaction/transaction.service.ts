import type { Cradle } from "@fastify/awilix"
import { TransactionNotFound } from "./transaction.error.ts"
import { AccountNotFound } from "../account/account.error.ts"
import { CategoryNotFound } from "../category/category.error.ts"
import type { TransactionRepository } from "./transaction.repository.ts"
import type { AccountRepository } from "../account/account.repository.ts"
import type { CategoryRepository } from "../category/category.repository.ts"
import type { Transaction } from "./transaction.entity.ts"
import type { TransactionListResponse, TransactionResponse, CreateTransactionRequest } from "./transaction.schema.ts"

export class TransactionService {

  private readonly transactionRepository: TransactionRepository
  private readonly accountRepository: AccountRepository
  private readonly categoryRepository: CategoryRepository

  constructor({ transactionRepository, accountRepository, categoryRepository }: Cradle) {
    this.transactionRepository = transactionRepository
    this.accountRepository = accountRepository
    this.categoryRepository = categoryRepository
  }

  async list(userId: string, page = 1, limit = 10): Promise<TransactionListResponse> {
    const [transactions, total] = await this.transactionRepository.findByUser(userId, page, limit)
    return {
      data: transactions.map(toResponse),
      total,
      page,
      limit
    }
  }

  async create(userId: string, createTransactionRequest: CreateTransactionRequest): Promise<TransactionResponse> {
    const { accountId, categoryId, amount, txnDate, note } = createTransactionRequest

    const account = await this.accountRepository.findByIdAndUser(accountId, userId)
    if (!account) throw new AccountNotFound()

    const category = await this.categoryRepository.findByIdAndUser(categoryId, userId)
    if (!category) throw new CategoryNotFound()

    const transaction = await this.transactionRepository.insert({
      userId,
      accountId,
      categoryId,
      amount: String(amount),
      txnDate,
      note: note ?? null
    })
    if (!transaction) throw new Error('Transaction not found after insert')
    return toResponse(transaction)
  }

  async delete(userId: string, id: string): Promise<void> {
    const transaction = await this.transactionRepository.findByIdAndUser(id, userId)
    if (!transaction) throw new TransactionNotFound()

    await this.transactionRepository.remove(id, userId)
  }
}

function toResponse(transaction: Transaction): TransactionResponse {
  return {
    id: String(transaction.id),
    accountId: String(transaction.accountId),
    categoryId: String(transaction.categoryId),
    amount: Number(transaction.amount),
    txnDate: toDateOnly(transaction.txnDate),
    note: transaction.note,
    createdAt: new Date(transaction.createdAt).toISOString(),
    updatedAt: new Date(transaction.updatedAt).toISOString()
  }
}

function toDateOnly(value: Date | string): string {
  if (typeof value === 'string') return value.slice(0, 10)
  return value.toISOString().slice(0, 10)
}
