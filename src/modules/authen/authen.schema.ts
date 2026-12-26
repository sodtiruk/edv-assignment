import { Type, type Static } from 'typebox'

export const RegisterRequest = Type.Object({
  email: Type.String({ format: 'email' }),
  password: Type.String()
})

export type RegisterRequest = Static<typeof RegisterRequest>

export const RegisterResponse = Type.Omit(RegisterRequest, ['password'])

export type RegisterResponse = Static<typeof RegisterResponse>

export const LoginRequest = Type.Object({
  email: Type.String({ format: 'email' }),
  password: Type.String()
})

export type LoginRequest = Static<typeof LoginRequest>

export const LoginResponse = Type.Object({
  accessToken: Type.String()
})

export type LoginResponse = Static<typeof LoginResponse>