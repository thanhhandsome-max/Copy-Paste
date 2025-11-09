import { Request, Response } from 'express';
import * as reportModel from '../models/report.model';

// Tạo report mới
export const createReport = async (req: Request, res: Response): Promise<void> => {
    try {
        const { placement_id, reporting_device_uuid, reason_code, notes } = req.body;

        if (!placement_id || !reporting_device_uuid || !reason_code) {
            res.status(400).json({
                success: false,
                error: 'placement_id, reporting_device_uuid, và reason_code là bắt buộc'
            });
            return;
        }

        const reportId = await reportModel.createReport({
            placement_id,
            reporting_device_uuid,
            reason_code,
            notes: notes || null
        });

        res.status(201).json({
            success: true,
            report_id: reportId,
            message: 'Tạo báo cáo thành công'
        });
    } catch (error: any) {
        console.error('Error creating report:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Lấy reports của placement
export const getReportsByPlacement = async (req: Request, res: Response): Promise<void> => {
    try {
        const { placement_id } = req.params;
        const reports = await reportModel.getReportsByPlacement(Number(placement_id));

        res.json({
            success: true,
            reports,
            count: reports.length
        });
    } catch (error: any) {
        console.error('Error getting reports:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Lấy placements bị báo cáo nhiều nhất
export const getMostReportedPlacements = async (req: Request, res: Response): Promise<void> => {
    try {
        const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
        const placements = await reportModel.getMostReportedPlacements(limit);

        res.json({
            success: true,
            placements,
            count: placements.length
        });
    } catch (error: any) {
        console.error('Error getting most reported placements:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};
