<div align="center">

# ChronoForge FPGA Pure-Hardware Game Engine

**เกมเอนจิ้น 2D ที่รันเป็นวงจรฮาร์ดแวร์โดยตรง — ไม่มี CPU ระบบปฏิบัติการ หรือชุดคำสั่งประมวลผล**

เขียนเกมด้วย Python แล้วให้มันทำงานเป็นวงจร Verilog ที่ตอบสนองตามเหตุการณ์บน FPGA ความละเอียด 640×480 ที่ 60 ภาพต่อวินาที

![Board](https://img.shields.io/badge/board-Basys3-0a7bbb)
![FPGA](https://img.shields.io/badge/FPGA-Artix--7-e07b00)
![HDL](https://img.shields.io/badge/HDL-Verilog--2001-1f9d55)
![Toolchain](https://img.shields.io/badge/toolchain-Python%203-f5c518)
![Display](https://img.shields.io/badge/VGA-640x480%4060Hz-777777)
![Architecture](https://img.shields.io/badge/architecture-V4-6f42c1)
[![License](https://img.shields.io/badge/license-MIT-black)](LICENSE)

<br>

<video
  src="https://github.com/user-attachments/assets/413df5cf-5592-4747-9183-524726bb38b8"
  poster="docs/images/chonoforge_showcase.png"
  width="800" controls muted>
</video>

**▶ [ชมการสาธิตระบบเต็มบน YouTube](https://youtu.be/yzlUlyLRUwM)**

</div>

---

## จุดเด่น

- **เอนจิ้นที่รันด้วยวงจรโดยตรง:** ไม่มี CPU ชุดคำสั่ง ระบบปฏิบัติการ หรือตัวจำลอง เหตุการณ์ของเกมแต่ละอย่างเปลี่ยนสถานะในฮาร์ดแวร์ จึงไม่มีต้นทุนการอ่านและถอดรหัสคำสั่ง วงจรตอบสนองต่อข้อมูลเลขฐานสิบหกใน ROM โดยตรง
- **ทำงานขนานตั้งแต่โครงสร้าง:** การโจมตี แพลตฟอร์ม และตัวละครแต่ละตัวมีวงจรของตัวเองที่คำนวณพร้อมกัน เวลาประมวลผลแต่ละภาพในการตั้งค่าที่ทดสอบยังรองรับ 640×480 ที่ 60 ภาพต่อวินาที แม้มีวัตถุจำนวนมาก
- **ให้ผลแน่นอน:** ไม่มีระบบปฏิบัติการหรือสัญญาณขัดจังหวะ; ROM และข้อมูลเข้าชุดเดียวกันสร้างภาพเดียวกันทุกครั้ง ข้อมูลที่ตัวแปลงส่งออกคือข้อมูลที่บอร์ดอ่านจริง
- **เขียนเกมใน Python:** สร้างด่านด้วยคลาส Python ไม่ต้องเขียน Verilog สำหรับเนื้อหาเกม ตัวแปลงยุบและแพ็กข้อมูลเป็น ROM เลขฐานสิบหกที่บอร์ดอ่านได้ ใช้วงวนหรือคำสั่งสร้างรายการเพื่อกำหนดรูปแบบกระสุนได้
- **ออกแบบภายใต้ข้อจำกัดของบอร์ด:** เอนจิ้นเตรียมชุดวัตถุเริ่มต้นภายในงบเวลาราวสี่จังหวะสัญญาณต่อพิกเซล VGA โดยใช้ประมาณ **18k LUTs / 7k FFs** บน Basys3

> ChronoForge เริ่มจากวงจรตัวนับตัวเดียวที่ไล่อ่านเหตุการณ์ใน ROM แล้วค่อยๆ โตผ่านการทดลองและแก้ปัญหาจนเป็นระบบรันเกม ผมออกแบบตั้งแต่วงจร รูปแบบข้อมูลเลขฐานสอง ตัวแปลงข้อมูล ไปจนถึงภาษาสำหรับเขียนเกม เพื่อทดลองว่าเกมเอนจิ้นจะอยู่ในฮาร์ดแวร์ทั้งหมดได้อย่างไร

---

## ระบบทำงานอย่างไร

ChronoForge แยกงานเป็นหลายวงจร ใช้สัญญาณนาฬิกาหลายชุด และตอบสนองตามเหตุการณ์ แทนที่จะมี CPU ควบคุมวงจรการเล่น แต่ละส่วนรับผิดชอบงานในจังหวะสัญญาณของตัวเอง แล้วสื่อสารกันผ่านสัญญาณตอบรับสองสาย

กลไกเกมไม่ได้รันเป็นโค้ดบนบอร์ด คอมพิวเตอร์เตรียมข้อมูลผ่านหลายขั้นจนเหลือ ROM เลขฐานสิบหกที่ฮาร์ดแวร์ใช้อ่านตามตำแหน่ง:

```text
stage/*.py  ──►  JSON source  ──►  JSON decode  ──►  mem/*.mem  ──►  FPGA
(Python class)   (per stage)       (per object)      (hex ROM)      (BRAM)
```

### ตัวจัดเวลา timeline ในฮาร์ดแวร์

เกมขับด้วย **timeline อิสระสามชุด** ได้แก่ **Attack**, **Platform** และ **Character** แต่ละชุดเป็น counter ที่เดินรายการ object ใน ROM และเลื่อนไปตัวต่อไปเมื่อ `wait_time` ของตัวปัจจุบันหมดลง ไม่มี CPU หรือ script engine มีเพียง counter ที่อ่านแถวข้อมูล

```text
Attack:    start ──► A0 ──► A1 ───────────► A2 ─► end ─► reset
Platform:  start ─► P0 ───────────► P1 ──► P2 ─► end
Character: start ─► C1 ─► C2 ──────────────► C3 ─► end
```

**Attack timeline เป็น epoch หลัก** เมื่อไปถึง terminal header (`0xFFF…`) ทั้งเกมจะ reset วัตถุว่างที่มี `w = h = 0` ไม่วาดอะไร แต่ยังใช้ `wait_time` จึงใช้เป็นตัวหน่วงเวลาได้ และทำให้เขียนจังหวะพัก คลื่นวัตถุ และ pacing ลง ROM โดยตรง [เอกสาร hardware architecture](docs/hardware-architecture.md) อธิบาย scheduler, โมดูล และการสื่อสารทั้งหมด

### สิ่งที่กำหนดได้

| ส่วน | สิ่งที่ควบคุมได้ |
| --- | --- |
| **Objects** | ตำแหน่ง ขนาด 32 ระดับความเร็ว 8 ทิศทางการเคลื่อนที่ เวลารอและเวลาทำลาย |
| **Player** | ตำแหน่งและขนาดที่แสดง hitbox เฉพาะตัว เปิด/ปิดแรงโน้มถ่วง HP ความไวต่อ damage และแถบ HP |
| **Stages** | ขอบพื้นที่เล่น แรงโน้มถ่วง จังหวะเกม และข้อความ `HP ###/###` ที่อัปเดตบนจอ |
| **Input** | ปุ่มบนบอร์ดสี่ปุ่ม (ขึ้น/ลง/ซ้าย/ขวา) และสวิตช์ reset |

---

## ตัวอย่างการเขียน stage

stage หนึ่งเป็นเพียงฟังก์ชัน Python ที่คืน `GameStage` วัตถุอยู่ใน list ปกติ จึงใช้ loop สร้าง รูปแบบ ได้ เช่นบล็อกสิบก้อนที่ตกลงมาและค่อยๆ เร็วขึ้นตามตำแหน่ง:

```python
def stage():
    s = GameStage()
    s.game_manager = GameManager(stage=1, wait_time=1, gravity_direction=0,
                                 display_pos_x1=0, display_pos_y1=0,
                                 display_pos_x2=0, display_pos_y2=0)

    # 10 blocks marching down (dir 4), each a touch faster than the last
    s.attack_objects.extend([
        AttackObject(movement_direction=4, speed=4 + i,
                     pos_x=85 + 50 * i, pos_y=140, w=20, h=20,
                     wait_time=0, destroy_time=4, destroy_trigger=2)
        for i in range(10)])

    s.platform_objects.append(            # ≥1 placeholder required
        PlatformObject(movement_direction=2, speed=0, pos_x=0, pos_y=0, w=0, h=0,
                       wait_time=0, destroy_time=0, destroy_trigger=2))
    return s
```

หน้าจอ UI ใช้แนวคิดเดียวกัน: วางข้อความเป็น glyph หรือให้ฮาร์ดแวร์วาดค่า HP ที่เปลี่ยนระหว่างเล่น

```python
def stage():
    s = GameUIStage()
    s.game_ui = GameUI(show_healt_text=1, healt_current=100, healt_max=100,
                       healt_bar_pos_x=140, healt_bar_pos_y=60,
                       healt_bar_w=200, healt_bar_h=16,
                       healt_bar_sensitivity=0.04, wait_time=30)
    return s   # show_healt_text=1 auto-draws "HP 100/100" — no glyphs needed
```

[คู่มือ Python](docs/python-guide.md) รวม class API, รูปแบบที่สร้างด้วยโค้ด และตัวอย่างที่ยาวขึ้น

---

## ตัวเลขของระบบ

**ทรัพยากร Basys3 ใน configuration ที่ส่งมอบ:**

| ทรัพยากร | ใช้ | มีทั้งหมด | สัดส่วน |
| :--- | ---: | ---: | ---: |
| LUT | 18015 | 20800 | 87% |
| FF | 7196 | 41600 | 17% |
| BUFG | 6 | 32 | 19% |

ค่าเริ่มต้นคือ attack objects ที่เคลื่อนที่ได้ 56 ตัว, platform objects 25 ตัว และ character slots 79 ช่อง กำหนดใน `topModule.v` ข้อจำกัดหลักคือ LUT

**ความจุ ROM จาก Basys3 BRAM ราว 1.8 Mb / 225 KB:**

| ชนิด ROM | Bytes ต่อ object | จำนวนสูงสุดตาม BRAM |
| :--- | ---: | ---: |
| Attack object | 9 bytes | 25,000 |
| Platform object | 8 bytes | 28,125 |
| Character object | 3 bytes | 75,000 |

**Clock domains**ทั้งหมดแยกมาจากอินพุต 100 MHz:

| Clock | ความถี่ | งานที่ขับ |
| --- | --- | --- |
| `clk_vga` | 25 MHz | จังหวะภาพ VGA 640×480 |
| `clk_calculation` | 1 kHz | sync, collision, อัปเดต ROM |
| `clk_player_control` | 100 Hz | ปุ่มและฟิสิกส์ของผู้เล่น |
| `clk_object_control` | 100 Hz | การเคลื่อนที่ของวัตถุ |
| `clk_centi_second` | 100 Hz | `wait_time` / `destroy_time` |

---

## โจทย์ทางวิศวกรรมที่กำหนดรูปแบบของเอนจิ้น

1. **เวลาราวสี่ clock ต่อพิกเซล:** core ทำงานที่ 100 MHz แต่ VGA อยู่ที่ 25 MHz จึงมีเพียงราว **4 cycles** ต่อพิกเซล ถ้ามี 100 triggers, 50 colliders และ 100 characters การต่อ multiplexer หลายชั้นหรือ `if-else` ยาวๆ ไม่ทันเวลา ผมพิจารณา spatial partitioning แต่การเชื่อมกับ runtime แบบ event-driven ซับซ้อนเกินไป ทางแก้คือ **รวมสัญญาณพิกเซลด้วย bitwise OR** แล้วใช้ priority mux ที่ตายตัวเลือกสี
2. **การ sync ของ runtime:** แผนแรกแยก runtime ตามหน้าที่แล้วเชื่อมด้วย calculation clock เดียว แต่แต่ละส่วนตัดสินใจเองและเส้นเวลาการสื่อสารซับซ้อนขึ้น ผมจึงรวมการตัดสินใจไว้ใน **mother runtimes สามชุด** ส่วนอื่นเป็น executor ที่ตอบสนองตามคำสั่ง
3. **ความหน่วงตอนสร้าง instance:** tick พฤติกรรม 100 Hz เท่ากับ 0.01 วินาที แต่ handshake ต้องตรวจสามรอบ ทำให้ object ที่ spawn ช้าได้ราว **0.03 วินาที** ซึ่งมองเห็นได้ ผมจึงเพิ่ม `clk_calculation` เป็น **1 kHz** ให้ handshake จบเร็วขึ้นสิบเท่า โดย clock พฤติกรรมราคาถูกยังอยู่ที่ 100 Hz ชื่อ `clk_centi_second` คงมาจากแบบเดิม แม้เส้นทางที่ต้องคุมเวลาจะละเอียดระดับ millisecond แล้ว [ตัวหาร clock](docs/hardware-guide.md#6-clock-domains)
4. **จากโค้ดที่คนอ่านได้ไปเป็น hex:** ผมสร้างลำดับ `Python class → JSON source → JSON decode → MEM → FPGA` เพื่อให้คนเขียนเกมระบุเจตนาในรูปแบบที่คุ้นเคย ขณะที่แต่ละชั้นลดความกำกวมก่อนถึงฮาร์ดแวร์
5. **ระบบที่โตเร็วกว่าเอกสาร:** โปรเจกต์ขยายทีละ feature จากการทดลอง ทำให้ชื่อและรูปแบบโค้ดบางโมดูลไม่สม่ำเสมอ คู่มือเฉพาะทางด้านล่างเป็นคำอธิบายที่ตรวจเทียบกับโค้ดแล้ว

---

## เริ่มใช้งาน

**เขียนและคอมไพล์เกมฝั่ง Python:**

```bash
# 1. Python stage classes -> per-stage JSON (also auto-counts objects)
python tools/main/compile_stage_to_json.py

# 2. (optional) preview object layout & timing in a GUI
python tools/main/open_game_engine_gui.py

# 3. compile JSON -> the .mem ROMs in /mem (fold + bit-pack)
python tools/main/compile_stage_to_mem.py
```

ขั้นที่ 3 สร้าง ROM ห้าชุด รวมกับ font ROM ที่สร้างแยกเป็นไฟล์ `.mem` หกไฟล์ที่ฮาร์ดแวร์โหลด

**Build และโปรแกรมบอร์ด:**

1. เปิด `vivado/ChronoForge.xpr` ใน Vivado
2. สั่ง **Generate Bitstream** แล้ว **Program Device** ไปยัง Basys3 ผ่าน USB
3. ต่อ VGA กับจอ เกมจะเริ่มทำงาน ปุ่มบนบอร์ดสี่ปุ่มใช้ขยับผู้เล่น; สวิตช์ **SW0** ใช้ reset

<div align="center">
  <img src="docs/images/fpga_basys3_push_botton_layout.png" alt="ตำแหน่งปุ่มบน Basys3" width="420px">
</div>

หากย้ายไปบอร์ดอื่นที่ไม่ใช่ Basys3 ส่วนที่ต้องเปลี่ยนคือ pin file (`verilog/constrains/constains.xdc`) ดู [คู่มือฮาร์ดแวร์](docs/hardware-guide.md) หากเพิ่งเริ่ม ให้ทำ level ตาม [คู่มือ Python](docs/python-guide.md) ก่อน แล้วตาม [คู่มือฮาร์ดแวร์](docs/hardware-guide.md) เพื่อรันบนบอร์ด

<div align="center">
  <img src="docs/images/chonoforge_python_gui2.png" alt="หน้าดูตัวอย่าง stage ใน Python GUI ของ ChronoForge" width="800px">
</div>

---

## เอกสารประกอบ

| คู่มือ | เนื้อหา |
| --- | --- |
| [คู่มือ Python](docs/python-guide.md) | Class API, การเขียน stage/UI, procedural patterns, compiler และเครื่องมือ font |
| [คู่มือฮาร์ดแวร์](docs/hardware-guide.md) | ขั้นตอน build ใน Vivado, การตั้งค่าบอร์ดและ pin, clock, ทรัพยากร และการเชื่อม ROM |
| [สถาปัตยกรรมฮาร์ดแวร์](docs/hardware-architecture.md) | โมดูลภายใน timeline สามชุด และการสื่อสารระหว่าง runtime cores |

`CLAUDE.md` เป็นแผนที่โครงการหนึ่งหน้าสำหรับผู้ร่วมพัฒนาและ AI agents

## โครงสร้างโปรเจกต์

```text
ChronoForge-FPGA-Engine/
├── README.md            ← ภาพรวมโปรเจกต์
├── CLAUDE.md            ← แผนที่สำหรับผู้ร่วมพัฒนาและ AI agents
├── docs/                ← คู่มือและภาพประกอบ
│   ├── python-guide.md          ← การเขียนเกมและ compiler
│   ├── hardware-guide.md        ← การ build และตั้งค่า Vivado
│   ├── hardware-architecture.md ← กลไกของฮาร์ดแวร์
│   └── images/
├── mem/                 ← ROM `.mem` ที่ FPGA โหลด
├── systhesis/           ← เครื่องมือ font และภาพ glyph 17×17
├── tools/               ← Python toolchain
│   ├── main/            ← พื้นที่เขียนเกม
│   │   ├── stage/       ← attack และ platform ราย stage
│   │   ├── stage_ui/    ← UI และวัตถุข้อความบนจอ
│   │   ├── compile_stage_to_json.py
│   │   ├── compile_stage_to_mem.py
│   │   └── open_game_engine_gui.py
│   ├── interpret_langauge/ ← Class API สำหรับเขียนเกม
│   ├── compiler/        ← compiler สำหรับยุบและแพ็กบิต
│   └── python_gui/      ← ตัวดู stage ด้วย tkinter
├── verilog/             ← Source ฮาร์ดแวร์ทั้งหมด
│   ├── constrains/      ← pin mapping
│   ├── simulation/      ← testbench
│   └── sources/         ← RTL modules
└── vivado/              ← โปรเจกต์ Vivado
```

## ผู้สร้าง

**Night** ออกแบบและสร้างวงจร รูปแบบ binary, compiler และภาษาสำหรับเขียนเกม เพื่อทดลอง runtime ของเกมที่ทำงานโดยตรงบนฮาร์ดแวร์

**บอร์ดเป้าหมาย:** Xilinx Basys3 (Artix-7) · **สถาปัตยกรรม:** V4 · **จอ:** 640×480 @ 60 Hz

## สัญญาอนุญาต

ChronoForge เปิดให้ใช้ ดัดแปลง และพัฒนาต่อภายใต้ [MIT License](LICENSE) หากนำไปสร้างสิ่งใหม่ การลิงก์กลับมายัง [repository](https://github.com/Jakkarin-Promsee/chronoforge-fpga-engine) ยินดีเสมอ

โค้ดและเอกสารต้นฉบับที่ Jakkarin Promsee เขียนอยู่ภายใต้ MIT License; โค้ด asset ชุดข้อมูล และวัสดุของบุคคลที่สามอยู่ภายใต้เงื่อนไขต้นฉบับของแต่ละรายการ
