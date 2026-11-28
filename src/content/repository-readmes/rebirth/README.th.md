# Rebirth

**เกม action pixel art 2D ว่าด้วยการหนีจากคุก ต่อสู้กับกองกำลัง Spirit King และเลือกปลายทางของเรื่อง** ผู้เล่นเคลื่อนที่ dash เล็งเอง สลับอาวุธ เคลียร์ wave และเอาตัวรอดจาก boss หลาย phase

<div align="center">

[**▶ เล่น Rebirth ใน browser**](https://nightst.itch.io/rebirth)

<a href="https://youtu.be/ZhlghJ0V2-c"><img src="https://i.ytimg.com/vi/ZhlghJ0V2-c/hqdefault.jpg" alt="วิดีโอ gameplay ของ Rebirth" width="800"></a>

**▶ [ชม gameplay เต็มบน YouTube](https://youtu.be/ZhlghJ0V2-c)**

</div>

## ภาพรวมระบบ

- **การต่อสู้:** อาวุธที่ใส่ได้เจ็ดแบบ เล็งด้วยเมาส์ recoil, knockback, projectile collision และดาบสะท้อนกระสุนด้วย shield
- **การเคลื่อนของศัตรู:** ลาดตระเวน ไล่ วนรอบ ขยับตำแหน่งแบบคาดเดายาก และหลบด้านข้าง ศัตรูแต่ละแบบปรับ controller เดียวกันผ่าน `ScriptableObject`
- **progression:** ประตูห้องปิดเมื่อเข้า wave เกิดบน floor tile ที่ว่าง และเปิดเมื่อเคลียร์ห้อง ห้องสมบัติเพิ่มทางเลือกอาวุธ
- **boss:** Spirit King มี navigation และ attack system แยก ใช้พื้นที่เตือนก่อนโจมตี และเปลี่ยนชุดท่าตาม HP สาม phase
- **เรื่องราว:** การพบ Mystery Man บันทึกตัวเลือกที่ใช้กับฉากจบ

## วิธีเล่นและปุ่ม

เล่น [HTML5 build บน itch.io](https://nightst.itch.io/rebirth) ปุ่มด้านล่างอิงโค้ด player และ prefab ใน snapshot นี้:

| Input | การกระทำ |
| --- | --- |
| `W` `A` `S` `D` | เคลื่อนที่ |
| เมาส์ | เล็งอาวุธ |
| กดเมาส์ซ้ายค้าง | ยิงหรือฟัน |
| `Space` หรือเมาส์ขวา | Dash |
| `1` `2` `3` หรือ `R` | เลือกช่อง inventory หรือวนอาวุธ |
| `E` | เก็บอาวุธใกล้ตัว |
| `G` | ทิ้งอาวุธที่ถือ |
| `F` | สะท้อน projectile เมื่อถือดาบและมี shield; เลื่อนบทสนทนา Mystery Man เมื่อเปิดอยู่ |

inventory มีสามช่อง เก็บชิ้นที่สี่แล้วจะทิ้งชิ้นที่กำลังถือ HUD แสดง HP กับ shield; meter ที่สามเป็น dash availability (`PlayerController` เรียกว่า `mana`) หน้า itch.io อาจบอกปุ่มต่างจาก checkout นี้เล็กน้อย หากต่างให้ยึดพฤติกรรมของ build ที่เล่นจริง

## อาวุธ

อาวุธผู้เล่นเจ็ดแบบลงทะเบียนใน [`ItemManager`](Assets/Scripts/Manager/ItemManager.cs) pickup มี [`ItemSO`](Assets/Scripts/Items/ItemSO.cs) ส่วนพฤติกรรมและค่าต่อสู้มาจาก weapon prefab กับ `RangeWeaponConfig` หรือ `MeleeWeaponConfig` ตัวเลขนี้คือ **config asset ในโครงการ** ไม่ใช่คำรับรองว่า deployed build แยกจะตรงทุกค่า

| อาวุธ | บทบาท | Base damage | จังหวะยิง |
| --- | --- | ---: | ---: |
| [Sword](Assets/Images/TestWeaponImage/Sword.png) | ฟันระยะใกล้; `F` ใช้ shield สะท้อน projectile | 10 | swing delay 0.3 s |
| [Pistol](Assets/Images/TestWeaponImage/Pistol.png) | ยิงทีละนัด | 40 | 0.4 s |
| [AK](Assets/Images/TestWeaponImage/AK.png) | ยิงเร็ว | 25 | 0.2 s |
| [Shotgun](Assets/Images/TestWeaponImage/Shotgun.png) | กระสุนกระจายและกระสุนจาก gun base | 20 ต่อ projectile | 0.7 s |
| [Bow](Assets/Images/TestWeaponImage/Bow.png) | ลูกธนูเร็ว | 40 | 0.5 s |
| [Magic Orb](Assets/Images/TestWeaponImage/MagicOrb.png) | projectile เจาะผ่าน (`isMoveThroughObject`) | 25 | 0.5 s |
| [Rocket Launcher](Assets/Images/TestWeaponImage/RocketLuancher.png) | impact และ burn effect | 30 ตอนชน | 1.0 s |

`Gun` สร้าง bullet ตาม config คุมจังหวะยิงกับ recoil และติด owner tag `Bullet` ดูแลการเดินทาง การชน damage, knockback, effect และอายุ `Shotgun`/`ShotgunBullet` เพิ่มการกระจาย rocket เพิ่ม burn coroutine ส่วน `Melee` คุม collider ตอนฟันกับการสะท้อน อาวุธศัตรูมี config แยกใน [`EnemyRangeWeaponConfig`](Assets/ScriptableObjects/EnemyRangeWeaponConfig) และ [`EnemyMeleeWeaponConfig`](Assets/ScriptableObjects/EnemyMeleeWeaponConfig)

## ศัตรู

prefab ศัตรูทั่วไปห้าแบบใช้ [`EnemyActionController`](Assets/Scripts/Enemy/EnemyActionController.cs), [`EnemyController`](Assets/Scripts/Enemy/EnemyController.cs) และ [`EnemyWeaponAim`](Assets/Scripts/Enemy/EnemyWeaponAim.cs) ร่วมกัน โดย [`EnemyStatusConfig`](Assets/Scripts/Scriptable/EnemyStatusConfig.cs) กำหนดอาวุธ ระยะ ความเร็ว เวลา และ cooldown

| Prefab | รูปแบบ | ระยะเห็น | ระยะโจมตี/ไล่ | cooldown พื้นฐาน |
| --- | --- | ---: | ---: | ---: |
| [Sword Enemy](Assets/Prefabs/Enemy/Sword%20Enemy.prefab) | ไล่เพื่อโจมตีระยะใกล้ | 16 | 5 / 5 | 3 s |
| [Pistol Enemy](Assets/Prefabs/Enemy/Pistol%20Enemy.prefab) | ยิงระยะกลาง | 14 | 10 / 10 | 3 s |
| [Shortgun Enemy](Assets/Prefabs/Enemy/Shortgun%20Enemy.prefab) | ยิงกระจายระยะใกล้ | 16 | 8 / 8 | 5 s |
| [AK Enemy](Assets/Prefabs/Enemy/AK%20Enemy.prefab) | ยิงต่อเนื่อง | 16 | 12 / 12 | 2 s |
| [Bow Enemy](Assets/Prefabs/Enemy/Bow%20Enemy.prefab) | ยิงไกลขึ้น | 18 | 14 / 14 | 5 s |

นี่เป็นค่า serialized asset timing จริงแปรตาม multiplier สุ่มของ controller `EnemyController` ดูแล HP, hit flash, burn และภาพ close-guard variant แบบสุ่ม

### ศัตรูทั่วไปเคลื่อนอย่างไร

controller เลือก สถานะใน `Update` เขียน velocity ให้ `Rigidbody2D` แล้วใช้ friction **ไม่ได้ใช้ `NavMeshAgent`**; boss ใช้

```text
Idle / Patrol
    └─ เห็นผู้เล่นหรือถูกโจมตี → Chase
Chase
    ├─ อยู่นอก chaseRange → มุ่งตรงหาผู้เล่น
    ├─ อยู่ใน chaseRange → Circle หรือ Random reposition
    ├─ อยู่ใน dodgeRange หรือ HP < 20 → Dodge
    └─ อยู่ใน attackRange และ cooldown พร้อม → โจมตี แล้ว Chase
Circle / Random ─ ครบเวลา ถึงจุด หรือชนค้าง → Chase
Dodge ─ ครบช่วงหลบ → Chase
```

1. **Patrol:** เลือกหนึ่งในสี่ทิศใกล้จุดเกิด เดินไป กลับ แล้วรอ cooldown แบบสุ่ม; `eyeRange` หรือการถูกตีปลุกศัตรู
2. **Pursuit:** เมื่ออยู่นอก `chaseRange` velocity ชี้ตรงไปผู้เล่น; เมื่ออยู่ในระยะใช้ movement รูปแบบ
3. **Circle:** เลือกรัศมีและทิศหมุน เดินรอบตำแหน่งผู้เล่นที่จับไว้ตอนเริ่ม แล้วกลับทิศอีกช่วงเวลา จุดศูนย์กลางไม่ได้ขยับตามผู้เล่นตลอด
4. **Random reposition:** เลือก offset สั้น เดินไปและมักถอยกลับบางส่วน การเข้ามาใน 5 unit อาจจบ รูปแบบก่อน
5. **Dodge:** เมื่อใกล้และหมด cooldown หรือ HP ต่ำกว่า 20 ให้หลบที่มุมสุ่ม `±dodgeAngle` จากทิศที่หันหาผู้เล่น ค่าเริ่มต้น 90° เป็นก้าวหลบข้าง
6. **โจมตีและฟื้น:** โจมตีใน `attackRange` เมื่อ cooldown พร้อม ค่าเวลาแปรตามศัตรู การถูกตีล็อกการเปลี่ยน velocity ชั่วคราว; มีการเช็กตำแหน่งเป็นระยะเพื่อออกจากรูปแบบ หากติดกำแพง

config แยก `eyeRange`, `attackRange`, `chaseRange` และความเร็ว/เวลาแต่ละ รูปแบบ ลำดับจูนที่ตั้งใจคือ `eyeRange > attackRange > chaseRange` และ `chaseRange > circleRadius` แต่ asset ปัจจุบันตั้ง attack/chase เท่ากัน [`EnemyWeaponAim`](Assets/Scripts/Enemy/EnemyWeaponAim.cs) หมุนอาวุธไปหาผู้เล่นทุก 0.2 วินาที การเคลื่อนแบบ velocity ยังถูกกำแพงขวางได้; wall check ออกจากสถานะที่ค้าง ไม่ได้หา path อ้อม

### Spirit King

[prefab Spirit King](Assets/Prefabs/Boss/Spirit%20King.prefab) ใช้ [`Spirit King.cs`](Assets/Scripts/Boss/Spirit%20King.cs), Unity `NavMeshAgent` ที่ตั้งสำหรับ 2D และสถานะ machine โจมตีแยก helper ไล่หาผู้เล่นและหยุดในระยะที่ขอ มีการเตือนก่อนตีปกติและ skill หกแบบ:

| ท่า | พฤติกรรม |
| --- | --- |
| ปกติ | เตือนพื้นที่ก่อนโจมตีระยะใกล้ |
| Skill 1 | เตือนทิศ dash และสร้างพื้นที่ impact |
| Skill 2 | เตือนทิศแล้วปล่อย laser line |
| Skill 3 | dash และฟัน/โจมตีพื้นที่ใหญ่ขึ้น |
| Skill 4 | ทำเครื่องหมายพื้นแล้วปล่อย meteor |
| Skill 5 | เตือนทั้ง arena แล้วกวาด laser |
| Skill 6 | เลือกพื้นว่างแล้วเรียกศัตรูทั่วไป |

array `phase1`, `phase2`, `phase3` ใน component กำหนดลำดับท่า โค้ด เปลี่ยน phase 2 เมื่อ HP ต่ำกว่า **80%** และ phase 3 ต่ำกว่า **40%** coroutine จัดการการเตือน animation, ช่วง damage, cooldown และ camera shake [`AreaAttack`](Assets/Scripts/Boss/AreaAttack.cs) ตามผู้เล่นในพื้นที่เตือน ส่วน [`BossAreaAttack`](Assets/Scripts/Boss/BossAreaAttack.cs) ทำ damage ซ้ำในพื้นที่ active

## คู่มือสถาปัตยกรรม

### Runtime flow

```mermaid
flowchart LR
    Input[Player input] --> Movement[PlayerMovement]
    Input --> Inventory[ItemManager]
    Inventory --> Item[ItemSO + weapon prefab]
    Item --> GunMelee[Gun / Melee]
    GunMelee --> Bullet[Bullet / collision]
    Bullet --> Health[PlayerController / EnemyController / SpiritKing]
    Room[ActiveDoorArea] --> Map[MapManager / MapBossManager]
    Map --> Enemy[EnemyActionController]
    Map --> Boss[SpiritKing]
    Config[EnemyStatusConfig] --> Enemy
    Enemy --> GunMelee
    Boss --> Health
    Health --> HUD[HUD / BossHpBar]
```

| ส่วน | ไฟล์หลัก | หน้าที่ |
| --- | --- | --- |
| Player | [`PlayerMovement`](Assets/Scripts/Manager/MovementManager.cs), [`PlayerController`](Assets/Scripts/Player/PlayerController.cs), [`HUD_Controller`](Assets/Scripts/Player/HUD_Controller.cs) | เดิน/dash, damage, shield regeneration และ UI ผ่าน `OnStatsChanged` |
| Inventory | [`ItemManager`](Assets/Scripts/Manager/ItemManager.cs), [`ItemSO`](Assets/Scripts/Items/ItemSO.cs), [`ItemPickable`](Assets/Scripts/Items/ItemPickable.cs) | สามช่อง, เก็บ/ทิ้ง/ใส่อาวุธ และ metadata |
| Combat | [`Weapon`](Assets/Scripts/Weapon), [`Bullet`](Assets/Scripts/Bullet), [`Explosion`](Assets/Scripts/Explosion) | weapon, projectile, hit effect และ burn/fire area |
| ศัตรูทั่วไป | [`Enemy`](Assets/Scripts/Enemy), [`EnemyStatusConfig`](Assets/Scripts/Scriptable/EnemyStatusConfig.cs) | สถานะ movement, aim, HP และ config |
| ห้อง | [`MapManager`](Assets/Scripts/Manager/MapManager.cs), [`ActiveDoorArea`](Assets/Scripts/Map/ActiveDoorArea.cs), [`TreasureRoom`](Assets/Scripts/Map/TreasureRoom.cs) | ประตู การเกิด wave บน tilemap และรางวัล |
| Boss | [`Boss`](Assets/Scripts/Boss), [`MapBossManager`](Assets/Scripts/Manager/MapBossManager.cs) | navigation, phase/skill, arena, HP และตอนจบ |
| เรื่องราว | [`MysteryMan`](Assets/Scripts/Dialog/MysteryMan.cs) | ตัวเลือกบทสนทนาที่เก็บใน `PlayerController.ending` |

### วงจรห้องและการต่อสู้

1. [`ActiveDoorArea`](Assets/Scripts/Map/ActiveDoorArea.cs) ตรวจการเข้าห้อง ปิดประตู แล้วเปิดศัตรูหรือ boss
2. `MapManager` นับศัตรูที่วางไว้และที่เกิดจาก wave เมื่อจำนวนลดถึงเกณฑ์ เลือก floor cell แบบสุ่มจาก `groundTilemap` โดยกัน `obstructionTilemap` แล้วสร้าง wave ถัดไป เมื่อครบทุก wave และศัตรูหมดจึงเปิดประตู
3. `TreasureRoom` ดูสถานะเคลียร์แล้วสร้างอาวุธรางวัลเมื่อผู้เล่นเข้าใกล้ `ItemManager` แปลง `ItemSO.itemName` ของ pickup เป็น prefab ที่ใส่ได้
4. อาวุธสร้าง projectile หรือเปิด melee collider การชนส่ง damage/knockback ไป `EnemyController`, `PlayerController` หรือ `SpiritKing` HUD ฟัง event เปลี่ยน stat ส่วน boss bar ฟัง HP
5. ห้อง boss ให้ `MapBossManager` เปิด boss กับ HP bar เมื่อ boss ถูกทำลาย แสดง ending panel ตาม `PlayerController.ending` จากตัวเลือก Mystery Man

### เพิ่มเนื้อหา

**อาวุธยิงใหม่:** สร้าง `RangeWeaponConfig` พร้อม bullet prefab, damage, fire interval, speed, recoil และ explosion ที่เลือกใช้ สร้าง weapon prefab พร้อม `Gun`, `gunPoint`, animator และ `ItemPickable` ที่อ้าง `ItemSO` ใหม่ แล้วลงทะเบียนชื่อกับ prefab ใน `ItemManager` และ UI/inventory การเพิ่ม `ItemSO` อย่างเดียวไม่พอเพราะ dictionary ยัง hardcode

**ศัตรูทั่วไปใหม่:** สร้าง `EnemyStatusConfig` ที่ชี้ weapon prefab กับ melee/ranged config ทำ enemy prefab ที่มี `EnemyController`, `EnemyActionController`, `Rigidbody2D`, animator, sprite และ weapon pivot เพิ่มลง `MapManager.enemyPrefab` ของห้องที่จะเกิด แล้วจูนระยะเห็น โจมตี ไล่ ก่อนปรับ orbit/random/dodge/cooldown

**ห้องหรือท่า boss ใหม่:** ห้องต้องมี ground/obstruction tilemap, prefab ศัตรู จำนวน wave reference ศัตรูที่วาง ประตู และ `ActiveDoorArea` ท่า boss อยู่ใน coroutine ของ `Spirit King.cs`; เพิ่ม enum/coroutine, prefab เตือนและ damage แล้วใส่ใน phase array

### ผังโครงการและการตั้งค่า

```text
Assets/
  Scripts/             player, weapon, bullet, enemy AI, boss, room, item
  ScriptableObjects/   config ของ weapon, enemy และ item
  Prefabs/             player, ศัตรูห้าแบบ, boss, weapon, projectile
  Scenes/              scene หลักกับ scene ทดสอบ/backup
  Animations/          ตัวละคร อาวุธ projectile และสิ่งแวดล้อม
  Images/              UI กับภาพอาวุธ
Packages/              Unity package manifest
ProjectSettings/       config โปรเจกต์และ build
submodule/             NavMeshPlus checkout
```

เปิดด้วย **Unity 2022.3.51f1** ตาม [`ProjectVersion.txt`](ProjectSettings/ProjectVersion.txt) ฉากที่เปิดใช้ในการสร้างเกมคือ [`Assets/Scenes/TileMap1.unity`](Assets/Scenes/TileMap1.unity) โปรเจกต์ใช้ **Universal Render Pipeline 14.0.11**, **Input System 1.11.2**, Unity 2D/tilemap และ `NavMeshPlus` หากดึงโค้ดผ่าน Git ให้รัน `git submodule update --init --recursive` ก่อนเปิด Unity ไฟล์ `.gitmodules` อ้างทั้ง `submodule/NavMeshPlus` และ `Assets/Submodule/NavMeshPlus`; ตรวจสถานะหากตัวแก้ไขแจ้งว่าสคริปต์นำทางหาย การตั้งค่าฉาก ชิ้นส่วนสำเร็จรูป และโหมดเล่นในตัวแก้ไข **ยังไม่ได้ตรวจในรุ่นนี้** ฉบับเล่นบนเบราว์เซอร์เป็นทางลองเล่นที่เร็วที่สุด

## ผู้ร่วมสร้างและสัญญาอนุญาต

สร้างโดย **nightst และผู้ร่วมงาน** โปรเจกต์มี asset ของบุคคลที่สาม เช่น `KrishnaPalacio`, `Warped Shooting Fx` และ `NavMeshPlus` ต้องดู license ต้นทางก่อนนำไปใช้ใหม่ โค้ดต้นฉบับของโครงการ มี [MIT license](LICENSE) โค้ดและเอกสารต้นฉบับที่ Jakkarin Promsee เขียนอยู่ภายใต้ MIT ส่วนโค้ด asset ข้อมูล และวัสดุของบุคคลที่สามอยู่ภายใต้เงื่อนไขเดิม
