import type { Cradle } from "@fastify/awilix";
import { EmailTaken, InvalidCredentials } from "./authen.error.ts";
import type { AuthenRepository } from "./authen.repository.ts";
import type { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse } from "./authen.schema.ts";
import argon2 from 'argon2'
import jwt from "../../plugins/jwt.ts";
import type { JWT } from "@fastify/jwt";

export class AuthenService {

  private readonly authenRepository: AuthenRepository
  private readonly jwt: JWT

  constructor({ authenRepository, jwt }: Cradle) {
    this.authenRepository = authenRepository
    this.jwt = jwt
  }

  async register(registerRequest: RegisterRequest): Promise<RegisterResponse> {
    const { email, password } = registerRequest;

    if (await this.authenRepository.findByEmail(email)) throw new EmailTaken();

    const passwordHash = await argon2.hash(password);

    try {
      await this.authenRepository.insert({ 
        email, 
        password: passwordHash 
      });

    } catch (error) {
      throw new Error('Failed to register user');
    }
    return { email };
  }

  async login(loginRequest: LoginRequest): Promise<LoginResponse> {
    const { email, password } = loginRequest;
    const user = await this.authenRepository.findByEmail(email);

    if (!user) throw new InvalidCredentials();

    const isPasswordValid = await argon2.verify(user.password, password);

    if (!isPasswordValid) throw new InvalidCredentials(); 

    console.log(`User ${email} logged in successfully with ID: ${user.id}`);

    const accessToken = this.jwt.sign({ sub: user.id })

    return { accessToken: accessToken };
  }



}