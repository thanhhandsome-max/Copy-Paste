import { Request, Response } from 'express';
import * as placementModel from '../models/placement.model';

// Tạo placement mới
export const createPlacement = async (req: Request, res: Response): Promise<void> => {
    try {
        const { model_id, device_uuid, latitude, longitude, transform_json, image_url } = req.body;

        if (!model_id || !device_uuid || latitude === undefined || longitude === undefined) {
            res.status(400).json({
                success: false,
                error: 'model_id, device_uuid, latitude, longitude là bắt buộc'
            });
            return;
        }

        const placementId = await placementModel.createPlacement({
            model_id,
            device_uuid,
            latitude,
            longitude,
            transform_json: transform_json || null,
            image_url: image_url || null
        });

        res.status(201).json({
            success: true,
            placement_id: placementId,
            message: 'Tạo placement thành công'
        });
    } catch (error: any) {
        console.error('Error creating placement:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Tìm placements gần GPS
export const getPlacementsNearby = async (req: Request, res: Response): Promise<void> => {
    try {
        const { latitude, longitude, radius } = req.query;

        if (!latitude || !longitude) {
            res.status(400).json({
                success: false,
                error: 'latitude và longitude là bắt buộc'
            });
            return;
        }

        const lat = parseFloat(latitude as string);
        const lng = parseFloat(longitude as string);
        const rad = radius ? parseFloat(radius as string) : 5;

        const placements = await placementModel.getPlacementsNearby(lat, lng, rad);

        res.json({
            success: true,
            placements,
            count: placements.length
        });
    } catch (error: any) {
        console.error('Error getting nearby placements:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Lấy placements của user
export const getPlacementsByDevice = async (req: Request, res: Response): Promise<void> => {
    try {
        const { device_uuid } = req.params;
        const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;

        const placements = await placementModel.getPlacementsByDevice(device_uuid, limit);

        res.json({
            success: true,
            placements,
            count: placements.length
        });
    } catch (error: any) {
        console.error('Error getting placements by device:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Lấy chi tiết placement
export const getPlacementById = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const placement = await placementModel.getPlacementById(Number(id));

        if (!placement) {
            res.status(404).json({
                success: false,
                error: 'Không tìm thấy placement'
            });
            return;
        }

        res.json({
            success: true,
            placement
        });
    } catch (error: any) {
        console.error('Error getting placement:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Xóa placement
export const deletePlacement = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { device_uuid } = req.body;

        if (!device_uuid) {
            res.status(400).json({
                success: false,
                error: 'device_uuid là bắt buộc'
            });
            return;
        }

        const deleted = await placementModel.deletePlacement(Number(id), device_uuid);

        if (!deleted) {
            res.status(404).json({
                success: false,
                error: 'Không tìm thấy placement hoặc bạn không có quyền xóa'
            });
            return;
        }

        res.json({
            success: true,
            message: 'Xóa placement thành công'
        });
    } catch (error: any) {
        console.error('Error deleting placement:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};
