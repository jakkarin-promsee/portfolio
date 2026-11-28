# Causal World Learning and Transfer

เอเจนต์จะเข้าใจโลกเชิงเหตุและผลที่ซ่อนกฎไว้ได้อย่างไร เมื่อมันมีโอกาสทดลอง intervention เพียงไม่กี่ครั้ง? และเมื่อเรียนรู้อะไรที่เป็นประโยชน์แล้ว จะส่งความรู้นั้นให้เอเจนต์อีกตัวอย่างไร?

ผมเริ่มงานวิจัยนี้จากโลก Boolean แบบ finite และ deterministic เพื่อให้ตรวจสองคำถามภายใต้เงื่อนไขควบคุมได้ ระยะปัจจุบันสร้าง exact inference กับวิธีเปรียบเทียบ สำหรับการเลือก action ก่อน ส่วนการเรียนรู้ representation ภายในที่กระชับและการถ่ายโอนระหว่างเอเจนต์เป็นเป้าหมายระยะถัดไป

## ระบบที่มีอยู่ตอนนี้

- แต่ละโลกเป็นระบบตัวแปร Boolean แบบ directed acyclic graph กฎที่ซ่อนอยู่ประกอบจาก `AND`, `OR` และ `NOT`
- เอเจนต์เลือก intervention ดูผลของตัวแปร แล้วเลือกครั้งถัดไปภายใต้งบ action ที่จำกัด
- Stage A, B และ C เพิ่มสิ่งที่ intervention ทำได้ตามลำดับ: ตั้งค่าตัวแปรอินพุต, บังคับตัวแปรเอาต์พุตหนึ่งตัว หรือบังคับเอาต์พุตได้หลายตัว
- exact oracle เก็บทุกโลกที่ยังสอดคล้องกับสิ่งที่สังเกต policy แบบสุ่มและ greedy information gain เป็นวิธีเปรียบเทียบ; เมื่อจำกัดจำนวน candidate ค่า information gain ที่ใช้จะเป็น **ค่าจากการสุ่มตัวอย่าง**

dataset `d=4, m=4` ที่อยู่ในโครงการ มี canonical worlds **705,600 โลก** การทดลองปัจจุบันศึกษาจำนวน episode ที่ต้องใช้เพื่อเปรียบเทียบให้แม่น ผลของการจำกัด candidate ต่อคุณภาพและต้นทุนคำนวณ และผลเมื่อขยายขนาดโลก

## ทดลอง วิธีเปรียบเทียบ

โค้ดใช้ Python และ NumPy; การวาดกราฟใช้ Matplotlib ให้รันจาก `src/` เพื่อให้ import `core` และ `experiments` ในฐานะ package ได้:

```powershell
cd src
python -m unittest discover -s tests -v
python -m experiments.exp_001_stage_comparison --dataset dataset/worldgen-4-4
```

smoke run เป็น action เดียวของ Stage A แต่การสร้าง response column แรกยังต้องประเมินครบ 705,600 โลก จึงอาจใช้เวลา อ่าน [วิธีรันการทดลอง](src/experiments/README.md) สำหรับตัวเลือกและกราฟเพิ่มเติม และ [ภาพรวมสถาปัตยกรรม](src/ARCHITECTURE_OVERVIEW.md) สำหรับ contract ของ implementation

## แผนที่โครงการ

- `ideas/` — บันทึกคำถามวิจัย บางลิงก์ภายในใช้รูปแบบ Obsidian:
  - [Stage 1: สำรวจโจทย์](ideas/stage-1-explore-the-problem.md)
  - [Stage 2: โมเดลและ implementation](ideas/stage-2-model-and-implementation.md)
  - [Stage 3: การทดลอง Phase 1](ideas/stage-3-experiment-phase-1.md)
  - [ไอเดียแรก](ideas/my-first-ideas.md)
- [`src/core/`](src/core/README.md) — world generation, intervention, storage และ exact inference
- [`src/experiments/`](src/experiments/README.md) — policy, episode runner และ exploratory studies
- [`src/dataset/worldgen-4-4/`](src/dataset/worldgen-4-4/manifest.json) — dataset โลก Boolean อ้างอิง

## สัญญาอนุญาต

โค้ดและเอกสารต้นฉบับที่ Jakkarin Promsee เขียนอยู่ภายใต้ [MIT License](LICENSE) โค้ด asset ชุดข้อมูล และวัสดุของบุคคลที่สามยังอยู่ภายใต้เงื่อนไขเดิมของแต่ละรายการ
