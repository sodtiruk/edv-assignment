import type { Cradle } from "@fastify/awilix"
import { AccountInUse, AccountNameTaken, AccountNotFound } from "./account.error.ts"
import type { AccountRepository } from "./account.repository.ts"
import type { Account } from "./account.entity.ts"
import type { AccountListResponse, AccountResponse, CreateAccountRequest } from "./account.schema.ts"

export class AccountService {

  private readonly accountRepository: AccountRepository

  constructor({ accountRepository }: Cradle) {
    this.accountRepository = accountRepository
  }

  async list(userId: string, page = 1, limit = 10): Promise<AccountListResponse> {
    const [accounts, total] = await this.accountRepository.findByUser(userId, page, limit)
    return {
      data: accounts.map(toResponse),
      total,
      page,
      limit
    }
  }

  async create(userId: string, createAccountRequest: CreateAccountRequest): Promise<AccountResponse> {
    const { name, openingBalance = 0 } = createAccountRequest

    if (await this.accountRepository.findByUserAndName(userId, name)) throw new AccountNameTaken()

    try {
      const account = await this.accountRepository.insert({
        userId,
        name,
        openingBalance: String(openingBalance)
      })
      if (!account) throw new Error('Account not found after insert')
      return toResponse(account)
    } catch (error) {
      if (isDuplicateEntry(error)) throw new AccountNameTaken()
      throw error
    }
  }

  async delete(userId: string, id: string): Promise<void> {
    const account = await this.accountRepository.findByIdAndUser(id, userId)
    if (!account) throw new AccountNotFound()

    try {
      await this.accountRepository.remove(id, userId)
    } catch (error) {
      if (isForeignKeyError(error)) throw new AccountInUse()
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

function toResponse(account: Account): AccountResponse {
  return {
    id: String(account.id),
    name: account.name,
    openingBalance: Number(account.openingBalance),
    createdAt: new Date(account.createdAt).toISOString()
  }
}
