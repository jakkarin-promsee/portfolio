# PredictPeopleAssistant

นี่เป็นโปรเจกต์ hackathon ที่ผมทำตอนปีหนึ่งมหาวิทยาลัย ไอเดียคือให้เจ้าหน้าที่เห็นจำนวนคนในแต่ละพื้นที่และถาม AI ว่าควรตอบสนองอย่างไร ขอบเขตที่วางไว้ใหญ่กว่าสิ่งที่ทีมทำทัน: เว็บมีกราฟกับหน้าถามตอบ แต่ prediction model, ฐานข้อมูล และ hosted backend ยังไม่ประกอบเป็นระบบเดียว README นี้บันทึกทั้งไอเดียแรกและสิ่งที่โค้ดต้นฉบับที่เหลืออยู่ทำจริง **ยังไม่ใช่ระบบพร้อมใช้ใน production**

## โค้ดปัจจุบันทำอะไรได้

- เปิด `/data?area=1&idx=0` เพื่อดูข้อมูลจำนวนคนห้ารายการจากหนึ่งในไฟล์ JSON ของห้าพื้นที่ แสดงเป็นกราฟ พร้อมข้อความจาก Upstage Solar
- เปลี่ยน `idx` เพื่อเลื่อนหน้าต่างข้อมูลทีละ **หนึ่ง record** หรือใช้ปุ่มเปลี่ยนพื้นที่
- พิมพ์คำถามจากหน้าพื้นที่เพื่อเปิด `/q` ซึ่งแสดงคำถามและคำตอบจาก Upstage
- เปิด `/area1.html` ถึง `/area4.html` เพื่อดู mockup แบบ static รุ่นก่อนที่ใส่ค่ากราฟคงที่

กราฟ `/data` อ่านข้อมูลตัวอย่างที่บันทึกไว้ **ไม่ได้** รันโมเดล `.h5` เพื่อทำนายสด ป้ายกำกับ แกน X เช่น `now` และ `10m next` เป็นข้อความคงที่ ไม่ได้ตรวจว่าตรงกับ timestamp ใน JSON

## รันในเครื่อง

ต้องมี Node.js กับ npm แอปใช้ Express, EJS และ OpenAI SDK ที่ตั้งให้เรียก Upstage Solar หากต้องการคำตอบ AI บน `/data` หรือ `/q` ให้ตั้ง `OPENAI_API_KEY` เป็น key ของ Upstage ชื่อตัวแปรมาจาก SDK แม้ปลายทางเป็น Upstage

```powershell
npm ci
$env:OPENAI_API_KEY = "YOUR_UPSTAGE_API_KEY"
npm start
```

เปิด `http://localhost:3000/data?area=1&idx=0` หน้า root แสดงเพียง `Server running...` server ใช้ port `3000` และควรเริ่มจาก root ของโครงการ เพราะ route อ่าน JSON ด้วย path เทียบ โฟลเดอร์ที่กำลังใช้งาน

**การดูแล secret:** Git history ของโครงการ เคย track `.env` อย่า commit API key จริงอีก หาก key จริงเคยอยู่ในไฟล์นั้น ควร revoke หรือ rotate ก่อนแชร์ โครงการ การลบไฟล์ใน commit ใหม่ไม่ได้ลบจาก history เดิม

## ส่วนที่ยังไม่ประกอบครบ

| ส่วน | สถานะในโค้ด |
| --- | --- |
| Prediction model | มี `models_AI/my_new_model_3_30.h5` และ script ทดลองแปลง TensorFlow.js แต่ Express ไม่โหลดหรือรันโมเดล |
| ฐานข้อมูล | Python เตรียม CSV และอัปโหลดไป local MongoDB; runtime ของเว็บอ่าน `public/density_of_people_Area*.json` โดยตรง |
| AI advice | route เรียก Upstage Solar แต่ prompt มีจำนวนคน hardcode ทุกพื้นที่ ซึ่งอาจไม่ตรง `area` กับ `idx`; หาก call ล้ม หน้าแสดง `Error during API request` |
| Deployment | มี `vercel.json` แต่ README เดิมบันทึก server crash เมื่อเชื่อม MongoDB และ Upstage บน Vercel; `app.js` ยังเรียก `app.listen()` โดยตรง ยังไม่มีผลยืนยัน deployment ปัจจุบัน |
| UI | `/` ไม่มีลิงก์ dashboard; ปุ่ม Search ใน `areaN.ejs` ส่งเลขพื้นที่ **ถัดไป**; `public/search/search.js` อ้าง `/ask` ที่ไม่มี route |

บันทึกเดิมระบุว่าเดโมใช้ข้อมูลที่คำนวณไว้กับ local server แทนระบบ hosted ที่ตั้งใจ นี่เป็นประวัติของโปรเจกต์ ไม่ใช่ผลทดสอบ deployment ล่าสุด

## ไฟล์หลัก

