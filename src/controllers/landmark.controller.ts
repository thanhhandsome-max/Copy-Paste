import { Request, Response } from 'express';
import * as landmarkModel from '../models/landmark.model';

// Tạo landmark mới
export const createLandmark = async (req: Request, res: Response): Promise<void> => {
    try {
        const { name, description, history, address, hours, price, image_url, training_images, folder_name } = req.body;

        if (!name || !image_url) {
            res.status(400).json({
                success: false,
                error: 'Tên và ảnh địa danh là bắt buộc'
            });
            return;
        }

        if (!folder_name) {
            res.status(400).json({
                success: false,
                error: 'Folder name là bắt buộc'
            });
            return;
        }

        const landmarkId = await landmarkModel.createLandmark({
            name,
            description: description || null,
            history: history || null,
            address: address || null,
            hours: hours || null,
            price: price || null,
            image_url,
            training_images: training_images || null,
            folder_name: folder_name
        });

        res.status(201).json({
            success: true,
            landmark_id: landmarkId,
            message: 'Tạo địa danh thành công'
        });
    } catch (error: any) {
        console.error('Error creating landmark:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Lấy tất cả landmarks
export const getAllLandmarks = async (req: Request, res: Response): Promise<void> => {
    try {
        const landmarks = await landmarkModel.getAllLandmarks();
        res.json({
            success: true,
            landmarks
        });
    } catch (error: any) {
        console.error('Error getting landmarks:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Lấy chi tiết landmark
export const getLandmark = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const landmark = await landmarkModel.getLandmarkById(Number(id));

        if (!landmark) {
            res.status(404).json({
                success: false,
                error: 'Không tìm thấy địa danh'
            });
            return;
        }

        res.json({
            success: true,
            landmark
        });
    } catch (error: any) {
        console.error('Error getting landmark:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Cập nhật landmark
export const updateLandmark = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { name, description, history, address, hours, price, image_url } = req.body;

        const updated = await landmarkModel.updateLandmark(Number(id), {
            name,
            description,
            history,
            address,
            hours,
            price,
            image_url
        });

        if (!updated) {
            res.status(404).json({
                success: false,
                error: 'Không tìm thấy địa danh'
            });
            return;
        }

        res.json({
            success: true,
            message: 'Cập nhật địa danh thành công'
        });
    } catch (error: any) {
        console.error('Error updating landmark:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Xóa landmark
export const deleteLandmark = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const deleted = await landmarkModel.deleteLandmark(Number(id));

        if (!deleted) {
            res.status(404).json({
                success: false,
                error: 'Không tìm thấy địa danh'
            });
            return;
        }

        res.json({
            success: true,
            message: 'Xóa địa danh thành công'
        });
    } catch (error: any) {
        console.error('Error deleting landmark:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};
