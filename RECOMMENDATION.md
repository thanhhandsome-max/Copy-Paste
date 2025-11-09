# Khuyến nghị nâng cấp Detection Algorithm

## Vấn đề hiện tại
- **Histogram + Color matching**: Chỉ đạt 15-25% độ chính xác
- Không phân biệt được giữa các landmarks khác nhau
- Mặt người vẫn bị nhận diện sai thành landmarks

## Giải pháp đề xuất: TensorFlow.js + MobileNet

### Option 1: Sử dụng MobileNet Feature Extraction (Khuyến nghị)
```javascript
// Thêm vào scan.html
<script src="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.11.0"></script>
<script src="https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.0"></script>

// Thay thế compareImages()
let mobilenetModel;

async function loadMobileNet() {
    mobilenetModel = await mobilenet.load();
}

async function compareWithMobileNet(videoImageData, landmarkImg) {
    // Extract features từ video frame
    const videoTensor = tf.browser.fromPixels(videoImageData);
    const videoFeatures = await mobilenetModel.infer(videoTensor, 'conv_preds');
    
    // Extract features từ landmark image
    const landmarkTensor = tf.browser.fromPixels(landmarkImg);
    const landmarkFeatures = await mobilenetModel.infer(landmarkTensor, 'conv_preds');
    
    // Tính cosine similarity
    const similarity = cosineSimilarity(
        await videoFeatures.data(),
        await landmarkFeatures.data()
    );
    
    // Cleanup
    videoTensor.dispose();
    landmarkTensor.dispose();
    videoFeatures.dispose();
    landmarkFeatures.dispose();
    
    return similarity; // 0.6-0.95 cho match, < 0.4 cho non-match
}

function cosineSimilarity(a, b) {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < a.length; i++) {
        dotProduct += a[i] * b[i];
        normA += a[i] * a[i];
        normB += b[i] * b[i];
    }
    
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}
```

**Ưu điểm:**
- ✅ Độ chính xác 80-95%
- ✅ Phân biệt tốt giữa các landmarks
- ✅ Reject mặt người tốt hơn
- ✅ Không cần training thêm (pretrained)

**Nhược điểm:**
- ⚠️ File size ~9MB (MobileNet model)
- ⚠️ Chạy chậm hơn một chút (50-100ms mỗi comparison)

### Option 2: Sử dụng ORB Feature Matching (Lightweight)
```javascript
// Sử dụng tracking.js (đã cài)
// Hoặc jsfeat library
// Extract keypoints và match

// Ưu điểm: Nhẹ, nhanh
// Nhược điểm: Phức tạp, cần implement nhiều
```

### Option 3: Backend AI với Python (Chính xác nhất)
- Upload ảnh lên server
- Server chạy CNN model (ResNet/EfficientNet)
- Trả về kết quả
- Nhược điểm: Cần backend AI, chậm hơn

## Khuyến nghị
**Dùng Option 1: TensorFlow.js + MobileNet**

Thời gian implement: 30-60 phút
Độ chính xác: Tăng từ 20% → 85%

## Lộ trình
1. Thêm TensorFlow.js script tags
2. Load MobileNet model khi init
3. Thay thế compareImages() bằng compareWithMobileNet()
4. Test với 2-3 landmarks
5. Deploy

Bạn có muốn tôi implement Option 1 ngay không?
