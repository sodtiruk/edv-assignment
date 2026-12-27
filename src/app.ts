import Fastify, { type FastifyServerOptions } from 'fastify'
import { authenRoutes } from './modules/authen/authen.routes.ts';
import { accountRoutes } from './modules/account/account.routes.ts';
import { categoryRoutes } from './modules/category/category.routes.ts';
import { transactionRoutes } from './modules/transaction/transaction.routes.ts';
import errorHandler from './plugins/error-handler.ts';
import db from './plugins/db.ts';
import jwt from './plugins/jwt.ts';
import container from './plugins/container.ts';

export function buildApp() {
  const app = Fastify({ logger: true });

  app.register(errorHandler);
  app.register(db);
  app.register(jwt);
  app.register(container);
  app.get('/health', async () => ({ status: 'ok' }));
  app.register(authenRoutes, { prefix: '/authen' });
  app.register(accountRoutes, { prefix: '/accounts' });
  app.register(transactionRoutes, { prefix: '/transactions' });
  app.register(categoryRoutes, { prefix: '/categories' });

  return app
}