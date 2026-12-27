import { CategoryListQuery, CategoryListResponse, CategoryParams, CategoryResponse, CreateCategoryRequest } from './category.schema.ts';
import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { diContainer } from '@fastify/awilix';
import { asClass } from 'awilix';
import { CategoryController } from './category.controller.ts';
import { CategoryService } from './category.service.ts';
import { CategoryRepository } from './category.repository.ts';

declare module '@fastify/awilix' {
  interface Cradle {
    categoryController: CategoryController;
    categoryService: CategoryService;
    categoryRepository: CategoryRepository;
  }
}

export const categoryRoutes: FastifyPluginAsyncTypebox = async (app) => {

  diContainer.register({
    categoryController: asClass(CategoryController).singleton(),
    categoryService: asClass(CategoryService).singleton(),
    categoryRepository: asClass(CategoryRepository).singleton()
  })

  const controller = diContainer.resolve<CategoryController>('categoryController');

  // ดูประเภททั้งหมดของผู้ใช้ที่ล็อกอินอยู่ (paginated)
  app.get('/', {
    onRequest: [app.authenticate],
    schema: { querystring: CategoryListQuery, response: { 200: CategoryListResponse } }
  }, controller.list);

  // เพิ่มประเภทใหม่ (income หรือ expense)
  app.post('/', {
    onRequest: [app.authenticate],
    schema: { body: CreateCategoryRequest, response: { 201: CategoryResponse } }
  }, controller.create);

  // ลบประเภท (soft delete ด้วย is_active = false)
  app.delete('/:id', {
    onRequest: [app.authenticate],
    schema: { params: CategoryParams }
  }, controller.remove);

};
