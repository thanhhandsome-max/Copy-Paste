import { Router } from 'express';
import * as reportController from '../controllers/report.controller';

const router = Router();

// POST /api/reports - Tạo report mới
router.post('/', reportController.createReport);

// GET /api/reports/placement/:placement_id - Lấy reports của placement
router.get('/placement/:placement_id', reportController.getReportsByPlacement);

// GET /api/reports/most-reported - Lấy placements bị báo cáo nhiều nhất
router.get('/most-reported', reportController.getMostReportedPlacements);

export default router;
