# TokTickIT

ระบบ IT service desk สำหรับวิชา CPE334 ณ ขอบเขตงาน Lab 3 ผู้ใช้เข้าสู่ระบบด้วยอีเมลและรหัสผ่าน ต้องเปลี่ยนรหัสผ่านเริ่มต้นเมื่อเข้าครั้งแรก และเห็นเฉพาะเมนูและการทำงานตามสิทธิ์ของตน

- **Requester:** สร้างและจัดการ Ticket กับ Attachment ของตัวเอง แสดงความคิดเห็นแบบ Public Comment และแจ้งว่าปัญหาน่าจะได้รับการแก้ไขแล้ว
- **IT Staff:** ทำงานกับ Ticket Queue ร่วมกัน ทั้งค้นหา กรอง เรียงลำดับ และแบ่งหน้า ก่อนรับงาน โอนงาน กำหนด IT Priority เปลี่ยนสถานะตาม workflow และเขียน Public Comment หรือ Internal Note
- **Administrator:** จัดการบัญชีผู้ใช้ในหน้า User Management และตรวจ Ticket แบบอ่านอย่างเดียว

Backend ตรวจสิทธิ์ของทุก operation ที่ป้องกันไว้จริง การซ่อนปุ่มใน UI เป็นเพียงการสื่อสารกับผู้ใช้ หน้าจอใช้ design system ชื่อ Zen Green รองรับ desktop, tablet และ mobile

- **Stack:** React + TypeScript + Vite + Bootstrap → Express + TypeScript → Prisma ORM → PostgreSQL
- **Tests:** Vitest (unit/UI) + Supertest (API) + Playwright (E2E/responsive/accessibility)

## สิ่งที่ต้องเตรียม

- **Node.js** 18 ขึ้นไป; รุ่นที่ใช้พัฒนาคือ v24.13.1
- **PostgreSQL** 16 ขึ้นไป ที่ `localhost:5432`; รุ่นที่ใช้พัฒนาคือ 18

## การติดตั้ง

คำสั่งด้านล่างเริ่มจาก root ของโครงการแต่ละขั้นตอนให้กลับมาที่ root ก่อนเริ่มขั้นถัดไป

### 1. Clone และติดตั้ง dependency

```bash
git clone https://github.com/jakkarin-promsee/toktickit.git
cd toktickit
npm install
cd server && npm install
cd ../client && npm install
cd ..
```

### 2. สร้างฐานข้อมูล

เชื่อมต่อด้วย PostgreSQL superuser แล้วสร้าง บทบาท กับฐานข้อมูลที่แอปต้องใช้:

```sql
CREATE USER toktickit WITH PASSWORD 'toktickit';
CREATE DATABASE toktickit OWNER toktickit;
ALTER ROLE toktickit CREATEDB;
```

หากใช้ `psql` ให้รันทีละคำสั่ง:

```bash
psql -U postgres -c "CREATE USER toktickit WITH PASSWORD 'toktickit';"
psql -U postgres -c "CREATE DATABASE toktickit OWNER toktickit;"
psql -U postgres -c "ALTER ROLE toktickit CREATEDB;"
```

