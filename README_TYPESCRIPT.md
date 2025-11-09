# 🏛️ AR Travel Guide - TypeScript Edition

Ứng dụng AR nhận diện địa danh du lịch, được viết hoàn toàn bằng **TypeScript** và **React**.

## 🎯 Tính năng

✅ **Backend TypeScript** - Express.js với type safety  
✅ **Frontend React + TypeScript** - UI hiện đại với TSX  
✅ **AR Object Recognition** - TensorFlow.js integration  
✅ **Hot Reload** - Vite cho dev experience cực nhanh  
✅ **Type Safe** - Catch bugs trước khi runtime  
✅ **CSS Modules** - Scoped styling  

## 📁 Cấu trúc Project

```
my-app/
├── client/                    # React Frontend
│   ├── src/
│   │   ├── pages/            # React components (TSX)
│   │   │   ├── HomePage.tsx
│   │   │   ├── ARDemoPage.tsx
│   │   │   ├── ScanPage.tsx
│   │   │   └── ManagePage.tsx
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── src/                       # Backend TypeScript
│   ├── server.ts             # Entry point
│   ├── app.ts                # Express app
│   ├── controllers/          # Request handlers
│   ├── models/               # Database models
│   ├── routes/               # API routes
│   └── config/               # Configuration
│
├── package.json
├── tsconfig.json
└── TYPESCRIPT_MIGRATION.md
```

## 🚀 Cài đặt & Chạy

### 1️⃣ Cài đặt dependencies

**Backend:**
```powershell
npm install
```

**Frontend:**
```powershell
npm run client:install
```

### 2️⃣ Chạy Development Servers

**Cách 1: Chạy cả 2 cùng lúc (Recommended)**
```powershell
npm run dev:all
```

Hoặc dùng PowerShell script:
```powershell
.\start-dev.ps1
```

**Cách 2: Chạy riêng từng phần**

Terminal 1 - Backend:
```powershell
npm run dev
```

Terminal 2 - Frontend:
```powershell
npm run client:dev
```

### 3️⃣ Truy cập ứng dụng

- 🌐 **Frontend (React)**: http://localhost:5173
- 🔧 **Backend API**: http://localhost:3000/api
- 📤 **Uploads**: http://localhost:3000/uploads

## 🏗️ Build cho Production

### Build Frontend
```powershell
npm run client:build
```

### Build Backend
```powershell
npm run build
```

### Chạy Production
```powershell
npm start
```

## 📱 Pages (Routes)

| Route | Component | Mô tả |
|-------|-----------|-------|
| `/` | `HomePage.tsx` | Trang chủ |
| `/ar-demo` | `ARDemoPage.tsx` | AR Demo với TensorFlow.js |
| `/scan` | `ScanPage.tsx` | Quét địa danh (đang phát triển) |
| `/manage` | `ManagePage.tsx` | Quản lý địa danh (đang phát triển) |

## 🔧 API Endpoints

Tất cả API endpoints vẫn giữ nguyên:

- `POST /api/upload` - Upload ảnh
- `GET /api/landmarks` - Lấy danh sách địa danh
- `GET /api/placements` - Lấy vị trí AR
- `POST /api/train` - Training model

## 🛠️ Tech Stack

### Frontend
- ⚛️ React 18
- 📘 TypeScript 5
- ⚡ Vite
- 🎨 CSS Modules
- 🧠 TensorFlow.js
- 🚦 React Router

### Backend
- 📘 TypeScript
- 🚀 Express.js
- 🗄️ MySQL
- 🔐 JWT Authentication
- 📤 Multer (file uploads)

## 📝 Scripts

```json
{
  "dev": "nodemon --exec ts-node src/server.ts",
  "build": "tsc",
  "start": "node dist/server.js",
  "client:install": "cd client && npm install",
  "client:dev": "cd client && npm run dev",
  "client:build": "cd client && npm run build",
  "dev:all": "concurrently \"npm run dev\" \"npm run client:dev\""
}
```

## 🎨 Styling

Sử dụng **CSS Modules** để scoped styling:

```tsx
import styles from './MyComponent.module.css'

const MyComponent = () => {
  return <div className={styles.container}>Hello</div>
}
```

## 🔍 Type Safety

TypeScript giúp catch bugs sớm:

```typescript
interface Prediction {
  className: string
  probability: number
}

const predictions: Prediction[] = [
  { className: 'box1', probability: 0.95 }
]
```

## 🤝 Contributing

1. Fork project
2. Tạo feature branch
3. Commit changes
4. Push to branch
5. Tạo Pull Request

## 📄 License

MIT

## 👨‍💻 Author

Created during HackAthon 2025

---

**Happy Coding! 🎉**
