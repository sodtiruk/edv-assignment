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

  async findAll(page: number, limit: number) {
    return this.words.findAndCount({
      order: { word: 'ASC' },
      skip: (page - 1) * limit,
      take: limit
    })
  }

  async findByWord(word: string) {
    return this.words.findOneBy({ word })
  }

  async insert(data: Pick<CensorWord, 'word' | 'isAllowed'>) {
    await this.words.insert(data)
    return this.findByWord(data.word)
  }

  async remove(word: string) {
    await this.words.delete({ word })
  }
}