> `prisma migrate dev` ในขั้นที่ 4 ต้องใช้สิทธิ์ `CREATEDB` เพราะ Prisma จะ replay ประวัติ migration ลง *ฐานข้อมูลเงา* ชั่วคราวเพื่อตรวจการเปลี่ยนของข้อมูล กับ `schema.prisma` แล้วลบฐานนั้น หากไม่มีสิทธิ์จะเจอ `P3014 — permission denied to create database` การเป็นเจ้าของฐานข้อมูล `toktickit` อย่างเดียวไม่พอ
>
> บน Windows อาจต้องเรียก `psql.exe` จาก `C:\Program Files\PostgreSQL\<version>\bin\` หากยังไม่มีใน `PATH` ส่วน pgAdmin Query Tool ต้องรัน `CREATE DATABASE` แยกจากคำสั่งอื่น เพราะคำสั่งนี้ทำงานใน transaction block ไม่ได้

### 3. ตั้งค่า environment

ทั้งสองฝั่งมี `.env.example` ให้คัดลอกเป็น `.env` แล้วปรับค่าตามเครื่อง:

```bash
cd server && cp .env.example .env     # DATABASE_URL, LAB3_SEED_INITIAL_PASSWORD, PORT
cd ../client && cp .env.example .env  # VITE_API_URL
cd ..
```

บน PowerShell ใช้ `Copy-Item .env.example .env` แทน ไฟล์ `.env` จริงอยู่ใน `.gitignore` และไม่ควร commit

ตั้ง `LAB3_SEED_INITIAL_PASSWORD` ใน `server/.env` เป็นค่าที่ใช้เฉพาะเครื่อง ยาว 12–128 อักขระ และมีตัวพิมพ์เล็ก ตัวพิมพ์ใหญ่ ตัวเลข และสัญลักษณ์อย่างละอย่างน้อยหนึ่งตัว รายชื่อบัญชี seed และข้อควรระวังอยู่ใน [`docs/lab-03/seed-credentials.md`](docs/lab-03/seed-credentials.md)

### 4. ทำ migration และ seed

```bash
cd server
npx prisma migrate dev
npx prisma db seed
```

Seed เป็นแบบ idempotent: รันซ้ำแล้วไม่สร้าง Categories, Related Systems, Users, Credentials, Tickets, Public Comments หรือ Internal Notes ซ้ำ และไม่เปลี่ยน hash ของรหัสผ่านเดิม

### 5. รัน frontend และ backend

เปิด terminal สองหน้าต่าง:

```bash
cd server && npm run dev   # API → http://localhost:3000
```

```bash
cd client && npm run dev   # web → http://localhost:5173
```

เปิด `http://localhost:5173` แล้วใช้บัญชีจาก [`docs/lab-03/seed-credentials.md`](docs/lab-03/seed-credentials.md) คู่กับ `LAB3_SEED_INITIAL_PASSWORD` ที่ตั้งไว้ ทุกบัญชี seed ต้องเปลี่ยนรหัสผ่านครั้งแรกก่อนเข้าหน้าหลักตาม บทบาท ส่วนบัญชีที่ inactive จะเข้าระบบไม่ได้

API ใช้ HttpOnly ช่วงการใช้งาน cookie และกำหนดให้คำขอที่เปลี่ยนข้อมูลมาจาก `CLIENT_ORIGIN` ที่ตั้งไว้ (ค่าเริ่มต้น `http://localhost:5173`) พร้อม `X-CSRF-Token` จากการ sign in ช่วงการใช้งาน หมดอายุในแปดชั่วโมง และสิ้นสุดทันทีเมื่อ logout, เปลี่ยนรหัสผ่าน, ปิดบัญชี, เปลี่ยน บทบาท หรือถูก Administrator reset รหัสผ่าน

## การทดสอบ

```bash
npm run test:server         # Vitest + Supertest: contract, unit, migration, API, security, regression
npm run test:client         # Vitest + Testing Library: UI component และ style
npm run test:lab3           # server แล้วตามด้วย client
npm run test:lab3:rerun     # ชุด server และ client สองรอบ
npm run test:e2e            # Playwright: E2E, responsive, accessibility (ข้าม @visual)
npm run test:e2e:rerun      # Playwright สองรอบ
npm run test:visual         # บันทึกภาพลง artifacts/lab-03/screenshots/ หลัง seed ใหม่
```

Server tests reset และ seed schema แยกชื่อ `lab2_test` ส่วน Playwright ใช้ `lab3_e2e` สร้างรหัสผ่าน seed สังเคราะห์สำหรับแต่ละรอบ เก็บ Attachment ชั่วคราวใน `.tmp/` และรัน service แยกที่พอร์ต 3100 กับ 5174 ข้อมูลพัฒนาใน schema `public` จึงไม่ถูกเปลี่ยน ค่าเริ่มต้นปรับได้ผ่าน `TEST_DATABASE_URL`, `PLAYWRIGHT_DATABASE_URL` และ `PLAYWRIGHT_ATTACHMENT_STORAGE`

ติดตั้ง browser ครั้งแรกด้วย `npx playwright install chromium` บน Windows เครื่องที่พัฒนาอาจใช้ Chrome ที่ติดตั้งอยู่แล้ว ส่วน CI ควรติดตั้ง Chromium หรือกำหนด `PLAYWRIGHT_EXECUTABLE_PATH` ไฟล์ทดสอบอยู่ใน `server/tests/`, `client/tests/`, `e2e/lab-03/`; ผลและความเชื่อมโยงกับข้อกำหนดอยู่ใน [`docs/lab-03/tests.md`](docs/lab-03/tests.md)

## API

Contract เต็ม รวมรูปแบบ คำขอ/response, status โค้ด และ safe error อยู่ใน [`docs/lab-03/api-spec.md`](docs/lab-03/api-spec.md)

