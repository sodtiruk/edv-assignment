import Fastify, { type FastifyServerOptions } from 'fastify'
import { authenRoutes } from './modules/authen/authen.routes.ts';
import { accountRoutes } from './modules/account/account.routes.ts';
import { categoryRoutes } from './modules/category/category.routes.ts';
import { transactionRoutes } from './modules/transaction/transaction.routes.ts';
import { attachmentRoutes } from './modules/attachment/attachment.routes.ts';
import { censorWordRoutes } from './modules/censor/censor.routes.ts';
import errorHandler from './plugins/error-handler.ts';
import db from './plugins/db.ts';
import jwt from './plugins/jwt.ts';
import container from './plugins/container.ts';
import multipart from '@fastify/multipart';

export function buildApp() {
  const app = Fastify({ logger: true });

  app.register(errorHandler);
  app.register(db);
  app.register(jwt);
  app.register(container);
  app.register(multipart, { limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
  app.get('/health', async () => ({ status: 'ok' }));
  app.register(authenRoutes, { prefix: '/authen' });
  app.register(accountRoutes, { prefix: '/accounts' });
  app.register(transactionRoutes, { prefix: '/transactions' });
  app.register(categoryRoutes, { prefix: '/categories' });
  app.register(attachmentRoutes);
  app.register(censorWordRoutes, { prefix: '/censor-words' });

  return app
}