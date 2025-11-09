"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteLandmark = exports.updateLandmark = exports.getLandmarkById = exports.getAllLandmarks = exports.createLandmark = void 0;
const db_1 = __importDefault(require("../config/db"));
// Tạo landmark mới
const createLandmark = async (data) => {
    const query = `
        INSERT INTO landmarks (name, description, history, address, hours, price, image_url, training_images, folder_name)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const trainingImagesJson = data.training_images ? JSON.stringify(data.training_images) : null;
    const [result] = await db_1.default.execute(query, [
        data.name,
        data.description,
        data.history,
        data.address,
        data.hours,
        data.price,
        data.image_url,
        trainingImagesJson,
        data.folder_name
    ]);
    return result.insertId;
};
exports.createLandmark = createLandmark;
// Lấy tất cả landmarks
const getAllLandmarks = async () => {
    const query = 'SELECT * FROM landmarks ORDER BY created_at DESC';
    const [rows] = await db_1.default.execute(query);
    // Parse JSON training_images
    return rows.map(row => {
        let trainingImages = [];
        if (row.training_images) {
            try {
                // Nếu là string JSON, parse nó
                if (typeof row.training_images === 'string') {
                    trainingImages = JSON.parse(row.training_images);
                }
                else {
                    // Nếu đã là object/array, dùng luôn
                    trainingImages = row.training_images;
                }
            }
            catch (error) {
                console.error('Error parsing training_images for landmark', row.id, error.message);
                // Nếu parse lỗi, thử dùng image_url thay thế
                trainingImages = row.image_url ? [row.image_url] : [];
            }
        }
        else if (row.image_url) {
            // Fallback: nếu không có training_images, dùng image_url
            trainingImages = [row.image_url];
        }
        return {
            ...row,
            training_images: trainingImages
        };
    });
};
exports.getAllLandmarks = getAllLandmarks;
// Lấy landmark theo ID
const getLandmarkById = async (id) => {
    const query = 'SELECT * FROM landmarks WHERE id = ?';
    const [rows] = await db_1.default.execute(query, [id]);
    if (!rows[0])
        return null;
    const row = rows[0];
    let trainingImages = [];
    if (row.training_images) {
        try {
            if (typeof row.training_images === 'string') {
                trainingImages = JSON.parse(row.training_images);
            }
            else {
                trainingImages = row.training_images;
            }
        }
        catch (error) {
            console.error('Error parsing training_images:', error.message);
            trainingImages = row.image_url ? [row.image_url] : [];
        }
    }
    else if (row.image_url) {
        trainingImages = [row.image_url];
    }
    return {
        ...row,
        training_images: trainingImages
    };
};
exports.getLandmarkById = getLandmarkById;
// Cập nhật landmark
const updateLandmark = async (id, data) => {
    const query = `
        UPDATE landmarks 
        SET name = ?, description = ?, history = ?, address = ?, hours = ?, price = ?, image_url = ?
        WHERE id = ?
    `;
    const [result] = await db_1.default.execute(query, [
        data.name,
        data.description,
        data.history,
        data.address,
        data.hours,
        data.price,
        data.image_url,
        id
    ]);
    return result.affectedRows > 0;
};
exports.updateLandmark = updateLandmark;
// Xóa landmark
const deleteLandmark = async (id) => {
    const query = 'DELETE FROM landmarks WHERE id = ?';
    const [result] = await db_1.default.execute(query, [id]);
    return result.affectedRows > 0;
};
exports.deleteLandmark = deleteLandmark;
//# sourceMappingURL=landmark.model.js.map