# my-harness

agent harness ที่ผมสร้างจากศูนย์เพื่อเรียนรู้ว่า coding agent ทำงานอย่างไร model loop, tools, permissions, บริบท, prompts, sessions และ provider adapters อยู่ในโค้ดที่ตรวจได้ แทนการซ่อนหลัง agent SDK นี่เป็นทั้งโปรเจกต์เรียนรู้ส่วนตัวและ harness อิสระที่รองรับโมเดลในเครื่องกับผ่าน API

**เริ่มตรงนี้เพื่อเห็นภาพรวม** หน้านี้บอกว่าทำอะไรได้ รันอย่างไร และแต่ละส่วนเชื่อมกันอย่างไร [Guidebook](docs/GUIDEBOOK.md) เป็นดัชนีและคู่มือละเอียดของ control, extension point และบันทึกการออกแบบ

## ตัวอย่างการใช้งาน

REPL ตัวอย่างใช้ control ที่มีในระบบ; ค่า token และช่วงการใช้งาน ID เป็นเพียงตัวอย่าง:

```text
$ uv run harness
researcher-harness | provider: ollama | model: qwen3:4b-instruct | mode: build | agent: build | prompt: micro | voice: normal
you> /prompt
  * micro     backbone ~286 tokens
    compact   backbone ~602 tokens
    standard  backbone ~897 tokens
    full      backbone ~1,092 tokens

you> /think
  think: off (off|on|low|medium|high)

you> /tokens
  [context] ~732 tokens (9% of 8,192)

you> /agent plan
  agent: plan | mode: explore | model: qwen3:4b-instruct | session: …
```

ตัวเลขเปลี่ยนตาม prompt กับ environment ตัวอย่างนี้ตั้ง window 8,192 token; หากไม่ตั้ง `OLLAMA_CONTEXT_LENGTH` harness จะประมาณ 4,096 token `/prompt` ปรับขนาด system-prompt backbone, `/think` ขอ reasoning setting ที่ provider รองรับ, `/voice` เปลี่ยนปริมาณคำบรรยาย, `/tokens` ประมาณ บริบทที่ใช้ และ `/agent` เปลี่ยน บทบาท, prompt กับ permission เริ่มต้น โมเดลอ่านและค้นไฟล์ ถามผู้ใช้ ทำ todo เสนอ edit รันคำสั่งผ่าน permission gate และเรียก MCP tool ที่ตั้งค่าไว้ได้

งานจริงที่ใช้ local model อ่าน โครงการ ผ่าน `read_file`:

```text
$ uv run harness --mode explore -p "Read README.md and report its first Markdown heading in one sentence."
  [tool] read_file -> [read_file] README.md - lines 1-20 …
agent> The first Markdown heading in README.md is "# researcher-harness".
The first Markdown heading in README.md is "# researcher-harness".
```

transcript ย่อแสดง tool call กับคำตอบ ใน headless mode สถานะและกิจกรรม tool ไป stderr ส่วนคำตอบสุดท้ายไป stdout ถ้อยคำจริงขึ้นกับโมเดล

สำหรับงานหนึ่งครั้งที่ไม่โต้ตอบ:

```bash
uv run harness -p "Summarize the architecture of this repository."
uv run harness --agent plan -p "Inspect this change and propose a plan."
uv run harness --resume -p "Continue the previous task."
```

