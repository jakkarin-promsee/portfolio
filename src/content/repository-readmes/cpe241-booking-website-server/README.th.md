# Cinema Admin — Server

API **Express 5 + Node.js** ของ Cinema Admin System รองรับทั้งผู้ดูแล portal และ customer booking โดยใช้ MySQL

- **Base URL:** `http://localhost:5000/api`
- **ฐานข้อมูล:** MySQL — `CPE241_final_project`
- **Auth:** JWT อายุ 8 ชั่วโมง ผ่าน `Authorization: Bearer <token>`

## Tech stack

| Package | Version | หน้าที่ |
| --- | --- | --- |
| express | ^5.2 | HTTP framework |
| mysql2 | ^3.22 | MySQL Promise API และ connection pool |
| jsonwebtoken | ^9.0 | สร้าง/ตรวจ JWT |
| bcryptjs | ^2.4 | Hash รหัสผ่าน |
| cors | ^2.8 | Cross-origin requests |
| dotenv | ^17 | โหลด environment variables |
| nodemon | ^3.1 | Dev runner ที่ watch `src/` และ `.env` |

Module system เป็น CommonJS (`"type": "commonjs"`)

## สิ่งที่ต้องเตรียมและติดตั้ง

Node.js 20+ และ MySQL 8.0+ ที่รันในเครื่อง (พอร์ตเริ่มต้น 3306)

```bash
cd server
npm install
cp .env.example .env   # ใส่ credential ของเครื่อง
```

สร้าง `server/.env`:

```env
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your_mysql_password
MYSQL_DATABASE=CPE241_final_project
PORT=5000
JWT_SECRET=cinema-admin-secret-change-in-prod
```

| ตัวแปร | จำเป็น | หมายเหตุ |
| --- | --- | --- |
| `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE` | ใช่ | ที่อยู่ พอร์ต บัญชี รหัสผ่าน และชื่อ ฐานข้อมูล |
| `PORT` | ใช่ | App fallback เป็น `3000` แต่ client ต้องการ `5000` |
| `JWT_SECRET` | ใช่ | หากไม่ตั้ง server เตือนตอนเริ่ม แต่ยังรันต่อ |

## เตรียมฐานข้อมูล

รันตามลำดับ:

```bash
npm run db:create   # สร้าง CPE241_final_project ยังไม่มีตาราง
npm run db:schema   # ลบแล้วสร้างใหม่ 9 ตารางพร้อม indexes (รันซ้ำได้)
npm run db:seed     # hash รหัสผ่านและเติม demo data (รันซ้ำได้)
```

| Script | Command | หน้าที่ |
| --- | --- | --- |
| `dev` | `nodemon` | Restart เมื่อ `src/` หรือ `.env` เปลี่ยน |
| `start` | `node src/app.js` | Production start |
| `db:create` | `node scripts/001_create_database.js` | สร้าง ฐานข้อมูล |
| `db:schema` | `node scripts/002_schema.js` | รัน schema SQL |
| `db:seed` | `node scripts/003_seed.js` | เติมข้อมูลตัวอย่าง |

## โครงสร้างโปรเจกต์

```text
server/
├── src/
│   ├── app.js                    # cors → json → routes → notFound → errorHandler
│   ├── config/env.js             # dotenv.config() ต้อง require ก่อน
│   ├── db/pool.js                # mysql2/promise pool
│   ├── middleware/
│   │   ├── auth.middleware.js    # requireAuth/Admin/Customer
│   │   └── error.middleware.js   # 404 และ errorHandler
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   └── models/
└── scripts/
    ├── 001_create_database.js / .sql
    ├── 002_schema.js / .sql      # 9 ตาราง + 5 indexes
    └── 003_seed.js / .sql        # demo data, hashed passwords
```

ทุก feature ใช้สายเดียวกัน: `routes/*.routes.js` → `controllers/*.controller.js` (อ่าน คำขอ/ส่ง response) → `services/*.service.js` (business logic/validation) → `models/*.model.js` (SQL) → `db/pool.js`

## API reference

ทุก route อยู่ใต้ `/api` สัญลักษณ์ 🔒ผู้ดูแล ต้องใช้ JWT ที่ `role = 'Admin'`; 🔒Customer ต้องใช้ `role = 'Customer'`

### Health และ Auth

| Method | Path | สิทธิ์ | หน้าที่ |
| --- | --- | --- | --- |
| GET | `/health` | เปิด | MySQL version, host และฐานข้อมูล |
| POST | `/auth/login` | เปิด | `{ email, password }` → `{ token, user }` เฉพาะ ผู้ดูแล |
| POST | `/auth/customer/login` | เปิด | `{ email, password }` → `{ token, user }` เฉพาะ Customer |

### Movies

