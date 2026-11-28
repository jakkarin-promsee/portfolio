# Cinema Admin — Client

Frontend **React 19 + TypeScript** ของ Cinema Admin System เป็น SPA เดียวที่มีสองส่วนชัดเจน:

- **ผู้ดูแล portal** (`/admin`) ให้พนักงานที่ login จัดการหนัง รอบฉาย โรง/ที่นั่ง การจอง และรายงานรายได้
- **Customer booking** (`/booking`) ให้ลูกค้าที่ login เลือกหนัง รอบ ที่นั่ง และทำการจองจนจบ

Client เชื่อม Express API ที่ `http://localhost:5000`; การตั้ง backend ดู `../server/README.md`

## Tech stack

| ส่วน | เทคโนโลยี | Version |
| --- | --- | --- |
| UI | React | 19 |
| ภาษา | TypeScript | ~6.x, strict mode |
| Bundler | Vite | 8 |
| Routing | React Router | 7 |
| Styles | Tailwind CSS | 4 (`@tailwindcss/vite`) |
| Charts | Recharts | 3 |
| สถานะ | Zustand | 5 (`persist` middleware) |

Import alias `@/*` ชี้ `src/*` ตาม `vite.config.ts` และ `tsconfig.app.json`

## สิ่งที่ต้องเตรียมและคำสั่ง

ต้องมี Node.js 20+, npm และ Express API ที่ `http://localhost:5000`

```bash
cd client
npm install
```

| Script | การทำงาน |
| --- | --- |
| `npm run dev` | Vite dev server ที่ `http://localhost:5173` พร้อม HMR |
| `npm run build` | TypeScript check แล้วสร้าง `dist/` |
| `npm run preview` | เปิด production build ในเครื่อง |
| `npm run lint` | ESLint flat config (`eslint.config.js`) |

## API base URL

ค่าเริ่มคือ `http://localhost:5000` ซึ่งระบุใน helper สองไฟล์: `src/lib/api.ts` สำหรับ ผู้ดูแล stores และ `src/lib/customerApi.ts` สำหรับ customer flow หากต้องใช้ API host อื่น ให้เปลี่ยนค่าทั้งสองไฟล์ หรือปรับไปใช้ `import.meta.env.VITE_API_URL`

## แผนที่ routes

```text
/                               LandingPage
/login                          UserLoginPage       (login แล้วไป /booking/movies)
/admin/login                    LoginPage           (login แล้วไป /admin/)
/admin/                         DashboardPage      ─┐
/admin/movies                   MovieManagementPage │ AdminProtectedRoute
/admin/screens                  ScreenManagementPage│ (ไม่ login ไป /admin/login)
/admin/venues                   VenueManagementPage │
/admin/booking                  BookingPage         │
/admin/reports                  ReportsPage        ─┘
/booking                        CustomerBookingLayout ─┐
/booking/movies                 CustomerMoviePick      │ CustomerProtectedRoute
/booking/movies/:showId/…       CustomerShowtimePick   │ (ไม่ login ไป /login)
/booking/showings/:id/seats     CustomerSeatSelection  │
/booking/checkout               CustomerCheckoutPage   │
/booking/checkout/:bookingId    CustomerCheckoutPage ──┘
*                               NotFound (404)
```

## ผู้ดูแล portal

ทุก route ใต้ `/admin` ต้องใช้ ผู้ดูแล JWT ที่ถูกต้อง `AdminPageLayout` วาง sidebar (`NavSidebar`) และ top bar (`Topbar`) ค้างไว้รอบ `<Outlet>`

