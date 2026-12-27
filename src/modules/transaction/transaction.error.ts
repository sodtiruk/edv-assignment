import createError from '@fastify/error'

export const TransactionNotFound = createError('TRANSACTION_NOT_FOUND', 'Transaction not found', 404)
