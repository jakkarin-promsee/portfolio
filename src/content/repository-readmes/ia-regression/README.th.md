# IA Regression (Machine Learning)

### Indicator-augmented regression สำหรับคำตอบ Big Five ที่ยังไม่ครบ ในรูปแบบ meme quiz

**IA** ย่อจาก **I**ndicator-**A**ugmented ไม่ได้หมายถึง artificial intelligence แม้จะเล่นคำได้พอดี ชื่อนี้ตรงกับวิธีจริงของงาน: นำ **ค่าที่สังเกตได้** มาต่อกับ **binary indicators** เพื่อให้ linear model แยกออกว่าตำแหน่งไหนผู้ใช้ตอบจริง และตำแหน่งไหนเป็น padding

ผมนำแบบทดสอบ IPIP Big Five มาทำเป็น quiz ที่ **หยุดตอบเมื่อไรก็ได้** และยังได้ผลลัพธ์ครบ ยิ่งตอบมาก ผลยิ่งแม่นขึ้น แต่แม้ตอบเพียงไม่กี่ข้อ โมเดลก็ทำนายคำตอบทั้ง 50 ข้อเพื่อสร้างหน้าผลลัพธ์ได้

- **อธิบายเทคนิคเต็ม:** [`Detail.md`](Detail.md) — random-K training, multi-mask augmentation, วิธีเปรียบเทียบ และ evaluation
- **แอป:** [`client/`](client/) — Streamlit UI ที่โหลด Ridge bundle และรัน quiz
- **การสร้างโมเดล:** [`models/main.ipynb`](models/main.ipynb) — เตรียมข้อมูล ฝึก ประเมิน และ export artifact
- **เอกสาร PDF:** [`models/main.pdf`](models/main.pdf) — export notebook สำหรับผู้ที่ไม่ได้เปิด Jupyter; ต้องสร้างใหม่เมื่อ notebook เปลี่ยน ดู [การ export PDF](#การ-export-pdf)

ข้อมูลมาจากคำตอบบน Kaggle ราวหนึ่งล้านรายการ ใช้ multi-ผลลัพธ์ **Ridge** บน indicator-augmented features และการฝึกแบบ **random-mask** เพื่อให้โมเดลเดียวรองรับทุกจำนวนคำตอบ _K_

## โครงสร้าง โครงการ

```text
B5Personality/
├── README.md                          # การติดตั้ง ภาพรวม และ IA technique
├── Detail.md                          # วิธีการฉบับละเอียด
├── requirements.txt                   # dependency ranges สำหรับ pip
├── client/
│   ├── app.py                         # Streamlit entry point
│   └── app.html                       # static prototype รุ่นก่อน
├── models/
│   ├── main.ipynb                     # exploration, cleaning, Ridge, evaluation
│   ├── main.pdf                       # notebook export; สร้างใหม่จาก main.ipynb ได้
│   ├── usage.ipynb                    # โหลด artifact และตรวจ prediction
│   ├── artifacts/big5_ridge.joblib    # trained model bundle
│   └── data/
│       ├── questionDetial.md          # รหัสและข้อความคำถาม IPIP 50 ข้อ
│       └── big-five-personality-test/IPIP-FFM-data-8Nov2018/data-final.csv
└── .venv/                             # Python 3.11 virtualenv สำหรับเครื่องตัวเอง
```

`models/data/big-five-personality-test/` จะมีข้อมูลเมื่อรัน `main.ipynb` และ `kagglehub` ดาวน์โหลด [dataset จาก Kaggle](https://www.kaggle.com/datasets/tunguz/big-five-personality-test)

## สิ่งที่ต้องเตรียม

- **Python 3.11** ซึ่งตรงกับ tooling และ notebook ของโปรเจกต์
- **Git** สำหรับ ดึงโครงการ
- **Jupyter** หรือ **VS Code / Cursor** พร้อม Jupyter extension หากต้องการรัน notebook แบบ interactive
- **Google Chrome** เฉพาะกรณี export `main.pdf` ด้วยวิธี HTML → headless Chrome ด้านล่าง

## การติดตั้ง

### 1. Clone และเข้า โครงการ

```powershell
git clone <your-repo-url>
cd B5Personality
```

### 2. สร้างและ activate virtual environment

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

บน macOS / Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. ติดตั้ง Python dependencies

จาก root ติดตั้ง package สำหรับ notebook, Streamlit และการ export PDF:

```powershell
python -m pip install --upgrade pip
pip install -r requirements.txt
```

รายชื่อและช่วง version อยู่ใน [`requirements.txt`](requirements.txt) เมื่อรัน notebook ครั้งแรก `kagglehub` จะดาวน์โหลด dataset อัตโนมัติ ไม่ต้องหา CSV มาวางเอง

## รัน Streamlit app

UI ต้องใช้ `models/artifacts/big5_ridge.joblib` หากยังไม่มี ให้รัน `models/main.ipynb` จนครบก่อน จาก root:

```powershell
.\.venv\Scripts\Activate.ps1
streamlit run client/app.py
```

หรือจาก `client/`:

```powershell
cd client
streamlit run app.py
```

Streamlit จะแสดง URL ในเครื่อง โดยทั่วไปคือ `http://localhost:8501`

## ขั้นตอนการฝึกโมเดล

1. Activate venv และติดตั้ง dependencies
2. เปิด `models/main.ipynb` ใน Jupyter หรือ VS Code / Cursor
3. รันทุก cell จากบนลงล่าง ครั้งแรกจะดาวน์โหลดและข้อมูลพัก dataset ใต้ `models/data/`; หลังมีข้อมูลพัก ใช้เวลาราว **30 วินาที** บน laptop CPU ทั่วไป
4. ตรวจว่าได้ `models/artifacts/big5_ridge.joblib`

หากต้องการตรวจผลโดยไม่ฝึกใหม่ เปิด `models/usage.ipynb` โดยใช้ `models/` เป็นโฟลเดอร์ที่กำลังใช้งาน เพื่อให้ path `./artifacts/big5_ridge.joblib` ถูกต้อง

## การ export PDF

`models/main.pdf` คือ static export ของ `models/main.ipynb` สำหรับอ่านวิธีการ กราฟ และผลลัพธ์ โดยไม่เปิด Jupyter ไฟล์นี้ **ไม่อัปเดตเอง** เมื่อ notebook เปลี่ยน จึงต้อง export ใหม่หลังแก้สาระสำคัญ

ตัวอย่างบน Windows ที่มี Chrome:

```powershell
cd models
python -m nbconvert --to html main.ipynb --output main.html
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="$PWD\main.pdf" "file:///$($PWD -replace '\\','/')/main.html"
Remove-Item main.html
```

ปรับ path Chrome หากติดตั้งที่อื่น บนระบบอื่นใช้แนวคิดเดียวกัน: export HTML ด้วย `nbconvert` แล้วพิมพ์ PDF ผ่าน browser หรือใช้ `jupyter nbconvert --to webpdf` เมื่อ Playwright พร้อม

## Indicator-augmented regression (IA)

โจทย์คือ **matrix completion ของ Likert items**: จากคำตอบเพียงบางข้อ ให้ทำนายคะแนน IPIP ทั้ง 50 ข้อ Input ของ multi-ผลลัพธ์ regressor ไม่ใช่ incomplete vector เปล่า แต่ต่อ indicator เข้าไปด้วย

### การสร้าง feature

สำหรับแต่ละคน input มี **100 dimensions** จากสองบล็อก:

| บล็อก | ความหมาย |
| --- | --- |
| **Masked values** (50) | คำตอบจริงในข้อที่ตอบ และ **0** ในข้อที่ขาดในฐานะ *padding* ไม่ได้อ้างว่าคะแนนจริงเป็นศูนย์ |
| **Indicators / mask** (50) | **1** เมื่อข้อนั้นถูกตอบ และ **0** เมื่อยังไม่มีคำตอบในช่วงการใช้งานนี้ |

Mask บอกอย่างชัดเจนว่าค่าไหนเป็น observation จริงและค่าไหนเป็น padding ในภาษาของ missing data นี่คือ **observation รูปแบบ** ส่วนใน regression คือ **indicator augmentation** ซึ่งเปิดทางให้โมเดลกำหนดน้ำหนักต่างกันระหว่าง “หายไปจึงเติมศูนย์” กับ “ค่าต่ำที่วัดได้จริง”

### Estimator และการฝึก

ผมฝึก **multi-ผลลัพธ์ Ridge ตัวเดียว** บน 100 features เพื่อทำนาย 50 items ระหว่างฝึก **random-K masking** และ **multi-mask augmentation** ทำให้โมเดลเห็นคนเดิมผ่าน subset ของคำตอบหลายแบบ จึงใช้ linear map เดียวกันได้ทั้งกรณีหยุดที่ 5 และตอบครบ 50 ข้อ ตอน inference คำตอบที่รู้จริงจะเขียนทับ prediction และ clip ผลลัพธ์ ให้อยู่ในช่วง Likert

Filters, baselines, ตัวอย่าง `random_mask` และ evaluation curves อยู่ใน [`Detail.md`](Detail.md)

## ไอเดียหลักของ quiz

Quiz บุคลิกภาพทั่วไปมักให้ตอบครบ 50 ข้อก่อนจึงเห็นผล งานนี้เปิดทางเลือกให้ผู้ใช้:

- **หยุดเมื่อไรก็ได้** และยังเห็นหน้าผลลัพธ์ครบ
- **ความแม่นยำเพิ่มตามคำตอบ** มี precision bar สื่อว่าข้อมูลที่ตอบช่วยโมเดลได้เท่าไร
- **เป้าหมายอ่อนราว 30 ข้อ** จากการทดลอง accuracy มักเริ่ม plateau แถวนี้ UI จึงชวนให้ตอบถึงจุดนั้นได้โดยไม่บังคับ
- **สลับลำดับคำถามทุก ช่วงการใช้งาน** เพื่อให้การกลับมาทำใหม่ไม่เจอลำดับเดิม

### หน้าผลลัพธ์แสดง 50 items เสมอ

| ระดับ | สิ่งที่แสดง | เวลาแสดง |
| --- | --- | --- |
| **Primary** (7 meme personalities) | ชื่อบุคลิกแบบ meme | เสมอ |
| **Secondary** (43 items) | รายละเอียดสนับสนุน | เสมอ |

ข้อที่ตอบเองถูกระบุว่าเป็น known ส่วนที่เหลือโมเดลเติมให้ Layout เดียวกันสำหรับทุก _K_ ไม่มีระบบปลดล็อก

### Meme personalities ทั้งเจ็ด

แต่ละ meme ผูกกับ Big Five item หนึ่งข้อ เมื่อเห็นด้วยสูงจึงแสดง ป้ายกำกับ (ถ้อยคำในแอปอาจต่างจากตาราง):

| คำถาม | ตัวอย่าง ป้ายกำกับ |
| --- | --- |
| `CSN6` | Frequently Forgets Items |
| `AGR9` | Empath |
| `AGR5` | Cold Heart |
| `EXT4` | Wallflower |
| `EST7` | Mood Roller-Coaster |
| `OPN3` | Daydreamer |
| `OPN10` | Dare to Dream |

## ทำไมทำนายจากคำตอบบางส่วนได้

Big Five ออกแบบให้แต่ละ trait มี 10 items ที่วัดสัญญาณสัมพันธ์กัน คำตอบ 50 มิติจึงอธิบายได้มากด้วย latent trait scores เพียงไม่กี่ค่าและ noise เมื่อมี subset ของคำตอบ _K_ ข้อ เราพอจำกัดค่าของ latent เหล่านี้ได้ IA regression เรียนรู้ mapping จาก “ตอบข้อไหน” และ “ตอบว่าอะไร” กลับไปยัง vector ทั้งชุด

## สรุป pipeline

### คุณภาพข้อมูลก่อนสร้างโมเดล

กรอง respondent ที่ดูมีการตอบจริง เช่น unique IP ในกรณีที่ใช้ได้ เวลาทำแบบทดสอบสมเหตุผล และรูปแบบคำตอบที่ไม่แบน ขั้นนี้ทำก่อนตัด metadata columns และส่งผลต่อคุณภาพการฝึกมาก ดู [วิธีกรองและ pipeline เต็ม](Detail.md#how-the-model-works)

### เทคนิคการฝึกบน IA features 100 มิติ

1. **Random K per row:** เลือก subset ของข้อที่ตอบต่อแถวแบบสุ่มแล้ว mask ที่เหลือ
2. **Multi-mask augmentation:** ทำแถวเดิมซ้ำด้วย mask หลายแบบ ให้โมเดลเห็น partial views ของคนเดียวกัน

**Estimator:** multi-ผลลัพธ์ Ridge บน masked values ที่ต่อกับ indicators ทำนายครบ 50 ข้อ เลือก `alpha` จาก grid ด้วย validation และรายงาน MAE หลายค่า _K_ ตอน inference ใช้คำตอบจริงแทนค่าทำนายและ clip ลง `[1, 5]`

## โมเดลที่เปรียบเทียบใน notebook

| โมเดล | บทบาท |
| --- | --- |
| **Global mean** | Sanity floor |
| **Trait mean** | วิธีเปรียบเทียบที่แข็งแรง ใช้ข้อที่ตอบใน trait เดียวกัน |
| **Ridge** | ใช้โครงสร้างข้าม item และข้าม trait; เหมาะกับ _K_ ต่ำ |

## ใช้ trained artifact ใน Python

หลังฝึก โหลด `models/artifacts/big5_ridge.joblib`:

```python
import joblib
import numpy as np

bundle = joblib.load("models/artifacts/big5_ridge.joblib")
ridge   = bundle["ridge"]
all_q   = bundle["all_q_cols"]
memes   = bundle["meme_questions"]
col_idx = {c: i for i, c in enumerate(all_q)}

def predict(answers: dict[str, float]) -> np.ndarray:
    """answers = {'EXT1': 5, 'OPN3': 4, ...} -> predicted (50,) on 1..5 scale."""
    x = np.zeros((1, 50), dtype=np.float32)
    m = np.zeros((1, 50), dtype=np.float32)
    for q, v in answers.items():
        if q in col_idx:
            x[0, col_idx[q]] = float(v)
            m[0, col_idx[q]] = 1.0
    pred = ridge.predict(np.hstack([x, m]))[0]
    pred = np.where(m[0] == 1, x[0], pred)
    return np.clip(pred, 1, 5)
```

Notebook มี helper `predict_personality(answers)` ที่ละเอียดขึ้น ส่ง trait scores, primary/secondary splits และจำนวนคำตอบให้ UI

## เส้นทางใน `main.ipynb`

1. **Project vision:** เป้าหมาย UX
2. **การตั้งค่า & load:** KaggleHub download และ path
3. **Exploration:** distributions และ correlation
4. **Clean data:** quality filters และ trait scores (`df_scores`)
5. **Modeling:** train/val/test split, `random_mask`, baselines, Ridge + augmentation, evaluation plots, persistence และ prediction helpers

## Tech stack

| ส่วน | เครื่องมือ |
| --- | --- |
| Data | Kaggle “Big Five Personality Test” (IPIP-FFM, Nov 2018) |
| Wrangling | pandas, numpy |
| Visualization | matplotlib, seaborn |
| Modeling | scikit-learn (`Ridge` และอื่น ๆ) |
| Serialization | joblib |
| App | Streamlit (`client/app.py`) |
| Notebooks | Jupyter / VS Code / Cursor |

## แนวทางต่อยอด

แนวคิดถัดไปคือ iterative refinement ระหว่าง inference, nonlinear head ที่เหมาะกับ meme items, reverse-coding ของข้อที่เขียนเชิงลบให้ชัดเจน, precision UI ที่ใช้ MAE แยกตาม _K_ และการเรียงคำถามอย่างฉลาดขึ้น เช่น active learning

## เครดิตและ License

- Dataset: [Bojan Tunguz, “Big Five Personality Test” บน Kaggle](https://www.kaggle.com/datasets/tunguz/big-five-personality-test)
- ข้อความคำถาม: IPIP (International Personality Item Pool) Big-Five Factor Markers
- บริบท: final project วิชา data modeling

โค้ด และเอกสารต้นฉบับของ Jakkarin Promsee ใช้ [MIT License](LICENSE) ส่วน third-party material อยู่ภายใต้เงื่อนไขของเจ้าของเดิม
