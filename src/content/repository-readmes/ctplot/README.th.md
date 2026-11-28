# CTerminalPlot

**วาดตารางและกราฟลง terminal โดยตรง ด้วย C ล้วนและแทบไม่มี dependency**

UTF-8 box drawing, ANSI color และ Braille mode ที่ละเอียดขึ้น 8 เท่าทำให้ไฟล์ `.c` เดียวกับ `libm` วาดข้อมูลได้โดยไม่ต้องเปิด plotting backend

| Braille line | Scatter หลาย series |
| --- | --- |
| <img src="assets/hero-braille.png" width="430" alt="คลื่น sine วาดด้วย Braille dots"> | <img src="assets/quickstart-scatter.png" width="430" alt="Scatter plot หลาย series พร้อมแกนอัตโนมัติ"> |

## ทำไมผมทำ CTerminalPlot

นี่คือ C library ขนาดเล็กพร้อม CLI ชื่อ `ctplot` สำหรับ **ดูข้อมูลตัวเลขใน terminal** โดยไม่ต้องเปิด GUI, Python หรือ plotting backend สร้าง `DataSet` ใน memory (columns × rows ของ `float`) เลือก filter, sort หรือ analyze แล้วเรียก `ctp_plot*` เพื่อแสดงเป็นตารางหรือกราฟ

ผมอยากมีเครื่องมือเร็ว ๆ ตอน debug โปรแกรม C, เปิด CSV ผ่าน SSH หรือดูรูปทรงของ curve ที่ไม่คุ้มเปิด stack วาดกราฟขนาดใหญ่

| คุณสมบัติ | ค่า |
| --- | --- |
| ภาษา | C11 |
| Dependencies | C standard library + `libm` |
| ผลลัพธ์ | UTF-8 box drawing และ ANSI color หรือ monochrome |
| ขนาด โค้ดต้นฉบับ | `.c` หนึ่งไฟล์ราว 2,000 บรรทัดกับ header หนึ่งไฟล์ |
| ทดสอบ | Assertions และ golden-ผลลัพธ์ snapshots ของทุกตัวอย่าง |
| License | MIT |

## ความสามารถ

- กราฟ **ห้าแบบ:** table, scatter, line, bar, histogram บน dataset เดียว
- **Braille 8×:** canvas `W×H` ใช้ dot grid `2W×4H` ให้เส้นโค้งเรียบขึ้นผ่าน `ctp_set_graph_braille`
- **สีและ monochrome:** แยก series ด้วย ANSI color หรือรูปร่าง marker (`● ■ ▲ ◆`) และ fill เมื่อไม่มีสี เคารพ `NO_COLOR`
- **CSV เข้า กราฟออก:** `ctp_read_csv()` กับ CLI เช่น `ctplot data.csv --line --x 0 --y 1` หรือ pipe ผ่าน stdin
- **เครื่องมือข้อมูล:** sort, search/filter (`<`, `<=`, `==`, `!=`, `>`, `>=`), mean, population standard deviation, mean absolute deviation ราย column
- **Portable C11 + libm:** โค้ดเฉพาะ OS อยู่หลัง platform shim ที่เหลือเป็น UTF-8 + ANSI
- **ทดสอบการ render และ memory:** assertion tests และ golden snapshots ช่วยจับ regression

## ติดตั้งและ build

ต้องมี terminal ที่รองรับ UTF-8 กับ ANSI พัฒนาทดสอบด้วย MinGW GCC บน Windows แต่โค้ดต้นฉบับ ออกแบบให้ข้าม platform

```sh
git clone https://github.com/Jakkarin-Promsee/CTerminalPlot-.git CTerminalPlot
cd CTerminalPlot
make            # build/libctp.a, examples/*.exe และ build/ctplot.exe
make test       # build และรัน assertion tests
make clean      # ลบ build artifacts
./examples/output/0_quickstart.exe
```

### Windows (MinGW)

บน Windows ใช้ **MinGW GCC**; ตอนพัฒนาใช้ 6.3.0 แต่ GCC รุ่นใหม่ก็ใช้ได้ MinGW เรียก `make` ว่า `mingw32-make`:

```sh
mingw32-make
mingw32-make test
mingw32-make clean
```

`Makefile` ใช้ `mkdir -p`, `rm`, `ar` จึงต้องรันผ่าน **Git Bash** หรือ **MSYS2 / MinGW shell** ไม่ใช่ `cmd.exe` และเพิ่ม MinGW `bin\` ที่มี `gcc.exe` กับ `mingw32-make.exe` ลง `PATH`

ถ้าไม่มี `make` แต่มี `gcc` สามารถ compile โปรแกรมในบรรทัดเดียวจาก PowerShell หรือ cmd:

```sh
gcc -Isrc/include examples/0_quickstart.c src/CTerminalPlotLib.c -o quickstart.exe -lm
.\quickstart.exe
```

ผลลัพธ์ จะคมชัดกับ terminal รุ่นใหม่และ monospaced font ที่มี box-drawing/Braille glyphs เช่น Cascadia โค้ด, JetBrains Mono หรือ Nerd Font หากใช้ library ในโปรแกรมตัวเอง ให้ include header และ link static library **ไม่** `#include` ไฟล์ `.c`:

