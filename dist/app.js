"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const multer_1 = __importDefault(require("multer"));
const fs_1 = __importDefault(require("fs"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Import routes
const landmark_routes_1 = __importDefault(require("./routes/landmark.routes"));
// API routes
app.use('/api/landmarks', landmark_routes_1.default);
// Setup multer for file uploads
const uploadsDir = path_1.default.join(__dirname, '..', 'uploads');
// ensure uploads dir exists
try {
    fs_1.default.mkdirSync(uploadsDir, { recursive: true });
}
catch (e) {
    /* ignore */
}
// Lưu tạm vào uploads/ trước
const storage = multer_1.default.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
        const ext = path_1.default.extname(file.originalname) || '.png';
        const name = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}${ext}`;
        cb(null, name);
    }
});
const upload = (0, multer_1.default)({ storage });
// Serve uploaded images
app.use('/uploads', express_1.default.static(uploadsDir));
// Serve dataset images
const datasetDir = path_1.default.join(__dirname, '..', 'ar-ai', 'dataset');
app.use('/ar-ai/dataset', express_1.default.static(datasetDir));
// Upload endpoint used by data-collector
app.post('/api/upload', upload.single('image'), (req, res) => {
    if (!req.file)
        return res.status(400).json({ success: false, error: 'No file' });
    const label = req.body.label || null;
    const folderName = req.body.folderName || 'general';
    // Tạo thư mục đích
    const destDir = path_1.default.join(uploadsDir, folderName);
    try {
        fs_1.default.mkdirSync(destDir, { recursive: true });
    }
    catch (e) {
        console.error('Error creating dest dir:', e);
    }
    // Di chuyển file từ uploads/ vào uploads/folderName/
    const oldPath = req.file.path;
    const ext = path_1.default.extname(req.file.filename);
    const newFilename = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}${ext}`;
    const newPath = path_1.default.join(destDir, newFilename);
    try {
        fs_1.default.renameSync(oldPath, newPath);
    }
    catch (e) {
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
const publicDir = path_1.default.join(__dirname, 'public');
app.use(express_1.default.static(publicDir));
// Serve React app in production
if (process.env.NODE_ENV === 'production') {
    const clientBuildPath = path_1.default.join(__dirname, '..', 'client', 'dist');
    app.use(express_1.default.static(clientBuildPath));
    app.get('*', (req, res) => {
        res.sendFile(path_1.default.join(clientBuildPath, 'index.html'));
    });
}
exports.default = app;
//# sourceMappingURL=app.js.map