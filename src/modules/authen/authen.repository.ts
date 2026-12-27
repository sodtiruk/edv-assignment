import type { Cradle } from "@fastify/awilix"
import type { Repository } from "typeorm"
import { UserEntity, type User } from "../users/user.entity.ts"

export class AuthenRepository {
  private readonly users: Repository<User>

  constructor({ dataSource }: Cradle) {
    this.users = dataSource.getRepository(UserEntity)
  }

  async findByEmail(email: string) {
    return this.users.findOneBy({ email })
  }

  async insert(data: Pick<User, 'email' | 'password'>): Promise<string> {
    const result = await this.users.insert(data)
    return String(result.identifiers[0].id)
  }
}