| ส่วน | Endpoint | สิทธิ์ |
| --- | --- | --- |
| Health และข้อมูลอ้างอิง | `GET /api/health`, `GET /api/categories`, `GET /api/related-systems` | Public |
| Authentication | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/change-password` | ผู้ใช้ active ทุก บทบาท |
| Requester Tickets | `POST/GET /api/tickets`, `GET /api/tickets/:ticketId`, `POST /api/tickets/:ticketId/problem-appears-resolved` | Requester เฉพาะ Ticket ของตน |
| Attachments | `POST/GET /api/tickets/:ticketId/attachments`, `GET /api/attachments/:attachmentId/download`, `DELETE /api/attachments/:attachmentId` | Requester จัดการ lifecycle; Staff และผู้ดูแล ดาวน์โหลดได้ |
| Public Comments | `GET/POST /api/tickets/:ticketId/comments` | Requester เจ้าของและ Staff เขียนได้; ผู้ดูแล อ่านได้ |
| Staff Ticket operations | `GET /api/staff/tickets`, `GET /api/staff/tickets/:ticketId`, `GET /api/staff/assignees`, `POST .../claim`, `PATCH .../owner`, `PATCH .../it-priority`, `PATCH .../status` | Staff; ผู้ดูแล อ่าน Queue และ Detail ได้ |
| Internal Notes | `GET/POST /api/staff/tickets/:ticketId/internal-notes` | Staff เขียนได้; ผู้ดูแล อ่านได้; Requester ได้ `403` |
| User Management | `GET/POST /api/admin/users`, `PATCH /api/admin/users/:userId`, `POST /api/admin/users/:userId/initial-password` | Administrator |

`/api/health` เป็น liveness probe และไม่ ค้นฐานข้อมูล จึงยังตอบ `200` แม้ PostgreSQL ใช้งานไม่ได้

## โครงสร้างโปรเจกต์

```text
toktickit/
├── client/                 React + TypeScript + Vite frontend
│   ├── src/                หน้าจอ, Zen Green UI components, styles
│   └── tests/lab-03/       UI, accessibility helper, style tests
├── server/                 Express + TypeScript API
│   ├── prisma/             schema, migrations, idempotent seed
│   ├── src/
│   └── tests/              lab-01/, lab-02/ (regression), lab-03/
├── e2e/lab-03/             Playwright E2E, responsive, accessibility, visual evidence
├── docs/                   specification, tests, reviewer, AI-use records
├── artifacts/              screenshot evidence ของ Lab 2 และ Lab 3
├── playwright.config.ts
├── .gitignore
└── README.md
```

## ความปลอดภัยและข้อจำกัด

- เก็บรหัสผ่านเป็น Argon2id hash และช่วงการใช้งาน token เป็น SHA-256 hash เท่านั้น; API ไม่ส่งค่าทั้งสองกลับไป
- Credential ที่ seed ไว้ใช้สำหรับ local development เท่านั้น ไม่ commit `server/.env`, รหัสผ่านจริง หรือ token
- Failed-login limiter จำกัดห้าครั้งต่ออีเมลและ IP ใน 15 นาที เก็บใน memory จึง reset เมื่อ server restart
- ช่วงการใช้งาน cookie ไม่ตั้ง `Secure` เฉพาะ local HTTP; หาก deploy บน HTTPS ต้องตั้ง flag นี้และระบุ `CLIENT_ORIGIN` ให้ตรง
- Prisma migration เดินหน้าอย่างเดียว หาก upgrade ล้มเหลวต้องกู้จากฐานข้อมูล backup ที่ทำไว้ก่อน `prisma migrate deploy`

## วิธีทำงานบน Git

Lab 3 แยกแต่ละ Issue ลง `feature/<issue>-*` แล้ว merge เข้า `lab3-staging` ผ่าน PR ที่มี peer review: Issues #30–#40 เข้า staging ผ่าน PR #42–#52, งานแก้จาก release check ผ่าน PR #53 และ Issue #41 ส่ง `lab3-staging` เข้า `main` ผ่าน release PR #54 ไม่มีการพัฒนา feature บน `main` หรือ `lab3-staging` โดยตรง หลักฐาน review อยู่ใน [`docs/lab-03/reviewer.md`](docs/lab-03/reviewer.md)

Lab 2 ใช้รูปแบบเดียวกัน: `feature/10-*` ถึง `feature/17-*` เข้า `lab2-staging` แล้ว Issue #18 release เข้า `main` ผ่าน PR #27