| Method | Path | สิทธิ์ | หน้าที่ |
| --- | --- | --- | --- |
| GET | `/movies` | เปิด | รายชื่อหนัง; `?search=` `?status=` |
| POST | `/movies` | 🔒ผู้ดูแล | สร้างหนัง |
| PUT | `/movies/:id` | 🔒ผู้ดูแล | แก้หนัง |
| DELETE | `/movies/:id` | 🔒ผู้ดูแล | ลบหนัง; คืน 409 ถ้ามี showing |

### Venues

| Method | Path | สิทธิ์ | หน้าที่ |
| --- | --- | --- | --- |
| GET | `/venues` | เปิด | รายชื่อ venue กับจำนวนที่นั่ง |
| POST / PUT / DELETE | `/venues`, `/venues/:id` | 🔒ผู้ดูแล | สร้าง แก้ ลบ venue |
| GET | `/venues/:id/seats` | เปิด | รายชื่อ seat numbers ใน venue |
| POST | `/venues/:id/seats` | 🔒ผู้ดูแล | กำหนด ป้ายกำกับที่นั่ง strings |
| DELETE | `/venues/:id/seats/:seatId` | 🔒ผู้ดูแล | เอาที่นั่งออก |

### Showings

| Method | Path | สิทธิ์ | หน้าที่ |
| --- | --- | --- | --- |
| GET | `/showings` | เปิด | `?venueId=` `?date=` พร้อมชื่อหนัง ชื่อ venue, sold/capacity |
| POST | `/showings` | 🔒ผู้ดูแล | สร้าง showing และเติม `reserved_seats` ใน transaction พร้อม `FOR UPDATE` กันชนเวลา |
| PUT | `/showings/:id` | 🔒ผู้ดูแล | แก้ showing พร้อม overlap check |
| DELETE | `/showings/:id` | 🔒ผู้ดูแล | ลบ showing; คืน 409 ถ้ามี booking |

### Bookings ฝั่ง ผู้ดูแล และ Customer

| Method | Path | สิทธิ์ | หน้าที่ |
| --- | --- | --- | --- |
| GET | `/bookings` | 🔒ผู้ดูแล | ค้น/กรองด้วย `?search=` `?status=` `?dateFrom=` `?dateTo=` `?page=` `?limit=` (สูงสุด 200) |
| PUT | `/bookings/:id/cancel` | 🔒ผู้ดูแล | Cancel ใน transaction: seats → Free, booking → Cancel |
| GET | `/customer/showings/:showingId/seats` | 🔒Customer | ผังที่นั่งรอบฉาย |
| POST | `/customer/bookings` | 🔒Customer | สร้าง booking และ reserve seats |
| GET | `/customer/bookings/latest` | 🔒Customer | Booking ล่าสุดของตน |
| GET | `/customer/bookings/:id` | 🔒Customer | รายละเอียด booking |
| POST | `/customer/bookings/:id/checkout` | 🔒Customer | เปลี่ยนเป็น Checkout |
| POST | `/customer/bookings/:id/complete` | 🔒Customer | ทำ payment complete → Successful |

### Dashboard และ Reports

| Method | Path | สิทธิ์ | หน้าที่ |
| --- | --- | --- | --- |
| GET | `/dashboard/stats` | 🔒ผู้ดูแล | หนัง active, screens วันนี้, booking วันนี้, revenue วันนี้ |
| GET | `/dashboard/trend` | 🔒ผู้ดูแล | จำนวนจองรายวันเจ็ดวันย้อนหลัง (CTE zero-fill) |
| GET | `/dashboard/upcoming` | 🔒ผู้ดูแล | รอบฉายวันนี้พร้อม sold/capacity |
| GET | `/reports/stats` | 🔒ผู้ดูแล | `?period=weekly\|monthly\|yearly` → revenue, top movie, occupancy % |
| GET | `/reports/revenue/daily` | 🔒ผู้ดูแล | `?period=` → revenue รายวันพร้อม zero-fill |
| GET | `/reports/revenue/monthly` | 🔒ผู้ดูแล | Revenue รายเดือนย้อนหลัง 12 เดือน |
| GET | `/reports/breakdown` | 🔒ผู้ดูแล | `?period=` `?groupBy=date\|movie\|venue` `?metric=sales\|occupancy` |

## ฐานข้อมูล schema

| ตาราง | Primary key | หน้าที่ |
| --- | --- | --- |
| `users_profile` | `user_id` | ผู้ดูแล และ Customer; `role` ENUM(`Customer`, `Admin`), bcrypt password |
| `venues` | `venues_id` | โรงฉายจริง |
| `seats` | `seat_id` | Seat labels เช่น `A1`, `B5` |
| `showtimes` | `show_id` | Catalog หนัง แม้ชื่อตารางเป็น showtimes |
| `contain_seats` | `(venues_id, seat_id)` | ผังที่นั่งของ venue |
| `showing` | `showing_id` | หนัง + venue + วัน + เวลา |
| `reserved_seats` | `(showing_id, seat_id)` | Seat status ต่อรอบ: Free, Reserved, Confirmed |
| `booking` | `booking_id` | Customer, showing และ status |
| `booking_items` | `(booking_id, seat_id)` | ที่นั่งในหนึ่ง booking |

