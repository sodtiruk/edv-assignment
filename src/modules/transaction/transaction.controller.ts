import type { FastifyReply, FastifyRequest } from "fastify";
import type { TransactionListQuery, TransactionParams, CreateTransactionRequest, SummaryQuery } from "./transaction.schema.ts";
import type { TransactionService } from "./transaction.service.ts";
import type { Cradle } from "@fastify/awilix";

export class TransactionController {

  private readonly transactionService: TransactionService

  constructor({ transactionService }: Cradle) {
    this.transactionService = transactionService
  }

  list = async (
    request: FastifyRequest<{ Querystring: TransactionListQuery }>,
    reply: FastifyReply
  ) => {
    const userId = request.user.sub
    const page = request.query.page ?? 1
    const limit = request.query.limit ?? 10
    return reply.code(200).send(await this.transactionService.list(userId, page, limit))
  }

  create = async (
    request: FastifyRequest<{ Body: CreateTransactionRequest }>,
    reply: FastifyReply
  ) => {
    const userId = request.user.sub
    return reply.code(201).send(await this.transactionService.create(userId, request.body))
  }

  remove = async (
    request: FastifyRequest<{ Params: TransactionParams }>,
    reply: FastifyReply
  ) => {
    const userId = request.user.sub
    await this.transactionService.delete(userId, request.params.id)
    return reply.code(204).send()
  }

  summary = async (
    request: FastifyRequest<{ Querystring: SummaryQuery }>,
    reply: FastifyReply
  ) => {
    const userId = request.user.sub
    const result = await this.transactionService.summary(userId, request.query)
    return reply.code(200).send(result)
  }

  exportCsv = async (
    request: FastifyRequest<{ Querystring: SummaryQuery }>,
    reply: FastifyReply
  ) => {
    const userId = request.user.sub
    const { filename, content } = await this.transactionService.exportSummaryCsv(userId, request.query)
    reply.header('Content-Type', 'text/csv; charset=utf-8')
    reply.header('Content-Disposition', `attachment; filename="${filename}"`)
    return reply.code(200).send(content)
  }

  exportXlsx = async (
    request: FastifyRequest<{ Querystring: SummaryQuery }>,
    reply: FastifyReply
  ) => {
    const userId = request.user.sub
    const { filename, buffer } = await this.transactionService.exportSummaryXlsx(userId, request.query)
    reply.header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    reply.header('Content-Disposition', `attachment; filename="${filename}"`)
    return reply.code(200).send(buffer)
  }

}
