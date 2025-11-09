# Setup Python Environment for AR-AI Training

## Quick Start (Windows PowerShell)

### 1. Create Virtual Environment
```powershell
cd D:\WIN\2025\HackAthon\my-app\ar-ai\train
python -m venv .venv
```

### 2. Activate Virtual Environment
```powershell
.venv\Scripts\Activate.ps1
```

If you get execution policy error, run:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### 3. Install Dependencies
```powershell
pip install --upgrade pip
pip install -r requirements.txt
```

### 4. Configure VS Code Python Interpreter
- Open Command Palette (Ctrl+Shift+P)
- Type "Python: Select Interpreter"
- Choose `.venv` (D:\WIN\2025\HackAthon\my-app\ar-ai\train\.venv\Scripts\python.exe)

This will fix Pylance import errors.

### 5. Prepare Dataset
Create folder structure:
```
ar-ai/
  dataset/
    train/
      box1/  <- put images here
      box2/  <- put images here
    val/   (optional)
      box1/
      box2/
```

### 6. Run Training
```powershell
python train.py --data_dir ../dataset --epochs 10 --batch_size 16 --out_dir ../saved_model
```

### 7. Convert to TF.js
```powershell
tensorflowjs_converter --input_format=tf_saved_model ../saved_model ../../src/public/model
```

### 8. Test in Browser
Navigate to http://localhost:3000/ar-demo.html

---

## Troubleshooting

**Pylance "could not be resolved" errors:**
- Make sure you activated the venv and selected it in VS Code
- Restart VS Code after selecting interpreter
- Check that tensorflow is installed: `pip list | findstr tensorflow`

**Training fails with CUDA errors:**
- Install CPU-only version: `pip install tensorflow-cpu`
- Or install CUDA toolkit if you have NVIDIA GPU

**Out of memory:**
- Reduce batch_size (try 8 or 4)
- Use smaller input size or less augmentation
