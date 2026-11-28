# Calisthenics course booking MVP — server

**backend คู่กับ [client MVP](../client/README.md)**

Express · TypeScript · MongoDB/Mongoose · JWT

service นี้เก็บบัญชีผู้ใช้ เทรนเนอร์ และผู้ดูแล รองรับการสมัครสมาชิก การลงชื่อเข้าใช้ตาม บทบาท การตรวจช่วงการใช้งาน การสร้างบัญชีเทรนเนอร์โดยผู้ดูแล และสถานะของ service, ฐานข้อมูล และ environment ส่วนการจอง การซื้อแผน การจ่ายเงิน ตารางโค้ช และ skill progress **ยังไม่ใช่ API feature**; client แสดง flow เหล่านั้นด้วยข้อมูลตัวอย่าง

## รันในเครื่อง

1. ติดตั้ง Node.js กับ npm (snapshot นี้คอมไพล์ด้วย Node.js 24) และเตรียม MongoDB ที่เชื่อมต่อได้
2. ที่ `server/` ติดตั้ง dependency:

   ```sh
   npm ci
   ```

3. สร้าง `server/.env` ด้วยค่าของตัวเอง:

   ```dotenv
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017
   JWT_SECRET=replace-with-a-long-random-secret
   JWT_EXPIRES_IN=7d
   # Optional admin bootstrap:
   # ADMIN_EMAIL=admin@example.com
   # ADMIN_PASSWORD=replace-with-a-unique-password
   # ADMIN_NAME=System Admin
   # ADMIN_ENFORCE_SINGLE_ADMIN=false
   ```

4. เปิด API ด้วย `npm run dev`

process เชื่อม MongoDB ก่อนเริ่มรับ คำขอ route หลักคือ [http://localhost:5000/](http://localhost:5000/) และสถานะรวมอยู่ที่ [http://localhost:5000/api/status/all](http://localhost:5000/api/status/all) ชื่อ ฐานข้อมูลใน `src/config/db.ts` ยังถูกกำหนดเป็น `Untitle` แม้ URI จะระบุชื่ออื่น

ผู้ดูแล bootstrap ทำงานตอนเริ่ม service เมื่อมีทั้ง `ADMIN_EMAIL` และ `ADMIN_PASSWORD` มันสร้าง ผู้ดูแล ถ้ายังไม่มี หรือ sync ชื่อ บทบาท และ password ของบัญชีนั้น หากตั้ง `ADMIN_ENFORCE_SINGLE_ADMIN=true` จะลด บทบาทของผู้ดูแล คนอื่นเป็น user ควรใช้ตัวแปรเหล่านี้โดยรู้สภาพข้อมูลในฐานข้อมูลเดิม

## API routes

ทุก response เป็น JSON route ที่ต้องลงชื่อเข้าใช้รับ `Authorization: Bearer <JWT>`

| Method | Path | หน้าที่ | สิทธิ์ |
| --- | --- | --- | --- |
| `GET` | `/` | ตอบข้อความพื้นฐาน | สาธารณะ |
| `POST` | `/api/auth/register` | สร้างบัญชี user และคืน user กับ token | สาธารณะ |
| `POST` | `/api/auth/login` | ลงชื่อเข้า portal `user`, `trainer` หรือ `admin` | สาธารณะ |
| `GET` | `/api/auth/me` | ตรวจ token แล้วคืนข้อมูล user ปัจจุบันกับ token | ลงชื่อเข้าใช้ |
| `POST` | `/api/auth/admin/create-trainer` | สร้างบัญชีเทรนเนอร์ | ผู้ดูแล |
| `GET` | `/api/status/` | runtime, uptime และ memory | สาธารณะ |
| `GET` | `/api/status/database` | สถานะการเชื่อม MongoDB | สาธารณะ |
| `GET` | `/api/status/env` | ตรวจว่ามี environment variable ที่จำเป็น | สาธารณะ |
| `GET` | `/api/status/all` | รวมสถานะ server, ฐานข้อมูล และ environment | สาธารณะ |

ตัวอย่างสมัครบัญชี:

```sh
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Demo User","email":"demo@example.com","password":"choose-a-password"}'
```

ตัวอย่างลงชื่อเข้าใช้ตาม บทบาท:

```sh
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"choose-a-password","portal":"user"}'
```

portal ที่เลือกต้องตรงกับบทบาทของบัญชี `register` สร้าง `user` เสมอ ส่วนเทรนเนอร์สร้างผ่าน ผู้ดูแล route ข้อมูลหนึ่งบัญชีมี `name`, `email` ตัวพิมพ์เล็กที่ไม่ซ้ำ, `password` ที่ hash แล้ว, `role` (`user`, `trainer`, `admin`) และ `status` (`active`, `blocked`, `suspended`) บัญชีที่ blocked หรือ suspended ลงชื่อเข้าไม่ได้ หากไม่ตั้ง `JWT_EXPIRES_IN` token หมดอายุที่ `7d`

## แผนที่โค้ด

| ตำแหน่ง | หน้าที่ |
| --- | --- |
| `src/app.ts` | ตั้ง Express, mount routes, เริ่มระบบและเชื่อม MongoDB |
| `src/config/db.ts` | การเชื่อม Mongoose และชื่อ ฐานข้อมูลที่กำหนดไว้ |
| `src/models/user.model.ts` | schema ของ user และ bcrypt password hashing |
| `src/controllers/auth.controller.ts` | register, login, me และสร้างเทรนเนอร์ |
| `src/middlewares/auth.middleware.ts` | JWT และบทบาท guards |
| `src/controllers/status.controller.ts` | ตรวจ runtime กับการเชื่อมต่อ |
| `src/utils/bootstrap-admin.ts` | optional ผู้ดูแล sync จาก environment |

### โครงสร้าง โครงการ

```text
server/
├── src/
│   ├── config/               # MongoDB connection
│   ├── controllers/          # Auth and status handlers
│   ├── middlewares/          # JWT, role, error middleware
│   ├── models/               # Mongoose user model
│   ├── routes/               # Express route definitions
│   ├── types/                # Shared request types
│   ├── utils/                # Admin bootstrap
│   └── app.ts                # App setup and startup
├── AGENTS.md
├── README.md
├── nodemon.json
├── package.json
├── tsconfig.json
└── vercel.json
```

```sh
npm run dev    # nodemon + ts-node
npm run build  # compile TypeScript into dist/
npm start      # run compiled dist/app.js
```

ตอนนี้ service ใช้ CORS ค่าเริ่มต้นของ `cors()` เปิดรายละเอียด status แบบสาธารณะ และยังไม่เก็บ booking หรือ payment ก่อนใช้กับลูกค้าจริงควรเพิ่ม input validation, rate limiting, CORS ที่จำกัด origin, การจัดการ error ใน production และทาง deploy ที่เข้ากับ serverless แม้มี `vercel.json` แต่ startup ปัจจุบันเปิด listener หลังเชื่อม MongoDB จึงต้องตรวจ deployment behavior แยกต่างหาก

## สัญญาอนุญาต

โค้ดและเอกสารต้นฉบับที่ Jakkarin Promsee เขียนอยู่ภายใต้ [MIT License](LICENSE) โค้ด asset ชุดข้อมูล และวัสดุของบุคคลที่สามยังอยู่ภายใต้เงื่อนไขเดิมของแต่ละรายการ