Constraints สำคัญ: `showing` unique ที่ `(venues_id, showtime_date, start_time)` เพื่อให้หนึ่งโรงมีหนึ่งรอบในเวลานั้น; `reserved_seats` PK ต่อ showing/seat; `booking_items` PK ต่อ booking/seat; foreign keysทั้งหมดใช้ `ON DELETE RESTRICT` ต้องลบ child ก่อน

### Effective movie status

Query คำนวณสถานะจากวันที่ทับค่าที่เก็บ:

```sql
CASE
  WHEN status IN ('Hidden', 'Ended') THEN status
  WHEN end_date IS NOT NULL AND CURDATE() > end_date THEN 'Ended'
  WHEN release_date IS NOT NULL AND CURDATE() < release_date THEN 'Upcoming'
  WHEN status = 'Open' THEN 'Open'
  ELSE 'Upcoming'
END
```

Booking เดิน `Booking → Checkout → Successful`; ผู้ดูแลสามารถเปลี่ยนเป็น `Cancel`

## Business logic

### สร้าง showing แล้วเติม seats อัตโนมัติ

หนึ่ง transaction ทำสามขั้น: (1) `SELECT … FOR UPDATE` บน `showing` ตรวจเวลาชนกันแม้มี concurrent inserts (2) `INSERT INTO showing` (3) `INSERT INTO reserved_seats SELECT … FROM contain_seats` ให้ทุกที่นั่งของ venue เป็น `Free` หากขั้นใดล้ม rollbackทั้งหมด

### Cancel booking ใน transaction

```sql
BEGIN;
  UPDATE reserved_seats SET status = 'Free'
    WHERE showing_id = ? AND seat_id IN (SELECT seat_id FROM booking_items WHERE booking_id = ?);
  UPDATE booking SET status = 'Cancel' WHERE booking_id = ?;
COMMIT;
```

สอง update สำเร็จพร้อมกันหรือไม่สำเร็จทั้งคู่

### Zero-fill กราฟด้วย CTE

Trend และ revenue query ใช้ recursive CTE สร้างช่วงวัน/เดือนให้ครบ แล้ว LEFT JOIN ข้อมูลจริง วันไม่มีรายการจึงปรากฏเป็น `0` ไม่หายจากกราฟ

## Performance indexes

Indexes ห้าตัวใน `002_schema.sql`:

| Index | ตาราง | Columns | ใช้กับ |
| --- | --- | --- | --- |
| `idx_booking_date` | `booking` | `(date)` | Dashboard stats, trend, booking list |
| `idx_booking_status_date` | `booking` | `(status, date)` | Revenue ที่กรอง Successful และช่วงวัน |
| `idx_showing_date` | `showing` | `(showtime_date)` | Upcoming และ screen filter |
| `idx_showing_venue_date` | `showing` | `(venues_id, showtime_date)` | Overlap check ตอนสร้าง/แก้ |
| `idx_rs_showing_status` | `reserved_seats` | `(showing_id, status)` | Sold/capacity aggregate (covering index) |

## Seed data

| ตาราง | จำนวน | รายละเอียด |
| --- | --- | --- |
| `users_profile` | 22 | ผู้ดูแล 2, Customer 20 |
| `venues` | 4 | CineMax Hall A, StarPlex Hall B, MegaScreen Hall C, Galaxy Hall D |
| `seats` | 160 | หลายรูปแบบผัง |
| `showtimes` | 12 | Open / Upcoming / Ended |
| `showing` | 168 | หลายวัน |
| `reserved_seats` | ~6,720 | 168 showings × 40 seats |
| `booking` | ~170 | ทุกสถานะ |

| บทบาท | Email | Password |
| --- | --- | --- |
| ผู้ดูแล | `admin@cinema.com` | `Admin@1234` |
| Cinema Manager | `manager@cinema.com` | `Manager@1234` |
| Customer (×20) | `john@example.com` … | `User@1234` |

## จุดที่ควรรู้

- `pool.js` ตั้ง `dateStrings: ['DATE']` ให้ MySQL DATE ยังเป็น `YYYY-MM-DD` ไม่กลายเป็น ISO datetime และ `decimalNumbers: true` ให้ `DECIMAL`/`SUM()` เป็น JS numbers ป้องกัน `.toFixed()` error
- ตาราง `showtimes` เก็บ movie catalog ส่วน `showing` เก็บรอบฉายจริง ชื่อสลับความคาดหมายแต่คงไว้ตาม schema
- `app.js` fallback `PORT` เป็น `3000`; ต้องตั้ง `PORT=5000` ให้ตรง client
- หาก `JWT_SECRET` หาย server เตือนตอน startup แต่ยังรันต่อ

## License

โค้ด และเอกสารต้นฉบับของ Jakkarin Promsee ใช้ [MIT License](LICENSE); third-party materials อยู่ภายใต้เงื่อนไขของเจ้าของเดิม
