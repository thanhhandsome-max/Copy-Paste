# AR-AI: Capture → Train → Deploy (TF.js)

Mục tiêu: pipeline đơn giản để:
- Thu thập ảnh từ camera (labelled by bạn)
- Huấn luyện model phân loại 2 lớp (ví dụ: hộp sữa 1 và hộp sữa 2) bằng TensorFlow (Python)
- Chuyển model sang TF.js
- Chạy nhận diện trên trình duyệt, khi phát hiện `box1` thì hiển thị ảnh `box2`

Thư mục:
- `data-collector/` — web page để chụp ảnh và lưu ra file (labelled)
- `train/` — script Python để train model (MobileNetV2 transfer learning)
- `frontend/` — demo web dùng TF.js đọc model và camera

Quickstart (tóm tắt):
1) Thu thập ít nhất ~100 ảnh cho mỗi lớp bằng `data-collector/index.html` (download các file .png và gom vào `dataset/train/box1` và `dataset/train/box2`).
2) Cài Python env và dependencies (xem `train/requirements.txt`).
3) Chạy `python train.py --data_dir ../dataset --epochs 10 --batch_size 16` để train.
4) Sau khi train xong, dùng `tensorflowjs_converter` để chuyển model sang TF.js:
   `tensorflowjs_converter --input_format=tf_saved_model ./saved_model ./frontend/model`
5) Mở `frontend/index.html` (dịch vụ tĩnh) và load model; mở camera, khi model dự đoán lớp `box1` với xác suất cao, sẽ hiển thị ảnh `box2`.

Ghi chú:
- Đây là pipeline mẫu. Với nhu cầu production, cần augment nhiều hơn, validation, test, và tối ưu model + kích thước.
- Nếu muốn, tôi có thể:
  - Chạy training ở máy này (nếu có Python + GPU),
  - Tạo script tự động chuyển và copy model vào `frontend/model`.

