# Calisthenics course booking MVP — client

**เส้นทางที่กดดูได้ตั้งแต่เลือกแผนฝึก ทดลองจ่าย ไปจนถึงเลือกเวลานัด**

React · TypeScript · Vite · Responsive UI · Express API แยกส่วน

client นี้เป็น prototype ของบริการโค้ช calisthenics แบบออนไลน์และ onsite ผู้เข้าชมเทียบแผนและดูสรุปคำสั่งซื้อได้ API จริงรองรับการสมัครบัญชี sign-in ตาม บทบาท การสร้างบัญชีเทรนเนอร์โดยผู้ดูแล และสถานะ service ส่วนการจอง การจ่ายเงิน ยอดใน dashboard และ skill progress เป็น **เดโมที่ใช้ข้อมูลตัวอย่างใน client** ยังไม่เชื่อม booking หรือ payment backend

![หน้าแรกพร้อมทางเลือกการฝึก](docs/01-home.webp)

## เริ่มใช้งาน

1. ติดตั้ง Node.js กับ npm snapshot นี้ build ด้วย Node.js 24
2. เปิด [server](../server/README.md) พร้อม MongoDB และ environment variables
3. ใน `client/` ติดตั้ง dependency ด้วย `npm ci` แล้วสร้าง `client/.env.local`:

   ```dotenv
   VITE_API_URL=http://localhost:5000/api
   ```

