import createError from '@fastify/error'

export const AccountNameTaken = createError('ACCOUNT_NAME_TAKEN', 'Account name already in use', 409)

export const AccountNotFound = createError('ACCOUNT_NOT_FOUND', 'Account not found', 404)

export const AccountInUse = createError('ACCOUNT_IN_USE', 'Account is used by transactions', 409)
