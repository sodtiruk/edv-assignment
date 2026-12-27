import { TransactionListQuery, TransactionListResponse, TransactionParams, TransactionResponse, CreateTransactionRequest } from './transaction.schema.ts';
import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { diContainer } from '@fastify/awilix';
import { asClass } from 'awilix';
import { TransactionController } from './transaction.controller.ts';
import { TransactionService } from './transaction.service.ts';
import { TransactionRepository } from './transaction.repository.ts';

declare module '@fastify/awilix' {
  interface Cradle {
    transactionController: TransactionController;
    transactionService: TransactionService;
    transactionRepository: TransactionRepository;
  }
}

export const transactionRoutes: FastifyPluginAsyncTypebox = async (app) => {

  diContainer.register({
    transactionController: asClass(TransactionController).singleton(),
    transactionService: asClass(TransactionService).singleton(),
    transactionRepository: asClass(TransactionRepository).singleton()
  })

  const controller = diContainer.resolve<TransactionController>('transactionController');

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
