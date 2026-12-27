import type { FastifyReply, FastifyRequest } from "fastify";
import type { CategoryListQuery, CategoryParams, CreateCategoryRequest } from "./category.schema.ts";
import type { CategoryService } from "./category.service.ts";
import type { Cradle } from "@fastify/awilix";

export class CategoryController {

  private readonly categoryService: CategoryService

  constructor({ categoryService }: Cradle) {
    this.categoryService = categoryService
  }

  list = async (
    request: FastifyRequest<{ Querystring: CategoryListQuery }>,
    reply: FastifyReply
  ) => {
    const userId = request.user.sub
    const page = request.query.page ?? 1
    const limit = request.query.limit ?? 10
    return reply.code(200).send(await this.categoryService.list(userId, page, limit))
  }

  create = async (
    request: FastifyRequest<{ Body: CreateCategoryRequest }>,
    reply: FastifyReply
  ) => {
    const userId = request.user.sub
    return reply.code(201).send(await this.categoryService.create(userId, request.body))
  }

  remove = async (
    request: FastifyRequest<{ Params: CategoryParams }>,
    reply: FastifyReply
  ) => {
    const userId = request.user.sub
    await this.categoryService.delete(userId, request.params.id)
    return reply.code(204).send()
  }

}
