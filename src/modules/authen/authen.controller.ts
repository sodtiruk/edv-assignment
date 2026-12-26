import type { FastifyReply, FastifyRequest } from "fastify";
import type { LoginRequest, RegisterRequest, RegisterResponse } from "./authen.schema.ts";
import type { AuthenService } from "./authen.service.ts";
import type { Cradle } from "@fastify/awilix";

export class AuthenController {

  private readonly authenService: AuthenService

  constructor({ authenService }: Cradle) {
    this.authenService = authenService
  }

  register = async (
    request: FastifyRequest<{ Body: RegisterRequest }>,
    reply: FastifyReply
  ) => {
    return reply.code(201).send(await this.authenService.register(request.body))
  }

  login = async (
    request: FastifyRequest<{ Body: LoginRequest }>,
    reply: FastifyReply
  ) => {
    return reply.code(200).send(await this.authenService.login(request.body))
  }

}