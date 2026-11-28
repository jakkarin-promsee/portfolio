# Hot Potato — Server

**API เบื้องหลังบทเรียนที่ครูเป็นผู้กำหนดทิศทาง และ AI study companion ที่ช่วยนักเรียนคิดต่อจากคำถามของตัวเอง**

[**Showcase**](https://hot-potato-client.vercel.app/) · [**Client repository**](https://github.com/Jakkarin-Promsee/hot-potato-client) · [**Workspace repository**](https://github.com/jakkarin-promsee/hop-potato-root)

## ภาพรวม

นักเรียนจำนวนมากมีเอกสารให้อ่าน แต่ไม่มีคนให้คุยเมื่อสงสัยหรือต้องการทดสอบความคิด Hot Potato จึงจับบทเรียนและแนวคำถามที่ครูกำหนด เข้ากับ AI study companion ที่นักเรียนถามแบบปลายเปิดได้ UI ฝั่งนักเรียนออกแบบเป็นภาษาไทยและเริ่มจากมือถือ ผู้ที่ไม่ถนัดเทคโนโลยีก็ใช้ได้ บทเรียนสาธารณะและ AI chat เปิดให้ใช้โดยไม่ต้องมีบัญชี

**ครูเป็นเจ้าของเนื้อหาและทิศทางของ tutor** API เก็บเอกสารบทเรียน คำถาม แนวคำตอบ และ `agent_settings` รายบทเรียน ทั้ง persona, ความตรงของคำตอบ, ขอบเขตว่าจะคุยเฉพาะบทเรียนหรือความรู้ทั่วไปที่เกี่ยวข้อง และ guideline เพิ่มเติม AI ช่วยจัดโครงเนื้อหาที่ครู paste จาก worksheet, Word หรือ note เป็น draft แต่ครูต้อง preview และยอมรับก่อนเผยแพร่ flow นี้ไม่มีการ scan กระดาษอัตโนมัติ

โครงการนี้คือ **REST API** บน Express 5 + TypeScript และ MongoDB: JWT authentication (อีเมล/รหัสผ่านและ Google Sign-In), lesson CRUD พร้อม access control และ optimistic concurrency, การติดตามคำตอบรายคน, คลังภาพ Cloudinary และ AI ชั้น ทั้ง streaming tutor endpoint กับ teacher copilot 11 actions

> เมื่อแก้ feature ควรเปิด [root workspace repository](https://github.com/jakkarin-promsee/hop-potato-root) ควบคู่ คู่มือพัฒนาที่นั่นอธิบาย client/server contract และ `graphify-out/` เชื่อม routes, controllers, models, client consumers การเปลี่ยน response, schema, สิทธิ์ หรือ tutor behavior ต้องดู graph และโค้ด ทั้งสองฝั่ง

> เรื่องเล่าของ product และ use cases นักเรียน/ครูอยู่ใน [workspace README](https://github.com/jakkarin-promsee/hop-potato-root#readme) และ [client README](https://github.com/Jakkarin-Promsee/hot-potato-client#use-cases) ส่วนหน้านี้เน้น API กับการติดตั้ง

หลักการสองข้อกำหนดการออกแบบ API: (1) การใช้ AI ของนักเรียนจริงไม่ถูกจำกัดด้วย quota รายคน; rate limit มีไว้กัน bot และปรับ threshold ได้ (2) ผู้ใช้ anonymous อ่านบทเรียน public และถาม tutor ได้เต็มที่ Login เพิ่มความต่อเนื่องของ chat, memory และการเก็บคำตอบ ไม่ใช่กำแพงก่อนใช้งาน

## ความสามารถ

- **AI study companion ตัวเดียวหลายโหมด:** `POST /api/chat/tutor` รองรับ `free_chat`, `question_feedback`, `write_evaluation`, `followup`; ครูตั้งทิศทางผ่านบทเรียน รองรับ SSE streaming หรือ JSON, suggestion chips และ tutor personalities หกแบบ
- **Teacher AI copilot:** `POST /api/creator/assist` มี 11 actions เช่น `import_structure` สำหรับ text เดิม, outline, draft, สร้างคำถาม และ review ครู preview และ accept ก่อนเผยแพร่; server validate JSON ที่ generate ก่อนส่งถึง editor
- **Tutor style รายบทเรียน:** `Content.agent_settings` เก็บ persona, directness, knowledge scope, guideline และนำไปรวมใน tutor instruction กับเนื้อหาที่ครูเขียน
- **Server เป็นเจ้าของบริบทบทเรียน:** โหลดและ serialize เอกสารให้ทุก AI call โดยข้อมูลพัก ตาม `updatedAt`; client ไม่ส่งเนื้อหาบทเรียนทั้งฉบับไปมา
- **Student memory:** background job ย่อบทสนทนาเป็นภาพร่างความสนใจ จุดแข็ง และจุดพัฒนา ซึ่งนักเรียนเปิดดูและลบได้ ปิดเป็นค่าเริ่มต้นตั้งแต่ 2026-07-12; เปิดด้วย `AI_MEMORY_ENABLED=true`
- **Authentication:** JWT, bcrypt, Google ID token ที่ตรวจฝั่ง server, safe auto-link ด้วย verified email, บทบาท guards (`admin` / `creator` / `learner`) และ structured 401 ให้ client logout อย่างถูกต้อง
- **Lesson storage:** TipTap documents พร้อม `public` / `link-only` / `private`, collaborators, author snapshots ที่ตามการเปลี่ยนชื่อ และ update แบบ optimistic concurrency (`409` เมื่อชนกัน)
- **Resilience และ observability:** retry network errors ของ AI, แยก fast/strong models ตามงาน, rate limit แยก surface, in-memory error ring buffer และ AI health ที่ public เห็นเฉพาะข้อมูล sanitized
- **Offline test suite:** Vitest, Supertest, in-memory MongoDB และ Gemini mock ไม่ต้องใช้ network/ฐานข้อมูล/API key จริง

## Use cases ผ่าน API

| เส้นทางใช้งาน | คำขอ flow | Authentication |
| --- | --- | --- |
| ค้นหาและอ่าน public lesson | `GET /api/content/search?explore=true` → `GET /api/content/load?id=<contentId>` | Optional; private lesson ยังตรวจสิทธิ์ |
| คุยกับ study companion | `POST /api/chat/tutor` ส่ง `contentId`, `mode: "free_chat"`, `message`; `stream: true` สำหรับ SSE | Optional; anonymous ส่ง recent turns ใน `clientThread` |
| ตอบคำถาม | client ตรวจ choice/blank หรือรับงานเขียน แล้วเรียก tutor ด้วย `question_feedback` / `write_evaluation` และ `questionContext` | Optional; login แล้วบันทึกผ่าน `/api/content-answer/:contentId` ได้ |
| สร้างและเผยแพร่บทเรียน | `POST /api/content/create` → `PUT /api/content/:id` | JWT; owner/collaborator แก้ได้ |
| นำสื่อเดิมเข้าระบบ | `POST /api/creator/assist` ด้วย `action: "import_structure"`, `payload.rawText`; preview structure และ questions | JWT และสิทธิ์ในบทเรียน |
| กำหนด tutor style | บันทึก `agent_settings` พร้อมบทเรียน | JWT และสิทธิ์ในบทเรียน |
| ดูสุขภาพ service | `GET /api/status/all` สำหรับข้อมูล public, `GET /api/status/` สำหรับ diagnostics | Public / ผู้ดูแล |

ตัวอย่าง tutor คำขอ แบบ anonymous หลังเปิดบทเรียนที่เข้าถึงได้:

```sh
curl -X POST http://localhost:5000/api/chat/tutor \
  -H 'Content-Type: application/json' \
  -d '{"contentId":"<lesson-object-id>","mode":"free_chat","message":"ช่วยอธิบายหัวข้อนี้หน่อย"}'
```

ใช้ lesson ID จริงจากฐานข้อมูล Server โหลด บริบทเองและคืน `reply`, `suggestions`, `sessionId`; เพิ่ม `"stream":true` เพื่อรับ typed SSE events ส่วน route สำหรับครูและความคืบหน้าที่บันทึกไว้ต้องมี `Authorization: Bearer <token>`

## Tech stack และสถาปัตยกรรม

| ส่วน | เทคโนโลยี |
| --- | --- |
| Runtime / Framework | Node.js, TypeScript (CommonJS), Express 5 |
| ฐานข้อมูล | MongoDB + Mongoose 9 |
| AI | Google Gemini ผ่าน `@google/genai` |
| Auth | `jsonwebtoken`, `bcryptjs`, `google-auth-library` |
| Rate limiting | `express-rate-limit` |
| Tests | Vitest, Supertest, `mongodb-memory-server` |
| Dev / Deploy | nodemon, ts-node / Render |

คำขอ ผ่าน **route → auth middleware → controller → Mongoose model → MongoDB** โดย logic ข้ามส่วนอยู่ใน `services/` และ error handler อยู่ท้ายสุด:

```text
src/
├── app.ts                   # สร้างและ export Express app ไม่เปิดพอร์ต/ต่อ DB
├── index.ts                 # dotenv → connect DB → listen
├── config/db.ts             # Mongoose connection
├── routes/                  # URL และ auth guards
├── controllers/             # validation และ business logic
├── models/                  # Mongoose schemas / data contract
├── middlewares/             # auth และ central error handler
├── services/
│   ├── lessonContext.service.ts         # serialize context, cache
│   ├── observability.service.ts         # error ring และ AI health
│   ├── contentAuthorSnapshot.service.ts # denormalized author names
│   ├── tutor/                           # persona, parsing, streaming, retry, memory, routing
│   └── creator/                         # copilot prompts, parsing, validation
└── types/                   # shared TypeScript types
```

การแยก `app.ts` กับ `index.ts` ทำให้ tests import HTTP surface ได้โดยไม่เปิดพอร์ตหรือแตะฐานข้อมูลจริง

## API reference

ทุก endpoint อยู่ใต้ `/api`; Authentication ใช้ JWT `Bearer` จาก `/api/auth/login` หรือ `/api/auth/register` Guard คือ `public`, `optional` (anonymous ได้), `auth` และ `admin`

### Auth — `/api/auth`

| Method | Path | Guard | การทำงาน |
| --- | --- | --- | --- |
| POST | `/register` | public, rate-limited | สร้างบัญชี → `{ user, token }` |
| POST | `/login` | public, rate-limited | เข้าระบบ → `{ user, token }` |
| POST | `/google` | public, rate-limited | ตรวจ GIS ID token แล้ว find/create หรือ auto-link จาก verified email |
| GET | `/recheck` | auth | ตรวจ token และคืน user ล่าสุด |
| PUT | `/change-password` | auth | เปลี่ยนรหัสผ่าน |

### Content — `/api/content`

| Method | Path | Guard | การทำงาน |
| --- | --- | --- | --- |
| GET | `/load?id=` | optional | โหลดบทเรียนและตรวจ access level |
| POST | `/create` | auth | สร้างบทเรียนว่าง → `{ content_id }` |
| PUT | `/:id` | auth | Owner/collaborator แก้; ชนกันคืน 409 |
| DELETE | `/:id` | auth | Owner ลบ |
| GET | `/search?q=&mine=&explore=` | optional | ค้นบทเรียนของตน/public/ตามชื่อ |

### Student answers — `/api/content-answer`

| Method | Path | Guard | การทำงาน |
| --- | --- | --- | --- |
| GET | `/:contentId` | auth | อ่าน answer map ของผู้ใช้ในบทเรียน |
| PUT | `/:contentId` | auth | บันทึกหนึ่งคำตอบ `{ blockId, answer }` |
| PUT | `/:contentId/bulk` | auth | แทน answer map ทั้งชุด |

### AI chat — `/api/chat`

| Method | Path | Guard | การทำงาน |
| --- | --- | --- | --- |
| POST | `/tutor` | optional, rate-limited | Tutor สี่โหมด; `stream: true` ส่ง SSE `token`/`suggestions`/`done`/`error`, ไม่เช่นนั้นคืน JSON `{ reply, suggestions, sessionId }` |
| GET | `/memory` | auth | ดู student-memory sketch |
| DELETE | `/memory` | auth | ลบ student memory |

ผู้ใช้ login มี chat ช่วงการใช้งาน ต่อ block ฝั่ง server จำกัด 50 messages; anonymous ส่ง recent thread ทุก คำขอ และเสียเพียง persistence

### Teacher copilot — `/api/creator`

`POST /assist` ต้อง auth, เป็น owner/collaborator และผ่าน rate limit ใช้ `{ contentId, action, payload }` กับ 11 actions: `outline`, `draft_section`, `import_structure`, `proofread`, `generate_questions`, `guide_answer`, `distractors`, `formula_latex`, `critic`, `lesson_meta`, `agent_settings_suggest`

### Users, history, media และ status

| ส่วน | Path | การทำงาน |
| --- | --- | --- |
| Users | `/api/users` | `GET/PUT /me/profile` สำหรับผู้ใช้; `GET /` รายชื่อทั้งหมดสำหรับ ผู้ดูแล |
| History | `/api/history` | บทเรียนที่เปิดล่าสุดเมื่อ login |
| Categories | `/api/categories` | CRUD โฟลเดอร์ในคลังภาพ |
| Images | `/api/images` | metadata ภาพจาก Cloudinary |
| Status | `/api/status` | `GET /all` แบบ public sanitized; `GET /` internals สำหรับ ผู้ดูแล |

## Data model

| Model | หน้าที่ |
| --- | --- |
| **User** | บัญชี อีเมล unique, bcrypt password (optional เมื่อใช้ Google), `googleId`, บทบาท, status |
| **UserData** | avatar, bio, metadata เพิ่มเติม |
| **Content** | owner, collaborators, title, TipTap document, access level, topics, description, tutor settings และ author names |
| **UserContent** | answer map และ progress ต่อ user/lesson |
| **LearningHistory** | ประวัติเปิดบทเรียนต่อ user/lesson |
| **ChatSession** | บทสนทนา tutor ต่อ user/lesson/block สูงสุด 50 messages |
| **StudentMemory** | interest, strength, growth area, preference, recent topic และ personality |
| **Category / Image** | คลังภาพ Cloudinary และโฟลเดอร์ |

## AI integration

Tutor ใน `src/services/tutor/` และ `src/controllers/tutor.controller.ts` สร้าง system instruction ต่อ คำขอจาก character ที่อบอุ่นและชวนคิด, กฎการสอน, บทเรียนกับคำถาม, settings ของครู, personality ที่นักเรียนเลือก และ memory digest

Feedback mode ห่อข้อความด้วยงานประเมิน โดย client ส่ง diagnostics ของ choice/blank ที่ตรวจได้แบบ deterministic ส่วนคำตอบปลายเปิดให้ model ประเมิน `free_chat` และ `followup` ส่งข้อความตามปกติ SSE และ JSON ใช้ parser เดียวกัน โดย reply มี suggestion chips ได้สูงสุดสามอัน

Quick feedback ใช้ fast model (ค่าเริ่ม `gemini-2.5-flash-lite`) ส่วน free chat, reflection และงานเขียนใช้ tutor model (ค่าเริ่ม `gemini-2.5-flash`; เปลี่ยนจาก `gemini-3.5-flash` เมื่อ 2026-07-12 เพื่อลด ผลลัพธ์ cost และตั้ง `AI_TUTOR_MODEL=gemini-3.5-flash` เพื่อกลับได้) Network errors ชั่วคราว retry พร้อม backoff

Teacher copilot ใน `src/services/creator/` ใช้ Gemini JSON mode, tolerant parser และ retry หนึ่งครั้ง Question blocks ถูก validate schema ฝั่ง server และทิ้งรายการผิดรูปก่อนถึง editor

## ความปลอดภัย

- Password hash ด้วย bcrypt cost 12 ใน pre-save hook และไม่ส่งกลับจาก endpoint
- Google Sign-In ตรวจ signature กับ audience ของ ID token ฝั่ง server
- Structured 401 (`TOKEN_EXPIRED`, `TOKEN_INVALID` ฯลฯ) ช่วย client แยกกรณีต้อง login ใหม่
- `restrictTo` กัน diagnostics และรายชื่อผู้ใช้ไว้สำหรับ ผู้ดูแล
- Auth/AI rate limits ผูก IP หรือ user ID เมื่อมี ผ่าน Render proxy (`trust proxy`)
- CORS allow-list มาจาก environment; logs ไม่เก็บข้อความนักเรียนหรือ token เป็นค่าเริ่มต้น

## เริ่มใช้งาน

ต้องมี **Node.js 20+**, npm, MongoDB, [Gemini API key](https://aistudio.google.com/), Cloudinary cloud name กับ unsigned upload preset; Google OAuth Web client ID ใช้เฉพาะ Google Sign-In

```bash
git clone https://github.com/Jakkarin-Promsee/hot-potato-server.git
cd hot-potato-server
npm install
```

สร้าง `.env` ใน root (ไฟล์นี้ถูก git-ignore):

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@<cluster>/<db>
JWT_SECRET=replace-with-a-long-random-string
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your-gemini-api-key
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_UPLOAD_PRESET=your-unsigned-preset
GOOGLE_CLIENT_ID=your-google-oauth-client-id
CORS_ORIGINS=http://localhost:5173
AI_OUTPUT_LANGUAGE=thai
```

| ตัวแปร | จำเป็น | ความหมาย |
| --- | --- | --- |
| `PORT` | ไม่ | HTTP port, ค่าเริ่ม `5000` |
| `MONGO_URI` | ใช่ | MongoDB URI; ต่อไม่ได้ process จะหยุดตอน boot |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | ใช่ | Secret และอายุ token เช่น `7d` |
| `GEMINI_API_KEY` | ใช่ | Gemini API key |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_UPLOAD_PRESET` | ใช่ | Cloudinary account และ unsigned preset |
| `GOOGLE_CLIENT_ID` | ไม่ | จำเป็นเฉพาะ `POST /auth/google` |
| `CORS_ORIGINS` | ไม่ | Browser origins คั่นด้วย comma; ไม่ตั้งจะเปิดกว้างเพื่อ dev และมี boot warning |
| `AI_OUTPUT_LANGUAGE` | ไม่ | `thai` (ค่าเริ่ม) หรือ `english` |
| `AI_FAST_MODEL` | ไม่ | Quick feedback/memory; ค่าเริ่ม `gemini-2.5-flash-lite` |
| `AI_TUTOR_MODEL` | ไม่ | Chat/reflection/writing; ค่าเริ่ม `gemini-2.5-flash` |
| `AI_MEMORY_ENABLED` | ไม่ | ปิดเป็นค่าเริ่มต้น; `true` จึงเปิด memory |
| `AI_MEMORY_EVERY_N_TURNS` | ไม่ | ความถี่ update memory; ค่าเริ่ม `3` |
| `AI_RATELIMIT_PER_10MIN`, `AI_RATELIMIT_PER_DAY` | ไม่ | กัน bot; ค่าเริ่ม `60` / `1000` |
| `AUTH_RATELIMIT_PER_10MIN` | ไม่ | Login/register ต่อ IP; ค่าเริ่ม `100` |

```bash
npm run dev      # nodemon + ts-node
npm run build    # TypeScript → dist/
npm start        # production หลัง build
```

API อยู่ที่ `http://localhost:5000`; `GET /` ส่ง health string และ `GET /api/status/all` ส่ง aggregated health

## Scripts และ tests

| Script | หน้าที่ |
| --- | --- |
| `npm run dev`, `npm run build`, `npm start` | รัน dev, compile, รัน production |
| `npm test`, `npm run test:watch` | Offline tests ปกติ/แบบ watch |
| `npm run test:ai` | Live Gemini smoke test ต้องมี key จริงและมี token cost |
| `npm run promote -- <email>` | เลื่อนผู้ใช้เป็นผู้ดูแล |
| `npm run check-models` | ตรวจรุ่น Gemini ที่ key เข้าถึงได้ |

`npm test` ใช้ `mongodb-memory-server` และ mock Gemini จึงรัน offline โดยไม่ใช้ ฐานข้อมูล/API key จริง โครง tests มี `test/setup.ts`, fixtures, `unit/`, `api/` และ `ai/` (live tests ไม่รวมใน `npm test`)

## Deployment

Render Node web service ใช้ build command `npm install && npm run build`, start command `npm start` และตั้ง required environment variables รวม `CORS_ORIGINS` ให้ตรง production client Free tier อาจ sleep เมื่อไม่มีการใช้งาน คำขอแรกหลังพักจึงช้าเพิ่มหลายวินาทีจาก AI latency; client มี loading states รองรับ

## โครงการที่เกี่ยวข้อง

[hot-potato-client](https://github.com/Jakkarin-Promsee/hot-potato-client) คือ React 19 + TypeScript web client สำหรับ lesson editor, viewer และ AI chat

## ผู้เขียนและ License

**Jakkarin Promsee** — Computer Engineering, KMUTT · [GitHub](https://github.com/Jakkarin-Promsee) · jakkarin.promsee@gmail.com

โค้ด และเอกสารต้นฉบับใช้ [MIT License](LICENSE) Third-party materials อยู่ภายใต้เงื่อนไขของเจ้าของเดิม
