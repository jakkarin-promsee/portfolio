# Javaroke

Javaroke เป็นโปรเจกต์คาราโอเกะบน desktop สร้างด้วย Java และ JavaFX ผมใช้มันศึกษาการเขียน data structure เองและการทดลองแนะนำเพลงจาก graph ผู้ใช้เลือกเพลงในเครื่อง จัด queue เล่น MP3 และตามเนื้อร้องที่ตรงเวลาได้ ส่วนโมดูล recommendation ปัจจุบันรันแยกจาก GUI

## เนื้อหา

- [เริ่มใช้งาน](#เริ่มใช้งาน)
- [ใช้แอป](#ใช้แอป)
- [เพิ่มเพลง](#เพิ่มเพลง)
- [คู่มือสถาปัตยกรรม](#คู่มือสถาปัตยกรรม)
- [ระบบแนะนำเพลง](#ระบบแนะนำเพลง)
- [ทดสอบและพัฒนา](#ทดสอบและพัฒนา)
- [ขอบเขตและการแก้ปัญหา](#ขอบเขตและการแก้ปัญหา)

## เริ่มใช้งาน

ต้องมี **JDK 23** และ desktop ที่รองรับ JavaFX กับเสียง โปรเจกต์ใช้ Gradle 8.13 ผ่าน Gradle Wrapper การรันครั้งแรกต้องใช้ internet เพื่อดาวน์โหลด Gradle กับ dependencies; toolchain resolver ใน `settings.gradle` อาจดาวน์โหลด JDK 23 หากยังไม่มี

เปิด terminal ที่ **root ของโครงการ**:

```powershell
# Windows PowerShell
.\gradlew.bat :app:run
```

```bash
# macOS / Linux
./gradlew :app:run
```

task `app` กำหนด โฟลเดอร์ที่กำลังใช้งาน เป็น `app/` ซึ่งสำคัญเพราะหน้าค้นเพลงกับโมดูล recommendation ใช้ path `src/main/...` แบบ relative หากเปิดแอปทางอื่นให้ตั้ง โฟลเดอร์ที่กำลังใช้งาน เป็น `app/`

## ใช้แอป

1. หน้าแรกกด **Let's sing a song** เพื่อเปิดหน้าเลือกเพลง
2. ดับเบิลคลิกเพลงใน **เพลงในระบบ** เพื่อย้ายไป **เพลงที่เลือก**; ดับเบิลคลิกเพลงที่เลือกอีกครั้งเพื่อนำออก
3. กด **Let's Sing!** เพื่อเริ่มเพลงแรก ปุ่มเปิดใช้เมื่อเลือกอย่างน้อยหนึ่งเพลง
4. หน้าเล่นเพลงมี **Play/Pause**, **Prev**, **Next**, seek slider และ volume slider พร้อม queue กับประวัติ เพลงถัดไปเล่นอัตโนมัติเมื่อเพลงปัจจุบันจบ
5. กด **Go back** เพื่อหยุดแล้วกลับไปหน้าเลือกเพลง

เนื้อร้องแสดงทีละบรรทัดตาม timestamp ใน JSON ของเพลง ภาพปกแสดงเมื่อมี JPG ที่ชื่อตรงกัน queue กับ history อยู่ในหน่วยความจำเฉพาะ ช่วงการใช้งาน ปัจจุบัน

## เพิ่มเพลง

สร้างโฟลเดอร์ ID ที่ไม่ซ้ำและไม่มีช่องว่างใน `app/src/main/resources/songs/`:

```text
app/src/main/resources/songs/my-song/
├── my-song.mp3
├── my-song.JSON
└── my-song.jpg       # ไม่บังคับ
```

ตัวอย่าง `my-song.JSON`:

```json
{
  "id": "my-song",
  "title": "Example Song",
  "artist": "Example Artist",
  "language": "English",
  "duration": 180,
  "lyrics": [
    { "time": "00:05", "line": "First lyric line" },
    { "time": "00:12", "line": "Second lyric line" }
  ]
}
```

- `title` และ `artist` แสดงในหน้าเลือกเพลง แอปใช้ **ชื่อโฟลเดอร์** เป็น song ID แม้ field `id` ใน JSON จะต่างกัน
- ชื่อ MP3 กับ JPG ที่มีต้องตรงกับโฟลเดอร์
- player หา `<id>.JSON` ที่ extension เป็น **ตัวพิมพ์ใหญ่**; หน้าเลือกเพลงรับทั้ง `.json` และ `.JSON` แต่บน file system ที่แยกตัวพิมพ์เล็กใหญ่ เนื้อร้องจะโหลดเฉพาะ `.JSON`
- timestamp ของเนื้อร้องเป็น `minutes:seconds` เช่น `01:23` player เรียงตามเวลาและข้ามบรรทัดที่ timestamp ไม่เป็นตัวเลข
- เพิ่มไฟล์แล้วให้เปิดแอปใหม่เพื่อให้ Gradle คัดลอก resources เข้าสู่ classpath

metadata ตัวอย่างมี `language` และ `duration` แต่ GUI ยังไม่ได้ใช้ค้นเพลงหรือกำหนดเวลาที่แสดง player อ่าน duration จากไฟล์เสียง

## คู่มือสถาปัตยกรรม

### เส้นทางข้อมูล

```text
Main → GUI → home.fxml
                 ↓
            search.fxml ── Item ──► songs/<id>/<id>.json หรือ .JSON
                 │
                 └──► DataSingleton → SongQueue → QueueSong / StackSong
                                      │
                                      ▼
                                  play.fxml → MediaPlayerService
                                                   ├──► songs/<id>/<id>.mp3
                                                   └──► songs/<id>/<id>.JSON

โมดูล recommendation (แยกจาก GUI):
RecommendSystem → HashMapGraphController → HashMapGraphV1/V2
                   ├──► JSON graph ผ่าน HashMapGraphIO
                   └──► weight transform → Floyd–Warshall → song IDs
```

### ส่วนหลัก

| ตำแหน่ง | หน้าที่ |
| --- | --- |
| `app/src/main/java/javaroke/Main.java` | entry point ที่เริ่ม JavaFX `GUI` |
| `gui/`, `app/src/main/resources/{home,search,play}.fxml`, `styles.css` | สามหน้าและ controller; `SceneController` เปลี่ยนหน้า |
| `gui/search/Item.java` | อ่าน JSON จาก resource โฟลเดอร์ และสร้างรายการเพลง |
| `gui/DataSingleton.java`, `songq/SongQueue.java` | แชร์ queue กับ history ข้ามหน้าระหว่างหนึ่ง ช่วงการใช้งาน |
| `queue/`, `stack/`, `models/Node.java` | linked queue และ stack ที่เขียนเอง; `NodeSong` เก็บข้อมูลเพลง |
| `service/MediaPlayerService.java`, `models/LyricLine.java` | เล่น MP3 ด้วย JavaFX Media, เรียง timestamp และส่ง playback สถานะ ให้ GUI ผ่าน property |
| `recommendation/` | graph, algorithm, JSON persistence, version และเครื่องมือประเมิน |
| `app/src/test/java/` | JUnit 4 tests ของโครงสร้างข้อมูลกับ graph |

### วงจรการเล่น

เมื่อกด **Let's Sing!** search controller เติม `SongQueue` จากรายการที่เลือกแล้วเปิด `play.fxml` playback controller อ่านเพลงหน้าสุดด้วย `getCurrentSong()` จากนั้น `MediaPlayerService` โหลด MP3 กับ JSON จาก classpath และจับคู่เนื้อร้องกับเวลา Next หรือเพลงจบจะเลื่อน queue พร้อมเก็บเพลงเดิมใน history ส่วน Prev ย้ายเพลงจาก history กลับมาหน้า queue

หน้าเลือกเพลงอ่านจาก `app/src/main/resources/songs/` บน file system โดยตรง แต่ player อ่าน resource จาก classpath แอปจึงพึ่ง โฟลเดอร์ที่กำลังใช้งาน; หากจะแพ็กเป็น JAR เดี่ยว ต้องแก้วิธีค้นเพลง

## ระบบแนะนำเพลง

โมดูลนี้เป็นการทดลองและ **ยังไม่เชื่อมกับ GUI** แม้ `search.fxml` มีข้อความ “Song Recommend!” แต่ controller แสดงเพลงจากโฟลเดอร์ ไม่ได้เรียก `RecommendSystem`

- `HashMapGraph` แทนเพลงด้วย vertex และความสัมพันธ์ที่มีน้ำหนักด้วย edge แบบ adjacency list การอัปเดตรับคู่ song ID ผ่าน `Queue<MyPair<String, String>>`
- `HashMapGraphController` โหลด/บันทึก graph เลือก algorithm version และเก็บ metric; `RecommendSystem` เป็น interface ที่เรียบง่ายกว่า
- `v1` แปลงน้ำหนักแบบ exponential ก่อนรัน Floyd–Warshall; `v2` ใช้การแปลงอีกแบบ ทั้งคู่จัดอันดับจาก path ใน graph
- data/config อยู่ใน `app/src/main/java/javaroke/recommendation/data/saves/` และ `app/src/main/java/javaroke/recommendation/controllers/config.json`; path ใน config อิง โฟลเดอร์ที่กำลังใช้งาน `app/`

ทดลอง entry point ของโมดูล:

```powershell
.\gradlew.bat :app:runRec   # แสดง graph matrix และ recommendation
.\gradlew.bat :app:testRec  # โหลด graph.json แล้วประมวลผล
```

บน macOS/Linux ใช้ `./gradlew` แทน `testRec` เป็น JavaExec demo ไม่ใช่ JUnit test และอาจเขียนทับ graph file ใน `data/saves/` หากแก้ไฟล์เหล่านั้นไว้ควรสำรองก่อนรัน

## ทดสอบและพัฒนา

```powershell
.\gradlew.bat :app:test
.\gradlew.bat :app:build
```

Gradle ใช้ JUnit 4 และตั้ง heap สูงสุดของ test task เป็น 1 GB โค้ดแอปอยู่ใน `app/src/main/java/`; FXML, CSS, เสียงและ metadata อยู่ใน `app/src/main/resources/` dependency หลักใน `app/build.gradle` คือ JavaFX controls/FXML/media, Gson, Jackson, Guava และ JLayer

ถ้าจะพัฒนา recommendation ให้เริ่มที่ `recommendation/controllers/RecommendSystem.java` กับ `HashMapGraphController.java` แล้วตามเข้า `core/models/graphs/`, `core/version/HashMapGraph/`, `core/algorithms/` และ `core/saves/` บันทึกเก่าใน `recommendation/docs.md` อาจใช้ชื่อโฟลเดอร์ไม่ตรงกับ tree ปัจจุบัน

## ขอบเขตและการแก้ปัญหา

| อาการหรือขอบเขต | สิ่งที่ตรวจ |
| --- | --- |
| รายการเพลงว่าง | รัน Gradle task `app` หรือตั้ง โฟลเดอร์ที่กำลังใช้งาน เป็น `app/`; หน้านี้อ่าน `src/main/resources/songs` จาก file system |
| เพลงเล่นแต่เนื้อร้องไม่ขึ้น | player ขอ `<id>.JSON` ตัวใหญ่ เพลงตัวอย่างบางชุดเป็น `.json` ตัวเล็ก ซึ่งไม่ตรงบน file system ที่แยกตัวพิมพ์ |
| เสียงไม่เล่นหรือปกไม่ขึ้น | ตรวจชื่อ `<id>.mp3` กับ `<id>.jpg` ให้ตรงโฟลเดอร์ แล้วดู error ใน terminal |
| Prev, Next หรือ queue ผิดคาด | สถานะ อยู่ในหน่วยความจำ และ edge case ของ controller/`SongQueue` ยังต้องทดสอบเพิ่ม |
| GUI ไม่มี recommendation | โมดูลยังไม่เชื่อม GUI ใช้ `:app:runRec` แยก |
| เปิดบนเครื่องที่ไม่มี desktop/เสียงไม่ได้ | JavaFX ต้องมี graphical environment และ media backend ของ platform ต้องรองรับ MP3 |

## สัญญาอนุญาต

โค้ดและเอกสารต้นฉบับที่ Jakkarin Promsee เขียนอยู่ภายใต้ [MIT License](LICENSE) โค้ด asset ชุดข้อมูล และวัสดุของบุคคลที่สามยังอยู่ภายใต้เงื่อนไขเดิมของแต่ละรายการ
