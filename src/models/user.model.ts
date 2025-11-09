// Giả sử chúng ta sử dụng kiểu string cho _id để dễ thao tác trong môi trường JS/TS
export interface IUser {
    // Khóa chính. Dùng string nếu lấy từ MongoDB (ObjectId.toString())
    _id?: string; 
    
    // Trường cơ bản
    username: string;
    email: string;
    location: string;
    
    // Trường nhúng cốt lõi lưu trữ thói quen/sở thích
    preferences: IPreferences;
    
    // Trường dữ liệu hoạt động
    activity_log: IActivityLogEntry[];

    // Trường Metadata
    metadata: IMetadata;
}