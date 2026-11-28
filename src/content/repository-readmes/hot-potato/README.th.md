# 🥔 Hot Potato

**บทเรียนที่ครูเป็นผู้นำทาง AI study companion และพื้นที่ให้นักเรียนคิดออกเสียงได้เต็มที่**

นักเรียนจำนวนมากอ่านเอกสารประกอบการเรียนได้ แต่ไม่มีคนอยู่ตรงนั้นให้ถามว่า *ทำไม* ลองทดสอบความคิดด้วย หรือคุยต่อหลังได้คำตอบ ช่องว่างนี้ยิ่งกว้างสำหรับคนที่เข้าถึงครูและการติวได้จำกัด Hot Potato ช่วยให้ฝึกคิดอย่างมีเหตุผลผ่านบทเรียนที่ครูสร้าง คำถามที่ชวนอธิบายเหตุผล และ AI companion ที่คุยต่อได้อย่างอิสระ

**ครูเป็นเจ้าของเนื้อหาและทิศทางการเรียนรู้** ครูเขียนเองหรือนำโน้ตกับใบงานเดิมเข้ามา เลือกว่าจะรับข้อเสนอใดจาก AI และกำหนดวิธีที่ tutor ควรตอบในแต่ละบทเรียน AI ช่วยจัดเนื้อหาที่วางเข้ามาให้เป็นบทเรียนเว็บ ส่วนสำหรับนักเรียนมันเป็นคู่สนทนาที่เป็นมิตรกับคำถามปลายเปิด ไม่ใช่ผู้เขียนหลักสูตร หน้านักเรียนออกแบบโดยเริ่มจากภาษาไทยและโทรศัพท์ เพื่อให้คนที่ไม่ถนัดเทคโนโลยีเริ่มอ่านและถามได้โดยไม่ต้องมีบัญชี

