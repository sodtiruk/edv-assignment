import type { Cradle } from "@fastify/awilix"
import type { Repository } from "typeorm"
import { AttachmentEntity, type Attachment } from "./attachment.entity.ts"

export class AttachmentRepository {
  private readonly attachments: Repository<Attachment>

  constructor({ dataSource }: Cradle) {
    this.attachments = dataSource.getRepository(AttachmentEntity)
  }

  async findByTransaction(transactionId: string, page: number, limit: number) {
    return this.attachments.findAndCount({
      where: { transactionId },
      order: { id: 'DESC' },
      skip: (page - 1) * limit,
      take: limit
    })
  }

  async findById(id: string) {
    return this.attachments.findOneBy({ id })
  }

  async insert(data: Pick<Attachment, 'transactionId' | 'storageKey' | 'mimeType' | 'sizeBytes'>) {
    const result = await this.attachments.insert(data)
    const id = String(result.identifiers[0].id)
    return this.findById(id)
  }

  async remove(id: string) {
    await this.attachments.delete({ id })
  }
}