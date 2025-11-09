import { Router } from 'express';
import * as landmarkController from '../controllers/landmark.controller';

const router = Router();

// POST /api/landmarks - Tạo landmark mới
router.post('/', landmarkController.createLandmark);

// GET /api/landmarks - Lấy tất cả landmarks
router.get('/', landmarkController.getAllLandmarks);

// GET /api/landmarks/:id - Lấy chi tiết landmark
router.get('/:id', landmarkController.getLandmark);

// PUT /api/landmarks/:id - Cập nhật landmark
router.put('/:id', landmarkController.updateLandmark);

// DELETE /api/landmarks/:id - Xóa landmark
router.delete('/:id', landmarkController.deleteLandmark);

export default router;
