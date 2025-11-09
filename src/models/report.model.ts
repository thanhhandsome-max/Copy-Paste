import pool from '../config/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

export interface Report {
    report_id: number;
    placement_id: number;
    reporting_device_uuid: string;
    reason_code: string;
    notes?: string;
    created_at: Date;
    report_count?: number;
}

interface ReportInput {
    placement_id: number;
    reporting_device_uuid: string;
    reason_code: string;
    notes?: string | null;
}

// Tạo report mới
export const createReport = async (data: ReportInput): Promise<number> => {
    const query = `
        INSERT INTO content_reports (placement_id, reporting_device_uuid, reason_code, notes)
        VALUES (?, ?, ?, ?)
    `;
    const [result] = await pool.execute<ResultSetHeader>(query, [
        data.placement_id,
        data.reporting_device_uuid,
        data.reason_code,
        data.notes || null
    ]);
    return result.insertId;
};

// Lấy reports của placement
export const getReportsByPlacement = async (placement_id: number): Promise<Report[]> => {
    const query = `
        SELECT * FROM content_reports
        WHERE placement_id = ?
        ORDER BY created_at DESC
    `;
    const [rows] = await pool.execute<RowDataPacket[]>(query, [placement_id]);
    return rows as Report[];
};

// Đếm số reports
export const getReportCount = async (placement_id: number): Promise<number> => {
    const query = 'SELECT COUNT(*) as count FROM content_reports WHERE placement_id = ?';
    const [rows] = await pool.execute<RowDataPacket[]>(query, [placement_id]);
    return rows[0].count;
};

// Lấy placements bị báo cáo nhiều nhất
export const getMostReportedPlacements = async (limit: number = 10): Promise<Report[]> => {
    const query = `
        SELECT 
            cr.placement_id,
            cr.reason_code,
            cr.notes,
            cr.created_at,
            COUNT(*) as report_count
        FROM content_reports cr
        GROUP BY cr.placement_id
        ORDER BY report_count DESC
        LIMIT ?
    `;
    const [rows] = await pool.execute<RowDataPacket[]>(query, [limit]);
    return rows as Report[];
};
