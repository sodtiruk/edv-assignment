import fp from 'fastify-plugin'
import { DataSource } from "typeorm";
import { UserEntity } from "../modules/users/user.entity.ts";
import { AccountEntity } from "../modules/account/account.entity.ts";
import { diContainer } from '@fastify/awilix';
import { asValue } from 'awilix';

declare module '@fastify/awilix' {
  interface Cradle { dataSource: DataSource }
}

const dataSource = new DataSource({
  type: 'mysql',
  url: process.env.DATABASE_URL,
  entities: [UserEntity, AccountEntity],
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