**[ลองใช้งาน](https://hot-potato-client.vercel.app/)** · [คู่มือนักเรียน](https://hot-potato-client.vercel.app/guide/learning) · [คู่มือครู](https://hot-potato-client.vercel.app/guide/creating)

README นี้เป็น **ทางเข้าหลัก** ทั้งด้านผลิตภัณฑ์และ codebase เริ่มจากตัวอย่างการใช้งานพร้อมภาพ แล้วใช้ [คู่มือสำหรับนักพัฒนา](#คู่มือสำหรับนักพัฒนา) เพื่อเดินข้าม โครงการ ทั้งสาม

<img src="docs/screenshots/landing.webp" alt="หน้าแรกของ Hot Potato พร้อมทางเข้าสำหรับนักเรียนและครู" width="800">

## การใช้งาน

Hot Potato มีเส้นทางสองฝั่งที่เชื่อมกัน ครูดูแลเนื้อหา คำถาม และแนวทางของ tutor; นักเรียนอ่าน ลองเสนอความคิด และคุยกับ AI companion บนโทรศัพท์หรือคอมพิวเตอร์ [README ของ client](https://github.com/Jakkarin-Promsee/hot-potato-client#use-cases) มีภาพคู่มือทุกฉาก ส่วนหน้านี้พาดูเส้นทางหลักตั้งแต่ต้นจนจบ

UI เริ่มจากภาษาไทยและสลับเป็นอังกฤษได้ ภาพหน้าจอแสดงฉบับไทย โดยจับจาก client ที่กำลังรันและบทเรียนสาธิตด้วย Playwright ที่ความละเอียด 2× ภาพหน้าแรกถ่ายใหม่จาก UI ปัจจุบัน ส่วนฉากอื่นมาจาก workflow [`capture-guide.mjs`](https://github.com/Jakkarin-Promsee/hot-potato-client/blob/main/scripts/capture-guide.mjs) ของ client

### นักเรียน: ค้นหาและเริ่มอ่านบทเรียน

เปิด **Explore** ค้นหาบทเรียนสาธารณะ แล้วเลือกการ์ดของบทเรียนนั้น สามารถ bookmark บนเครื่องปัจจุบันเพื่อกลับมาอ่าน ภายใน viewer ข้อความ สื่อ และคำถามที่ครูจัดไว้จะอยู่ด้วยกัน เส้นทางนี้ใช้ภาษาไทยเป็นหลัก เหมาะกับโทรศัพท์ มีขั้นตอนชัด และไม่บังคับ sign in สำหรับบทเรียนสาธารณะหรือ AI chat

| ค้นหาบทเรียน | อ่านบทเรียน |
| --- | --- |
| <img src="docs/screenshots/learning-02-explore.webp" alt="หน้า Explore ที่มีช่องค้นหาและการ์ดบทเรียน" width="340"> | <img src="docs/screenshots/learning-03-viewer.webp" alt="หน้าอ่านบทเรียนบนโทรศัพท์" width="340"> |

### นักเรียน: ตอบ รับ feedback แล้วถามต่อ

คำถามมีทั้ง multiple choice, คำตอบเขียน, ลากเติมช่องว่าง และพิมพ์เติมช่องว่าง เมื่อตอบจะได้ feedback ที่อ้างอิงบริบทของบทเรียน คำถามแนะนำต่อและปุ่ม **Ask AI** ชวนให้คุยต่อ: ถามสิ่งที่ยังไม่เข้าใจ ลองทดสอบแนวคิด หรือสำรวจเรื่องใกล้เคียง แทนที่จะหยุดแค่ถูกหรือผิด Tutor ออกแบบให้ชวนคิดโดยไม่ทำให้นักเรียนรู้สึกผิดเมื่อคำตอบไม่ตรง Server ดึงบทเรียนของครูมาเป็นบริบท และครูเลือกได้ว่าจะให้ tutor อยู่เฉพาะในบทเรียนหรือพูดถึงความรู้ทั่วไปที่เกี่ยวข้อง

| ตอบคำถาม | อ่าน feedback | ถาม tutor |
| --- | --- | --- |
| <img src="docs/screenshots/learning-04a-choice.webp" alt="คำถามแบบเลือกตอบในบทเรียน" width="360"> | <img src="docs/screenshots/learning-05-feedback.webp" alt="feedback จาก AI และคำถามชวนคิดต่อ" width="360"> | <img src="docs/screenshots/learning-06-askai.webp" alt="บทสนทนากับ Ask AI เกี่ยวกับบทเรียน" width="340"> |

คำถามเขียนและคำถามเติมช่องว่างอยู่ในเส้นทางบทเรียนเดียวกัน:

| คำตอบเขียน | ลากเติมช่องว่าง |
| --- | --- |
| <img src="docs/screenshots/learning-04b-write.webp" alt="คำถามที่ให้เขียนคำตอบ" width="360"> | <img src="docs/screenshots/learning-04c-blankdrag.webp" alt="คำถามแบบลากเพื่อเติมคำ" width="360"> |

นักเรียนเลือกบุคลิกของ tutor ได้หกแบบ ผู้ที่ sign in จะมีคำตอบและประวัติการเรียนที่บันทึกไว้ ความจำของ tutor ดูและลบได้จาก profile แต่ **การอัปเดตความจำอัตโนมัติปิดไว้โดยค่าเริ่มต้นบน server**

<img src="docs/screenshots/learning-07-personality.webp" alt="ตัวเลือกบุคลิกของ tutor" width="340">

### นักเรียน: กลับมาเรียนต่อ

เมื่อมีบัญชี บทเรียนที่เคยเปิดจะอยู่ใน **History** และเรียกคำตอบที่ส่งไว้กลับมาได้ Profile แสดงร่างความจำของ tutor พร้อมปุ่มลบ ฟีเจอร์ความจำพักไว้โดยค่าเริ่มต้น การสร้างความจำใหม่อัตโนมัติต้องให้ผู้ดูแลเปิด `AI_MEMORY_ENABLED=true`

| ประวัติการเรียน | ความจำของ tutor |
| --- | --- |
| <img src="docs/screenshots/learning-08a-history.webp" alt="บทเรียนที่เพิ่งเปิด" width="340"> | <img src="docs/screenshots/learning-08b-memory.webp" alt="การ์ดความจำของ tutor" width="340"> |

### ครู: สร้างและเผยแพร่บทเรียน

ครู sign in สร้างบทเรียน แล้วเขียนใน desktop editor เพิ่ม rich text, ภาพ, ภาพวาด, สูตร และ question blocks ได้ หากมีใบงาน Word หรือโน้ตเดิม สามารถวางข้อความใน **Import existing material** ให้ AI เสนอโครงสร้างบทเรียนและคำถาม ระบบไม่ได้สแกนกระดาษโดยตรง ครูต้องดู preview และยอมรับข้อเสนอแต่ละชิ้นก่อนเข้าบทเรียน เอกสารบันทึกอัตโนมัติ และ block ชุดเดียวกันจะแสดงใน viewer ของนักเรียน

ตอนเผยแพร่ เลือกสิทธิ์ **public**, **link-only** หรือ **private** ได้ ครูตั้งแนวทางการตอบของ tutor เป็นรายบทเรียน เช่น persona, ข้อแนะนำเฉพาะ, การตอบตรงๆ และขอบเขตของความรู้ทั่วไปที่เกี่ยวข้อง ครูยังเป็นผู้รับผิดชอบสิ่งที่สอน ส่วน AI ช่วยเตรียมเนื้อหาและช่วยนักเรียนคิดต่อ

**เขียนบทเรียน:**

<img src="docs/screenshots/creating-03-editor-overview.webp" alt="editor บทเรียนบน desktop" width="760">

**เพิ่มสื่อและสูตร:**

<img src="docs/screenshots/creating-05a-media.webp" alt="เครื่องมือสื่อใน editor" width="760">

<img src="docs/screenshots/creating-06-formula.webp" alt="เครื่องมือสร้างสูตรคณิตศาสตร์แบบภาพ" width="360">

**เพิ่มคำถาม:**

<img src="docs/screenshots/creating-07a-question-panel.webp" alt="เครื่องมือคำถามใน editor" width="760">

<img src="docs/screenshots/creating-07b-question-creator.webp" alt="หน้าสร้างคำถาม" width="360">

**ใช้ AI copilot จัดโครงสร้างเนื้อหาเดิม ร่าง และช่วยตรวจ:**

<img src="docs/screenshots/creating-08a-ai-hub.webp" alt="เครื่องมือ AI สำหรับครู" width="760">

<img src="docs/screenshots/creating-08b-draft-preview.webp" alt="preview ร่างจาก AI ก่อนครูยอมรับ" width="760">

<img src="docs/screenshots/creating-09a-critic.webp" alt="ข้อเสนอแนะจาก AI ต่อบทเรียน" width="760">

**กำหนดแนวทาง tutor เผยแพร่ และแชร์:**

<img src="docs/screenshots/creating-09b-publish-modal.webp" alt="หน้าตั้งค่าการเผยแพร่" width="760">

<img src="docs/screenshots/creating-10-share.webp" alt="เครื่องมือแชร์บทเรียน" width="760">

## คู่มือสำหรับนักพัฒนา

### 1. ทำงานใน workspace ที่มีสาม โครงการ

โครงการ รากนี้เป็น **แผนที่การเชื่อมระบบ** เก็บสถาปัตยกรรมข้ามส่วน บันทึกการดำเนินงาน และ `graphify-out/` ซึ่งเป็น knowledge graph เชื่อมแนวคิดของ client กับ server ทั้งสองฝั่งเป็น Git repositories ที่ deploy แยกได้ ควร checkout รากนี้ไว้ข้างกันเมื่อต้องทำ feature ที่ข้าม API boundary

| โครงการ | สิ่งที่ดูแล | เริ่มอ่าน |
| --- | --- | --- |
| **Root repo นี้** | สถาปัตยกรรมระบบ เส้นทางข้อมูล คำแนะนำ testing/operations และ Graphify | README นี้ → [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) → [`docs/data-flow.md`](docs/data-flow.md) |
| [**hot-potato-client**](https://github.com/Jakkarin-Promsee/hot-potato-client) | React app, routes, editor/viewer, สถานะ และการเรียก API จาก browser | [Client README](https://github.com/Jakkarin-Promsee/hot-potato-client#readme) → [client `CLAUDE.md`](https://github.com/Jakkarin-Promsee/hot-potato-client/blob/main/CLAUDE.md) |
| [**hot-potato-server**](https://github.com/Jakkarin-Promsee/hot-potato-server) | HTTP contract, auth, lesson storage, AI orchestration และ persistence | [Server README](https://github.com/Jakkarin-Promsee/hot-potato-server#readme) → [server `CLAUDE.md`](https://github.com/Jakkarin-Promsee/hot-potato-server/blob/main/CLAUDE.md) |

การ clone root repo **ไม่ได้รวม โค้ดต้นฉบับของ client/server** โฟลเดอร์สองชุดนั้นถูก ignore และมี `.git` ของตัวเอง หากต้องสร้าง layout สำหรับพัฒนา:

```sh
git clone https://github.com/jakkarin-promsee/hop-potato-root.git Hot-Potato
cd Hot-Potato
git clone https://github.com/Jakkarin-Promsee/hot-potato-client.git client
git clone https://github.com/Jakkarin-Promsee/hot-potato-server.git server
```

รัน Git ในโครงการที่เป็นเจ้าของไฟล์ที่แก้ การเปลี่ยนเอกสารระบบอยู่ใน root การแก้ editor อยู่ใน client และ API อยู่ใน server Feature ที่ข้ามระบบอาจต้องแก้ทั้งสาม repo

### 2. เข้าใจขอบเขตของระบบ

```mermaid
flowchart LR
    B[Browser] --> C[React client<br/>Vite · TypeScript]
    C -->|REST /api · JWT when signed in| S[Express server<br/>TypeScript]
    C -->|SSE tutor stream| S
    C -->|unsigned image upload| CL[Cloudinary]
    S --> DB[(MongoDB)]
    S --> AI[Google Gemini]
    S -->|image metadata| CL
```

Client เป็น React 19 SPA ใช้ Vite, Tailwind, Zustand, TipTap, Fabric และ KaTeX; server ใช้ Express 5 กับ Mongoose ใน deployment ที่ตั้งค่าไว้ Vercel ให้บริการ client, Render รัน API, MongoDB เก็บข้อมูล, Cloudinary เก็บภาพ และ Gemini สร้างคำตอบ AI **สัญญา API** อยู่ใน `server/src/routes/*` และ controller; client ใช้ผ่าน store และ API helper ส่วนไฟล์ `.model.ts` ของ server เป็นเจ้าของ data contract

เส้นทางหลักที่ข้ามขอบเขตนี้:

| การกระทำของผู้ใช้ | ทางเข้าฝั่ง client | Server และข้อมูลที่เก็บ |
| --- | --- | --- |
| ค้นหาและเปิดบทเรียน | `Explore.tsx` / `TiptapView.tsx` → `content.store.ts` → Axios | `GET /api/content/search`, `GET /api/content/load` → `content.controller.ts` → `Content` |
| ตอบคำถาม | `Question*View.tsx` → `content-answer.store.ts`; feedback ผ่าน `tutorApi.ts` | `/api/content-answer/:contentId` เก็บคำตอบผู้มีบัญชี; `/api/chat/tutor` สร้าง feedback |
| ถาม tutor | UI บทเรียน/คำถาม → `tutorApi.ts` ใช้ `fetch` สำหรับ SSE | `tutor.controller.ts` → `lessonContext.service.ts` → `services/tutor/*` → Gemini; `ChatSession` เก็บประวัติผู้มีบัญชี |
| สร้างและแก้บทเรียน | `Create.tsx` / `TipTapCanvas.tsx` → `content.store.ts` | `POST /api/content/create`, `PUT /api/content/:id` → `Content`; ใช้ optimistic concurrency |
| ใช้ AI ฝั่งครู | AI panel ใน editor → `creatorApi.ts` | `POST /api/creator/assist` → `services/creator/*`; client แสดง preview ก่อนเพิ่มเนื้อหา |
| Sign in | `Login.tsx` → `auth.store.ts` → `axios.ts` | `/api/auth/*` → JWT และข้อมูลผู้ใช้; คำขอที่ผ่าน auth แนบ Bearer token |

[Server README](https://github.com/Jakkarin-Promsee/hot-potato-server#api-reference) มีตาราง route/guard เต็ม และ [`docs/data-flow.md`](docs/data-flow.md) มีลำดับ call อย่างละเอียด AI streaming ตั้งใจใช้ `fetch` แทน Axios จึงต้องตรวจทั้งสองช่องทางเมื่อแก้ auth, error หรือ base URL

### 3. รักษากติกาของผลิตภัณฑ์

1. **บทเรียนสาธารณะและ AI ใช้ได้โดยไม่มีบัญชี:** การอ่านเนื้อหา public และการเรียก tutor ใช้ optional authentication; sign in เพิ่มการบันทึกข้อมูล อย่าใส่ login guard หน้าเนื้อหา public หรือ AI
2. **ไม่จำกัด AI สำหรับนักเรียนจริงเป็นโควตา:** Rate limit มีไว้กัน bot abuse อย่างสมเหตุสมผล ไม่ใช่ paywall
3. **เอกสาร TipTap เป็น แหล่งข้อมูลหลัก ของบทเรียน:** นิยามคำถาม canvas, สูตร และข้อมูล block ต้องอยู่ใน node attributes เพื่อให้ autosave กับ viewer ใช้เอกสารเดียวกัน
4. **Server เป็นเจ้าของบริบทบทเรียนสำหรับ AI:** browser ส่ง ID และ turn ปัจจุบัน; `lessonContext.service.ts` โหลดและแปลงบทเรียนที่เชื่อถือได้ ไม่ใช้สำเนาข้อความที่ browser ประกอบเองเป็นแหล่งอ้างอิงของ AI
5. **AI ฝั่งครูต้องมี preview และ acceptance:** Copilot เสนอ ครูตัดสินใจ ตรวจข้อมูลคำถามที่ AI สร้างก่อนใส่เอกสาร
6. **นักเรียนที่ไม่ถนัดเทคโนโลยีต้องยังใช้ได้:** รักษาทางเดินบนโทรศัพท์ ภาษาไทย feedback ที่เห็นชัด และการเริ่มใช้โดยไม่ต้องมีบัญชี
7. **ครูกำหนดเจตนาการสอนและสไตล์ tutor:** เนื้อหาที่ import กับร่าง AI ต้องผ่านครู `agent_settings` รายบทเรียนกำหนดน้ำเสียง ความตรง ขอบเขต และแนวทางการตอบ

เหตุผลและ failure modes อยู่ใน [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md); ตำแหน่ง guard อยู่ใน [`docs/security-model.md`](docs/security-model.md); วงจร คำขอ อยู่ใน [`docs/data-flow.md`](docs/data-flow.md)

### 4. ใช้ Graphify หาโค้ดข้าม โครงการ

[`graphify-out/graph.html`](graphify-out/graph.html) เป็นแผนที่ภาพ และ [`GRAPH_REPORT.md`](graphify-out/GRAPH_REPORT.md) บอกกลุ่มกับที่มาของ build ถ้ามี Graphify CLI ให้ค้นความสัมพันธ์ก่อนเปลี่ยน flow:

```sh
graphify query "how does a student question reach the tutor and save feedback"
graphify path "QuestionChoiceView" "tutor.controller.ts"
graphify explain "lessonContext.service.ts"
```

ใช้ผลค้นเพื่อหาทั้งสองฝั่งของ interaction แล้วอ่านโค้ดต้นฉบับ และ `CLAUDE.md` ใกล้เคียง graph เป็นตัวช่วยนำทาง ไม่ใช่ตัวแทน โค้ดต้นฉบับ ปัจจุบัน; report บันทึก revision ตอน build และการแก้โค้ดภายหลังอาจทำให้ node หรือ edge บางจุดเก่า ควร rebuild หลังเปลี่ยนโครงสร้างใหญ่

### 5. รันแอปทั้งระบบในเครื่อง

ใช้ Node.js **20.19+ หรือ 22.12+** และ npm Server ต้องมี MongoDB, JWT secret และ Gemini API key สำหรับ AI จริง Cloudinary credentials เปิด image upload; Google sign-in ต้องใช้ Web client ID ที่ตรงกันทั้งสองฝั่ง เก็บ secret ใน `.env` ที่ถูก ignore ดูตัวเลือกทั้งหมดใน [ตาราง environment ของ server](https://github.com/Jakkarin-Promsee/hot-potato-server#environment-variables) และ [ของ client](https://github.com/Jakkarin-Promsee/hot-potato-client#getting-started)

เริ่มจาก `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/hot-potato
JWT_SECRET=replace-with-a-long-random-secret
GEMINI_API_KEY=your-gemini-key
CORS_ORIGINS=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_UPLOAD_PRESET=your-unsigned-preset
```

ใน `client/.env` ให้ Vite ชี้มาที่ API เดียวกันและใช้ Cloudinary account เดียวกัน:

```env
VITE_API_URL=http://localhost:5000
VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
VITE_CLOUDINARY_UPLOAD_PRESET=your-unsigned-preset
```

ติดตั้งและเริ่มแต่ละฝั่งใน terminal ของตัวเอง:

```sh
cd server
npm install
npm run dev
```

```sh
cd client
npm install
npm run dev
```

เปิด `http://localhost:5173` ค่าเริ่มต้นของ API คือ `http://localhost:5000` และ `GET /api/status/all` ให้ดู health แบบ public การสร้างบทเรียนต้อง sign in แต่การค้นหาบทเรียน public และคุยกับ tutor ไม่ต้อง Desktop editor ออกแบบสำหรับครูบนคอมพิวเตอร์; การอ่านและ chat ของนักเรียนเริ่มจากโทรศัพท์

### 6. แก้ feature ที่ข้ามขอบเขตระบบ

เริ่มจากเส้นทางของผู้ใช้ แล้วตามใน graph และ [`docs/data-flow.md`](docs/data-flow.md):

| สิ่งที่เปลี่ยน | จุดที่ต้องแก้ | สิ่งที่ต้องตรวจ |
| --- | --- | --- |
| **API field หรือ endpoint ใหม่** | Server route → controller → model/service → client store/helper → UI | รูป คำขอ/response, guard, anonymous path และ test ทั้งสองฝั่ง |
| **Lesson block ใหม่** | TipTap node attrs → editor → read-only viewer → `lessonContext.service.ts` หาก AI ต้องอ่าน | save/reload, viewer, บริบท AI และเอกสารเก่า |
| **พฤติกรรม tutor** | `client/.../tutorApi.ts` → `/api/chat/tutor` → `services/tutor/*` | สี่ modes, SSE/JSON fallback, anonymous `clientThread`, ช่วงการใช้งาน ผู้มีบัญชี |
| **เครื่องมือ copilot ของครู** | AI panel / `creatorApi.ts` → `/api/creator/assist` → prompt/parser/validator | ขอบ preview/accept, ผลลัพธ์ ผิดรูป, guard ของ owner/collaborator |
| **Auth หรือสิทธิ์เข้าถึง** | Client route guard และ Axios/fetch → server auth middleware/content checks | เส้นทางมีบัญชีและ anonymous, การจัดการ 401, public/link-only/private |

อัปเดตเอกสาร root หากการเปลี่ยนส่งผลต่อกติกาของระบบหรือ flow ข้าม repo แผนที่เฉพาะทางอยู่ใน [`docs/ui-structure.md`](docs/ui-structure.md), [`docs/ui-state.md`](docs/ui-state.md), [`docs/data-model.md`](docs/data-model.md) และ `CLAUDE.md` ของแต่ละผลิตภัณฑ์

### 7. ตรวจงานก่อนเรียกว่าเสร็จ

หากแก้ข้าม repo ให้รัน offline suites ทั้งสองฝั่ง รวมถึง build/lint ที่เกี่ยวข้อง:

```sh
(cd server && npm test && npm run build)
(cd client && npm test && npm run lint && npm run build)
```

Server ใช้ Supertest, MongoDB ในหน่วยความจำ และ Gemini mock; client ใช้ Vitest กับ happy-dom การทดสอบ Gemini จริง (`server/npm run test:ai`) ต้องใช้ key และมีค่า token จึงเหมาะก่อน release ส่วนการ smoke test ให้ลองบทเรียน public ทั้งแบบ sign in และ anonymous แล้วสร้าง/แก้/เผยแพร่ในฐานะครู ดู `/status` กับ `/api/status/all` เมื่อตรวจปัญหา API หรือ AI [คู่มือ testing](docs/testing.md) และ [operations](docs/operations.md) มีรายการเต็ม

ภาพใน README มาจาก Playwright guide pipeline ของ client (`client/scripts/seed-guide-demo.mjs` และ `client/scripts/capture-guide.mjs`) ส่วนภาพหน้าแรกอัปเดตด้วย `client/scripts/capture-readme-landing.mjs` seed workflow เขียนข้อมูลสาธิตลงฐานข้อมูลที่ local API ชี้อยู่ จึงควรใช้ฐานข้อมูลสาธิตแยกเมื่อถ่ายภาพใหม่ โค้ดต้นฉบับ ภาพอยู่ใน client repo; ภาพที่เลือกถูกคัดลอกมา commit ใน root เพราะมี Git history ของตัวเอง

### 8. เอกสารและสถานะปัจจุบัน

| อ่าน | เพื่อดู |
| --- | --- |
| [`AGENT.md`](AGENT.md) และ [`CLAUDE.md`](CLAUDE.md) | วิธีทำงานของ agent, ขอบเขต Git และหลักผลิตภัณฑ์ |
| [`docs/README.md`](docs/README.md) | สารบัญเอกสารระบบ |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | ภาพรวมและการตัดสินใจสำคัญ |
| [`docs/data-flow.md`](docs/data-flow.md) | เส้นทาง auth, lesson, answer, tutor และ copilot |
| [`docs/security-model.md`](docs/security-model.md) | Route guard, JWT, CORS และ privacy |
| [`docs/testing.md`](docs/testing.md) และ [`docs/operations.md`](docs/operations.md) | การตรวจงาน deployment, health checks และ incident |
| [Client README](https://github.com/Jakkarin-Promsee/hot-potato-client#readme) / [Server README](https://github.com/Jakkarin-Promsee/hot-potato-server#readme) | คำสั่ง สคริปต์ API และภาพของแต่ละ repo |

เส้นทางหลักของครูและนักเรียนทำงานแล้ว [เว็บสาธิต](https://hot-potato-client.vercel.app/) ใช้ลอง UI ได้ ส่วนโค้ดต้นฉบับ และ configuration ในเครื่องเป็นหลักอ้างอิงสำหรับรายละเอียดการทำงาน

## สัญญาอนุญาต

โค้ดและเอกสารต้นฉบับที่ Jakkarin Promsee เขียนอยู่ภายใต้ [MIT License](LICENSE) ส่วนโค้ด asset ชุดข้อมูล และวัสดุของบุคคลที่สามอยู่ภายใต้เงื่อนไขต้นฉบับของแต่ละรายการ
