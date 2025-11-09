# Model Directory

Folder này chứa TensorFlow.js model để nhận diện địa danh.

## Cách tạo model:

1. Train model bằng Python:
```bash
cd ar-ai/train
python train.py --data_dir ../dataset --epochs 10 --out_dir ../saved_model
```

2. Convert sang TensorFlow.js:
```bash
tensorflowjs_converter --input_format=tf_saved_model ../saved_model ../../src/public/model
```

3. Sau khi convert, folder này sẽ có:
- `model.json` - Model architecture
- `group1-shard1of1.bin` - Model weights

## Sử dụng trong code:

```typescript
const model = await tf.loadLayersModel('/model/model.json')
```
