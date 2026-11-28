# Hot Potato — Client

**แพลตฟอร์มเรียนรู้ที่ครูสร้างบทเรียนโต้ตอบได้ และนักเรียนมี AI tutor ช่วยคิดระหว่างเรียน**

[**Showcase**](https://hot-potato-client.vercel.app/) · [**Server repository**](https://github.com/Jakkarin-Promsee/hot-potato-server) · [**Workspace repository**](https://github.com/jakkarin-promsee/hop-potato-root)

## ภาพรวม

Hot Potato เป็นแพลตฟอร์ม full-stack สำหรับนักเรียนที่อยู่ไกลโรงเรียนคุณภาพและอินเทอร์เน็ตที่เสถียร ครูซึ่งไม่จำเป็นต้องเก่งเทคนิคสร้างบทเรียน rich content พร้อมคำถามชวนคิดได้ นักเรียนอ่าน ตอบ และถาม AI tutor (Google Gemini) เกี่ยวกับเนื้อหาอย่างอิสระ AI ตอบเป็นภาษาไทยโดยค่าเริ่มต้นด้วยน้ำเสียงที่ช่วยคิดต่อ แทนการตรวจถูกผิดอย่างเดียว

Product ที่ deploy ได้แยกสอง โครงการ: **ที่นี่คือ web client** ส่วน workspace โครงการ เก็บเอกสารสถาปัตยกรรมที่เชื่อมสองฝั่ง

> หากกำลังแก้ feature ให้เปิด [root workspace repository](https://github.com/jakkarin-promsee/hop-potato-root) ด้วย [developer guidebook](https://github.com/jakkarin-promsee/hop-potato-root#developer-guidebook) และ `graphify-out/` knowledge graph เชื่อม UI, API, model และ tutor concept ก่อนเปลี่ยน endpoint, lesson block, auth flow หรือ AI behavior ควรตรวจโค้ด ปัจจุบันทั้ง client และ server

| โครงการ | บทบาท | Stack | Deploy |
| --- | --- | --- | --- |
| **hot-potato-client** (หน้านี้) | Web app: editor ครู, viewer นักเรียน, AI chat | React 19, TypeScript, Vite 7, Tailwind CSS v4 | Vercel |
| [**hot-potato-server**](https://github.com/Jakkarin-Promsee/hot-potato-server) | REST API: auth, lesson, progress, AI ชั้น | Express 5, TypeScript, MongoDB/Mongoose 9, Gemini | Render |

หลัก product สองข้อคือ (1) ไม่ตั้ง quota AI ต่อนักเรียนจริง rate limit ใช้กัน bot และปรับได้ตาม environment (2) anonymous อ่าน public lessons และใช้ tutor ได้เต็มที่ Login เพิ่มการบันทึกคำตอบ ประวัติ chat และ tutor memory

## เส้นทางใช้งาน

UI เริ่มจากภาษาไทยและสลับอังกฤษได้ ภาพใช้ seeded guide lesson กับ demo accounts ถ่ายผ่าน Playwright ที่ resolution **2×** ภาพ landing อัปเดตจาก client ที่รันจริงด้วย [`scripts/capture-readme-landing.mjs`](scripts/capture-readme-landing.mjs) ภาพ lesson/editor มาจาก [`scripts/capture-guide.mjs`](scripts/capture-guide.mjs) ซึ่งควรถ่ายใหม่เมื่อ UI เปลี่ยนมาก ในแอปมี walkthrough ที่ `/guide/learning` และ `/guide/creating`

<img src="docs/readme-landing.webp" alt="หน้าแรกแยกเส้นทางนักเรียนและครู" width="800">

### นักเรียน: ค้นหาและอ่านโดยไม่ต้อง login

1. เปิด `/` แล้วเลือก **Start exploring** หรือไป `/explore`
2. ค้นด้วยชื่อบทเรียน สลับ **All**, **Bookmarked**, **Recent**; bookmark เก็บบนอุปกรณ์
3. เปิด public lesson; viewer แสดงข้อความ สื่อ และคำถามตามลำดับที่ครูเขียน

| ค้นหาบทเรียน | อ่านบทเรียน |
| --- | --- |
| <img src="public/guide/learning-02-explore.webp" alt="หน้าค้นหาและ bookmark" width="340"> | <img src="public/guide/learning-03-viewer.webp" alt="บทเรียนบนมือถือ" width="340"> |

### นักเรียน: ตอบคำถามและคุยต่อจาก feedback

บทเรียนมี multiple-choice, เขียนคำตอบ, ลากคำเติมช่อง และพิมพ์เติมช่อง เมื่อตอบแล้วจะได้รับ feedback; คำตอบแบบเขียนประเมินเหตุผลด้วย AI คำถามแนะนำและ conversation thread ของแต่ละข้อช่วยให้คิดต่อได้

| เลือกคำตอบ | เขียนคำตอบ | เติมช่องว่าง |
| --- | --- | --- |
| <img src="public/guide/learning-04a-choice.webp" alt="คำถามแบบเลือก" width="360"> | <img src="public/guide/learning-04b-write.webp" alt="คำถามแบบเขียน" width="360"> | <img src="public/guide/learning-04c-blankdrag.webp" alt="คำถามแบบลากคำ" width="360"> |

<img src="public/guide/learning-05-feedback.webp" alt="AI feedback พร้อมคำถามชวนคิดต่อ" width="360">

### นักเรียน: ถาม tutor ได้อย่างอิสระ

กด **Ask AI** ในบทเรียนแล้วถามด้วยภาษาของตัวเอง คำตอบ stream เข้า chat โดยอิงบทเรียน พร้อมคำถามต่อยอด Anonymous ก็ใช้ได้ ส่วนบัญชีที่ login จะมีประวัติสนทนาบน server

| ถามเกี่ยวกับบทเรียน | เลือกสไตล์ tutor |
| --- | --- |
| <img src="public/guide/learning-06-askai.webp" alt="บทสนทนากับ AI" width="340"> | <img src="public/guide/learning-07-personality.webp" alt="ตัวเลือกบุคลิก tutor" width="340"> |

### นักเรียน: กลับมาเรียนและตั้งค่าการใช้งาน

ผู้ใช้ที่ login เปิด **History** เพื่อกลับไปยังบทเรียน และ **Profile** เพื่อดูหรือลบ tutor memory การอัปเดต memory อัตโนมัติยัง **ปิดเป็นค่าเริ่มต้น** ฝั่ง server แต่หน้า memory แสดงข้อมูลเดิมได้ **Settings** มีภาษา theme และขนาดตัวอักษร

| ประวัติ | Tutor memory | Settings |
| --- | --- | --- |
| <img src="public/guide/learning-08a-history.webp" alt="บทเรียนที่เปิดล่าสุด" width="340"> | <img src="public/guide/learning-08b-memory.webp" alt="การ์ดความจำของ tutor" width="340"> | <img src="public/guide/learning-09-settings.webp" alt="ตั้งค่าภาษาและหน้าตา" width="340"> |

### ครู: สร้างและเขียนบทเรียน

1. Login เปิด **Create** แล้วสร้างบทเรียน
2. เขียนบน desktop editor โดยใช้ rail ด้านซ้ายเพิ่มข้อความ สื่อ สูตร และคำถาม พร้อมเครื่องมือจัดรูปแบบ
3. เพิ่มภาพ วาดภาพ หรือสร้างสูตรคณิตศาสตร์แบบ visual ได้

**เริ่มสร้างบทเรียน:**

<img src="public/guide/creating-01-create-page.webp" alt="หน้า Create สำหรับครู" width="760">

**เปิด editor แล้วเขียนและจัดรูปแบบ:**

<img src="public/guide/creating-02-blank-editor.webp" alt="editor ว่าง" width="760">
<img src="public/guide/creating-03-editor-overview.webp" alt="editor พร้อมเนื้อหา" width="760">
<img src="public/guide/creating-04-writing.webp" alt="เครื่องมือเขียน" width="760">

**เพิ่มสื่อและสูตร:**

<img src="public/guide/creating-05a-media.webp" alt="เครื่องมือเพิ่มภาพและสื่อ" width="760">
<img src="public/guide/creating-06-formula.webp" alt="เครื่องมือสร้างสูตรคณิตศาสตร์" width="360">

### ครู: เพิ่มคำถามและใช้ AI copilot

เพิ่ม question block แล้วกำหนดโจทย์ ตัวเลือก และคำแนะนำ Rail **AI** ช่วยวาง outline, ร่าง ปรับข้อความ สร้างคำถาม และ review บทเรียน งานที่ generate จะเข้าเอกสารก็ต่อเมื่อครู preview และยอมรับ

<img src="public/guide/creating-07a-question-panel.webp" alt="question blocks ใน editor" width="760">
<img src="public/guide/creating-07b-question-creator.webp" alt="ฟอร์มสร้างคำถาม" width="360">
<img src="public/guide/creating-08a-ai-hub.webp" alt="AI tools ตามขั้นตอนการเขียน" width="760">
<img src="public/guide/creating-08b-draft-preview.webp" alt="preview outline จาก AI ก่อนยอมรับ" width="760">
<img src="public/guide/creating-09a-critic.webp" alt="AI review บทเรียน" width="760">

### ครู: เผยแพร่และแชร์

ตรวจบทเรียน เลือก **public**, **link-only** หรือ **private** ตั้งแนวทาง tutor รายบทเรียน แล้วเผยแพร่เพื่อคัดลอกลิงก์ ครูเพิ่ม collaborators มาช่วยดูแลได้

<img src="public/guide/creating-09b-publish-modal.webp" alt="ตั้งค่าการเผยแพร่และ tutor" width="760">
<img src="public/guide/creating-10-share.webp" alt="ตัวเลือกแชร์หลังเผยแพร่" width="760">

## ความสามารถ

### สำหรับนักเรียน

- **Lesson viewer:** rich text, ภาพ, ตาราง, YouTube, สูตร และ drawing แสดง read-only จาก document format เดียวกับ editor
- **Question blocks ห้าแบบ:** multiple choice, งานเขียนที่ AI ประเมิน, เติมคำด้วยตัวเลือก, พิมพ์เติมคำ และ AI tutor แบบปลายเปิด
- **Streaming tutor:** SSE ส่ง token ทีละส่วน render เป็น safe Markdown พร้อม suggestion chips สูงสุดสามข้อ และ thread ต่อคำถาม
- **Tutor personalities หกแบบ:** เลือกสไตล์ที่ชอบ บันทึกตัวเลือกและแนบไปกับ AI call
- **Memory controls:** ผู้ใช้ที่ login ดูและลบ sketch ใน Profile ได้; update/injection ปิดเป็นค่าเริ่มต้น เปิดด้วย `AI_MEMORY_ENABLED=true`
- **ไม่มี login wall:** anonymous อ่าน public lesson และใช้ AI เต็มที่ โดยส่ง client-side บริบท ต่อ คำขอ
- **บันทึกคำตอบและประวัติ:** autosave ต่อ block และแสดงบทเรียนล่าสุด

### สำหรับครู

- **Block editor บน TipTap 3:** image node ที่ resize ได้, Fabric.js canvas, visual formula builder ที่ serialize เป็น LaTeX และ render ด้วย KaTeX, question blocks ห้าแบบ
- **AI copilot ใน editor:** 11 actions ตั้งแต่ outline, draft, import, proofreading หก presets, คำถาม, guide answer, distractors, lesson critic ถึง publish metadata; ทุกผลต้องผ่าน **preview → accept**
- **Tutor controls รายบทเรียน:** persona, การตอบตรง, scope และ guideline
- **Access control:** public, link-only, private และ collaborators
- **Image library:** อัปโหลด Cloudinary และจัดโฟลเดอร์

### Platform และ AI engine ฝั่ง server

- `POST /api/chat/tutor` endpoint เดียวสำหรับ free chat, question feedback, writing evaluation, follow-up พร้อม SSE และ JSON fallback
- Server โหลดและข้อมูลพัก บริบทบทเรียน เอง client ไม่ต้องส่งเนื้อหาบทเรียนทุกครั้ง
- งานเบาไป fast Gemini model งาน coaching ไป model ที่แรงกว่า และ retry network failure ชั่วคราว
- Email/password (bcrypt), Google Sign-In ผ่าน verified GIS ID token, JWT และบทบาท guards
- Optimistic concurrency คืน 409 เมื่อแก้ชนกัน
- UI ไทย/อังกฤษ และภาษาไทยเป็นค่าเริ่มของ AI ผลลัพธ์
- Light/dark, ขนาดตัวอักษรทั้งแอป, self-hosted fonts และ route-level โค้ด splitting; TipTap/Fabric/KaTeX แยก lazy chunks ทำให้ entry chunk ราว 138 kB gzipped

## สถาปัตยกรรม

Client คุยกับ server ผ่าน REST API Axios instance เดียวแนบ JWT `Bearer` token; AI stream กลับผ่าน SSE Production วาง static SPA บน **Vercel**, API บน **Render**, ข้อมูลบน **MongoDB Atlas**, ภาพบน **Cloudinary**, inference บน **Gemini**

### Client (โครงการนี้)

```text
src/
├── App.tsx              # router และ route guards
├── main.tsx             # React root
├── index.css            # Tailwind v4 และ theme tokens
├── pages/               # lazy-loaded routes ยกเว้น Landing
├── layouts/             # AppLayout ผ่าน <Outlet/>
├── components/
│   ├── ui/              # shadcn/ui
│   ├── editor/          # TipTap, Fabric, question blocks
│   │   ├── extensions/  # custom nodes และ tutorApi.ts
│   │   ├── ai/          # teacher copilot
│   │   └── FormulaBlock/ # visual builder → LaTeX
│   └── *.tsx            # TopNav, guards, ThemeToggle ฯลฯ
├── stores/              # Zustand auth, content, answers
├── hooks/               # Fabric hooks
├── lib/                 # axios, creator API, cloudinary, utils
└── types/
```

การตัดสินใจสำคัญ: student AI call ผ่าน `src/components/editor/extensions/tutorApi.ts` (`callTutor` / `callTutorStream`) teacher copilot ผ่าน `src/lib/creatorApi.ts`; SSE fallback เป็น JSON หากล้มก่อน token แรก TipTap document เป็น แหล่งข้อมูลหลัก ของ block data รวม canvas/questions/formula Route guards คือ `ProtectedRoute`, `RequireLogin`, `PublicRoute` ใน `App.tsx` Auth token อยู่ใน Zustand store เดียว Axios อ่านจากนอก React และตอบ structured 401 ด้วย logout/redirect เฉพาะ protected paths

### Server

Express 5 + TypeScript แบบ MVC: **route → auth middleware → controller → Mongoose model** พร้อม service ชั้น สำหรับ lesson serialization, AI persona, retry และ observability

| กลุ่ม | Base path | หน้าที่ |
| --- | --- | --- |
| Auth | `/api/auth` | Register, login, Google Sign-In, token recheck, เปลี่ยนรหัสผ่าน |
| Content | `/api/content` | สร้าง โหลด แก้ ลบ ค้นบทเรียน และ access control |
| Answers | `/api/content-answer` | answer map และ save |
| AI chat | `/api/chat` | tutor และ memory |
| Teacher copilot | `/api/creator` | 11 authoring actions |
| Users | `/api/users` | Profile และผู้ดูแล user list |
| History | `/api/history` | บทเรียนล่าสุด |
| Media | `/api/categories`, `/api/images` | Cloudinary library |
| Status | `/api/status` | public health และผู้ดูแล diagnostics |

API, data model, AI internals และ security เต็มอยู่ใน [server README](https://github.com/Jakkarin-Promsee/hot-potato-server#readme)

## Tech stack

| ส่วน | เทคโนโลยี |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 7 |
| Styling | Tailwind CSS v4, shadcn/ui, Radix, lucide-react, sonner |
| สถานะ | Zustand, TanStack Query |
| Routing/HTTP | React Router 7, Axios |
| Text/canvas | TipTap 3, Fabric.js 7, KaTeX, react-markdown, remark-gfm |
| Backend/DB | Node.js, Express 5, TypeScript, MongoDB/Mongoose 9 |
| AI/Auth | Gemini, JWT, bcrypt, Google Identity Services |
| Media/Tests | Cloudinary; Vitest + happy-dom; Supertest + in-memory MongoDB |
| Deploy | Vercel, Render, MongoDB Atlas |

## เริ่มใช้งาน

ใช้สอง terminal: API และ web app ต้องมี **Node.js 20.19+** หรือ 22.12+, npm, MongoDB (local หรือ [Atlas](https://www.mongodb.com/atlas)), [Gemini API key](https://aistudio.google.com/), Cloudinary และ Google OAuth Web client ID หากใช้ Google Sign-In

### 1. ตั้ง server

```bash
git clone https://github.com/Jakkarin-Promsee/hot-potato-server.git
cd hot-potato-server
npm install
```

สร้าง `hot-potato-server/.env`:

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

ตัวเลือก model, rate limit และ memory ดู [server README](https://github.com/Jakkarin-Promsee/hot-potato-server#readme) รัน `npm run dev` ที่ `http://localhost:5000`; ตรวจ `GET /` และ `GET /api/status/all`

### 2. ตั้ง client

```bash
git clone https://github.com/Jakkarin-Promsee/hot-potato-client.git
cd hot-potato-client
npm install
```

สร้าง `hot-potato-client/.env`; มีเพียงตัวแปรขึ้นต้น `VITE_` ที่ถูกส่งถึง browser:

```env
VITE_API_URL=http://localhost:5000
VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
VITE_CLOUDINARY_UPLOAD_PRESET=your-unsigned-preset
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id
```

`VITE_API_URL` ต้องเป็น base URL ไม่มี slash ท้าย Cloudinary ใช้ account/preset ตรง server `VITE_GOOGLE_CLIENT_ID` เป็น optional; ไม่ตั้งจะซ่อนปุ่ม Google Sign-In ถ้าใช้ต้องตรง `GOOGLE_CLIENT_ID` ของ server และลงทะเบียน `http://localhost:5173` เป็น authorized origin จากนั้น `npm run dev` แล้วเปิด `http://localhost:5173` ลองอ่าน public lesson แบบ anonymous หรือ login เพื่อสร้างบทเรียน; tutor ต้องมี `GEMINI_API_KEY` ฝั่ง server

## Scripts และ tests

| Script | หน้าที่ |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Production build ลง `dist/` |
| `npm run preview` | เปิด production build ในเครื่อง |
| `npm run lint` | ESLint |
| `npm test` | Vitest + happy-dom offline |

ทั้งสอง โครงการ มี offline tests โดยไม่ใช้ network, ฐานข้อมูลจริง หรือ API key: client ใช้ Vitest + happy-dom ทดสอบ stores, Axios, guards, editor bridges, copilot และ pages ใต้ `src/**/__tests__/`; server ใช้ Vitest + Supertest, in-memory MongoDB และ mocked Gemini ครอบคลุม endpoint groups, prompts และ retry ใช้ `npm test` ในแต่ละ โครงการ

## Deployment

| ฝั่ง | Platform | Configuration |
| --- | --- | --- |
| Client | **Vercel** | `npm run build` → `dist/`; `vercel.json` rewrite path ไป `index.html`; ตั้ง `VITE_*` ให้ชี้ production API |
| Server | **Render** | `npm install && npm run build`, `npm start`; ตั้ง `.env` ที่จำเป็น รวม `CORS_ORIGINS` ของ client |

Render free tier อาจพัก API ตอน idle; คำขอแรกจึงช้าหลายวินาทีเพิ่มจาก AI latency และ client มี loading states รองรับ

## โครงการที่เกี่ยวข้อง

[hot-potato-server](https://github.com/Jakkarin-Promsee/hot-potato-server) มี auth, lesson, progress, Gemini และ API reference เต็ม

## ผู้เขียนและ License

**Jakkarin Promsee** — Computer Engineering, KMUTT · [GitHub](https://github.com/Jakkarin-Promsee) · jakkarin.promsee@gmail.com

โค้ด และเอกสารต้นฉบับใช้ [MIT License](LICENSE); third-party materials ใช้เงื่อนไขของเจ้าของเดิม
