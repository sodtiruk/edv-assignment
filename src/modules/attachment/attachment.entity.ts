import { EntitySchema } from 'typeorm'

export type Attachment = {
  id: string // BIGINT ได้กลับมาเป็น string
  transactionId: string
  storageKey: string
  mimeType: string
  sizeBytes: number
  createdAt: Date
}

export const AttachmentEntity = new EntitySchema<Attachment>({
  name: 'Attachment',
  tableName: 'attachments',
  columns: {
    id: { type: 'bigint', primary: true, generated: 'increment' },
    transactionId: { name: 'transaction_id', type: 'bigint' },
    storageKey: { name: 'storage_key', type: 'varchar', length: 500 },
    mimeType: { name: 'mime_type', type: 'varchar', length: 20 },
    sizeBytes: { name: 'size_bytes', type: 'int' },
    createdAt: { name: 'created_at', type: 'timestamp', createDate: true }
  }
})