import fp from 'fastify-plugin'
import fastifyJwt, { type JWT } from '@fastify/jwt'
import { diContainer } from '@fastify/awilix'
import { asValue } from 'awilix'
import type { FastifyRequest } from 'fastify'

declare module '@fastify/awilix' {
  interface Cradle { jwt: JWT }
}

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest) => Promise<void>
  }
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: { sub: string }                            // ตอน sign
    user: { sub: string; iat: number; exp: number; }     // request.user
  }
}

export default fp(async (app) => {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('JWT_SECRET is required')

  await app.register(fastifyJwt, { secret, sign: { expiresIn: '15m' } })
  diContainer.register({ jwt: asValue(app.jwt) })

  app.decorate('authenticate', async (request: FastifyRequest) => {
    await request.jwtVerify()
  })
})