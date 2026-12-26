import type { FastifyReply, FastifyRequest } from "fastify";
import type { AccountParams, CreateAccountRequest } from "./account.schema.ts";
import type { AccountService } from "./account.service.ts";
import type { Cradle } from "@fastify/awilix";

export class AccountController {

  private readonly accountService: AccountService

  constructor({ accountService }: Cradle) {
    this.accountService = accountService
  }

  list = async (
    request: FastifyRequest,
    reply: FastifyReply
  ) => {
    const userId = request.user.sub
    return reply.code(200).send(await this.accountService.list(userId))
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
