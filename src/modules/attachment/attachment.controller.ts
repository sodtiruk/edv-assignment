import type { FastifyReply, FastifyRequest } from "fastify"
import type { AttachmentListQuery, AttachmentParams, AttachmentTransactionParams } from "./attachment.schema.ts"
import type { AttachmentService } from "./attachment.service.ts"
import type { Cradle } from "@fastify/awilix"
import { createReadStream } from "node:fs"
import { detectLang, t } from "../../i18n.ts"

export class AttachmentController {

  private readonly attachmentService: AttachmentService

  constructor({ attachmentService }: Cradle) {
    this.attachmentService = attachmentService
  }

  list = async (
    request: FastifyRequest<{ Params: AttachmentTransactionParams; Querystring: AttachmentListQuery }>,
    reply: FastifyReply
  ) => {
    const userId = request.user.sub
    const page = request.query.page ?? 1
    const limit = request.query.limit ?? 10
    return reply.code(200).send(await this.attachmentService.list(userId, request.params.id, page, limit))
  }

  upload = async (
    request: FastifyRequest<{ Params: AttachmentTransactionParams }>,
    reply: FastifyReply
  ) => {
    const userId = request.user.sub
    const file = await request.file()
    if (!file) {
      const lang = detectLang(request.headers as Record<string, unknown>)
      return reply.code(400).send({ code: 'ATTACHMENT_EMPTY', message: t(lang, 'ATTACHMENT_EMPTY') })
    }

    const buffer = await file.toBuffer()
    const attachment = await this.attachmentService.upload(userId, request.params.id, {
      buffer,
      mimeType: file.mimetype
    })
    return reply.code(201).send(attachment)
  }

  file = async (
    request: FastifyRequest<{ Params: AttachmentParams }>,
    reply: FastifyReply
  ) => {
    const userId = request.user.sub
    const { path, mimeType } = await this.attachmentService.getFile(userId, request.params.id)
    reply.type(mimeType)
    return reply.send(createReadStream(path))
  }

  remove = async (
    request: FastifyRequest<{ Params: AttachmentParams }>,
    reply: FastifyReply
  ) => {
    const userId = request.user.sub
    await this.attachmentService.delete(userId, request.params.id)
    return reply.code(204).send()
  }

}