```sh
gcc -Isrc/include your_program.c build/libctp.a -o your_program -lm
```

```c
#include "CTerminalPlotLib.h"
```

## เริ่มวาดกราฟ

เพิ่มข้อมูลหนึ่ง call ต่อ series โดยไม่ต้องเตรียม 2-D array หรือ sizing เอง ตัวอย่างนี้สร้าง trig curves สองเส้นแล้วพิมพ์ **table** และ **scatter** ผ่าน `ctp_plot()`:

```c
#include <stdio.h>
#include <math.h>
#include "CTerminalPlotLib.h"

#define DEG2RAD(x) ((x) * M_PI / 180.0)

int main(void)
{
    const int N = 25;
    DataSet *ds = ctp_initialize_dataset(3, 32, N);
    CTP_PARAM angle[N], wave[N], beat[N];

    int i = 0;
    for (int deg = -180; deg <= 180; deg += 15) {
        angle[i] = deg;
        wave[i]  = cos(DEG2RAD(2 * deg - 10));
        beat[i]  = 0.4 * DEG2RAD(deg) * cos(DEG2RAD(2 * deg));
        i++;
    }

    ctp_add_column(ds, "Angle (deg)", angle, N);
    ctp_add_column(ds, "y = cos(x)", wave, N);
    ctp_add_column(ds, "y = 0.4x * cos(x)", beat, N);

    ctp_plot(ds);
    ctp_free_dataset(ds);
    return 0;
}
```

<img src="assets/quickstart-scatter.png" width="640" alt="Scatter ของ cosine สอง series">

Column 0 เป็นแกน **X** แนวนอน; column อื่นเป็น **Y series** แนวตั้ง `ctp_plot()` แสดงตารางข้อมูลก่อนแล้วตามด้วย scatter ลำดับใช้ทั่วไปคือ `initialize → add_column… → (select_axes / find / sort) → plot → free` ดู [ตัวอย่างเต็ม](examples/0_quickstart.c)

## ชนิดกราฟ

### Table

ตารางตีกรอบจัดแนวตัวเลข ใช้ `ctp_plot_table` วาดเดี่ยว ๆ ได้ ภาพคือตัวอย่างร้านค้าใน [CSV ตัวอย่าง](examples/data/sample.csv)

<img src="assets/table.png" width="300" alt="ตาราง month, sales และ profit">

```c
DataSet *ds = ctp_read_csv("examples/data/sample.csv");
ctp_plot_table(ds);
```

[โค้ดตัวอย่าง](examples/11_csv.c)

### Scatter

แต่ละ Y series วาง marker เทียบกับ X ร่วมกันบนแกนตัดศูนย์ จุดที่หลาย series ซ้อนช่องเดียวใช้ `⊕`:

<img src="assets/quickstart-scatter.png" width="640" alt="Scatter สอง series">

```c
int y_series[] = {1, 2};
ctp_select_axes(ds, 0, y_series, 2);
ctp_plot_scatter(ds);
```

[โค้ดตัวอย่าง](examples/0_quickstart.c)

### Line

เชื่อมแต่ละ Y series เป็นเส้นต่อเนื่องเหนือแกน X เดียวกัน เช่น `y = x` และ `y = x²`:

<img src="assets/line.png" width="640" alt="กราฟเส้นตรงและพาราโบลา">

```c
CTP_PARAM x[]    = {-3, -2, -1, 0, 1, 2, 3};
CTP_PARAM line[] = {-3, -2, -1, 0, 1, 2, 3};
CTP_PARAM para[] = { 9,  4,  1, 0, 1, 4, 9};
ctp_add_column(ds, "x", x, 7);
ctp_add_column(ds, "line", line, 7);
ctp_add_column(ds, "para", para, 7);
int y_series[] = {1, 2};
ctp_select_axes(ds, 0, y_series, 2);
ctp_plot_line(ds);
```

[โค้ดตัวอย่าง](examples/7_line-plot.c)

### Bar

หนึ่งแท่งต่อ row เริ่มจากวิธีเปรียบเทียบ ศูนย์ ค่าบวกขึ้นด้านบน (สีเขียว, `█` ใน mono) ค่าลบลงด้านล่าง (สีแดง, `▒`) ตัวอย่างกำไรสุทธิรายเดือน:

<img src="assets/bar.png" width="640" alt="Bar chart กำไรสุทธิรายเดือน">

