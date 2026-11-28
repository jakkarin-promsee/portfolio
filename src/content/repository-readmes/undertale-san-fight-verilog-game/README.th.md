# UnderTale: Sans Fight บน FPGA

โปรเจกต์ Verilog เพื่อการศึกษา ได้แรงบันดาลใจจากการต่อสู้กับ Sans ใน _Undertale_ ออกแบบสำหรับบอร์ด Digilent Basys 3 และแสดงเกมผ่าน VGA ผู้เล่นขยับหัวใจเพื่อหลบเลเซอร์ Gaster Blaster ก่อนดูคะแนนรอบปัจจุบันและคะแนนสูงสุดเมื่อ HP หมด

**เป้าหมายภาพ:** VGA 640 × 480 ที่ประมาณ 60 Hz แต่โค้ดต้นฉบับ ปัจจุบันยังยืนยัน timing นี้บน hardware ไม่ได้ ดู [งานที่ควรทำต่อ](#งานที่ควรทำต่อ) ค่า resolution ใน RTL คือ 640 × 480 ไม่ใช่ 680 × 480

## วิดีโอเดโม

<div align="center">

<video src="https://github.com/user-attachments/assets/a90ca825-816f-44bb-8f4a-fe2e0b19cddf" controls width="640"></video>

**▶ [ดูเดโมระบบเต็ม](https://github.com/user-attachments/assets/a90ca825-816f-44bb-8f4a-fe2e0b19cddf)**

</div>

## Hardware และการเปิดโปรเจกต์

| รายการ | การออกแบบปัจจุบัน |
| --- | --- |
| บอร์ด / FPGA | Digilent Basys 3 / Artix-7 `xc7a35tcpg236-1` |
| เครื่องมือ | Vivado; [`UpperTale.xpr`](UpperTale.xpr) สร้างด้วย Vivado 2015.4 |
| Input clock | 100 MHz onboard clock |
| Video | VGA, RGB ช่องละ 4 บิต, HSYNC และ VSYNC |
| ปุ่มควบคุม | ปุ่มทิศทางและปุ่ม reset กลางของ Basys 3 |
| Design top / การจำลอง top | `Top` / `TopSim` |

การ build:

1. ดึงโครงการ โดยรักษา โฟลเดอร์ structure แล้วเปิด `UpperTale.xpr` ใน Vivado; รุ่นใหม่อาจขอ upgrade project
2. ตรวจว่า `Top` เป็น design top, เลือก `xc7a35tcpg236-1` และเปิด [`basys3.xdc`](UpperTale.srcs/constrs_1/new/basys3.xdc)
3. ตรวจ ชุดไฟล์ต้นฉบับ ว่ารวม `.v` และ `.mem` ที่ต้องใช้ใน `UpperTale.srcs/sources_1/new/` ครบ Sprite modules โหลดข้อมูลด้วย `$readmemh`; หากไฟล์ memory หาย การจำลอง หรือ synthesis อาจล้มเหลว
4. รัน **Synthesis**, **Implementation** และ **Generate Bitstream** แล้วดู DRC กับ timing report ก่อนโปรแกรมบอร์ด
5. ต่อจอ VGA โปรแกรม Basys 3 แล้วใช้ปุ่มตามตาราง

| ปุ่ม | การทำงาน |
| --- | --- |
| BTNC | Reset สถานะเกม, HP, คะแนน และคะแนนสูงสุด |
| BTNU | เริ่มจากหน้า title; กระโดดระหว่างเล่น; กลับ title จากหน้าผลลัพธ์ |
| BTND | ขยับหัวใจลง |
| BTNL / BTNR | ขยับหัวใจซ้าย / ขวา |

## สถาปัตยกรรม

### ภาพรวมระบบ

`Top.v` ต่อ subsystem และตัดสินสีสุดท้ายของแต่ละ pixel เกมนี้ไม่มี CPU หรือ framebuffer แต่สร้าง pixel โดยตรงจากพิกัด, sprite ROM, geometry check และสถานะเกม

```text
100 MHz board clock ──> vga640x480 ──> pixel clock, x/y, active, HSYNC/VSYNC
        │                                      │
        └──> clk_div_player_control ──> 1 Hz ─┼──> attack timing / pattern selection
                                               │
buttons ──> HeartSprite ──> heart position ───┼──> collisions ──> HP / game state
                                               │
*.mem ──> sprite/ROM modules ──> palette index ┼──> Top layer priority
pal24bit.mem ──> ColorPaletteRom ──> RGB table ┘         │
                                                         └──> VGA RGB[3:0]
```

Module เกมและการ render ส่วนมากรับ `pix_clk` จาก `vga640x480` ส่วน `clk_div_player_control` สร้าง square wave 1 Hz จาก clock 100 MHz `prime_random_gen` sample สัญญาณนี้ใน pixel-clock domain เพื่อเลือกหนึ่งในหก blaster patterns และ `BlasterLaserSprite` synchronize สัญญาณ 1 Hz ก่อนตรวจ rising edge

### Clock, พิกัด และการอัปเดตแต่ละ frame

- [`vga640x480.v`](UpperTale.srcs/sources_1/new/vga640x480.v) สร้าง pixel clock nominal 25 MHz และขับ horizontal/vertical scan counters พร้อมส่ง `x`, `y`, `active`
- พื้นที่แสดงภาพที่ตั้งใจคือ `x = 0..639`, `y = 0..479`; `Top` ส่ง RGB เป็นสีดำเมื่ออยู่นอก `active` หรือก่อน palette initialize เสร็จ
- `HeartSprite` และ `PlatformSprite` อัปเดตตำแหน่งเมื่อ `(x, y) == (639, 479)` ซึ่งทำหน้าที่เหมือน event หนึ่งครั้งต่อ frame ความเร็วการเคลื่อนที่จึงผูกกับ frame timing จริง
- `Top` ใช้ pixel-clock counters สำหรับช่วงเตรียมตัวราวสองวินาที `BlasterLaserSprite` หน่วง 20,000,000 cycles (nominal 0.8 วินาทีที่ 25 MHz) และ `HealthBar` จำกัด damage เป็นประมาณหนึ่งครั้งต่อ 5,000,000 cycles (nominal 0.2 วินาที)

Scan-counter ปัจจุบันยังต้องแก้ก่อนยืนยัน frame rate ตามเป้าหมาย

### Game สถานะ และคะแนน

`Top` มีสาม สถานะ:

| สถานะ | ขณะอยู่ในสถานะ | ทางออก |
| --- | --- | --- |
| `START` | วาดภาพเริ่มและหยุด hazard | BTNU เข้า `GAMEPLAY` |
| `GAMEPLAY` | แสดง preparation overlay ก่อนเปิด laser attack | HP เป็นศูนย์เข้า `END` |
| `END` | แสดงผล, คะแนนปัจจุบัน, คะแนนสูงสุด | BTNU กลับ `START` |

ช่วงเตรียมตัวที่ไม่มี hazard ควบคุมด้วย `gameplay_active` และ `freeze_hazards` แต่ `HeartSprite` กับ `PlatformSprite` ถูก instantiate ตลอด การอัปเดตจึงไม่ได้ถูก gate ด้วย สถานะ machine `HealthBar` เริ่มที่ 10 HP ลดหนึ่งเมื่อรับ hit และเติมกลับเมื่อสถานะ กลับ `START`

คะแนนเพิ่มที่ rising edge ของ `blaster_laser_active` ระหว่าง `GAMEPLAY` และอิ่มตัวที่ 99 `BestScoreMemory` เก็บคะแนนสูงสุดใน register จึงอยู่ข้ามรอบได้ตราบที่ FPGA ยังมีไฟ แต่ reset ด้วย BTNC และไม่ได้เก็บใน nonvolatile memory

### ผู้เล่น แพลตฟอร์ม และ damage

- [`HeartSprite.v`](UpperTale.srcs/sources_1/new/HeartSprite.v) เก็บตำแหน่งมุมซ้ายบนของหัวใจ 24 × 24; ซ้าย/ขวาขยับ 3 pixels ต่อ frame, BTNU ใช้เริ่มหรือคงการกระโดดเมื่อทำได้, BTND ขยับลง มี gravity และขอบเขตสนาม
- [`PlatformSprite.v`](UpperTale.srcs/sources_1/new/PlatformSprite.v) สร้างแพลตฟอร์มสองอันกว้าง 64 pixels เคลื่อนแนวนอนและกลับทิศที่ขอบ [`PlatformCollision.v`](UpperTale.srcs/sources_1/new/PlatformCollision.v) ตรวจ horizontal overlap กับ landing tolerance 3 pixels แล้วส่งผลการยืนและความสูงแพลตฟอร์ม
- [`prime_random_gen.v`](UpperTale.srcs/sources_1/new/prime_random_gen.v) เป็นรูปแบบ selector แบบ LFSR เลือกหนึ่งในสามแถวเลเซอร์และหนึ่งในสองฝั่ง Gaster Blaster เป็น pseudo-random ที่เริ่มจาก seed คงที่หลัง reset
- [`BlasterLaserSprite.v`](UpperTale.srcs/sources_1/new/BlasterLaserSprite.v) วางเลเซอร์ 365 × 42 ในแถวที่เลือก หลัง rising edge ของ 1 Hz ที่ synchronize แล้วและเวลาหน่วง จะเปิด `o_active`; `i_freeze` ล้าง timer และปิด damage ระหว่างช่วงเตรียมตัว
- [`HeartHitDetection.v`](UpperTale.srcs/sources_1/new/HeartHitDetection.v) register ผล overlap ของ rectangle หัวใจ 24 × 24 กับเลเซอร์ที่ active `HealthBar` ใช้สัญญาณนี้พร้อม damage cooldown และ `Top` ใช้สัญญาณเดียวกันทำ red-screen flash

### การ render และ asset

ไฟล์ sprite `.mem` เก็บ palette index แบบ 8 บิต ส่วนใหญ่ถือ index ศูนย์เป็นโปร่งใส Sprite ตรวจว่าพิกัดปัจจุบันอยู่ใน rectangle หรือไม่ แล้วแปลง `(x, y)` เป็น row-major ROM address (`local_y * width + local_x`) ก่อนส่ง `sprite_on` และ index บาง ผลลัพธ์เป็น register จึงมาช้าหนึ่งหรือหลาย pixel-clock edges; การเพิ่ม ชั้น ต้องชดเชย latency นี้

[`ColorPaletteRom.v`](UpperTale.srcs/sources_1/new/ColorPaletteRom.v) อ่าน 192 bytes จาก `pal24bit.mem` ซึ่งแทน 64 สี RGB `Top` คัดลอกลง palette ภายใน แล้วตัดแต่ละช่องสี 8 บิตเหลือ 4 บิตบนสำหรับ VGA ใน `GAMEPLAY` ลำดับ ชั้นที่มีผลคือ preparation overlay, hit flash, Sans, HP decoration, bottom bar, HP/score digits, HP bar, Gaster Blaster, arena border, heart, platforms, laser, background โดย `START` และ `END` มีลำดับของตัวเอง

ขอบ arena มาจาก `GroundSprite` แพลตฟอร์มมีทั้ง tile ROM และ collision geometry แม้ `PlatformSprite` ส่ง ROM data แต่ top-level renderer ปัจจุบันใช้ palette index คงที่กับ platform pixels การเปลี่ยนภาพต้องปรับ `.mem`, ขนาด/addressing, priority และ read latency ใน `Top`

### แผนที่โค้ดต้นฉบับ

```text
UpperTale.xpr                         Vivado project (2015.4)
UpperTale.srcs/
  sources_1/new/
    Top.v                             state machine, wiring, compositing, score
    vga640x480.v                      scan timing and pixel clock
    clk_div_second.v                  1 Hz square-wave generator
    prime_random_gen.v                blaster pattern selection
    HeartSprite.v, HeartRom.v         player movement and artwork
    PlatformSprite.v, PlatformCollision.v, platform_rom.v
    BlasterLaserSprite.v, GasterBlasterSprite.v, GasterBlasterRom.v
    HeartHitDetection.v, HealthBar.v, BestScoreMemory.v
    ColorPaletteRom.v, NumberSprite.v, *Sprite.v
    *.mem                              image, digit, and palette data
  constrs_1/new/basys3.xdc            board pin and clock constraints
  sim_1/new/TopSim.v                   basic simulation stimulus
```

`BeeSprite`, `BeeRom`, `Debounce` และ `gaster_laser_collision` มีอยู่ในโค้ดต้นฉบับ โฟลเดอร์ แต่ `Top` ไม่ instantiate `Debounce` อาจใช้เป็นจุดเริ่มต้นสำหรับปรับสัญญาณปุ่ม แม้ ผลลัพธ์เป็น pulse ในขณะที่การเคลื่อนที่ปัจจุบันอาศัยระดับปุ่มที่กดค้าง

## การขยายเกม

1. เลือก module เจ้าของ behavior: `Top` สำหรับ สถานะ/ชั้น order, gameplay module สำหรับ movement/collision หรือ sprite module กับ `.mem` สำหรับ artwork
2. รักษาพิกัด visible pixel เดียวกัน (`0..639`, `0..479`) และกำหนดขอบภาพกับ hitbox ไปด้วยกัน
3. อัปเดตตำแหน่งที่ frame event เดียวหรือ clock enable และ synchronize counter/cross-domain signal ให้ตรง domain ผู้ใช้
4. ภาพใหม่ต้องเพิ่ม `.mem` ใน Vivado ชุดไฟล์ต้นฉบับ คำนวณ row-major address กำหนด transparency ของ index ศูนย์ และ align registered ผลลัพธ์ กับ pixel ปัจจุบัน
5. Instantiate ใน `Top` ต่อ clock/reset วาง สถานะ-specific priority และตรวจว่า index อยู่ใน palette 64 สี
6. เพิ่ม การจำลอง test เฉพาะ behavior ก่อนรัน synthesis, implementation, DRC และ timing บน hardware

## การจำลอง และ validation

เลือก `TopSim` เป็นการจำลอง top แล้วรัน **การจำลองพฤติกรรม** ใน Vivado [`TopSim.v`](UpperTale.srcs/sim_1/new/TopSim.v) มี clock/reset stimulus และเผย internal signals ให้ดู waveform แต่ยังไม่กด BTNU, assert ผลลัพธ์ หรือทดสอบหนึ่งรอบเต็ม อีกทั้ง clock period `#1` ไม่ใช่แบบจำลอง board clock 100 MHz จึงใช้เป็นโครง debug มากกว่าหลักฐานว่า gameplay ผ่าน

ลำดับตรวจที่มีประโยชน์: วัดหนึ่ง frame 640 × 480 และ sync periods, เริ่มเกม, วัดช่วงเตรียมตัว, ตรวจรูปแบบ กับ laser, ทดสอบ collision และ HP cooldown, ไปถึง `END`, restart และตรวจสองช่องคะแนน จากนั้นทดสอบ video/control ซ้ำบน Basys 3 กับจอ VGA

## งานที่ควรทำต่อ

1. **แก้และวัด VGA timing** `vga640x480.v` อัปเดต scan counters ในบล็อก clock 100 MHz ตอน `o_pix_clk` เป็น high แทนการอัปเดตหนึ่งครั้งต่อ pixel-clock edge หรือ clock-enable pulse; `active` ยังตรวจเพียงจุดเริ่ม visible region ต้องแก้ scan timing/blanking และวัด HSYNC, VSYNC, frame rate ก่อนอ้างผล 640 × 480 @ 60 Hz
2. **ทำ initialization ให้ deterministic** `Top.v` ใช้ `init_done` gate video แต่ไม่ reset/initialize register นี้ ต้อง reset ชัดเจนและตรวจว่า palette 192 bytes โหลดครบก่อน RGB ผลลัพธ์
3. **ล้าง reference ใน project** `.xpr` ยังอ้าง การจำลอง files ที่หาย (`BlasterLaserRom.v`, `heart_collisions.v`, `heartCollision.v`, `platform_collision.v`) ตรวจ `.mem` ที่ใช้งานด้วย
4. **จัดการ input ปุ่มจริง** ปัจจุบัน `Top` ต่อ raw button levels เข้าสู่ gameplay/สถานะ transitions ควร synchronize/debounce โดยรักษา held level สำหรับการเคลื่อนที่และใช้ press event กับการเปลี่ยน สถานะ ครั้งเดียว
5. **ตรวจ rendering pipeline** บาง sprite ROM และ `sprite_on` เป็น registered ขณะที่ชั้นอื่นเป็น combinational ต้องตรวจ pixel alignment, transparency, priority หลังเปลี่ยน timing หรือ artwork

โครงการนี้ไม่มี bitstream หรือ timing/DRC result; Vivado build directories ถูกกันด้วย `.gitignore` ส่วน RTL, constraints และ `.mem` ที่จำเป็นควรอยู่ใน version control

นี่เป็น fan-made project เพื่อการศึกษา ไม่มีความเกี่ยวข้องหรือการรับรองจากผู้สร้าง _Undertale_

## License

โค้ด และ documentation ต้นฉบับที่ Jakkarin Promsee เขียนใช้ [MIT License](LICENSE) ส่วน third-party โค้ด, assets, datasets และ material อื่นยังอยู่ภายใต้เงื่อนไขของเจ้าของเดิม
