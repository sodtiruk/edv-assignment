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

- **Module-based**: แยกโค้ดเป็น module ตามโดเมน (authen, users, account, category, transaction, censor) แต่ละ module มี entity, schema, repository, service, controller, routes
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
- Module transaction: GET list (paginated), POST create (ownership check, censor note), DELETE hard delete
- Module censor: โหลดคำหยาบจากตาราง `censor_words` และเซ็นเซอร์ note ตอนสร้าง transaction
- Module attachment: อัปโหลด/ดู/ลบรูปแนบของ transaction (เก็บไฟล์ในโฟลเดอร์ `uploads/`)
- JWT authentication (Bearer token)
- Dockerfile (multi-stage) + docker-compose (app + MySQL)
- TypeORM EntitySchema + MySQL
- Error handler กลาง
- Seed data คำหยาบใน `db/init.sql` (ตาราง `censor_words`)

## สิ่งที่จะพัฒนาต่อ

- Refresh token / logout และ revoke token
- Export รายงาน (CSV/PDF)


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
    censor/
    attachment/
```

## การรัน

### แบบ local

1. สร้างไฟล์ `.env` (ตั้ง `PORT`, `JWT_SECRET`, `DATABASE_URL`)
2. ติดตั้ง dependencies: `npm install`
3. รัน MySQL แล้ว import `db/init.sql`
4. รัน dev: `npm run dev`

### แบบ Docker

```
docker compose up --build
```

## ภาษา (i18n)

ทุก response ที่เป็น error (และ response ที่มี field `message`) จะตอบเป็นภาษาตาม header:

- `Accept-Language: th` หรือ `en`
- หรือ `X-Language: th` / `en`
- ถ้าไม่ส่ง จะใช้ `en` (ค่าเริ่มต้น)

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
| GET | /transactions/summary | สรุปรายรับ/รายจ่าย (query: year, month, category_id, account_id) |
| GET | /transactions/summary/export/csv | export สรุปเป็น CSV (query: year, month, category_id, account_id) |
| GET | /transactions/summary/export/xlsx | export สรุปเป็น Excel (.xlsx) |
| DELETE | /transactions/:id | ลบธุรกรรม |
| POST | /transactions/:id/attachments | อัปโหลดรูปแนบ (multipart/form-data, field `file`, JPEG/PNG, สูงสุด 5MB) |
| GET | /transactions/:id/attachments | รายการไฟล์แนบ (paginated) |
| GET | /attachments/:id/file | เปิดดูรูปแนบ |
| DELETE | /attachments/:id | ลบรูปแนบ |
| GET | /censor-words | รายการคำหยาบ (paginated) |
| POST | /censor-words | เพิ่มคำหยาบ (body: word, isAllowed) |
| DELETE | /censor-words/:word | ลบคำหยาบ |

