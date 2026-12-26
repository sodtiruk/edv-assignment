import { AccountListQuery, AccountListResponse, AccountParams, AccountResponse, CreateAccountRequest } from './account.schema.ts';
import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { diContainer } from '@fastify/awilix';
import { asClass } from 'awilix';
import { AccountController } from './account.controller.ts';
import { AccountService } from './account.service.ts';
import { AccountRepository } from './account.repository.ts';

declare module '@fastify/awilix' {
  interface Cradle {
    accountController: AccountController;
    accountService: AccountService;
    accountRepository: AccountRepository;
  }
}

export const accountRoutes: FastifyPluginAsyncTypebox = async (app) => {

  diContainer.register({
    accountController: asClass(AccountController).singleton(),
    accountService: asClass(AccountService).singleton(),
    accountRepository: asClass(AccountRepository).singleton()
  })

  const controller = diContainer.resolve<AccountController>('accountController');

  // ดูบัญชีทั้งหมดของผู้ใช้ที่ล็อกอินอยู่
  app.get('/', {
    onRequest: [app.authenticate],
    schema: { querystring: AccountListQuery, response: { 200: AccountListResponse } }
  }, controller.list);

  // เปิดบัญชีผู้ใช้ใหม่
  app.post('/', {
    onRequest: [app.authenticate],
    schema: { body: CreateAccountRequest, response: { 201: AccountResponse } }
  }, controller.create);

  // ปิดบัญชี (soft delete ด้วย is_active = false)
  app.delete('/:id', {
    onRequest: [app.authenticate],
    schema: { params: AccountParams }
  }, controller.remove);

};
