import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { diContainer } from '@fastify/awilix';
import { asClass } from 'awilix';
import { AccountController } from './account.controller.ts';

declare module '@fastify/awilix' {
  interface Cradle {
    accountController: AccountController;
  }
}

export const accountRoutes: FastifyPluginAsyncTypebox = async (app) => {

  diContainer.register({
    accountController: asClass(AccountController).singleton(),
  })

  const controller = diContainer.resolve<AccountController>('accountController');

  // เปิดบัญชีผู้ใช้ใหม่


};