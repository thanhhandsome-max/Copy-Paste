// Định nghĩa cho các hoạt động của người dùng (Activity Log)
interface IActivityLogEntry {
    timestamp: Date;
    action: 'ACCEPTED_ITINERARY' | 'REJECTED_ITINERARY' | 'REMOVED_POI' | 'ADDED_POI' | string;
    itinerary_id?: string;
    poi_id?: number; // ID của POI
    reason?: string; // Lý do người dùng tương tác
}

// Định nghĩa cho Trường Metadata
interface IMetadata {
    createdAt: Date;
    updatedAt?: Date; // Thêm trường updatedAt để theo dõi cập nhật
    version: number;
}