headless mode ส่งคำตอบสุดท้ายไป stdout แล้วออกด้วย success หรือ failure แต่ตอบ permission prompt ระหว่างทางไม่ได้ tool ที่สถานะ `ask` จึงถูกปฏิเสธ เว้นแต่ใช้ `-y` อ่าน [launch flags](docs/GUIDEBOOK.md#launch-flags) สำหรับรายละเอียด

## ติดตั้งและรัน

ต้องมี Python 3.11+ และ [uv](https://docs.astral.sh/uv/) รันจาก root ของโครงการ; `uv run` ติดตั้งโปรเจกต์กับ dependency ตามจำเป็น

```bash
uv sync
uv run pytest -q
uv run harness --help
```

เลือก model lane:

| คำสั่ง | Lane | การเตรียม |
| --- | --- | --- |
| `uv run harness` | Ollama ในเครื่อง ค่าเริ่มต้น `qwen3:4b-instruct` | เปิด Ollama แล้ว `ollama pull qwen3:4b-instruct` |
| `uv run harness ollama-think` | thinking model ในเครื่อง `qwen3:4b` | `ollama pull qwen3:4b` |
| `uv run harness gemini` | Gemini Flash Lite API | ตั้ง `GEMINI_API_KEY` |
| `uv run harness gemini-flash` | Gemini Flash API | ตั้ง `GEMINI_API_KEY` |
| `uv run harness anthropic` | Anthropic API | ตั้ง `ANTHROPIC_API_KEY`; adapter มีแล้วแต่ยังไม่ผ่าน live test ในโปรเจกต์นี้ |

ใส่ API key ใน `.env` ที่ไม่ track หรือ environment ห้าม commit `.env` provider ที่เลือกจะเรียกโมเดลของตัวเอง Ollama อยู่ในเครื่อง ส่วน API lane ต้องใช้ network และอาจมีค่าใช้จ่าย `OLLAMA_MODEL` กับ `ANTHROPIC_MODEL` override โมเดลเริ่มต้นได้ หากเปลี่ยน บริบท window ของ Ollama ให้ตั้ง `OLLAMA_CONTEXT_LENGTH` ก่อนเริ่ม harness และตั้ง server ให้ตรงกัน harness ใช้ค่านี้กับ meter และ automatic compaction **ไม่ได้** เปลี่ยน window บน server ค่า estimate เริ่มต้นคือ 4,096 token ดู [context controls](docs/GUIDEBOOK.md#context-controls--what-each-knob-changes)

`harness.toml` ตัวอย่างเปิดเซิร์ฟเวอร์ค้นหา DuckDuckGo MCP ผ่าน `uvx` ตอนเริ่ม ซึ่งครั้งแรกอาจดาวน์โหลดแพ็กเกจ ไฟล์ตั้งค่าตัวอย่างมีตำแหน่งใบรับรองเฉพาะเครื่อง จึงควรแก้หรือปิดเซิร์ฟเวอร์นี้บนเครื่องอื่น อ่าน [คู่มือการตั้งค่า MCP](docs/GUIDEBOOK.md#mcp-servers--the-infinite-tool-bus)

## control ที่ใช้บ่อย

| เป้าหมาย | คำสั่งหรือ setting | สิ่งที่เปลี่ยน |
| --- | --- | --- |
| เลือกโมเดล local/API | `uv run harness [provider]` | เลือก `ollama`, `ollama-think`, `gemini`, `gemini-flash`, `anthropic`; บทบาท อาจกำหนดโมเดลต่างไป |
| กำหนดสิ่งที่ agent แตะได้ | `--mode NAME` หรือ `/mode NAME` | profile `chat`, `explore`, `build`, `auto` ใน `harness.toml` |
| เปลี่ยนงานของ agent | `--agent NAME` หรือ `/agent NAME` | สลับ `build`, `plan`, `chill`, `reviewer` หรือบทบาทใน `agents/` |
| สลับคุย/ทำงาน | `/chat` หรือ `/work` | ทางลัดไป บทบาท `chill` และ `build` |
| ปรับขนาด prompt | `/prompt micro\|compact\|standard\|full` | เปลี่ยน tier และเริ่ม ช่วงการใช้งาน file ใหม่โดยรักษาประวัติสนทนา |
| ปรับ reasoning | `/think off\|on\|low\|medium\|high` | ขอ setting จากโมเดล หากรองรับ |
| ปรับคำบรรยาย | `/voice quiet\|normal\|explain` | เปลี่ยนปริมาณข้อความระหว่างทำงาน |
| ดู/ย่อ บริบท | `/tokens`, `/compact` | ประมาณการใช้ window หรือสรุปและแทนประวัติช่วงเก่า; มี automatic compaction ด้วย |
| กำหนด Ollama window | `OLLAMA_CONTEXT_LENGTH` ก่อนเปิด | ใช้เป็น estimate; server ต้องตั้งให้ตรง ค่าเริ่มต้น 4,096 |
| ทำงานต่อ | `--sessions`, `--resume [ID]` | ดูหรือเล่นซ้ำ JSONL ช่วงการใช้งาน journal |
| งานเดียวใน script | `-p "TASK"` | รันหนึ่ง turn แล้วส่งเฉพาะคำตอบสุดท้ายไป stdout |
| ดูเครื่องมือภายนอก | `/mcp` | รายชื่อ MCP server และ tools |
| ใช้ prompt ซ้ำ | `/NAME args` | ขยาย `commands/NAME.md` โดยแทน `{{args}}` |

ไม่มีคำสั่ง `/context` แบบ live: `/tokens` วัด, `/compact` ย่อ history, `/prompt` เปลี่ยนขนาด system prompt และ window ของ Ollama ตั้งก่อนเปิด automatic compaction ทำระหว่าง interactive turn ไม่ใช่หลัง `-p` ที่มี turn เดียว อ่าน [command reference](docs/GUIDEBOOK.md#built-in-slash-commands)

### permission modes โดยย่อ

| Mode | ค่าเริ่มต้น |
| --- | --- |
| `chat` | ไม่เสนอ tool ให้โมเดล |
| `explore` | อ่านไฟล์ได้; web fetch ต้องถาม; เขียนและ shell ถูกปฏิเสธ |
| `build` | อ่านได้; เขียน shell web และ subagent ต้องถาม |
| `auto` | อ่านและเขียนในโฟลเดอร์ที่กำลังใช้งาน ได้; shell web และ subagent ยังต้องถาม |

`-y` อนุมัติ decision แบบ `ask` โดยไม่ถาม แต่ไม่เปลี่ยน `deny` policy อยู่ใน [harness.toml](harness.toml) และ [Guidebook](docs/GUIDEBOOK.md#modes--how-much-can-it-touch) อธิบาย precedence กับขอบเขต โฟลเดอร์

## ระบบทำงานอย่างไร

agent เป็น loop: ส่งบทสนทนาและ tool schema ให้โมเดล เรียก tool ที่ขอผ่าน permission gate แนบผล แล้วเรียกโมเดลอีกครั้งจนได้คำตอบ

```text
Human → CLI / REPL → Agent loop → provider adapter → model
                       ↓     ↑
                permission gate → tools / MCP
                       ↓
               messages, meter, session journal
```

### หนึ่ง คำขอ เดินอย่างไร

1. CLI โหลด provider, permission mode และช่วงการใช้งานเดิม จากนั้นประกอบ system message แรกจาก [`system.md`](src/harness/prompts/system.md) ตาม tier, บทบาท ปัจจุบัน, environment/แผนที่โปรเจกต์, `AGENTS.md` และคำอธิบาย skill สั้นๆ
2. loop ส่ง `messages` กับ JSON tool schema ให้ adapter ซึ่งแปลงเป็น API ของ provider แล้วแปลงคำตอบกลับ โมเดลเห็นชื่อ คำอธิบาย และ argument schema ของ tool ไม่เห็น Python function หรือเข้าถึงเครื่องโดยตรง ใน `chat` mode ไม่มี tool schema
3. คำตอบเป็นข้อความสุดท้ายหรือ `tool_calls` ที่มี ID, ชื่อ tool และ JSON arguments loop แนบคำตอบ ตรวจ permission ค้น Python function ใน registry และรัน call ที่อนุญาต
4. ทุก call คืนผลเป็น string และถูกแนบเป็น `role: tool` พร้อม `tool_call_id` ที่ตรงกัน ช่วยให้โมเดลโยง observation กับคำขอ tool ที่ไม่รู้จัก argument ไม่ถูก call ที่ถูกปฏิเสธ และ error กลายเป็นข้อความผลที่อ่านได้
5. loop เรียกโมเดลต่อจนได้ข้อความสุดท้ายหรือถึง safety stop callback บันทึกข้อความใหม่ลง `sessions/*.jsonl` ทันที; callback อื่น stream ข้อความ แสดง tool activity และอัปเดต meter

ตัวอย่างต่อไปแสดง **รูปแบบ** ของการแลกเปลี่ยน API จริงของ provider ต่างกัน:

```text
user: "What does this file do?"
assistant.tool_calls: [{ id: "call_1", name: "read_file", arguments: { path: "src/harness/core/loop.py" } }]
tool: { tool_call_id: "call_1", content: "[read_file] src/harness/core/loop.py - lines 1-20 of ..." }
assistant: "This is the agent loop..."
```

### เครื่องมือที่ agent ใช้ได้

| Tool | ผลที่ได้ |
| --- | --- |
| `list_dir`, `glob`, `grep` | รายการ โฟลเดอร์, path หรือ text hit แบบจำกัดปริมาณ โดยข้าม `.git` และ `.venv` |
| `read_file` | เนื้อหาแบ่งหน้า มีเลขบรรทัด header และ hint สำหรับหน้าถัดไป |
| `write_file`, `edit_file` | ใบยืนยันการเขียนหรือแทน exact string; `edit_file` ปฏิเสธกรณีไม่พบหรือพบซ้ำ และ prompt แสดง diff |
| `run_shell` | exit โค้ด, stdout, stderr พร้อม timeout 60 วินาที |
| `web_fetch` | ข้อความที่ดึงจากหน้าเว็บ ผ่าน permission gate |
| `todo_write` | task list ภายนอกบทสนทนาที่กลับมาใช้ได้ |
| `ask_user` | คำตอบมนุษย์ใน turn เดิม; scripted run อาจใช้ recommended default ที่เปิดไว้ |
| `spawn_subagent` | คำตอบสุดท้ายจาก child loop; `fresh` เริ่มใหม่, `fork` คัดลอกประวัติ |
| `mcp__server__tool` | ผลจาก MCP server ที่ mount เข้า registry และ permission system เดียวกัน |

โมเดลขอได้เฉพาะ tool ที่ mode เสนอ และทุก call ยังผ่าน policy `build` ถามก่อนเขียน/shell/web/subagent, `auto` อนุญาตเขียนในโฟลเดอร์ที่กำลังใช้งาน แต่ถามก่อน shell/network, `explore` อ่านในเครื่องได้และถามก่อน web `-y` เปลี่ยนเฉพาะ `ask` ดู [tool map](src/harness/tools/README.md) และ [permission design](docs/GUIDEBOOK.md#modes--how-much-can-it-touch)

### จัด บริบท ให้ยังใช้ได้

ผล tool มีกรอบบอกสิ่งที่เกิดขึ้นแล้วจำกัดขนาดก่อนเข้ารอบโมเดลถัดไป ผลยาวเก็บทั้งต้นกับท้ายเพื่อไม่ให้ error ท้ายข้อความหาย reasoning ของ provider อาจแสดงบน terminal แต่ไม่เก็บในประวัติ Subagent มี transcript ของตัวเองและคืนเฉพาะคำตอบสุดท้าย `/tokens` ประมาณ window ที่ใช้ ส่วน `/compact` สรุปและแทนข้อความเก่าเมื่อ history ยาว JSONL เดิมยังอยู่บน disk อ่าน [context controls](docs/GUIDEBOOK.md#context-controls--what-each-knob-changes) กับ [sessions](docs/GUIDEBOOK.md#sessions-tokens-and-the-meter)

### แต่ละส่วนอยู่ที่ไหน

| ส่วน | หน้าที่ | เริ่มอ่าน |
| --- | --- | --- |
| CLI/REPL | parse flag, slash command, stream ผลลัพธ์ และเชื่อมส่วนต่างๆ | [`src/harness/cli/repl.py`](src/harness/cli/repl.py) |
| Agent loop | เรียกโมเดล จัดการ tool คำขอ, interrupted/empty turn และคำตอบ | [`src/harness/core/loop.py`](src/harness/core/loop.py) |
| Provider adapters | แปลง message/tool กลางไป Ollama, Gemini OpenAI-compatible API หรือ Anthropic | [`src/harness/providers/`](src/harness/providers/README.md) |
| Tool registry | file, search, shell, web, todo, คำถามมนุษย์ และ MCP | [`src/harness/tools/`](src/harness/tools/README.md) |
| บริบท/roles | ประกอบ backbone, บทบาท, project memory, skill และ environment | [`src/harness/core/`](src/harness/core/README.md) |
| Permissions/sessions | gate แต่ละ call และบันทึก JSONL เพื่อ resume/compact | [`src/harness/core/`](src/harness/core/README.md) |

loop รับ model, tools, permission decision และผลลัพธ์ callback เป็น input จึงใช้โค้ดเดียวกันกับ `FakeModel` ใน offline test โดยไม่เรียก API

## ขยายระบบ

การปรับส่วนมากเริ่มจากไฟล์หรือ config: เพิ่ม บทบาทใน [`agents/`](agents/README.md), slash command ที่ใช้ซ้ำใน [`commands/`](commands/README.md), ขั้นตอนให้โมเดลใน [`skills/`](skills/README.md) หรือ MCP server กับ permission rule ใน [`harness.toml`](harness.toml) ส่วน Python tool และ provider ใหม่อยู่ใต้ `src/harness/` [extension recipes](docs/GUIDEBOOK.md#recipes) แสดงแต่ละทางพร้อมขั้นตรวจ

## สถานะโปรเจกต์และอ่านต่อ

แพ็กเกจ harness อยู่ที่ release 1 งานเรียนรู้ Stage 0–2, Stage 2C cognitive core และ MCP client ทำแล้ว [ROADMAP4](docs/ROADMAP4.md) ติดตามความสามารถและ agency ที่จะพัฒนาต่อ ส่วน [problem.md](docs/problem.md) เก็บการตัดสินใจที่เปิดอยู่กับข้อจำกัดของ live test ตัวเลข benchmark ในอดีตและคำอ้างตามวันที่อยู่ใน [roadmap](docs/ROADMAP.md) กับ [design notes](docs/notes/README.md) พร้อมเงื่อนไขการทดสอบ

| ถ้าต้องการ… | อ่าน |
| --- | --- |
| หาคำสั่ง setting หรือวิธีขยาย | [Guidebook](docs/GUIDEBOOK.md) |
| เข้าใจเหตุผลของฟีเจอร์ | [ดัชนี design notes](docs/notes/README.md) |
| ดูแผนปัจจุบันและงานค้าง | [ROADMAP4](docs/ROADMAP4.md) กับ [open problems](docs/problem.md) |
| รัน offline/live validation | [Tests](tests/README.md) กับ [acceptance](acceptance/README.md) |
| ดู artifact ระยะแรกที่แช่แข็ง | [`archive/mvp/`](archive/mvp/) |

## สัญญาอนุญาต

โค้ดและเอกสารต้นฉบับที่ Jakkarin Promsee เขียนอยู่ภายใต้ [MIT License](LICENSE) โค้ด asset ชุดข้อมูล และวัสดุของบุคคลที่สามยังอยู่ภายใต้เงื่อนไขเดิมของแต่ละรายการ