| Route | Store | สิ่งที่ทำได้ |
| --- | --- | --- |
| `/admin/` | `useDashboardStore` | Stat cards สี่ใบ, กราฟยอดจองเจ็ดวัน, ตารางรอบฉายที่กำลังจะมาถึงวันนี้ |
| `/admin/movies` | `useMovieStore` | Card grid เพิ่ม/แก้/ลบหนัง; server กันการลบถ้ามีรอบฉาย |
| `/admin/screens` | `useShowingStore` + `useMovieStore` | Timeline รายชั่วโมงต่อ venue และตารางรอบฉาย; สร้างรอบแล้วระบบเติม seats |
| `/admin/venues` | `useVenueStore` | รายชื่อ venue พร้อมจำนวนที่นั่ง กดเข้าไปจัด seat assignments |
| `/admin/booking` | `useBookingStore` | รายการจองแบ่งหน้า ค้น/กรองสถานะและวัน พร้อม Cancel |
| `/admin/reports` | local `useState` | เลือก week/month/year ดูกราฟ area/bar และ stat cards; aggregate แบบ read-only จึงไม่ต้องมี global store |

## Customer booking flow

ส่วน `/booking` ต้องใช้ customer JWT และแสดงภายใต้ `CustomerBookingLayout`:

```text
Landing (/) → Login (/login) → Movie Picker (/booking/movies)
→ Showtime Picker (/booking/movies/:showId/showtimes)
→ Seat Selection (/booking/showings/:showingId/seats)
→ Checkout (/booking/checkout) → Confirmation (/booking/checkout/:bookingId)
```

| Page | API | หน้าที่ |
| --- | --- | --- |
| `CustomerMoviePick` | `GET /api/movies` | เลือกหนัง เรียงตาม availability |
| `CustomerShowtimePick` | `GET /api/showings?show_id=` | เลือกรอบของหนัง |
| `CustomerSeatSelection` | `GET /api/customer/showings/:id/seats` | ผังที่นั่ง Free / Reserved / Confirmed |
| `CustomerCheckoutPage` | `POST /api/customer/bookings`, `POST .../checkout`, `POST .../complete` | สร้าง booking → checkout → complete |

Customer API ทุก คำขอ ผ่าน `customerApi` ใน `src/lib/customerApi.ts` ซึ่งแนบ JWT จาก `useCustomerAuth` store

## สถาปัตยกรรมและสถานะ flow

```text
Page component
  → Zustand store action เช่น fetchMovies()
    → api.ts / customerApi.ts (typed fetch wrapper + JWT)
      → Express API (:5000)
        → MySQL
```

`src/lib/api.ts` อ่าน token จาก `useAuthStore` และส่ง ผู้ดูแล กลับ `/admin/login` เมื่อเจอ 401 ส่วน `src/lib/customerApi.ts` อ่านจาก `useCustomerAuthStore` และส่งลูกค้ากลับ `/login`

## Zustand stores

| Store | Persist | สถานะ |
| --- | --- | --- |
| `useAuth` | ใช่ (`cinema-admin-auth`) | `{ authed, token }` |
| `useCustomerAuth` | ใช่ (`cinema-customer-auth`) | `{ authed, token, user }` |
| `useMovieStore` | ไม่ | `{ movies, loading, error }` |
| `useShowingStore` | ไม่ | `{ showings, venues, loading, error }` |
| `useBookingStore` | ไม่ | `{ bookings, loading, error }` |
| `useDashboardStore` | ไม่ | `{ stats, trend, upcoming, loading }` |
| `useVenueStore` | ไม่ | `{ venues, seats, selectedVenueId, loading, error }` |

Store ที่ persist ใช้ middleware ของ Zustand กับ `localStorage`

## Authentication

### ผู้ดูแล

`POST /api/auth/login` ตรวจอีเมล รหัสผ่าน และ `role = 'Admin'` แล้วส่ง JWT อายุแปดชั่วโมง Store `useAuthStore` เก็บ token ใน `localStorage`; ผู้ดูแล requests แนบ `Authorization: Bearer <token>` หาก server คืน 401 จะล้าง store และไป `/admin/login`

### Customer

`POST /api/auth/customer/login` ใช้ JWT เหมือนกันแต่ตรวจ `role = 'Customer'` Store `useCustomerAuthStore` เก็บ token ใน `localStorage` และคำขอที่มี customer scope ผ่าน `customerApi.ts`; 401 ส่งไป `/login`

บัญชี demo:

| บทบาท | Email | Password |
| --- | --- | --- |
| ผู้ดูแล | `admin@cinema.com` | `Admin@1234` |
| Customer | `john@example.com` | `User@1234` |

