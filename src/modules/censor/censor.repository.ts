import type { Cradle } from "@fastify/awilix"
import type { Repository } from "typeorm"
import { CensorWordEntity, type CensorWord } from "./censor.entity.ts"

export class CensorWordRepository {
  private readonly words: Repository<CensorWord>

  constructor({ dataSource }: Cradle) {
    this.words = dataSource.getRepository(CensorWordEntity)
  }

  async findBlocked(): Promise<string[]> {
    const rows = await this.words.find({ where: { isAllowed: false } })
    return rows.map((row) => row.word).filter((word) => word.trim() !== '')
  }
}