```text
app.js                           เริ่ม Express, static files, routes และ EJS
routers/router.js                GET /, /data, /q และการเรียก Upstage
views/areaN.ejs                  กราฟและช่องถาม
views/search.ejs                 หน้าคำถามกับคำตอบ
public/density_of_people_*.json ข้อมูลตัวอย่าง Areas 1–5
public/area*.html, area*.js      static mockup รุ่นก่อน
UploadCSVtoMongoDB/              CSV และ script เตรียม/อัปโหลดข้อมูล
models_AI/                       โมเดล .h5 ที่ยังไม่เชื่อมเว็บ
vercel.json                      config deployment แบบทดลอง
```

[คู่มือสถาปัตยกรรม](#คู่มือสถาปัตยกรรม) ด้านล่างแสดง คำขอ flow, data flow และขอบเขตของแต่ละส่วน

## เทคโนโลยี

เว็บใช้ Node.js, Express, EJS, Chart.js จาก CDN และ OpenAI SDK เพื่อเรียก Upstage Solar งานเตรียมข้อมูลใช้ Python, pandas, PyMongo ส่วนโมเดลที่เก็บไว้เป็น Keras `.h5` การมีไฟล์หรือ dependency ในโครงการ ไม่ได้หมายความว่าส่วนนั้นเชื่อมกับเว็บแล้ว

---

## คู่มือสถาปัตยกรรม

ส่วนนี้แยก **ระบบที่ตั้งใจ** ออกจาก **คำขอ path ที่ทำงานจริง** เพื่อไม่ให้อ่านกราฟ snapshot ว่าเป็นผลทำนายสด

### 1. เป้าหมายโปรเจกต์

เจ้าหน้าที่ควรเลือกพื้นที่ ดูจำนวนคนที่คาด และถาม AI ถึงการตอบสนอง pipeline ที่วางไว้คือ people-count data → prediction model → chart → AI advice โดยมีฐานข้อมูลและเว็บที่ host ออนไลน์ prototype สุดท้ายใช้ JSON snapshot แทนโมเดลและฐานข้อมูล runtime

### 2. ภาพรวม runtime

```mermaid
flowchart LR
    B[Browser] -->|GET /data or /q| E[Express app.js]
    E --> R[routers/router.js]
    R -->|Read selected area| J[public/density_of_people_Area1-5.json]
    R -->|Chat Completions| U[Upstage Solar API]
    J --> R
    U --> R
    R -->|Render| V[views/areaN.ejs or search.ejs]
    V -->|HTML and Chart.js CDN| B
```

`app.js` ให้บริการไฟล์ใน `public/` ลงทะเบียน router ตั้ง EJS และฟังที่ port 3000 `routers/router.js` อ่าน JSON เตรียมค่ากราฟ เรียก Upstage แล้ว render HTML ไม่มี scheduler, WebSocket หรือ model inference process ใน Node.js runtime

### 3. คำขอ flow

| Route | Input | พฤติกรรม | ผลลัพธ์ |
| --- | --- | --- | --- |
| `GET /` | ไม่มี | คืนข้อความพื้นฐาน | `Server running...` |
| `GET /data` | `area` เริ่มที่ 1; `idx` เริ่มที่ 0 | จำกัด `area` ใน 1–5 อ่าน JSON เลือกสูงสุดห้า record จาก `idx` และเรียก Upstage ด้วยคำถามที่กำหนดไว้ | HTML จาก `views/areaN.ejs` พร้อมกราฟและคำแนะนำ |
| `GET /q` | `area`, `idx`, `q` | อ่าน JSON และเตรียม `graphData` แต่ไม่ใช้ข้อมูลกราฟใน prompt; ส่ง `q` กับจำนวนคน hardcode ไป Upstage | HTML จาก `views/search.ejs` |

`GET /data?area=2&idx=0` เลือกห้า record แรกของ Area 2 ค่ากราฟมาจาก `number_people` แต่ป้ายกำกับ `now`, `10m next`, `20m next`, `30m next`, `60m next` เป็นข้อความคงที่ ไม่ได้คำนวณจาก `dater`/`time` `idx` เป็น index ของ record ไม่ใช่นาที ปุ่ม “Go 10minutes future” เพิ่มเพียงหนึ่ง record ปลายไฟล์อาจเหลือน้อยกว่าห้าค่า และการตรวจ input ยังไม่รองรับ `NaN` หรือเศษส่วนอย่างรัดกุม

ทั้ง `/data` และ `/q` รอ Upstage ก่อน render `handleChatAndPredict` ส่ง system, user และ assistant message ที่มีจำนวนคน hardcode ไม่ได้อ่านจาก JSON ที่เพิ่งเลือก ผลจึงอาจขัดกับกราฟ หาก API ล้ม helper คืน error string และ route ยัง render หน้า

### 4. ข้อมูลและโมเดล

```mermaid
flowchart LR
    C[UploadCSVtoMongoDB/data.csv] --> P[filterDB.py]
    P --> F[df_working_during_semester.csv]
    F --> M[UploadToMongoDB_many.py]
    M --> DB[(Local MongoDB)]
    DB -. Saved snapshot .-> J[Area1-5.json]
    H[models_AI/*.h5] -. Not connected to runtime .-> R[Express routes]
    J --> R
```

เส้นประ MongoDB → JSON อิงคำอธิบายจาก README เดิมว่า export เป็น JSON ชั่วคราว แต่ **ไม่มี export script ในโครงการ** จึงสร้าง CSV-to-JSON pipeline เต็มซ้ำอัตโนมัติจากโค้ดต้นฉบับนี้ไม่ได้

- `filterDB.py` ใช้ pandas เลือกข้อมูลที่ไม่ใช่วันหยุดและอยู่ในเทอม แล้วบันทึกตัวอย่าง 20 วันจาก date index 80 ไม่ได้รันเมื่อเว็บเริ่ม
- `UploadToMongoDB_many.py` ใส่ CSV ที่กรองแล้วใน collection `Area5` ของ MongoDB ที่ `localhost:27017`; `UploadToMongoDB_one.py` เพิ่ม test record ใน `test` ทั้งคู่แยกจาก web routes
- JSON ของ Area1–5 มาจากคนละวัน มี field `dater`, `time`, `number_people`, `is_weekend`, `is_holiday`, `_id` แบบ MongoDB Extended JSON จำนวน record คือ **146, 144, 141, 139 และ 103** ไม่มี location metadata ของแต่ละพื้นที่
- `.h5` เป็นโมเดล Keras ที่บันทึกไว้ แต่โค้ดต้นฉบับ ไม่พอให้ยืนยันวิธีฝึกหรือ performance; `chageModelForm` เป็น script ทดลองแปลง TensorFlow.js ไม่มีคำสั่งใน `package.json` ที่รันมัน และเว็บไม่ได้โหลดโมเดลที่แปลง

### 5. หน้าจอผู้ใช้

`views/areaN.ejs` เป็นหน้าของ `/data` ใช้ Chart.js จาก CDN มีปุ่มเปลี่ยนพื้นที่และช่องถาม ปุ่ม Search สร้าง URL `/q` โดยเพิ่มเลขพื้นที่หนึ่ง จึงอาจผูกคำถามกับพื้นที่ผิด `views/search.ejs` แสดงคำถามและคำตอบจาก server ส่วน `public/search/search.js` เป็นโค้ด UI รุ่นก่อนที่หา `askButton` และเรียก `POST /ask` ซึ่ง template กับ router ปัจจุบันไม่มี

`public/area1.html` ถึง `area4.html` กับ JS คู่กันเป็น static mockup ที่ค่ากราฟ hardcode ไม่เกี่ยวกับ `/data` หรือโมเดล AI ไม่มี `area5.html` แม้มี JSON ของ Area 5

### 6. Deployment และขอบเขต

`vercel.json` route ไป `app.js` แต่ `app.js` เปิด local listener ด้วย `app.listen()` บันทึกเดิมระบุปัญหาเมื่อเชื่อม MongoDB/Upstage บน Vercel และใช้ local server สำหรับเดโม สถานะ deployment ปัจจุบันยังไม่ได้ตรวจ ขอบเขตที่เห็นจากโค้ดคือ:

1. `.h5` ไม่ถูกใช้ตอนรับ คำขอ; กราฟอ่าน snapshot
2. prompt AI ใช้จำนวนคน hardcode ที่ไม่เชื่อมกราฟและต้องมี API key ภายนอก
3. route ใช้ path เทียบ โฟลเดอร์ที่กำลังใช้งาน และเรียก Upstage ทุก คำขอ
4. input validation กับการจัดการปลายไฟล์ยังไม่ครบ
5. `.env` และ `node_modules` อยู่ใน Git history ควรตรวจ credential และ dependency tracking ก่อนเผยแพร่หรือพัฒนาต่อ

### 7. หากกลับมาพัฒนาต่อ

ขั้นแรกให้กราฟกับ prompt AI อ่านข้อมูลชุดเดียวกัน จากนั้น validate `area`/`idx`, แก้ navigation ใน EJS และแสดง fallback เมื่อ Upstage ไม่พร้อม ต่อมาจึงตัดสินใจว่าจะเชื่อม `.h5` กับ MongoDB หรือเก็บเป็นเดโม snapshot การ deploy รุ่นใหม่ต้องทดสอบบน host จริง เอา credential ออกจากไฟล์ที่ track และ rotate หากเคยเปิดเผย

## สัญญาอนุญาต

โค้ดและเอกสารต้นฉบับที่ Jakkarin Promsee เขียนอยู่ภายใต้ [MIT License](LICENSE) โค้ด asset ชุดข้อมูล และวัสดุของบุคคลที่สามยังอยู่ภายใต้เงื่อนไขเดิมของแต่ละรายการ
