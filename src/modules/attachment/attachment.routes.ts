import { AttachmentListQuery, AttachmentListResponse, AttachmentParams, AttachmentResponse, AttachmentTransactionParams } from './attachment.schema.ts';
import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { diContainer } from '@fastify/awilix';
import { AttachmentController } from './attachment.controller.ts';

export const attachmentRoutes: FastifyPluginAsyncTypebox = async (app) => {

  const controller = diContainer.resolve<AttachmentController>('attachmentController');

  // รายการไฟล์แนบของ transaction
  app.get('/transactions/:id/attachments', {
    onRequest: [app.authenticate],
    schema: { params: AttachmentTransactionParams, querystring: AttachmentListQuery, response: { 200: AttachmentListResponse } }
  }, controller.list);

  // อัปโหลดรูปแนบให้ transaction
  app.post('/transactions/:id/attachments', {
    onRequest: [app.authenticate],
    schema: { params: AttachmentTransactionParams, response: { 201: AttachmentResponse } }
  }, controller.upload);

  // เปิดดูรูปแนบ
  app.get('/attachments/:id/file', {
    onRequest: [app.authenticate],
    schema: { params: AttachmentParams }
  }, controller.file);

  // ลบรูปแนบ
  app.delete('/attachments/:id', {
    onRequest: [app.authenticate],
    schema: { params: AttachmentParams }
  }, controller.remove);

};