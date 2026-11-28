# Era Odyssey

**เกม 2D idle combat ที่พาผู้เล่นสำรวจประวัติศาสตร์ธรณีของโลก** ทีมมัธยมของพวกเราสร้าง Era Odyssey เพื่อประกวดสื่อการเรียนรู้ ผู้เล่นเดินทางผ่านยุคต่างๆ ต่อสู้กับสิ่งมีชีวิต เก็บวัสดุ craft และอัปเกรดอุปกรณ์ พร้อมเรียนรู้ผ่านหนังสือในเกมกับคำถามจับเวลา

เกมรันได้ในวันนำเสนอต้นฉบับ โครงการนี้เป็น archive ของโค้ดต้นฉบับ และ asset บางส่วน **ไม่ใช่ Unity project ครบชุดที่เปิดตรงได้** โปรเจกต์เต็มใหญ่เกิน workflow Git ของทีมในเวลานั้น จึงเก็บบน Google Drive และลิงก์ไว้ใน `readme.txt` เดิม

[archive โปรเจกต์เต็มบน Google Drive](https://drive.google.com/drive/folders/16LznbdzYvz0Czip6VU_nDyZi0XOLzPTN?usp=sharing) | [repository ของเว็บคู่เกม](https://github.com/Jakkarin-Promsee/Era-Odyssey) | [หน้าดาวน์โหลดบนเว็บ](https://github.com/Jakkarin-Promsee/Era-Odyssey/blob/main/assets/Play.html)

## ระบบในเกม

| ระบบ | สิ่งที่ผู้เล่นพบ | จุดเริ่มอ่านโค้ด |
| --- | --- | --- |
| ยุคและ stage | เลือกด่าน Cambrian, Ordovician และ Silurian โดยฉากกับศัตรูเปลี่ยนตามยุค | [`GameController`](1.Combat/New%20Scripts/GamePlayScript/GameController.cs), [`IteeSpawner`](1.Combat/New%20Scripts/GamePlayScript/IteeSpawner.cs) |
| Idle combat | โจมตี ใช้ skill รับ damage ได้ experience และ item; ศัตรูมีสถานะธาตุ | [`PlayerMainController`](1.Combat/New%20Scripts/GamePlayScript/PlayerMainController.cs), [`EnemyMainSystem`](1.Combat/New%20Scripts/GamePlayScript/EnemyMainSystem.cs) |
| ศัตรูและ boss | ศัตรูทั่วไป mini-boss และ boss เกิดเป็นรอบตาม stage | [`IteeSpawner`](1.Combat/New%20Scripts/GamePlayScript/IteeSpawner.cs), [`EnemyMainSystem`](1.Combat/New%20Scripts/GamePlayScript/EnemyMainSystem.cs) |
| Inventory และ crafting | เก็บวัสดุสองชนิดเพื่อสร้างหรืออัปเกรดอาวุธกับเกราะ | [`InventoryAllItemSystem`](1.Inventory/Scripts/Inventory%20Script/InventoryAllItemSystem.cs), [`PopUPInformationForCraft`](1.Inventory/PopUPInformation/PopUPInformationForCraft.cs) |
| อุปกรณ์ | ใส่อาวุธสองและเกราะสี่ชิ้น ค่าสถานะมีผลต่อการต่อสู้ | [`EquipmentSystem`](1.Inventory/EquipmentSystem.cs), [`PlayerMainController`](1.Combat/New%20Scripts/GamePlayScript/PlayerMainController.cs) |
| Skill ธาตุ | Fire, Water, Frost และ Earth มี level, cooldown และ effect ต่างกัน | [`SkillAllSystem`](1.Combat/New%20Scripts/SkillAllSystem.cs), [`Skill/`](1.Combat/New%20Scripts/Skill), [`SlotSkill/`](1.Combat/New%20Scripts/SlotSkill) |
| เนื้อหาการเรียน | Book of Era สำหรับอ่าน และ mini-game true/false จับเวลา | [`SelectCH`](1.BookOfEra/SelectCH.cs), [`ReadBook`](1.BookOfEra/ReadBook.cs), [`MiniGame`](1.BookOfEra/MiniGame.cs) |
| การบันทึก | บันทึก progress, item, equipment และ skill เป็น JSON ใน `Application.persistentDataPath` | [`DataPersistanceManager`](1.SaveData/DataPersistanceManager.cs), [`GameData`](1.SaveData/Data/GameData.cs) |

เนื้อหาการศึกษาเป็นส่วนหนึ่งของ game flow Book of Era มีข้อมูลยุคธรณี ส่วน asset `Question` กำหนดคำถามไทยและอังกฤษ เว็บคู่เกมเพิ่มเรื่องราว สิ่งมีชีวิต gallery และทีม

## วงจรการเล่น

```mermaid
flowchart LR
    A[เลือกยุคและด่าน] --> B[สู้ศัตรูและ boss]
    B --> C[ได้ experience และวัสดุ]
    C --> D[Inventory]
    D --> E[Craft และอัปเกรด]
    E --> F[ใส่อุปกรณ์และพัฒนา skill]
    F --> B
    A --> G[Book of Era]
    G --> H[อ่านและตอบคำถาม]
```

`GameController` ดูแล level, experience, stage ที่ปลดล็อก และยุคปัจจุบัน `IteeSpawner` ดูแลรอบศัตรูกับ boss `EnemyMainSystem` ดูแลพลัง การโจมตี สถานะธาตุ reward และ drop ส่วน `PlayerMainController` ดูแลค่าสถานะ damage, skill และผลจากอุปกรณ์

item definition อยู่ใน ScriptableObject `InventoryMaterialData` และ `InventoryWeaponData` ช่อง inventory เก็บจำนวนกับสถานะที่ค้นพบหรือใช้ crafting อ่าน material ID สองตัวจากนิยามอุปกรณ์ ตรวจจำนวน ตัดวัสดุ แล้วเพิ่มจำนวนอุปกรณ์ ช่องใส่ของหกช่องคืออาวุธหลัก อาวุธรอง หมวก เกราะตัว กางเกง และรองเท้า

## คู่มือสถาปัตยกรรม

```text
1.BookOfEra/   เนื้อหา คำถาม quiz logic และ UI
1.Combat/      ผู้เล่น ศัตรู ด่าน การเกิด skill prefab และ enemy data
1.Inventory/   item, inventory, crafting, equipment และ UI
1.SaveData/    save model, การรวบรวม state และ JSON persistence
readme.txt     ลิงก์เดิมไปยัง archive บน Google Drive
```

โค้ดพึ่ง `MonoBehaviour` และ reference ที่ใส่ผ่าน Unity Inspector มาก ไฟล์โค้ดต้นฉบับ อย่างเดียวจึงบอกค่า Inspector ลำดับ scene และการเชื่อม prefab ได้ไม่ครบ ผู้ที่กู้โปรเจกต์ควรตรวจ binding ใน archive เต็มคู่กับ script

### เส้นทางข้อมูลหลัก

1. **เริ่มเกมและโหลด:** `DataPersistanceManager` สร้าง `FileDataHandler`, หา component ที่ implement `IDataPersistance`, โหลด `GameData` จาก JSON หรือสร้างค่าเริ่มต้น แล้วกระจาย สถานะ
2. **เดินด่าน:** `GameController` เลือก stage ที่ปลดล็อกและเรียก `IteeSpawner.ChangeStage()` ซึ่งเลือก prefab ศัตรูตามยุคกับด่าน
3. **ต่อสู้และ drop:** `PlayerMainController` กับ skill ทำ damage ต่อ `EnemyMainSystem`; ศัตรูที่แพ้ให้ experience และอาจปล่อย pickup วัสดุ
4. **craft และใส่อุปกรณ์:** `InventoryAllItemSystem.CraftWeapon()` อ่านสูตรจาก `InventoryWeaponData`; `EquipmentSystem` เปลี่ยนช่องที่ใส่ และ `PlayerMainController` นำค่านั้นไปคิดการต่อสู้
5. **บันทึก:** `DataPersistanceManager.OnApplicationQuit()` รวบรวม สถานะ แล้วเขียน JSON ใน `Application.persistentDataPath`

### จุดเริ่มเมื่อต้องแก้ระบบ

| เป้าหมาย | เริ่มจาก | ตรวจต่อ |
| --- | --- | --- |
| เพิ่มศัตรูหรือเปลี่ยนการเกิด | `1.Combat/New Scripts/GamePlayScript/IteeSpawner.cs` | prefab, `EnemyMainSystem`, `EnemyScriptable/` |
| ปรับ damage หรือสถานะ | `PlayerMainController.cs`, `EnemyMainSystem.cs` | `Skill/`, `PrefabsObjectsScript/` |
| เพิ่มสูตรหรือวัสดุ | `InventoryWeaponData.cs`, `InventoryAllItemSystem.cs` | item asset, slot, crafting UI |
| เปลี่ยนอุปกรณ์ | `EquipmentSystem.cs` | `PopUPInformationForWeapon.cs`, การคำนวณใน `PlayerMainController.cs` |
| เพิ่มเนื้อหาเรียนรู้ | `SelectCH.cs`, `MiniGame.cs`, `Question.cs` | `1.BookOfEra/Ref/` และ question asset |
| เปลี่ยน save format | `GameData.cs`, `DataPersistanceManager.cs` | `1.SaveData/Data/` และทุก `IDataPersistance` |

## เว็บคู่เกม

[repository ของ Era-Odyssey website](https://github.com/Jakkarin-Promsee/Era-Odyssey) แยกจาก Unity archive นี้ มีหน้า Home, Monster, Information, Play, Animation, Gallery และ About หน้า Home แนะนำ Demain H. Cover, เกาะวิจัย Saxabra และอุปกรณ์ Si-2505 ที่พาเขาย้อนเวลา หน้า Play ชี้ไปไฟล์เกมและ APK บน Google Drive เว็บทำหน้าที่เล่าและนำเสนอเกม **ไม่ได้เป็นส่วนของ Unity runtime**

## เข้าถึงโปรเจกต์เต็ม

- **อ่านโค้ดต้นฉบับ:** ดึงโครงการนี้เพื่อดู C#, prefab และ asset ที่รวมไว้
- **เล่นหรือเปิดโปรเจกต์เต็ม:** ใช้ [Google Drive archive จาก `readme.txt`](https://drive.google.com/drive/folders/16LznbdzYvz0Czip6VU_nDyZi0XOLzPTN?usp=sharing) หรือ [หน้าดาวน์โหลดบนเว็บ](https://github.com/Jakkarin-Promsee/Era-Odyssey/blob/main/assets/Play.html)
- **แก้ใน Unity:** รับโปรเจกต์เต็มก่อน ตรวจ `ProjectSettings/ProjectVersion.txt` เพื่อดู Unity Editor รุ่นเดิม แล้วเปิดผ่าน Unity Hub โครงการนี้ไม่มี `Packages/manifest.json` กับ `ProjectSettings/` จึงยืนยัน Editor version หรือ build ด้วยตัวเองไม่ได้

เนื้อหาใน Drive และสถานะ build ปัจจุบันยังไม่ได้ตรวจในรอบจัดทำเอกสารนี้ คำอธิบายระบบด้านบนอิงโค้ดต้นฉบับในโครงการนี้กับเว็บที่แยกเก็บไว้

## งานซ่อมที่เห็นจาก archive

build ที่นำเสนอเดิมทำงานได้ รายการด้านล่างเป็นประเด็นด้านการดูแลโค้ดที่เห็นจากโค้ดต้นฉบับ ไม่ได้หมายความว่าวันนำเสนอเกมล้มเหลว

| ระดับ | สิ่งที่พบ | ผลและทางแก้ |
| --- | --- | --- |
| สูง | [`GameController.SilurianStage1–10`](1.Combat/New%20Scripts/GamePlayScript/GameController.cs) เช็ก `UnlockLevel >= 21–30` แต่ `AutoChangeStage()` ระบุ Silurian เป็น `31–40` | ด่านอาจผ่าน gate ก่อนปลดล็อกจริง ควรรวม stage ID และทดสอบขอบเขตแต่ละยุค |
| สูง | [`CraftWeapon`](1.Inventory/Scripts/Inventory%20Script/InventoryAllItemSystem.cs) ยอมรับวัสดุเมื่อ `(amount >= required amount) || (multiplier > required multiplier)` | amount กับ multiplier แทนค่า base-1,000 ร่วมกัน การแยกเทียบอาจยอมรับยอดที่ไม่พอ ควร normalize ก่อนใช้ |
| สูง | [`InventorySlotWeapon`](1.Inventory/Scripts/Inventory%20Script/InventorySlotWeapon.cs) กับ `InventoryAllItemSystem` ทำ number conversion ซ้ำ และ `while (number * mp < 0)` ไม่ normalize เศษส่วนบวก อาจไม่จบเมื่อเป็นลบ | รวม representation และทดสอบ 0, เศษส่วน, 1, 1,000, ค่าสูงและค่าลบ |
| สูง | `InventoryWeaponData` และ `InventoryMaterialData` ScriptableObject เก็บทั้งนิยาม item กับสถานะผู้เล่น เช่น `NumberAmount`, `EverHave`, `IsUse` | แยก template ที่คงที่จากสถานะ ขณะเล่นและ save |
| กลาง | [`DataPersistanceManager`](1.SaveData/DataPersistanceManager.cs) หา component ด้วย `FindObjectsOfType<MonoBehaviour>()` และ reset save เมื่อความยาว array ไม่ตรงจำนวน item หรือ skill ปัจจุบัน | การเพิ่มเนื้อหาอาจลบ progress ควร version schema และ migration |
| กลาง | [`FileDataHandler`](1.SaveData/FileDataHandler.cs) เขียนทับ JSON ตรง และ manager save ตอนออกเกม | การเขียนที่ขาดกลางทางอาจทำไฟล์เสีย ควรเขียน temp แล้วแทนแบบ atomic เมื่อทำได้ พร้อม backup |
| กลาง | [`MiniGame.RandomQuestion`](1.BookOfEra/MiniGame.cs) สุ่มเริ่มที่ index `1` จึงไม่เลือก `0`; เงื่อนไข `<= 2` กับ `< 2` ไม่ตรงกัน | shuffle pool ให้ชัดและกำหนดจำนวนซ้ำที่ต้องการ |
| กลาง | [`ReadBook.UpdateCH`](1.BookOfEra/ReadBook.cs) ใช้ชื่อบทอังกฤษกับ `txtFile` array เดียวทั้งสองภาษา | เปลี่ยนภาษาอาจไม่เปลี่ยนเนื้อหา ควรมี text asset แยกและตรวจ UI |
| กลาง | `GameController` กับ `IteeSpawner` ผูก stage, background, ศัตรูและ UI ด้วย string/ID ซ้ำ; `Update()` ยังเรียก `Physics2D.OverlapCircleAll(..., 999f, ...)` ทุก frame | ย้าย config ไปข้อมูล และอัปเดต UI เมื่อสถานะ เปลี่ยน |
| กลาง | [`IteeSpawner`](1.Combat/New%20Scripts/GamePlayScript/IteeSpawner.cs) import `UnityEditor` ใน runtime script | player build อาจ compile ไม่ผ่าน ควรเอา import ที่ไม่ใช้หรือแยก Editor โค้ด |
| ต่ำ | ชื่อสะกดไม่สม่ำเสมอ (`IteeSpawner`, `DataPersistance`, `Carbrian`, `Silder`), `EquipmentUsingSystem` ถูก comment และมี magic number/debug log มาก | refactor ทีละระบบ พร้อม regression check |

ลำดับกู้โปรเจกต์ที่เหมาะคือเปิด archive เต็มด้วย Unity รุ่นเดิม บันทึกวิธี build ตรวจ stage/save/crafting แก้การคำนวณจำนวนกับสูตร แยก item definition ออกจากสถานะผู้เล่น แล้วค่อยลดการผูกกันของ stage, spawning และ UI

## หมายเหตุเรื่อง archive

ชื่อ โครงการ `Unity-EraOdesey` กับ class หลายตัวสะกดต่างจากชื่อเกม **Era Odyssey** README นี้คงชื่อไฟล์และ class ตาม โค้ดต้นฉบับ เพื่อให้ลิงก์ตรง archive เก็บงานทีมของนักเรียนในสภาพที่สร้างจริง ทั้งการตัดสินใจทางวิศวกรรมที่ทำให้วันนำเสนอสำเร็จและงานดูแลที่รุ่นถัดไปควรทำ

## สัญญาอนุญาต

โค้ดและเอกสารต้นฉบับที่ Jakkarin Promsee เขียนอยู่ภายใต้ [MIT License](LICENSE) โค้ด asset ชุดข้อมูล และวัสดุของบุคคลที่สามยังอยู่ภายใต้เงื่อนไขเดิมของแต่ละรายการ
