import type { Cradle } from "@fastify/awilix"
import { mkdir, writeFile, unlink } from "node:fs/promises"
import path from "node:path"
import crypto from "node:crypto"
import { AttachmentNotFound, AttachmentInvalidType, AttachmentTooLarge, AttachmentEmpty } from "./attachment.error.ts"
import { TransactionNotFound } from "../transaction/transaction.error.ts"
import type { AttachmentRepository } from "./attachment.repository.ts"
import type { TransactionRepository } from "../transaction/transaction.repository.ts"
import type { Attachment } from "./attachment.entity.ts"
import type { AttachmentListResponse, AttachmentResponse, AttachmentListQuery } from "./attachment.schema.ts"

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png'])
const MAX_FILE_SIZE = 5 * 1024 * 1024

export class AttachmentService {

  private readonly attachmentRepository: AttachmentRepository
  private readonly transactionRepository: TransactionRepository

  constructor({ attachmentRepository, transactionRepository }: Cradle) {
    this.attachmentRepository = attachmentRepository
    this.transactionRepository = transactionRepository
  }

  async list(userId: string, transactionId: string, page = 1, limit = 10): Promise<AttachmentListResponse> {
    const transaction = await this.transactionRepository.findByIdAndUser(transactionId, userId)
    if (!transaction) throw new TransactionNotFound()

    const [attachments, total] = await this.attachmentRepository.findByTransaction(transactionId, page, limit)
    return {
      data: attachments.map(toResponse),
      total,
      page,
      limit
    }
  }

  async upload(userId: string, transactionId: string, file: { buffer: Buffer; mimeType: string }): Promise<AttachmentResponse> {
    const transaction = await this.transactionRepository.findByIdAndUser(transactionId, userId)
    if (!transaction) throw new TransactionNotFound()

    if (!ALLOWED_MIME_TYPES.has(file.mimeType)) throw new AttachmentInvalidType()
    if (file.buffer.length === 0) throw new AttachmentEmpty()
    if (file.buffer.length > MAX_FILE_SIZE) throw new AttachmentTooLarge()

    const extension = file.mimeType === 'image/png' ? '.png' : '.jpg'
    const fileName = `${crypto.randomUUID()}${extension}`
    const relativePath = `uploads/${fileName}`
    const absolutePath = path.resolve(process.cwd(), relativePath)

    await mkdir(path.dirname(absolutePath), { recursive: true })
    await writeFile(absolutePath, file.buffer)

    try {
      const attachment = await this.attachmentRepository.insert({
        transactionId,
        storageKey: relativePath,
        mimeType: file.mimeType,
        sizeBytes: file.buffer.length
      })
      if (!attachment) throw new Error('Attachment not found after insert')
      return toResponse(attachment)
    } catch (error) {
      await unlink(absolutePath).catch(() => {})
      throw error
    }
  }

  async getFile(userId: string, attachmentId: string): Promise<{ path: string; mimeType: string }> {
    const attachment = await this.attachmentRepository.findById(attachmentId)
    if (!attachment) throw new AttachmentNotFound()

    const transaction = await this.transactionRepository.findByIdAndUser(attachment.transactionId, userId)
    if (!transaction) throw new AttachmentNotFound()

    return {
      path: path.resolve(process.cwd(), attachment.storageKey),
      mimeType: attachment.mimeType
    }
  }

  async delete(userId: string, attachmentId: string): Promise<void> {
    const attachment = await this.attachmentRepository.findById(attachmentId)
    if (!attachment) throw new AttachmentNotFound()

    const transaction = await this.transactionRepository.findByIdAndUser(attachment.transactionId, userId)
    if (!transaction) throw new AttachmentNotFound()

    await this.attachmentRepository.remove(attachment.id)

    const absolutePath = path.resolve(process.cwd(), attachment.storageKey)
    await unlink(absolutePath).catch(() => {})
  }
}

function toResponse(attachment: Attachment): AttachmentResponse {
  return {
    id: String(attachment.id),
    transactionId: String(attachment.transactionId),
    mimeType: attachment.mimeType,
    sizeBytes: Number(attachment.sizeBytes),
    createdAt: new Date(attachment.createdAt).toISOString()
  }
}