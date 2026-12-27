# edv-assignment

REST API สำหรับจัดการบัญชีผู้ใช้ ประเภท และรายการธุรกรรม (รายรับ/รายจ่าย)  
สร้างด้วย Fastify + TypeScript + TypeORM + MySQL

## โปรเจกต์นี้คืออะไร

เป็น backend API ที่ให้ผู้ใช้แต่ละคน:

- สมัครสมาชิกและเข้าสู่ระบบ (JWT)
- จัดการบัญชี (account) ของตนเอง
- จัดการประเภท (category) รายรับ/รายจ่าย
- บันทึกและดูรายการธุรกรรม (transaction) ผูกกับบัญชีและประเภท

ข้อมูลทั้งหมดแยกตามผู้ใช้ (user-scoped) และต้อง authenticate ด้วย Bearer token ทุก endpoint ยกเว้น register/login

## แนวคิดหลัก

- **Module-based**: แยกโค้ดเป็น module ตามโดเมน (authen, account, category, transaction, users) แต่ละ module มี entity, schema, repository, service, controller, routes
- **Layered architecture**: route → controller → service → repository → database
- **Dependency Injection**: ใช้ awilix ผ่าน `@fastify/awilix` ลงทะเบียนแบบ singleton ใน plugin `src/plugins/container.ts`
- **Validation**: ใช้ TypeBox schema ผ่าน `@fastify/type-provider-typebox`
- **Soft delete**: account และ category ลบแบบ soft (is_active = false); transaction ลบแบบ hard delete
- **Pagination**: list endpoint รองรับ `page` (default 1) และ `limit` (default 10), ตอบ `{ data, total, page, limit }`
- **Ownership check**: transaction ตรวจว่า account และ category เป็นของผู้ใช้ก่อนสร้าง
- **Seed data**: เมื่อ register สำเร็จ จะสร้าง category พื้นฐาน 5 รายการให้ผู้ใช้ใหม่

## สิ่งที่พัฒนาแล้ว

- Module authen: register, login, /me
- Module account: GET list (paginated), POST create, DELETE soft delete
- Module category: GET list (paginated), POST create, DELETE soft delete
- Module transaction: GET list (paginated), POST create (ownership check), DELETE hard delete
- JWT authentication (Bearer token)
- Dockerfile (multi-stage) + docker-compose (app + MySQL)
- TypeORM EntitySchema + MySQL
- Error handler กลาง
- requests.http ตัวอย่าง request

## โครงสร้างหลัก

```
src/
  app.ts
  server.ts
  plugins/        (db, jwt, error-handler, container)
  modules/
    authen/
    users/
    account/
    category/
    transaction/
```

## การรัน

### แบบ local

1. คัดลอก `.env.example` เป็น `.env` (ตั้ง `DATABASE_URL`, `JWT_SECRET`)
2. ติดตั้ง dependencies: `npm install`
3. รัน MySQL แล้ว import `db/init.sql`
4. รัน dev: `npm run dev`

### แบบ Docker

```
docker compose up --build
```

## Endpoints (ต้อง Bearer token ยกเว้น authen)

| Method | Path | คำอธิบาย |
|---|---|---|
| POST | /authen/register | สมัครสมาชิก |
| POST | /authen/login | เข้าสู่ระบบ |
| GET | /authen/me | ข้อมูลผู้ใช้ |
| GET | /accounts | รายการบัญชี (paginated) |
| POST | /accounts | สร้างบัญชี |
| DELETE | /accounts/:id | ปิดบัญชี (soft delete) |
| GET | /categories | รายการประเภท (paginated) |
| POST | /categories | สร้างประเภท |
| DELETE | /categories/:id | ปิดประเภท (soft delete) |
| GET | /transactions | รายการธุรกรรม (paginated) |
| POST | /transactions | สร้างธุรกรรม |
| DELETE | /transactions/:id | ลบธุรกรรม |

## สิ่งที่จะพัฒนาต่อ

- เพิ่ม unit/integration tests
- เพิ่ม refresh token และ logout
- เพิ่ม update (PUT/PATCH) สำหรับ account/category/transaction
- เพิ่ม filter/search/sort ใน list endpoints
- เพิ่ม summary/report (ยอดคงเหลือ, สรุปรายรับ-รายจ่าย)
- รองรับหลายสกุลเงินหรือการแปลงค่า
- เพิ่ม role/permission (admin)
- เพิ่ม rate limiting และ logging/monitoring
- migration แทน synchronize สำหรับ production
- ย้าย secrets ไป secret manager

## หมายเหตุ

- ยังไม่มี test suite
- server ยังไม่ได้ทดสอบ end-to-end กับ DB จริงใน repo นี้; ใช้ `requests.http` สำหรับ manual test