import type { Cradle } from "@fastify/awilix"
import type { Repository } from "typeorm"
import { AccountEntity, type Account } from "./account.entity.ts"

export class AccountRepository {
  private readonly accounts: Repository<Account>

  constructor({ dataSource }: Cradle) {
    this.accounts = dataSource.getRepository(AccountEntity)
  }

  async findByUser(userId: string, page: number, limit: number) {
    return this.accounts.findAndCount({
      where: { userId },
      order: { id: 'ASC' },
      skip: (page - 1) * limit,
      take: limit
    })
  }

  async findByIdAndUser(id: string, userId: string) {
    return this.accounts.findOneBy({ id, userId })
  }

  async findByUserAndName(userId: string, name: string) {
    return this.accounts.findOneBy({ userId, name })
  }

  async insert(data: Pick<Account, 'userId' | 'name' | 'openingBalance'>) {
    const result = await this.accounts.insert(data)
    const id = String(result.identifiers[0].id)
    return this.findByIdAndUser(id, data.userId)
  }

  async deactivate(id: string, userId: string) {
    await this.accounts.update({ id, userId }, { isActive: false })
  }
}
