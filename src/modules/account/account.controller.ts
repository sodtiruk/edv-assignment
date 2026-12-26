import type { FastifyReply, FastifyRequest } from "fastify";
import type { AccountListQuery, AccountParams, CreateAccountRequest } from "./account.schema.ts";
import type { AccountService } from "./account.service.ts";
import type { Cradle } from "@fastify/awilix";

export class AccountController {

  private readonly accountService: AccountService

  constructor({ accountService }: Cradle) {
    this.accountService = accountService
  }

  list = async (
    request: FastifyRequest<{ Querystring: AccountListQuery }>,
    reply: FastifyReply
  ) => {
    const userId = request.user.sub
    const page = request.query.page ?? 1
    const limit = request.query.limit ?? 10
    return reply.code(200).send(await this.accountService.list(userId, page, limit))
  }

  create = async (
    request: FastifyRequest<{ Body: CreateAccountRequest }>,
    reply: FastifyReply
  ) => {
    const userId = request.user.sub
    return reply.code(201).send(await this.accountService.create(userId, request.body))
  }

  remove = async (
    request: FastifyRequest<{ Params: AccountParams }>,
    reply: FastifyReply
  ) => {
    const userId = request.user.sub
    await this.accountService.delete(userId, request.params.id)
    return reply.code(204).send()
  }

}
