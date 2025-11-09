import pool from '../config/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

export interface Landmark {
    id: number;
    name: string;
    description?: string | null;
    history?: string | null;
    address?: string | null;
    hours?: string | null;
    price?: string | null;
    image_url: string;
    training_images?: string[];
    folder_name?: string;
    created_at?: Date;
}

interface LandmarkInput {
    name: string;
    description?: string | null;
    history?: string | null;
    address?: string | null;
    hours?: string | null;
    price?: string | null;
    image_url: string;
    training_images?: string[] | null;
    folder_name?: string;
}

// Tạo landmark mới
export const createLandmark = async (data: LandmarkInput): Promise<number> => {
    const query = `
        INSERT INTO landmarks (name, description, history, address, hours, price, image_url, training_images, folder_name)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const trainingImagesJson = data.training_images ? JSON.stringify(data.training_images) : null;
    const [result] = await pool.execute<ResultSetHeader>(query, [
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

// Lấy tất cả landmarks
export const getAllLandmarks = async (): Promise<Landmark[]> => {
    const query = 'SELECT * FROM landmarks ORDER BY created_at DESC';
    const [rows] = await pool.execute<RowDataPacket[]>(query);
    
    // Parse JSON training_images
    return rows.map(row => {
        let trainingImages: string[] = [];
        
        if (row.training_images) {
            try {
                // Nếu là string JSON, parse nó
                if (typeof row.training_images === 'string') {
                    trainingImages = JSON.parse(row.training_images);
                } else {
                    // Nếu đã là object/array, dùng luôn
                    trainingImages = row.training_images;
                }
            } catch (error: any) {
                console.error('Error parsing training_images for landmark', row.id, error.message);
                // Nếu parse lỗi, thử dùng image_url thay thế
                trainingImages = row.image_url ? [row.image_url] : [];
            }
        } else if (row.image_url) {
            // Fallback: nếu không có training_images, dùng image_url
            trainingImages = [row.image_url];
        }
        
        return {
            ...row,
            training_images: trainingImages
        } as Landmark;
    });
};

// Lấy landmark theo ID
export const getLandmarkById = async (id: number): Promise<Landmark | null> => {
    const query = 'SELECT * FROM landmarks WHERE id = ?';
    const [rows] = await pool.execute<RowDataPacket[]>(query, [id]);
    
    if (!rows[0]) return null;
    
    const row = rows[0];
    let trainingImages: string[] = [];
    
    if (row.training_images) {
        try {
            if (typeof row.training_images === 'string') {
                trainingImages = JSON.parse(row.training_images);
            } else {
                trainingImages = row.training_images;
            }
        } catch (error: any) {
            console.error('Error parsing training_images:', error.message);
            trainingImages = row.image_url ? [row.image_url] : [];
        }
    } else if (row.image_url) {
        trainingImages = [row.image_url];
    }
    
    return {
        ...row,
        training_images: trainingImages
    } as Landmark;
};

// Cập nhật landmark
export const updateLandmark = async (id: number, data: Partial<LandmarkInput>): Promise<boolean> => {
    const query = `
        UPDATE landmarks 
        SET name = ?, description = ?, history = ?, address = ?, hours = ?, price = ?, image_url = ?
        WHERE id = ?
    `;
    const [result] = await pool.execute<ResultSetHeader>(query, [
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

// Xóa landmark
export const deleteLandmark = async (id: number): Promise<boolean> => {
    const query = 'DELETE FROM landmarks WHERE id = ?';
    const [result] = await pool.execute<ResultSetHeader>(query, [id]);
    return result.affectedRows > 0;
};
