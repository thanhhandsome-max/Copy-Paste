import express, { Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import multer from 'multer';
import fs from 'fs';

const app = express();
app.use(cors());
app.use(express.json());

// Import routes
import landmarkRoutes from './routes/landmark.routes';
import placementRoutes from './routes/placement.routes';
import reportRoutes from './routes/report.routes';

// API routes
app.use('/api/landmarks', landmarkRoutes);
app.use('/api/placements', placementRoutes);
app.use('/api/reports', reportRoutes);

// Setup multer for file uploads
const uploadsDir = path.join(__dirname, '..', 'uploads');

// ensure uploads dir exists
try {
  fs.mkdirSync(uploadsDir, { recursive: true });
} catch (e) {
  /* ignore */
}

// Lưu tạm vào uploads/ trước
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname) || '.png';
    const name = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}${ext}`;
    cb(null, name);
  }
});
const upload = multer({ storage });

// Serve uploaded images
app.use('/uploads', express.static(uploadsDir));

// Serve dataset images
const datasetDir = path.join(__dirname, '..', 'ar-ai', 'dataset');
app.use('/ar-ai/dataset', express.static(datasetDir));

// Upload endpoint used by data-collector
app.post('/api/upload', upload.single('image'), (req: Request, res: Response) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'No file' });

  const label = req.body.label || null;
  const folderName = req.body.folderName || 'general';

  // Tạo thư mục đích
  const destDir = path.join(uploadsDir, folderName);
  try {
    fs.mkdirSync(destDir, { recursive: true });
  } catch (e) {
    console.error('Error creating dest dir:', e);
  }

  // Di chuyển file từ uploads/ vào uploads/folderName/
  const oldPath = req.file.path;
  const ext = path.extname(req.file.filename);
  const newFilename = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}${ext}`;
  const newPath = path.join(destDir, newFilename);

  try {
    fs.renameSync(oldPath, newPath);
  } catch (e) {
    console.error('Error moving file:', e);
    return res.status(500).json({ success: false, error: 'Failed to move file' });
  }

  // URL sẽ là /uploads/chua-mot-cot/timestamp.jpg
  const imageUrl = `/uploads/${folderName}/${newFilename}`;

  return res.json({
    success: true,
    file: { filename: newFilename, url: imageUrl, label },
    imageUrl: imageUrl
  });
});

// Serve public directory for models
const publicDir = path.join(__dirname, 'public');
app.use(express.static(publicDir));

// Serve React app in production
if (process.env.NODE_ENV === 'production') {
  const clientBuildPath = path.join(__dirname, '..', 'client', 'dist');
  app.use(express.static(clientBuildPath));
  app.get('*', (req: Request, res: Response) => {
    res.sendFile(path.join(clientBuildPath, 'index.html'));
  });
}

export default app;