```c
CTP_PARAM net_profit[] = {-6, -9, 3, 7, 5, 14, 18, 15};
ctp_add_column(ds, "net profit", net_profit, 8);
ctp_plot_bar(ds);
```

[โค้ดตัวอย่าง](examples/8_bar-chart.c)

### Histogram

แบ่งค่าหนึ่ง column เป็น bins กว้างเท่ากันแล้วแสดงจำนวนต่อ bin ตัวอย่างจำนวน order รายวันสี่สัปดาห์:

<img src="assets/histogram.png" width="640" alt="Histogram order รายวันแปด bins">

```c
CTP_PARAM daily_orders[] = {44, 47, 49, 50, 51, 52, 53, 54, 48, 46,
                            50, 52, 53, 55, 49, 51, 52, 54, 45, 50,
                            51, 56, 48, 53, 57, 50, 42, 59};
ctp_add_column(ds, "daily orders", daily_orders, 28);
ctp_plot_histogram(ds, 8);
```

[โค้ดตัวอย่าง](examples/9_histogram.c)

### Braille ความละเอียด 8×

Braille cell หนึ่งช่องมี dot grid 2×4 จึงให้รายละเอียด **8 เท่า** บน canvas เท่าเดิม `ctp_plot_line` เปลี่ยนระหว่าง block glyph กับ Braille rasterizer ด้วย flag เดียว:

<img src="assets/hero-braille.png" width="640" alt="คลื่น sine ด้วย Braille">

```c
for (int i = 0; i < N; i++) {
    double x = (double)i / (N - 1) * 6.2831853;
    t[i]    = (CTP_PARAM)x;
    sinv[i] = (CTP_PARAM)sin(x);
}
ctp_add_column(ds, "t", t, N);
ctp_add_column(ds, "sin", sinv, N);
ctp_select_axes(ds, 0, (int[]){1}, 1);
ctp_plot_line(ds);                    // block resolution
ctp_set_graph_braille(ds, true);
ctp_plot_line(ds);                    // Braille 8×
```

[โค้ดตัวอย่าง](examples/12_braille.c)

### Monochrome และ `NO_COLOR`

เมื่อ terminal หรือ pipe ไม่แสดงสี series ยังแยกด้วยรูปร่าง `● ■ ▲ ◆`, จุดซ้อน `⊕`, และ fill แท่ง `█`/`▒` ระบบเปิด mono อัตโนมัติเมื่อมี `NO_COLOR` หรือสั่ง `ctp_set_color(ds, false)`:

<img src="assets/mono.png" width="640" alt="Scatter monochrome แยก series ด้วย marker">

```c
ctp_select_axes(s, 0, (int[]){1, 2}, 2);
ctp_set_color(s, false);
ctp_plot_scatter(s);
```

[โค้ดตัวอย่าง](examples/10_mono-mode.c)

## โหลด CSV

`ctp_read_csv()` แปลง header เป็นชื่อ column, แถวตัวเลขเป็นข้อมูล และช่องว่างเป็น empty ตัวอย่าง [sample.csv](examples/data/sample.csv) อ่านครั้งเดียวแล้ววาด table, sales line และ profit bar:

<img src="assets/csv.png" width="640" alt="Sales line จาก CSV">

```c
DataSet *ds = ctp_read_csv("examples/data/sample.csv");
ctp_plot_table(ds);
int sales[] = {1};
ctp_select_axes(ds, 0, sales, 1);
ctp_plot_line(ds);
int profit[] = {2};
ctp_select_axes(ds, 0, profit, 1);
ctp_plot_bar(ds);
```

[โค้ดตัวอย่าง](examples/11_csv.c)

## CLI `ctplot`

CLI บาง ๆ ครอบ library รับ CSV เป็นไฟล์หรือ stdin แล้วเลือกกราฟด้วย flags:

```sh
build/ctplot.exe examples/data/sample.csv --line --x 0 --y 1
build/ctplot.exe examples/data/sample.csv --bar  --y 2
cat data.csv | build/ctplot.exe --hist --y 1 --bins 12
```

<img src="assets/cli.png" width="640" alt="CLI วาด profit bar chart">

```text
Charts (รวมได้; ค่าเริ่ม --table --scatter):
  --table  --scatter  --line  --bar  --hist
Options:
  --x N        column แนวนอน             --bins N    histogram bins (ค่าเริ่ม 10)
  --y N,N,...  Y series                  --braille   line 8×
  --no-color   mono (เปิดเองเมื่อ pipe หรือกำหนด NO_COLOR)
```

เมื่อผลลัพธ์ ถูก pipe หรือ redirect CLI ปิดสีเอง จึงได้ text สะอาดในไฟล์

## API reference

Public symbols ทุกตัวขึ้นต้น `ctp_`; function ที่คืน malloc array บอกเจ้าของที่ต้อง free ไว้ ที่เหลือผูกกับ `DataSet`:

