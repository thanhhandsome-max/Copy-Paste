import pool from '../config/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

export interface Placement {
    placement_id: number;
    model_id: number;
    device_uuid: string;
    latitude: number;
    longitude: number;
    transform_json?: any;
    image_url?: string;
    created_at: Date;
    model_name?: string;
    trigger_key?: string;
    distance_km?: number;
}

interface PlacementInput {
    model_id: number;
    device_uuid: string;
    latitude: number;
    longitude: number;
    transform_json?: any;
    image_url?: string;
}

// Tạo placement mới
export const createPlacement = async (data: PlacementInput): Promise<number> => {
    const query = `
        INSERT INTO placed_content (model_id, device_uuid, latitude, longitude, transform_json, image_url)
        VALUES (?, ?, ?, ?, ?, ?)
    `;
    const transformJson = data.transform_json ? JSON.stringify(data.transform_json) : null;
    const [result] = await pool.execute<ResultSetHeader>(query, [
        data.model_id,
        data.device_uuid,
        data.latitude,
        data.longitude,
        transformJson,
        data.image_url || null
    ]);
    return result.insertId;
};

// Haversine formula - tính khoảng cách giữa 2 điểm GPS
function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Bán kính Trái Đất (km)
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

// Tìm placements gần GPS (trong bán kính radiusKm)
export const getPlacementsNearby = async (latitude: number, longitude: number, radiusKm: number): Promise<Placement[]> => {
    const query = `
        SELECT 
            pc.placement_id,
            pc.model_id,
            pc.device_uuid,
            pc.latitude,
            pc.longitude,
            pc.transform_json,
            pc.image_url,
            pc.created_at,
            am.model_name,
            am.trigger_key
        FROM placed_content pc
        LEFT JOIN ai_models am ON pc.model_id = am.model_id
        ORDER BY pc.created_at DESC
    `;
    
    const [rows] = await pool.execute<RowDataPacket[]>(query);
    
    // Filter by distance using Haversine formula
    const nearby = rows
        .map(row => {
            const distance = haversineDistance(latitude, longitude, row.latitude, row.longitude);
            return {
                ...row,
                distance_km: distance,
                transform_json: row.transform_json ? JSON.parse(row.transform_json) : null
            } as Placement;
        })
        .filter(p => p.distance_km! <= radiusKm)
        .sort((a, b) => a.distance_km! - b.distance_km!);
    
    return nearby;
};

// Lấy placements của device
export const getPlacementsByDevice = async (device_uuid: string, limit: number = 20): Promise<Placement[]> => {
    const query = `
        SELECT 
            pc.placement_id,
            pc.model_id,
            pc.device_uuid,
            pc.latitude,
            pc.longitude,
            pc.transform_json,
            pc.image_url,
            pc.created_at,
            am.model_name,
            am.trigger_key
        FROM placed_content pc
        LEFT JOIN ai_models am ON pc.model_id = am.model_id
        WHERE pc.device_uuid = ?
        ORDER BY pc.created_at DESC
        LIMIT ?
    `;
    
    const [rows] = await pool.execute<RowDataPacket[]>(query, [device_uuid, limit]);
    
    return rows.map(row => ({
        ...row,
        transform_json: row.transform_json ? JSON.parse(row.transform_json) : null
    })) as Placement[];
};

// Lấy placement theo ID
export const getPlacementById = async (placement_id: number): Promise<Placement | null> => {
    const query = `
        SELECT 
            pc.placement_id,
            pc.model_id,
            pc.device_uuid,
            pc.latitude,
            pc.longitude,
            pc.transform_json,
            pc.image_url,
            pc.created_at,
            am.model_name,
            am.trigger_key
        FROM placed_content pc
        LEFT JOIN ai_models am ON pc.model_id = am.model_id
        WHERE pc.placement_id = ?
    `;
    
    const [rows] = await pool.execute<RowDataPacket[]>(query, [placement_id]);
    
    if (!rows[0]) return null;
    
    return {
        ...rows[0],
        transform_json: rows[0].transform_json ? JSON.parse(rows[0].transform_json) : null
    } as Placement;
};

// Xóa placement (chỉ owner mới được xóa)
export const deletePlacement = async (placement_id: number, device_uuid: string): Promise<boolean> => {
    const query = 'DELETE FROM placed_content WHERE placement_id = ? AND device_uuid = ?';
    const [result] = await pool.execute<ResultSetHeader>(query, [placement_id, device_uuid]);
    return result.affectedRows > 0;
};