## ระบบ theme

`AdminPageLayout` ตั้ง `data-admin-theme="light"` หรือ `"dark"` บน wrapper ตาม route: Dashboard/Reports เป็น light และ Movies/Screens/Venues/Booking เป็น dark สีใน component อ้าง CSS custom properties เช่น `var(--color-surface)` โดย `src/index.css` เป็น แหล่งข้อมูลหลัก ของ tokens

`UrlPathConfig.ts` เก็บ `ADMIN_PATH_CONFIG` ซึ่งเป็น แหล่งข้อมูลหลัก ของ path, ป้ายกำกับเมนูนำทาง, icon และชุดสีต่อ route ทั้ง `NavSidebar` กับ `Topbar` อ่านจากที่เดียวกัน

## โครงสร้างโปรเจกต์

```text
client/
├── index.html
├── vite.config.ts
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── eslint.config.js
├── vercel.json                  # SPA fallback บน Vercel
└── src/
    ├── main.tsx                 # StrictMode + BrowserRouter + App
    ├── App.tsx                  # routes และ auth guards
    ├── index.css                # color tokens
    ├── lib/                     # admin/customer API และ UI helpers
    │   ├── api.ts
    │   ├── customerApi.ts
    │   ├── customerBookingUi.ts
    │   └── seatRowGrouping.ts
    ├── assets/                  # hero, login, fallback poster, navbar icons
    ├── components/              # layout, LoginShell, UrlPathConfig, modals
    │   ├── AdminPageLayout.tsx
    │   ├── NavSidebar.tsx
    │   ├── Topbar.tsx
    │   ├── LoginShell.tsx
    │   ├── UrlPathConfig.ts
    │   └── editModal/
    ├── pages/                   # admin และ customer pages
    │   ├── LandingPage.tsx
    │   ├── Login.tsx
    │   ├── UserLogin.tsx
    │   ├── Dashboard.tsx
    │   ├── MovieManagement.tsx
    │   ├── ScreenManagement.tsx
    │   ├── VenueManagement.tsx
    │   ├── Booking.tsx
    │   ├── Report.tsx
    │   ├── NotFound.tsx
    │   └── customer/
    │       ├── CustomerBookingLayout.tsx
    │       ├── CustomerMoviePick.tsx
    │       ├── CustomerShowtimePick.tsx
    │       ├── CustomerSeatSelection.tsx
    │       └── CustomerCheckoutPage.tsx
    └── store/                   # useAuth, useCustomerAuth, Movie/Showing/Booking/Dashboard/Venue
```

## Production build

```bash
npm run build
```

ผลคือ `dist/` ที่มี static HTML/JS/CSS แอปใช้ `BrowserRouter` จึงต้องให้ host ส่ง `index.html` เมื่อ path ไม่ตรงกับไฟล์จริง (`vercel.json` มี catch-all rewrite) สำหรับ host อื่น Nginx ใช้ `try_files $uri /index.html` และ Apache ใช้ `FallbackResource /index.html`

## แก้ปัญหาเบื้องต้น

| อาการ | ตรวจจุดนี้ |
| --- | --- |
| Refresh `/admin/movies` แล้วหน้าว่าง/404 | เปิด SPA history fallback ตามหัวข้อ Production build |
| Login แล้ว “Failed to fetch” | API ต้องรันที่ `:5000` และ CORS ต้องอนุญาต `:5173` |
| Poster ไม่ขึ้น | Server ส่งภาพผ่าน Cloudinary; ตรวจ `CLOUDINARY_*` ใน `server/.env` |
| TypeScript error หลังแก้ โค้ด | รัน `npm run build` ให้ `tsc -b` แสดง error |
| Sidebar icon ผิด/หาย | ตรวจ `src/assets/navbar/<name>.png` ให้ตรง `iconPath("<name>")` ใน `UrlPathConfig.ts` |

## License

โค้ด และเอกสารต้นฉบับของ Jakkarin Promsee ใช้ [MIT License](LICENSE); third-party materials ใช้เงื่อนไขของเจ้าของเดิม
