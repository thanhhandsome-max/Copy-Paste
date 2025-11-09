import { Router } from 'express';
import * as placementController from '../controllers/placement.controller';

const router = Router();

// POST /api/placements - Tạo placement mới
router.post('/', placementController.createPlacement);

// GET /api/placements/nearby - Tìm placements gần GPS
router.get('/nearby', placementController.getPlacementsNearby);

// GET /api/placements/user/:device_uuid - Lấy placements của user
router.get('/user/:device_uuid', placementController.getPlacementsByDevice);

// GET /api/placements/:id - Lấy chi tiết placement
router.get('/:id', placementController.getPlacementById);

// DELETE /api/placements/:id - Xóa placement
router.delete('/:id', placementController.deletePlacement);

export default router;