| ส่วน | Functions |
| --- | --- |
| Lifecycle | `ctp_initialize_dataset`, `ctp_free_dataset` |
| Load | `ctp_add_column`, `ctp_add_row`, `ctp_add_data`, `ctp_add_label`, `ctp_read_csv` |
| Axes | `ctp_select_axes`, `ctp_reset_axes` |
| Plot | `ctp_plot`, `ctp_plot_table`, `ctp_plot_scatter`, `ctp_plot_line`, `ctp_plot_bar`, `ctp_plot_histogram` |
| Style | `ctp_set_color`, `ctp_set_graph_braille`, `ctp_set_graph_resolution`, `ctp_set_table_width` ฯลฯ |
| Transform | `ctp_sort`, `ctp_findOne`, `ctp_findMany`, `ctp_reset_find` |
| Analyze | `ctp_analyze_mean`, `ctp_analyze_sd`, `ctp_analyze_md` และ `_search` variants |
| Inspect | `ctp_printf_dataset`, `ctp_printf_properties`, `ctp_printf_memory_usage` |

คู่มือรายหัวข้ออยู่ใน [docs/](docs/) เริ่มจาก [docs/0_all_docs.md](docs/0_all_docs.md); APIทั้งหมดประกาศใน [header](src/include/CTerminalPlotLib.h)

## ภายในทำงานอย่างไร

ศูนย์กลางคือ `DataSet` บน heap เก็บ `float` แบบ **column-major** (`db[column][row]`) และกำหนด capacity ตั้งแต่ `ctp_initialize_dataset` Vector renderers (line/bar/histogram/Braille) rasterize ลง `CtpCanvas` ภายใน ซึ่งเป็น grid ของ glyph+color และใช้ Bresenham วาดเส้น ก่อน flush ผ่าน boxed-frame printer (`ctp_canvas_flush`) กับ X-axis labels Braille ใช้ boolean dot grid ขนาด 2×4 ต่อ cell แปลงเป็นโค้ด point `0x2800 + mask`

ส่วนเฉพาะ OS มีเพียง `SetConsoleOutputCP(CP_UTF8)` บน Windows อยู่หลัง `ctp_platform_init()` กับ `#ifdef _WIN32`; platform อื่นใช้ `setlocale` ทุก public renderer เรียก initialization นี้ จึงใช้ `ctp_plot_scatter` โดยตรงแล้วยังได้ UTF-8 ถูกต้อง ดู ผังโค้ดต้นฉบับใน [CLAUDE.md](CLAUDE.md)

## โครงสร้างโปรเจกต์

```text
CTerminalPlot/
 ├── src/
 │   ├── CTerminalPlotLib.c      # library ราว 2,000 บรรทัด
 │   ├── include/CTerminalPlotLib.h
 │   └── ctplot.c                # CLI
 ├── examples/                   # โปรแกรมตัวอย่าง 0 → 12 และ data/sample.csv
 ├── tests/test_ctp.c            # assertions
 ├── tests/golden/*.txt          # output snapshots
 ├── docs/                       # คู่มือรายหัวข้อ
 ├── assets/                     # ภาพ README
 ├── Makefile
 ├── ROADMAP.md
 └── CLAUDE.md
```

## Roadmap และการร่วมพัฒนา

Library ผ่าน assertions, ไม่มี memory leak ตามการทดสอบ, link เป็น library ได้, portable และมีกราฟตามขอบเขตข้างต้น งาน polish ต่อคือ legend, tick labels, regression best-fit line และ CI ใน [ROADMAP.md](ROADMAP.md)

รับ issue และ PR งานที่ดีควร (1) ให้ examples ยัง build/render ผ่าน `make && make test` และ diff กับ `tests/golden/` (2) เมื่อเปลี่ยน ผลลัพธ์ อย่างตั้งใจ ให้ update golden file และระบุใน commit (3) ใช้ prefix `feat:`, `fix:`, `refactor:`, `docs:`, `chore:` ดู [CLAUDE.md](CLAUDE.md) สำหรับ conventions

## จุดเริ่มและ License

งานนี้เริ่มจาก final project วิชา C ปี 1 ที่ผมลองทำ “OOP in C”, dynamic array และ terminal plotter ในช่วงที่ AI assistants ยังช่วยเขียน โค้ด ได้ไม่มาก ต่อมาผม refactor ให้เป็น portfolio piece: แก้ correctness กับ memory safety แยกเป็น library ที่ link ได้ ทำให้ portable และเพิ่มกราฟ CLI กับเอกสาร ประวัติทีละช่วงอยู่ใน [ROADMAP.md](ROADMAP.md)

โค้ด และเอกสารต้นฉบับใช้ [MIT License](LICENSE); third-party materials ใช้เงื่อนไขของเจ้าของเดิม
