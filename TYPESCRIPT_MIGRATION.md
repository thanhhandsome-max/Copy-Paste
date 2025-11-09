# TypeScript Migration Guide

## Đã chuyển đổi sang TypeScript + React

### Cấu trúc mới:

```
my-app/
├── client/                 # React + TypeScript + Vite
│   ├── src/
│   │   ├── pages/
│   │   │   ├── HomePage.tsx
│   │   │   ├── ARDemoPage.tsx
│   │   │   ├── ScanPage.tsx
│   │   │   └── ManagePage.tsx
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
├── src/                    # Backend TypeScript
│   ├── server.ts
│   ├── app.ts
│   ├── controllers/
│   ├── models/
│   └── routes/
└── package.json
```

### Cách chạy:

**1. Cài đặt dependencies cho backend:**
```powershell
npm install
```

**2. Cài đặt dependencies cho frontend:**
```powershell
npm run client:install
```

**3. Chạy cả backend và frontend cùng lúc:**
```powershell
npm run dev:all
```

Hoặc chạy riêng:
- Backend: `npm run dev` (port 3000)
- Frontend: `npm run client:dev` (port 5173)

### Tính năng:

✅ TypeScript cho cả backend và frontend
✅ React với TypeScript (TSX)
✅ Vite cho dev server nhanh
✅ Hot reload
✅ Type safety
✅ CSS Modules
✅ React Router
✅ TensorFlow.js integration

### Routes:

- `/` - Home page
- `/ar-demo` - AR Demo (đã chuyển sang React)
- `/scan` - Scan page (đang phát triển)
- `/manage` - Manage landmarks (đang phát triển)

### API endpoints vẫn giữ nguyên:

- `/api/landmarks`
- `/api/placements`
- `/api/upload`
- etc.
