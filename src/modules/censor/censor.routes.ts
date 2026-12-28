import { CensorWordListQuery, CensorWordListResponse, CensorWordParams, CensorWordResponse, CreateCensorWordRequest } from './censor.schema.ts'
import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { diContainer } from '@fastify/awilix'
import { CensorWordController } from './censor.controller.ts'

export const censorWordRoutes: FastifyPluginAsyncTypebox = async (app) => {

  const controller = diContainer.resolve<CensorWordController>('censorWordController')

  app.get('/', {
    onRequest: [app.authenticate],
    schema: { querystring: CensorWordListQuery, response: { 200: CensorWordListResponse } }
  }, controller.list)

  app.post('/', {
    onRequest: [app.authenticate],
    schema: { body: CreateCensorWordRequest, response: { 201: CensorWordResponse } }
  }, controller.create)

  app.delete('/:word', {
    onRequest: [app.authenticate],
    schema: { params: CensorWordParams }
  }, controller.remove)

}