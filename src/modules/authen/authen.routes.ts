import { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse } from './authen.schema.ts';
import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { diContainer } from '@fastify/awilix';
import { AuthenController } from './authen.controller.ts';

export const authenRoutes: FastifyPluginAsyncTypebox = async (app) => {

  const controller = diContainer.resolve<AuthenController>('authenController');

  app.post('/register', {
    schema: { body: RegisterRequest, response: { 201: RegisterResponse } }
  }, controller.register);

  app.post('/login', {
    schema: { body: LoginRequest, response: { 200: LoginResponse } }
  }, controller.login);

  app.get('/me', { onRequest: [app.authenticate] }, async (request) => {
    const userId = request.user?.sub;
    return { userId };
  });


};