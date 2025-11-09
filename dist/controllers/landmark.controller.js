"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteLandmark = exports.updateLandmark = exports.getLandmark = exports.getAllLandmarks = exports.createLandmark = void 0;
const landmarkModel = __importStar(require("../models/landmark.model"));
// Tạo landmark mới
const createLandmark = async (req, res) => {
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
    }
    catch (error) {
        console.error('Error creating landmark:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};
exports.createLandmark = createLandmark;
// Lấy tất cả landmarks
const getAllLandmarks = async (req, res) => {
    try {
        const landmarks = await landmarkModel.getAllLandmarks();
        res.json({
            success: true,
            landmarks
        });
    }
    catch (error) {
        console.error('Error getting landmarks:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};
exports.getAllLandmarks = getAllLandmarks;
// Lấy chi tiết landmark
const getLandmark = async (req, res) => {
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
    }
    catch (error) {
        console.error('Error getting landmark:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};
exports.getLandmark = getLandmark;
// Cập nhật landmark
const updateLandmark = async (req, res) => {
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
    }
    catch (error) {
        console.error('Error updating landmark:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};
exports.updateLandmark = updateLandmark;
// Xóa landmark
const deleteLandmark = async (req, res) => {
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
    }
    catch (error) {
        console.error('Error deleting landmark:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};
exports.deleteLandmark = deleteLandmark;
//# sourceMappingURL=landmark.controller.js.map