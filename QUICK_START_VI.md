# 🚀 Hướng dẫn nhanh - AR Travel Guide TypeScript

## ✅ ĐÃ CHUYỂN ĐỔI XONG!

Project của bạn đã được chuyển đổi hoàn toàn từ **JavaScript + HTML** sang **TypeScript + React (TSX)**.

## 🎯 Những gì đã thay đổi:

### ❌ TRƯỚC (JavaScript/HTML):
```
src/public/
├── index.html          ❌ HTML thuần
├── ar-demo.html        ❌ HTML thuần
├── scan.html           ❌ HTML thuần
└── js/
    └── ar-demo.js      ❌ JavaScript thuần
```

### ✅ SAU (TypeScript/React):
```
client/src/
├── pages/
│   ├── HomePage.tsx       ✅ React Component
│   ├── ARDemoPage.tsx     ✅ React + TensorFlow.js
│   ├── ScanPage.tsx       ✅ React Component
│   └── ManagePage.tsx     ✅ React Component
├── App.tsx                ✅ Main App với Router
└── main.tsx               ✅ Entry point

src/
├── server.ts              ✅ TypeScript backend
└── app.ts                 ✅ Express với types
```

## 📦 Bước 1: Cài đặt (Chỉ làm 1 lần)

```powershell
# Bạn ĐÃ XONG bước này rồi! ✅
npm install
npm run client:install
```

## 🚀 Bước 2: Chạy ứng dụng

### Cách nhanh nhất:
```powershell
npm run dev:all
```

Hoặc:
```powershell
.\start-dev.ps1
```

### Sau khi chạy, mở trình duyệt:
- 🌐 Frontend (React): **http://localhost:5173**
- 🔧 API Backend: **http://localhost:3000/api**

## 🎨 Code mới như thế nào?

### VD 1: HomePage (trước là index.html)

**TRƯỚC (HTML):**
```html
<div class="container">
  <h1>AR Travel Guide</h1>
  <a href="/scan.html">Quét Địa Danh</a>
</div>
```

**SAU (React TSX):**
```tsx
import { Link } from 'react-router-dom'
import styles from './HomePage.module.css'

const HomePage = () => {
  return (
    <div className={styles.container}>
      <h1>🏛️ AR Travel Guide</h1>
      <Link to="/scan">📱 Quét Địa Danh</Link>
    </div>
  )
}
```

### VD 2: AR Demo (trước là ar-demo.html + ar-demo.js)

**TRƯỚC (HTML + JS riêng):**
```html
<!-- ar-demo.html -->
<video id="video"></video>
<script src="/js/ar-demo.js"></script>

<!-- ar-demo.js -->
var video = document.getElementById('video');
```

**SAU (React TSX tất cả trong 1):**
```tsx
import { useRef, useState } from 'react'
import * as tf from '@tensorflow/tfjs'

const ARDemoPage = () => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [model, setModel] = useState<tf.LayersModel | null>(null)
  
  return (
    <video ref={videoRef} autoPlay />
  )
}
```

## 🎯 Ưu điểm của TypeScript + React:

✅ **Type Safety** - Catch bugs trước khi chạy  
✅ **Component Based** - Dễ tái sử dụng  
✅ **Hot Reload** - Thay đổi code → tự động reload  
✅ **Better IDE Support** - Autocomplete, intellisense  
✅ **Modern Development** - Hooks, useState, useEffect  
✅ **Easier Testing** - Component testing  
✅ **CSS Modules** - No style conflicts  

## 📁 File quan trọng cần biết:

| File | Mục đích |
|------|----------|
| `client/src/App.tsx` | Router chính, định nghĩa routes |
| `client/src/pages/HomePage.tsx` | Trang chủ (trước là index.html) |
| `client/src/pages/ARDemoPage.tsx` | AR Demo (trước là ar-demo.html) |
| `client/vite.config.ts` | Config Vite dev server |
| `src/server.ts` | Backend server TypeScript |
| `package.json` | Scripts và dependencies |

## 🛠️ Làm việc với project mới:

### Tạo component mới:
```tsx
// client/src/components/MyComponent.tsx
import styles from './MyComponent.module.css'

interface Props {
  title: string
  count: number
}

const MyComponent = ({ title, count }: Props) => {
  return (
    <div className={styles.container}>
      <h2>{title}</h2>
      <p>Count: {count}</p>
    </div>
  )
}

export default MyComponent
```

### Thêm route mới:
```tsx
// client/src/App.tsx
import MyPage from './pages/MyPage'

<Route path="/my-page" element={<MyPage />} />
```

### Call API:
```tsx
import { useEffect, useState } from 'react'

const MyComponent = () => {
  const [data, setData] = useState([])
  
  useEffect(() => {
    fetch('/api/landmarks')
      .then(res => res.json())
      .then(data => setData(data))
  }, [])
  
  return <div>{/* render data */}</div>
}
```

## 🎓 Học thêm:

- React: https://react.dev
- TypeScript: https://www.typescriptlang.org/docs
- Vite: https://vitejs.dev
- React Router: https://reactrouter.com

## ❓ FAQ

**Q: Tôi vẫn muốn dùng HTML/JS thuần được không?**  
A: Được, nhưng TypeScript + React hiện đại hơn, dễ maintain, và có tooling tốt hơn rất nhiều.

**Q: Code cũ của tôi đi đâu?**  
A: Vẫn còn ở `src/public/`. Nhưng giờ bạn nên dùng code mới ở `client/src/`.

**Q: Làm sao build cho production?**  
A: `npm run client:build` cho frontend, `npm run build` cho backend.

**Q: Tôi có cần học React không?**  
A: Có! Nhưng nó dễ hơn bạn nghĩ. React chỉ là JavaScript + một chút JSX syntax.

## 🎉 Kết luận

Chúc mừng! Project của bạn giờ đã hiện đại hơn, type-safe hơn, và dễ maintain hơn nhiều!

**Chạy ngay:**
```powershell
npm run dev:all
```

Rồi mở: **http://localhost:5173** 🚀
