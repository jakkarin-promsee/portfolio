# วิธีรัน

ใช้ Gradle wrapper ที่อยู่ในโครงการ สำหรับเปิดแอป สร้าง build รันทดสอบ และล้างไฟล์ที่สร้าง:

```bash
./gradlew.bat run
./gradlew build
./gradlew test
./gradlew clean
```

## โครงสร้างโปรเจกต์

```text
src/
└── main/
    ├── java/
    │   └── org/the/maze/runner/
    │       ├── App.java    # JavaFX entry point
    │       ├── controller/
    │       │   ├── GridController.java
    │       │   ├── InputController.java
    │       │   └── MainController.java
    │       ├── algorithm/
    │       │   ├── BFS.java
    │       │   ├── Dijkstra.java
    │       │   ├── AStar.java
    │       │   └── GA/
    │       │       ├── GeneticAlgorithm.java
    │       │       └── Chromosome.java
    │       ├── model/
    │       │   ├── Grid.java
    │       │   ├── Node.java
    │       │   └── PathResult.java
    │       ├── io/
    │       │   ├── MapLoader.java
    │       │   └── SaveManager.java
    │       └── utils/
    │           ├── TimerUtil.java
    │           └── RandomUtil.java
    └── resources/
        └── org/the/maze/runner/
            ├── maze_example/
            ├── grid-view.fxml
            ├── input-view.fxml
            └── main-view.fxml
```

## สัญญาอนุญาต

โค้ดและเอกสารต้นฉบับที่ Jakkarin Promsee เขียนอยู่ภายใต้ [MIT License](LICENSE) โค้ด asset ชุดข้อมูล และวัสดุของบุคคลที่สามยังอยู่ภายใต้เงื่อนไขเดิมของแต่ละรายการ
