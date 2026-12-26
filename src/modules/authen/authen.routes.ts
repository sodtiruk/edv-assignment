import { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse } from './authen.schema.ts';
import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { AuthenService } from './authen.service.ts';
import { diContainer } from '@fastify/awilix';
import { asClass } from 'awilix';
import { AuthenController } from "./authen.controller.js";
import { AuthenRepository } from "./authen.repository.js";

declare module '@fastify/awilix' {
  interface Cradle {
    authenController: AuthenController;
    authenService: AuthenService; 
    authenRepository: AuthenRepository;
  }
}

export const authenRoutes: FastifyPluginAsyncTypebox = async (app) => {

  diContainer.register({
    authenController: asClass(AuthenController).singleton(),
    authenService: asClass(AuthenService).singleton(),
    authenRepository: asClass(AuthenRepository).singleton()
  })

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