import type { FastifyError } from 'fastify'
import fp from 'fastify-plugin'
import { detectLang, t } from '../i18n.ts'

export default fp(async (app) => {
  app.setErrorHandler<FastifyError>((error, request, reply) => {
    const lang = detectLang(request.headers as Record<string, unknown>)

    if (error.validation) {
      return reply.status(400).send({
        code: 'VALIDATION_ERROR',
        message: t(lang, 'VALIDATION_ERROR')
      })
    }

    const status = error.statusCode ?? 500

    if (status >= 500) {
      request.log.error({ err: error }, 'request failed')
      return reply.status(status).send({
        code: 'INTERNAL_ERROR',
        message: t(lang, 'INTERNAL_ERROR')
      })
    }

    const code = error.code ?? 'UNKNOWN_ERROR'
    return reply.status(status).send({ code, message: t(lang, code, error.message) })
  })

  app.setNotFoundHandler((request, reply) => {
    const lang = detectLang(request.headers as Record<string, unknown>)
    return reply.status(404).send({ code: 'NOT_FOUND', message: t(lang, 'NOT_FOUND') })
  })
})