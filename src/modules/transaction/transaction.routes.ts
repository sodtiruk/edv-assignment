import { TransactionListQuery, TransactionListResponse, TransactionParams, TransactionResponse, CreateTransactionRequest, SummaryQuery, SummaryResponse } from './transaction.schema.ts';
import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { diContainer } from '@fastify/awilix';
import { TransactionController } from './transaction.controller.ts';

export const transactionRoutes: FastifyPluginAsyncTypebox = async (app) => {

  const controller = diContainer.resolve<TransactionController>('transactionController');

  // สรุปรายรับ/รายจ่ายตามช่วงเวลา
  app.get('/summary', {
    onRequest: [app.authenticate],
    schema: { querystring: SummaryQuery, response: { 200: SummaryResponse } }
  }, controller.summary);

  // ดู transactions ทั้งหมดของผู้ใช้ที่ล็อกอินอยู่ (paginated)
  app.get('/', {
    onRequest: [app.authenticate],
    schema: { querystring: TransactionListQuery, response: { 200: TransactionListResponse } }
  }, controller.list);

  // สร้าง transaction ใหม่
  app.post('/', {
    onRequest: [app.authenticate],
    schema: { body: CreateTransactionRequest, response: { 201: TransactionResponse } }
  }, controller.create);

  // ลบ transaction
  app.delete('/:id', {
    onRequest: [app.authenticate],
    schema: { params: TransactionParams }
  }, controller.remove);

};