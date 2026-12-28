import fp from 'fastify-plugin'
import { diContainer } from '@fastify/awilix'
import { asClass } from 'awilix'
import type { DataSource } from 'typeorm'
import type { JWT } from '@fastify/jwt'

import { AuthenController } from '../modules/authen/authen.controller.ts'
import { AuthenService } from '../modules/authen/authen.service.ts'
import { AuthenRepository } from '../modules/authen/authen.repository.ts'

import { AccountController } from '../modules/account/account.controller.ts'
import { AccountService } from '../modules/account/account.service.ts'
import { AccountRepository } from '../modules/account/account.repository.ts'

import { CategoryController } from '../modules/category/category.controller.ts'
import { CategoryService } from '../modules/category/category.service.ts'
import { CategoryRepository } from '../modules/category/category.repository.ts'

import { TransactionController } from '../modules/transaction/transaction.controller.ts'
import { TransactionService } from '../modules/transaction/transaction.service.ts'
import { TransactionRepository } from '../modules/transaction/transaction.repository.ts'

import { CensorWordController } from '../modules/censor/censor.controller.ts'
import { CensorWordService } from '../modules/censor/censor.service.ts'
import { CensorWordRepository } from '../modules/censor/censor.repository.ts'

import { AttachmentController } from '../modules/attachment/attachment.controller.ts'
import { AttachmentService } from '../modules/attachment/attachment.service.ts'
import { AttachmentRepository } from '../modules/attachment/attachment.repository.ts'

declare module '@fastify/awilix' {
  interface Cradle {
    dataSource: DataSource
    jwt: JWT

    authenController: AuthenController
    authenService: AuthenService
    authenRepository: AuthenRepository

    accountController: AccountController
    accountService: AccountService
    accountRepository: AccountRepository

    categoryController: CategoryController
    categoryService: CategoryService
    categoryRepository: CategoryRepository

    transactionController: TransactionController
    transactionService: TransactionService
    transactionRepository: TransactionRepository

    censorWordController: CensorWordController
    censorWordService: CensorWordService
    censorWordRepository: CensorWordRepository

    attachmentController: AttachmentController
    attachmentService: AttachmentService
    attachmentRepository: AttachmentRepository
  }
}

export default fp(async () => {
  diContainer.register({
    authenController: asClass(AuthenController).singleton(),
    authenService: asClass(AuthenService).singleton(),
    authenRepository: asClass(AuthenRepository).singleton(),

    accountController: asClass(AccountController).singleton(),
    accountService: asClass(AccountService).singleton(),
    accountRepository: asClass(AccountRepository).singleton(),

    categoryController: asClass(CategoryController).singleton(),
    categoryService: asClass(CategoryService).singleton(),
    categoryRepository: asClass(CategoryRepository).singleton(),

    transactionController: asClass(TransactionController).singleton(),
    transactionService: asClass(TransactionService).singleton(),
    transactionRepository: asClass(TransactionRepository).singleton(),

    censorWordController: asClass(CensorWordController).singleton(),
    censorWordService: asClass(CensorWordService).singleton(),
    censorWordRepository: asClass(CensorWordRepository).singleton(),

    attachmentController: asClass(AttachmentController).singleton(),
    attachmentService: asClass(AttachmentService).singleton(),
    attachmentRepository: asClass(AttachmentRepository).singleton(),
  })
})