4. รัน `npm run dev` แล้วเปิด URL จาก Vite ซึ่งปกติคือ [http://localhost:5173](http://localhost:5173)

หน้าแรก การเทียบแผน และ skill tree สาธารณะ render ได้โดยไม่มี server แต่การสมัคร ลงชื่อเข้าใช้ การสร้างเทรนเนอร์ และหน้า status ต้องใช้ API ค่า `VITE_API_URL` ถูก compile เข้า client จึงต้อง build ใหม่เมื่อเปลี่ยนสำหรับ deployment **อย่าใส่ secret ในตัวแปร `VITE_`**

## เส้นทางการใช้งาน

screenshot ด้านล่างจับจาก build ปัจจุบันด้วย Playwright ที่ viewport 1440 × 900 และ pixel density 2× ภาพที่ลงชื่อเข้าใช้ใช้ demo ช่วงการใช้งานใน browser โดย mock `/auth/me` ไม่มีการเปลี่ยนบัญชี การจอง หรือ payment จริง ข้อมูลที่เห็นเป็นค่าคงที่ใน client อยู่แล้ว

### เทียบการฝึกออนไลน์กับ onsite

เปิด **Plans** จากหน้าแรก เทียบราคา ระยะเวลา ข้อดี และข้อพิจารณาตัวอย่าง ปุ่ม **Select Plan** เปิดสรุปคำสั่งซื้อ ราคาและข้อความแผนอยู่ใน `src/pages/Plans.tsx`

![card แผนฝึกออนไลน์และ onsite](docs/02-plans.webp)

### ตรวจคำสั่งซื้อ

เลือกแผน ปรับจำนวน package ด้วย **−** และ **+** แล้วใส่ note เรื่องอาการบาดเจ็บหรือแพ้ได้ ยอดรวมเปลี่ยนใน modal **Proceed to Payment** พาผู้ที่ยังไม่ลงชื่อเข้าใช้ไป sign-in ก่อนเปิด flow จ่ายเงินแบบภาพ แผนกับ note ที่เลือกไม่ได้บันทึกผ่าน API

![สรุปจำนวน package note และยอดรวม](docs/03-order-summary.webp)

### สมัครหรือเข้าสู่ระบบ

เปิด **Login** แล้วกด **Create account** เพื่อสมัคร user มี portal แยกสำหรับ user, trainer และผู้ดูแล ด้วยอีเมล/รหัสผ่าน บัญชี trainer สร้างโดยผู้ดูแล ส่วนบัญชี ผู้ดูแล bootstrap ได้จาก environment บน server เมื่อลงชื่อเข้าใช้สำเร็จ client เก็บ token กับ user ใน local storage และตรวจ `/auth/me` เมื่อ reload

![หน้า sign-in ของ user](docs/04-user-login.webp)

ปุ่ม **Forgot password?** และ **Continue with Google** ที่เห็นยังไม่มี backend flow ใน MVP นี้

### ดู dashboard ผู้ฝึก

dashboard แสดงตัวอย่าง ช่วงการใช้งานที่จะมาถึง การเปลี่ยนตาราง ช่องติดต่อโค้ช และยอดแผน รายการเหล่านี้เป็นข้อมูลตัวอย่างคงที่ ไม่เปลี่ยนตามการกดจองหรือจบเดโมจ่ายเงิน

![dashboard พร้อม session และยอดตัวอย่าง](docs/05-dashboard.webp)

### ทดลอง flow การชำระเงิน

หน้าจ่ายแสดง transaction ตัวอย่าง เปิดดูรายละเอียด ข้อตกลงร่าง ยืนยันเงื่อนไข ดู **PromptPay QR จำลอง** และเลือกไฟล์ภาพสลิป การจบ flow เปลี่ยนสถานะเฉพาะในสถานะของหน้านั้น **ไม่เก็บเงินจริง ไม่ upload ไฟล์ ไม่ตรวจโอน และไม่บันทึก transaction**

![รายการชำระเงินตัวอย่าง](docs/06-payment.webp)
![dialog QR จำลองกับตัวเลือกสลิป](docs/06-payment-qr.webp)

### ทดลองปฏิทินจอง

จากช่วงการใช้งานของ user หรือ trainer เปิด **Booking** เลือกเทรนเนอร์ เวลาที่ว่าง แผนตัวอย่าง เลื่อนเวลาที่เสนอหากต้องการ แล้วดูสรุป ปฏิทินมี slot ไม่ว่างที่ seed ไว้สำหรับวันนี้/พรุ่งนี้ ช่วงพักกลางวัน และยอด package ตัวอย่าง **Save Booking** แสดงสถานะบันทึกช่วงสั้นๆ เท่านั้น refresh แล้วการเลือกกลับค่าเดิม ไม่มี reservation หรือ conflict lock บน server

![ปฏิทินจองพร้อมเวลาและเทรนเนอร์](docs/07-booking.webp)
![สรุปวัน เทรนเนอร์ แผน และยอดตัวอย่าง](docs/07-booking-summary.webp)

### ดู skill tree

route สาธารณะ `/skilltree` กับ `/skilltree/evaluate` แสดงพัฒนาการของท่าและหน้าประเมิน สลับ branch และเปิด skill เพื่อดูรายละเอียดได้ status, level และ XP เป็นค่าคงที่ใน `src/components/skill-tree/data/skills.ts` ยังไม่บันทึกตามบัญชี

![skill tree และ progress ตัวอย่าง](docs/08-skill-tree.webp)

## อะไรเชื่อม server แล้ว

| Flow | แหล่งข้อมูลจริงตอนนี้ |
| --- | --- |
| สมัคร ลงชื่อเข้า และตรวจช่วงการใช้งาน | Express API กับ MongoDB |
| ผู้ดูแล สร้างบัญชี trainer | Express API กับ MongoDB |
| สถานะ server/ฐานข้อมูล/environment | Express API |
| แผนและราคาที่แสดง | ค่าคงที่ใน client |
| dashboard, payment, slot จอง และยอด | demo data ใน client |
| skill tree และ XP | demo data ใน client |

อ่าน [README ฝั่งเซิร์ฟเวอร์](../server/README.md) สำหรับเส้นทางคำขอและการตั้งค่า หน้าเว็บส่ง JWT เป็น `Authorization: Bearer <token>` และเบราว์เซอร์เก็บข้อมูลใต้ชื่อ `auth-storage` ของ Zustand ในพื้นที่เก็บข้อมูลของเครื่อง

## พัฒนาและส่งต่องาน

```sh
npm run dev      # Vite development server
npm run build    # ตรวจ TypeScript และ build ไป dist/
npm run preview  # ดู production build
npm run lint     # ESLint
```

| ตำแหน่ง | หน้าที่ |
| --- | --- |
| `src/App.tsx` | route และบทบาท gate |
| `src/pages/` | landing, plans, auth, dashboard, booking, payment, status |
| `src/components/` | navigation, order modal, skill tree และ UI ร่วม |
| `src/stores/auth.store.ts` | auth API และช่วงการใช้งานที่เก็บไว้ |
| `src/stores/status.store.ts` | สถานะของ API status |
| `src/lib/axios.ts` | API base URL และ bearer interceptor |
| `docs/` | screenshot และ script จับภาพ |

### โครงสร้าง โครงการ

```text
client/
├── docs/                     screenshot และ Playwright capture script
├── public/                   SVG สาธารณะ
├── src/
│   ├── assets/               ภาพที่ import
│   ├── components/           navigation, modal, route guard, UI
│   │   └── skill-tree/       หน้าทักษะและข้อมูลตัวอย่าง
│   ├── lib/                  Axios และ utilities
│   ├── pages/                หน้าตาม route
│   ├── stores/               auth/status state
│   ├── App.tsx               router และกฎสิทธิ์
│   ├── index.css             global styles
│   └── main.tsx              React entry point
├── AGENTS.md
├── README.md
├── package.json
├── vite.config.ts
└── vercel.json
```

หากจะสร้างผลิตภัณฑ์จองจริง ทีมถัดไปต้องนิยามแผนที่บันทึกได้ availability/time zone, reservation lock, การหักยอด package, payment provider หรือการตรวจสลิป, workflow โค้ช, notification และการดูแลข้อมูลสุขภาพ UI นี้ให้จุดตั้งต้นที่จับต้องได้ ไม่ได้ให้ production guarantee เหล่านั้น

หากจะจับ screenshot ใหม่ ให้ build client เสิร์ฟ `dist/` ที่ port 4173 แล้วรัน `docs/capture_screenshots.py` ด้วย Python Playwright กับ Pillow script mock ช่วงการใช้งานใน browser สำหรับหน้าเดโม แล้วเขียน WebP ลง `docs/`

## สัญญาอนุญาต

โค้ดและเอกสารต้นฉบับที่ Jakkarin Promsee เขียนอยู่ภายใต้ [MIT License](LICENSE) โค้ด asset ชุดข้อมูล และวัสดุของบุคคลที่สามยังอยู่ภายใต้เงื่อนไขเดิมของแต่ละรายการ
