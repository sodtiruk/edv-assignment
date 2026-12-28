import createError from '@fastify/error'

export const CensorWordNotFound = createError('CENSOR_WORD_NOT_FOUND', 'Censor word not found', 404)

export const CensorWordExists = createError('CENSOR_WORD_EXISTS', 'Censor word already exists', 409)