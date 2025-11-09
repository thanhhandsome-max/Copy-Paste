# Hướng dẫn nâng cấp thuật toán Detection

## Vấn đề hiện tại:
1. Histogram matching quá yếu - không phân biệt được địa danh khác nhau
2. Mặt người vẫn bị nhận nhầm là Chùa Một Cột
3. Không detect được Trống Đồng khi đã train

## Giải pháp: Feature Matching (ORB-like algorithm)

### Thay thế function compareImages() trong scan.html

Thêm vào trước function `detectSkinTone`:

```javascript
// Trích xuất features (keypoints) từ ảnh
function extractFeatures(imageData) {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    const keypoints = [];
    
    // Convert to grayscale
    const gray = new Uint8Array(width * height);
    for (let i = 0; i < data.length; i += 4) {
        const idx = i / 4;
        gray[idx] = 0.299 * data[i] + 0.587 * data[i+1] + 0.114 * data[i+2];
    }
    
    // Harris corner detection
    const threshold = 30;
    const step = 4;
    
    for (let y = step; y < height - step; y += step) {
        for (let x = step; x < width - step; x += step) {
            const idx = y * width + x;
            
            // Tính gradient
            let Ix = 0, Iy = 0;
            for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                    const i = (y + dy) * width + (x + dx);
                    Ix += gray[i] * dx;
                    Iy += gray[i] * dy;
                }
            }
            
            const response = Math.abs(Ix * Ix + Iy * Iy);
            
            if (response > threshold) {
                const descriptor = [];
                for (let dy = -4; dy <= 4; dy++) {
                    for (let dx = -4; dx <= 4; dx++) {
                        const i = (y + dy) * width + (x + dx);
                        if (i >= 0 && i < gray.length) {
                            descriptor.push(gray[i]);
                        }
                    }
                }
                
                keypoints.push({
                    x, y, response, descriptor
                });
            }
        }
    }
    
    keypoints.sort((a, b) => b.response - a.response);
    return { keypoints: keypoints.slice(0, 100) };
}

// Match features
function matchFeatures(features1, features2) {
    let goodMatches = 0;
    const maxDistance = 5000;
    
    for (const kp1 of features1.keypoints) {
        let bestDist = Infinity;
        let secondBest = Infinity;
        
        for (const kp2 of features2.keypoints) {
            let dist = 0;
            const len = Math.min(kp1.descriptor.length, kp2.descriptor.length);
            for (let i = 0; i < len; i++) {
                const diff = kp1.descriptor[i] - kp2.descriptor[i];
                dist += diff * diff;
            }
            
            if (dist < bestDist) {
                secondBest = bestDist;
                bestDist = dist;
            } else if (dist < secondBest) {
                secondBest = dist;
            }
        }
        
        if (bestDist < maxDistance && bestDist < 0.7 * secondBest) {
            goodMatches++;
        }
    }
    
    return goodMatches;
}
```

### Thay thế compareImages():

```javascript
function compareImages(videoImageData, landmarkImg) {
    const size = 128;
    debugInfo.rejectReason = '';
    
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    tempCanvas.width = size;
    tempCanvas.height = size;
    tempCtx.drawImage(landmarkImg, 0, 0, size, size);
    const landmarkData = tempCtx.getImageData(0, 0, size, size);
    
    const videoCanvas = document.createElement('canvas');
    const videoCtx = videoCanvas.getContext('2d');
    videoCanvas.width = size;
    videoCanvas.height = size;
    const srcX = (canvas.width - canvas.height) / 2;
    videoCtx.drawImage(canvas, srcX, 0, canvas.height, canvas.height, 0, 0, size, size);
    const videoData = videoCtx.getImageData(0, 0, size, size);
    
    // 1. Skin detection (8% threshold)
    const skinRatio = detectSkinTone(videoData);
    debugInfo.skinRatio = (skinRatio * 100).toFixed(1) + '%';
    if (skinRatio > 0.08) {
        debugInfo.rejectReason = 'Skin detected (face)';
        return 0;
    }
    
    // 2. Feature extraction
    const videoFeatures = extractFeatures(videoData);
    const landmarkFeatures = extractFeatures(landmarkData);
    
    debugInfo.videoFeatures = videoFeatures.keypoints.length;
    debugInfo.landmarkFeatures = landmarkFeatures.keypoints.length;
    
    if (videoFeatures.keypoints.length < 10) {
        debugInfo.rejectReason = 'Too few features';
        return 0;
    }
    
    // 3. Feature matching
    const matches = matchFeatures(videoFeatures, landmarkFeatures);
    const matchRatio = matches / Math.min(videoFeatures.keypoints.length, landmarkFeatures.keypoints.length);
    
    debugInfo.matches = matches;
    debugInfo.matchRatio = (matchRatio * 100).toFixed(1) + '%';
    
    // 4. Histogram (bổ trợ)
    const hist1 = calculateHistogram(landmarkData.data);
    const hist2 = calculateHistogram(videoData.data);
    const histSimilarity = compareHistograms(hist1, hist2);
    
    // 5. Final score: Feature 70% + Histogram 30%
    const finalScore = (matchRatio * 0.7) + (histSimilarity * 0.3);
    
    return finalScore;
}
```

### Update debug display (trong detectLandmark):

```javascript
document.getElementById('status').innerHTML = `
    📊 Detection Info:<br>
    Skin: ${debugInfo.skinRatio || '0%'} (max: 8%)<br>
    Features: ${debugInfo.videoFeatures || 0} keypoints<br>
    Matches: ${debugInfo.matches || 0} (${debugInfo.matchRatio || '0%'})<br>
    ${debugInfo.rejectReason ? '❌ Reject: ' + debugInfo.rejectReason + '<br>' : ''}
    <br>
    Scores:<br>
    ${debugText}<br>
    Best: ${scorePercent}% (threshold: 65%)<br>
    Stable: ${stableFrames}/2 frames<br>
    ${stableFrames >= 2 ? '✅ ' + bestMatch.name : '❌ Chĩa camera vào ảnh địa danh!'}
`;
```

### Tăng threshold lên 65%:

```javascript
const threshold = 65; // Feature matching chính xác hơn histogram
```

## Kết quả mong đợi:

| Tình huống | Skin | Features | Matches | Score | Kết quả |
|------------|------|----------|---------|-------|---------|
| Mặt người | 15% | 50 | - | 0% | ❌ REJECT (Skin > 8%) |
| Chùa Một Cột | 2% | 80 | 45 | 72% | ✅ DETECT |
| Trống Đồng | 3% | 75 | 5 | 15% | ❌ Không match (khác landmark) |
| Tường trắng | 1% | 3 | - | 0% | ❌ REJECT (Quá ít features) |

Feature matching sẽ phân biệt CHÍNH XÁC giữa các địa danh khác nhau!
