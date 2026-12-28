import type { FastifyReply, FastifyRequest } from 'fastify'
import type { CensorWordListQuery, CensorWordParams, CreateCensorWordRequest } from './censor.schema.ts'
import type { CensorWordService } from './censor.service.ts'
import type { Cradle } from '@fastify/awilix'

export class CensorWordController {

  private readonly censorWordService: CensorWordService

  constructor({ censorWordService }: Cradle) {
    this.censorWordService = censorWordService
  }

  list = async (
    request: FastifyRequest<{ Querystring: CensorWordListQuery }>,
    reply: FastifyReply
  ) => {
    const page = request.query.page ?? 1
    const limit = request.query.limit ?? 10
    return reply.code(200).send(await this.censorWordService.list(page, limit))
  }

  create = async (
    request: FastifyRequest<{ Body: CreateCensorWordRequest }>,
    reply: FastifyReply
  ) => {
    return reply.code(201).send(await this.censorWordService.create(request.body))
  }

  remove = async (
    request: FastifyRequest<{ Params: CensorWordParams }>,
    reply: FastifyReply
  ) => {
    await this.censorWordService.delete(request.params.word)
    return reply.code(204).send()
  }

}