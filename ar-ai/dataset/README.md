# 📸 Hướng dẫn thu thập ảnh để train

## Quy trình thu thập dữ liệu:

### 1️⃣ Chụp ảnh từ Data Collector
- Truy cập: http://localhost:3000/data-collector.html
- Chọn label: `box1` hoặc `box2`
- Chụp nhiều góc độ khác nhau (tối thiểu 20-30 ảnh mỗi loại)
- Nhấn "Upload" để lưu ảnh

**Ảnh sẽ được lưu vào:** `my-app/uploads/`
- Format tên: `timestamp_label.png`
- Ví dụ: `1731056789_box1.png`

### 2️⃣ Tổ chức dataset
Sau khi chụp đủ ảnh, bạn cần organize chúng vào cấu trúc training:

**Cách 1: Dùng web interface (Khuyến nghị)**
- Truy cập: http://localhost:3000/training-pipeline.html
- Nhấn nút "📂 Organize Dataset"
- Script sẽ tự động di chuyển ảnh từ `uploads/` vào `dataset/train/`

**Cách 2: Chạy script PowerShell**
```powershell
cd D:\WIN\2025\HackAthon\my-app
.\ar-ai\scripts\organize-dataset.ps1
```

### 3️⃣ Cấu trúc thư mục sau khi organize:

```
my-app/
├── uploads/                    ← Ảnh tạm từ data-collector
│
└── ar-ai/
    └── dataset/
        ├── train/              ← Dữ liệu training (80%)
        │   ├── box1/           ← Ảnh hộp sữa 1
        │   │   ├── 001.png
        │   │   ├── 002.png
        │   │   └── ...
        │   └── box2/           ← Ảnh hộp sữa 2
        │       ├── 001.png
        │       ├── 002.png
        │       └── ...
        │
        └── val/                ← Dữ liệu validation (20%)
            ├── box1/
            └── box2/
```

## 💡 Lưu ý khi chụp ảnh:

✅ **NÊN:**
- Chụp nhiều góc độ (trên, dưới, trái, phải, xiên)
- Chụp ở nhiều điều kiện ánh sáng khác nhau
- Chụp với khoảng cách gần và xa
- Chụp với background khác nhau
- Tối thiểu 20-30 ảnh mỗi class

❌ **KHÔNG NÊN:**
- Ảnh bị mờ, mất nét
- Ảnh quá tối hoặc quá sáng
- Object quá nhỏ trong frame
- Ảnh trùng lặp hoàn toàn

## 🎯 Số lượng ảnh khuyến nghị:

- **Minimum:** 20 ảnh/class (40 ảnh tổng)
- **Good:** 50 ảnh/class (100 ảnh tổng)
- **Better:** 100+ ảnh/class (200+ ảnh tổng)

## 🚀 Bước tiếp theo:

Sau khi có đủ ảnh và đã organize:
1. Training: http://localhost:3000/training-pipeline.html → "🧠 Start Training"
2. Convert sang TF.js: "🔄 Convert Model"
3. Test AR Demo: http://localhost:3000/ar-demo.html
