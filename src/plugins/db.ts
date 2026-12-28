import fp from 'fastify-plugin'
import { DataSource } from "typeorm";
import { UserEntity } from "../modules/users/user.entity.ts";
import { AccountEntity } from "../modules/account/account.entity.ts";
import { CategoryEntity } from "../modules/category/category.entity.ts";
import { TransactionEntity } from "../modules/transaction/transaction.entity.ts";
import { CensorWordEntity } from "../modules/censor/censor.entity.ts";
import { AttachmentEntity } from "../modules/attachment/attachment.entity.ts";
import { diContainer } from '@fastify/awilix';
import { asValue } from 'awilix';

declare module '@fastify/awilix' {
  interface Cradle { dataSource: DataSource }
}

const dataSource = new DataSource({
  type: 'mysql',
  url: process.env.DATABASE_URL,
  entities: [UserEntity, AccountEntity, CategoryEntity, TransactionEntity, CensorWordEntity, AttachmentEntity],
  synchronize: false, // สร้างตารางด้วย SQL ของคุณแล้ว
  extra: {
    allowPublicKeyRetrieval: true, 
  },
})

export default fp(async (app) => {
  await dataSource.initialize()
  diContainer.register({ dataSource: asValue(dataSource) })
  app.addHook('onClose', async () => dataSource.destroy())
})