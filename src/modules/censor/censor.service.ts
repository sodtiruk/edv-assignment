import type { Cradle } from '@fastify/awilix'
import { CensorWordNotFound, CensorWordExists } from './censor.error.ts'
import type { CensorWordRepository } from './censor.repository.ts'
import type { CensorWord } from './censor.entity.ts'
import type { CensorWordListResponse, CensorWordResponse, CreateCensorWordRequest } from './censor.schema.ts'

export class CensorWordService {

  private readonly censorWordRepository: CensorWordRepository

  constructor({ censorWordRepository }: Cradle) {
    this.censorWordRepository = censorWordRepository
  }

  async list(page = 1, limit = 10): Promise<CensorWordListResponse> {
    const [words, total] = await this.censorWordRepository.findAll(page, limit)
    return {
      data: words.map(toResponse),
      total,
      page,
      limit
    }
  }

  async create(request: CreateCensorWordRequest): Promise<CensorWordResponse> {
    const { word, isAllowed = false } = request

    if (await this.censorWordRepository.findByWord(word)) throw new CensorWordExists()

    try {
      const created = await this.censorWordRepository.insert({ word, isAllowed })
      if (!created) throw new Error('Censor word not found after insert')
      return toResponse(created)
    } catch (error) {
      if (isDuplicateEntry(error)) throw new CensorWordExists()
      throw error
    }
  }

  async delete(word: string): Promise<void> {
    const existing = await this.censorWordRepository.findByWord(word)
    if (!existing) throw new CensorWordNotFound()

    await this.censorWordRepository.remove(word)
  }
}

function isDuplicateEntry(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && (error as { code?: string }).code === 'ER_DUP_ENTRY'
}

function toResponse(word: CensorWord): CensorWordResponse {
  return {
    word: word.word,
    isAllowed: word.isAllowed
  }
}