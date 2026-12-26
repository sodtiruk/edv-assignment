import type { FastifyError } from 'fastify'
import fp from 'fastify-plugin'


export default fp(async (app) => {
  app.setErrorHandler<FastifyError>((error, request, reply) => {
    if (error.validation) {
      return reply.status(400).send({
        code: 'VALIDATION_ERROR',
        message: error.message
      })
    }

    const status = error.statusCode ?? 500

    if (status >= 500) {
      request.log.error({ err: error }, 'request failed')
      return reply.status(status).send({
        code: 'INTERNAL_ERROR',
        message: 'Something went wrong'
      })
    }

    return reply.status(status).send({ code: error.code, message: error.message })
  })

  app.setNotFoundHandler((request, reply) =>
    reply.status(404).send({ code: 'NOT_FOUND', message: 'Route not found' })
  )
})