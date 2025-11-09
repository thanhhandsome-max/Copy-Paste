# 🗄️ API Documentation - AR Placement System

## Database Schema

Hệ thống sử dụng 5 bảng chính:

### 1. **ai_models** - Lưu thông tin AI models
```sql
- model_id (PK)
- model_name
- asset_bundle_url
- trigger_type
- trigger_key
- is_chat_enabled
- chat_personality_prompt
- created_at
```

### 2. **placed_content** - Lưu AR placements của users
```sql
- placement_id (PK)
- model_id (FK)
- device_uuid
- latitude, longitude
- transform_json
- image_url
- created_at
```

### 3. **chat_history** - Lịch sử chat với AI
```sql
- message_id (PK)
- placement_id (FK)
- device_uuid
- role (user/assistant)
- message_content
- created_at
```

### 4. **content_reports** - Báo cáo nội dung vi phạm
```sql
- report_id (PK)
- placement_id (FK)
- reporting_device_uuid
- reason_code
- notes
- created_at
```

### 5. **users** - Thông tin users
```sql
- id (PK)
- name
- email
- password_hash
- created_at
```

---

## 📡 API Endpoints

### **Placements API**

#### 1. Tạo placement mới
```http
POST /api/placements
Content-Type: application/json

{
  "model_id": 1,
  "device_uuid": "device-abc-123",
  "latitude": 21.0285,
  "longitude": 105.8542,
  "transform_json": {
    "position": { "x": 0, "y": 0, "z": 0 },
    "rotation": { "x": 0, "y": 0, "z": 0 },
    "scale": { "x": 1, "y": 1, "z": 1 }
  },
  "image_url": "/uploads/screenshot.png"
}
```

**Response:**
```json
{
  "success": true,
  "placement": {
    "placement_id": 1,
    "model_id": 1,
    "device_uuid": "device-abc-123",
    ...
  }
}
```

#### 2. Lấy placements gần vị trí GPS
```http
GET /api/placements/nearby?latitude=21.0285&longitude=105.8542&radius=5
```

**Response:**
```json
{
  "success": true,
  "placements": [
    {
      "placement_id": 1,
      "model_name": "Box Detector V1",
      "trigger_key": "box1",
      "distance_km": 0.5,
      "image_url": "/uploads/screenshot.png",
      ...
    }
  ],
  "count": 1
}
```

#### 3. Lấy placements của user
```http
GET /api/placements/user/{device_uuid}?limit=20
```

#### 4. Lấy chi tiết 1 placement
```http
GET /api/placements/{placement_id}
```

#### 5. Xóa placement
```http
DELETE /api/placements/{placement_id}
Content-Type: application/json

{
  "device_uuid": "device-abc-123"
}
```

---

## 🔧 Models & Functions

### Placement Model (`src/models/placement.model.js`)

```javascript
// Tạo placement
createPlacement(data)

// Tìm placements gần GPS
getPlacementsNearby(latitude, longitude, radiusKm)

// Lấy placements của device
getPlacementsByDevice(device_uuid, limit)

// Lấy chi tiết placement
getPlacementById(placement_id)

// Xóa placement
deletePlacement(placement_id, device_uuid)
```

### Chat Model (`src/models/chat.model.js`)

```javascript
// Lưu tin nhắn
createMessage({ placement_id, device_uuid, role, message_content })

// Lấy lịch sử chat
getChatHistory(placement_id, limit)

// Lấy chat theo device
getChatHistoryByDevice(device_uuid, limit)
```

### Report Model (`src/models/report.model.js`)

```javascript
// Tạo báo cáo
createReport({ placement_id, reporting_device_uuid, reason_code, notes })

// Lấy reports của placement
getReportsByPlacement(placement_id)

// Đếm số reports
getReportCount(placement_id)

// Lấy placements bị báo cáo nhiều nhất
getMostReportedPlacements(limit)
```

### AI Model (`src/models/aimodel.model.js`)

```javascript
// Lấy tất cả models
getAllModels()

// Lấy model theo ID
getModelById(model_id)

// Lấy model theo trigger key
getModelByTriggerKey(trigger_key)

// Tạo model mới
createModel(data)

// Update model
updateModel(model_id, data)
```

---

## 💻 Sử dụng trong Code

### Example 1: Lưu placement khi user đặt AR object

```javascript
const placementModel = require('./models/placement.model');

// Khi user đặt AR object
const placement = await placementModel.createPlacement({
  model_id: 1,
  device_uuid: userDeviceId,
  latitude: currentLat,
  longitude: currentLng,
  transform_json: arTransform,
  image_url: screenshotUrl
});

console.log('Đã lưu placement:', placement.placement_id);
```

### Example 2: Load placements gần vị trí hiện tại

```javascript
// Lấy GPS của user
const userLat = 21.0285;
const userLng = 105.8542;

// Tìm placements trong bán kính 5km
const nearby = await placementModel.getPlacementsNearby(userLat, userLng, 5);

// Hiển thị AR objects
nearby.forEach(placement => {
  console.log(`${placement.model_name} - ${placement.distance_km}km`);
  // Load AR object vào scene
  loadARObject(placement);
});
```

### Example 3: Lưu chat history

```javascript
const chatModel = require('./models/chat.model');

// User gửi tin nhắn
await chatModel.createMessage({
  placement_id: currentPlacement.placement_id,
  device_uuid: userDeviceId,
  role: 'user',
  message_content: 'Xin chào!'
});

// AI trả lời
await chatModel.createMessage({
  placement_id: currentPlacement.placement_id,
  device_uuid: userDeviceId,
  role: 'assistant',
  message_content: 'Chào bạn! Tôi có thể giúp gì?'
});
```

---

## 🚀 Quick Start

### 1. Chạy migrations (tạo bảng)
```bash
node migrate.js
```

### 2. Test API qua web
Truy cập: http://localhost:3000/api-demo.html

### 3. Test API qua curl
```bash
# Tạo placement
curl -X POST http://localhost:3000/api/placements \
  -H "Content-Type: application/json" \
  -d '{
    "model_id": 1,
    "device_uuid": "test-device",
    "latitude": 21.0285,
    "longitude": 105.8542
  }'

# Tìm placements gần
curl "http://localhost:3000/api/placements/nearby?latitude=21.0285&longitude=105.8542&radius=10"

# Lấy placements của user
curl "http://localhost:3000/api/placements/user/test-device"
```

---

## 📝 Notes

- **device_uuid**: Unique ID của mỗi thiết bị (có thể dùng UUID library)
- **transform_json**: Lưu position, rotation, scale của AR object
- **image_url**: Link ảnh screenshot khi user đặt AR object
- **latitude/longitude**: GPS coordinates, dùng để tìm placements gần
- **Haversine formula**: Tính khoảng cách giữa 2 điểm GPS (đã implement sẵn)

---

## 🎯 Use Cases

1. **AR Social Network**: Users đặt AR content tại địa điểm, người khác scan để xem
2. **AR Gaming**: Đặt items/quests tại vị trí GPS
3. **AR Education**: Tour guide ảo với nội dung AR tại điểm tham quan
4. **AR Marketing**: Brand đặt AR ads tại locations cụ thể
5. **AR Chat**: Chat với AI gắn với AR objects

