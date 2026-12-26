import createError from '@fastify/error'

export const EmailTaken = createError('EMAIL_TAKEN', 'Email already in use', 409)

export const InvalidCredentials = createError('INVALID_CREDENTIALS', 'Invalid email or password', 401)